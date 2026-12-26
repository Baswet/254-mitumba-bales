// The campaign manager. Runs only on this computer; it is never part of the published website.
//   node tools/campaigns/server.mjs        then open http://127.0.0.1:5264/
// It edits assets/js/data/campaigns.js and assets/images/campaigns/, then re-bundles the pages. The bale editor
// (/bales) writes assets/js/data/edits.js and assets/images/added/.
// The review desk (/reviews) keeps orders and reviews in private/reviews.sqlite and writes the approved ones to assets/js/data/ratings.js.
// Nothing goes live from here: the website changes when the project is published.
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { QUANTITY_STATUS, UNITS } from '../../assets/js/lib/quantity.js';
import { openStore } from '../reviews/store.mjs';
import { reviewApi } from '../reviews/api.mjs';
import { demoRows } from '../reviews/demo.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const PORT = Number(process.env.PORT) || 5264;
const DATA = join(root, 'assets/js/data/campaigns.js');
const ART = join(root, 'assets/images/campaigns');
const KEEP = join(root, 'reports/campaign-backups');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };

const read = () => JSON.parse(readFileSync(DATA, 'utf8').split(/export const CAMPAIGNS = /)[1].replace(/;\s*$/, ''));
const fresh = (file) => import(`${pathToFileURL(join(root, file)).href}?t=${Date.now()}`);

async function places() {
  const { CATEGORIES } = await fresh('assets/js/data/categories.js');
  return { categories: CATEGORIES.map((c) => [c.slug, c.name]), pages: readdirSync(root).filter((f) => f.endsWith('.html')) };
}

