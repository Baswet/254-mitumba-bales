// Home page showcase: category buttons, one spotlight bale and a compact grid beside it.
// Everything comes from the catalogue; only the opening line-up (PICKS) is chosen by hand.
import { CATEGORIES, categoryBySlug } from '../data/categories.js';
import { MEDIA } from '../data/media.js';
import { VIDEOS } from '../data/videos.js';
import { productById } from '../data/catalogue.js';
import { pic, coverName, ownFirst } from './bale-art.js';
import { openVideo } from './video-modal.js';
import { I } from './icons.js';
import { announce, categoryUrl, esc, piecesLabel, priceText, productUrl, qs, qsa } from '../lib/util.js';

// The first one is the spotlight.
export const PICKS = ['premium-leather-jackets-bale', 'sneakers-bale-30-pairs', 'creme-ladies-jeans-bale', 'college-jackets-bale', 'hawaii-shirts-bale', 'premium-dresses-bale', 'kids-canvas-shoes-bale', 'premium-children-winter-mix-bale', 'super-premium-ladies-tops-bale']
  .map(productById).filter((p) => p && p.published !== false);
const MAX = PICKS.length;

const isDenim = (p) => /jeans|denim/i.test(p.name);
const inBale = (p) => (piecesLabel(p) ? `${piecesLabel(p)} in the bale` : '');
const play = (p) => (p.video ? `<button type="button" class="show__play" data-video="${p.video.id}" aria-label="Watch the ${esc(p.name)} video">${I.play}<span>Watch</span></button>` : '');
const tag = (p) => (MEDIA[coverName(p)].stock ? '<span class="tag">Representative</span>' : '');

const card = (p) => `<article class="show__card">
  <div class="show__pic">${pic(coverName(p), { sizes: '(max-width: 760px) 44vw, 230px' })}<b>${esc(categoryBySlug(p.category).name)}</b>${tag(p)}</div>
  <h3><a href="${productUrl(p)}">${esc(p.name)}</a></h3>
  <p class="show__price">${priceText(p) || 'Ask for the price'}</p>
  <p class="show__qty">${inBale(p) || '&nbsp;'}</p>
  <p class="show__do"><span aria-hidden="true">View bale ${I.arrow}</span>${play(p)}</p>
</article>`;

const spot = (p) => `<article class="show__spot">
  <div class="show__spotpic">${pic(coverName(p), { sizes: '(max-width: 760px) 92vw, 440px' })}${tag(p)}</div>
  <div class="show__spotcopy"><p class="show__label">Bale spotlight</p>
    <h3><a href="${productUrl(p)}">${esc(p.name)}</a></h3>
    <p class="show__spotline"><strong>${priceText(p) || 'Ask for the price'}</strong><span>${inBale(p)}</span></p>
    <p class="show__do"><span class="show__go" aria-hidden="true">Explore this bale ${I.arrow}</span>${play(p)}</p></div>
</article>`;

export function mountShowcase(root, products) {
  const sets = [
    ['', 'All', PICKS, 'shop.html'],
    ...['ladies', 'men', 'outerwear', 'shoes', 'kids', 'bags', 'home-lifestyle'].map((s) => CATEGORIES.find((c) => c.slug === s)).filter(Boolean).map((c) => [c.slug, c.name.replace(' & Unisex', ''), products.filter((p) => p.category === c.slug), categoryUrl(c.slug)]),
  ];
  const denim = products.filter(isDenim);
  if (denim.length) sets.splice(4, 0, ['denim', 'Denim', denim, 'shop.html?type=denim']);
  const live = sets.filter(([, , list]) => list.length);
  const byDate = (a, b) => ownFirst(a, b) || b.postedAt.localeCompare(a.postedAt);

  qs('[data-show-tabs]', root).innerHTML = live.map(([slug, name]) => `<button type="button" data-set="${slug}" aria-pressed="false">${esc(name)}</button>`).join('');
  const draw = (slug) => {
    const [, name, all, href] = live.find((s) => s[0] === slug);
    const [first, ...others] = (slug ? [...all].sort(byDate) : all).slice(0, MAX);
    qsa('[data-set]', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.set === slug)));
    qs('[data-show-body]', root).innerHTML = `${spot(first)}<div class="show__grid" data-n="${others.length}"${others.length > 2 ? ' tabindex="0" role="group" aria-label="Bales, scroll sideways on a phone"' : ''}>${others.map(card).join('')}</div>`;
    const more = qs('[data-show-all]', root);
    more.href = href;
    more.firstChild.textContent = slug ? `Shop ${slug === 'denim' ? 'denim' : name === 'Men' ? 'men & unisex' : name.toLowerCase()} ` : 'Shop all bales ';
  };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-set]');
    if (b) { draw(b.dataset.set); announce(`Showing ${b.textContent} bales.`); }
    const v = e.target.closest('[data-video]');
    if (v) openVideo(v.dataset.video, VIDEOS.filter((x) => x.id === v.dataset.video));
  });
  draw('');
}
