// Every review of one bale, with sorting, a star filter and "show more". Opened from "See all" on the bale page.
import { mountLayout } from '../components/layout.js';
import { mountFeedback } from '../components/feedback.js';
import { productMedia } from '../components/bale-art.js';
import { setMeta } from '../components/page-bits.js';
import { productById } from '../data/catalogue.js';
import { esc, isEstimate, priceText, productUrl, qs } from '../lib/util.js';

mountLayout('shop');
const root = qs('[data-reviews]');
const p = productById(new URLSearchParams(location.search).get('id'));
if (!p || p.published === false) {
  root.innerHTML = '<div class="empty empty--wide"><h1 class="h-card">We could not find that bale.</h1><div class="empty__actions"><a class="btn btn--dark" href="shop.html">Browse all bales</a></div></div>';
} else {
  setMeta(`Reviews of ${p.name} | 254 Mitumba Bales`, `Ratings and customer reviews of the ${p.name} from 254 Mitumba Bales, Gikomba.`);
  root.innerHTML = `<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="${productUrl(p)}">${esc(p.name)}</a><span aria-hidden="true">/</span><span aria-current="page">Reviews</span></nav>
  <div class="rv-bale">${productMedia(p, { variant: 'thumb' })}<p><b>${esc(p.name)}</b><span>${priceText(p) ? `${priceText(p)} per bale${isEstimate(p) ? ', to confirm' : ''}` : 'Ask for the price'}</span></p><a class="btn btn--red" href="${productUrl(p)}">View bale</a></div>
  <section class="fb-box" aria-labelledby="fb-title" data-feedback></section>`;
  mountFeedback(qs('[data-feedback]', root), p, { full: true, heading: 'h1' });
}
