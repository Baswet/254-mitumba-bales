// Star ratings: the short line on every card, and the bigger row on the bale page.
import { ratingOf, refreshRatings } from '../lib/ratings.js';
import { qsa } from '../lib/util.js';

const STAR = 'M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z';
const row = `<svg viewBox="0 0 120 24" aria-hidden="true">${[0, 1, 2, 3, 4].map((i) => `<path transform="translate(${i * 24})" d="${STAR}"/>`).join('')}</svg>`;

/** Five stars filled to any part of a star, e.g. 4.3 */
export const stars = (value) => `<span class="stars" style="--fill:${(value / 5) * 100}%">${row}<span class="stars__on">${row}</span></span>`;
export const count = (n, one, many = `${one}s`) => `${n.toLocaleString('en-KE')} ${n === 1 ? one : many}`;

const inner = (id) => {
  const r = ratingOf(id);
  return r.n ? `${stars(r.avg)}<b aria-hidden="true">${r.avg.toFixed(1)}</b><span aria-hidden="true">(${r.n.toLocaleString('en-KE')})</span><span class="sr-only">Rated ${r.avg.toFixed(1)} out of 5 from ${count(r.n, 'rating')}</span>` : `${stars(0)}<span>No ratings yet</span>`;
};
export const ratingLine = (id) => `<p class="rate" data-rate="${id}">${inner(id)}</p>`;

/** With an online service the numbers are refreshed once, on every card already drawn and on those drawn later. */
let asked = null;
export async function liveRatings() {
  if (await (asked ||= refreshRatings())) qsa('[data-rate]').forEach((el) => (el.innerHTML = inner(el.dataset.rate)));
}
