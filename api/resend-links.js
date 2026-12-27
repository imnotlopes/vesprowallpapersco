// POST /api/resend-links {email} → procura os pedidos pagos desse e-mail no Stripe e registra
// "Requested Download Links" no Klaviyo com os links da área de membros (o fluxo manda o e-mail).
// Resposta sempre igual (não revela se o e-mail comprou ou não).
import { itemsFor, areaLink } from './_lib/links.js';
import { ordersByEmail, keysOf } from './_lib/orders.js';
import { trackEvent, validEmail, METRICS } from './_lib/klaviyo.js';
import { productCard, recommendations } from './_lib/email-data.js';
import { allow, ipOf, jsonBody, MIN, HOUR } from './_lib/limit.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const b = jsonBody(req);
  if (!b) return res.status(400).json({ ok: false, error: 'Invalid request.' });
  const email = String(b.email || '').trim().toLowerCase();
  if (!validEmail(email)) return res.status(400).json({ ok: false, error: 'Please enter a valid email.' });
  // até 5 pedidos a cada 10 min por IP; o mesmo e-mail recebe no máximo 3 reenvios por hora (depois, mesma resposta sem reenviar)
  if (!allow(`resend:ip:${ipOf(req)}`, 5, 10 * MIN)) return res.status(429).json({ ok: false, error: 'Too many requests. Please wait a few minutes and try again.' });
  if (!allow(`resend:mail:${email}`, 3, HOUR)) return res.status(200).json({ ok: true });
  try {
    const orders = await ordersByEmail(b.email);
    const keys = keysOf(orders);
    const items = itemsFor(keys);
    if (items.length) {
      await trackEvent({ email, metric: METRICS.resend, properties: {
        ItemNames: items.map((i) => i.name),
        Items: items.map((i) => ({ ...productCard(i.key), DownloadLink: areaLink((orders.find((o) => o.keys.includes(i.key)) || orders[0]).id, i.key) })),
        Recommendations: recommendations(keys),
      } });
    }
  } catch (e) {
    console.error(e);
  }
  return res.status(200).json({ ok: true });
}
