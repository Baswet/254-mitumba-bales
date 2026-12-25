import { mountLayout } from '../components/layout.js';
import { mountCampaigns, mountPlacement } from '../components/banner.js';
import { collection, wireRails, categoryTiles } from '../components/collection.js';
import { pic, photoKind, coverName } from '../components/bale-art.js';
import { mountWhy } from '../components/why.js';
import { mountShowcase, PICKS } from '../components/showcase.js';
import { PRODUCTS } from '../data/catalogue.js';
import { isNew, ksh, qs, qsa } from '../lib/util.js';
import { generalLink } from '../lib/whatsapp.js';

mountLayout('home');

const live = PRODUCTS.filter((p) => p.published !== false);
const put = (sel, html) => (qs(sel).innerHTML = html);

/* ---------- which bale goes in which collection ----------
   Each bale appears once on the page. The showcase and Most watched (the true ranking) choose first,
   then the newest, then bales the basics, the big bales, those under KSh 30,000, and so on. */
const used = new Set();
const take = (list, n) => {
  const out = list.filter((p) => !used.has(p.id)).slice(0, n);
  out.forEach((p) => used.add(p.id));
  return out;
};
const byDate = (a, b) => b.postedAt.localeCompare(a.postedAt);

const watched = live.filter((p) => p.video?.views).filter((p) => !PICKS.includes(p)).sort((a, b) => b.video.views - a.video.views).slice(0, 6);
[...PICKS, ...watched].forEach((p) => used.add(p.id));
const priced = (p) => p.price != null;
const fresh = take(live.filter(isNew).sort((a, b) => byDate(a, b) || priced(b) - priced(a)), 6);
// The basics every stall sells, by product type.
const basics = take(live.filter((p) => /t-shirt|shirts|jeans|skirts|shorts|trackpants|socks/i.test(p.name) && priced(p)).sort(byDate), 5);
// Bales with 200 pieces or more, biggest first.
const big = take(live.filter((p) => p.pieces >= 200).sort((a, b) => b.pieces - a.pieces), 6);
const deals = take(live.filter((p) => priced(p) && p.price < 30000).sort((a, b) => a.price - b.price), 6);
// Bales photographed in our own Gikomba store.
const gikomba = take(live.filter((p) => photoKind(coverName(p)) !== 'rep').sort(byDate), 5);
const videos = take(live.filter((p) => p.video).sort(byDate), 6);

/* ---------- advertising ---------- */
mountCampaigns(qs('[data-campaigns]'));
put('[data-tiles]', categoryTiles());
mountShowcase(qs('[data-showcase]'), live);

/* ---------- collections ---------- */
put('[data-shop-a]',
  collection({ id: 'new', title: 'New stock edit', sub: 'The latest bales, newest first.', href: 'new-arrivals.html', products: fresh }) +
  '<section class="cp-row cp-row--3" aria-label="Kids, shoes and household" data-place="triple"></section>' +
  collection({ id: 'deals', title: 'Bales under KSh 30,000', sub: 'A lighter way to start or top up your stock.', href: 'shop.html?max=29999', products: deals, tone: 'ember' }) +
  collection({ id: 'basics', title: 'Wholesale essentials', sub: 'Shirts, T-shirts, shorts and skirts that sell all year.', href: 'shop.html?type=tshirts&type=shirts&type=bottoms', products: basics, layout: 'feature', card: (p, i) => ({ lead: i === 0 }) }) +
  collection({ id: 'videos', title: 'Bales with videos', sub: 'See the clothes before you ask.', href: 'inside-254.html', link: 'Watch bale videos', products: videos, tone: 'cocoa' }) +
  collection({ id: 'big', title: 'Big-count bales', sub: '200 pieces or more in one bale.', href: 'shop.html?pieces=200', products: big }) +
  collection({ id: 'watched', title: 'Most watched', sub: 'Our bales with the most video views.', href: 'best-sellers.html', products: watched, tone: 'honey', card: (p, i) => ({ showViews: true, rank: i + 1 }) }) +
  collection({ id: 'gikomba', title: 'Gikomba wholesale selection', sub: 'Photographed in our own store.', href: 'shop.html?sort=recommended', products: gikomba, layout: 'grid' }));
qsa('[data-place]').forEach((el) => mountPlacement(el, el.dataset.place));
wireRails(document);
qs('[data-total]').textContent = live.length;
qs('[data-from]').textContent = ksh(Math.min(...live.filter((p) => p.price != null).map((p) => p.price)));

/* ---------- the business behind the bales ---------- */
mountWhy(qs('[data-why]'));
qsa('[data-wa-general]').forEach((a) => (a.href = generalLink()));
put('[data-wa-photo]', pic('market-denim', { sizes: '(max-width: 900px) 100vw, 50vw' }) + '<span class="tag">Representative</span>');
