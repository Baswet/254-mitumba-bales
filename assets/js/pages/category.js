import { mountLayout } from '../components/layout.js';
import { mountCatalogue } from '../components/catalogue-view.js';
import { renderCatStrip, setMeta } from '../components/page-bits.js';
import { pic } from '../components/bale-art.js';
import { PRODUCTS } from '../data/catalogue.js';
import { CATEGORIES, categoryBySlug } from '../data/categories.js';
import { esc, qs } from '../lib/util.js';

const slug = new URLSearchParams(location.search).get('c');
const cat = categoryBySlug(slug) || CATEGORIES[0];
mountLayout('shop');

const t = cat.theme;
const hero = qs('[data-cat-hero]');
hero.style.cssText = `--c-bg:${t.bg};--c-ink:${t.ink};--c-deep:${t.deep};--c-pop:${t.pop}`;
qs('[data-cat-name]').textContent = cat.name;
const [a, b, c] = cat.heroLine;
qs('[data-cat-title]').innerHTML = `${esc(a)} ${esc(b)} <span class="serif">${esc(c)}</span>`;
qs('[data-cat-blurb]').textContent = cat.blurb;
const photos = [cat.cover, ...PRODUCTS.filter((p) => p.category === cat.slug).flatMap((p) => p.images)].filter((n, i, a) => a.indexOf(n) === i).slice(0, 3);
qs('[data-cat-icon]').innerHTML = photos.map((n) => pic(n, { sizes: '260px', alt: '', eager: true })).join('');
renderCatStrip(qs('[data-cat-strip]'), cat.slug);

const count = PRODUCTS.filter((p) => p.category === cat.slug).length;
setMeta(`${cat.name} Mitumba Bales${count ? ` (${count})` : ''} | 254 Mitumba Bales, Gikomba`, `${cat.blurb} Wholesale ${cat.name.toLowerCase()} mitumba bales from 254 Mitumba Bales in Gikomba, Nairobi.`);

mountCatalogue(qs('[data-catalogue]'), {
  products: PRODUCTS,
  lockCategory: cat.slug,
  emptyText: count ? 'No bales match these filters.' : `We have no ${cat.name.toLowerCase()} bales listed on the website yet.`,
});
