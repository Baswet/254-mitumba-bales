// Star ratings: the short line on every card, and the bigger row on the bale page.

const STAR = 'M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z';
const row = `<svg viewBox="0 0 120 24" aria-hidden="true">${[0, 1, 2, 3, 4].map((i) => `<path transform="translate(${i * 24})" d="${STAR}"/>`).join('')}</svg>`;

/** Five stars filled to any part of a star, e.g. 4.3 */
export const stars = (value) => `<span class="stars" style="--fill:${(value / 5) * 100}%">${row}<span class="stars__on">${row}</span></span>`;
export const count = (n, one, many = `${one}s`) => `${n.toLocaleString('en-KE')} ${n === 1 ? one : many}`;

/** The rating 254 Mitumba Bales gives a bale (data/bale-ratings.js, or the bale editor). Customer averages are shown apart from it. */
export const ratingLine = (p) => (p.rating ? `<p class="rate">${stars(p.rating)}<b aria-hidden="true">${p.rating.toFixed(1)}</b><span aria-hidden="true">254 rating</span><span class="sr-only">Rated ${p.rating.toFixed(1)} out of 5 by 254 Mitumba Bales</span></p>` : '');
