import { mountLayout } from '../components/layout.js';
import { productCard } from '../components/product-card.js';
import { productMedia, hasPhotos, storePhoto } from '../components/bale-art.js';
import { createViewer } from '../components/lightbox.js';
import { setMeta } from '../components/page-bits.js';
import { I } from '../components/icons.js';
import { PRODUCTS, productById } from '../data/catalogue.js';
import { categoryBySlug } from '../data/categories.js';
import { BUSINESS } from '../data/business.js';
import { esc, ksh, priceText, piecesLabel, isNew, compact, formatDate, qs, qsa, categoryUrl, tiktokUrl, onSwipe, AVAILABILITY } from '../lib/util.js';
import { productEnquiryLink } from '../lib/whatsapp.js';
import { seen, remember } from '../lib/seen.js';

mountLayout('shop');

const root = qs('[data-pdp]');
const p = productById(new URLSearchParams(location.search).get('id'));

if (!p || p.published === false) {
  document.body.classList.remove('has-mobile-buy');
  setMeta('Bale not found | 254 Mitumba Bales', 'This bale is no longer listed.');
  root.innerHTML = `<div class="empty empty--wide"><div class="empty__art">${I.search}</div><h1 class="h-card">We could not find that bale.</h1><p>It may have sold out or been removed.</p><div class="empty__actions"><a class="btn btn--dark" href="shop.html">Browse all bales</a></div></div>`;
} else {
  render(p);
}

