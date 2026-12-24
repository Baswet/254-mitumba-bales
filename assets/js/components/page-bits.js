import { CATEGORIES } from '../data/categories.js';
import { PRODUCTS } from '../data/catalogue.js';
import { MEDIA } from '../data/media.js';
import { pic } from './bale-art.js';
import { esc, categoryUrl, qs } from '../lib/util.js';

/** Row of category links with a small photo and the number of bales. */
export function renderCatStrip(el, active) {
  if (!el) return;
  const live = PRODUCTS.filter((p) => p.published !== false);
  el.innerHTML = `<a href="shop.html" ${!active ? 'aria-current="page"' : ''}>${pic('bales-wall-colour', { sizes: '64px', alt: '' })}<span>All bales <small>${live.length}</small></span></a>` +
    CATEGORIES.map((c) => `<a href="${categoryUrl(c.slug)}" ${active === c.slug ? 'aria-current="page"' : ''}>${pic(c.cover, { sizes: '64px', alt: '' })}<span>${esc(c.name)} <small>${live.filter((p) => p.category === c.slug).length}</small></span></a>`).join('');
}

/** Edge-to-edge photos on the right of a page heading. */
export function renderHeroArt(el, names) {
  if (!el) return;
  el.innerHTML = names
    .map((n) => `<div>${pic(n, { sizes: `(max-width: 900px) ${Math.round(100 / names.length)}vw, ${Math.round(56 / names.length)}vw`, alt: '', eager: true })}${MEDIA[n].stock ? '<span class="tag">Style photo</span>' : ''}</div>`)
    .join('');
}

export function setMeta(title, description) {
  document.title = title;
  let m = qs('meta[name="description"]');
  if (m) m.content = description;
}
