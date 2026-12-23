import { mountLayout } from '../components/layout.js';
import { productMedia } from '../components/bale-art.js';
import { I } from '../components/icons.js';
import { basket } from '../lib/basket.js';
import { BUSINESS } from '../data/business.js';
import { categoryBySlug } from '../data/categories.js';
import { esc, ksh, piecesLabel, qs, productUrl, announce } from '../lib/util.js';
import { basketOrderLink } from '../lib/whatsapp.js';

mountLayout('basket');
const root = qs('[data-basket-page]');
const DETAILS_KEY = 'mb254.customer.v1';

// Kenyan mobile numbers: 07XXXXXXXX, 01XXXXXXXX, +2547XXXXXXXX or 2541XXXXXXXX.
const validPhone = (v) => /^(?:\+?254|0)(?:7|1)\d{8}$/.test(v.replace(/[\s-]/g, ''));

function saved() {
  try { return JSON.parse(localStorage.getItem(DETAILS_KEY) || '{}'); } catch { return {}; }
}

function render() {
  const lines = basket.detailed();
  if (!lines.length) {
    root.innerHTML = `<div class="empty empty--wide"><div class="empty__art">${I.bag}</div><p><strong>Your basket is empty.</strong></p><p>Add bales from the shop, then come back here to send your order on WhatsApp.</p><div class="empty__actions"><a class="btn btn--dark" href="shop.html">Browse bales ${I.arrow}</a></div></div>`;
    return;
  }
  const t = basket.totals();
  const c = saved();
  root.innerHTML = `
  <div class="basket-page">
    <section aria-labelledby="lines-title">
      <h2 class="h-card" id="lines-title" style="margin-bottom:14px">${t.bales} bale${t.bales === 1 ? '' : 's'} in your basket</h2>
      ${lines.map((l) => {
        const p = l.product;
        const cat = categoryBySlug(p.category);
        return `<article class="bline">
          <a class="bline__img" href="${productUrl(p)}" style="background:${cat.theme.bg}">${productMedia(p, { variant: 'thumb' })}</a>
          <div class="bline__info">
            <p class="pcard__meta" style="--c-pop:${cat.theme.pop}"><span class="dot"></span>${esc(cat.name)} · <span class="code">${esc(p.code)}</span></p>
            <h3><a href="${productUrl(p)}">${esc(p.name)}</a></h3>
            <p class="bline__meta">${[p.grade, piecesLabel(p)].filter(Boolean).map(esc).join(' · ') || 'Contents confirmed on WhatsApp'}</p>
            <p class="bline__meta">${p.price != null ? `${ksh(p.price)} per bale` : 'Price on request'}</p>
          </div>
          <div class="bline__side">
            <div class="qty qty--sm" role="group" aria-label="Quantity for ${esc(p.name)}">
              <button type="button" data-qty="${p.id}" data-d="-1" aria-label="One fewer">${I.minus}</button><output>${l.qty}</output><button type="button" data-qty="${p.id}" data-d="1" aria-label="One more">${I.plus}</button>
            </div>
            <strong class="bline__total">${p.price != null ? ksh(p.price * l.qty) : 'Quote'}</strong>
            <button type="button" class="link-arrow" style="border:0;background:none;padding:0;color:var(--muted);font-size:13px" data-remove="${p.id}">${I.trash} Remove</button>
          </div>
        </article>`;
      }).join('')}
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><a class="btn btn--ghost btn--sm" href="shop.html">${I.back} Keep shopping</a><button class="btn btn--ghost btn--sm" type="button" data-clear>${I.trash} Empty basket</button></div>
    </section>

    <aside class="summary panel" aria-labelledby="sum-title">
      <h2 id="sum-title">Order summary</h2>
      <div class="sumrow"><span>Priced bales</span><strong>${t.total ? ksh(t.total) : '—'}</strong></div>
      ${t.unpriced ? `<p class="note">${t.unpriced} bale type${t.unpriced > 1 ? 's have' : ' has'} no published price. We will quote ${t.unpriced > 1 ? 'them' : 'it'} on WhatsApp.</p>` : ''}
      <p class="note">Delivery: arranged with you after you send the order.</p>
      <form class="form" novalidate data-order-form>
        <div class="field"><label for="c-name">Your name</label><input id="c-name" name="name" autocomplete="name" required value="${esc(c.name || '')}"><p class="field__err" id="e-name"></p></div>
        <div class="field"><label for="c-phone">Phone number <small>(Kenyan mobile)</small></label><input id="c-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="07XX XXX XXX" required value="${esc(c.phone || '')}"><p class="field__err" id="e-phone"></p></div>
        <div class="field"><label for="c-loc">Delivery location</label><input id="c-loc" name="location" autocomplete="address-level2" placeholder="Town and area, e.g. Nakuru, Section 58" required value="${esc(c.location || '')}"><p class="field__err" id="e-location"></p></div>
        <div class="field"><label for="c-notes">Questions or notes <small>(optional)</small></label><textarea id="c-notes" name="notes" maxlength="500" placeholder="Anything we should know?">${esc(c.notes || '')}</textarea></div>
        <p class="notice">${I.info}<span>Sending opens WhatsApp with your order typed out. <b>Your order is placed only when we reply to confirm it.</b> ${esc(BUSINESS.paymentNote)}</span></p>
        <button class="btn btn--wa btn--lg btn--block" type="submit">${I.whatsapp} Send order on WhatsApp</button>
        <div data-sent></div>
      </form>
    </aside>
  </div>`;
}

root.addEventListener('submit', (e) => {
  const form = e.target.closest('[data-order-form]');
  if (!form) return;
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const errors = {
    name: data.name.trim().length < 2 ? 'Please enter your name.' : '',
    phone: !validPhone(data.phone) ? 'Enter a Kenyan mobile number, e.g. 0712 345 678.' : '',
    location: data.location.trim().length < 3 ? 'Tell us where the bales should go.' : '',
  };
  let first = null;
  Object.entries(errors).forEach(([k, msg]) => {
    const input = form.elements[k];
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    msg ? input.setAttribute('aria-describedby', `e-${k}`) : input.removeAttribute('aria-describedby');
    qs(`#e-${k}`).textContent = msg;
    if (msg && !first) first = input;
  });
  if (first) { first.focus(); announce('Please fix the highlighted fields.'); return; }

  const customer = { name: data.name.trim(), phone: data.phone.trim(), location: data.location.trim(), notes: data.notes.trim() };
  const url = basketOrderLink(basket.detailed(), basket.totals(), customer);
  window.open(url, '_blank', 'noopener');
  qs('[data-sent]', form).innerHTML = `<p class="notice notice--ok" role="status">${I.check}<span>WhatsApp has opened with your order. Press send there. If it did not open, <a href="${url}" target="_blank" rel="noopener">tap here</a>. Your basket is kept until you empty it.</span></p>`;
});

// Keep typed details when the basket re-renders (e.g. after a quantity change).
root.addEventListener('input', (e) => {
  const form = e.target.closest('[data-order-form]');
  if (form) localStorage.setItem(DETAILS_KEY, JSON.stringify(Object.fromEntries(new FormData(form))));
});

root.addEventListener('click', (e) => {
  if (e.target.closest('[data-clear]') && confirm('Remove all bales from your basket?')) basket.clear();
});

render();
basket.subscribe(render);