function render(p) {
  const cat = categoryBySlug(p.category);
  const av = AVAILABILITY[p.availability] || AVAILABILITY.confirm;
  const pcs = piecesLabel(p);
  const soldOut = p.availability === 'sold-out';

  setMeta(
    `${p.name}${p.price ? ` – ${ksh(p.price)}` : ''} | ${cat.name} Mitumba Bale | 254 Mitumba Bales`,
    `${p.description} Code ${p.code}. Order from 254 Mitumba Bales, Gikomba, Nairobi.`
  );

  const own = hasPhotos(p);
  const photos = own ? p.images : [storePhoto(p).name];
  const views = photos.map((name, i) => ({ type: 'img', name, i }));
  if (p.video) views.push({ type: 'video' });
  const watched = p.video?.views ? ` ${compact(p.video.views)} views on TikTok.` : '';

  root.innerHTML = `
  <div class="pdp__top">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="shop.html">Shop</a><span aria-hidden="true">/</span><a href="${categoryUrl(cat.slug)}">${esc(cat.name)}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.name)}</span></nav>
    <a class="link-arrow" href="shop.html">${I.back} Back to shop</a>
  </div>

  <div class="px">
    <section class="px__gal" aria-label="Photos and video of this bale">
      <ul class="px__thumbs" aria-label="Choose a view">
        ${views.map((v, n) => `<li><button type="button" class="px__thumb ${v.type === 'video' ? 'px__thumb--video' : ''}" data-view="${n}" aria-pressed="false" aria-label="${v.type === 'video' ? 'Show the bale video' : `Show photo ${n + 1} of ${photos.length}`}">${v.type === 'video' ? `${I.play}<span>Video</span>` : productMedia(p, { index: v.i, variant: 'thumb' })}</button></li>`).join('')}
      </ul>
      <div class="px__stage">
        <div class="px__main" data-main></div>
        ${views.length > 1 ? `<button type="button" class="px__arrow px__arrow--p" data-go="-1" aria-label="Previous view">${I.chevron}</button><button type="button" class="px__arrow px__arrow--n" data-go="1" aria-label="Next view">${I.chevron}</button>` : ''}
        <p class="sr-only" aria-live="polite" data-view-say></p>
      </div>
      <div class="px__under">
        <p class="px__note">${I.info}<span>${own ? 'Photos from our own posts. Pieces differ from bale to bale.' : `A photo of bales in our store, not this exact one.${p.video ? ' The video shows this bale.' : ' Ask us for photos.'}`}</span></p>
        ${p.video ? `<button type="button" class="btn btn--dark px__watch" data-watch>${I.play} Watch the bale video</button>` : ''}
      </div>
    </section>

    <section class="px__buy" aria-label="Buy this bale">
      <p class="px__tags">${isNew(p) ? '<span class="px__new">New</span>' : ''}<a href="${categoryUrl(cat.slug)}">${esc(cat.name)}</a><span>Code ${esc(p.code)}</span></p>
      <h1 class="px__title">${esc(p.name)}</h1>
      <div class="px__price">
        ${p.price != null ? `<strong>${ksh(p.price)}</strong><small>per bale${p.priceNote ? ` · ${esc(p.priceNote)}` : ''}</small>` : p.priceRange ? `<strong>${priceText(p)}</strong><small>per bale</small>` : '<strong class="is-ask">Price on request</strong><small>Ask us for today’s price</small>'}
      </div>
      <p class="px__stock px__stock--${av.tone}">${esc(av.label)}</p>
      <dl class="px__facts">
        <div><dt>Contents</dt><dd>${pcs ? esc(pcs) : 'Ask us'}</dd></div>
        <div><dt>Grade</dt><dd>${p.grade ? esc(p.grade) : 'Ask us'}</dd></div>
        ${p.sizes ? `<div><dt>Sizes / ages</dt><dd>${esc(p.sizes)}</dd></div>` : ''}
        ${p.origin ? `<div><dt>Origin</dt><dd>${esc(p.origin)}</dd></div>` : ''}
        ${p.weightKg ? `<div><dt>Weight</dt><dd>${p.weightKg} kg</dd></div>` : ''}
      </dl>
      <div class="px__order">
        <label class="flabel" for="qty">Number of bales</label>
        <div class="px__row">
          <div class="qty">
            <button type="button" data-step="-1" aria-label="One fewer bale">${I.minus}</button>
            <input id="qty" type="number" inputmode="numeric" min="1" max="20" value="1">
            <button type="button" data-step="1" aria-label="One more bale">${I.plus}</button>
          </div>
          <button class="btn btn--red btn--lg" type="button" data-add="${esc(p.id)}" data-qty-from="#qty" ${soldOut ? 'disabled' : ''}>${I.bag} Add to basket</button>
        </div>
        <a class="btn btn--wa btn--lg btn--block" data-wa-order target="_blank" rel="noopener" href="${productEnquiryLink(p)}">${I.whatsapp} Order on WhatsApp</a>
        <p class="px__confirm">We confirm stock, price and delivery with you on WhatsApp before you pay.</p>
      </div>
      <details class="px__ask"><summary>Add a question to your WhatsApp message ${I.chevron}</summary>
        <label class="sr-only" for="ask">Your question</label>
        <textarea id="ask" maxlength="400" placeholder="e.g. Can you deliver to Nakuru? Do you have more sizes?"></textarea>
      </details>
      <ul class="px__assure">
        <li>${I.truck}<span><b>Delivery</b>${p.advertisedDelivery ? esc(p.advertisedDelivery) + '. ' : ''}Area and timing are confirmed when you order.</span></li>
        <li>${I.info}<span><b>Payment</b>${esc(BUSINESS.paymentNote)}</span></li>
        <li>${I.pin}<span><b>Collect or visit</b>${esc(BUSINESS.location.building)}, ${esc(BUSINESS.location.market)}.</span></li>
      </ul>
    </section>
  </div>

  <section class="inside ${p.video ? '' : 'inside--novideo'}" aria-labelledby="in-title">
    <div class="inside__copy">
      <h2 class="inside__title" id="in-title">What’s inside this bale?</h2>
      <p class="inside__lead">${p.video && own ? 'Explore the available bale photographs and opening video to get a closer look at the stock.' : p.video ? 'Watch our video of this bale to get a closer look at the stock.' : own ? 'Explore the available bale photographs to get a closer look at the stock.' : 'Ask us for photos of this bale and we will send them on WhatsApp.'}</p>
      <ul class="ticks">${(p.highlights || []).map((h) => `<li>${I.check}<span>${esc(h)}</span></li>`).join('')}</ul>
      <p class="inside__src">${esc(p.description)} From our <a href="${p.video ? tiktokUrl(p) : p.sourceUrl}" target="_blank" rel="noopener">${p.video ? 'TikTok' : 'Facebook'} post of ${formatDate(p.postedAt)}</a>.</p>
    </div>
    ${p.video ? `<div class="inside__video" data-inside><button type="button" data-inside-play>${productMedia(p)}<span class="inside__play">${I.play}</span><span class="inside__cap"><b>Play the bale video</b><small>The TikTok video we posted with this bale.${watched}</small></span></button></div>` : ''}
    <div class="inside__photos">
      <h3>${own ? 'Photos from our posts' : 'From our store'}</h3>
      <div class="inside__grid">${photos.slice(0, 3).map((n, i) => `<button type="button" data-zoom="${i}" aria-label="Open photo ${i + 1} larger">${productMedia(p, { index: i, variant: 'card' })}</button>`).join('')}</div>
      <p>${own ? 'They show the kind of stock in this bale. Every bale is packed with different pieces.' : 'This photo shows bales in our store. It is not this exact bale.'}</p>
    </div>
  </section>

  <section class="osteps" aria-labelledby="dl-title">
    <h2 id="dl-title">Ordering this bale</h2>
    <ol>
      <li><b>Send the order</b><span>Your WhatsApp message names the bale, its code ${esc(p.code)}${p.price ? ` and the price, ${ksh(p.price)}` : ''}.</span></li>
      <li><b>We confirm</b><span>We reply with stock, the final price, delivery and how to pay.</span></li>
      <li><b>Collect or get it delivered</b><span>Prefer to talk? Call <a href="tel:${BUSINESS.phoneTel}">${BUSINESS.phoneDisplay}</a>.</span></li>
    </ol>
  </section>

  <section class="mk-shelf" aria-labelledby="rel-title" data-related-sec>
    <div class="mk-shelf__head"><h2 id="rel-title">Similar bales</h2><a class="mk-pill" href="${categoryUrl(cat.slug)}">All ${esc(cat.name.toLowerCase())} ${I.arrow}</a></div>
    <div class="mk-shelf__row" data-related></div>
  </section>
  <section class="mk-shelf" aria-labelledby="seen-title" data-seen-sec hidden>
    <div class="mk-shelf__head"><h2 id="seen-title">Recently viewed</h2></div>
    <div class="mk-shelf__row" data-seen></div>
  </section>

  <div class="mobile-buy" aria-label="Quick order">
    <span class="price ${p.price == null ? 'price--ask' : ''}">${priceText(p) || 'Ask price'}</span>
    <button class="btn btn--red" type="button" data-add="${esc(p.id)}" data-qty-from="#qty" ${soldOut ? 'disabled' : ''} aria-label="Add to basket">${I.bag} Add</button>
    <a class="btn btn--wa" data-wa-order target="_blank" rel="noopener" href="${productEnquiryLink(p)}" aria-label="Order on WhatsApp">${I.whatsapp} Order</a>
  </div>`;

  // Gallery behaviour. The video loads from TikTok only after a visitor presses play.
  const main = qs('[data-main]', root);
  const player = `<iframe src="https://www.tiktok.com/player/v1/${p.video?.id}?autoplay=1&rel=0&description=0" title="TikTok video: ${esc(p.name)}" allow="autoplay; fullscreen; encrypted-media" allowfullscreen></iframe>`;
  const inside = qs('[data-inside]', root);
  const insidePoster = inside && inside.innerHTML;
  const zoom = createViewer(photos.map((name) => ({ name })));
  let at = 0;
  function show(n, play) {
    at = (n + views.length) % views.length;
    const v = views[at];
    qsa('[data-view]', root).forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.view) === at)));
    main.classList.toggle('is-video', v.type === 'video');
    if (v.type === 'video') {
      if (play && inside) inside.innerHTML = insidePoster; // never two players at once
      main.innerHTML = play ? player : `<button type="button" class="px__poster" data-watch>${productMedia(p)}<span class="px__play">${I.play}</span><strong>Watch the bale</strong><small>Our TikTok video of this bale.${watched}</small></button>`;
    } else {
      main.innerHTML = `<button type="button" class="px__zoom" data-zoom="${v.i}" aria-label="Open this photo larger">${productMedia(p, { index: v.i, eager: n === 0 })}</button>${own ? '' : '<span class="tag">Store photo</span>'}`;
    }
  }
  const go = (d) => {
    show(at + d);
    qs('[data-view-say]', root).textContent = views[at].type === 'video' ? 'Bale video' : `Photo ${at + 1} of ${photos.length}`;
  };
  if (views.length > 1) onSwipe(qs('.px__stage', root), go);
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-view]');
    if (b) show(Number(b.dataset.view));
    const arrow = e.target.closest('[data-go]');
    if (arrow) go(Number(arrow.dataset.go));
    if (e.target.closest('[data-watch]')) {
      show(views.length - 1, true);
      if (main.getBoundingClientRect().top < 0) main.scrollIntoView({ block: 'center' });
    }
    if (e.target.closest('[data-inside-play]')) {
      show(0);
      inside.innerHTML = player;
    }
    const z = e.target.closest('[data-zoom]');
    if (z) zoom(Number(z.dataset.zoom));
    const step = e.target.closest('[data-step]');
    if (step) {
      const q = qs('#qty', root);
      q.value = Math.max(1, Math.min(20, (parseInt(q.value, 10) || 1) + Number(step.dataset.step)));
      updateWa();
    }
  });
  qs('.px__gal', root).addEventListener('keydown', (e) => {
    if (views.length > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) go(e.key === 'ArrowRight' ? 1 : -1);
  });
  show(0);

  // WhatsApp link always carries the current quantity and question.
  const qty = qs('#qty', root);
  const ask = qs('#ask', root);
  function updateWa() {
    const q = Math.max(1, Math.min(20, parseInt(qty.value, 10) || 1));
    qsa('[data-wa-order]', root).forEach((a) => (a.href = productEnquiryLink(p, q, ask.value.trim())));
  }
  qty.addEventListener('change', () => { qty.value = Math.max(1, Math.min(20, parseInt(qty.value, 10) || 1)); updateWa(); });
  qty.addEventListener('input', updateWa);
  ask.addEventListener('input', updateWa);

  // Similar bales: the same category first, then the same grade at the closest price. Nothing unrelated.
  const others = PRODUCTS.filter((x) => x.id !== p.id && x.published !== false);
  const far = (x) => Math.abs((x.price ?? x.priceRange?.[0] ?? 1e6) - (p.price ?? p.priceRange?.[0] ?? 1e6));
  const same = others.filter((x) => x.category === p.category).sort((x, y) => (y.grade === p.grade) - (x.grade === p.grade) || far(x) - far(y));
  const close = others.filter((x) => x.category !== p.category && p.grade && x.grade === p.grade).sort((x, y) => far(x) - far(y));
  const related = [...same, ...close].slice(0, 5);
  qs('[data-related]', root).innerHTML = related.map((x) => productCard(x)).join('');
  qs('[data-related-sec]', root).hidden = !related.length;

  // Recently viewed, without this bale or the ones just above.
  const before = seen().map(productById).filter((x) => x && x.published !== false && x.id !== p.id && !related.includes(x)).slice(0, 5);
  qs('[data-seen]', root).innerHTML = before.map((x) => productCard(x)).join('');
  qs('[data-seen-sec]', root).hidden = !before.length;
  remember(p.id);

  // Structured data. No availability is claimed because live stock is not known.
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    sku: p.code,
    category: `${cat.name} mitumba bales`,
    description: p.description,
    brand: { '@type': 'Brand', name: BUSINESS.name },
    ...(p.price != null ? { offers: { '@type': 'Offer', priceCurrency: 'KES', price: p.price, url: location.href, seller: { '@type': 'Organization', name: BUSINESS.name } } } : {}),
  };
  const s = document.createElement('script');
  s.type = 'application/ld+json';
  s.textContent = JSON.stringify(ld);
  document.head.append(s);
}
