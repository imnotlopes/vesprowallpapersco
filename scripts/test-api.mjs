// Testes das funções da Vercel com Stripe e Klaviyo simulados (node scripts/test-api.mjs).
import crypto from 'node:crypto';
import { Readable } from 'node:stream';
process.env.STRIPE_SECRET_KEY = 'sk_test_x'; process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test';
process.env.KLAVIYO_PRIVATE_KEY = 'pk_test'; process.env.KLAVIYO_LIST_ID = 'LIST1';
process.env.DELIVERY_LINKS = JSON.stringify({ free: 'https://drive/folders/freeFolder00000000000000', complete: 'https://drive/folders/completeFolder0000000000',
  ocean: 'https://drive/folders/oceanFolder00000000000000', cities: 'https://drive/folders/brokenFolder000000000000' });

const calls = [];
globalThis.fetch = async (url, opt = {}) => {
  calls.push({ url: String(url), method: opt.method || 'GET', body: opt.body, headers: opt.headers || {} });
  const u = String(url);
  const json = (o, status = 200) => ({ ok: status < 400, status, json: async () => o, text: async () => JSON.stringify(o) });
  if (u.includes('/line_items')) return json({ data: [
    { description: 'VESPRO™ Tides & Tempests Edition 01', amount_total: 249 }, { description: 'VESPRO™ Metropolis Edition 01', amount_total: 249 }] });
  if (u.includes('/checkout/sessions?')) return json({ data: decodeURIComponent(u).includes('nobody@') ? [] : [
    { id: 'cs_test_old1', payment_status: 'paid', metadata: { product: 'ocean' } },
    { id: 'cs_test_old2', payment_status: 'paid', metadata: { products: 'cities' } },
    { id: 'cs_test_back', payment_status: 'paid', metadata: { products: 'signature' }, payment_intent: { latest_charge: { refunded: true } } },
    { id: 'cs_test_un', payment_status: 'unpaid', metadata: { products: 'complete' } }] });
  if (u.includes('embeddedfolderview')) {
    const id = u.match(/id=([\w-]+)/)[1];
    const e = (fid, name, href) => `<div class="flip-entry" id="entry-${fid}"><a href="${href}"><div class="flip-entry-title">${name}</div></a></div>`;
    const f = (fid, name) => e(fid, name, `https://drive.google.com/file/d/${fid}/view`);
    const html = id.startsWith('oceanFolder') ? f('FILE1', 'C\u00f3pia de 030-tubarao.png') + f('FILE2', '038-veleiro-mar-aberto.png') + f('FILE9', 'leia-me.txt')
      : id.startsWith('completeFolder') ? e('phoneFolder0000000000000', 'Phone', 'https://drive.google.com/drive/folders/phoneFolder0000000000000') + f('FILE3', '038-veleiro-mar-aberto.png')
      : id.startsWith('freeFolder') ? f('FREE1', '038-veleiro-mar-aberto.png')
      : id.startsWith('phoneFolder') ? f('FILE4', 'a.png') + f('FILE5', '038-veleiro.jpg') : null;
    return html ? { ok: true, status: 200, text: async () => html } : { ok: false, status: 404, text: async () => '' };
  }
  if (u.endsWith('/checkout/sessions')) return json({ url: 'https://checkout.stripe.com/c/pay/cs_test_123', id: 'cs_test_123' });
  if (u.includes('/checkout/sessions/cs_test_123')) return json({ id: 'cs_test_123', payment_status: 'paid', amount_total: 1499, currency: 'usd', metadata: { products: 'complete', source: 'google' } });
  if (u.includes('/checkout/sessions/cs_test_789')) return json({ id: 'cs_test_789', payment_status: 'paid', amount_total: 799, currency: 'usd', customer_details: { email: 'buyer@example.com' }, metadata: { products: 'signature' } });
  if (u.includes('/checkout/sessions/cs_test_full')) return json({ id: 'cs_test_full', payment_status: 'paid', amount_total: 1999, currency: 'usd', metadata: { products: 'complete' } });
  if (u.includes('/checkout/sessions/cs_test_456')) return json({ id: 'cs_test_456', payment_status: 'unpaid', amount_total: 598, currency: 'usd', metadata: { products: 'ocean,cities' } });
  if (u.includes('a.klaviyo.com') && globalThis.klaviyoOff) return json({ errors: [{ detail: 'fora do ar' }] }, 500);
  if (u.includes('a.klaviyo.com/api/profiles?')) return json({ data: decodeURIComponent(u).includes('"gift@') ? [{ attributes: { properties: { FreePack: true } } }] : [] });
  if (u.includes('a.klaviyo.com')) return { ok: true, status: 202, json: async () => null, text: async () => '' };
  return json({ error: { message: 'unmocked ' + u } }, 500);
};
function mkRes() { const r = { code: 200, headers: {}, body: null,
  status(c) { this.code = c; return this; }, send(b) { this.body = b; return this; }, json(b) { this.body = b; return this; },
  setHeader(k, v) { this.headers[k] = v; }, writeHead(c, h) { this.code = c; Object.assign(this.headers, h); }, end() {} }; return r; }
