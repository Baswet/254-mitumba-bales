import { mountLayout } from '../components/layout.js';
import { mountCampaigns, mountPlacement } from '../components/banner.js';
import { collection, wireRails, categoryTiles } from '../components/collection.js';
import { pic } from '../components/bale-art.js';
import { wasMore } from '../components/product-card.js';
import { mountWhy } from '../components/why.js';
import { mountShowcase, PICKS } from '../components/showcase.js';
import { PRODUCTS, productById } from '../data/catalogue.js';
import { categoryUrl, isNew, ksh, qs, qsa } from '../lib/util.js';
import { seen } from '../lib/seen.js';
import { generalLink } from '../lib/whatsapp.js';

mountLayout('home');

const live = PRODUCTS.filter((p) => p.published !== false);
const put = (sel, html) => (qs(sel).innerHTML = html);
const byDate = (a, b) => b.postedAt.localeCompare(a.postedAt);

/* ---------- which bale goes in which row ----------
   Featured, the deals row, new arrivals and most watched never repeat each other. The category rows start with the
   bales not shown yet, so the page keeps showing something new. */
const used = new Set(PICKS.map((p) => p.id));
const take = (list, n) => {
  const out = list.filter((p) => !used.has(p.id)).slice(0, n);
  out.forEach((p) => used.add(p.id));
  return out;
};
const watched = take(live.filter((p) => p.video?.views).sort((a, b) => b.video.views - a.video.views), 10);
// "Hot deals" exists only while the catalogue holds real savings (an earlier price above the current one).
// Otherwise the row shows the lowest-priced bales, and says exactly that.
const LOW = 30000;
const savings = live.filter(wasMore);
const deals = savings.length >= 4 ? savings.slice(0, 12) : take(live.filter((p) => p.price != null && p.price < LOW).sort((a, b) => a.price - b.price), 12);
const fresh = take(live.filter(isNew).sort(byDate), 12);
const inCategory = (slug, n = 12) => live.filter((p) => p.category === slug).sort((a, b) => used.has(a.id) - used.has(b.id) || byDate(a, b)).slice(0, n);
const row = (slug, title) => collection({ id: `row-${slug}`, title, href: categoryUrl(slug), products: inCategory(slug) });

/* ---------- campaigns, categories, featured ---------- */
mountCampaigns(qs('[data-campaigns]'));
put('[data-tiles]', categoryTiles());
mountShowcase(qs('[data-showcase]'), live);

/* ---------- rows ---------- */
put('[data-deals]', savings.length >= 4
  ? collection({ id: 'deals', title: 'Hot deals', sub: 'Lower prices than before, while the offer lasts.', products: deals, tone: 'ember' })
  : collection({ id: 'deals', title: `Bales under ${ksh(LOW)}`, sub: 'Selected bales, lowest price first.', href: `shop.html?max=${LOW - 1}&sort=price-asc`, products: deals, tone: 'ember' }));
put('[data-shop-a]',
  collection({ id: 'new', title: 'New arrivals', href: 'new-arrivals.html', products: fresh }) +
  `<div class="duo">${row('shoes', 'Shoes')}${row('bags', 'Bags and caps')}</div>` +
  row('ladies', 'Ladies’ bales') +
  '<section class="cp-row cp-row--3" aria-label="Kids, shoes and household" data-place="triple"></section>' +
  row('men', 'Men’s and unisex') +
  row('kids', 'Kids and baby') +
  `<div class="duo">${row('outerwear', 'Jackets')}${row('home-lifestyle', 'Home and lifestyle')}</div>` +
  collection({ id: 'watched', title: 'Most watched', sub: 'Ranked by real video views.', href: 'best-sellers.html', products: watched, card: (p, i) => ({ showViews: true, rank: i + 1 }) }) +
  collection({ id: 'seen', title: 'Recently viewed', products: seen().map(productById).filter((p) => p && p.published !== false).slice(0, 10) }));
qsa('[data-place]').forEach((el) => mountPlacement(el, el.dataset.place));
wireRails(document);
qs('[data-total]').textContent = live.length;
qs('[data-from]').textContent = ksh(Math.min(...live.filter((p) => p.price != null).map((p) => p.price)));

/* ---------- the business behind the bales ---------- */
mountWhy(qs('[data-why]'));
qsa('[data-wa-general]').forEach((a) => (a.href = generalLink()));
put('[data-wa-photo]', pic('market-denim', { sizes: '(max-width: 900px) 100vw, 50vw' }) + '<span class="tag">Representative</span>');
