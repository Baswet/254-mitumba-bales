// The advertising system: one banner drawn in three formats, plus the main campaign slider.
// The campaigns themselves are in data/banners.js.
import { MEDIA } from '../data/media.js';
import { pic } from './bale-art.js';
import { I } from './icons.js';
import { esc, qs, qsa } from '../lib/util.js';

const cut = ([name, h, right, bottom, wide]) => `<img${wide ? ' class="ad__wide"' : ''} src="assets/images/cutouts/${name}.webp" alt="" decoding="async" style="height:${h}%;right:${right}%;bottom:${bottom}%">`;
const SIZES = { hero: '(max-width: 900px) 94vw, 960px', promo: '(max-width: 900px) 48vw, 340px', wide: '(max-width: 900px) 94vw, 1320px' };

/** @param b a banner from data/banners.js  @param format hero | promo | wide */
export function banner(b, format = 'wide', o = {}) {
  // With two buttons the banner is a plain box: each button is its own link.
  if (b.second) return `<div class="ad ad--${format} ad--${b.tone} ad--photo ad--two">
    <span class="ad__art">${pic(b.photo, { sizes: '(max-width: 900px) 94vw, 620px', eager: o.eager, style: `object-position:${b.pos || '50% 50%'}` })}</span>
    <div class="ad__copy"><strong>${esc(b.title)}</strong><span>${esc(b.text)}</span>
      <p class="ad__btns"><a class="ad__cta" href="${b.href}">${esc(b.cta)}${I.arrow}</a><a class="ad__cta ad__cta--2" href="${b.second.href}">${I.play}${esc(b.second.cta)}</a></p></div>
  </div>`;
  return `<a class="ad ad--${format} ad--${b.tone}${b.photo ? ' ad--photo' : ''}" href="${b.href}">
    <span class="ad__art" aria-hidden="true">${b.photo ? pic(b.photo, { sizes: SIZES[format], alt: '', eager: o.eager, style: `object-position:${b.pos || '50% 50%'}` }) : b.art.map(cut).join('')}</span>
    <span class="ad__copy"><strong>${esc(b.title)}</strong>${b.text ? `<span>${esc(b.text)}</span>` : ''}<b class="ad__cta">${b.play ? I.play : ''}${esc(b.cta)}${b.play ? '' : I.arrow}</b></span>
    ${b.photo && MEDIA[b.photo].stock ? '<span class="tag">Representative</span>' : ''}
  </a>`;
}

/** Main campaign slider. Swipe, arrows, dots and a pause button; it turns by itself until the visitor takes over. */
export function mountCampaigns(root, list) {
  const n = list.length;
  root.innerHTML = `<div class="ads__track" data-track>${list.map((b, i) => `<div class="ads__slide" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${n}">${banner(b, 'hero', { eager: i === 0 })}</div>`).join('')}</div>
  <div class="ads__nav">
    <button type="button" class="ads__pause" data-pause aria-label="Pause the campaigns"></button>
    ${list.map((b, i) => `<button type="button" class="ads__dot" data-to="${i}" aria-label="Campaign ${i + 1}: ${esc(b.title)}"><i></i></button>`).join('')}
  </div>
  <button type="button" class="ads__arrow ads__arrow--p" data-by="-1" aria-label="Previous campaign">${I.back}</button>
  <button type="button" class="ads__arrow ads__arrow--n" data-by="1" aria-label="Next campaign">${I.arrow}</button>`;
  const track = qs('[data-track]', root), slides = qsa('.ads__slide', root), dots = qsa('[data-to]', root), pause = qs('[data-pause]', root);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let at = 0, playing = !calm, timer = 0;

  const paint = (i) => {
    at = i;
    dots.forEach((d, k) => (k === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
    slides.forEach((s, k) => (s.inert = k !== i));
  };
  const go = (i) => {
    const to = (i + n) % n;
    track.scrollTo({ left: slides[to].offsetLeft - slides[0].offsetLeft, behavior: calm ? 'auto' : 'smooth' });
    paint(to);
  };
  const setPlaying = (on) => {
    playing = on;
    clearInterval(timer);
    if (on) timer = setInterval(() => { if (!document.hidden && !root.matches(':hover, :focus-within')) go(at + 1); }, 6500);
    pause.innerHTML = on ? '<svg class="i" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>' : I.play;
    pause.setAttribute('aria-label', on ? 'Pause the campaigns' : 'Play the campaigns');
  };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b === pause) return setPlaying(!playing);
    setPlaying(false);
    go(b.dataset.to ? Number(b.dataset.to) : at + Number(b.dataset.by));
  });
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    setPlaying(false);
    go(at + (e.key === 'ArrowRight' ? 1 : -1));
  });
  track.addEventListener('touchstart', () => setPlaying(false), { passive: true });
  let t = 0;
  track.addEventListener('scroll', () => {
    clearTimeout(t);
    t = setTimeout(() => {
      const left = track.scrollLeft + slides[0].offsetLeft;
      paint(slides.reduce((b, s, k) => (Math.abs(s.offsetLeft - left) < Math.abs(slides[b].offsetLeft - left) ? k : b), 0));
    }, 90);
  }, { passive: true });
  paint(0);
  setPlaying(playing);
}
