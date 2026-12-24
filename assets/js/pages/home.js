import { mountLayout } from '../components/layout.js';
import { productCard } from '../components/product-card.js';
import { pic, hasPhotos } from '../components/bale-art.js';
import { wireVideos } from '../components/video-modal.js';
import { mountCategoryBoard } from '../components/category-board.js';
import { mountWhy } from '../components/why.js';
import { mountGallery } from '../components/lightbox.js';
import { I } from '../components/icons.js';
import { PRODUCTS } from '../data/catalogue.js';
import { VIDEOS, videoCategory } from '../data/videos.js';
import { STORE_SHOTS } from '../data/gallery.js';
import { esc, isNew, qs, qsa, compact } from '../lib/util.js';
import { generalLink } from '../lib/whatsapp.js';

mountLayout('home');

const live = PRODUCTS.filter((p) => p.published !== false);
const put = (sel, html) => (qs(sel).innerHTML = html);
const STYLE = '<span class="tag">Style photo</span>';

qsa('[data-wa-general]').forEach((a) => (a.href = generalLink()));

put('[data-hero-photo]', pic('man-among-bales', { sizes: '(max-width: 900px) 100vw, 66vw', eager: true }));

mountCategoryBoard(qs('[data-cats]'));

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

mountWhy(qs('[data-why]'));

put('[data-wa-photo]', pic('market-denim', { sizes: '(max-width: 900px) 100vw, 50vw' }) + STYLE);
