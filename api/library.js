// POST /api/library {email}, {order: "cs_…"}, {free: true} ou {email, free: true} → todas as artes que a pessoa tem, com o id de cada arquivo
// para baixar direto (área de membros, /members). As compras vêm do Stripe e as artes das pastas de DELIVERY_LINKS.
// Quem só tem o pack grátis também entra pelo e-mail: free = true vem do aparelho que fez o pedido; nos outros, o Klaviyo confirma.
import { ordersByEmail, orderById, keysOf } from './_lib/orders.js';
import { grantedKeys } from './_lib/access.js';
import { deliveryLinks } from './_lib/links.js';
import { sectionsOf, phoneVersions } from './_lib/drive.js';
import { PRODUCTS, FREE_PACK, BRAND, upgradePrice, normalizeCart } from './_lib/products.js';
import { validEmail, hasFreePack } from './_lib/klaviyo.js';
import { allow, ipOf, jsonBody, MIN } from './_lib/limit.js';

const PACKS = Object.keys(PRODUCTS).filter((k) => PRODUCTS[k].kind === 'pack');
const title = (k) => (k === FREE_PACK.key ? `${BRAND} ${FREE_PACK.collection}` : `${BRAND} ${PRODUCTS[k].collection}`);

/** Uma coleção com as artes; se a pasta não responder, vai só o link dela (a pessoa nunca fica sem os arquivos). */
async function group(key, link) {
  try {
    const sections = await sectionsOf(link);
    if (!sections.length) console.error('Pasta de entrega VAZIA', key);
    return { key, name: title(key), folder: link, sections, empty: !sections.length };
  }
  catch (e) { console.error('Pasta de entrega sem resposta', key, e.message); return { key, name: title(key), folder: link, sections: [] }; }
}

export async function libraryFor(keys) {
  const links = deliveryLinks();
  // o Editions leva tudo: cada coleção inteira e a pasta dele só com o que não está em nenhuma coleção
  const all = keys.includes('complete');
  const wanted = [...(all ? ['complete', 'signature', 'shadows', 'sporting', ...PACKS] : keys), FREE_PACK.key];
  const groups = await Promise.all([...new Set(wanted)].filter((k) => links[k]).map((k) => group(k, links[k])));
  if (!all) {
    // a pasta do pack grátis só tem as de computador: as mesmas artes em versão de celular vêm da pasta do Editions (só essas saem na resposta)
    const gift = groups.find((g) => g.key === FREE_PACK.key);
    if (gift?.sections.length === 1) {
      const phone = await phoneVersions(links.complete, gift.sections[0].files).catch((e) => { console.error('Pack grátis sem as versões de celular', e.message); return []; });
      if (phone.length) gift.sections.push({ label: 'Phone', files: phone });
    }
    return groups.filter((g) => g.sections.length || g.key !== FREE_PACK.key);
  }
  const inPacks = new Set(groups.filter((g) => g.key !== 'complete').flatMap((g) => g.sections.flatMap((s) => s.files.map((f) => `${s.label}:${f.key}`))));
  return groups.map((g) => (g.key !== 'complete' ? g : { ...g, sections: g.sections
    .map((s) => ({ ...s, files: s.files.filter((f) => !inPacks.has(`${s.label}:${f.key}`)) })).filter((s) => s.files.length) }))
    .filter((g) => !g.empty && (g.sections.length || g.key !== FREE_PACK.key));
}

/** Pelo link do pedido entram também as outras compras do mesmo e-mail (o e-mail não sai na resposta). */
async function ordersFor(order, email) {
  if (!order) return ordersByEmail(email);
  const one = await orderById(order);
  if (!one) return [];
  const rest = one.email ? await ordersByEmail(one.email).catch((e) => { console.error(e); return []; }) : [];
  return [one, ...rest.filter((o) => o.id !== one.id)];
}

/** Desconto para o Editions: vale o pedido de maior valor (mesma conta de /api/checkout?upgrade=). */
function upgradeFor(orders, keys) {
  if (keys.includes('complete')) return null;
  const best = orders.reduce((a, o) => (o.paid > (a?.paid || 0) ? o : a), null);
  return best && { order: best.id, paid: best.paid, price: upgradePrice(best.paid) };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const b = jsonBody(req);
  if (!b) return res.status(400).json({ ok: false, error: 'Invalid request.' });
  const free = b.free === true, order = String(b.order || ''), email = String(b.email || '').trim();
  if (free && !email ? false : order ? !/^cs_(test|live)_[A-Za-z0-9]+$/.test(order) : !validEmail(email.toLowerCase())) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid email.' });
  }
  if (!allow(`library:${ipOf(req)}`, 20, 10 * MIN)) return res.status(429).json({ ok: false, error: 'Too many requests. Please wait a few minutes and try again.' });
  res.setHeader('Cache-Control', 'no-store');
  const freeOnly = async () => res.status(200).json({ ok: true, products: [FREE_PACK.key], upgrade: null, groups: await libraryFor([]) });
  if (free && !email) return freeOnly();   // link do e-mail do pack grátis
  try {
    const orders = await ordersFor(order, email).catch((e) => { if (free) { console.error(e); return []; } throw e; });
    const keys = normalizeCart([...keysOf(orders), ...(order ? [] : grantedKeys(email))]);   // compras + acesso liberado à mão
    if (!keys.length) {
      if (free || (!order && await hasFreePack(email.toLowerCase()).catch((e) => { console.error(e); return false; }))) return freeOnly();
      return res.status(404).json({ ok: false, code: 'not_found', error: order
        ? 'This order is not paid yet, or the link is incomplete. Try the email you used at checkout.'
        : 'We could not find an order or a free pack with this email. Check the spelling, or try the other email you may have used.' });
    }
    return res.status(200).json({ ok: true, products: keys, upgrade: upgradeFor(orders, keys), groups: await libraryFor(keys) });
  } catch (e) {
    console.error(e);
    return res.status(502).json({ ok: false, error: 'We could not load your wallpapers right now. Please try again in a minute.' });
  }
}
