import { mountLayout } from '../components/layout.js';
import { mountCatalogue } from '../components/catalogue-view.js';
import { renderCatStrip, renderHeroArt, setMeta } from '../components/page-bits.js';
import { PRODUCTS } from '../data/catalogue.js';
import { CATEGORIES, categoryBySlug } from '../data/categories.js';
import { qs } from '../lib/util.js';

const slug = new URLSearchParams(location.search).get('c');
const cat = categoryBySlug(slug) || CATEGORIES[0];
mountLayout('shop');

const hero = qs('[data-cat-hero]');
hero.style.cssText = `--c-bg:${cat.theme.bg};--c-ink:${cat.theme.ink}`;
qs('[data-cat-name]').textContent = cat.name;
qs('[data-cat-title]').textContent = cat.name;
qs('[data-cat-blurb]').textContent = cat.blurb;
// The category cover plus one of its own bale photos when there is one.
const photos = [cat.cover, ...PRODUCTS.filter((p) => p.category === cat.slug).flatMap((p) => p.images)].filter((n, i, a) => a.indexOf(n) === i).slice(0, 2);
renderHeroArt(qs('[data-cat-icon]'), photos);
renderCatStrip(qs('[data-cat-strip]'), cat.slug);

const count = PRODUCTS.filter((p) => p.category === cat.slug).length;
setMeta(`${cat.name} Mitumba Bales${count ? ` (${count})` : ''} | 254 Mitumba Bales, Gikomba`, `${cat.blurb} Wholesale ${cat.name.toLowerCase()} mitumba bales from 254 Mitumba Bales in Gikomba, Nairobi.`);

mountCatalogue(qs('[data-catalogue]'), {
  products: PRODUCTS,
  lockCategory: cat.slug,
  emptyText: count ? 'No bales match these filters.' : `We have no ${cat.name.toLowerCase()} bales listed on the website yet.`,
});
