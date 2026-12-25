// The review desk: read, approve, reject, mark as spam, handle reports, record completed orders, see every bale's rating.
// Runs in the campaign manager on this computer, or on the review service with its admin key.
const $ = (s, r = document) => r.querySelector(s), esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const day = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const local = ['127.0.0.1', 'localhost'].includes(location.hostname) && location.port === '5264';
if (!local) $('[data-local]').remove();
let D, tab = 'pending', find = '';
const say = (t, bad) => { const s = $('#say'); s.textContent = t; s.classList.toggle('bad', !!bad); clearTimeout(say.t); say.t = setTimeout(() => (s.textContent = ''), bad ? 9000 : 4000); };
async function call(path = '', method = 'GET', data) {
  const headers = local ? { 'x-254': 'campaigns' } : { Authorization: `Bearer ${sessionStorage.key254 || ''}` };
  if (data) headers['Content-Type'] = 'application/json';
  const r = await fetch(`/api/desk${path}`, { method, headers, body: data && JSON.stringify(data) }), j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error((j.wrong || [j.error || 'It did not work. Please try again.']).join(' ')), { status: r.status });
  return j;
}
const act = async (path, method, data, done) => { try { say('Saving…'); const r = await call(path, method, data || {}); await load(); say(r.fault ? `Saved, but the pages were not rebuilt: ${r.fault}` : done, !!r.fault); return r; } catch (e) { say(e.message, true); } };
const bale = (id) => D.bales.find((b) => b.id === id)?.name || id;
const options = () => `<option value="">Choose a bale</option>${D.bales.map((b) => `<option value="${esc(b.id)}">${esc(b.name)}</option>`).join('')}`;
const NAMES = { pending: 'Waiting', approved: 'Published', reported: 'Reported', rejected: 'Rejected', spam: 'Spam', orders: 'Orders', ratings: 'Bale ratings' };
const set = (k) => (k === 'reported' ? D.reviews.filter((r) => r.state === 'approved' && r.reports.length) : D.reviews.filter((r) => r.state === k));

const review = (r) => `<div class="row" data-id="${r.id}">
  <h3>${esc(bale(r.product))}</h3><p><span class="stars" aria-label="${r.stars} out of 5">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</span> <b>${esc(r.title)}</b></p><p>${esc(r.body)}</p>
  <p class="muted">${esc(r.name)}, ${day(r.created_at)}${r.edited_at ? `, edited ${day(r.edited_at)}` : ''}, from ${r.source === 'whatsapp' ? 'WhatsApp' : 'the website'}</p>
  <p>${r.verified ? `<span class="ok">Verified purchase</span> <span class="muted">completed order ${esc(r.order_number)}, ${esc(r.customer)}</span>` : r.claimed ? `<span class="warn">Order number ${esc(r.claimed)} does not match a completed order with this bale.</span>` : '<span class="muted">No order number given, so no verified badge.</span>'}</p>
  ${r.reason ? `<p><span class="pill">${esc(r.reason)}</span></p>` : ''}${r.reports.map((x) => `<p class="warn">Reported ${day(x.at)}: ${esc(x.reason)}</p>`).join('')}
  <div class="acts">${r.state !== 'approved' ? '<button class="b b--go" data-do="approved">Approve and publish</button>' : ''}${r.reports.length ? '<button class="b" data-do="keep">Keep it, close the report</button>' : ''}${r.state !== 'rejected' ? `<button class="b" data-do="rejected">${r.state === 'approved' ? 'Take it off the website' : 'Reject'}</button>` : ''}${r.state !== 'spam' ? '<button class="b" data-do="spam">Spam</button>' : ''}</div></div>`;

