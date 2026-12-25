// Checks every bale's photos and video:   node tools/audit_media.mjs
// Prints a table and writes docs/product-media-register.csv. Ends with an error when a file is missing or broken,
// or a photo is used twice on one bale. A bale waiting for footage is listed, not hidden.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { PRODUCTS } from '../assets/js/data/catalogue.js';
import { CATEGORIES } from '../assets/js/data/categories.js';
import { MEDIA } from '../assets/js/data/media.js';
import { VIDEOS } from '../assets/js/data/videos.js';

const root = new URL('../', import.meta.url);
const sources = Object.fromEntries(readFileSync(new URL('docs/media-register.csv', root), 'utf8').split(/\r?\n/).map((l) => [(l.split(',')[0].match(/([^/]+)-\*/) || [])[1], l]));
const good = (f, magic) => existsSync(new URL(f, root)) && statSync(new URL(f, root)).size > 2000 && readFileSync(new URL(f, root)).subarray(0, 12).toString('latin1').includes(magic);
const files = readdirSync(new URL('assets/images', root), { recursive: true }).map((f) => String(f).split('\\').join('/'));
const photoOk = (n) => {
  const mine = MEDIA[n] ? files.filter((f) => f.startsWith(`${MEDIA[n].dir}/${n}-`) && /^\d+\.webp$/.test(f.slice(`${MEDIA[n].dir}/${n}-`.length))) : [];
  return mine.length > 0 && mine.every((f) => good(`assets/images/${f}`, 'WEBP'));
};
const kind = (n) => { const m = MEDIA[n] || {}; return m.drawn ? 'drawing' : m.similar ? 'own video, similar bale' : m.still ? 'own video' : m.stock ? 'licensed illustrative' : 'own photo'; };
const live = PRODUCTS.filter((p) => p.published !== false);
const uses = {};
live.forEach((p) => p.images.forEach((n) => (uses[n] = [...(uses[n] || []), p.id])));
const csv = [['product_id', 'name', 'category', 'photo_1', 'photo_1_kind', 'photo_2', 'photo_2_kind', 'photo_3', 'photo_3_kind', 'video_file', 'video_note', 'video_source', 'status']];
const count = {};
let broken = 0;
for (const p of live) {
  const v = p.video;
  const bad = p.images.filter((n) => !photoOk(n));
  const vBad = v && !good(v.file, 'ftyp');
  const status = bad.length || vBad ? 'Broken media' : new Set(p.images).size < 3 ? 'Missing photographs' : !v ? 'Awaiting authorised video' : 'Complete';
  if (bad.length || vBad || new Set(p.images).size !== p.images.length) { broken++; console.log('  problem:', p.id, bad, vBad ? v.file : ''); }
  count[status] = (count[status] || 0) + 1;
  csv.push([p.id, p.name, CATEGORIES.find((c) => c.slug === p.category).name, ...[0, 1, 2].flatMap((i) => [p.images[i] || '', p.images[i] ? kind(p.images[i]) : '']), v?.file || '', v ? (v.similar ? 'shows a similar bale' : 'this bale') + (v.sound ? '' : ', no sound') : 'awaiting footage', v && /^\d+$/.test(v.id) ? `https://www.tiktok.com/@254mitumbabales/video/${v.id}` : '', status]);
}
for (const v of VIDEOS) if (!good(v.file, 'ftyp') || !photoOk(v.cover)) { broken++; console.log('  problem in the video library:', v.id, v.file, v.cover); }
const shared = Object.entries(uses).filter(([, l]) => l.length > 1);
writeFileSync(new URL('docs/product-media-register.csv', root), csv.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n') + '\n');
console.log(`${live.length} bales:`, count);
console.log('Waiting for a video:', live.filter((p) => !p.video).map((p) => p.name).join(', ') || 'none');
console.log('Photos used on more than one bale:', shared.map(([n, l]) => `${n} (${l.join(', ')})`).join('; ') || 'none');
console.log('Photos without a register line:', Object.keys(uses).filter((n) => !sources[n]).join(', ') || 'none');
if (broken) process.exit(1);
