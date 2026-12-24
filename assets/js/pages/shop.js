import { mountLayout } from '../components/layout.js';
import { mountCatalogue } from '../components/catalogue-view.js';
import { pic } from '../components/bale-art.js';
import { I } from '../components/icons.js';
import { PRODUCTS } from '../data/catalogue.js';
import { CATEGORIES } from '../data/categories.js';
import { MEDIA } from '../data/media.js';
import { categoryUrl, esc, qs } from '../lib/util.js';

mountLayout('shop');

qs('[data-shortcuts]').innerHTML = [
  ['new-arrivals.html', 'New arrivals'],
  ['shop.html?video=1#bales', 'Bales with a video'],
  ['shop.html?max=30000#bales', 'Up to KSh 30,000'],
  ['inside-254.html', 'Inside 254'],
].map(([href, label]) => `<a href="${href}">${label}</a>`).join('');

// Seven categories: four tall pictures, then three wide ones.
qs('[data-fys]').innerHTML = CATEGORIES.map((c, i) => `<a class="fys__card" href="${categoryUrl(c.slug)}">
  ${pic(c.cover, { sizes: i < 4 ? '(max-width: 760px) 50vw, 25vw' : '(max-width: 760px) 50vw, 33vw', alt: '', eager: i < 4 })}
  ${MEDIA[c.cover].stock ? '<span class="tag">Style photo</span>' : ''}
  <span class="fys__label"><b>${esc(c.name)}</b><span>Shop now ${I.arrow}</span></span>
</a>`).join('');

mountCatalogue(qs('[data-catalogue]'), { products: PRODUCTS, defaultSort: 'featured', title: 'All mitumba bales' });

// Someone who searched or followed a filter link wants the results, not the top of the page.
if (location.search) qs('#bales').scrollIntoView({ block: 'start', behavior: 'instant' });
