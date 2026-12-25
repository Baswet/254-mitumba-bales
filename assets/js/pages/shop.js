import { mountLayout } from '../components/layout.js';
import { mountCatalogue } from '../components/catalogue-view.js';
import { categoryStrip } from '../components/banner.js';
import { categoryTiles } from '../components/collection.js';
import { PRODUCTS } from '../data/catalogue.js';
import { qs } from '../lib/util.js';

mountLayout('shop');

qs('[data-tiles]').innerHTML = categoryTiles();

const list = mountCatalogue(qs('[data-catalogue]'), {
  products: PRODUCTS, title: 'All mitumba bales', heading: 'h1',
  bands: [{ after: 15, html: categoryStrip('shoes') }, { after: 35, html: categoryStrip('outerwear') }],
});

// Someone who searched or followed a filter link wants the results, not the top of the page.
if (location.search && !list.restored) qs('#bales').scrollIntoView({ block: 'start', behavior: 'instant' });
