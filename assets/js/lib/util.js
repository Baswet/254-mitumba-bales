import { CATALOGUE_AS_OF } from '../data/catalogue.js';

export const ksh = (n) => (n == null ? null : 'KSh ' + Number(n).toLocaleString('en-KE'));

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const compact = (n) =>
  n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K' : String(n);

export const formatDate = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// "New" means posted within 30 days of the catalogue snapshot date, never a manual label.
export const NEW_WINDOW_DAYS = 30;
export const isNew = (p) => {
  const ref = new Date(CATALOGUE_AS_OF + 'T00:00:00');
  const posted = new Date(p.postedAt + 'T00:00:00');
  return (ref - posted) / 864e5 <= NEW_WINDOW_DAYS;
};

export const piecesLabel = (p) =>
  p.piecesRange ? `Approx. ${p.piecesRange.join(' or ')} ${p.piecesUnit}` : p.piecesTo ? `About ${p.pieces} to ${p.piecesTo} ${p.piecesUnit}` : p.pieces == null ? null : `${p.piecesApprox ? 'Approx. ' : p.piecesOver ? 'Over ' : ''}${p.pieces.toLocaleString('en-KE')} ${p.piecesUnit}`;

/** True when a value is a market estimate and not something the business has confirmed (data/market.js). */
export const isEstimate = (p, field = 'price') => !!p.market?.includes(field);

/** "45 kg (100 lbs on the tag)", or null when no bale tag shows a weight. */
export const weightLabel = (p) => (p.weightKg ? `${isEstimate(p, 'weightKg') ? 'About ' : ''}${p.weightKg} kg${p.weightTag ? ` (${p.weightTag} on the tag)` : ''}` : null);

// A bale marked 'confirm' shows no stock wording at all.
export const AVAILABILITY = {
  'in-stock': { label: 'In stock', tone: 'ok' },
  confirm: { label: '', tone: '' },
  'sold-out': { label: 'Sold out', tone: 'out' },
};

export const productUrl = (p) => `product.html?id=${encodeURIComponent(p.id)}`;
export const categoryUrl = (slug) => `category.html?c=${encodeURIComponent(slug)}`;

export const qs = (sel, root = document) => root.querySelector(sel);
export const qsa = (sel, root = document) => [...root.querySelectorAll(sel)];

export function announce(msg) {
  let live = document.getElementById('live-region');
  if (!live) {
    live = document.createElement('div');
    live.id = 'live-region';
    live.className = 'sr-only';
    live.setAttribute('aria-live', 'polite');
    document.body.append(live);
  }
  live.textContent = '';
  setTimeout(() => (live.textContent = msg), 30);
}

export function toast(msg) {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.className = 'toast';
    t.setAttribute('role', 'status');
    document.body.append(t);
  }
  t.textContent = msg;
  t.classList.add('is-on');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('is-on'), 2600);
}

/** "KSh 24,000", "KSh 35,000–38,000" when the post gives a range, or '' when no price is published. */
export const priceText = (p) => (p.price != null ? ksh(p.price) : p.priceRange ? `${ksh(p.priceRange[0])}–${p.priceRange[1].toLocaleString('en-KE')}` : '');

/** Calls go(1) on a left swipe and go(-1) on a right swipe. Vertical scrolling is left alone. */
export function onSwipe(el, go) {
  let x = null, y = 0;
  el.addEventListener('touchstart', (e) => { x = e.touches.length === 1 ? e.touches[0].clientX : null; y = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', (e) => {
    if (x == null) return;
    const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
    x = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
  }, { passive: true });
}
