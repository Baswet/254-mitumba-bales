// New Arrivals. Every section is filled from the catalogue: a bale is "new" when it was posted
// in the last 30 days (isNew), so the page changes by itself when bales are added.
import { mountLayout } from '../components/layout.js';
import { mountCatalogue } from '../components/catalogue-view.js';
import { productCard } from '../components/product-card.js';
import { pic, productMedia, hasPhotos } from '../components/bale-art.js';
import { openVideo } from '../components/video-modal.js';
import { I } from '../components/icons.js';
import { PRODUCTS } from '../data/catalogue.js';
import { CATEGORIES } from '../data/categories.js';
import { MEDIA } from '../data/media.js';
import { VIDEOS } from '../data/videos.js';
import { cutout, cutoutName } from '../data/cutouts.js';
import { categoryUrl, compact, esc, isNew, NEW_WINDOW_DAYS, onSwipe, piecesLabel, priceText, productUrl, qs } from '../lib/util.js';
import { generalLink, productEnquiryLink } from '../lib/whatsapp.js';

mountLayout('new');

const live = PRODUCTS.filter((p) => p.published !== false);
const fresh = live.filter(isNew).sort((a, b) => b.postedAt.localeCompare(a.postedAt));
const withPhoto = fresh.filter(hasPhotos);
const facts = (p) => [piecesLabel(p), priceText(p) || 'Price on request'].filter(Boolean).join(' · ');
const hide = (sel) => (qs(sel).hidden = true);