const VIEW = {
  orders: () => `<section class="box"><h2>Record an order</h2><p class="muted">Give the customer the order number. A review with that number is marked “Verified purchase” once the order is completed.</p>
    <form data-form="order"><label>Customer<input name="customer" required maxlength="80"></label><label>Phone (private)<input name="phone" inputmode="tel" maxlength="20"></label><label>Bale<select name="p1" required>${options()}</select></label><label>How many<input name="n1" type="number" min="1" max="200" value="1"></label><label>Second bale (optional)<select name="p2">${options()}</select></label><label>How many<input name="n2" type="number" min="1" max="200" value="1"></label><label>State<select name="status"><option value="completed">Paid and handed over</option><option value="open">Still open</option></select></label><button class="b b--main">Save the order</button></form></section>
    <section class="box"><h2>Orders</h2>${D.orders.map((o) => `<div class="row" data-order="${o.id}"><h3>${esc(o.number)}, ${esc(o.customer)}</h3><p>${o.items.map((i) => `${i.bales} × ${esc(bale(i.product))}`).join('<br>')}</p><p class="muted">${day(o.created_at)}${o.phone ? `, ${esc(o.phone)}` : ''}. <b>${{ open: 'Open', completed: `Completed ${day(o.completed_at)}`, cancelled: 'Cancelled' }[o.status]}</b></p>
    <div class="acts">${o.status !== 'completed' ? '<button class="b b--go" data-order-to="completed">Mark as completed</button>' : ''}${o.status !== 'cancelled' ? '<button class="b" data-order-to="cancelled">Cancel the order</button>' : ''}${o.status === 'completed' ? '<button class="b" data-copy>Copy the review invitation</button>' : ''}</div></div>`).join('') || '<p class="muted">No orders recorded yet.</p>'}</section>`,
  ratings: () => { const n = D.bales.filter((b) => D.ratings[b.id]).length; return `<section class="box"><h2>Bale ratings</h2><p class="muted">${n} of ${D.bales.length} bales have published reviews. Averages count published reviews only.</p><label>Show<select data-only><option value="">Every bale</option><option value="none" ${find === 'none' ? 'selected' : ''}>Bales without reviews</option></select></label><div class="scroll"><table><tr><th>Bale</th><th>Average</th><th>Ratings</th><th>Verified</th></tr>${D.bales.filter((b) => find !== 'none' || !D.ratings[b.id]).map((b) => { const r = D.ratings[b.id], t = r ? r.counts.reduce((a, c) => a + c, 0) : 0; return `<tr><td>${esc(b.name)}</td><td>${t ? (r.counts.reduce((a, c, i) => a + c * (i + 1), 0) / t).toFixed(1) : 'No ratings yet'}</td><td>${t}</td><td>${r?.verified || 0}</td></tr>`; }).join('')}</table></div></section>`; },
  list: () => `${tab === 'pending' ? `<details class="box"><summary>Add a review a customer sent on WhatsApp</summary><p class="muted">Paste the message exactly as it came. Check the fields, then save. Never write a review for a customer.</p><form data-form="review"><label class="w">WhatsApp message<textarea data-paste rows="5"></textarea></label><label>Bale<select name="product" required>${options()}</select></label><label>Stars<select name="stars" required><option value="">Choose</option>${[5, 4, 3, 2, 1].map((n) => `<option>${n}</option>`).join('')}</select></label><label>Name to show<input name="name" required maxlength="40"></label><label>Order number<input name="order" maxlength="20"></label><label class="w">Title<input name="title" maxlength="80"></label><label class="w">Review<textarea name="body" required rows="3" maxlength="1500"></textarea></label><button class="b b--main">Save to the waiting list</button></form></details>` : ''}
    <section class="box"><h2>${NAMES[tab]}</h2>${set(tab).map(review).join('') || '<p class="muted">Nothing here.</p>'}</section>`,
};
function draw() {
  $('#tabs').innerHTML = Object.entries(NAMES).map(([k, l]) => `<button aria-pressed="${k === tab}" data-tab="${k}">${l}${D && !['orders', 'ratings'].includes(k) ? ` (${set(k).length})` : ''}</button>`).join('');
  $('#view').innerHTML = (VIEW[tab] || VIEW.list)();
}
async function load() {
  try { D = await call(); draw(); } catch (e) {
    if (e.status !== 403 || local) return say(e.message, true);
    $('#view').innerHTML = '<section class="box"><h2>Admin key</h2><form data-form="key"><label>Key<input name="key" type="password" autocomplete="off" required></label><button class="b b--main">Open the desk</button></form></section>';
  }
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.tab) { tab = b.dataset.tab; find = ''; return draw(); }
  const id = b.closest('[data-id]')?.dataset.id, order = b.closest('[data-order]')?.dataset.order;
  if (b.dataset.do === 'keep') return act(`/reviews/${id}/keep`, 'POST', {}, 'The report is closed. The review stays.');
  if (b.dataset.do) return act(`/reviews/${id}`, 'PUT', { state: b.dataset.do }, b.dataset.do === 'approved' ? 'Approved. The rating is updated.' : 'Done. It is not on the website.');
  if (b.dataset.orderTo) return act(`/orders/${order}`, 'PUT', { status: b.dataset.orderTo }, 'The order is updated and its reviews are checked again.');
  if ('copy' in b.dataset) {
    const o = D.orders.find((x) => String(x.id) === order), base = 'https://baswet.github.io/254-mitumba-bales/';
    const text = `Thank you for buying from 254 Mitumba Bales. How was your bale? Your order number is ${o.number}.\n${o.items.map((i) => `${bale(i.product)}: ${base}product.html?id=${i.product}&order=${o.number}#feedback`).join('\n')}`;
    try { await navigator.clipboard.writeText(text); say('Copied. Paste it in WhatsApp for the customer.'); } catch { prompt('Copy this message:', text); }
  }
});
document.addEventListener('change', (e) => { if ('only' in e.target.dataset) { find = e.target.value; draw(); } });
document.addEventListener('input', (e) => {
  if (!('paste' in e.target.dataset)) return;
  const t = e.target.value, f = e.target.form, get = (re) => (re.exec(t)?.[1] || '').trim();
  f.product.value = decodeURIComponent(get(/[?&]id=([\w%-]+)/)); f.stars.value = get(/^Stars: ([1-5])/m); f.title.value = get(/^Title: (.+)$/m);
  f.body.value = get(/^Review: ([\s\S]*?)\nName to show:/m); f.elements.namedItem('name').value = get(/^Name to show: (.+)$/m); f.order.value = get(/^Order number: (.+)$/m);
});
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target, v = Object.fromEntries(new FormData(f));
  if (f.dataset.form === 'key') { sessionStorage.key254 = v.key; return load(); }
  if (f.dataset.form === 'review') return act('/reviews', 'POST', { ...v, stars: Number(v.stars) }, 'Saved. Read it below, then approve or reject it.');
  const r = await act('/orders', 'POST', { customer: v.customer, phone: v.phone, status: v.status, items: [[v.p1, v.n1], [v.p2, v.n2]].filter(([p]) => p).map(([product, n]) => ({ product, bales: Number(n) })) }, 'Order saved.');
  if (r) say(`Order saved. Its number is ${r.number}.`);
});
load();
