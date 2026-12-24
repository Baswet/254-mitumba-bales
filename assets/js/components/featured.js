// Home page "Discover our featured bales": one lead bale, four cards, one campaign panel
// and the collection links under them. Prices, pieces and grades come from the catalogue.
// Design blueprint: design-research/featured-bales/README.md
import { PRODUCTS } from '../data/catalogue.js';
import { CATEGORIES } from '../data/categories.js';
import { MEDIA } from '../data/media.js';
import { pic } from './bale-art.js';
import { I } from './icons.js';
import { esc, priceText, productUrl, categoryUrl, qs, qsa } from '../lib/util.js';

// Bale, and its photos in the order they are shown.
const PICKS = [
  ['premium-leather-jackets-bale', ['leather-jackets-tan', 'leather-jackets-mixed', 'leather-jackets-brown']],
  ['super-premium-dresses-bale', ['dresses-print-colour', 'dresses-print-pile']],
  ['unisex-designer-sneakers-bale', ['sneakers-pastel', 'sneakers-shelves', 'sneakers-blue-black']],
  ['creme-ladies-jeans-bale', ['jeans-stack-tags', 'jeans-blue-hanging', 'jeans-tagged-rows']],
  ['kids-canvas-shoes-bale', ['kids-canvas-check', 'kids-canvas-orange', 'kids-canvas-blue']],
];
export const FEATURED = PICKS.map(([id]) => id);
const COLLECTIONS = [
  ['ladies', 'dresses-print-pile'], ['men', 'sweatshirt-black-mustard'], ['kids', 'kids-fleece-rail'], ['shoes', 'kids-sneakers-lilac'],
  ['bags', 'backpack-wall'], ['outerwear', 'college-jackets-rail-2'], ['home-lifestyle', 'bedding-orange'],
];

const badge = (p) => (p.grade ? p.grade.replace(/\s*\((.+)\)/, ' · $1') : CATEGORIES.find((c) => c.slug === p.category).name);
const quantity = (p) => {
  const unit = p.piecesUnit === 'pcs' ? 'pieces' : p.piecesUnit;
  return [p.pieces && `${p.piecesApprox ? 'Approx. ' : p.piecesOver ? 'Over ' : ''}${p.pieces} ${unit}`, p.sizes && `Sizes ${p.sizes.replace(/^sizes?\s*/i, '')}`].filter(Boolean).join(' · ');
};

function card([id, photos], i) {
  const p = PRODUCTS.find((x) => x.id === id && x.published !== false);
  if (!p) return '';
  const sizes = i ? '(max-width: 1000px) 46vw, 330px' : '(max-width: 1000px) 94vw, 380px';
  return `<article class="fb${i ? '' : ' fb--lead'}">
    <div class="fb__media">
      <a class="fb__pics" href="${productUrl(p)}" tabindex="-1" aria-hidden="true">${photos.map((n) => pic(n, { sizes, alt: '' })).join('')}</a>
      <span class="fb__badge">${esc(badge(p))}</span>
      <span class="fb__dots" aria-hidden="true">${photos.map((_, k) => `<i${k ? '' : ' class="is-on"'}></i>`).join('')}</span>
    </div>
    <div class="fb__body">
      ${i ? '' : '<p class="fb__eye">Bale in focus</p>'}
      <h3 class="fb__name"><a href="${productUrl(p)}">${esc(p.name)}</a></h3>
      ${i ? '' : '<p class="fb__say">Tan, brown and black leather, pressed into one bale and ready to hang on your rail.</p>'}
      <p class="fb__qty">${esc(quantity(p))}</p>
      <p class="fb__price">${p.price != null ? `<small>KSh</small> ${p.price.toLocaleString('en-KE')}` : priceText(p) || 'Ask for the price'} <span>per bale</span></p>
      <div class="fb__go">
        <button class="fb__add" type="button" data-add="${esc(p.id)}" aria-label="Add ${esc(p.name)} to basket"><span class="fb__add-a">${I.bag}<span>Add to Basket</span></span><span class="fb__add-b" aria-hidden="true">${I.check}<span>Added</span></span></button>
        ${i ? '' : `<a class="fb__view" href="${productUrl(p)}">View this bale ${I.arrow}</a>`}
      </div>
    </div>
  </article>`;
}

const promo = () => `<a class="fb-promo" href="new-arrivals.html">
    <span class="fb-promo__copy"><strong>Wholesale style. <em>Endless possibilities.</em></strong>
      <span>Rails of jackets, sweatshirts and fresh footwear, chosen for wholesale buyers.</span>
      <b class="fb-promo__cta">Shop new arrivals ${I.arrow}</b></span>
    <span class="fb-promo__a">${pic('college-jackets-rail', { sizes: '(max-width: 1000px) 45vw, 330px', alt: '' })}</span>
    <span class="fb-promo__b">${pic('sweatshirts-rail-2', { sizes: '(max-width: 1000px) 30vw, 200px', alt: '' })}</span>
    <span class="fb-promo__c">${pic('sneakers-blue-black', { sizes: '(max-width: 1000px) 30vw, 200px', alt: '' })}</span>
  </a>`;

export function mountFeatured(el) {
  el.innerHTML = `<div class="wrap">
    <div class="fb-head">
      <div><h2 id="feat-title">Discover our featured bales</h2>
      <p>Selected wholesale fashion, from premium clothing and designer footwear to everyday essentials.</p></div>
      <a class="fb-all" href="shop.html">Shop All Bales ${I.arrow}</a>
    </div>
    <div class="fb-grid">${PICKS.map(card).join('')}${promo()}</div>
    <p class="fb-note">Photos show our own merchandise from recent posts. The mix of styles and colours varies from bale to bale.</p>
    <div class="fb-more">
      <h3>Explore more wholesale collections</h3>
      <ul tabindex="0" aria-label="Collections, scroll sideways on a small screen">${COLLECTIONS.map(([slug, n]) => {
        const c = CATEGORIES.find((x) => x.slug === slug);
        return `<li><a href="${categoryUrl(slug)}">${pic(n, { sizes: '(max-width: 760px) 40vw, 260px', alt: '' })}<span>${esc(c.name)}</span>${MEDIA[n].stock ? '<small>Representative</small>' : ''}</a></li>`;
      }).join('')}</ul>
    </div>
  </div>`;

  // Phones: swipe through a bale's photos; the dots follow. With a mouse, pointing shows the second photo.
  qsa('.fb__media', el).forEach((m) => {
    const strip = qs('.fb__pics', m), dots = qsa('.fb__dots i', m);
    strip.addEventListener('scroll', () => {
      const at = Math.round(strip.scrollLeft / strip.clientWidth);
      dots.forEach((d, k) => d.classList.toggle('is-on', k === at));
    }, { passive: true });
  });
}