const ok = (cond, msg) => { console.log((cond ? 'OK   ' : 'FALHA') + ' ' + msg); if (!cond) process.exitCode = 1; };
const kEvents = () => calls.filter((c) => c.url.endsWith('/api/events')).map((c) => JSON.parse(c.body).data.attributes);
const kSubs = () => calls.filter((c) => c.url.includes('profile-subscription-bulk-create-jobs')).map((c) => JSON.parse(c.body).data);
const checkout = (await import('../api/checkout.js')).default;

// checkout: um pack pelo botão "Buy"
let res = mkRes(); calls.length = 0;
await checkout({ url: '/api/checkout?product=ocean&src=google&back=wallpapers/ocean', method: 'GET' }, res);
let body = new URLSearchParams(calls[0].body);
ok(res.code === 303 && res.headers.Location.startsWith('https://checkout.stripe.com'), 'checkout redireciona para o Stripe');
ok(body.get('line_items[0][price_data][unit_amount]') === '249' && body.get('metadata[products]') === 'ocean' && body.get('metadata[source]') === 'google', 'checkout envia preço, produto e origem');
ok(body.get('custom_text[submit][message]').includes('members area') && body.get('custom_text[submit][message]').length < 1200 && body.get('success_url').startsWith('https://www.vesprowallpapers.com/thank-you?session_id='), 'checkout avisa da área de membros antes de pagar');
ok(/Open and download at www\.vesprowallpapers\.com\/members with this email\.$/.test(body.get('payment_intent_data[description]')), 'recibo da Stripe leva o endereço da área');
ok(body.get('cancel_url') === 'https://www.vesprowallpapers.com/wallpapers/ocean', 'checkout volta para a página de origem se cancelar');
ok(!kEvents().length, 'sem e-mail, nada vai para o Klaviyo');
res = mkRes(); await checkout({ url: '/api/checkout?product=hack', method: 'GET' }, res);
ok(res.code === 404, 'produto inexistente é recusado');

