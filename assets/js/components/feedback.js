// Customer feedback on one bale: average, how the stars are spread, the reviews, and the form to write one.
// Used on the bale page (the first few reviews) and on reviews.html (all of them, with sorting and filters).
import { ratingOf, reviewsOf, summarise, sendReview, editReview, myReview, reportReview, online, demo } from '../lib/ratings.js';
import { TOPICS } from '../data/review-topics.js';
import { stars, count } from './rating.js';
import { I } from './icons.js';
import { announce, esc, formatDate, qs, qsa, toast } from '../lib/util.js';
import { reviewLink, reportLink } from '../lib/whatsapp.js';

const DEMO = 'DEMONSTRATION REVIEW — NOT A REAL CUSTOMER REVIEW';
const REASONS = ['False or misleading', 'Offensive', 'Spam or advertising', 'Not about this bale', 'Private information'];
const SORTS = { recent: ['Most recent', () => 0], high: ['Highest rating', (a, b) => b.stars - a.stars], low: ['Lowest rating', (a, b) => a.stars - b.stars] };
const FIRST = 3, STEP = 10;
const allUrl = (p) => `reviews.html?id=${encodeURIComponent(p.id)}${demo ? '&demo=1' : ''}`;

// The key to a visitor's own review stays in their browser, so only they can edit it.
const KEYS = '254-my-reviews';
const mine = () => { try { return JSON.parse(localStorage.getItem(KEYS)) || {}; } catch { return {}; } };
const keep = (id, v) => { try { localStorage.setItem(KEYS, JSON.stringify({ ...mine(), [id]: v })); } catch { /* private window */ } };

const item = (r) => `<article class="fb-item">
  ${r.demo ? `<p class="fb-tagdemo">${DEMO}</p>` : ''}
  <p>${stars(r.stars)}<span class="sr-only">${r.stars} out of 5</span></p>
  ${r.title ? `<h4>${esc(r.title)}</h4>` : ''}
  <p>${esc(r.body)}</p>
  <footer><span>${formatDate(r.date)} by ${esc(r.name)}${r.edited ? ' (edited)' : ''}</span>${r.demo ? '' : `<button type="button" data-report="${r.id}">Report</button>`}${r.verified ? `<span class="fb-ok">${I.check}Verified purchase</span>` : ''}</footer>
</article>`;

