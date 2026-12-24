// Home page category section: seven photo tiles with counts, lowest price and quick links,
// all worked out from the catalogue.
import { CATEGORIES } from '../data/categories.js';
import { PRODUCTS } from '../data/catalogue.js';
import { MEDIA } from '../data/media.js';
import { pic } from './bale-art.js';
import { matchesQuery } from './catalogue-view.js';
import { esc, ksh, categoryUrl } from '../lib/util.js';

const live = PRODUCTS.filter((p) => p.published !== false);
const inCategory = (slug) => live.filter((p) => p.category === slug);
export const baleCount = (n) => `${n} bale${n === 1 ? '' : 's'}`;

/** Quick links into a category. A link is left out when it would find nothing. */
export function quickLinks(c) {
  const list = inCategory(c.slug);
  return (c.lines || [])
    .filter(([, q]) => list.some((p) => matchesQuery(p, q)))
    .map(([label, q]) => `<a href="${categoryUrl(c.slug)}&q=${encodeURIComponent(q)}">${esc(label)}</a>`)
    .join('');
}

const SIZES = {
  ladies: '(max-width: 760px) 100vw, 42vw',
  bags: '(max-width: 760px) 100vw, 58vw',
  'home-lifestyle': '(max-width: 760px) 100vw, 42vw',
};

function tile(c) {
  const list = inCategory(c.slug);
  const open = list.filter((p) => p.availability !== 'sold-out').length;
  const prices = list.map((p) => p.price ?? p.priceRange?.[0]).filter((n) => n != null);
  const sizes = SIZES[c.slug] || '(max-width: 760px) 50vw, 33vw';
  const links = quickLinks(c);
  return `<article class="cat cat--${c.slug}" style="--c-bg:${c.theme.bg};--c-ink:${c.theme.ink}">
    <a class="cat__link" href="${categoryUrl(c.slug)}">
      <span class="cat__pic">${pic(c.cover, { sizes, alt: '' })}${c.second ? `<span class="cat__second">${pic(c.second, { sizes, alt: '' })}</span>` : ''}${MEDIA[c.cover].stock ? '<span class="tag">Style photo</span>' : ''}</span>
      <span class="cat__bar"><strong>${esc(c.name)}</strong><span>${open ? baleCount(open) : list.length ? 'Sold out' : 'None listed now'}<small>${prices.length ? `From ${ksh(Math.min(...prices))}` : 'Ask for the price'}</small></span></span>
    </a>
    <div class="cat__more"><p>${esc(c.blurb)}</p>${links ? `<nav aria-label="${esc(c.name)} by type">${links}</nav>` : ''}</div>
  </article>`;
}

// Same order as the tiles on the page, so the Tab key follows what the eye sees.
const ORDER = ['ladies', 'men', 'shoes', 'outerwear', 'kids', 'bags', 'home-lifestyle'];
const place = (c) => (ORDER.indexOf(c.slug) + 1 || 99);

export function mountCategoryBoard(el) {
  el.innerHTML = `<div class="sec-head"><h2 class="h-xl cats__title" id="cats-title">Shop by category</h2>
    <a class="btn btn--dark btn--lg" href="shop.html">Shop all ${baleCount(live.length)}</a></div>
  <div class="cats__grid">${[...CATEGORIES].sort((a, b) => place(a) - place(b)).map(tile).join('')}</div>`;
}