// checkout: carrinho com vários packs, e-mail e consentimento
res = mkRes(); calls.length = 0;
await checkout({ url: '/api/checkout', method: 'POST', body: { items: 'ocean,cities,ocean,hack', email: 'Cart@Example.com', consent: '1', src: 'pinterest', back: 'wallpapers' } }, res);
body = new URLSearchParams(calls[0].body);
ok(res.code === 303 && body.get('line_items[1][price_data][unit_amount]') === '249' && !body.has('line_items[2][quantity]'), 'carrinho vira 2 itens no Stripe (repetido e inválido saem)');
ok(body.get('metadata[products]') === 'ocean,cities' && body.get('customer_email') === 'cart@example.com', 'carrinho leva os produtos e já preenche o e-mail');
let ev = kEvents()[0];
ok(ev && ev.metric.data.attributes.name === 'Started Checkout' && ev.value === 4.98 && ev.properties.CartURL.endsWith('?cart=ocean,cities') && ev.unique_id === 'cs_test_123', 'com consentimento, registra Started Checkout com link do carrinho');
ok(kSubs().length === 1 && kSubs()[0].relationships.list.data.id === 'LIST1', 'com consentimento, inscreve na lista de novidades');
ok(calls.find((c) => c.url.includes('klaviyo')).headers.revision === '2026-10-15', 'Klaviyo recebe o cabeçalho de versão da API');
res = mkRes(); calls.length = 0;
await checkout({ url: '/api/checkout', method: 'POST', body: 'items=ocean%2Ccities&email=cart%40example.com&src=google' }, res);
ok(res.code === 303 && !kEvents().length && !kSubs().length, 'sem consentimento: checkout normal, sem e-mail de carrinho abandonado');
res = mkRes(); calls.length = 0;
await checkout({ url: '/api/checkout', method: 'POST', body: { items: 'ocean,complete,cities' } }, res);
body = new URLSearchParams(calls[0].body);
ok(body.get('metadata[products]') === 'complete' && body.get('line_items[0][price_data][unit_amount]') === '1499' && !body.has('line_items[1][quantity]') && body.get('metadata[offer]') === 'bump', 'Editions com coleções no carrinho: substitui as coleções e sai a preço de carrinho ($14.99)');

// ofertas: Editions sozinho, order bump do "Buy", combo de 3+ coleções e upgrade pós-compra
const line = (b, i) => b.get(`line_items[${i}][price_data][unit_amount]`);
res = mkRes(); calls.length = 0; await checkout({ url: '/api/checkout?product=complete', method: 'GET' }, res);
body = new URLSearchParams(calls[0].body);
ok(line(body, 0) === '1999' && !body.has('metadata[offer]'), 'Editions comprado sozinho custa o preço cheio ($19.99)');
res = mkRes(); calls.length = 0; await checkout({ url: '/api/checkout?items=signature,complete&src=google&back=collections/signature', method: 'GET' }, res);
body = new URLSearchParams(calls[0].body);
ok(res.code === 303 && line(body, 0) === '1499' && body.get('metadata[products]') === 'complete' && body.get('metadata[offer]') === 'bump', 'order bump aceito: Editions a $14.99 no lugar da coleção');
res = mkRes(); calls.length = 0; await checkout({ url: '/api/checkout', method: 'POST', body: { items: 'ocean,signature' } }, res);
body = new URLSearchParams(calls[0].body);
ok(line(body, 0) === '249' && line(body, 1) === '799' && !body.has('metadata[offer]'), 'duas coleções: sem desconto de combo');
res = mkRes(); calls.length = 0; await checkout({ url: '/api/checkout', method: 'POST', body: { items: 'ocean,signature,shadows' } }, res);
body = new URLSearchParams(calls[0].body);
ok(line(body, 0) === '199' && line(body, 1) === '639' && line(body, 2) === '399' && body.get('metadata[offer]') === 'bundle', 'três coleções: 20% de desconto em cada');
res = mkRes(); calls.length = 0; await checkout({ url: '/api/checkout?upgrade=cs_test_789&back=thank-you', method: 'GET' }, res);
body = new URLSearchParams(calls.find((c) => c.method === 'POST').body);
ok(res.code === 303 && line(body, 0) === '1200' && body.get('metadata[upgrade_from]') === 'cs_test_789' && body.get('customer_email') === 'buyer@example.com', 'upgrade pós-compra: $19.99 menos os $7.99 pagos, com o e-mail já preenchido');
res = mkRes(); calls.length = 0; await checkout({ url: '/api/checkout?upgrade=cs_test_456', method: 'GET' }, res);
ok(res.code === 400 && !calls.some((c) => c.method === 'POST'), 'upgrade de pedido não pago é recusado');
res = mkRes(); calls.length = 0; await checkout({ url: '/api/checkout?upgrade=cs_test_full', method: 'GET' }, res);
ok(res.code === 400 && !calls.some((c) => c.method === 'POST'), 'upgrade de quem já tem o Editions é recusado');
res = mkRes(); calls.length = 0; await checkout({ url: '/api/checkout?upgrade=../../x', method: 'GET' }, res);
ok(res.code === 400 && !calls.length, 'upgrade com id inválido é recusado sem consultar o Stripe');

