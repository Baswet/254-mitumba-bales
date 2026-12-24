// Site chrome shared by every page: announcement bar, header, mobile menu, basket drawer,
// mobile bottom bar and footer. Pages call mountLayout() once.
import { BUSINESS } from '../data/business.js';
import { CATEGORIES } from '../data/categories.js';
import { productById } from '../data/catalogue.js';
import { I } from './icons.js';
import { pic, productMedia } from './bale-art.js';
import { basket } from '../lib/basket.js';
import { esc, ksh, priceText, qs, qsa, toast, announce, categoryUrl, productUrl } from '../lib/util.js';
import { generalLink } from '../lib/whatsapp.js';

const NAV = [
  { href: 'index.html', label: 'Home', key: 'home' },
  { href: 'shop.html', label: 'Shop all', key: 'shop' },
  { href: 'new-arrivals.html', label: 'New arrivals', key: 'new' },
  { href: 'inside-254.html', label: 'Inside 254', key: 'videos' },
  { href: 'about.html', label: 'About', key: 'about' },
  { href: 'contact.html', label: 'Contact', key: 'contact' },
];

// The business's own logo artwork: emblem and lettering, cut from the official Facebook cover.
const logo = (extra = '') => `<a class="logo ${extra}" href="index.html" aria-label="${BUSINESS.name}, home">
  <img class="logo__mark" src="assets/img/logo-254-mark.webp" width="140" height="176" alt=""><img class="logo__word" src="assets/img/logo-254-word.webp" width="606" height="48" alt="">
</a>`;

function header(active) {
  return `
<a class="skip" href="#main">Skip to content</a>
<header class="site-header" id="top">
  <div class="site-header__in wrap">
    <button class="icon-btn menu-btn" type="button" data-open="menu" aria-label="Open menu" aria-controls="menu-drawer" aria-expanded="false">${I.menu}</button>
    ${logo()}
    <form class="search" role="search" action="shop.html" method="get">
      <label class="sr-only" for="site-search">Search bales</label>
      <input id="site-search" name="q" type="search" placeholder="Search bales, e.g. sneakers, jeans, 254-KJ-01" autocomplete="off">
      <button type="submit">${I.search}<span>Search</span></button>
    </form>
    <a class="head-act hide-mobile" href="${generalLink()}" target="_blank" rel="noopener" aria-label="WhatsApp 254 Mitumba Bales on ${BUSINESS.phoneLocal}">${I.whatsapp}<span><small>WhatsApp us</small>${BUSINESS.phoneLocal}</span></a>
    <button class="head-act basket-btn" type="button" data-open="basket" aria-controls="basket-drawer" aria-label="Open basket">
      <span class="head-act__i">${I.bag}<span class="count" data-basket-count hidden>0</span></span><span class="head-act__t">Basket</span>
    </button>
  </div>
  <form class="search search--mobile wrap only-mobile" role="search" action="shop.html" method="get">
    <label class="sr-only" for="site-search-m">Search bales</label>
    <input id="site-search-m" name="q" type="search" placeholder="Search bales or codes" autocomplete="off">
    <button type="submit" aria-label="Search">${I.search}</button>
  </form>
</header>
<div class="nav-bar">
  <div class="wrap nav-bar__in">
    <nav class="main-nav" aria-label="Main">
      <div class="main-nav__item has-mega">
        <button type="button" class="main-nav__cats" aria-expanded="false" aria-controls="mega">${I.menu} Categories ${I.chevron}</button>
        <div class="mega" id="mega">
          ${CATEGORIES.map(
            (c) => `<a class="mega__item" href="${categoryUrl(c.slug)}">${pic(c.cover, { sizes: '180px', alt: '' })}<strong>${esc(c.name)}</strong><small>${esc(c.blurb)}</small></a>`
          ).join('')}
        </div>
      </div>
      ${NAV.map((n) => `<a class="main-nav__link ${active === n.key ? 'is-active' : ''}" href="${n.href}" ${active === n.key ? 'aria-current="page"' : ''}>${n.label}</a>`).join('')}
    </nav>
    <p class="nav-bar__place">${I.pin}${BUSINESS.location.building}, ${BUSINESS.location.market}</p>
  </div>
</div>

<div class="drawer drawer--left" id="menu-drawer" hidden>
  <div class="drawer__panel" role="dialog" aria-modal="true" aria-label="Menu">
    <div class="drawer__head">${logo('logo--sm')}<button class="icon-btn" type="button" data-close aria-label="Close menu">${I.close}</button></div>
    <nav class="drawer__nav" aria-label="Mobile">
      ${NAV.map((n) => `<a href="${n.href}" ${active === n.key ? 'aria-current="page"' : ''}>${n.label}</a>`).join('')}
    </nav>
    <p class="drawer__label">Categories</p>
    <div class="drawer__cats">
      ${CATEGORIES.map((c) => `<a href="${categoryUrl(c.slug)}" style="--c-bg:${c.theme.bg};--c-ink:${c.theme.ink}">${esc(c.name)}</a>`).join('')}
    </div>
    <a class="btn btn--wa btn--block" href="${generalLink()}" target="_blank" rel="noopener">${I.whatsapp} WhatsApp us</a>
  </div>
</div>

<div class="drawer drawer--right" id="basket-drawer" hidden>
  <div class="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="basket-title">
    <div class="drawer__head"><h2 id="basket-title" class="h-card">Your basket</h2><button class="icon-btn" type="button" data-close aria-label="Close basket">${I.close}</button></div>
    <div class="mini-basket" data-mini-basket></div>
  </div>
</div>`;
}

