// About page. Layout blueprints: design-research/about-page/README.md
import { mountLayout } from '../components/layout.js';
import { createViewer } from '../components/lightbox.js';
import { openVideo } from '../components/video-modal.js';
import { pic } from '../components/bale-art.js';
import { I } from '../components/icons.js';
import { BUSINESS } from '../data/business.js';
import { cutout } from '../data/cutouts.js';
import { VIDEOS } from '../data/videos.js';
import { categoryUrl, esc, productUrl, qs, qsa } from '../lib/util.js';
import { generalLink } from '../lib/whatsapp.js';

mountLayout('about');
const find = (q, c) => `${categoryUrl(c)}&q=${encodeURIComponent(q)}`;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
qsa('[data-wa]').forEach((a) => (a.href = generalLink()));

/* ---------- 1. hero: four photographs around the headline ---------- */
qs('[data-hero]').innerHTML = [
  ['a', 'leather-jackets-tan', 'Leather', find('leather', 'outerwear')],
  ['b', 'bales-green-strap', 'By the bale', 'shop.html'],
  ['c', 'hawaii-shirts-rack-2', '', find('hawaii', 'men')],
  ['d', 'sneakers-yellow', '', categoryUrl('shoes')],
].map(([k, n, t, href], i) => `<a class="ah__p ah__p--${k}" href="${href}"${t ? '' : ' tabindex="-1" aria-hidden="true"'}>${pic(n, { sizes: '(max-width: 760px) 60vw, 42vw', eager: i < 3, alt: t ? '' : undefined })}${t ? `<span>${t}</span>` : ''}</a>`).join('');

/* ---------- 2. introduction ---------- */
qs('[data-strip]').innerHTML = ['college-jacket-green', 'dresses-print-colour', 'jeans-sorting-staff', 'sneakers-shelves', 'bedding-yellow']
  .map((n) => pic(n, { sizes: '(max-width: 760px) 60vw, 32vw' })).join('');
qs('[data-pair]').innerHTML = pic('bales-stacked-high', { sizes: '(max-width: 760px) 80vw, 32vw' }) + pic('jeans-stack-tags', { sizes: '(max-width: 760px) 40vw, 16vw' });

/* ---------- 3. what we supply: photographs cut into petals ---------- */
const PETALS = [
  ['f', 'Leather & puff jackets', 'leather-jackets-mixed', categoryUrl('outerwear')],
  ['a', 'Dresses', 'dresses-print-pile', find('dresses', 'ladies')],
  ['b', 'Creme-grade jeans', 'jeans-blue-hanging', find('jeans', 'ladies')],
  ['c', 'Children’s wear & babylight', 'kids-fleece-rail', categoryUrl('kids')],
  ['d', 'Sneakers by the pair', 'sneakers-blue-black', categoryUrl('shoes')],
  ['e', 'T-shirts & shirts', 'hawaii-shirts-rack', find('shirts', 'men')],
  ['g', 'Hoodies', 'sweatshirts-rail-2', find('hoodies', 'men')],
  ['h', 'School bags', 'backpack-wall', categoryUrl('bags')],
  ['i', 'Household bales', 'bedding-orange', categoryUrl('home-lifestyle')],
];
qs('[data-petals]').innerHTML = `<div class="ap__head"><h2>What we supply</h2><p>Nine lines. <br>One market.</p></div>
  ${PETALS.map(([k, t, n, href]) => `<a class="pt pt--${k}" href="${href}">${pic(n, { sizes: '(max-width: 760px) 60vw, 30vw', alt: '' })}<span>${t}</span></a>`).join('')}
  ${'jklmn'.split('').map((k) => `<i class="dc dc--${k}" aria-hidden="true"></i>`).join('')}
  <a class="ap__all" href="shop.html"><span aria-hidden="true">SHOP</span><span aria-hidden="true">BY THE</span><span aria-hidden="true">BALE</span><b>Shop all bales</b></a>
  <p class="ap__side" aria-hidden="true">Your next collection <b>starts here</b></p>`;