// webhook
const wh = (await import('../api/stripe-webhook.js')).default;
const event = JSON.stringify({ type: 'checkout.session.completed', data: { object: { id: 'cs_1', payment_status: 'paid', amount_total: 498, customer_details: { email: 'buyer@example.com' }, metadata: { products: 'ocean,cities', source: 'google' } } } });
const t = Math.floor(Date.now() / 1000), sig = crypto.createHmac('sha256', 'whsec_test').update(`${t}.${event}`).digest('hex');
const req = (h) => Object.assign(Readable.from([Buffer.from(event)]), { method: 'POST', headers: h });
res = mkRes(); calls.length = 0; await wh(req({ 'stripe-signature': `t=${t},v1=${sig}` }), res);
ev = kEvents()[0];
ok(res.code === 200 && res.body.delivered === true, 'webhook válido entrega o pedido');
ok(ev && ev.metric.data.attributes.name === 'Placed Order' && ev.profile.data.attributes.email === 'buyer@example.com' && ev.value === 4.98 && ev.unique_id === 'cs_1', 'Placed Order vai para o comprador com valor e id único');
ok(ev.properties.Items.map((i) => i.DownloadLink).join() === [`ocean`, `cities`].map((k) => `https://www.vesprowallpapers.com/members?order=${ev.unique_id}&c=${k}`).join(), 'Placed Order leva cada pack para a página Members area');
ok(ev.properties.Items.map((i) => i.Price).join() === '$2.49,$2.49' && ev.properties.Items[0].ImageURL.endsWith('/img/email/ocean.jpg?v=lg1') && ev.properties.Total === '$4.98' && ev.properties.OrderNumber === 'VSP-CS_1', 'Placed Order leva capa, preço de cada item, total e número do pedido para o e-mail');
const recs = ev.properties.Recommendations;
ok(recs.length === 3 && recs[0].ProductID === 'complete' && recs[0].Price === '$15.01' && recs[0].URL.includes('upgrade=cs_1') && !recs.some((r) => ['ocean', 'cities'].includes(r.ProductID)), 'ofertas do pedido: Editions com preço de upgrade e coleções que a pessoa ainda não tem');
res = mkRes(); calls.length = 0; await wh(req({ 'stripe-signature': `t=${t},v1=${'0'.repeat(64)}` }), res);
ok(res.code === 400 && !calls.length, 'assinatura falsa é recusada e nada é enviado');

// pack grátis
const fp = (await import('../api/free-pack.js')).default;
res = mkRes(); calls.length = 0; await fp({ method: 'POST', body: { email: 'Fan@Example.com', marketing: false, device: 'mac' } }, res);
ev = kEvents()[0];
ok(res.body.ok && ev.metric.data.attributes.name === 'Requested Free Pack' && ev.properties.DownloadLink.endsWith('/members?free=1') && ev.profile.data.attributes.email === 'fan@example.com', 'pack grátis registra o evento com o link');
ok(ev.properties.ImageURL.endsWith('/img/email/free.jpg?v=lg1') && ev.properties.Recommendations[0].Price === '$19.99', 'pack grátis leva a capa e as ofertas (Editions a preço cheio)');
ok(!kSubs().length, 'sem a caixa marcada, não entra na lista de novidades');
res = mkRes(); calls.length = 0; await fp({ method: 'POST', body: { email: 'fan@example.com', marketing: true } }, res);
ok(kSubs().length === 1, 'com a caixa marcada, entra na lista de novidades');
res = mkRes(); calls.length = 0; await fp({ method: 'POST', body: { email: 'bot@example.com', website: 'x' } }, res);
ok(res.body.ok && !calls.length, 'robô (campo escondido preenchido) não dispara envio');
res = mkRes(); await fp({ method: 'POST', body: { email: 'nao-e-email' } }, res);
ok(res.code === 400, 'e-mail inválido é recusado');

