// "Why Choose Us", built from the client's reference image. Measurements: docs/category-and-why-concepts.md
import { pic } from './bale-art.js';
import { I } from './icons.js';
import { REVIEWS } from '../data/reviews.js';
import { BUSINESS } from '../data/business.js';
import { esc, formatDate, qs, qsa, productUrl, announce } from '../lib/util.js';
import { generalLink } from '../lib/whatsapp.js';

// Photos from 254's own posts, each opening the bale it belongs to. Every third one is the narrow shape.
const STRIP = [
  ['man-hawaii-shirt', 'Hawaii shirts', 'hawaii-shirts-bale', '50% 22%'],
  ['sneakers-maroon-hand', 'Sneakers', 'sneakers-bale-30-pairs', '50% 45%'],
  ['leather-jackets-tan', 'Leather jackets', 'premium-leather-jackets-bale', '50% 40%'],
  ['jeans-blue-hanging', 'Ladies jeans', 'creme-ladies-jeans-bale', '50% 50%'],
  ['college-jacket-green', 'College jackets', 'college-jackets-bale', '50% 55%'],
  ['kids-canvas-orange', 'Kids canvas shoes', 'kids-canvas-shoes-bale', '50% 50%'],
  ['hawaii-shirts-rack-2', 'Printed shirts', 'hawaii-shirts-bale', '50% 60%'],
  ['dresses-print-colour', 'Printed dresses', 'premium-dresses-bale', '50% 45%'],
  ['hoodies-rack-colour', 'Hoodies', 'hoodies-bale', '50% 60%'],
];
const chevron = (left) => `<svg viewBox="0 0 12 22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="${left ? 'M11 1 1 11l10 10' : 'M1 1l10 10L1 21'}"/></svg>`;
const arrows = (what) => `<div class="why__arrows"><button type="button" data-go="-1" aria-label="Previous ${what}">${chevron(true)}</button><button type="button" data-go="1" aria-label="Next ${what}">${chevron(false)}</button></div>`;

const TRUST = [
  ['You see it first', 'Bale-opening videos and photos from our own posts.', [['inside-254.html', 'Watch bale videos']]],
  ['Prices in the open', 'Advertised prices are shown on the bale, so you can plan your stock.', [['shop.html', 'Shop all bales']]],
  ['You talk to us', 'One number for calls and WhatsApp.', [[`tel:${BUSINESS.phoneTel}`, 'Call us'], ['wa', 'WhatsApp us']]],
  ['You can visit', 'Platinum 7 Building, 3rd floor, Room T4, Gikomba.', [[BUSINESS.location.mapUrl, 'Directions to Gikomba'], ['contact.html', 'Contact us']]],
];
const link = ([href, label]) => {
  const url = href === 'wa' ? generalLink() : href;
  return `<a href="${esc(url)}"${/^https/.test(url) ? ' target="_blank" rel="noopener"' : ''}>${label}</a>`;
};

