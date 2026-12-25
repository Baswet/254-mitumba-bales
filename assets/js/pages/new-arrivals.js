// New Arrivals: every published bale, newest first. The "New" badge marks bales posted in the last
// 30 days (isNew), so the page changes by itself when bales are added.
import { mountLayout } from '../components/layout.js';
import { mountCatalogue } from '../components/catalogue-view.js';
import { categoryStrip } from '../components/banner.js';
import { pic } from '../components/bale-art.js';
import { PRODUCTS } from '../data/catalogue.js';
import { esc, qs, qsa } from '../lib/util.js';

mountLayout('new');

// name and value of the filter each shortcut switches on, label, photo
const STRIP = [
  ['', '', 'All bales', 'sneakers-heap-pink'],
  ['category', 'ladies', 'Ladies', 'dresses-print-colour'],
  ['category', 'men', 'Men', 'hawaii-shirts-rack'],
  ['category', 'outerwear', 'Jackets', 'bomber-rust-rail'],
  ['type', 'dresses', 'Dresses', 'dresses-opened-bale'],
  ['type', 'denim', 'Denim', 'jeans-tags-close'],
  ['category', 'shoes', 'Shoes', 'sneakers-pastel-studio'],
  ['category', 'kids', 'Kids', 'kids-jeans-pink'],
  ['category', 'bags', 'Bags', 'school-bags-shop'],
  ['category', 'home-lifestyle', 'Home', 'bedding-orange'],
];
const strip = qs('[data-strip]');
strip.innerHTML = STRIP.filter(([n, v]) => n !== 'category' || PRODUCTS.some((p) => p.category === v && p.published !== false))
  .map(([n, v, label, img]) => `<button type="button" data-n="${n}" data-v="${v}" aria-pressed="false">${pic(img, { sizes: '72px', alt: '', eager: true }).replace(' fetchpriority="high"', '')}<span>${esc(label)}</span></button>`).join('');

const list = mountCatalogue(qs('[data-catalogue]'), {
  products: PRODUCTS, bar: true, defaultSort: 'newest', title: 'Latest bales', emptyText: 'No bales match these filters.',
  bands: [{ after: 18, html: categoryStrip('bags') }],
  // The strip follows the filters: it lights up only when exactly that one choice is on.
  onChange(s) {
    const one = [...s.category.map((v) => `category|${v}`), ...s.type.map((v) => `type|${v}`)];
    const on = one.length === 1 ? one[0] : one.length ? null : '|';
    qsa('button', strip).forEach((b) => b.setAttribute('aria-pressed', String(`${b.dataset.n}|${b.dataset.v}` === on)));
  },
});
strip.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) list.pick(b.dataset.n, b.dataset.v);
});