function footer() {
  const L = BUSINESS.location;
  return `
<footer class="site-footer">
  <div class="wrap site-footer__grid">
    <div class="site-footer__brand">
      <a class="site-footer__logo" href="index.html" aria-label="${BUSINESS.name}, home"><img src="assets/img/logo-254-full.webp" width="740" height="730" loading="lazy" alt=""></a>
      <p class="site-footer__tag">Wholesale fashion from the heart of Gikomba: clothing, footwear and everyday essentials for resellers, boutiques and market traders.</p>
      <div class="social">
        <a href="${BUSINESS.social.tiktok.url}" target="_blank" rel="noopener" aria-label="TikTok ${BUSINESS.social.tiktok.handle}">${I.tiktok}</a>
        <a href="${BUSINESS.social.facebook.url}" target="_blank" rel="noopener" aria-label="Facebook ${BUSINESS.social.facebook.handle}">${I.facebook}</a>
        <a href="${BUSINESS.social.instagram.url}" target="_blank" rel="noopener" aria-label="Instagram ${BUSINESS.social.instagram.handle}">${I.instagram}</a>
        <a href="${generalLink()}" target="_blank" rel="noopener" aria-label="WhatsApp">${I.whatsapp}</a>
      </div>
    </div>
    <nav aria-label="Categories"><h2 class="site-footer__h">Shop</h2>
      ${CATEGORIES.map((c) => `<a href="${categoryUrl(c.slug)}">${esc(c.name)}</a>`).join('')}
      <a href="new-arrivals.html">New arrivals</a>
      <a href="best-sellers.html">Most watched</a>
    </nav>
    <nav aria-label="Help"><h2 class="site-footer__h">Help</h2>
      <a href="index.html#how-to-order">How to order</a>
      <a href="index.html#how-to-order">Collection &amp; delivery</a>
      <a href="about.html">About 254</a>
      <a href="inside-254.html">Bale videos</a>
      <a href="contact.html">Talk to our team</a>
      <a href="basket.html">Your basket</a>
    </nav>
    <div><h2 class="site-footer__h">Visit or call</h2>
      <p class="site-footer__line">${I.pin}<span>${L.building}<br>${L.market}, ${L.city}</span></p>
      <p class="site-footer__line">${I.phone}<a href="tel:${BUSINESS.phoneTel}">${BUSINESS.phoneDisplay}</a></p>
      <p class="site-footer__line">${I.mail}<a href="mailto:${BUSINESS.email}">${BUSINESS.email}</a></p>
    </div>
  </div>
  <p class="site-footer__big" aria-hidden="true">254 Mitumba Bales</p>
  <div class="wrap site-footer__base">
    <p>© ${new Date().getFullYear()} ${BUSINESS.name}. All rights reserved.</p>
    <p>Prices and stock are confirmed on WhatsApp before payment.</p>
  </div>
</footer>

<a class="wa-float hide-mobile" href="${generalLink()}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${I.whatsapp}<span>Chat with us</span></a>

<nav class="bottom-bar only-mobile" aria-label="Quick">
  <a href="index.html">${I.home}<span>Home</span></a>
  <a href="shop.html">${I.grid}<span>Shop</span></a>
  <button type="button" data-focus-search>${I.search}<span>Search</span></button>
  <button type="button" data-open="basket">${I.bag}<span>Basket</span><i class="count" data-basket-count hidden>0</i></button>
  <a href="${generalLink()}" target="_blank" rel="noopener" class="bottom-bar__wa">${I.whatsapp}<span>WhatsApp</span></a>
</nav>`;
}

