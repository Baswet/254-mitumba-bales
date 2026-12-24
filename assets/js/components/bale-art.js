// Category garment icons, and the picture shown for every bale.
import { MEDIA } from '../data/media.js';
import { PRODUCTS } from '../data/catalogue.js';

export const ICONS = {
  tshirt: 'M30 20 L42 14 Q50 22 58 14 L70 20 L84 34 L74 44 L68 38 L68 86 L32 86 L32 38 L26 44 L16 34 Z',
  dress: 'M40 12 L60 12 L58 30 L66 40 L82 86 L18 86 L34 40 L42 30 Z',
  onesie: 'M34 14 L46 14 Q50 20 54 14 L66 14 L80 30 L72 38 L66 32 L66 62 L60 86 L54 86 L50 72 L46 86 L40 86 L34 62 L34 32 L28 38 L20 30 Z',
  sneaker: 'M10 62 L13 42 Q24 45 32 39 L44 29 L52 37 Q62 46 80 51 Q91 55 89 66 L89 73 L10 73 Z',
  bag: 'M30 34 Q30 16 50 16 Q70 16 70 34 L76 40 L76 84 Q76 89 71 89 L29 89 Q24 89 24 84 L24 40 Z M39 33 Q39 24 50 24 Q61 24 61 33 Z',
  jacket: 'M36 13 L64 13 L85 28 L87 80 L72 80 L70 47 L69 87 L31 87 L30 47 L28 80 L13 80 L15 28 Z',
  home: 'M50 14 L88 46 L79 46 L79 86 L21 86 L21 46 L12 46 Z',
};

export function iconSvg(name, cls = 'icon-garment') {
  return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><path d="${ICONS[name] || ICONS.tshirt}" fill="currentColor" fill-rule="evenodd"/></svg>`;
}

const url = (m, name, w) => `assets/images/${m.dir}/${name}-${w}.webp`;
const attr = (s) => String(s).replace(/"/g, '&quot;');

/** Responsive <img> for a name in data/media.js. */
export function pic(name, o = {}) {
  const m = MEDIA[name];
  if (!m) return '';
  const small = m.sizes.length > 1 ? m.sizes[1] : m.sizes[0];
  return `<img src="${url(m, name, small)}" srcset="${m.sizes.map((w) => `${url(m, name, w)} ${w}w`).join(', ')}" sizes="${o.sizes || '(max-width: 760px) 46vw, 300px'}" width="${m.w}" height="${m.h}" alt="${attr(o.alt ?? m.alt)}" loading="${o.eager ? 'eager' : 'lazy'}" decoding="async"${o.eager ? ' fetchpriority="high"' : ''}${o.style ? ` style="${o.style}"` : ''}>`;
}

// Bales without their own photo show one of our bale-store photos, framed differently per bale.
// The card labels it "Store photo" so nobody mistakes it for the exact bale.
const STORE = ['bales-wall-colour', 'bales-stacked-high', 'bales-container-doors', 'bales-mountain', 'container-full-of-bales'];
const FRAMES = [['50% 60%', 1], ['20% 30%', 1.5], ['80% 70%', 1.35], ['50% 85%', 1.7]];
const withoutPhoto = PRODUCTS.filter((p) => !p.images.length).map((p) => p.id);

export function storePhoto(p) {
  const n = Math.max(0, withoutPhoto.indexOf(p.id));
  const [pos, zoom] = FRAMES[Math.floor(n / STORE.length) % FRAMES.length];
  return { name: STORE[n % STORE.length], style: `object-position:${pos};transform-origin:${pos};scale:${zoom}` };
}

export const hasPhotos = (p) => Array.isArray(p.images) && p.images.length > 0;
export const coverName = (p) => (hasPhotos(p) ? p.images[0] : storePhoto(p).name);

const SIZES = { thumb: '90px', card: '(max-width: 760px) 46vw, 300px', main: '(max-width: 900px) 94vw, 560px' };

/** Picture for a bale: its own photo when there is one, otherwise a store photo. */
export function productMedia(p, o = {}) {
  const sizes = SIZES[o.variant || 'main'];
  const alt = o.variant === 'thumb' ? '' : undefined;
  if (hasPhotos(p)) return pic(p.images[o.index || 0] || p.images[0], { sizes, eager: o.eager, alt });
  const s = storePhoto(p);
  return pic(s.name, { sizes, eager: o.eager, alt: alt ?? 'Bales in our store', style: s.style });
}
