// Home page: "Featured bales". Category buttons over a compact grid (a swipeable row on phones).
// Everything comes from the catalogue; only the opening line-up (PICKS) is chosen by hand.
import { CATEGORIES } from '../data/categories.js';
import { productById } from '../data/catalogue.js';
import { ownFirst } from './bale-art.js';
import { productCard } from './product-card.js';
import { announce, categoryUrl, esc, qs, qsa } from '../lib/util.js';

export const PICKS = ['premium-leather-jackets-bale', 'sneakers-bale-30-pairs', 'creme-ladies-jeans-bale', 'college-jackets-bale', 'hawaii-shirts-bale', 'premium-dresses-bale', 'kids-canvas-shoes-bale', 'premium-children-winter-mix-bale', 'new-era-caps-bale', 'super-premium-ladies-tops-bale', 'creme-kids-jeans-bale', 'premium-schoolbags-40-bale']
  .map(productById).filter((p) => p && p.published !== false);
const MAX = 12;
const isDenim = (p) => /jeans|denim/i.test(p.name);

export function mountShowcase(root, products) {
  const sets = [
    ['', 'All', PICKS, 'shop.html'],
    ...['ladies', 'men', 'outerwear', 'shoes', 'kids', 'bags', 'home-lifestyle'].map((s) => CATEGORIES.find((c) => c.slug === s)).filter(Boolean).map((c) => [c.slug, c.name, products.filter((p) => p.category === c.slug), categoryUrl(c.slug)]),
  ];
  const denim = products.filter(isDenim);
  if (denim.length) sets.splice(4, 0, ['denim', 'Denim', denim, 'shop.html?type=denim']);
  const live = sets.filter(([, , list]) => list.length);
  const byDate = (a, b) => ownFirst(a, b) || b.postedAt.localeCompare(a.postedAt);
  const body = qs('[data-show-body]', root);

  qs('[data-show-tabs]', root).innerHTML = live.map(([slug, name]) => `<button type="button" data-set="${slug}" aria-pressed="false">${esc(name)}</button>`).join('');
  const draw = (slug) => {
    const [, name, all, href] = live.find((s) => s[0] === slug);
    qsa('[data-set]', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.set === slug)));
    body.innerHTML = (slug ? [...all].sort(byDate) : all).slice(0, MAX).map((p) => productCard(p)).join('');
    body.scrollLeft = 0;
    const more = qs('[data-show-all]', root);
    more.href = href;
    more.setAttribute('aria-label', slug ? `See all ${name} bales` : 'See all bales');
  };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-set]');
    if (b) { draw(b.dataset.set); announce(`Showing ${b.textContent} bales.`); }
  });
  draw('');
}
