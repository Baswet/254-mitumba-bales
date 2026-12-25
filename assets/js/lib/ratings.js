// Ratings and reviews on the public pages. Nothing is typed in by hand: the numbers come from approved reviews only.
//   assets/js/data/ratings.js   written by the review desk (tools/reviews) each time a review is approved or removed
//   REVIEWS_API                 address of the online review service; null while the website runs without one
import { RATINGS, REVIEWS } from '../data/ratings.js';
import { REVIEWS_API } from '../data/review-service.js';

// The local tool serves the pages and the service together, so the whole system can be tested on this computer.
const local = /^(127\.0\.0\.1|localhost)$/.test(location.hostname) && location.port === '5264';
export const api = REVIEWS_API || (local ? '' : null);
export const online = api !== null;
// Demonstration reviews live in a separate table of the local tool and can be asked for only there (?demo=1).
export const demo = local && new URLSearchParams(location.search).has('demo');

/** counts = [ones, twos, threes, fours, fives] → {n, avg, counts, verified, written} */
export const summarise = (counts, verified = 0, written = 0) => {
  const n = counts.reduce((a, b) => a + b, 0);
  return { n, avg: n ? counts.reduce((a, c, i) => a + c * (i + 1), 0) / n : 0, counts, verified, written };
};
let known = RATINGS;
export const ratingOf = (id) => { const r = known[id]; return r ? summarise(r.counts, r.verified, r.written) : summarise([0, 0, 0, 0, 0]); };

const get = async (path, o) => {
  const res = await fetch(`${api}/api/reviews${path}`, o);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error((data.wrong || [data.error || 'The review service did not answer.']).join(' ')), { status: res.status });
  return data;
};
const send = (method, path, body) => get(path, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

/** Brings the newest numbers from the service. Without one, the published numbers stay as they are. */
export async function refreshRatings() {
  if (!online) return false;
  try { known = (await get(`/summary${demo ? '?demo=1' : ''}`)).ratings; return true; } catch { return false; }
}
/** Every approved review of one bale: {reviews, demo} */
export async function reviewsOf(id) {
  if (online) try { return await get(`?product=${encodeURIComponent(id)}${demo ? '&demo=1' : ''}`); } catch { /* the published copy below */ }
  return { reviews: REVIEWS[id] || [], demo: false };
}
export const sendReview = (r) => send('POST', '', r);
export const editReview = (id, r) => send('PUT', `/${id}`, r);
export const myReview = (id, key) => get(`/${id}/mine`, { headers: { 'X-Edit-Key': key } });
export const reportReview = (id, reason) => send('POST', `/${id}/report`, { reason });