/* ---------- 1. Introduction: tabs filter the list of new bales ---------- */
const list = mountCatalogue(qs('[data-catalogue]'), {
  products: fresh, defaultSort: 'featured', title: 'Latest bales', emptyText: 'No new bales match these filters.',
});
const freshCats = CATEGORIES.filter((c) => fresh.some((p) => p.category === c.slug));
qs('[data-tabs]').innerHTML = `<a href="new-arrivals.html#latest" data-tab="">View all</a>${freshCats.map((c) => `<a href="new-arrivals.html?category=${c.slug}#latest" data-tab="${c.slug}">${esc(c.name)}</a>`).join('')}`;
qs('[data-new-count]').textContent = `${fresh.length} ${fresh.length === 1 ? 'bale' : 'bales'} posted in the last ${NEW_WINDOW_DAYS} days`;
qs('[data-tabs]').addEventListener('click', (e) => {
  const a = e.target.closest('[data-tab]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  list.setCategory(a.dataset.tab);
  qs('#latest').scrollIntoView();
});

/* ---------- 2. Campaign: the newest bale with its own photo leads ---------- */
const lead = withPhoto[0];
const wide = withPhoto.filter((p) => p !== lead && p.category === 'shoes' && cutoutName(p) !== p.images[0]).sort((a, b) => b.images.length - a.images.length)[0] || withPhoto[1];
const small = withPhoto.find((p) => p !== lead && p !== wide && cutoutName(p));
if (lead && wide) {
  qs('[data-bento]').innerHTML = `
  <a class="bento__tall" href="${productUrl(lead)}">${pic(lead.images[0], { sizes: '(max-width: 760px) 94vw, 480px', eager: true })}
    <span class="bento__card"><b>New arrival</b><i>${I.arrow}</i><span>${esc(lead.name)}<br>${esc(facts(lead))}</span></span></a>
  <a class="bento__wide" href="${productUrl(wide)}">${pic(wide.images[0], { sizes: '(max-width: 760px) 94vw, 860px', eager: true })}<span class="bento__label">${esc(wide.name)}</span></a>
  <a class="bento__cta" href="#latest"><span>Shop new bales</span><i>${I.arrow}</i></a>
  <a class="bento__tile" href="${generalLink('Hello 254 Mitumba Bales, I would like to ask about your new bales.')}" target="_blank" rel="noopener"><small>Have a question?<br>Talk to our team</small><b>WhatsApp</b><em>Ask us</em></a>
  ${small ? `<a class="bento__tile bento__tile--pic" href="${productUrl(small)}"><b>${esc(small.name.replace(/^Creme /, '').replace(/ Bale$/, ''))}</b><i class="ring">${I.plus}</i>${cutout(cutoutName(small), { alt: '' })}</a>` : ''}
  <a class="bento__tile bento__tile--num" href="inside-254.html"><span><b>Inside 254</b><i>${I.arrow}</i><small>Watch our bales being opened and see the store in Gikomba.</small></span></a>`;
} else hide('.bento');

/* ---------- 3. Video showcase: one bale on stage, the rest in the rail ---------- */
const moment = withPhoto.filter(cutoutName).sort((a, b) => (b.video?.views || 0) - (a.video?.views || 0)).find((p) => p.images[0] === cutoutName(p)) || withPhoto[2];
const shows = withPhoto.filter((p) => p.video && p !== moment).sort((a, b) => !!cutoutName(b) - !!cutoutName(a));
const showVideos = shows.map((p) => VIDEOS.find((v) => v.product === p.id)).filter(Boolean);
if (shows.length > 2) {
  const el = qs('[data-stage]');
  let at = 0;
  el.innerHTML = `<div class="vst__in">
    <div class="vst__main" data-main></div>
    <ul class="vst__rail" aria-label="More new bale videos">${shows.map((p, i) => `<li data-i="${i}">
      <span class="vst__n">${String(i + 1).padStart(2, '0')} / ${String(shows.length).padStart(2, '0')}</span><span class="vst__c">${esc(CATEGORIES.find((c) => c.slug === p.category).name)}</span>
      <button type="button" class="vst__pick" data-pick="${i}" aria-label="Show ${esc(p.name)} on the stage">${cutoutName(p) ? cutout(cutoutName(p), { alt: '' }) : productMedia(p, { variant: 'thumb' })}</button>
      <a class="vst__name" href="${productUrl(p)}">${esc(p.name)}</a>
      <span class="vst__price">${priceText(p) || 'Price on request'}</span>
      <button type="button" class="ticket ticket--s" data-play="${p.video.id}" aria-label="Play the video of ${esc(p.name)}">Play</button></li>`).join('')}</ul>
  </div>`;
  const main = qs('[data-main]', el);
  const row = qs('.vst__rail', el);
  const draw = (scroll) => {
    const p = shows[at], cut = cutoutName(p);
    // The two bales behind the front one, out of focus.
    const back = [1, 2, 3].map((n) => shows[(at + n) % shows.length]).filter((x) => x !== p && cutoutName(x)).slice(0, 2);
    main.innerHTML = `
      ${cut ? '<svg class="vst__floor" viewBox="0 0 800 400" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 236C190 262 330 330 420 420L560 420C430 310 230 232 -10 214Z"/></svg>' : ''}
      ${cut ? back.map((b, i) => cutout(cutoutName(b), { alt: '', cls: `vst__back vst__back--${i + 1}` })).join('') : ''}
      ${cut ? cutout(cut, { cls: 'vst__front' }) : `<span class="vst__photo">${pic(p.images[0], { sizes: '420px' })}</span>`}
      <div class="vst__copy">
        <p class="vst__eye">New arrivals · on video</p>
        <h2 class="vst__title">Watch the<br>new bales</h2>
        <p class="vst__text">See the stock before you order. These videos are from the last ${NEW_WINDOW_DAYS} days of posts.</p>
      </div>
      <div class="vst__now">
        <p class="vst__flag">Now showing</p>
        <p class="vst__big" aria-hidden="true">${String(at + 1).padStart(2, '0')}</p>
        <p class="vst__what"><a href="${productUrl(p)}">${esc(p.name)}</a></p>
        <button type="button" class="ticket" data-play="${p.video.id}"><span>${I.play}</span><b>Play the video</b></button>
        <p class="vst__facts">${esc(facts(p))}${p.video.views ? ` · ${compact(p.video.views)} views` : ''}</p>
      </div>
      <div class="vst__toggle"><button type="button" data-step="-1" aria-label="Previous video">${I.back}</button><button type="button" data-step="1" aria-label="Next video">${I.arrow}</button></div>`;
    [...row.children].forEach((li, i) => li.classList.toggle('is-on', i === at));
    if (scroll) {
      const li = row.children[at];
      row.scrollTo({ top: li.offsetTop, left: li.offsetLeft, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  };
  const step = (d) => { at = (at + d + shows.length) % shows.length; draw(true); };
  el.addEventListener('click', (e) => {
    const play = e.target.closest('[data-play]');
    const pick = e.target.closest('[data-pick]');
    const s = e.target.closest('[data-step]');
    if (play) openVideo(play.dataset.play, showVideos);
    if (pick) { at = Number(pick.dataset.pick); draw(); }
    if (s) { step(Number(s.dataset.step)); qs(`[data-step="${s.dataset.step}"]`, main).focus(); }
  });
  onSwipe(main, step);
  draw();
} else hide('[data-stage]');

/* ---------- 4. Categories ---------- */
qs('[data-strip]').innerHTML = CATEGORIES.map((c) => `<a href="${categoryUrl(c.slug)}"><span class="strip7__pic">${pic(c.second && !MEDIA[c.second].stock ? c.second : c.cover, { sizes: '(max-width: 760px) 44vw, 200px', alt: '' })}${MEDIA[c.second && !MEDIA[c.second].stock ? c.second : c.cover].stock ? '<span class="tag">Style photo</span>' : ''}</span><span>${esc(c.name)}</span></a>`).join('');

/* ---------- 6. Bale of the moment ---------- */
if (moment) {
  const cut = cutoutName(moment);
  qs('[data-moment]').innerHTML = `<div class="wrap"><div class="moment__card">
    <div class="moment__copy">
      <p class="moment__eye">Bale of the moment</p>
      <h2>${esc(moment.name)}</h2>
      <p>${esc(moment.description)}</p>
      <div class="moment__btns"><a class="moment__go" href="${productUrl(moment)}">See this bale ${I.arrow}</a>${moment.video ? `<button type="button" class="moment__play" data-mplay>${I.play} Watch the video</button>` : ''}</div>
    </div>
    <div class="moment__pic">${cut ? cutout(cut) : pic(moment.images[0], { sizes: '480px' })}</div>
    <div class="moment__side">
      <p class="moment__price">${priceText(moment) || 'Price on request'}</p>
      ${moment.pieces ? `<p class="moment__lab">In one bale:</p><p class="moment__dots"><span><b>${moment.pieces}</b>${esc(moment.piecesUnit)}</span></p>` : ''}
      <button type="button" class="moment__add" data-add="${esc(moment.id)}">Add to basket</button>
      <a class="moment__wa" href="${productEnquiryLink(moment)}" target="_blank" rel="noopener">${I.whatsapp} Ask on WhatsApp</a>
    </div>
    <p class="moment__line">${esc(moment.grade || '')}<br>Stock is confirmed on WhatsApp</p>
  </div></div>`;
  qs('[data-moment]').addEventListener('click', (e) => { if (e.target.closest('[data-mplay]')) openVideo(moment.video.id, [VIDEOS.find((v) => v.id === moment.video.id)]); });
} else hide('[data-moment]');

/* ---------- 7. More to discover: bales that are not on this page yet ---------- */
const older = live.filter((p) => !isNew(p)).sort((a, b) => hasPhotos(b) - hasPhotos(a) || (b.video?.views || 0) - (a.video?.views || 0)).slice(0, 10);
qs('[data-more-bales]').innerHTML = older.map((p) => productCard(p)).join('');

if (new URLSearchParams(location.search).size) qs('#latest').scrollIntoView({ behavior: 'instant' });