/** Everything that must be true before a campaign may be saved. Returns a list of plain sentences. */
export async function check(list) {
  const { categories, pages } = await places();
  const { PRODUCTS } = await fresh('assets/js/data/catalogue.js');
  const slugs = categories.map((c) => c[0]), spots = ['hero', 'double', 'triple', 'gallery', ...slugs.map((s) => `strip:${s}`)];
  const wrong = [], ids = new Set();
  if (!Array.isArray(list)) return ['The campaign list is not readable.'];
  for (const c of list) {
    const say = (m) => wrong.push(`${c.title || c.id || 'A campaign'}: ${m}`);
    if (!/^[a-z0-9-]{3,60}$/.test(c.id || '') || ids.has(c.id)) say('it needs its own short name.');
    ids.add(c.id);
    if (!String(c.title || '').trim()) say('add a headline.');
    if (!String(c.cta || '').trim()) say('add the button words.');
    if (!spots.includes(c.placement)) say('choose where it shows.');
    if (!['active', 'inactive'].includes(c.status)) say('set it on or off.');
    if (!['light', 'dark'].includes(c.ink) || !/^#[0-9a-f]{6}$/i.test(c.ground || '')) say('choose its colours.');
    for (const k of ['start', 'end']) if (c[k] && (!/^\d{4}-\d\d-\d\d$/.test(c[k]) || Number.isNaN(Date.parse(c[k])))) say(`the ${k} date is not a date.`);
    if (c.start && c.end && c.start > c.end) say('the end date is before the start date.');
    for (const [k, w] of [['image', 'desktop'], ['mobileImage', 'phone']]) if (!/^assets\/images\/campaigns\/[\w-]+\.webp$/.test(c[k] || '') || !existsSync(join(root, c[k]))) say(`add the ${w} picture.`);
    const m = /^([\w-]+\.html)(?:\?([^#]*))?(#[\w-]+)?$/.exec(c.href || '');
    if (!m || !pages.includes(m[1])) { say('the link must be a page of this website, such as shop.html.'); continue; }
    const q = new URLSearchParams(m[2] || '');
    if (m[1] === 'category.html' && !slugs.includes(q.get('c'))) say('the link points to a category that does not exist.');
    if (m[1] === 'product.html' && !PRODUCTS.some((p) => p.id === q.get('id') && p.published !== false)) say('the link points to a bale that is not in the catalogue.');
  }
  return wrong;
}

function save(list) {
  mkdirSync(KEEP, { recursive: true });
  copyFileSync(DATA, join(KEEP, `campaigns-${new Date().toISOString().replace(/[:.]/g, '-')}.js`));
  const head = readFileSync(DATA, 'utf8').split('export const CAMPAIGNS = ')[0];
  writeFileSync(DATA, `${head}export const CAMPAIGNS = ${JSON.stringify(list, null, 2)};\n`);
  // The first main campaign is the first picture visitors see, so the home page asks for it early.
  const first = list.filter((c) => c.placement === 'hero' && c.status === 'active' && !c.start && !c.end).sort((a, b) => a.order - b.order)[0] || list.find((c) => c.placement === 'hero' && c.status === 'active');
  if (first) {
    const f = join(root, 'index.html');
    writeFileSync(f, readFileSync(f, 'utf8').replace(/href="[^"]*"([^>]*data-hero>)/, `href="${first.image}"$1`).replace(/href="[^"]*"([^>]*data-hero-mobile>)/, `href="${first.mobileImage}"$1`));
  }
}

// ---- bales ----
const EDITS = join(root, 'assets/js/data/edits.js');
const FIELDS = ['name', 'description', 'category', 'grade', 'price', 'quantity', 'rating', 'weightKg', 'sizes', 'origin', 'availability', 'images', 'video', 'published', 'featured'];
const readEdits = () => { const t = readFileSync(EDITS, 'utf8'); return { edits: JSON.parse(/export const EDITS = ([\s\S]*?);\n/.exec(t)[1]), photos: JSON.parse(/export const PHOTOS = ([\s\S]*?);\n/.exec(t)[1]) }; };
function writeEdits({ edits, photos }) {
  mkdirSync(KEEP, { recursive: true });
  copyFileSync(EDITS, join(KEEP, `edits-${new Date().toISOString().replace(/[:.]/g, '-')}.js`));
  const head = readFileSync(EDITS, 'utf8').split('export const EDITS')[0];
  writeFileSync(EDITS, `${head}export const EDITS = ${JSON.stringify(edits, null, 2)};\nexport const PHOTOS = ${JSON.stringify(photos, null, 2)};\n`);
}
/** One bale's changes, checked. Returns a list of plain sentences. */
export async function checkBale(id, ch) {
  const { PRODUCTS } = await fresh('assets/js/data/catalogue.js'), { MEDIA } = await fresh('assets/js/data/media.js'), { photos } = readEdits();
  const { categories } = await places(), wrong = [], num = (k, lo, hi, w) => { if (ch[k] != null && !(Number.isInteger(ch[k]) && ch[k] >= lo && ch[k] <= hi)) wrong.push(`${w} must be a whole number from ${lo} to ${hi.toLocaleString('en-KE')}.`); };
  if (!PRODUCTS.some((p) => p.id === id)) return ['That bale is not in the catalogue.'];
  if (!ch || typeof ch !== 'object' || Object.keys(ch).some((k) => !FIELDS.includes(k))) return ['Those changes are not readable.'];
  if ('name' in ch && !String(ch.name || '').trim()) wrong.push('Give the bale a name.');
  if ('description' in ch && !String(ch.description || '').trim()) wrong.push('Add a description.');
  if ('category' in ch && !categories.some((c) => c[0] === ch.category)) wrong.push('Choose a category.');
  if ('availability' in ch && !['confirm', 'in-stock', 'sold-out'].includes(ch.availability)) wrong.push('Choose the availability.');
  num('price', 500, 500000, 'The price'); num('weightKg', 1, 200, 'The weight');
  if ('rating' in ch && !(typeof ch.rating === 'number' && ch.rating >= 3 && ch.rating <= 4.8 && Math.round(ch.rating * 10) === Number((ch.rating * 10).toFixed(6)))) wrong.push('The 254 rating must be from 3.0 to 4.8, with one decimal at most.');
  if ('quantity' in ch) {
    const q = ch.quantity || {}, n = (k, w) => { if (q[k] != null && !(Number.isInteger(q[k]) && q[k] >= 1 && q[k] <= 5000)) wrong.push(`${w} must be a whole number from 1 to 5,000.`); };
    if (!QUANTITY_STATUS.includes(q.status) || !UNITS[q.unit] || Object.keys(q).some((k) => !['typical', 'min', 'max', 'unit', 'status', 'either', 'over'].includes(k))) wrong.push('Choose how sure the number of items is, and what they are counted in.');
    n('typical', 'The usual number'); n('min', 'The fewest'); n('max', 'The most');
    if (q.min != null && q.max != null && q.min > q.max) wrong.push('The fewest items cannot be more than the most.');
    if (q.typical != null && ((q.min != null && q.typical < q.min) || (q.max != null && q.typical > q.max))) wrong.push('The usual number must be between the fewest and the most.');
    if (q.status !== 'varies' && q.typical == null && q.min == null) wrong.push('Type how many items are in the bale, or choose “Quantity varies by bale”.');
  }
  for (const k of ['name', 'description', 'grade', 'sizes', 'origin']) if (ch[k] != null && (typeof ch[k] !== 'string' || ch[k].length > 400 || /[<>]/.test(ch[k]))) wrong.push('Use plain words only, without < or >.');
  if ('images' in ch && (!Array.isArray(ch.images) || !ch.images.length || ch.images.some((n) => !MEDIA[n] && !photos[n]))) wrong.push('Choose at least one photo from the library.');
  if (ch.video && !(/^assets\/videos\/[\w/-]+\.(mp4|webm)$/.test(ch.video.file || '') && existsSync(join(root, ch.video.file)))) wrong.push('The video file is not in assets/videos.');
  return wrong;
}

const bundle = () => new Promise((done) => {
  const pages = readdirSync(join(root, 'assets/js/pages')).filter((f) => f.endsWith('.js')).map((f) => `assets/js/pages/${f}`);
  execFile('npx', ['--yes', 'esbuild@0.24.0', ...pages, '--bundle', '--format=iife', '--target=es2019', '--minify', '--outdir=assets/js/dist', '--log-level=warning'], { cwd: root, shell: true, timeout: 90000 }, (err, out, bad) => done(err ? String(bad || err.message).slice(0, 400) : ''));
});

const body = (req, max) => new Promise((ok, no) => {
  const parts = []; let n = 0;
  req.on('data', (d) => { n += d.length; if (n > max) { no(new Error('That file is too large.')); req.destroy(); } else parts.push(d); });
  req.on('end', () => ok(Buffer.concat(parts))); req.on('error', no);
});

// ---- reviews ----
const RATINGS = join(root, 'assets/js/data/ratings.js');
const catalogue = async () => (await fresh('assets/js/data/catalogue.js')).PRODUCTS.filter((p) => p.published !== false).map((p) => ({ id: p.id, name: p.name, category: p.category }));
let bales = [], store = null;
async function reviews() {
  bales = await catalogue();
  if (!store) {
    store = openStore(process.env.REVIEWS_DB || join(root, 'private/reviews.sqlite'), (id) => bales.some((b) => b.id === id));
    store.demo.fill(demoRows(bales));
  }
  return store;
}
/** Approved reviews go into the page data. Rebuilt only when something a visitor can see has changed. */
async function publishReviews() {
  const { ratings, reviews: list } = store.desk.published(), old = readFileSync(RATINGS, 'utf8');
  const text = `${old.split('export const RATINGS')[0]}export const RATINGS = ${JSON.stringify(ratings, null, 1)};\nexport const REVIEWS = ${JSON.stringify(list, null, 1)};\n`;
  if (text === old || process.env.REVIEWS_NO_PUBLISH) return '';
  writeFileSync(RATINGS, text);
  return bundle();
}

const server = createServer(async (req, res) => {
  const send = (code, data, type = 'application/json') => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(type === 'application/json' ? JSON.stringify(data) : data); };
  try {
    const u = new URL(req.url, `http://127.0.0.1:${PORT}`);
    // Only this computer, and only this page, may change anything.
    if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host || '')) return send(403, { error: 'This tool works on this computer only.' });
    if (/^\/api\/(reviews|desk)/.test(u.pathname)) {
      await reviews();
      await reviewApi(req, res, u, { store, demo: true, bales: () => bales, admin: (q) => q.headers['x-254'] === 'campaigns', ip: (q) => q.socket.remoteAddress, onChange: publishReviews });
      return;
    }
    if (req.method !== 'GET' && req.headers['x-254'] !== 'campaigns') return send(403, { error: 'Not allowed.' });
    if (u.pathname === '/api/campaigns' && req.method === 'GET') return send(200, { list: read(), ...(await places()) });
    if (u.pathname === '/api/campaigns' && req.method === 'PUT') {
      const list = JSON.parse((await body(req, 2e6)).toString('utf8'));
      const wrong = await check(list);
      if (wrong.length) return send(422, { wrong });
      save(list);
      const fault = await bundle();
      return send(200, { saved: true, fault });
    }
    if (u.pathname === '/api/bales' && req.method === 'GET') {
      const { PRODUCTS } = await fresh('assets/js/data/catalogue.js'), { MARKET } = await fresh('assets/js/data/market.js'), { MEDIA } = await fresh('assets/js/data/media.js'), { edits, photos } = readEdits();
      return send(200, { bales: PRODUCTS, market: MARKET, media: { ...MEDIA, ...photos }, edits, videos: readdirSync(join(root, 'assets/videos'), { recursive: true }).map((f) => `assets/videos/${String(f).replace(/\\/g, '/')}`).filter((f) => /\.(mp4|webm)$/.test(f)).sort(), ...(await places()) });
    }
    if (u.pathname === '/api/bale' && req.method === 'PUT') {
      const id = String(u.searchParams.get('id')), ch = JSON.parse((await body(req, 1e5)).toString('utf8')), wrong = await checkBale(id, ch);
      if (wrong.length) return send(422, { wrong });
      const all = readEdits();
      if (Object.keys(ch).length) all.edits[id] = ch; else delete all.edits[id];
      writeEdits(all);
      return send(200, { saved: true, fault: await bundle() });
    }
    if (u.pathname === '/api/photo' && req.method === 'POST') {
      const d = JSON.parse((await body(req, 12e6)).toString('utf8')), { MEDIA } = await fresh('assets/js/data/media.js'), all = readEdits();
      const name = `${String(d.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}-${Date.now().toString(36)}`;
      if (!String(d.alt || '').trim() || name.length < 12 || MEDIA[name] || !Array.isArray(d.files) || !d.files.length) return send(422, { wrong: ['Say what the photo shows, then choose it.'] });
      const bufs = d.files.map((f) => [f.w, Buffer.from(String(f.data), 'base64')]);
      if (bufs.some(([w, b]) => ![400, 800, 1440].includes(w) || b.subarray(0, 4).toString() !== 'RIFF' || b.subarray(8, 12).toString() !== 'WEBP')) return send(422, { wrong: ['That is not a picture this tool can use.'] });
      const dir = join(root, 'assets/images/added'); mkdirSync(dir, { recursive: true });
      for (const [w, b] of bufs) writeFileSync(join(dir, `${name}-${w}.webp`), b);
      all.photos[name] = { dir: 'added', w: +d.w, h: +d.h, sizes: bufs.map((b) => b[0]), alt: String(d.alt).slice(0, 140) };
      writeEdits(all);
      return send(200, { name, photo: all.photos[name] });
    }
    if (u.pathname === '/api/picture' && req.method === 'POST') {
      const data = await body(req, 8e6), id = String(u.searchParams.get('id') || ''), kind = u.searchParams.get('kind');
      if (!/^[a-z0-9-]{3,60}$/.test(id) || !['desktop', 'mobile'].includes(kind)) return send(422, { wrong: ['Give the campaign a headline first.'] });
      if (data.subarray(0, 4).toString() !== 'RIFF' || data.subarray(8, 12).toString() !== 'WEBP') return send(422, { wrong: ['That is not a picture this tool can use.'] });
      mkdirSync(ART, { recursive: true });
      const name = `${id}-${kind}-${Date.now().toString(36)}.webp`; // a new name, so no earlier picture is ever overwritten
      writeFileSync(join(ART, name), data);
      return send(200, { path: `assets/images/campaigns/${name}` });
    }
    if (req.method !== 'GET') return send(405, { error: 'Not allowed.' });
    const rel = u.pathname === '/' ? 'tools/campaigns/index.html' : u.pathname === '/bales' ? 'tools/campaigns/bales.html' : u.pathname === '/reviews' ? 'tools/reviews/desk.html' : decodeURIComponent(u.pathname.slice(1));
    const file = normalize(join(root, rel));
    if (!file.startsWith(normalize(root) + sep) || !/^(assets|tools[\\/](campaigns|reviews))[\\/]|^[\w-]+\.html$/.test(rel) || !existsSync(file) || !statSync(file).isFile()) return send(404, 'Not found', 'text/plain');
    send(200, readFileSync(file), TYPES[extname(file)] || 'application/octet-stream');
  } catch (e) { if (!res.headersSent) send(500, { error: e.message }); }
});
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) server.listen(PORT, '127.0.0.1', () => console.log(`Campaign manager: http://127.0.0.1:${PORT}/\nKeep this window open while you work. Close it when you finish.`));
