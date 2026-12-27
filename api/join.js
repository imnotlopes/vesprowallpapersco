// POST /api/join {email} → entra na lista de novidades (uma arte grátis por mês e lançamentos). Botão da área de membros:
// o clique é o consentimento, com o texto do que a pessoa vai receber ao lado.
import { subscribe, validEmail } from './_lib/klaviyo.js';
import { allow, ipOf, jsonBody, MIN, DAY } from './_lib/limit.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const email = String(jsonBody(req)?.email || '').trim().toLowerCase();
  if (!validEmail(email)) return res.status(400).json({ ok: false, error: 'Please enter a valid email.' });
  if (!allow(`join:ip:${ipOf(req)}`, 5, 10 * MIN)) return res.status(429).json({ ok: false, error: 'Too many requests. Please wait a few minutes and try again.' });
  if (!allow(`join:mail:${email}`, 2, DAY)) return res.status(200).json({ ok: true });
  try { await subscribe({ email, source: 'Members area' }); return res.status(200).json({ ok: true }); }
  catch (e) { console.error(e); return res.status(502).json({ ok: false, error: 'Something went wrong. Please try again.' }); }
}