// reenvio de links
res = mkRes(); calls.length = 0; await (await import('../api/resend-links.js')).default({ method: 'POST', body: { email: 'buyer@example.com' } }, res);
ev = kEvents()[0];
const links = ev ? ev.properties.Items.map((i) => i.DownloadLink).join() : '';
ok(res.body.ok && ev && ev.metric.data.attributes.name === 'Requested Download Links' && links === 'https://www.vesprowallpapers.com/members?order=cs_test_old1&c=ocean,https://www.vesprowallpapers.com/members?order=cs_test_old2&c=cities', 'reenvio manda só o que foi pago (pedidos antigos e novos)');
ok(ev.properties.Items[1].ImageURL.endsWith('/img/email/cities.jpg?v=lg1') && ev.properties.Recommendations[0].URL.endsWith('/collections/complete'), 'reenvio leva as capas e as ofertas');

// pedido (Purchase + links na página de obrigado)
const order = (await import('../api/order.js')).default;
res = mkRes(); await order({ url: '/api/order?session_id=cs_test_123' }, res);
ok(res.body.ok && res.body.value === 14.99 && res.body.currency === 'USD' && res.body.products[0] === 'complete', 'pedido devolve valor e produto para o Purchase');
ok(res.body.items.length === 1 && res.body.items[0].link === 'https://drive/folders/completeFolder0000000000', 'pedido pago mostra o link de download na página de obrigado');
res = mkRes(); await order({ url: '/api/order?session_id=cs_test_456' }, res);
ok(!res.body.ok && res.body.items.length === 0, 'pedido não pago não mostra links');
res = mkRes(); await order({ url: '/api/order?session_id=../../etc' }, res);
ok(res.code === 400, 'id de sessão inválido é recusado');

// proteção contra abuso (limites por IP e por e-mail) e corpo malformado
const fp2 = (await import('../api/free-pack.js')).default, rl2 = (await import('../api/resend-links.js')).default;
res = mkRes(); calls.length = 0; await fp({ method: 'POST', body: { email: 'fan@example.com' } }, res);
ok(res.body.ok && !kEvents().length, 'pack grátis: o mesmo e-mail não recebe mais de 2 por dia (responde ok sem reenviar)');
let last; for (let i = 0; i < 6; i++) { last = mkRes(); await fp2({ method: 'POST', headers: { 'x-forwarded-for': '9.9.9.9' }, body: { email: `p${i}@example.com` } }, last); }
ok(last.code === 429, 'pack grátis: mais de 5 pedidos em 10 min do mesmo IP são barrados');
res = mkRes(); await fp2({ method: 'POST', body: '{nao-e-json' }, res);
ok(res.code === 400, 'pack grátis: corpo malformado recebe 400 (não derruba a função)');
for (let i = 0; i < 3; i++) await rl2({ method: 'POST', headers: { 'x-forwarded-for': `7.7.7.${i}` }, body: { email: 'buyer@example.com' } }, mkRes());
res = mkRes(); calls.length = 0; await rl2({ method: 'POST', headers: { 'x-forwarded-for': '7.7.7.9' }, body: { email: 'buyer@example.com' } }, res);
ok(res.body.ok && !kEvents().length, 'reenvio: no máximo 3 por hora para o mesmo e-mail (mesma resposta, sem reenviar)');
for (let i = 0; i < 6; i++) { calls.length = 0; await checkout({ url: '/api/checkout', method: 'POST', headers: { 'x-forwarded-for': '5.5.5.5' }, body: { items: 'ocean', email: `s${i}@example.com`, consent: '1' } }, mkRes()); }
ok(!kSubs().length, 'checkout: mais de 5 inscrições por hora do mesmo IP param de inscrever');
for (let i = 0; i < 40; i++) { last = mkRes(); await checkout({ url: '/api/checkout?product=ocean', method: 'GET', headers: { 'x-forwarded-for': '6.6.6.6' } }, last); }
ok(last.code === 303, 'checkout: 40 sessões em 10 min do mesmo IP ainda passam');
last = mkRes(); await checkout({ url: '/api/checkout?product=ocean', method: 'GET', headers: { 'x-forwarded-for': '6.6.6.6' } }, last);
ok(last.code === 429, 'checkout: a 41ª sessão em 10 min do mesmo IP é barrada');

