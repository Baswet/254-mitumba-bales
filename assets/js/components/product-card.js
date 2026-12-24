import { categoryBySlug } from '../data/categories.js';
import { productMedia, hasPhotos } from './bale-art.js';
import { I } from './icons.js';
import { esc, ksh, priceText, piecesLabel, isNew, compact, formatDate, productUrl, AVAILABILITY } from '../lib/util.js';
import { productEnquiryLink } from '../lib/whatsapp.js';

/** @param o {lead: larger card, date: show the posting date, showViews} */
export function productCard(p, o = {}) {
  const cat = categoryBySlug(p.category);
  const av = AVAILABILITY[p.availability] || AVAILABILITY.confirm;
  const url = productUrl(p);
  const facts = [piecesLabel(p), p.weightKg && `${p.weightKg} kg`, p.sizes].filter(Boolean).join(' · ');
  const soldOut = p.availability === 'sold-out';
  return `<article class="pcard${o.lead ? ' pcard--lead' : ''}">
  <a class="pcard__media" href="${url}" tabindex="-1" aria-hidden="true">
    ${isNew(p) ? '<span class="pcard__new">New</span>' : ''}
    ${productMedia(p, { variant: o.lead ? 'main' : 'card' })}
    ${p.video ? `<span class="pcard__video">${I.play}${o.showViews !== false && p.video.views ? `${compact(p.video.views)} views` : 'Video'}</span>` : ''}
    ${hasPhotos(p) ? '' : '<span class="tag" title="A photo from our store, not this exact bale">Store photo</span>'}
  </a>
  <div class="pcard__body">
    <p class="pcard__meta">${o.date ? `<strong>${formatDate(p.postedAt)}</strong>` : isNew(p) ? '<strong>New</strong>' : ''}<span>${esc(p.grade || cat.name)}</span></p>
    <h3 class="pcard__title"><a href="${url}">${esc(p.name)}</a></h3>
    <p class="pcard__facts">${facts ? esc(facts) : 'Ask us for the piece count'}</p>
    <p class="pcard__price">${p.price != null ? `<strong class="price">${ksh(p.price)}</strong>${p.previousPrice ? ` <s class="price-was">${ksh(p.previousPrice)}</s>` : ''}` : `<strong class="price ${p.priceRange ? '' : 'price--ask'}">${priceText(p) || 'Price on request'}</strong>`}</p>
    <p class="avail avail--${av.tone}">${esc(av.label)}</p>
    <div class="pcard__actions">
      <button class="btn btn--sm" type="button" data-add="${esc(p.id)}" ${soldOut ? 'disabled' : ''} aria-label="Add ${esc(p.name)} to basket"><span class="pcard__plus" aria-hidden="true">${I.plus}</span><span class="pcard__add">Add <span>to basket</span></span></button>
      <a class="btn btn--wa btn--sm btn--icon" href="${productEnquiryLink(p)}" target="_blank" rel="noopener" aria-label="Ask about ${esc(p.name)} on WhatsApp">${I.whatsapp}</a>
    </div>
  </div>
</article>`;
}
