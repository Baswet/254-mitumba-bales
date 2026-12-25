// Responsive photos, and the picture shown for every bale.
import { MEDIA } from '../data/media.js';
import { PRODUCTS } from '../data/catalogue.js';

const url = (m, name, w) => `assets/images/${m.dir}/${name}-${w}.webp`;
const attr = (s) => String(s).replace(/"/g, '&quot;');

/** Responsive <img> for a name in data/media.js. */
export function pic(name, o = {}) {
  const m = MEDIA[name];
  if (!m) return '';
  const small = m.sizes.length > 1 ? m.sizes[1] : m.sizes[0];
  return `<img src="${url(m, name, small)}" srcset="${m.sizes.map((w) => `${url(m, name, w)} ${w}w`).join(', ')}" sizes="${o.sizes || '(max-width: 760px) 46vw, 300px'}" width="${m.w}" height="${m.h}" alt="${attr(o.alt ?? m.alt)}" loading="${o.eager ? 'eager' : 'lazy'}" decoding="${o.eager ? 'sync' : 'async'}"${o.eager ? ' fetchpriority="high"' : ''}${o.style ? ` style="${o.style}"` : ''}>`;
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

// Kinds of picture, never mixed up: our own photos, pictures from our bale videos (this bale or a similar one), bales in
// our store, licensed representative photos and drawings. LABEL is what visitors read beside each one.
export const photoKind = (n) => (MEDIA[n].similar ? 'similar' : MEDIA[n].drawn ? 'drawn' : MEDIA[n].still ? 'still' : MEDIA[n].stock ? 'rep' : /^(bales?-|container)/.test(n) ? 'store' : 'own');
export const LABEL = {
  own: ['', 'Styles and colours vary from bale to bale.'],
  store: ['Store photo', 'Bales in our store. The one you receive may look different.'],
  still: ['', 'From our bale video. Styles and colours vary from bale to bale.'],
  similar: ['Similar pieces', 'From another of our videos. The pieces in your bale will differ.'],
  drawn: ['Drawing', 'A drawing of this kind of clothing. Ask us for photos of the bale.'],
  rep: ['Representative', 'Example photo. The clothes in your bale will differ.'],
};
/** The photographer's credit, for licences that ask for one. */
export const photoCredit = (n) => { const c = MEDIA[n].credit; return c ? ` Photo: <a href="${c[3]}" target="_blank" rel="noopener">${c[0]}</a>, <a href="${c[2]}" target="_blank" rel="noopener">${c[1]}</a>.` : ''; };
export const photoTag = (n) => (LABEL[photoKind(n)][0] ? `<span class="tag">${LABEL[photoKind(n)][0]}</span>` : '');
export const isOwn = (n) => ['own', 'still'].includes(photoKind(n));
export const ownFirst = (a, b) => isOwn(coverName(b)) - isOwn(coverName(a));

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
