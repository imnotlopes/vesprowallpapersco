// Pedidos pagos de um cliente no Stripe: base da área de membros e do reenvio de links.
// Pedido reembolsado por inteiro não conta mais.
import { stripe } from './stripe.js';
import { orderProducts, normalizeCart } from './products.js';

const EXPAND = 'payment_intent.latest_charge';
const valid = (s) => s?.payment_status === 'paid' && s.payment_intent?.latest_charge?.refunded !== true;

const order = (s) => ({ id: s.id, keys: orderProducts(s.metadata), paid: s.amount_total || 0 });

/** Pedidos pagos do e-mail, do mais novo para o mais antigo: [{ id, keys, paid }]. */
export async function ordersByEmail(raw) {
  const typed = String(raw).trim();
  const list = async (email) => {
    const q = { 'customer_details[email]': email, limit: 100 };
    try { return (await stripe('GET', '/checkout/sessions', { ...q, 'expand[0]': `data.${EXPAND}` })).data || []; }
    catch { return (await stripe('GET', '/checkout/sessions', q)).data || []; }   // chave restrita sem acesso aos pagamentos
  };
  // o Stripe guarda o e-mail como foi digitado no checkout: procura do jeito escrito e em minúsculas
  const found = (await Promise.all([...new Set([typed, typed.toLowerCase()])].map(list))).flat();
  const seen = new Set();
  return found.filter((s) => valid(s) && !seen.has(s.id) && seen.add(s.id)).map(order);
}

/** Pedido pago pelo id da sessão (link do e-mail e da página de obrigado); null se não estiver pago. */
export async function orderById(id) {
  let s;
  try { s = await stripe('GET', `/checkout/sessions/${id}`, { 'expand[0]': EXPAND }); }
  catch { s = await stripe('GET', `/checkout/sessions/${id}`); }
  return valid(s) ? { ...order(s), email: s.customer_details?.email || '' } : null;
}

export const keysOf = (orders) => normalizeCart(orders.flatMap((o) => o.keys));
