import { categoryBySlug } from '../data/categories.js';
import { pic, productMedia, coverName, photoTag } from './bale-art.js';
import { I } from './icons.js';
import { esc, ksh, priceText, isNew, compact, productUrl, AVAILABILITY } from '../lib/util.js';

/**
 * The one product card used in every grid and rail.
 * @param o {lead: wide photo, rank: position in a ranking, showViews: TikTok views instead of "Video"}
 */
export function productCard(p, o = {}) {
  const cat = categoryBySlug(p.category);
  const av = AVAILABILITY[p.availability] || AVAILABILITY.confirm;
  const url = productUrl(p);
  const soldOut = p.availability === 'sold-out';
  return `<article class="pcard${o.lead ? ' pcard--lead' : ''}">
  <div class="pcard__media">
    ${productMedia(p, { variant: o.lead ? 'main' : 'card' })}${p.images[1] ? pic(p.images[1], { alt: '' }) : ''}
    <span class="pcard__badges">${o.rank ? `<b class="is-rank"><span class="sr-only">Number </span>${o.rank}</b>` : ''}${isNew(p) ? '<b class="is-new">New</b>' : ''}${p.grade ? `<b>${esc(p.grade)}</b>` : ''}</span>
    ${p.video ? `<span class="pcard__video">${I.play}${o.showViews && p.video.views ? `${compact(p.video.views)} views` : 'Video'}</span>` : ''}
    ${photoTag(coverName(p))}
  </div>
  <div class="pcard__body">
    <h3 class="pcard__title"><a href="${url}">${esc(p.name)}</a></h3>
    <p class="pcard__meta"><span>${esc(p.code)}</span> <span>${esc(cat.name)}</span></p>
    <p class="pcard__price">${p.price != null ? `<strong class="price">${ksh(p.price)}</strong>${p.previousPrice ? ` <s class="price-was">${ksh(p.previousPrice)}</s>` : ''}` : p.priceRange ? `<strong class="price price--range">${priceText(p)}</strong>` : '<strong class="price price--ask">Price on request</strong>'}</p>
    ${av.label ? `<p class="avail avail--${av.tone}">${esc(av.label)}</p>` : ''}
    <div class="pcard__actions">
      <a class="pcard__view" href="${url}" aria-label="View ${esc(p.name)}">View bale</a>
      <button class="pcard__add" type="button" data-add="${esc(p.id)}" ${soldOut ? 'disabled' : ''} aria-label="Add ${esc(p.name)} to basket">${I.bag}<span>Add</span></button>
    </div>
  </div>
</article>`;
}
