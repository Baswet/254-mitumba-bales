// The advertising system. One campaign is drawn in four formats: hero, double, triple and strip.
// What shows, where and when is decided in data/campaigns.js and lib/campaigns.js.
import { I } from './icons.js';
import { esc, qs, qsa } from '../lib/util.js';
import { campaignsFor } from '../lib/campaigns.js';

// Size of each picture, so the page never moves while one loads. [desktop w, h, mobile w, h]
const SIZE = { hero: [2000, 640, 800, 860], double: [1300, 520, 800, 440], triple: [900, 640, 800, 340], strip: [2000, 300, 800, 330] };

/** @param c a campaign  @param format hero | double | triple | strip  @param o {eager} for the first picture of the page */
export function campaign(c, format, o = {}) {
  const [w, h, mw, mh] = SIZE[format];
  // The three-up row is short at every size, so it always uses the wide phone picture.
  const wide = format === 'triple' ? [c.mobileImage, mw, mh] : [c.image, w, h];
  return `<a class="cp cp--${format} cp--${c.ink}" href="${esc(c.href)}" style="--ground:${esc(c.ground)}" data-campaign="${esc(c.id)}">
    <picture><source media="(max-width: 760px)" srcset="${esc(c.mobileImage)}" width="${mw}" height="${mh}"><img src="${esc(wide[0])}" width="${wide[1]}" height="${wide[2]}" alt="${esc(c.alt)}" ${o.eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>
    <span class="cp__copy"><strong>${esc(c.title)}</strong>${c.text ? `<span>${esc(c.text)}</span>` : ''}<b class="cp__cta">${esc(c.cta)}${I.arrow}</b></span>
    ${c.editorial ? '<small class="cp__note">Styled photo</small>' : ''}
  </a>`;
}

/** Fills one advertising space, or removes it when nothing is running there. */
export function mountPlacement(root, placement, format = placement) {
  if (!root) return;
  const list = campaignsFor(placement);
  root.hidden = !list.length;
  root.dataset.n = list.length;
  root.innerHTML = list.map((c) => campaign(c, format)).join('');
}

/** The strip for a category page or bale page, or '' when none is running. */
export const categoryStrip = (slug) => campaignsFor(`strip:${slug}`).slice(0, 1).map((c) => campaign(c, 'strip')).join('');

/** Main campaign slider. Swipe, arrows, dots and a pause button; it turns by itself until the visitor takes over. */
export function mountCampaigns(root, list = campaignsFor('hero')) {
  const n = list.length;
  root.hidden = !n;
  if (!n) return;
  root.innerHTML = `<div class="ads__track" data-track>${list.map((b, i) => `<div class="ads__slide" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${n}">${campaign(b, 'hero', { eager: i === 0 })}</div>`).join('')}</div>
  <div class="ads__nav">
    <button type="button" class="ads__pause" data-pause aria-label="Pause the campaigns"></button>
    ${list.map((b, i) => `<button type="button" class="ads__dot" data-to="${i}" aria-label="Campaign ${i + 1}: ${esc(b.title)}"><i></i></button>`).join('')}
  </div>
  <button type="button" class="ads__arrow ads__arrow--p" data-by="-1" aria-label="Previous campaign">${I.back}</button>
  <button type="button" class="ads__arrow ads__arrow--n" data-by="1" aria-label="Next campaign">${I.arrow}</button>`;
  if (n === 1) qsa('.ads__nav, .ads__arrow', root).forEach((e) => e.remove());
  const track = qs('[data-track]', root), slides = qsa('.ads__slide', root), dots = qsa('[data-to]', root), pause = qs('[data-pause]', root);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let at = 0, playing = !calm && n > 1, timer = 0;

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
    if (!pause) return;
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