/** @param o {full: every review with sorting and filters, heading: 'h1' | 'h2'} */
export async function mountFeedback(root, p, o = {}) {
  const H = o.heading || 'h2';
  let list = [], star = 0, sort = 'recent', shown = o.full ? STEP : FIRST, waiting = null, loaded = false;

  function numbers() {
    // Counted from the reviews on this page when they are here, so the bars and the list can never disagree.
    const c = [0, 0, 0, 0, 0];
    list.forEach((r) => (c[r.stars - 1] += 1));
    return loaded ? summarise(c, list.filter((r) => r.verified).length, list.length) : ratingOf(p.id);
  }
  function draw() {
    const s = numbers();
    const picked = list.filter((r) => !star || r.stars === star).sort(SORTS[sort][1]); // the list arrives newest first
    const all = s.n > 0 && s.verified === s.n;
    const line = !s.n ? '' : all ? count(s.n, 'verified rating') : `${count(s.n, 'rating')}${s.verified ? `, ${s.verified} from verified purchases` : ''}`;
    root.innerHTML = `<div class="fb-box__head"><${H} id="fb-title">Customer feedback</${H}>${!o.full && s.n ? `<a class="shelf__all" href="${allUrl(p)}">See all ${I.arrow}</a>` : ''}<button type="button" class="btn btn--dark" data-write>${waiting ? 'Edit your review' : 'Write a review'}</button></div>
    ${demo && s.n ? '<p class="fb-demo">Demonstration data on this computer only. None of these are real customers or real ratings.</p>' : ''}
    ${waiting && waiting.state !== 'approved' ? `<p class="fb-demo">${waiting.state === 'pending' ? 'Your review is waiting for approval. It will show here once our team has read it.' : 'Your review was not published. You can edit it and send it again.'}</p>` : ''}
    <div class="fb-box__in">
      <div class="fb-sum">
        <h3>${all ? 'Verified ratings' : 'Ratings'} (${s.n})</h3>
        <div class="fb-score">${s.n ? `<strong>${s.avg.toFixed(1)}<i>/5</i></strong>${stars(s.avg)}<span>${line}</span>` : `${stars(0)}<span>No ratings yet</span>`}</div>
        ${s.n ? `<div class="fb-bars" role="group" aria-label="Show reviews by stars">${[5, 4, 3, 2, 1].map((n) => { const c = s.counts[n - 1]; return `<button type="button" data-star="${n}" aria-pressed="${star === n}" ${c && list.length ? '' : 'disabled'} aria-label="${n} stars: ${count(c, 'rating')}"><b>${n}${I.star}</b><span>(${c})</span><i style="--w:${s.n ? (c / s.n) * 100 : 0}%"></i></button>`; }).join('')}</div>` : ''}
      </div>
      <div>
        <div class="fb-tools"><h3>Product reviews (${s.n ? s.written || list.length : 0})</h3>
          ${star ? `<button type="button" class="chip" data-star="${star}" aria-label="Show every review again">${n5(star)} ${I.close}</button>` : ''}
          ${list.length > 1 && (o.full || list.length > FIRST) ? `<label>Sort by <select data-sort>${Object.entries(SORTS).map(([k, [l]]) => `<option value="${k}" ${k === sort ? 'selected' : ''}>${l}</option>`).join('')}</select></label>` : ''}</div>
        ${s.n ? `<div class="fb-list">${picked.slice(0, shown).map(item).join('')}</div>` : `<div class="fb-none"><p>Nobody has reviewed this bale yet. Bought one? Tell other traders about the ${(TOPICS[p.category] || ['quality', 'variety']).slice(0, 3).join(', ').toLowerCase()} you found.</p></div>`}
        ${picked.length > shown ? `<p class="fb-more"><button type="button" class="btn" data-more-reviews>Show more reviews</button></p>` : ''}
      </div>
    </div>`;
  }
  const n5 = (n) => count(n, 'star');

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.star) {
      const n = Number(b.dataset.star);
      star = star === n ? 0 : n;
      shown = o.full ? STEP : FIRST;
      draw();
      announce(star ? `Showing ${n5(star)} reviews.` : 'Showing every review.');
      qs(`[data-star="${n}"]`, root)?.focus({ preventScroll: true });
    } else if ('moreReviews' in b.dataset) {
      const from = shown;
      shown += STEP;
      draw();
      const next = qsa('.fb-item', root)[from];
      if (next) { next.tabIndex = -1; next.focus({ preventScroll: true }); }
    } else if ('write' in b.dataset) write();
    else if (b.dataset.report) report(list.find((r) => String(r.id) === b.dataset.report));
  });
  root.addEventListener('change', (e) => { if ('sort' in e.target.dataset) { sort = e.target.value; draw(); qs('[data-sort]', root).focus(); } });

  function dialog(html) {
    const d = document.createElement('dialog');
    d.className = 'dlg';
    d.setAttribute('aria-labelledby', 'dlg-title');
    d.innerHTML = html;
    document.body.append(d);
    d.addEventListener('close', () => d.remove());
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
    d.showModal();
    return d;
  }
  const head = (t) => `<div class="dlg__head"><h2 id="dlg-title">${t}</h2><button type="button" data-close aria-label="Close">${I.close}</button></div>`;

  function write() {
    const w = waiting, opened = Date.now(), order = new URLSearchParams(location.search).get('order') || '';
    const d = dialog(`${head(w ? 'Edit your review' : 'Write a review')}
    <p><small>${esc(p.name)}. You could mention: ${(TOPICS[p.category] || []).join(', ').toLowerCase()}.</small></p>
    <form novalidate>
      <fieldset><legend>Your rating</legend><div class="pick">${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="stars" value="${n}" ${w?.stars === n ? 'checked' : ''} aria-label="${n5(n)}">${I.star}</label>`).join('')}</div></fieldset>
      <label>Title <small>Optional</small><input type="text" name="title" maxlength="80" value="${esc(w?.title)}"></label>
      <label>Your experience<textarea name="body" maxlength="1500" required>${esc(w?.body)}</textarea></label>
      <label>Name to show<small>Your first name is enough. Everyone can see it.</small><input type="text" name="name" maxlength="40" autocomplete="given-name" required value="${esc(w?.name)}"></label>
      ${w ? '' : `<label>Order number <small>Optional. We check it against our completed orders before a review is marked as a verified purchase.</small><input type="text" name="order" maxlength="20" autocomplete="off" autocapitalize="characters" value="${esc(order)}"></label>
      <div class="dlg__trap" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>`}
      <p class="dlg__say" role="status">${online ? 'Our team reads every review before it is published.' : 'WhatsApp opens with your review typed. Press send there, and our team will read it before it is published.'}</p>
      <button class="btn ${online ? 'btn--red' : 'btn--wa'}" type="submit">${online ? (w ? 'Save my review' : 'Send my review') : `${I.whatsapp} Continue to WhatsApp`}</button>
    </form>`);
    const form = qs('form', d), say = qs('.dlg__say', d), note = say.textContent;
    const bad = (t, el) => { say.textContent = t; say.classList.add('is-bad'); el?.focus(); };
    form.addEventListener('input', () => { if (say.classList.contains('is-bad')) { say.textContent = note; say.classList.remove('is-bad'); } });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const r = Object.fromEntries(new FormData(form));
      r.stars = Number(r.stars || 0);
      if (!r.stars) return bad('Choose from one to five stars.', form.elements.stars[0]);
      if (r.body.trim().length < 10) return bad('Tell other traders a little more, at least 10 characters.', form.body);
      if (r.name.trim().length < 2) return bad('Add the name to show with your review.', form.elements.namedItem('name'));
      if (!online) {
        window.open(reviewLink(p, r), '_blank', 'noopener');
        d.close();
        return toast('Press send in WhatsApp to give us your review.');
      }
      const go = qs('[type="submit"]', form);
      go.disabled = true;
      try {
        if (w) await editReview(w.id, { ...r, key: w.key });
        else { const x = await sendReview({ ...r, product: p.id, took: (Date.now() - opened) / 1000 }); keep(p.id, { id: x.id, key: x.key }); }
        await load();
        d.close();
        toast('Thank you. Your review is waiting for approval.');
      } catch (err) { bad(err.status ? err.message : 'We could not send it. Check your connection and try again.'); go.disabled = false; }
    });
  }

  function report(r) {
    if (!r) return;
    const d = dialog(`${head('Report this review')}<form><label>What is wrong with it?<select name="reason">${REASONS.map((x) => `<option>${x}</option>`).join('')}</select></label>
      <p class="dlg__say" role="status">${online ? 'Our team will read the review again.' : 'WhatsApp opens with the report typed.'}</p><button class="btn btn--dark" type="submit">${online ? 'Send report' : 'Continue to WhatsApp'}</button></form>`);
    qs('form', d).addEventListener('submit', async (e) => {
      e.preventDefault();
      const reason = e.target.reason.value;
      if (!online) { window.open(reportLink(p, r, reason), '_blank', 'noopener'); return d.close(); }
      try { await reportReview(r.id, reason); d.close(); toast('Thank you. We will look at it.'); } catch (err) { const s = qs('.dlg__say', d); s.textContent = err.message; s.classList.add('is-bad'); }
    });
  }

  async function load() {
    ({ reviews: list } = await reviewsOf(p.id));
    loaded = true;
    o.onChange?.(numbers());
    const m = online && !demo && mine()[p.id];
    waiting = null;
    if (m) try { const r = await myReview(m.id, m.key); if (r.editable) waiting = { ...r, ...m }; } catch { /* removed, or a different service */ }
    draw();
  }
  draw();
  await load();
}
