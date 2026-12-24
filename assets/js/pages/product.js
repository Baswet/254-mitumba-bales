import { mountLayout } from '../components/layout.js';
import { productCard } from '../components/product-card.js';
import { productMedia, hasPhotos } from '../components/bale-art.js';
import { setMeta } from '../components/page-bits.js';
import { I } from '../components/icons.js';
import { PRODUCTS, productById } from '../data/catalogue.js';
import { categoryBySlug } from '../data/categories.js';
import { BUSINESS } from '../data/business.js';
import { esc, ksh, piecesLabel, isNew, compact, formatDate, qs, qsa, categoryUrl, tiktokUrl, AVAILABILITY } from '../lib/util.js';
import { productEnquiryLink } from '../lib/whatsapp.js';

mountLayout('shop');

const root = qs('[data-pdp]');
const p = productById(new URLSearchParams(location.search).get('id'));

if (!p || p.published === false) {
  document.body.classList.remove('has-mobile-buy');
  setMeta('Bale not found | 254 Mitumba Bales', 'This bale is no longer listed.');
  root.innerHTML = `<div class="empty empty--wide" style="margin:40px 0"><div class="empty__art">${I.search}</div><h1 class="h-card">We could not find that bale.</h1><p>It may have sold out or been removed.</p><div class="empty__actions"><a class="btn btn--dark" href="shop.html">Browse all bales</a></div></div>`;
} else {
  render(p);
}

