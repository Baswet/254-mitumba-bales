import { mountLayout } from '../components/layout.js';
import { productCard } from '../components/product-card.js';
import { pic, hasPhotos } from '../components/bale-art.js';
import { wireVideos } from '../components/video-modal.js';
import { mountGallery } from '../components/lightbox.js';
import { I } from '../components/icons.js';
import { PRODUCTS } from '../data/catalogue.js';
import { CATEGORIES } from '../data/categories.js';
import { MEDIA } from '../data/media.js';
import { VIDEOS, videoCategory } from '../data/videos.js';
import { STORE_SHOTS } from '../data/gallery.js';
import { REVIEWS } from '../data/reviews.js';
import { BUSINESS } from '../data/business.js';
import { esc, isNew, qs, qsa, categoryUrl, compact, formatDate } from '../lib/util.js';
import { generalLink } from '../lib/whatsapp.js';

mountLayout('home');

const live = PRODUCTS.filter((p) => p.published !== false);
const put = (sel, html) => (qs(sel).innerHTML = html);
const STYLE = '<span class="tag">Style photo</span>';

qsa('[data-wa-general]').forEach((a) => (a.href = generalLink()));

put('[data-hero-photo]', pic('man-among-bales', { sizes: '(max-width: 900px) 100vw, 66vw', eager: true }));

// Category mosaic with real counts. The heading is one of the blocks.
put('[data-cats]', `<h2 class="tile tile--head"><a href="shop.html"><span>Shop by category</span><small>All ${live.length} bales</small></a></h2>` +
  CATEGORIES.map((c) => {
    const n = live.filter((p) => p.category === c.slug).length;
    return `<a class="tile tile--${c.slug}" href="${categoryUrl(c.slug)}" style="--c-bg:${c.theme.bg};--c-ink:${c.theme.ink}">
      ${pic(c.cover, { sizes: '(max-width: 760px) 50vw, 34vw' })}
      <span class="tile__txt"><strong>${esc(c.name)}</strong><small>${n} bale${n === 1 ? '' : 's'}</small></span>
      ${MEDIA[c.cover].stock ? STYLE : ''}
    </a>`;
  }).join(''));

// Featured: one large bale and four beside it, all with a price and their own photo.
const FEATURED = ['premium-leather-jackets-bale', 'super-premium-dresses-bale', 'unisex-designer-sneakers-bale', 'creme-ladies-jeans-bale', 'kids-canvas-shoes-bale'];
put('[data-featured]', FEATURED.map((id) => live.find((p) => p.id === id)).filter(Boolean).map((p, i) => productCard(p, { lead: i === 0 })).join(''));

put('[data-look-a]', `${pic('denim-trio', { sizes: '(max-width: 900px) 100vw, 58vw' })}${STYLE}<span class="look__label">Shop jeans</span>`);
put('[data-look-b]', `${pic('palm-shirt', { sizes: '(max-width: 900px) 60vw, 26vw' })}${STYLE}<span class="look__label">Shop Hawaii prints</span>`);

// Inside 254: pointing at a title changes the picture; pressing it plays the video.
const HOME_VIDEOS = ['7333659313489104134', '7710295550133882120', '7702142168084778248', '7712897102522682632', '7712005185186385159', '7719965666589035784'];
const homeVideos = HOME_VIDEOS.map((id) => VIDEOS.find((v) => v.id === id)).filter(Boolean);
const stage = qs('[data-stage]');
const show = (v) => {
  if (stage.dataset.id === v.id) return;
  stage.dataset.id = v.id;
  stage.innerHTML = `<button type="button" data-video="${v.id}" aria-label="Play video: ${esc(v.title)}">${pic(v.cover, { sizes: '(max-width: 900px) 92vw, 400px', alt: '' })}<span class="play">${I.play}</span></button>`;
  qsa('[data-row]').forEach((r) => r.classList.toggle('is-on', r.dataset.row === v.id));
};
put('[data-videos]', homeVideos.map((v) => `<li data-row="${v.id}"><button type="button" data-video="${v.id}"><span>${esc(v.title)}</span><small>${esc(videoCategory(v.cat).name)}${v.views ? ` · ${compact(v.views)} views` : ''}</small></button></li>`).join(''));
show(homeVideos[0]);
['pointerover', 'focusin'].forEach((ev) => qs('[data-videos]').addEventListener(ev, (e) => {
  const r = e.target.closest('[data-row]');
  if (r) show(homeVideos.find((v) => v.id === r.dataset.row));
}));
wireVideos(qs('.stage'), () => homeVideos);

const newest = live.filter(isNew).sort((a, b) => hasPhotos(b) - hasPhotos(a) || b.postedAt.localeCompare(a.postedAt));
put('[data-new-rail]', newest.filter((p) => !FEATURED.includes(p.id)).slice(0, 9).map((p) => productCard(p, { date: true })).join(''));

// Popular lines: each opens a search that has results.
put('[data-lines]', [
  ['jeans-tagged-rows', 'Jeans', 'jeans'],
  ['sneakers-shelves', 'Sneakers', 'sneakers'],
  ['dresses-print-pile', 'Dresses', 'dresses'],
  ['bales-boys-tshirts-stack', 'T-shirts', 'shirts'],
  ['leather-jackets-brown', 'Jackets', 'jackets'],
  ['hawaii-shirts-rack-2', 'Hawaii prints', 'hawaii'],
  ['sweatshirts-rack', 'Hoodies', 'hoodies'],
  ['kids-canvas-orange', 'Kids canvas', 'canvas'],
].map(([n, label, q]) => `<a href="shop.html?q=${q}">${label}${pic(n, { sizes: '160px', alt: '' })}</a>`).join(' '));

put('[data-ware]', pic('container-full-of-bales', { sizes: '100vw' }));
mountGallery(qs('[data-store]'), STORE_SHOTS);

put('[data-why-photo]', pic('man-hawaii-shirt', { sizes: '(max-width: 900px) 100vw, 50vw' }));
put('[data-stats]', `
  <p><strong>${BUSINESS.tiktokStats.followers}</strong> TikTok followers</p>
  <p><strong>${BUSINESS.tiktokStats.likes}</strong> TikTok likes</p>
  <p><strong>${BUSINESS.social.facebook.followers}</strong> Facebook followers</p>
  <small>Read from our public pages, December 2026</small>`);

put('[data-reviews]', REVIEWS.map((r) => `<figure class="quote"><blockquote>${esc(r.text)}</blockquote><figcaption><strong>${esc(r.name)}</strong>, ${formatDate(r.date)}</figcaption></figure>`).join(''));
put('[data-wa-photo]', pic('market-denim', { sizes: '(max-width: 900px) 100vw, 50vw' }) + STYLE);
