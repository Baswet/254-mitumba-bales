// The web addresses of the review system. Used by the campaign manager on this computer and by serve.mjs on a server.
//   public   GET /api/reviews/summary · GET /api/reviews?product= · POST /api/reviews · PUT /api/reviews/:id · GET /api/reviews/:id/mine · POST /api/reviews/:id/report
//   desk     /api/desk/*  only when `admin(req)` says yes
import { Wrong, REPORT_REASONS } from './store.mjs';

const json = (req, max = 2e4) => new Promise((ok, no) => {
  const parts = []; let n = 0;
  req.on('data', (d) => { n += d.length; if (n > max) { no(new Wrong(['That is too long.'], 413)); req.destroy(); } else parts.push(d); });
  req.on('end', () => { try { ok(JSON.parse(Buffer.concat(parts).toString('utf8') || '{}')); } catch { no(new Wrong(['That could not be read.'], 400)); } });
  req.on('error', no);
});

/**
 * @param o {store, admin(req), ip(req), demo: allow demonstration reviews, bales(): [{id, name, category}], onChange(): publish}
 * @returns true when the address belonged to the review system
 */
export async function reviewApi(req, res, u, o) {
  if (!/^\/api\/(reviews|desk)(\/|$)/.test(u.pathname)) return false;
  const send = (code, data) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(JSON.stringify(data)); };
  const { store } = o, demo = o.demo && u.searchParams.has('demo');
  const at = (method, re) => (req.method === method ? re.exec(u.pathname) : null);
  let m;
  try {
    if (req.method !== 'GET' && !/^application\/json/.test(req.headers['content-type'] || '')) throw new Wrong(['Not allowed.'], 415);
    if (at('GET', /^\/api\/reviews\/summary$/)) return send(200, { ratings: demo ? store.demo.summary() : store.summary(), demo }), true;
    if (at('GET', /^\/api\/reviews$/)) { const id = u.searchParams.get('product'); return send(200, { reviews: demo ? store.demo.list(id) : store.list(id), demo }), true; }
    if (at('POST', /^\/api\/reviews$/)) {
      const r = await json(req);
      // Two quiet traps for robots: a field people never see, and a form filled in under three seconds.
      if (r.website || !(Number(r.took) >= 3)) throw new Wrong(['Please check the form and send it again.']);
      return send(201, store.submit(r, o.ip(req))), true;
    }
    if ((m = at('GET', /^\/api\/reviews\/(\d+)\/mine$/))) return send(200, store.mine(m[1], String(req.headers['x-edit-key'] || ''))), true;
    if ((m = at('PUT', /^\/api\/reviews\/(\d+)$/))) return send(200, store.edit(m[1], await json(req))), true;
    if ((m = at('POST', /^\/api\/reviews\/(\d+)\/report$/))) return send(200, store.report(m[1], (await json(req)).reason, o.ip(req))), true;

    if (u.pathname.startsWith('/api/desk')) {
      if (!o.admin(req)) return send(403, { error: 'Not allowed.' }), true;
      if (at('GET', /^\/api\/desk$/)) return send(200, { reviews: store.desk.reviews(), orders: store.desk.orders(), ratings: store.summary(), bales: await o.bales(), reasons: REPORT_REASONS, demo: o.demo ? store.demo.size() : null }), true;
      const body = req.method === 'GET' ? {} : await json(req);
      let out;
      if ((m = at('PUT', /^\/api\/desk\/reviews\/(\d+)$/))) store.desk.decide(m[1], body.state, body.reason);
      else if ((m = at('POST', /^\/api\/desk\/reviews\/(\d+)\/keep$/))) store.desk.closeReports(m[1]);
      else if (at('POST', /^\/api\/desk\/reviews$/)) out = store.submit(body, '', 'whatsapp');
      else if (at('POST', /^\/api\/desk\/orders$/)) out = store.desk.addOrder(body);
      else if ((m = at('PUT', /^\/api\/desk\/orders\/(\d+)$/))) store.desk.setOrder(m[1], body.status);
      else return send(404, { error: 'Not found.' }), true;
      return send(200, { saved: true, ...out, key: undefined, fault: (await o.onChange?.()) || '' }), true;
    }
    send(405, { error: 'Not allowed.' });
  } catch (e) {
    if (e instanceof Wrong) send(e.status, { wrong: e.lines });
    else { console.error(e); if (!res.headersSent) send(500, { error: 'Something went wrong. Please try again.' }); }
  }
  return true;
}
