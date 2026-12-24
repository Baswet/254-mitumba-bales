import { categoryBySlug } from '../data/categories.js';
import { pic, productMedia, coverName, photoTag } from './bale-art.js';
import { I } from './icons.js';
import { esc, ksh, priceText, piecesLabel, isNew, compact, formatDate, productUrl, AVAILABILITY } from '../lib/util.js';

/** @param o {lead: larger card, date: show the posting date, showViews} */
export function productCard(p, o = {}) {
  const cat = categoryBySlug(p.category);
  const av = AVAILABILITY[p.availability] || AVAILABILITY.confirm;
  const url = productUrl(p);
  const facts = [piecesLabel(p), p.weightKg && `${p.weightKg} kg`, p.sizes].filter(Boolean).join(' · ');
  const soldOut = p.availability === 'sold-out';
  return `<article class="pcard${o.lead ? ' pcard--lead' : ''}">
  <a class="pcard__media" href="${url}" tabindex="-1" aria-hidden="true">
    ${productMedia(p, { variant: o.lead ? 'main' : 'card' })}${p.images[1] ? pic(p.images[1], { alt: '' }) : ''}
    <span class="pcard__badges">${isNew(p) ? '<b class="is-new">New</b>' : ''}${p.grade ? `<b>${esc(p.grade)}</b>` : ''}</span>
    ${p.video ? `<span class="pcard__video">${I.play}${o.showViews && p.video.views ? `${compact(p.video.views)} views` : 'Video'}</span>` : ''}
    ${photoTag(coverName(p))}
  </a>
  <div class="pcard__body">
    <p class="pcard__meta">${o.date ? formatDate(p.postedAt) : `<span>${esc(cat.name)}</span><span>${esc(p.code)}</span>`}</p>
    <h3 class="pcard__title"><a href="${url}">${esc(p.name)}</a></h3>
    <p class="pcard__facts">${facts ? esc(facts) : 'Quantity on enquiry'}</p>
    <p class="pcard__price">${p.price != null ? `<strong class="price">${ksh(p.price)}</strong>${p.previousPrice ? ` <s class="price-was">${ksh(p.previousPrice)}</s>` : ''} <span>per bale</span>` : p.priceRange ? `<strong class="price price--range">${priceText(p)}</strong> <span>per bale</span>` : '<strong class="price price--ask">Price on request</strong>'}</p>
    ${av.label ? `<p class="avail avail--${av.tone}">${esc(av.label)}</p>` : ''}
    <div class="pcard__actions">
      <a class="btn btn--sm pcard__view" href="${url}" aria-label="View ${esc(p.name)}">View bale</a>
      <button class="btn btn--sm pcard__add" type="button" data-add="${esc(p.id)}" ${soldOut ? 'disabled' : ''} aria-label="Add ${esc(p.name)} to basket">${I.bag}<span>Add</span></button>
    </div>
  </div>
</article>`;
}
