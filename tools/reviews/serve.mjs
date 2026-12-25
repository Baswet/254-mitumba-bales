// The review service for a web server (Node 22.13 or newer). It does not serve the website, only the reviews.
//   REVIEWS_ADMIN_KEY  a long secret; the review desk sends it as "Authorization: Bearer …". Without it the desk is closed.
//   REVIEWS_ORIGIN     the website's address, e.g. https://baswet.github.io (only this site may call the service)
//   REVIEWS_DB         where the database is kept, outside the public folder
//   PORT               default 5265          BEHIND_PROXY=1  when a web server in front adds X-Forwarded-For
import { createServer } from 'node:http';
import { createHash, timingSafeEqual } from 'node:crypto';
import { dirname, join } from 'node:path';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openStore } from './store.mjs';
import { reviewApi } from './api.mjs';
import { PRODUCTS } from '../../assets/js/data/catalogue.js';

const here = dirname(fileURLToPath(import.meta.url)), env = process.env, ORIGIN = env.REVIEWS_ORIGIN || '';
const bales = PRODUCTS.filter((p) => p.published !== false).map((p) => ({ id: p.id, name: p.name, category: p.category })), known = new Set(bales.map((b) => b.id));
const store = openStore(env.REVIEWS_DB || join(here, '../../private/reviews-online.sqlite'), (id) => known.has(id));
const h = (s) => createHash('sha256').update(s).digest(), KEY = env.REVIEWS_ADMIN_KEY?.length >= 24 ? h(`Bearer ${env.REVIEWS_ADMIN_KEY}`) : null;

const server = createServer(async (req, res) => {
  const u = new URL(req.url, 'http://service');
  res.setHeader('Vary', 'Origin');
  if (ORIGIN && req.headers.origin === ORIGIN) { res.setHeader('Access-Control-Allow-Origin', ORIGIN); res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Edit-Key'); }
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  const done = await reviewApi(req, res, u, {
    store, demo: false, bales: () => bales,
    admin: (r) => !!KEY && timingSafeEqual(KEY, h(String(r.headers.authorization || ''))),
    ip: (r) => (env.BEHIND_PROXY === '1' && String(r.headers['x-forwarded-for'] || '').split(',').pop().trim()) || r.socket.remoteAddress,
  });
  if (done) return;
  const page = { '/desk': ['desk.html', 'text/html; charset=utf-8'], '/tools/reviews/desk.js': ['desk.js', 'text/javascript'] }[u.pathname];
  if (page) { res.writeHead(200, { 'Content-Type': page[1], 'X-Frame-Options': 'DENY', 'X-Robots-Tag': 'noindex' }); return res.end(readFileSync(join(here, page[0]))); }
  res.writeHead(404); res.end('Not found');
});
server.listen(Number(env.PORT) || 5265, () => console.log(`Review service on port ${server.address().port}${KEY ? '' : '. The review desk is closed: set REVIEWS_ADMIN_KEY (24 characters or more).'}`));
