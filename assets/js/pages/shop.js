import { mountLayout } from '../components/layout.js';
import { mountCatalogue } from '../components/catalogue-view.js';
import { renderCatStrip } from '../components/page-bits.js';
import { PRODUCTS } from '../data/catalogue.js';
import { qs } from '../lib/util.js';

mountLayout('shop');
renderCatStrip(qs('[data-cat-strip]'));
mountCatalogue(qs('[data-catalogue]'), { products: PRODUCTS, defaultSort: 'newest' });