/* ---------- 4. inside our business: a curved wall of photographs ---------- */
const WALL = [
  ['container-offloading-gikomba', 'Offloading a container in Gikomba'], ['bales-wall-colour', 'Bales stacked in the store'],
  ['jeans-sorting-staff', 'Sorting jeans'], ['container-full-of-bales', 'A full container of bales'],
  ['college-jackets-rail-2', 'College jackets on the rail'], ['container-unloading-team', 'Bales coming off the truck'],
  ['bales-green-strap', 'Strapped and ready'], ['sneakers-pile', 'Sneakers out of the bale'],
  ['bales-container-doors', 'Just in'], ['hawaii-shirts-rack', 'Printed shirts on the rail'],
  ['bales-mountain', 'Canadian bales in stock'], ['fleece-rack', 'Fleece on the rail'],
  ['jeans-sorting-table', 'Jeans on the sorting table'], ['bales-stacked-high', 'Bales stacked high'],
  ['caps-shelf', 'Caps on the shelf'], ['bale-socks', 'A bale of socks'],
];
const reel = qs('[data-reel]');
const view = createViewer(WALL.map(([name, caption]) => ({ name, caption })));
reel.innerHTML = WALL.map(([n, c], i) => `<button type="button" data-w="${i}" tabindex="-1" aria-label="Open photo: ${esc(c)}">${pic(n, { sizes: '(max-width: 760px) 40vw, 24vw', alt: '' })}</button>`).join('');
const tiles = [...reel.children];
let pos = 0, goal = 0, raf = 0;
// Measured from the reference: height grows from the middle to the edge as |x|^1.4.
const edge = (k) => Math.sign(k) * (0.1 * Math.abs(k) + 8e-5 * Math.abs(k) ** 4);
function paint() {
  const W = reel.clientWidth / 2, H = reel.clientHeight, small = W < 400;
  const lo = small ? 0.3 : 0.17;
  const tall = (x) => H * Math.min(1.25, lo + (1 - lo) * Math.abs(x) ** (small ? 1.9 : 1.4));
  const n = tiles.length, zoom = small ? 2.1 : 1;
  tiles.forEach((t, i) => {
    let k = (((i - pos) % n) + n) % n;
    if (k > n / 2) k -= n;
    const x0 = edge((k - 0.5) * zoom), x1 = edge((k + 0.5) * zoom);
    const off = x0 > 1.05 || x1 < -1.05;
    t.style.visibility = off ? 'hidden' : '';
    if (off) return;
    const h0 = tall(x0), h1 = tall(x1), h = Math.max(h0, h1), gap = 2;
    t.style.cssText = `left:${W + x0 * W + gap}px;width:${(x1 - x0) * W - gap * 2}px;height:${h}px;clip-path:polygon(0 ${(h - h0) / 2}px,100% ${(h - h1) / 2}px,100% ${(h + h1) / 2}px,0 ${(h + h0) / 2}px)`;
  });
}
function glide() {
  pos += (goal - pos) * 0.14;
  if (calm || Math.abs(goal - pos) < 0.002) { pos = goal; raf = 0; } else raf = requestAnimationFrame(glide);
  paint();
}
const turn = (d) => { goal += d; raf ||= requestAnimationFrame(glide); };
let from = null, moved = 0;
reel.addEventListener('pointerdown', (e) => { from = e.clientX; moved = 0; });
addEventListener('pointermove', (e) => {
  if (from == null) return;
  moved += Math.abs(e.clientX - from);
  turn(((from - e.clientX) / reel.clientWidth) * (reel.clientWidth < 800 ? 5 : 9));
  from = e.clientX;
});
['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, () => { if (from != null) { from = null; goal = Math.round(goal); raf ||= requestAnimationFrame(glide); } }));
reel.addEventListener('dragstart', (e) => e.preventDefault());
reel.addEventListener('click', (e) => { const b = e.target.closest('[data-w]'); if (b && moved < 8) view(Number(b.dataset.w)); });
reel.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); turn(e.key === 'ArrowRight' ? 1 : -1); }
  if (e.key === 'Enter' && e.target === reel) view((((Math.round(goal)) % tiles.length) + tiles.length) % tiles.length);
});
qsa('[data-turn]').forEach((b) => { b.innerHTML = b.dataset.turn > 0 ? I.arrow : I.back; b.addEventListener('click', () => turn(Number(b.dataset.turn))); });
new ResizeObserver(paint).observe(reel);

/* ---------- 5. the bale experience ---------- */
const film = VIDEOS.find((v) => v.product === 'premium-dresses-bale');
qs('[data-film]').innerHTML = `<button type="button" data-film-play aria-label="Play our video: ${esc(film.title)}">${pic('dresses-print-colour', { sizes: '(max-width: 760px) 94vw, 66vw', alt: '' })}<span class="az__play">${I.play}</span></button>
  <h2 id="az-title"><span>Opening</span> the bale</h2>`;
qs('[data-film-play]').addEventListener('click', () => openVideo(film.id, VIDEOS.filter((v) => v.cat === film.cat)));
qs('[data-book]').innerHTML = `<a class="az__fig az__fig--l" href="${productUrl({ id: 'creme-kids-jeans-bale' })}">${cutout('kids-jeans-pink', { alt: '' })}<span>The<b>Jeans</b></span></a>
  <div class="az__mid"><p>The<b>Bale</b></p><i aria-hidden="true"></i><a href="shop.html">Browse the<br>collection<em>${I.arrow}</em></a></div>
  <a class="az__fig az__fig--r" href="${productUrl({ id: 'unisex-designer-sneakers-bale' })}">${cutout('sneakers-blue-hand', { alt: '' })}<span>The<b>Sneakers</b></span></a>`;
qs('[data-trio]').innerHTML = [['leather-jackets-brown', 'Leather', 'premium-leather-jackets-bale'], ['college-jackets-rail', 'College', 'college-jackets-bale'], ['denim-jackets-orange', 'Denim', 'premium-designer-jackets-bale']]
  .map(([n, t, id]) => `<a href="${productUrl({ id })}">${pic(n, { sizes: '(max-width: 760px) 60vw, 34vw', alt: '' })}<span>The<b>${t}</b></span></a>`).join('');