export function mountWhy(el) {
  const s = BUSINESS.social;
  const stats = [
    [BUSINESS.tiktokStats.followers, 'TikTok followers', s.tiktok.url],
    [BUSINESS.tiktokStats.likes, 'TikTok likes', s.tiktok.url],
    [s.facebook.followers, 'Facebook followers', s.facebook.url],
  ];
  el.innerHTML = `<div class="why__col">
    <div class="why__top">
      <ul class="why__strip" data-strip tabindex="0" aria-label="Photos of clothes and shoes from our posts">
        ${STRIP.map(([n, label, id, pos], i) => `<li class="${i % 3 ? '' : 'is-narrow'}"><a href="${productUrl({ id })}" aria-label="See the bale: ${label}">${pic(n, { sizes: '(max-width: 640px) 62vw, 30vw', alt: '', style: `object-position:${pos}` })}<span>${label}</span></a></li>`).join('')}
      </ul>
      ${arrows('photos')}
    </div>
    <div class="why__panel">
      <div class="why__copy">
        <h2 id="why-title">Why Choose Us</h2>
        <p>“Wholesale fashion should be something you can see, explore and buy with confidence. We show you our bales, share advertised prices and make it easy to reach us directly or visit us in Gikomba.”</p>
      </div>
      <div class="why__model">${pic('model-floral-dress-cutout', { sizes: '(max-width: 640px) 80vw, 38vw' })}</div>
      <small class="why__stock">Representative</small>
    </div>
    <div class="why__reviews" role="group" aria-labelledby="rev-title">
      ${'abcdefg'.split('').map((k) => `<i class="orb orb--${k}" aria-hidden="true"></i>`).join('')}
      <h3 id="rev-title">Customer Reviews</h3>
      <div class="why__quote" data-quotes tabindex="0" role="group" aria-label="Customer reviews, use the arrow keys">
        ${REVIEWS.map((r, i) => `<figure${i ? '' : ' class="is-on"'}>
          <p class="why__rec">${I.star}Recommends 254 on Facebook</p>
          <blockquote>“${esc(r.text)}” <cite>– ${esc(r.name)} <small>${formatDate(r.date)}</small></cite></blockquote>
        </figure>`).join('')}
      </div>
      ${arrows('review')}
      <a class="why__fb" href="${s.facebook.url}/reviews" target="_blank" rel="noopener">Read all reviews on Facebook</a>
    </div>
    <div class="why__foot">
      <ol class="why__trust">${TRUST.map(([t, d, links]) => `<li><h3>${t}</h3><p>${d}</p><p class="why__links">${links.map(link).join('')}</p></li>`).join('')}</ol>
      <div class="why__stats"><h3>Built with our community</h3>
        ${stats.map(([n, label, url]) => `<a href="${url}" target="_blank" rel="noopener"><strong>${n}</strong><span>${label}</span></a>`).join('')}
        <p>Read from our public pages on ${BUSINESS.tiktokStats.asOf}. Also on <a href="${s.instagram.url}" target="_blank" rel="noopener">Instagram</a>.</p>
      </div>
    </div>
  </div>`;

  // Photo strip: swipe or scroll it, or use the arrows. After the last photo it starts again.
  const strip = qs('[data-strip]', el);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let goal = null; // where a slide in progress will stop, so quick presses add up
  let timer;
  strip.addEventListener('scrollend', () => (goal = null));
  const move = (d) => {
    const end = strip.scrollWidth - strip.clientWidth;
    const items = [...strip.children].map((li) => li.offsetLeft - strip.children[0].offsetLeft);
    const x = goal ?? strip.scrollLeft;
    let to = d > 0 ? items.find((v) => v > x + 8) ?? 0 : [...items].reverse().find((v) => v < x - 8) ?? end;
    if (d > 0 && x >= end - 8) to = 0;
    goal = Math.min(to, end);
    clearTimeout(timer);
    timer = setTimeout(() => (goal = null), 1500);
    strip.scrollTo({ left: goal, behavior: calm.matches ? 'auto' : 'smooth' });
  };
  qs('.why__top .why__arrows', el).addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b) move(+b.dataset.go);
  });
  strip.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d) { e.preventDefault(); move(d); }
  });

  // Reviews change only when the visitor asks, so nobody loses the one they are reading.
  const box = qs('[data-quotes]', el);
  const quotes = qsa('figure', box);
  let at = 0;
  const show = (d) => {
    quotes[at].classList.remove('is-on');
    at = (at + d + quotes.length) % quotes.length;
    quotes[at].classList.add('is-on');
    announce(`Review ${at + 1} of ${quotes.length}. ${REVIEWS[at].text} ${REVIEWS[at].name}`);
  };
  qs('.why__reviews .why__arrows', el).addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b) show(+b.dataset.go);
  });
  box.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d) { e.preventDefault(); show(d); }
  });
  let x0 = null, y0 = 0;
  box.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; });
  box.addEventListener('pointerup', (e) => {
    const dx = x0 == null ? 0 : e.clientX - x0;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - y0) && String(getSelection()) === '') show(dx < 0 ? 1 : -1);
    x0 = null;
  });
  box.addEventListener('pointercancel', () => (x0 = null));
}
