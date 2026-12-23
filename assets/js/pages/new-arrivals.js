import { mountLayout } from '../components/layout.js';
import { mountCatalogue } from '../components/catalogue-view.js';
import { renderHeroArt } from '../components/page-bits.js';
import { PRODUCTS, CATALOGUE_AS_OF } from '../data/catalogue.js';
import { isNew, qs, formatDate, NEW_WINDOW_DAYS } from '../lib/util.js';

mountLayout('new');
renderHeroArt(qs('[data-hero-art]'), ['girls-dresses-bale-0-12', 'premium-schoolbags-bale']);
qs('[data-new-lead]').textContent = `Bales we posted in the ${NEW_WINDOW_DAYS} days up to ${formatDate(CATALOGUE_AS_OF)}, newest first. The date on each bale is the date of its TikTok post.`;
mountCatalogue(qs('[data-catalogue]'), { products: PRODUCTS.filter(isNew), defaultSort: 'newest', emptyText: 'No new bales in the last 30 days.' });