/* ---------- 7. find us: diamonds over the market ---------- */
const L = BUSINESS.location;
qs('[data-find]').innerHTML = `<div class="af__photo">${pic('container-offloading-gikomba', { sizes: '100vw' })}</div>
  <i class="af__tri af__tri--l" aria-hidden="true"></i><i class="af__tri af__tri--r" aria-hidden="true"></i><i class="af__tri af__tri--c" aria-hidden="true"></i><i class="af__base" aria-hidden="true"></i>
  <div class="af__copy"><h2 id="af-title">Find us in Gikomba</h2><p>Platinum 7 Building, 3rd Floor, Room T4, ${L.market}, ${L.city}. Come up, walk between the bales and choose with your own eyes.</p><a href="${L.mapUrl}" target="_blank" rel="noopener">Get directions</a></div>
  <div class="af__d af__d--w"><div><b>3rd floor</b><b>Room T4</b><small>Platinum 7 Building</small></div></div>
  <a class="af__d af__d--o" href="${L.mapUrl}" target="_blank" rel="noopener"><div>${I.pin}<b>Open in</b><b>Google Maps</b></div></a>
  <i class="af__ghost" aria-hidden="true">${pic('bales-stacked-high', { sizes: '50vw', alt: '' })}</i>
  <a class="af__d af__d--k" href="tel:${BUSINESS.phoneTel}"><div><b>Call or WhatsApp</b><strong>${BUSINESS.phoneLocal}</strong><small>We will direct you to the store when you reach the market.</small></div></a>
  <i class="af__d af__d--p" aria-hidden="true">${pic('bales-green-strap', { sizes: '16vw', alt: '' })}</i>
  <a class="af__mail" href="mailto:${BUSINESS.email}">${BUSINESS.email}</a>`;

/* ---------- 8. connect: our own videos around the words ---------- */
// [photo, x, y, width, height, further back?] in per cent of the stage, read from the reference.
const CLOUD = [
  ['sneakers-shelves', 17, 17.5, 12.8, 27.5], ['hawaii-shirts-rack', 38, 15.8, 12.6, 13.6], ['kids-sneakers-pink', 51.7, 16.5, 12.6, 13.6],
  ['college-jacket-green', 68.4, 24.3, 12.6, 15.2], ['jeans-blue-hanging', 70.8, 30.5, 12.6, 21.5, 1], ['denim-jackets-orange', 9.5, 41, 12.8, 30.6],
  ['kids-fleece-close', 20.8, 45, 12.8, 15.5], ['leather-jackets-tan', 75.3, 53.2, 12.6, 13.6], ['kids-canvas-check', 63.5, 46, 12.6, 13.6],
  ['dresses-print-pile', 28.6, 58, 12.6, 30.5, 1], ['sneakers-maroon-hand', 33.5, 72, 12.6, 13.6], ['kids-jeans-light', 55.8, 57, 12.6, 20, 1], ['sneakers-pastel', 61.8, 70, 12.6, 13.6],
];
const withVideo = (n) => VIDEOS.find((v) => v.cover === n);
qs('[data-cloud]').innerHTML = CLOUD.map(([n, x, y, w, h, back], i) => {
  const v = !back && withVideo(n), css = `style="--x:${x}%;--y:${y}%;--w:${w}%;--h:${h}%;--i:${i}"`;
  const img = pic(n, { sizes: '(max-width: 760px) 30vw, 13vw', alt: '' });
  return v ? `<button type="button" ${css} data-v="${v.id}" aria-label="Play video: ${esc(v.title)}">${img}<span>${I.play}</span></button>` : `<i ${css}${back ? ' class="is-back"' : ''} aria-hidden="true">${img}</i>`;
}).join('');
qs('[data-cloud]').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) openVideo(b.dataset.v); });
qs('[data-social]').innerHTML = [['tiktok', 'TikTok'], ['facebook', 'Facebook'], ['instagram', 'Instagram']]
  .map(([k, t]) => `<a href="${BUSINESS.social[k].url}" target="_blank" rel="noopener">${I[k]}${t}</a>`).join('');

/* ---------- 9. closing ---------- */
qs('[data-man]').innerHTML = `<a href="${productUrl({ id: 'hawaii-shirts-bale' })}" aria-label="See the Hawaii Shirts Bale">${cutout('man-standing', { alt: 'Man in a printed Hawaii shirt from one of our posts' })}</a>`;

/* ---------- the ordering line draws itself as it is read ---------- */
const path = qs('.aw__path path');
if (!calm) {
  const map = qs('.aw__map');
  const draw = () => {
    const r = map.getBoundingClientRect();
    path.style.strokeDashoffset = 1 - Math.min(1, Math.max(0, (innerHeight * 0.82 - r.top) / r.height));
  };
  path.style.strokeDasharray = 1;
  addEventListener('scroll', draw, { passive: true });
  draw();
}
