import { mountLayout } from '../components/layout.js';
import { mountCampaigns, banner } from '../components/banner.js';
import { collection, wireRails, categoryTiles } from '../components/collection.js';
import { pic, ownFirst } from '../components/bale-art.js';
import { mountWhy } from '../components/why.js';
import { mountShowcase, PICKS } from '../components/showcase.js';
import { PRODUCTS } from '../data/catalogue.js';
import { CAMPAIGNS, PROMOS, WIDE } from '../data/banners.js';
import { isNew, ksh, qs, qsa } from '../lib/util.js';
import { generalLink } from '../lib/whatsapp.js';

mountLayout('home');

const live = PRODUCTS.filter((p) => p.published !== false);
const put = (sel, html) => (qs(sel).innerHTML = html);

/* ---------- which bale goes in which collection ----------
   Each bale appears once on the page. The showcase and Most watched (the true ranking) choose first,
   then the newest, then bales under KSh 30,000, then the other bales with a video. */
const used = new Set();
const take = (list, n) => {
  const out = list.filter((p) => !used.has(p.id)).slice(0, n);
  out.forEach((p) => used.add(p.id));
  return out;
};
const byDate = (a, b) => b.postedAt.localeCompare(a.postedAt);

const watched = live.filter((p) => p.video?.views).filter((p) => !PICKS.includes(p)).sort((a, b) => b.video.views - a.video.views).slice(0, 6);
[...PICKS, ...watched].forEach((p) => used.add(p.id));
const fresh = take(live.filter((p) => isNew(p) && (p.price == null || p.price >= 30000)).sort(byDate), 6);
const deals = take(live.filter((p) => p.price != null && p.price < 30000).sort((a, b) => a.price - b.price), 6);
const videos = take(live.filter((p) => p.video).sort(byDate), 6);
const rest = take([...live].sort((a, b) => ownFirst(a, b) || byDate(a, b)), 5);

/* ---------- advertising ---------- */
mountCampaigns(qs('[data-campaigns]'), CAMPAIGNS);
put('[data-promos]', PROMOS.map((b) => banner(b, 'promo')).join(''));
put('[data-tiles]', categoryTiles());
mountShowcase(qs('[data-showcase]'), live);

/* ---------- collections ---------- */
put('[data-shop-a]',
  collection({ id: 'new', title: 'New arrivals', sub: 'Our latest bales.', href: 'new-arrivals.html', products: fresh }) +
  collection({ id: 'deals', title: 'Bales under KSh 30,000', sub: 'A lighter way to start or top up your stock.', href: 'shop.html?max=29999', products: deals, tone: 'ember' }) +
  banner(WIDE.jackets) +
  collection({ id: 'videos', title: 'Bales with videos', sub: 'See the clothes before you ask.', href: 'inside-254.html', link: 'Watch bale videos', products: videos, tone: 'cocoa' }) +
  collection({ id: 'watched', title: 'Most watched on TikTok', sub: 'Our bales with the most TikTok views.', href: 'best-sellers.html', products: watched, tone: 'honey', card: (p, i) => ({ showViews: true, rank: i + 1 }) }) +
  banner(WIDE.kids) +
  collection({ id: 'more', title: 'More bales to explore', products: rest, layout: 'grid' }));
wireRails(document);
qs('[data-total]').textContent = live.length;
qs('[data-from]').textContent = ksh(Math.min(...live.filter((p) => p.price != null).map((p) => p.price)));

/* ---------- the business behind the bales ---------- */
mountWhy(qs('[data-why]'));
qsa('[data-wa-general]').forEach((a) => (a.href = generalLink()));
put('[data-wa-photo]', pic('market-denim', { sizes: '(max-width: 900px) 100vw, 50vw' }) + '<span class="tag">Representative</span>');
