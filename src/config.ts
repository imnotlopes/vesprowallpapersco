// Configuração central da marca. Rastreamento: mesmo pixel e Clarity das landings VESPRO.
export const SITE = {
  name: 'VESPRO',
  url: 'https://www.vesprowallpapers.com',
  tagline: 'Oil painting wallpapers in 4K',
  description:
    'Hand-finished impasto oil painting wallpapers in 4K for MacBook, PC, iPhone and ultrawide monitors. Instant download, personal license.',
  email: 'support@vesprowallpapers.com',
  instagram: { handle: '@vesprowallpapers.co', url: 'https://www.instagram.com/vesprowallpapers.co/' },
  tiktok: { handle: '@vesprowallpapers', url: 'https://www.tiktok.com/@vesprowallpapers' },
  facebook: { handle: 'VesproWallpapers', url: 'https://www.facebook.com/profile.php?id=61595295119122' },
  locale: 'en',
  ogImage: '/img/previews/d29.webp?v=lg1',
  metaPixelId: '1665089428567245',
  clarityId: 'yyby7xt2qu',
  ga4Id: 'G-TPZKYJ4K6V',   // Google Analytics "VESPRO Mundo": o mesmo de todos os sites fora do Brasil
};

// Meta description sem cortar palavra no meio (o Google mostra cerca de 155 a 160 caracteres).
// Se o texto principal mais o complemento não couber, fica só o principal, cortado na última palavra inteira.
export function metaDescription(main: string, extra = '', max = 158): string {
  const full = extra ? `${main} ${extra}` : main;
  if (full.length <= max) return full;
  if (main.length <= max) return main;
  const cut = main.slice(0, max + 1);
  const end = cut.lastIndexOf(' ');
  return cut.slice(0, end > 0 ? end : max).replace(/[\s,;:·-]+$/, '');
}

// Menu do topo no padrão de loja global: "Wallpapers" abre o menu grande (coleções + telas); os demais são links.
export const NAV = [
  { href: '/wallpapers', label: 'Wallpapers', mega: true },
  { href: '/collections/complete', label: 'VESPRO™ Editions' },
  { href: '/free-4k-wallpapers', label: 'Free Wallpapers' },
  { href: '/refunds', label: '14-Day Guarantee' },
  { href: '/about', label: 'Our Story' },
];

// Páginas por tela (menu grande, menu do celular e busca)
export const SCREENS = [
  { href: '/macbook-wallpapers', label: 'MacBook wallpapers', q: 'mac macbook laptop apple' },
  { href: '/iphone-wallpapers', label: 'iPhone wallpapers', q: 'iphone phone mobile lock screen' },
  { href: '/4k-desktop-wallpapers', label: '4K desktop wallpapers', q: 'desktop pc windows monitor 4k' },
  { href: '/ultrawide-wallpapers', label: 'Ultrawide wallpapers', q: 'ultrawide 21:9 monitor 3440' },
];

// Colunas do rodapé (a coluna "Support" com o e-mail fica fixa no Footer.astro)
export const FOOTER = [
  {
    title: 'Main menu',
    links: [
      { href: '/wallpapers', label: 'Shop all wallpapers' },
      { href: '/collections/complete', label: 'VESPRO™ Editions' },
      { href: '/collections/signature', label: 'Signature' },
      { href: '/collections/shadows', label: 'Shadows' },
      { href: '/collections/sporting', label: 'Sporting' },
      { href: '/free-4k-wallpapers', label: 'Free wallpapers' },
      { href: '/about', label: 'Our story' },
    ],
  },
  {
    title: 'Useful links',
    links: [
      { href: '/contact', label: 'Contact' },
      { href: '/members', label: 'Members area' },
      { href: '/refunds', label: '14-day guarantee' },
      { href: '/shipping', label: 'Delivery' },
      { href: '/license', label: 'License' },
      { href: '/macbook-wallpapers', label: 'MacBook wallpapers' },
      { href: '/4k-desktop-wallpapers', label: '4K desktop wallpapers' },
      { href: '/iphone-wallpapers', label: 'iPhone wallpapers' },
      { href: '/privacy', label: 'Privacy policy' },
      { href: '/terms', label: 'Terms of service' },
    ],
  },
];
