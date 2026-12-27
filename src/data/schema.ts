// Dados estruturados (JSON-LD) compartilhados: a organização e o Product de cada coleção à venda.
// Nos dados para o Google o nome da marca fica sem ™ (regra da marca) e sem os espaços que não quebram linha.
import { SITE } from '../config';
import { PRODUCTS } from '../../api/_lib/products.js';
import { preview } from './wallpapers';
import type { Wallpaper } from './wallpapers';

const abs = (p: string) => new URL(p, SITE.url).href;
export const ORG_ID = `${SITE.url}/#org`;
export const WEBSITE_ID = `${SITE.url}/#website`;

/** Texto para o JSON-LD: tira o ™ e troca o espaço que não quebra linha por espaço comum. */
export const plain = (s: string) => s.replace(/\s*™/g, '').replace(/ /g, ' ');

// Política de reembolso (página /refunds): 14 dias, reembolso integral, sem custo, pedido por e-mail.
// Produto digital: não há devolução física, então não vai returnMethod.
// applicableCountry é obrigatório para o Google; a política vale para todos, aqui ficam os principais mercados.
const MARKETS = ['US', 'CA', 'GB', 'IE', 'AU', 'NZ', 'DE', 'FR', 'ES', 'IT', 'NL', 'PT', 'BR', 'MX'];
export const RETURN_POLICY = {
  '@type': 'MerchantReturnPolicy',
  applicableCountry: MARKETS,
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: 14,
  returnFees: 'https://schema.org/FreeReturn',
  refundType: 'https://schema.org/FullRefund',
  merchantReturnLink: abs('/refunds'),
};

/** Product de uma coleção (ou do Editions): preço vem de products.js, o mesmo que o checkout cobra. */
export function productLd(key: string, opts: { images: Wallpaper[]; description: string; name?: string; sku?: string }) {
  const p = PRODUCTS[key];
  const url = abs(p.page);
  return {
    '@context': 'https://schema.org', '@type': 'Product', '@id': `${url}#product`,
    name: opts.name ?? plain(p.name),
    description: plain(opts.description),
    url,
    sku: opts.sku ?? `vespro-${key}`,
    image: opts.images.slice(0, 3).map((w) => abs(preview(w))),
    brand: { '@type': 'Brand', name: SITE.name },
    offers: {
      '@type': 'Offer', url,
      price: (p.price / 100).toFixed(2), priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': ORG_ID },
      hasMerchantReturnPolicy: RETURN_POLICY,
    },
  };
}
