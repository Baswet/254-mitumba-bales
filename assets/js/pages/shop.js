import { mountLayout } from '../components/layout.js';
import { mountCatalogue } from '../components/catalogue-view.js';
import { productCard } from '../components/product-card.js';
import { pic, photoKind } from '../components/bale-art.js';
import { I } from '../components/icons.js';
import { PRODUCTS, productById } from '../data/catalogue.js';
import { CATEGORIES } from '../data/categories.js';
import { categoryUrl, esc, piecesLabel, priceText, productUrl, qs } from '../lib/util.js';

mountLayout('shop');

const live = PRODUCTS.filter((p) => p.published !== false);
const own = (p) => photoKind(p.images[0]) === 'own';
const cheap = live.filter((p) => p.price != null && p.price < 30000);

/* ---------- opening: three of our own photos beside the words ---------- */
qs('[data-hero]').innerHTML = ['leather-jackets-tan', 'college-jackets-rail-2', 'sneakers-pastel']
  .map((n) => pic(n, { sizes: '(max-width: 760px) 60vw, 34vw', eager: true })).join('');

/* ---------- ways to shop: every tile opens real, filtered bales ---------- */
qs('[data-ways]').innerHTML = [
  ['new-arrivals.html', 'New arrivals', 'The latest bales we posted', 'jackets-rail'],
  ['shop.html?video=1#bales', 'Bales with videos', 'See the bale before you ask', 'sneakers-yellow'],
  ['shop.html?max=29999#bales', 'Under KSh 30,000', 'A lighter way to start', 'dresses-print-pile'],
  ['shop.html?grade=Super+premium#bales', 'Super Premium', 'Our highest advertised grade', 'dresses-print-colour'],
  ['inside-254.html', 'Inside 254', 'Watch our bales being opened', 'bales-green-strap'],
].map(([href, t, s, img]) => `<a href="${href}">${pic(img, { sizes: '96px', alt: '' })}<span><b>${t}</b><small>${s}</small></span></a>`).join('');

/* ---------- seven categories ---------- */
qs('[data-fys]').innerHTML = CATEGORIES.map((c, i) => `<a class="fys__card" href="${categoryUrl(c.slug)}">
  <span class="fys__pic">${pic(c.cover, { sizes: '(max-width: 760px) 40vw, 200px', alt: '', eager: i < 4 })}</span>
  <b>${esc(c.name)}</b><small>${esc(c.blurb)}</small>
</a>`).join('');

/* ---------- all bales, with two campaigns between the cards ---------- */
const band = (p, eye, text, dark) => `<aside class="band ${dark ? 'band--dark' : ''}" aria-label="${eye}">
  <div class="band__pics">${p.images.slice(0, 2).map((n) => pic(n, { sizes: '(max-width: 760px) 50vw, 340px', alt: '' })).join('')}</div>
  <div class="band__copy"><p class="band__eye">${eye}</p><h3>${esc(p.name)}</h3><p>${text}</p>
    <p class="band__price"><b>${priceText(p)}</b> ${esc(piecesLabel(p) || '')}</p>
    <div class="band__btns"><a class="fb-all" href="${productUrl(p)}">View bale ${I.arrow}</a><button type="button" class="band__add" data-add="${esc(p.id)}">${I.bag} Add to basket</button></div></div>
</aside>`;
mountCatalogue(qs('[data-catalogue]'), {
  products: PRODUCTS, defaultSort: 'featured', title: 'All mitumba bales',
  bands: [
    { after: 8, html: band(productById('premium-leather-jackets-bale'), 'Featured bale', 'Real leather in tan, brown and black, from bomber cuts to zip-throughs.', true) },
    { after: 24, html: band(productById('super-premium-dresses-bale'), 'Premium selection', 'Printed dresses for stalls that sell on colour, at our highest advertised grade.') },
  ],
});

/* ---------- shelves ---------- */
const shelf = (title, href, link, list, tone) => (list.length ? `<section class="mk-shelf mk-shelf--${tone}"><div class="mk-shelf__head"><h2>${title}</h2><a class="mk-pill" href="${href}">${link} ${I.arrow}</a></div><div class="mk-shelf__row">${list.map((p) => productCard(p, { showViews: true })).join('')}</div></section>` : '');
qs('[data-shelves]').innerHTML =
  shelf('Most watched on TikTok', 'best-sellers.html', 'Most watched', live.filter((p) => p.video?.views).sort((a, b) => b.video.views - a.video.views).slice(0, 10), 'deep') +
  shelf('Under KSh 30,000', 'shop.html?max=29999#bales', 'See them all', cheap.sort((a, b) => own(b) - own(a) || a.price - b.price).slice(0, 10), 'honey');

// Someone who searched or followed a filter link wants the results, not the top of the page.
if (location.search) qs('#bales').scrollIntoView({ block: 'start', behavior: 'instant' });
