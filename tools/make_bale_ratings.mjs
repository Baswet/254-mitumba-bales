// Works out the first 254 Mitumba Bales rating of every bale and writes assets/js/data/bale-ratings.js.
//   node tools/make_bale_ratings.mjs
// It is the shop's own score, not customer feedback. It starts from the grade and moves with what is known about the bale:
// a counted number of items, our own video of it, a price we posted, a known origin, and the price of one item against
// other bales in the same category. To change one score, use the bale editor: a rating set there always wins.
import { writeFileSync } from 'node:fs';
import { PRODUCTS } from '../assets/js/data/catalogue.js';
const GRADE = { 'Super premium': 4.2, 'Creme (new)': 4.2, Designer: 4.1, Premium: 3.8 }, UNGRADED = 3.3;
const each = (p) => (p.price && p.quantity.typical ? p.price / p.quantity.typical : null);
const median = (a) => { a = a.filter(Boolean).sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : null; };
const score = (p) => {
  let s = GRADE[p.grade] ?? UNGRADED;
  if (p.quantity.status === 'confirmed') s += 0.2;
  s += !p.video ? -0.2 : p.video.similar || p.videoSimilar ? 0 : 0.2;
  if (p.market?.includes('price')) s -= 0.1;
  if (p.origin) s += 0.1;
  const m = median(PRODUCTS.filter((q) => q.category === p.category).map(each)), v = each(p);
  if (m && v) s += v <= m * 0.6 ? 0.2 : v <= m * 0.9 ? 0.1 : v >= m * 1.8 ? -0.2 : v >= m * 1.2 ? -0.1 : 0; // value for each item
  return Math.min(4.8, Math.max(3, Math.round(s * 10) / 10));
};
const out = Object.fromEntries(PRODUCTS.map((p) => [p.id, score(p)])), seen = {};
writeFileSync(new URL('../assets/js/data/bale-ratings.js', import.meta.url), `// The rating 254 Mitumba Bales gives each bale, from 3.0 to 4.8. It is our own score, not a customer average:
// customer reviews live in ratings.js. First worked out by tools/make_bale_ratings.mjs; change one in the bale editor.
export const BALE_RATINGS = {
${Object.entries(out).map(([k, v]) => `  '${k}': ${v.toFixed(1)},`).join('\n')}
};
`);
for (const v of Object.values(out)) seen[v.toFixed(1)] = (seen[v.toFixed(1)] || 0) + 1;
console.log(Object.entries(seen).sort().map((x) => x.join('×')).join('  '));