function render(p) {
  const cat = categoryBySlug(p.category);
  const t = cat.theme;
  const av = AVAILABILITY[p.availability] || AVAILABILITY.confirm;
  const pcs = piecesLabel(p);
  const soldOut = p.availability === 'sold-out';
  const words = p.name.split(' ');
  const last = words.pop();
  const titleHtml = `${esc(words.join(' '))} <span class="accent">${esc(last)}</span>`;

  setMeta(
    `${p.name}${p.price ? ` – ${ksh(p.price)}` : ''} | ${cat.name} Mitumba Bale | 254 Mitumba Bales`,
    `${p.description} Code ${p.code}. Order from 254 Mitumba Bales, Gikomba, Nairobi.`
  );
  root.style.cssText = `--c-bg:${t.bg};--c-ink:${t.ink};--c-deep:${t.deep};--c-pop:${t.pop}`;

  // Gallery views: the bale's photos (or one store photo), plus the video.
  const views = hasPhotos(p) ? p.images.map((_, i) => ({ type: 'img', i })) : [{ type: 'img', i: 0 }];
  if (p.video) views.push({ type: 'video' });

  const spec = (k, v, muted) => `<div><dt>${k}</dt><dd ${muted ? 'class="muted"' : ''}>${v}</dd></div>`;

  root.innerHTML = `
  <div class="pdp__top">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="shop.html">Shop</a><span aria-hidden="true">/</span><a href="${categoryUrl(cat.slug)}">${esc(cat.name)}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.name)}</span></nav>
    <a class="link-arrow" href="shop.html">${I.back} Back to shop</a>
  </div>

  <div class="pdp__grid pdp__grid--3">
    <div class="pdp__info buy">
      <div class="buy__cat">
        ${isNew(p) ? '<span class="badge badge--new">New</span>' : ''}
        <a class="badge" style="background:${t.bg};color:${t.ink}" href="${categoryUrl(cat.slug)}">${esc(cat.name)}</a>
        <span class="buy__code" title="Product code">${esc(p.code)}</span>
      </div>
      <h1 class="buy__title">${titleHtml}</h1>
      <div class="buy__pricebox">
        ${p.price != null ? `<strong class="price">${ksh(p.price)}</strong><small>per bale${p.priceNote ? ` · ${esc(p.priceNote)}` : ' · price as advertised in our post'}</small>` : `<strong class="price price--ask">Price on request</strong><small>Ask us on WhatsApp for today’s price.</small>`}
      </div>
      <div class="prose" style="font-size:16px"><p>${esc(p.description)}</p></div>
      <dl class="buy__specs">
        ${spec('Grade', p.grade ? esc(p.grade) : 'Not stated', !p.grade)}
        ${spec('Contents', pcs ? esc(pcs) : 'Ask us', !pcs)}
        ${spec('Weight', p.weightKg ? p.weightKg + ' kg' : 'Not stated', !p.weightKg)}
        ${spec('Origin', p.origin ? esc(p.origin) : 'Not stated', !p.origin)}
        ${p.sizes ? spec('Sizes / ages', esc(p.sizes)) : ''}
        ${spec('Posted', formatDate(p.postedAt))}
      </dl>
    </div>

    <div class="gallery" data-gallery>
      <ul class="gallery__thumbs" aria-label="Choose a view">
        ${views.map((v, n) => `<li><button type="button" class="gallery__thumb ${v.type === 'video' ? 'gallery__thumb--video' : ''}" data-view="${n}" aria-pressed="${n === 0}" aria-label="${v.type === 'video' ? 'Play the bale video' : `View ${n + 1}`}">${v.type === 'video' ? `${I.play}<span>Video</span>` : productMedia(p, { index: v.i, variant: 'thumb' })}</button></li>`).join('')}
      </ul>
      <div class="gallery__main" data-main aria-live="polite"></div>
    </div>

    <aside class="buy buy--panel" aria-label="Order this bale">
      <p class="avail avail--${av.tone}" style="font-size:15px">${esc(av.label)}</p>
      <div>
        <label class="flabel" for="qty">Number of bales</label>
        <div class="buy__order">
          <div class="qty">
            <button type="button" data-step="-1" aria-label="One fewer bale">${I.minus}</button>
            <input id="qty" type="number" inputmode="numeric" min="1" max="20" value="1" aria-label="Number of bales">
            <button type="button" data-step="1" aria-label="One more bale">${I.plus}</button>
          </div>
          <button class="btn btn--pop btn--lg" type="button" data-add="${esc(p.id)}" data-qty-from="#qty" ${soldOut ? 'disabled' : ''}>${I.bag} Add to basket</button>
          <a class="btn btn--wa btn--lg" data-wa-order target="_blank" rel="noopener" href="${productEnquiryLink(p)}">${I.whatsapp} Order on WhatsApp</a>
        </div>
      </div>
      <div class="buy__ask">
        <label class="flabel" for="ask">Add a question to your WhatsApp message <small style="text-transform:none;letter-spacing:0;font-weight:500">(optional)</small></label>
        <textarea id="ask" maxlength="400" placeholder="e.g. Can you deliver to Nakuru? Do you have more sizes?"></textarea>
      </div>
      <div class="buy__assure">
        <p>${I.truck}<span><b>Delivery.</b> ${p.advertisedDelivery ? esc(p.advertisedDelivery) + '. ' : ''}Area and timing are confirmed when you order.</span></p>
        <p>${I.info}<span><b>Payment.</b> ${esc(BUSINESS.paymentNote)}</span></p>
        <p>${I.pin}<span><b>Collect or visit.</b> ${esc(BUSINESS.location.building)}, ${esc(BUSINESS.location.market)}.</span></p>
      </div>
      <a class="btn btn--ghost btn--block" href="shop.html">${I.back} Back to shop</a>
    </aside>
  </div>

  <div class="pdp__details">
    <section class="panel" aria-labelledby="hl-title">
      <h2 id="hl-title">What’s in this bale</h2>
      <ul class="ticks">${(p.highlights || []).map((h) => `<li>${I.check}<span>${esc(h)}</span></li>`).join('')}</ul>
      <p class="source">Details come from our ${p.video ? 'TikTok' : 'Facebook'} post of ${formatDate(p.postedAt)}: <a href="${p.video ? tiktokUrl(p) : p.sourceUrl}" target="_blank" rel="noopener">see the post</a>${p.video?.views ? ` (${compact(p.video.views)} views)` : ''}. Weight and anything marked “Not stated” are confirmed when you order.</p>
    </section>
    <section class="panel" aria-labelledby="dl-title" style="background:var(--c-bg);box-shadow:none">
      <h2 id="dl-title">Ordering this bale</h2>
      <ul class="ticks">
        <li>${I.check}<span>Your WhatsApp message names this bale: <b>${esc(p.name)}</b>, code <b>${esc(p.code)}</b>${p.price ? `, ${ksh(p.price)}` : ''}.</span></li>
        <li>${I.check}<span>We reply to confirm stock, price, delivery and payment.</span></li>
        <li>${I.check}<span>Prefer to talk? Call <a href="tel:${BUSINESS.phoneTel}">${BUSINESS.phoneDisplay}</a>.</span></li>
      </ul>
    </section>
  </div>

  <section class="section section--tight" aria-labelledby="rel-title" style="padding-bottom:0">
    <div class="sec-head"><div class="sec-head__copy"><p class="eyebrow">Related bales</p><h2 class="h-sec" id="rel-title">You may <span class="serif">also like.</span></h2></div><a class="link-arrow" href="${categoryUrl(cat.slug)}">More ${esc(cat.name.toLowerCase())}</a></div>
    <div class="grid" data-related></div>
  </section>

  <div class="mobile-buy" aria-label="Quick order">
    <span class="price ${p.price == null ? 'price--ask' : ''}">${p.price != null ? ksh(p.price) : 'Ask price'}</span>
    <button class="btn btn--pop" type="button" data-add="${esc(p.id)}" data-qty-from="#qty" ${soldOut ? 'disabled' : ''} aria-label="Add to basket">${I.bag} Add</button>
    <a class="btn btn--wa" data-wa-order target="_blank" rel="noopener" href="${productEnquiryLink(p)}" aria-label="Order on WhatsApp">${I.whatsapp} Order</a>
  </div>`;

  // Gallery behaviour.
  const main = qs('[data-main]', root);
  const badges = `<div class="gallery__badges">${p.grade ? `<span class="badge badge--grade">${esc(p.grade)}</span>` : ''}${p.video ? `<span class="badge">${I.play} Video</span>` : ''}</div>`;
  const note = `<p class="gallery__note">${I.info}<span>${hasPhotos(p) ? 'Photo from our own posts. Pieces differ from bale to bale.' : `A photo of our bales, not this exact one. ${p.video ? 'The video shows this bale.' : 'Ask us for photos.'}`}</span></p>`;
  function show(n) {
    const v = views[n];
    qsa('[data-view]', root).forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.view) === n)));
    if (v.type === 'video') {
      main.innerHTML = `<button type="button" class="video-poster" data-play>${productMedia(p)}<span class="video-poster__btn">${I.play}</span><strong>Watch the bale</strong><small>Plays our TikTok video of this bale ${p.video.views ? ` (${compact(p.video.views)} views)` : ''}. Loads from TikTok.</small></button>`;
    } else {
      main.innerHTML = badges + productMedia(p, { index: v.i, eager: n === 0 }) + note;
    }
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-view]');
    if (b) show(Number(b.dataset.view));
    if (e.target.closest('[data-play]')) {
      main.innerHTML = `<iframe src="https://www.tiktok.com/player/v1/${p.video.id}?autoplay=1&rel=0&description=0" title="TikTok video: ${esc(p.name)}" allow="autoplay; fullscreen; encrypted-media" allowfullscreen loading="lazy"></iframe>
        <a class="btn btn--light btn--sm" style="position:absolute;right:12px;bottom:12px" href="${tiktokUrl(p)}" target="_blank" rel="noopener">Open on TikTok</a>`;
    }
    const step = e.target.closest('[data-step]');
    if (step) {
      const q = qs('#qty', root);
      q.value = Math.max(1, Math.min(20, (parseInt(q.value, 10) || 1) + Number(step.dataset.step)));
      updateWa();
    }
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

  // Related: same category first, then the most watched of the rest.
  const others = PRODUCTS.filter((x) => x.id !== p.id && x.published !== false);
  const related = [...others.filter((x) => x.category === p.category), ...others.filter((x) => x.category !== p.category).sort((a, b) => (b.video?.views || 0) - (a.video?.views || 0))].slice(0, 4);
  qs('[data-related]', root).innerHTML = related.map((x) => productCard(x)).join('');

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
