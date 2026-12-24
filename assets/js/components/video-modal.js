// Video cards and the player window. Nothing loads from TikTok until a visitor presses play.
// `orientation: 'landscape'` on a video switches the player to a wide frame; the default is portrait.
import { VIDEOS, videoCategory } from '../data/videos.js';
import { productById } from '../data/catalogue.js';
import { pic } from './bale-art.js';
import { I } from './icons.js';
import { esc, ksh, priceText, compact, formatDate, productUrl } from '../lib/util.js';
import { generalLink, productEnquiryLink } from '../lib/whatsapp.js';

const postUrl = (v) => `https://www.tiktok.com/@254mitumbabales/video/${v.id}`;

export function videoCard(v, o = {}) {
  return `<article class="vcard ${o.big ? 'vcard--big' : ''}">
  <button type="button" class="vcard__btn" data-video="${v.id}" aria-label="Play video: ${esc(v.title)}">
    ${pic(v.cover, { sizes: o.big ? '(max-width: 760px) 90vw, 420px' : '(max-width: 760px) 46vw, 260px', alt: '' })}
    <span class="vcard__play">${I.play}</span>
    <span class="vcard__cat">${esc(videoCategory(v.cat).name)}</span>
    ${v.views ? `<span class="vcard__views">${compact(v.views)} views</span>` : ''}
  </button>
  <h3 class="vcard__title">${esc(v.title)}</h3>
  <p class="vcard__desc">${esc(v.desc)}</p>
</article>`;
}

let dlg, list = VIDEOS, at = 0;

function draw() {
  const v = list[at];
  const p = v.product ? productById(v.product) : null;
  const many = list.length > 1;
  dlg.innerHTML = `<div class="vmodal__in ${v.orientation === 'landscape' ? 'is-landscape' : ''}">
    <div class="vmodal__frame"><iframe src="https://www.tiktok.com/player/v1/${v.id}?autoplay=1&rel=0&description=0" title="${esc(v.title)}" allow="autoplay; fullscreen; encrypted-media" allowfullscreen></iframe></div>
    <div class="vmodal__info">
      <p class="vmodal__cat">${esc(videoCategory(v.cat).name)}</p>
      <h2 class="vmodal__title" id="vm-title">${esc(v.title)}</h2>
      <p>${esc(v.desc)}</p>
      <p class="note">Posted ${formatDate(v.date)}${v.views ? ` · ${compact(v.views)} views` : ''}</p>
      ${p ? `<a class="btn btn--light" href="${productUrl(p)}">See this bale${priceText(p) ? ` · ${priceText(p)}` : ''}</a>` : ''}
      <a class="btn btn--wa" target="_blank" rel="noopener" href="${p ? productEnquiryLink(p) : generalLink(`Hello 254 Mitumba Bales, I watched your video “${v.title}” and would like to know more.`)}">${I.whatsapp} Ask on WhatsApp</a>
      <a class="vmodal__link" href="${postUrl(v)}" target="_blank" rel="noopener">Open on TikTok</a>
      ${many ? `<div class="vmodal__nav"><button type="button" data-vm="-1">${I.back} Previous</button><button type="button" data-vm="1">Next ${I.arrow}</button></div>` : ''}
    </div>
    <button type="button" class="icon-btn vmodal__close" data-vm="0" autofocus aria-label="Close video">${I.close}</button>
  </div>`;
}

// Emptying the window stops the video at once.
function clear() {
  if (dlg.open) return;
  dlg.innerHTML = '';
  document.body.classList.remove('no-scroll');
}
function shut() { dlg.close(); clear(); }

function ensure() {
  if (dlg) return;
  dlg = document.createElement('dialog');
  dlg.className = 'vmodal';
  dlg.setAttribute('aria-labelledby', 'vm-title');
  document.body.append(dlg);
  dlg.addEventListener('click', (e) => {
    const b = e.target.closest('[data-vm]');
    if (b) {
      const d = Number(b.dataset.vm);
      if (!d) return shut();
      at = (at + d + list.length) % list.length;
      draw();
      dlg.querySelector(`[data-vm="${d}"]`).focus();
    } else if (e.target === dlg) shut();
  });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); shut(); }); // Escape key
  dlg.addEventListener('close', clear);
}

export function openVideo(id, from = VIDEOS) {
  ensure();
  list = from.some((v) => v.id === id) ? from : VIDEOS;
  at = Math.max(0, list.findIndex((v) => v.id === id));
  draw();
  document.body.classList.add('no-scroll');
  dlg.showModal();
}

/** Makes every [data-video] button inside `root` open the player. */
export function wireVideos(root, getList = () => VIDEOS) {
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-video]');
    if (b) openVideo(b.dataset.video, getList());
  });
}
