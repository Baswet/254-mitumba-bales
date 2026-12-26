// node --test tools/reviews/test.mjs      checks every rule of the review system on an empty database in memory
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { openStore, Wrong } from './store.mjs';
import { reviewApi } from './api.mjs';
import { demoRows, LABEL } from './demo.mjs';
import { RATINGS, REVIEWS } from '../../assets/js/data/ratings.js';
import { PRODUCTS } from '../../assets/js/data/catalogue.js';
import { quantityLabel, QUANTITY_STATUS, UNITS } from '../../assets/js/lib/quantity.js';

const BALES = [{ id: 'a', name: 'A', category: 'shoes' }, { id: 'b', name: 'B', category: 'kids' }];
const open = () => openStore(':memory:', (id) => BALES.some((b) => b.id === id));
let n = 0;
const text = (o = {}) => ({ product: 'a', stars: 5, title: 'Title', body: `Good variety of sizes, number ${(n += 1)}.`, name: 'Wanjiku', ...o });
const refuse = (fn, re) => assert.throws(fn, (e) => e instanceof Wrong && re.test(e.message));

test('nothing shows or counts before approval', () => {
  const s = open(), r = s.submit(text(), '1');
  assert.deepEqual(s.summary(), {}); assert.equal(s.list('a').length, 0);
  s.desk.decide(r.id, 'approved');
  assert.deepEqual(s.summary().a.counts, [0, 0, 0, 0, 1]); assert.equal(s.list('a').length, 1);
  s.submit(text({ stars: 2 }), '2');
  s.desk.decide(2, 'approved'); assert.deepEqual(s.summary().a.counts, [0, 1, 0, 0, 1]);
  s.desk.decide(1, 'rejected'); assert.deepEqual(s.summary().a.counts, [0, 1, 0, 0, 0]);
  s.desk.decide(2, 'spam'); assert.deepEqual(s.summary(), {});
});
test('verified only from a completed order with that bale', () => {
  const s = open(), o = s.desk.addOrder({ customer: 'Buyer', phone: '0700', items: [{ product: 'a', bales: 1 }] });
  assert.equal(s.submit(text({ order: 'NOPE99', verified: true, verified_purchase: 1 }), '1').verified, false);
  assert.equal(s.submit(text({ product: 'b', order: o.number }), '2').verified, false, 'other bale');
  const r = s.submit(text({ order: o.number.toLowerCase() }), '3');
  assert.equal(r.verified, false, 'order still open');
  s.desk.setOrder(o.id, 'completed'); s.desk.decide(r.id, 'approved');
  assert.equal(s.list('a')[0].verified, true); assert.equal(s.summary().a.verified, 1);
  refuse(() => s.submit(text({ order: o.number }), '4'), /already has a review/);
  s.desk.setOrder(o.id, 'cancelled'); assert.equal(s.list('a')[0].verified, false, 'badge goes with the order');
});
test('duplicates, spam and limits', () => {
  const s = open(); s.submit(text({ body: 'Exactly the same words.' }), '1');
  refuse(() => s.submit(text(), '1'), /already reviewed/);
  refuse(() => s.submit(text({ body: 'Exactly the same words.' }), '2'), /same words/);
  assert.match((s.submit(text({ body: 'Win at http://casino.example today' }), '3'), s.desk.reviews()[0].reason), /spam/i);
  for (const o of [{ stars: 0 }, { stars: 6 }, { stars: 4.5 }, { body: 'short' }, { name: 'x' }, { product: 'zzz' }, { body: 'Call me on 0712 345 678 for bales' }, { title: 'x'.repeat(81) }]) refuse(() => s.submit(text(o), '9'), /./);
});
test('rate limit', () => { const s = openStore(':memory:', () => true); for (let i = 0; i < 5; i++) s.submit(text({ product: `p${i}` }), '7'); refuse(() => s.submit(text({ product: 'p9' }), '7'), /hour/); });
test('editing needs the key and goes back to approval', () => {
  const s = open(), r = s.submit(text(), '1'); s.desk.decide(r.id, 'approved');
  refuse(() => s.edit(r.id, { ...text(), key: 'wrong' }), /not found/); refuse(() => s.mine(r.id, ''), /not found/);
  s.edit(r.id, { ...text({ stars: 1 }), key: r.key });
  assert.deepEqual(s.summary(), {}); s.desk.decide(r.id, 'approved'); assert.deepEqual(s.summary().a.counts, [1, 0, 0, 0, 0]); assert.equal(s.list('a')[0].edited, true);
});
test('reports', () => {
  const s = open(), r = s.submit(text(), '1'); refuse(() => s.report(r.id, 'Offensive', '2'), /not found/); s.desk.decide(r.id, 'approved');
  s.report(r.id, 'Offensive', '2'); s.report(r.id, 'Offensive', '2'); assert.equal(s.desk.reviews()[0].reports.length, 1);
  refuse(() => s.report(r.id, 'whatever', '2'), /Choose/); s.desk.closeReports(r.id); assert.equal(s.desk.reviews()[0].reports.length, 0); assert.equal(s.list('a').length, 1);
});
test('published data is private-safe and never holds demonstrations', () => {
  const s = open(); s.demo.fill(demoRows(BALES)); assert.ok(s.demo.size() > 5); assert.ok(s.demo.list('a').every((r) => r.demo && !r.verified)); assert.match(LABEL, /NOT A REAL/);
  assert.deepEqual(s.desk.published(), { ratings: {}, reviews: {} });
  const o = s.desk.addOrder({ customer: 'Secret Buyer', phone: '0799999999', status: 'completed', items: [{ product: 'a', bales: 2 }] });
  s.desk.decide(s.submit(text({ order: o.number }), '5.5.5.5').id, 'approved');
  const out = JSON.stringify(s.desk.published()); for (const x of ['Secret', '0799', o.number, '5.5.5.5', 'Sample', 'key']) assert.ok(!out.includes(x), x);
});
test('web addresses', async () => {
  const s = open(); s.demo.fill(demoRows(BALES));
  let demo = false;
  const srv = createServer((q, r) => reviewApi(q, r, new URL(q.url, 'http://x'), { store: s, demo, bales: () => BALES, admin: (x) => x.headers['x-key'] === 'k', ip: () => '1' }));
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const at = `http://127.0.0.1:${srv.address().port}/api`, go = (p, method = 'GET', body, h = {}) => fetch(at + p, { method, headers: { 'Content-Type': 'application/json', ...h }, body: body && JSON.stringify(body) }).then(async (r) => [r.status, await r.json()]);
  assert.equal((await go('/reviews', 'POST', text({ took: 1 })))[0], 422, 'too fast'); assert.equal((await go('/reviews', 'POST', text({ took: 9, website: 'x' })))[0], 422, 'robot field');
  assert.equal((await go('/reviews', 'POST', text({ took: 9 })))[0], 201);
  assert.equal((await go('/reviews', 'POST', text({ took: 9 }), { 'Content-Type': 'text/plain' }))[0], 415);
  assert.equal((await go('/desk'))[0], 403); assert.equal((await go('/desk/reviews/1', 'PUT', { state: 'approved' }))[0], 403);
  assert.equal((await go('/desk/reviews/1', 'PUT', { state: 'approved' }, { 'x-key': 'k' }))[0], 200);
  assert.equal((await go('/reviews?product=a'))[1].reviews.length, 1); assert.equal((await go('/reviews?product=a&demo=1'))[1].reviews.length, 1, 'demo is off on a server');
  demo = true; assert.ok((await go('/reviews?product=a&demo=1'))[1].reviews.every((r) => r.demo));
  srv.close();
});

test('every bale says how many items are inside', () => {
  for (const p of PRODUCTS) {
    const q = p.quantity; assert.ok(QUANTITY_STATUS.includes(q.status) && UNITS[q.unit], p.id);
    assert.match(quantityLabel(p), /\d/, p.id); assert.equal(q.unit === 'pairs', p.category === 'shoes' || p.id === 'premium-socks-bale', p.id);
    if (q.status !== 'confirmed') assert.match(quantityLabel(p, true), /approximately|typically|varies/i);
  }
});
test('every bale has our own rating, 3.0 to 4.8, and it is not a customer average', () => {
  for (const p of PRODUCTS) assert.ok(p.rating >= 3 && p.rating <= 4.8, p.id);
  assert.ok(new Set(PRODUCTS.map((p) => p.rating)).size >= 10);
  assert.equal(Object.keys(RATINGS).length, Object.values(REVIEWS).filter((r) => r.length).length);
});