// área de membros: artes de cada compra, direto das pastas de entrega
const lib = (await import('../api/library.js')).default;
const area = async (body, ip = '9.9.9.1') => { const r = mkRes(); await lib({ method: 'POST', body, headers: { 'x-forwarded-for': ip } }, r); return r; };
res = await area({ email: 'buyer@example.com' });
ok(res.code === 200 && res.body.products.join() === 'ocean,cities', 'área: mostra só o pago (reembolsado e não pago ficam fora)');
const oc = res.body.groups.find((g) => g.key === 'ocean'), ci = res.body.groups.find((g) => g.key === 'cities');
ok(oc.sections.length === 1 && oc.sections[0].files.map((f) => `${f.id}:${f.key}`).join() === 'FILE1:030-tubarao,FILE2:038-veleiro-mar-aberto', 'área: lista as artes da pasta, sem "Cópia de" e sem o que não é imagem');
ok(ci.sections.length === 0 && ci.folder.includes('brokenFolder'), 'área: pasta fora do ar ainda entrega o link dela');
res = await area({ order: 'cs_test_full' });
const ed = res.body.groups[0], again = res.body.groups.find((g) => g.key === 'ocean');
ok(ed.key === 'complete' && ed.sections.map((s) => `${s.label}${s.files.length}`).join() === 'Phone2', 'área: Editions separado por tela, sem repetir o que já está nas coleções');
ok(again && again.sections[0].files.length === 2 && res.body.upgrade === null, 'área: Editions abre cada coleção inteira e não oferece upgrade');
res = await area({ order: 'cs_test_789' });
ok(res.body.products.join() === 'signature,ocean,cities', 'área: o link de um pedido abre também as outras compras do mesmo e-mail');
ok(res.body.upgrade.order === 'cs_test_789' && res.body.upgrade.price === 1200, 'área: Editions pela diferença do que já foi pago');
ok(!JSON.stringify(res.body).includes('buyer@'), 'área: o e-mail do pedido não sai na resposta');
res = await area({ order: 'cs_test_456' }); ok(res.code === 404, 'área: pedido não pago não abre');
res = await area({ email: 'nobody@example.com' }); ok(res.code === 404 && res.body.code === 'not_found', 'área: e-mail sem compra avisa');
process.env.MEMBERS_ACCESS = '{"Dono@Example.com":["complete"],"buyer@example.com":["winter","naoexiste"]}';
res = await area({ email: ' dono@example.com ' }, '9.9.9.3'); ok(res.code === 200 && res.body.products.join() === 'complete' && res.body.upgrade === null, 'área: acesso liberado à mão abre sem compra');
res = await area({ email: 'buyer@example.com' }, '9.9.9.3'); ok(res.body.products.join() === 'ocean,cities,winter', 'área: acesso à mão soma com as compras e ignora produto que não existe');
res = await area({ email: 'nobody@example.com' }, '9.9.9.3'); ok(res.code === 404, 'área: acesso à mão não abre para outro e-mail');
process.env.MEMBERS_ACCESS = '{quebrado'; res = await area({ email: 'buyer@example.com' }, '9.9.9.3'); ok(res.code === 200 && res.body.products.join() === 'ocean,cities', 'área: variável com erro não derruba a área');
delete process.env.MEMBERS_ACCESS;
res = await area({ free: true }); ok(res.code === 200 && res.body.products.join() === 'free' && res.body.groups.every((g) => g.key === 'free'), 'área: link do pack grátis abre só o pack grátis');
res = await area({ email: 'Gift@nobody@'.slice(0, 5) + 'nobody@x.com' }, '9.9.9.4'); ok(res.code === 400, 'área: e-mail com duas arrobas é recusado');
res = await area({ email: 'nobody@example.com', free: true }, '9.9.9.4'); ok(res.code === 200 && res.body.products.join() === 'free' && res.body.groups.every((g) => g.key === 'free'), 'área: quem acabou de pedir o pack grátis entra com o e-mail');
res = await area({ email: 'buyer@example.com', free: true }, '9.9.9.4'); ok(res.body.products.join() === 'ocean,cities', 'área: quem pediu o grátis e depois comprou vê as compras');
res = await area({ email: 'x', free: true }, '9.9.9.4'); ok(res.code === 400, 'área: pack grátis com e-mail inválido é recusado');
res = await area({ email: 'a"b@example.com' }, '9.9.9.4'); ok(res.code !== 502, 'área: aspas no e-mail não quebram a consulta');
res = await area({ email: 'x' }); ok(res.code === 400, 'área: e-mail inválido é recusado');
for (let i = 0; i < 21; i++) res = await area({ email: 'x@example.com' }, '9.9.9.2');
ok(res.code === 429, 'área: limita tentativas por IP');

