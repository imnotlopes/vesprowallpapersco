// Lista as artes das pastas de entrega (Drive, "qualquer pessoa com o link") sem chave de API: lê a versão
// simples da pasta (embeddedfolderview). Arte nova na pasta aparece sozinha na página do cliente.
// As pastas vêm de DELIVERY_LINKS (links.js); nenhum id fica no repositório.
const TTL = 10 * 60000;
const cache = new Map();

/** Id da pasta a partir do link do Drive (…/folders/ID ou ?id=ID). */
export const folderId = (link) => {
  const m = String(link || '').match(/folders\/([\w-]{20,})|[?&]id=([\w-]{20,})/);
  return m ? m[1] || m[2] : null;
};

const unescape = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** Conteúdo de uma pasta: [{ id, name, folder }]. Guarda por 10 minutos na memória da função. */
export async function listFolder(id) {
  const hit = cache.get(id);
  if (hit && Date.now() - hit.at < TTL) return hit.items;
  const res = await fetch(`https://drive.google.com/embeddedfolderview?id=${id}#list`, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`Drive ${res.status}`);
  const html = await res.text();
  const items = [...html.matchAll(/id="entry-([\w-]+)"[\s\S]*?href="([^"]+)"[\s\S]*?flip-entry-title">([^<]*)</g)]
    .map(([, fid, href, name]) => ({ id: fid, name: unescape(name).trim(), folder: href.includes('/folders/') }));
  cache.set(id, { at: Date.now(), items });
  return items;
}

const IMAGE = /\.(png|jpe?g|webp)$/i;
const LABELS = { desktop: 'Desktop', celular: 'Phone', phone: 'Phone', ipad: 'iPad', ultrawide: 'Ultrawide' };
const ORDER = ['Desktop', 'Phone', 'iPad', 'Ultrawide'];

/** Nome limpo para casar com o catálogo: sem "Cópia de", sem extensão, sem acento ("015-xadrez-reflexo-na-agua"). */
export const fileKey = (name) => name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/\.(png|jpe?g|webp)$/, '').replace(/^((copia de|copy of)\s+)+/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const files = (items) => {
  const seen = new Set();
  return items.filter((i) => !i.folder && IMAGE.test(i.name)).map((i) => ({ id: i.id, key: fileKey(i.name) }))
    .filter((f) => !seen.has(f.key) && seen.add(f.key)).sort((a, b) => a.key.localeCompare(b.key));
};

/** As versões de celular de algumas artes (pelo número do arquivo), tiradas da subpasta Phone de outra coleção. */
export async function phoneVersions(link, wanted) {
  const id = folderId(link), num = (k) => (k.match(/^\d{3}(?=-)/) || [])[0];
  const sub = id && (await listFolder(id)).find((i) => i.folder && LABELS[i.name.trim().toLowerCase()] === 'Phone');
  if (!sub) return [];
  const phone = files(await listFolder(sub.id));
  return wanted.map((w) => { const f = num(w.key) && (phone.find((x) => x.key === w.key) || phone.find((x) => num(x.key) === num(w.key))); return f && { id: f.id, key: w.key }; }).filter(Boolean);
}

/** Artes de uma coleção, separadas por tela: [{ label, files: [{ id, key }] }]. */
export async function sectionsOf(link) {
  const id = folderId(link);
  if (!id) return [];
  const root = await listFolder(id);
  const out = [{ label: 'Desktop', files: files(root) }];
  const subs = await Promise.all(root.filter((i) => i.folder).map(async (f) => (
    { label: LABELS[f.name.trim().toLowerCase()] || f.name.trim(), files: files(await listFolder(f.id)) })));
  for (const s of subs) {
    const same = out.find((o) => o.label === s.label);
    if (same) same.files.push(...s.files.filter((f) => !same.files.some((x) => x.key === f.key))); else out.push(s);
  }
  const rank = (l) => (ORDER.indexOf(l) + 1) || 99;
  return out.filter((s) => s.files.length).sort((a, b) => rank(a.label) - rank(b.label));
}
