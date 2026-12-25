import { mountLayout } from '../components/layout.js';
import { mountCatalogue } from '../components/catalogue-view.js';
import { banner } from '../components/banner.js';
import { categoryTiles } from '../components/collection.js';
import { PRODUCTS } from '../data/catalogue.js';
import { WIDE } from '../data/banners.js';
import { qs } from '../lib/util.js';

mountLayout('shop');

qs('[data-tiles]').innerHTML = categoryTiles();

mountCatalogue(qs('[data-catalogue]'), {
  products: PRODUCTS, title: 'All mitumba bales', heading: 'h1',
  bands: [{ after: 12, html: banner(WIDE.shoes) }, { after: 24, html: banner(WIDE.premium) }],
});

// Someone who searched or followed a filter link wants the results, not the top of the page.
if (location.search) qs('#bales').scrollIntoView({ block: 'start', behavior: 'instant' });
