// The review database and every rule about reviews. SQLite through Node's own node:sqlite: nothing to install.
// One private file (private/reviews.sqlite, never published and never in Git) holds the orders and the reviews.
//   - Averages and counts come from approved reviews only (the "summary" view), so they change by themselves.
//   - "Verified purchase" is decided here, from a completed order that contains the bale. Nobody can ask for it.
//   - Demonstration reviews sit in their own table. No public query and no published file ever reads it.
import { DatabaseSync } from 'node:sqlite';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export const STATES = ['pending', 'approved', 'rejected', 'spam'];
export const REPORT_REASONS = ['False or misleading', 'Offensive', 'Spam or advertising', 'Not about this bale', 'Private information'];
const EDIT_DAYS = 30;
const hash = (s) => createHash('sha256').update(String(s)).digest('hex');
const now = () => new Date().toISOString();
const same = (a, b) => a && b && a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const words = (s) => String(s ?? '').replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
// Order numbers leave out letters and digits that are easy to mix up.
const orderNumber = () => { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; return `254-${[...randomBytes(6)].map((b) => a[b % a.length]).join('')}`; };
const cleanNumber = (s) => String(s || '').toUpperCase().replace(/\s/g, '');

/** A problem the visitor can put right. Its lines are plain sentences. */
export class Wrong extends Error { constructor(lines, status = 422) { super(lines.join(' ')); this.lines = lines; this.status = status; } }