function renderMiniBasket() {
  const box = qs('[data-mini-basket]');
  if (!box) return;
  const lines = basket.detailed();
  if (!lines.length) {
    box.innerHTML = `<div class="empty"><div class="empty__art">${I.bag}</div><p><strong>Your basket is empty.</strong></p><p>Find a bale you like, add it here and send us your order enquiry on WhatsApp.</p><a class="btn btn--dark" href="shop.html">Browse bales ${I.arrow}</a></div>`;
    return;
  }
  const t = basket.totals();
  box.innerHTML = `<ul class="mini-basket__list">${lines
    .map(
      (l) => `<li class="mini-line">
      <a class="mini-line__img" href="${productUrl(l.product)}">${productMedia(l.product, { variant: 'thumb' })}</a>
      <div class="mini-line__info"><a href="${productUrl(l.product)}"><strong>${esc(l.product.name)}</strong></a>
        <small>${esc(l.product.code)} · ${priceText(l.product) || 'Price on request'}</small>
        <div class="qty qty--sm" role="group" aria-label="Quantity for ${esc(l.product.name)}">
          <button type="button" data-qty="${l.id}" data-d="-1" aria-label="One fewer">${I.minus}</button><output>${l.qty}</output><button type="button" data-qty="${l.id}" data-d="1" aria-label="One more">${I.plus}</button>
        </div>
      </div>
      <button class="icon-btn icon-btn--sm" type="button" data-remove="${l.id}" aria-label="Remove ${esc(l.product.name)}">${I.trash}</button>
    </li>`
    )
    .join('')}</ul>
  <div class="mini-basket__foot">
    <div class="sumrow"><span>${t.bales} bale${t.bales === 1 ? '' : 's'}</span><strong>${t.total ? ksh(t.total) : '—'}</strong></div>
    ${t.unpriced ? `<p class="note">${t.unpriced} bale type${t.unpriced > 1 ? 's' : ''} will be priced for you on WhatsApp.</p>` : ''}
    <a class="btn btn--red btn--block" href="basket.html">Review order ${I.arrow}</a>
  </div>`;
}

function updateCounts() {
  const n = basket.count();
  qsa('[data-basket-count]').forEach((el) => {
    el.textContent = n;
    el.hidden = n === 0;
  });
  qsa('.basket-btn').forEach((b) => b.setAttribute('aria-label', `Open basket, ${n} bale${n === 1 ? '' : 's'}`));
}

let lastFocus = null;
function openDrawer(id) {
  const d = document.getElementById(id);
  if (!d) return;
  lastFocus = document.activeElement;
  d.hidden = false;
  requestAnimationFrame(() => d.classList.add('is-open'));
  document.body.classList.add('no-scroll');
  qsa(`[aria-controls="${id}"]`).forEach((b) => b.setAttribute('aria-expanded', 'true'));
  const f = d.querySelector('button, a, input');
  f && f.focus();
}
function closeDrawers() {
  qsa('.drawer:not([hidden])').forEach((d) => {
    d.classList.remove('is-open');
    qsa(`[aria-controls="${d.id}"]`).forEach((b) => b.setAttribute('aria-expanded', 'false'));
    setTimeout(() => (d.hidden = true), 250);
  });
  document.body.classList.remove('no-scroll');
  lastFocus && lastFocus.focus && lastFocus.focus();
}

export function mountLayout(active) {
  document.body.insertAdjacentHTML('afterbegin', header(active));
  document.body.insertAdjacentHTML('beforeend', footer());

  // Keep the header search showing the current query on the shop page.
  const q = new URLSearchParams(location.search).get('q');
  if (q) qsa('input[name="q"]').forEach((i) => (i.value = q));

  updateCounts();
  renderMiniBasket();
  basket.subscribe(() => {
    updateCounts();
    renderMiniBasket();
  });

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-open],[data-close],[data-add],[data-remove],[data-qty],[data-focus-search]');
    if (!t) {
      if (e.target.classList.contains('drawer')) closeDrawers();
      return;
    }
    if (t.dataset.open) openDrawer(t.dataset.open === 'menu' ? 'menu-drawer' : 'basket-drawer');
    else if (t.hasAttribute('data-close')) closeDrawers();
    else if (t.dataset.add) {
      const p = productById(t.dataset.add);
      const qtyInput = t.dataset.qtyFrom ? qs(t.dataset.qtyFrom) : null;
      const qty = qtyInput ? parseInt(qtyInput.value, 10) || 1 : 1;
      basket.add(p.id, qty);
      toast(`Added to basket: ${p.name}`);
      announce(`${p.name} added to basket`);
      t.classList.add('is-added');
      setTimeout(() => t.classList.remove('is-added'), 1200);
    } else if (t.dataset.remove) basket.remove(t.dataset.remove);
    else if (t.dataset.qty) {
      const line = basket.lines().find((l) => l.id === t.dataset.qty);
      if (line) basket.setQty(line.id, line.qty + Number(t.dataset.d));
    } else if (t.hasAttribute('data-focus-search')) {
      const i = qs('#site-search-m');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      i && i.focus();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDrawers();
      qsa('.has-mega.is-open').forEach((m) => { m.classList.remove('is-open'); qs('button', m).setAttribute('aria-expanded', 'false'); });
    }
    // Keep keyboard focus inside an open drawer.
    if (e.key === 'Tab') {
      const d = qs('.drawer.is-open .drawer__panel');
      if (!d) return;
      const f = qsa('a[href], button:not([disabled]), input, select, textarea', d).filter((x) => x.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
        e.preventDefault();
        f[0].focus();
      }
    }
  });

  // Category mega menu: click/keyboard toggle (hover handled in CSS).
  const mega = qs('.has-mega');
  if (mega) {
    const btn = qs('button', mega);
    btn.addEventListener('click', () => {
      const open = mega.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', (e) => {
      if (!mega.contains(e.target)) {
        mega.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Header shadow once scrolled.
  const h = qs('.site-header');
  const onScroll = () => h.classList.toggle('is-scrolled', scrollY > 8);
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });
}
