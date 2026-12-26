import { pic, productMedia, coverName, photoTag } from './bale-art.js';
import { ratingLine } from './rating.js';
import { quantityLabel } from '../lib/quantity.js';
import { I } from './icons.js';
import { esc, ksh, priceText, isEstimate, isNew, compact, productUrl, AVAILABILITY } from '../lib/util.js';

// A saving is shown only when both the earlier and the current price are recorded, and the earlier one was higher.
export const wasMore = (p) => p.price != null && p.previousPrice > p.price;

/**
 * The one product card used in every grid and rail: photo, name, rating, items in the bale and weight, price, cart button.
 * The whole card opens the bale. Sizes and reasoning: research/jumia-compact/README.md
 * @param o {rank: position in a ranking, showViews: one more line with the video's views}
 */
export function productCard(p, o = {}) {
  const av = AVAILABILITY[p.availability] || AVAILABILITY.confirm;
  const soldOut = p.availability === 'sold-out';
  // How many items are inside always comes first; the weight follows when it is known ("~" marks an estimated weight).
  const facts = [quantityLabel(p), p.weightKg && `${isEstimate(p, 'weightKg') ? '~' : ''}${p.weightKg} kg`].filter(Boolean);
  const badge = o.rank ? `<b class="is-rank"><span class="sr-only">Number </span>${o.rank}</b>` : wasMore(p) ? `<b class="is-off">Save ${ksh(p.previousPrice - p.price)}</b>` : isNew(p) ? '<b class="is-new">New</b>' : '';
  return `<article class="pcard">
  <div class="pcard__media">
    ${productMedia(p, { variant: 'card' })}${p.images[1] ? pic(p.images[1], { alt: '', sizes: '200px' }) : ''}
    <span class="pcard__badges">${badge}${p.grade ? `<b class="is-grade">${esc(p.grade)}</b>` : ''}</span>
    ${p.video ? `<button type="button" class="pcard__video" data-video="${esc(p.video.id)}" aria-label="Watch the ${esc(p.name)} video">${I.play}</button>` : ''}
    ${photoTag(coverName(p))}
  </div>
  <div class="pcard__body">
    <h3 class="pcard__title"><a href="${productUrl(p)}">${esc(p.name)}</a></h3>
    ${ratingLine(p)}
    <p class="pcard__meta pcard__qty" title="${esc(quantityLabel(p, true))}"><b>${esc(facts[0])}</b>${facts[1] ? ` · ${facts[1]}` : ''}</p>
    ${o.showViews && p.video?.views ? `<p class="pcard__meta">${compact(p.video.views)} video views</p>` : ''}
    <div class="pcard__buy">
      <p class="pcard__price">${priceText(p) ? `<strong class="price${p.price == null ? ' price--range' : ''}">${priceText(p)}</strong><small>${wasMore(p) ? `<s class="price-was">${ksh(p.previousPrice)}</s> ` : ''}per bale${isEstimate(p) ? ', to confirm' : ''}</small>` : '<strong class="price price--ask">Ask for the price</strong><small>per bale</small>'}${av.label ? `<small class="avail avail--${av.tone}">${esc(av.label)}</small>` : ''}</p>
      <button class="pcard__add" type="button" data-add="${esc(p.id)}" ${soldOut ? 'disabled' : ''} aria-label="Add ${esc(p.name)} to basket" title="Add to basket">${I.cart}${I.check}</button>
    </div>
  </div>
</article>`;
}