/** @param file path of the database  @param isBale (id) → true when the bale is in the catalogue */
export function openStore(file, isBale) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY, number TEXT NOT NULL UNIQUE, customer TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','completed','cancelled')), created_at TEXT NOT NULL, completed_at TEXT);
    CREATE TABLE IF NOT EXISTS order_items (order_id INTEGER NOT NULL REFERENCES orders(id), product_id TEXT NOT NULL, bales INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (order_id, product_id));
    CREATE TABLE IF NOT EXISTS reviews (id INTEGER PRIMARY KEY, product_id TEXT NOT NULL, stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
      title TEXT NOT NULL DEFAULT '', body TEXT NOT NULL DEFAULT '', name TEXT NOT NULL, order_id INTEGER REFERENCES orders(id), claimed_order TEXT NOT NULL DEFAULT '',
      verified INTEGER NOT NULL DEFAULT 0, state TEXT NOT NULL DEFAULT 'pending' CHECK (state IN ('pending','approved','rejected','spam')), reason TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT 'website' CHECK (source IN ('website','whatsapp')), sender TEXT NOT NULL DEFAULT '', edit_key TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL, edited_at TEXT, decided_at TEXT);
    CREATE UNIQUE INDEX IF NOT EXISTS one_review_per_order ON reviews (order_id, product_id) WHERE order_id IS NOT NULL AND state IN ('pending','approved');
    CREATE INDEX IF NOT EXISTS by_bale ON reviews (product_id, state);
    CREATE TABLE IF NOT EXISTS review_changes (id INTEGER PRIMARY KEY, review_id INTEGER NOT NULL REFERENCES reviews(id), what TEXT NOT NULL, before TEXT NOT NULL, at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS reports (id INTEGER PRIMARY KEY, review_id INTEGER NOT NULL REFERENCES reviews(id), reason TEXT NOT NULL, sender TEXT NOT NULL, at TEXT NOT NULL, closed_at TEXT, UNIQUE (review_id, sender));
    CREATE TABLE IF NOT EXISTS demo_reviews (id INTEGER PRIMARY KEY, product_id TEXT NOT NULL, stars INTEGER NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL, name TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE VIEW IF NOT EXISTS summary AS SELECT product_id, SUM(stars=1) s1, SUM(stars=2) s2, SUM(stars=3) s3, SUM(stars=4) s4, SUM(stars=5) s5, SUM(verified) verified, SUM(body<>'') written, COUNT(*) n, AVG(stars) avg
      FROM reviews WHERE state='approved' GROUP BY product_id;`);
  // The unique salt keeps the stored sender mark from being turned back into an address.
  db.exec('CREATE TABLE IF NOT EXISTS settings (name TEXT PRIMARY KEY, value TEXT NOT NULL)');
  db.prepare('INSERT OR IGNORE INTO settings VALUES (?, ?)').run('salt', randomBytes(24).toString('hex'));
  const salt = db.prepare("SELECT value FROM settings WHERE name='salt'").get().value;
  const mark = (ip) => (ip ? hash(salt + ip).slice(0, 32) : '');
  const one = (sql, ...a) => db.prepare(sql).get(...a), all = (sql, ...a) => db.prepare(sql).all(...a), run = (sql, ...a) => db.prepare(sql).run(...a);
  const together = (fn) => { db.exec('BEGIN IMMEDIATE'); try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } };

  function read(r) {
    const v = { stars: Number(r.stars), title: words(r.title), body: words(r.body), name: words(r.name) }, wrong = [];
    if (!Number.isInteger(v.stars) || v.stars < 1 || v.stars > 5) wrong.push('Choose from one to five stars.');
    if (v.title.length > 80) wrong.push('Keep the title under 80 characters.');
    if (v.body.length < 10) wrong.push('Tell other traders a little more, at least 10 characters.');
    if (v.body.length > 1500) wrong.push('Keep the review under 1,500 characters.');
    if (v.name.length < 2 || v.name.length > 40) wrong.push('Add the name to show, from 2 to 40 characters.');
    if (/\+?\d[\d\s-]{8,}\d/.test(`${v.name} ${v.title} ${v.body}`)) wrong.push('Leave phone numbers out. Reviews are public.');
    if (wrong.length) throw new Wrong(wrong);
    return v;
  }
  // Links and shouting are kept for the moderator but marked, so nothing suspicious reaches the page by itself.
  const looksSpam = (v) => /https?:|www\.|\.(com|net|ru|xyz|top)\b|telegram|crypto|casino|forex/i.test(`${v.title} ${v.body} ${v.name}`) || /(.)\1{9,}/.test(v.body);

  /** The completed order that proves this purchase, or null. The only place where a purchase is verified. */
  const proof = (number, product) => (number ? one("SELECT o.id FROM orders o JOIN order_items i ON i.order_id=o.id WHERE o.number=? AND o.status='completed' AND i.product_id=?", cleanNumber(number), product) || null : null);
  /** Checks every open claim again: after an order is completed, changed or cancelled. */
  function recheck() {
    for (const r of all("SELECT * FROM reviews WHERE state IN ('pending','approved')")) {
      const o = proof(r.claimed_order, r.product_id), taken = o && one("SELECT 1 FROM reviews WHERE order_id=? AND product_id=? AND id<>? AND state IN ('pending','approved')", o.id, r.product_id, r.id);
      const id = o && !taken ? o.id : null;
      if (id !== r.order_id) run('UPDATE reviews SET order_id=?, verified=? WHERE id=?', id, id ? 1 : 0, r.id);
    }
  }
  const shown = (r) => ({ id: r.id, stars: r.stars, title: r.title, body: r.body, name: r.name, date: r.created_at.slice(0, 10), verified: !!r.verified, edited: !!r.edited_at });

  const pub = {
    /** product id → numbers from approved reviews */
    summary: () => Object.fromEntries(all('SELECT * FROM summary').map((s) => [s.product_id, { counts: [s.s1, s.s2, s.s3, s.s4, s.s5], verified: s.verified, written: s.written }])),
    list: (product) => all("SELECT * FROM reviews WHERE product_id=? AND state='approved' ORDER BY created_at DESC, id DESC LIMIT 500", String(product)).map(shown),

    submit(r, ip = '', source = 'website') {
      const product = String(r.product || ''), v = read(r), sender = mark(ip), claimed = cleanNumber(r.order);
      if (!isBale(product)) throw new Wrong(['That bale is not in the catalogue.']);
      if (claimed && !/^[A-Z0-9-]{4,20}$/.test(claimed)) throw new Wrong(['Check the order number, or leave it empty.']);
      const hour = new Date(Date.now() - 36e5).toISOString(), month = new Date(Date.now() - EDIT_DAYS * 864e5).toISOString();
      return together(() => {
        if (sender && one('SELECT COUNT(*) n FROM reviews WHERE sender=? AND created_at>?', sender, hour).n >= 5) throw new Wrong(['That is a lot of reviews at once. Please try again in an hour.'], 429);
        const o = proof(claimed, product);
        if (o && one("SELECT 1 FROM reviews WHERE order_id=? AND product_id=? AND state IN ('pending','approved')", o.id, product)) throw new Wrong(['This bale on this order already has a review.'], 409);
        if (!o && sender && one("SELECT 1 FROM reviews WHERE sender=? AND product_id=? AND state IN ('pending','approved') AND created_at>?", sender, product, month)) throw new Wrong(['You have already reviewed this bale. You can edit that review instead.'], 409);
        if (one("SELECT 1 FROM reviews WHERE body=? AND state<>'rejected' AND created_at>?", v.body, month)) throw new Wrong(['The same words were already sent. Please write your own review.'], 409);
        const key = randomBytes(18).toString('base64url');
        const id = Number(run(`INSERT INTO reviews (product_id,stars,title,body,name,order_id,claimed_order,verified,state,reason,source,sender,edit_key,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
          product, v.stars, v.title, v.body, v.name, o?.id ?? null, claimed, o ? 1 : 0, 'pending', looksSpam(v) ? 'Looks like spam' : '', source, sender, hash(key), now()).lastInsertRowid);
        return { id, key, state: 'pending', verified: !!o };
      });
    },
    /** The writer's own review, for the editing form. */
    mine(id, key) {
      const r = one('SELECT * FROM reviews WHERE id=?', Number(id));
      if (!r || !same(r.edit_key, hash(key))) throw new Wrong(['That review was not found.'], 404);
      return { ...shown(r), state: r.state, editable: r.state !== 'spam' && Date.now() - Date.parse(r.created_at) < EDIT_DAYS * 864e5 };
    },
    /** Allowed for 30 days. An edited review waits for approval again and leaves the average until then. */
    edit(id, r) {
      const old = pub.mine(id, r.key || ''), v = read(r);
      if (!old.editable) throw new Wrong([`A review can be edited for ${EDIT_DAYS} days.`], 403);
      return together(() => {
        run('INSERT INTO review_changes (review_id, what, before, at) VALUES (?,?,?,?)', Number(id), 'edited by the customer', JSON.stringify(old), now());
        run("UPDATE reviews SET stars=?, title=?, body=?, name=?, state='pending', reason=?, edited_at=?, decided_at=NULL WHERE id=?", v.stars, v.title, v.body, v.name, looksSpam(v) ? 'Looks like spam' : '', now(), Number(id));
        return { id: Number(id), state: 'pending' };
      });
    },
    report(id, reason, ip) {
      if (!REPORT_REASONS.includes(reason)) throw new Wrong(['Choose what is wrong with the review.']);
      if (!one("SELECT 1 FROM reviews WHERE id=? AND state='approved'", Number(id))) throw new Wrong(['That review was not found.'], 404);
      const s = mark(ip || 'unknown');
      if (one('SELECT COUNT(*) n FROM reports WHERE sender=? AND at>?', s, new Date(Date.now() - 36e5).toISOString()).n >= 10) throw new Wrong(['Please try again in an hour.'], 429);
      run('INSERT OR IGNORE INTO reports (review_id, reason, sender, at) VALUES (?,?,?,?)', Number(id), reason, s, now());
      return { received: true };
    },
  };

  const desk = {
    reviews: () => all(`SELECT r.id, r.product_id product, r.stars, r.title, r.body, r.name, r.verified, r.claimed_order claimed, r.state, r.reason, r.source, r.created_at, r.edited_at, r.decided_at, o.number order_number, o.customer
      FROM reviews r LEFT JOIN orders o ON o.id=r.order_id ORDER BY r.created_at DESC, r.id DESC LIMIT 1000`).map((r) => ({ ...r, reports: all('SELECT id, reason, at FROM reports WHERE review_id=? AND closed_at IS NULL', r.id) })),
    orders: () => all('SELECT * FROM orders ORDER BY id DESC LIMIT 1000').map((o) => ({ ...o, items: all('SELECT product_id product, bales FROM order_items WHERE order_id=?', o.id) })),
    decide(id, state, reason = '') {
      if (!STATES.includes(state)) throw new Wrong(['Choose what to do with the review.']);
      return together(() => {
        const r = one('SELECT * FROM reviews WHERE id=?', Number(id));
        if (!r) throw new Wrong(['That review was not found.'], 404);
        run('INSERT INTO review_changes (review_id, what, before, at) VALUES (?,?,?,?)', r.id, `set to ${state}`, JSON.stringify({ state: r.state, reason: r.reason }), now());
        run('UPDATE reviews SET state=?, reason=?, decided_at=? WHERE id=?', state, words(reason).slice(0, 200), now(), r.id);
        if (state !== 'approved') run('UPDATE reports SET closed_at=? WHERE review_id=? AND closed_at IS NULL', now(), r.id);
        if (state === 'rejected' || state === 'spam') run('UPDATE reviews SET order_id=NULL, verified=0 WHERE id=?', r.id);
        recheck();
      });
    },
    closeReports: (id) => run('UPDATE reports SET closed_at=? WHERE review_id=? AND closed_at IS NULL', now(), Number(id)),
    addOrder(o) {
      const customer = words(o.customer), phone = String(o.phone || '').replace(/[^\d+]/g, '').slice(0, 16), items = (Array.isArray(o.items) ? o.items : []).filter((i) => i && i.product), wrong = [];
      if (customer.length < 2 || customer.length > 80) wrong.push('Add the customer’s name.');
      if (!items.length || items.some((i) => !isBale(i.product) || !(Number.isInteger(i.bales) && i.bales > 0 && i.bales <= 200))) wrong.push('Choose at least one bale and how many.');
      if (new Set(items.map((i) => i.product)).size !== items.length) wrong.push('Each bale can be on the order once. Change its number instead.');
      if (wrong.length) throw new Wrong(wrong);
      return together(() => {
        let number; do number = orderNumber(); while (one('SELECT 1 FROM orders WHERE number=?', number));
        const done = o.status === 'completed';
        const id = Number(run('INSERT INTO orders (number, customer, phone, status, created_at, completed_at) VALUES (?,?,?,?,?,?)', number, customer, phone, done ? 'completed' : 'open', now(), done ? now() : null).lastInsertRowid);
        for (const i of items) run('INSERT INTO order_items VALUES (?,?,?)', id, i.product, i.bales);
        return { id, number };
      });
    },
    setOrder(id, status) {
      if (!['open', 'completed', 'cancelled'].includes(status)) throw new Wrong(['Choose the state of the order.']);
      together(() => {
        if (!run('UPDATE orders SET status=?, completed_at=? WHERE id=?', status, status === 'completed' ? now() : null, Number(id)).changes) throw new Wrong(['That order was not found.'], 404);
        recheck();
      });
    },
    /** What the website publishes: approved reviews only, without customer, phone, order number or sender. */
    published: () => ({ ratings: pub.summary(), reviews: Object.fromEntries(Object.keys(pub.summary()).map((id) => [id, pub.list(id)])) }),
  };

  const demo = {
    fill(rows) { together(() => { db.exec('DELETE FROM demo_reviews'); for (const r of rows) run('INSERT INTO demo_reviews (product_id,stars,title,body,name,created_at) VALUES (?,?,?,?,?,?)', r.product, r.stars, r.title, r.body, r.name, r.date); }); },
    size: () => one('SELECT COUNT(*) n FROM demo_reviews').n,
    summary: () => Object.fromEntries(all('SELECT product_id, SUM(stars=1) a, SUM(stars=2) b, SUM(stars=3) c, SUM(stars=4) d, SUM(stars=5) e, COUNT(*) n FROM demo_reviews GROUP BY product_id').map((s) => [s.product_id, { counts: [s.a, s.b, s.c, s.d, s.e], verified: 0, written: s.n }])),
    list: (product) => all('SELECT * FROM demo_reviews WHERE product_id=? ORDER BY created_at DESC, id DESC', String(product)).map((r) => ({ ...shown({ ...r, verified: 0 }), demo: true })),
  };
  return { ...pub, desk, demo, close: () => db.close() };
}
