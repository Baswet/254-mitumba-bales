import { categoryBySlug } from '../data/categories.js';
import { productMedia, hasPhotos } from './bale-art.js';
import { I } from './icons.js';
import { esc, ksh, piecesLabel, isNew, compact, productUrl, AVAILABILITY } from '../lib/util.js';
import { productEnquiryLink } from '../lib/whatsapp.js';

export function productCard(p, o = {}) {
  const cat = categoryBySlug(p.category);
  const av = AVAILABILITY[p.availability] || AVAILABILITY.confirm;
  const url = productUrl(p);
  const pcs = piecesLabel(p);
  const soldOut = p.availability === 'sold-out';
  return `<article class="pcard" style="--c-bg:${cat.theme.bg};--c-pop:${cat.theme.pop};--c-deep:${cat.theme.deep}">
  <a class="pcard__media" href="${url}" tabindex="-1" aria-hidden="true">
    ${productMedia(p, { variant: 'card' })}
    <span class="pcard__badges">
      ${isNew(p) ? '<span class="badge badge--new">New</span>' : ''}
      ${p.grade ? `<span class="badge badge--grade">${esc(p.grade)}</span>` : ''}
    </span>
    ${p.video ? `<span class="pcard__video">${I.play}<span>Video${o.showViews !== false && p.video.views ? ` · ${compact(p.video.views)} views` : ''}</span></span>` : ''}
    ${hasPhotos(p) ? '' : '<span class="pcard__illus" title="A photo from our store, not this exact bale">Store photo</span>'}
  </a>
  <div class="pcard__body">
    <p class="pcard__meta"><span class="dot" aria-hidden="true"></span>${esc(cat.name)} <span class="sep">·</span> <span class="code">${esc(p.code)}</span></p>
    <h3 class="pcard__title"><a href="${url}">${esc(p.name)}</a></h3>
    <dl class="pcard__specs">
      <div><dt>Contents</dt><dd>${pcs ? esc(pcs) : 'Ask us'}</dd></div>
      ${p.weightKg ? `<div><dt>Weight</dt><dd>${p.weightKg} kg</dd></div>` : p.sizes ? `<div><dt>Sizes</dt><dd>${esc(p.sizes)}</dd></div>` : `<div><dt>Delivery</dt><dd>${p.advertisedDelivery ? 'Advertised free' : 'Ask us'}</dd></div>`}
    </dl>
    <div class="pcard__price">
      ${p.price != null ? `<strong class="price">${ksh(p.price)}</strong>${p.previousPrice ? `<s class="price-was">${ksh(p.previousPrice)}</s>` : ''}` : '<strong class="price price--ask">Price on request</strong>'}
    </div>
    <p class="avail avail--${av.tone}">${esc(av.label)}</p>
    <div class="pcard__actions">
      <a class="btn btn--dark btn--sm" href="${url}">View bale</a>
      <button class="btn btn--pop btn--sm" type="button" data-add="${esc(p.id)}" ${soldOut ? 'disabled' : ''} aria-label="Add ${esc(p.name)} to basket">${I.bag}<span>Add</span></button>
      <a class="btn btn--wa btn--icon btn--sm" href="${productEnquiryLink(p)}" target="_blank" rel="noopener" aria-label="Ask about ${esc(p.name)} on WhatsApp">${I.whatsapp}</a>
    </div>
  </div>
</article>`;
}
