// Reusable shopping sections: a titled panel of product cards, and the category tiles.
import { CATEGORIES } from '../data/categories.js';
import { MEDIA } from '../data/media.js';
import { productCard } from './product-card.js';
import { pic } from './bale-art.js';
import { I } from './icons.js';
import { esc, categoryUrl, qsa } from '../lib/util.js';

/**
 * One collection: a short heading and one row of the common card. The same in every place.
 * @param c {id, title, sub, href, products, tone: ember for the deals row, card(p, i) → card options}
 */
export function collection(c) {
  if (!c.products.length) return '';
  const cards = c.products.map((p, i) => productCard(p, c.card ? c.card(p, i) : {})).join('');
  return `<section class="shelf${c.tone ? ` shelf--${c.tone}` : ''}" aria-labelledby="${c.id}-title">
    <div class="shelf__head"><h2 id="${c.id}-title">${esc(c.title)}</h2>${c.sub ? `<p>${esc(c.sub)}</p>` : ''}
      <div class="shelf__go"><button type="button" class="shelf__arrow" data-slide="-1" aria-label="Scroll ${esc(c.title)} back">${I.back}</button><button type="button" class="shelf__arrow" data-slide="1" aria-label="Scroll ${esc(c.title)} forward">${I.arrow}</button>
      ${c.href ? `<a class="shelf__all" href="${c.href}" aria-label="See all: ${esc(c.title)}">See all ${I.arrow}</a>` : ''}</div></div>
    <div class="shelf__rail" tabindex="0" role="group" aria-label="${esc(c.title)}, scroll sideways">${cards}</div>
  </section>`;
}

/** Turns on the arrows of every rail inside root. */
export function wireRails(root) {
  qsa('.shelf__rail', root).forEach((rail) => {
    const arrows = qsa('[data-slide]', rail.parentElement);
    const ends = rail.parentElement;
    const update = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      ends.toggleAttribute('data-more', rail.scrollLeft < max - 8); // a soft edge shows that the row goes on
      arrows.forEach((a) => {
        a.hidden = max < 8;
        a.setAttribute('aria-disabled', String(a.dataset.slide === '1' ? rail.scrollLeft >= max - 4 : rail.scrollLeft <= 4));
      });
    };
    arrows.forEach((a) => a.addEventListener('click', () => {
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      // Whole cards at a time, so a card is never left cut in half at the start.
      const step = rail.children[1] ? rail.children[1].offsetLeft - rail.children[0].offsetLeft : rail.clientWidth;
      rail.scrollBy({ left: Number(a.dataset.slide) * Math.max(1, Math.floor(rail.clientWidth / step) - 1) * step, behavior: calm ? 'auto' : 'smooth' });
    }));
    rail.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(rail);
  });
}

// Tile photo per category: our own merchandise wherever we have a photo of it.
const TILE = { ladies: 'dresses-print-colour', men: 'hawaii-shirts-rack-2', kids: 'kids-jeans-pink', shoes: 'sneakers-shelves', bags: 'backpack-wall', outerwear: 'college-jacket-green', 'home-lifestyle': 'bedding-orange' };

export const categoryTiles = (current) => `<ul class="tiles">${[...CATEGORIES.map((c) => [categoryUrl(c.slug), c.name, TILE[c.slug] || c.cover, c.slug === current]), ['shop.html', 'All bales', 'sneakers-heap-red', false]]
  .map(([href, name, img, on]) => `<li><a href="${href}"${on ? ' aria-current="page"' : ''}><span class="tiles__pic">${pic(img, { sizes: '(max-width: 760px) 23vw, 145px', alt: '' })}</span><b>${esc(name)}</b>${MEDIA[img].stock ? '<small>Representative</small>' : ''}</a></li>`).join('')}</ul>`;

