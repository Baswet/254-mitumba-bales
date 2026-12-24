import { mountLayout } from '../components/layout.js';
import { productCard } from '../components/product-card.js';
import { pic } from '../components/bale-art.js';
import { videoCard, wireVideos } from '../components/video-modal.js';
import { mountGallery } from '../components/lightbox.js';
import { I } from '../components/icons.js';
import { PRODUCTS } from '../data/catalogue.js';
import { categoryBySlug } from '../data/categories.js';
import { MEDIA } from '../data/media.js';
import { VIDEOS } from '../data/videos.js';
import { STORE_SHOTS } from '../data/gallery.js';
import { REVIEWS } from '../data/reviews.js';
import { BUSINESS } from '../data/business.js';
import { esc, isNew, qs, qsa, categoryUrl, formatDate } from '../lib/util.js';
import { generalLink } from '../lib/whatsapp.js';

mountLayout('home');

const live = PRODUCTS.filter((p) => p.published !== false);
qsa('[data-wa-general]').forEach((a) => (a.href = generalLink()));

// Hero columns: our own photos, each opening the matching part of the shop.
const HERO = [
  ['dresses-print-colour', 'category.html?c=ladies', 'Dresses'],
  ['man-among-bales', 'about.html', 'Our bales'],
  ['sneakers-pile', 'category.html?c=shoes', 'Sneakers'],
  ['leather-jackets-tan', 'category.html?c=outerwear', 'Leather jackets'],
];
qs('[data-hero-cols]').innerHTML = HERO.map(([n, href, label], i) => `<a class="hcol hcol--${i + 1}" href="${href}">${pic(n, { sizes: '(max-width: 760px) 40vw, 300px', eager: true })}<span>${label}</span></a>`).join('');

qs('[data-hero-proof]').innerHTML = `
  <span>${I.tiktok} ${BUSINESS.tiktokStats.followers} on TikTok</span>
  <span>${I.facebook} ${BUSINESS.social.facebook.followers} on Facebook</span>
  <span>${I.pin} ${BUSINESS.location.market}</span>`;

qs('[data-strip]').innerHTML = [
  [I.grid, 'Sold by the bale', 'Wholesale stock for resellers'],
  [I.play, 'Bale videos', 'Watch before you buy'],
  [I.whatsapp, 'Order on WhatsApp', 'Your message names the exact bale'],
  [I.pin, 'Platinum 7, Gikomba', '3rd floor, Room T4'],
]
  .map(([i, a, b]) => `<div class="strip__item">${i}<span><strong>${a}</strong>${b}</span></div>`)
  .join('');

// Category mosaic with real counts.
qs('[data-cats]').innerHTML = ['ladies', 'shoes', 'kids', 'men', 'outerwear', 'bags', 'home-lifestyle']
  .map((slug) => {
    const c = categoryBySlug(slug);
    const n = live.filter((p) => p.category === slug).length;
    return `<a class="tile tile--${slug}" href="${categoryUrl(slug)}" style="--c-pop:${c.theme.pop}">
      ${pic(c.cover, { sizes: '(max-width: 760px) 92vw, 620px' })}
      <span class="tile__txt"><strong>${esc(c.name)}</strong><small>${n} bale${n === 1 ? '' : 's'}</small></span>
      ${MEDIA[c.cover].stock ? '<span class="tile__note">Style photo</span>' : ''}
    </a>`;
  })
  .join('');

// Featured: one of each kind first, bales with a price and their own photo.
const FEATURED = ['super-premium-dresses-bale', 'premium-leather-jackets-bale', 'unisex-designer-sneakers-bale', 'creme-ladies-jeans-bale', 'kids-canvas-shoes-bale', 'hawaii-shirts-bale', 'creme-kids-jeans-bale', 'premium-children-tshirts-bale'];
qs('[data-featured]').innerHTML = FEATURED.map((id) => live.find((p) => p.id === id)).filter(Boolean).map((p) => productCard(p)).join('');

const newest = live.filter(isNew).sort((a, b) => b.postedAt.localeCompare(a.postedAt));
qs('[data-new-rail]').innerHTML = newest.filter((p) => !FEATURED.slice(0, 4).includes(p.id)).slice(0, 8).map((p) => productCard(p)).join('');

const HOME_VIDEOS = ['7333659313489104134', '7710295550133882120', '7702142168084778248', '7712897102522682632', '7712005185186385159', '7719965666589035784', '7706848238061505810', '7706848329837088018'];
const homeVideos = HOME_VIDEOS.map((id) => VIDEOS.find((v) => v.id === id)).filter(Boolean);
const rail = qs('[data-videos]');
rail.innerHTML = homeVideos.map((v) => videoCard(v)).join('');
wireVideos(rail, () => homeVideos);

// Popular lines: each opens a search that has results.
qs('[data-lines]').innerHTML = [
  ['jeans-sorting-table', 'Jeans', 'jeans'],
  ['sneakers-shelves', 'Sneakers', 'sneakers'],
  ['dresses-print-pile', 'Dresses', 'dresses'],
  ['bales-boys-tshirts-stack', 'T-shirts', 'shirts'],
  ['leather-jackets-brown', 'Jackets', 'jackets'],
  ['hawaii-shirts-rack-2', 'Hawaii prints', 'hawaii'],
  ['sweatshirts-rack', 'Hoodies', 'hoodies'],
  ['kids-canvas-orange', 'Kids canvas', 'canvas'],
]
  .map(([n, label, q]) => `<a class="line" href="shop.html?q=${q}">${pic(n, { sizes: '(max-width: 760px) 40vw, 200px', alt: '' })}<span>${label}</span></a>`)
  .join('');

mountGallery(qs('[data-store]'), STORE_SHOTS);

qs('[data-why-photo]').innerHTML = `${pic('man-hawaii-shirt', { sizes: '(max-width: 900px) 92vw, 460px' })}${pic('hawaii-shirts-rack', { sizes: '220px' })}`;
qs('[data-stats]').innerHTML = `
  <p><strong>${BUSINESS.tiktokStats.followers}</strong> TikTok followers</p>
  <p><strong>${BUSINESS.tiktokStats.likes}</strong> TikTok likes</p>
  <p><strong>${BUSINESS.social.facebook.followers}</strong> Facebook followers</p>
  <small>Read from our public pages, December 2026</small>`;

qs('[data-reviews]').innerHTML = REVIEWS.map((r) => `<figure class="quote"><blockquote>${esc(r.text)}</blockquote><figcaption><strong>${esc(r.name)}</strong> Facebook review, ${formatDate(r.date)}</figcaption></figure>`).join('');

qs('[data-wa-photo]').innerHTML = pic('shopper-clothes-racks', { sizes: '(max-width: 900px) 92vw, 480px' });
