import { mountLayout } from '../components/layout.js';
import { productCard } from '../components/product-card.js';
import { baleArt, iconSvg } from '../components/bale-art.js';
import { I } from '../components/icons.js';
import { PRODUCTS } from '../data/catalogue.js';
import { CATEGORIES, categoryBySlug } from '../data/categories.js';
import { BUSINESS } from '../data/business.js';
import { esc, ksh, isNew, compact, qs, qsa, productUrl, categoryUrl, tiktokUrl, formatDate } from '../lib/util.js';
import { generalLink } from '../lib/whatsapp.js';

mountLayout('home');

const live = PRODUCTS.filter((p) => p.published !== false);
const byViews = [...live].sort((a, b) => (b.video?.views || 0) - (a.video?.views || 0));
const newest = [...live].filter(isNew).sort((a, b) => b.postedAt.localeCompare(a.postedAt));
const featured = live.filter((p) => p.featured);

qsa('[data-wa-general]').forEach((a) => (a.href = generalLink()));

// Hero: three priced, featured bales.
const heroPicks = ['creme-ladies-jeans-bale', 'unisex-designer-sneakers-bale', 'premium-children-tshirts-bale'].map((id) => live.find((p) => p.id === id)).filter(Boolean);
const heroCls = ['hero__card--main', 'hero__card--b', 'hero__card--c'];
qs('[data-hero-stack]').innerHTML = heroPicks
  .map((p, i) => `<a class="hero__card ${heroCls[i]}" href="${productUrl(p)}">${baleArt(p, { variant: 'hero' })}
    <span class="hero__card-tag"><span>${esc(p.name.replace(' Bale', ''))}</span><b>${p.price ? ksh(p.price) : 'Ask'}</b></span></a>`)
  .join('');

qs('[data-hero-proof]').innerHTML = `
  <span>${I.tiktok} ${BUSINESS.tiktokStats.followers} TikTok followers</span>
  <span>${I.pin} ${BUSINESS.location.market}, Nairobi</span>`;

qs('[data-strip]').innerHTML = [
  [I.grid, 'Sold by the bale', 'Wholesale stock for resellers'],
  [I.play, 'Bale videos', 'Watch the opening before you buy'],
  [I.whatsapp, 'Order on WhatsApp', 'Your message names the exact bale'],
  [I.pin, 'Platinum 7, Gikomba', '3rd floor, Room T4'],
]
  .map(([i, a, b]) => `<div class="strip__item">${i}<span><strong>${a}</strong>${b}</span></div>`)
  .join('');

// Categories: the six main categories with real counts. Categories with no bales listed yet still link
// to their page, which explains that and offers a WhatsApp enquiry.
const order = ['ladies', 'kids', 'shoes', 'bags', 'men', 'outerwear', 'home-lifestyle'];
qs('[data-cats]').innerHTML = order
  .map((slug) => {
    const c = categoryBySlug(slug);
    const n = live.filter((p) => p.category === slug).length;
    return `<a class="cat-tile" href="${categoryUrl(slug)}" style="--c-bg:${c.theme.bg};--c-ink:${c.theme.ink};--c-pop:${c.theme.pop}">
      <span class="cat-tile__icon">${iconSvg(c.icon)}</span>
      <span><span class="cat-tile__name">${esc(c.name)}</span><p class="cat-tile__blurb">${esc(c.blurb)}</p></span>
      <span class="cat-tile__foot"><span class="cat-tile__go">${I.arrow}</span><span class="cat-tile__count">${n ? `${n} bale${n > 1 ? 's' : ''}` : 'Ask us'}</span></span>
    </a>`;
  })
  .join('');

qs('[data-new-rail]').innerHTML = newest.slice(0, 8).map((p) => productCard(p)).join('');

const promoPicks = [live.find((p) => p.id === 'premium-puff-jackets-bale'), live.find((p) => p.id === 'premium-schoolbags-bale')].filter(Boolean);
qs('[data-promo-cards]').innerHTML = promoPicks.map((p) => `<div class="promo__card">${baleArt(p)}</div>`).join('');

qs('[data-featured]').innerHTML = featured.slice(0, 8).map((p) => productCard(p)).join('');
qs('[data-popular]').innerHTML = byViews.slice(0, 4).map((p) => productCard(p)).join('');

const L = BUSINESS.location;
qs('[data-trust]').innerHTML = `
  <div class="fact"><strong>${BUSINESS.tiktokStats.followers}</strong><span>TikTok followers</span><small>as of ${BUSINESS.tiktokStats.asOf}</small></div>
  <div class="fact"><strong>${BUSINESS.tiktokStats.likes}</strong><span>TikTok likes</span><small>as of ${BUSINESS.tiktokStats.asOf}</small></div>
  <div class="fact fact--wide">${I.pin}<span><b>${L.building}</b><br>${L.market}, ${L.city}</span></div>
  <div class="fact fact--wide">${I.phone}<span><b><a href="tel:${BUSINESS.phoneTel}" style="text-decoration:none">${BUSINESS.phoneDisplay}</a></b><br>Call, text or WhatsApp</span></div>`;

qs('[data-tt]').innerHTML = byViews
  .slice(0, 4)
  .map((p) => `<a class="tt-tile" href="${tiktokUrl(p)}" target="_blank" rel="noopener" aria-label="Watch the ${esc(p.name)} video on TikTok">
    ${baleArt(p, { seedShift: 2 })}
    <span class="tt-tile__play">${I.play}</span>
    <span class="tt-tile__over"><span>${esc(p.name)}</span><span>${compact(p.video.views)} views · ${formatDate(p.postedAt)}</span></span>
  </a>`)
  .join('');
