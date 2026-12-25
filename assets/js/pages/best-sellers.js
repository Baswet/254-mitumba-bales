import { mountLayout } from '../components/layout.js';
import { productCard } from '../components/product-card.js';
import { renderHeroArt } from '../components/page-bits.js';
import { PRODUCTS } from '../data/catalogue.js';
import { qs } from '../lib/util.js';

mountLayout('best');
renderHeroArt(qs('[data-hero-art]'), ['sneakers-pile', 'hawaii-shirts-rack-2']);

const ranked = PRODUCTS.filter((p) => p.published !== false && p.video?.views).sort((a, b) => b.video.views - a.video.views);
qs('[data-rank]').innerHTML = ranked
  .map((p, i) => `<li class="rank__item">${productCard(p, { rank: i + 1, showViews: true })}</li>`)
  .join('');
