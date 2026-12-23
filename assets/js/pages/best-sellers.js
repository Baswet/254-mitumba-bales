import { mountLayout } from '../components/layout.js';
import { productCard } from '../components/product-card.js';
import { renderHeroArt } from '../components/page-bits.js';
import { PRODUCTS } from '../data/catalogue.js';
import { qs, compact } from '../lib/util.js';

mountLayout('best');
renderHeroArt(qs('[data-hero-art]'), ['super-premium-ex-uk-babylight-bale', 'sneakers-bale-30-pairs']);

const ranked = PRODUCTS.filter((p) => p.published !== false && p.video?.views).sort((a, b) => b.video.views - a.video.views);
qs('[data-rank]').innerHTML = ranked
  .map((p, i) => `<li class="rank__item"><span class="rank__n" aria-label="Rank ${i + 1}">${String(i + 1).padStart(2, '0')}</span><span class="rank__views">${compact(p.video.views)} views</span>${productCard(p, { showViews: false })}</li>`)
  .join('');