// pack grátis como porta de entrada: volta pelo e-mail em outro aparelho, funciona com o Klaviyo fora do ar e entra na lista pela área
const gift = globalThis.fetch;
globalThis.fetch = async (u, o) => (String(u).includes('/checkout/sessions?') && decodeURIComponent(String(u)).toLowerCase().includes('gift@') ? { ok: true, status: 200, json: async () => ({ data: [] }), text: async () => '' } : gift(u, o));
res = await area({ email: 'Gift@example.com' }, '9.9.9.5'); ok(res.code === 200 && res.body.products.join() === 'free', 'área: em outro aparelho, o Klaviyo confirma o pack grátis pelo e-mail');
globalThis.klaviyoOff = true;
res = await area({ email: 'nobody@example.com' }, '9.9.9.5'); ok(res.code === 404, 'área: Klaviyo fora do ar não derruba a entrada');
res = mkRes(); await fp({ method: 'POST', headers: { 'x-forwarded-for': '8.8.8.1' }, body: { email: 'novo@example.com', marketing: true } }, res);
ok(res.code === 200 && res.body.ok && res.body.mailed === false, 'pack grátis: Klaviyo fora do ar ainda abre a área');
globalThis.klaviyoOff = false;
const join = (await import('../api/join.js')).default, enterList = async (email, ip) => { const r = mkRes(); await join({ method: 'POST', headers: { 'x-forwarded-for': ip }, body: { email } }, r); return r; };
calls.length = 0; res = await enterList('Fan2@Example.com', '8.8.8.2');
ok(res.body.ok && kSubs().length === 1 && kSubs()[0].attributes.profiles.data[0].attributes.email === 'fan2@example.com' && !kEvents().length, 'lista: o botão da área inscreve uma vez, sem reenviar o pack');
res = await enterList('x', '8.8.8.2'); ok(res.code === 400, 'lista: e-mail inválido é recusado');
for (let i = 0; i < 6; i++) res = await enterList(`l${i}@example.com`, '8.8.8.3'); ok(res.code === 429, 'lista: limita inscrições por IP');
res = await area({ free: true }, '9.9.9.6');
ok(res.body.groups[0].sections.map((s) => `${s.label}:${s.files.map((f) => f.id)}`).join() === 'Desktop:FREE1,Phone:FILE5' && !JSON.stringify(res.body).includes('FILE4'), 'área: pack grátis traz a versão de celular das mesmas artes, e só delas');
