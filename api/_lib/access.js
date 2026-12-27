// Acesso liberado à mão (dono, suporte), sem compra no Stripe. Fica na variável MEMBERS_ACCESS da Vercel, fora do repositório:
// JSON com o e-mail e os produtos, ex.: {"pessoa@exemplo.com":["complete"]} (chaves de api/_lib/products.js).
import { normalizeCart } from './products.js';

export function grantedKeys(email) {
  const who = String(email || '').trim().toLowerCase();
  if (!who) return [];
  let list;
  try { list = JSON.parse(process.env.MEMBERS_ACCESS || '{}'); }
  catch { console.error('MEMBERS_ACCESS não é um JSON válido'); return []; }
  const hit = Object.entries(list || {}).find(([k]) => k.trim().toLowerCase() === who);
  return hit ? normalizeCart(hit[1]) : [];
}
