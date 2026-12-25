// Video cards and the player window. The window holds one video: the one that was pressed. No queue, no suggestions.
// `orientation: 'landscape'` on a video switches the player to a wide frame; the default is portrait.
import { VIDEOS, videoCategory } from '../data/videos.js';
import { productById } from '../data/catalogue.js';
import { pic } from './bale-art.js';
import { playBale } from './bale-player.js';
import { I } from './icons.js';
import { esc, ksh, priceText, compact, formatDate, productUrl } from '../lib/util.js';
import { generalLink, productEnquiryLink } from '../lib/whatsapp.js';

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

let dlg, player;

function draw(v) {
  const p = v.product ? productById(v.product) : null;
  dlg.innerHTML = `<div class="vmodal__in ${v.orientation === 'landscape' ? 'is-landscape' : ''}">
    <div class="vmodal__frame" data-vm-frame></div>
    <div class="vmodal__info">
      <p class="vmodal__cat">${esc(videoCategory(v.cat).name)}</p>
      <h2 class="vmodal__title" id="vm-title">${esc(v.title)}</h2>
      <p>${esc(v.desc)}</p>
      <p class="note">Posted ${formatDate(v.date)}${v.views ? ` · ${compact(v.views)} views` : ''}</p>
      ${p ? `<a class="btn btn--light" href="${productUrl(p)}">See this bale${priceText(p) ? ` · ${priceText(p)}` : ''}</a>` : ''}
      <a class="btn btn--wa" target="_blank" rel="noopener" href="${p ? productEnquiryLink(p) : generalLink(`Hello 254 Mitumba Bales, I watched your video “${v.title}” and would like to know more.`)}">${I.whatsapp} Ask on WhatsApp</a>
    </div>
    <button type="button" class="icon-btn vmodal__close" data-vm="0" autofocus aria-label="Close video">${I.close}</button>
  </div>`;
  player = playBale(dlg.querySelector('[data-vm-frame]'), { file: v.file, sound: v.sound, title: v.title, poster: pic(v.cover, { sizes: '460px', alt: '', eager: true }) });
}

// Emptying the window stops the video at once.
function clear() {
  if (dlg.open) return;
  player?.stop();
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
    if (e.target.closest('[data-vm]') || e.target === dlg) shut();
  });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); shut(); }); // Escape key
  dlg.addEventListener('close', clear);
}

/** Opens one video by its id. */
export function openVideo(id) {
  const v = VIDEOS.find((x) => x.id === id);
  if (!v) return;
  ensure();
  draw(v);
  document.body.classList.add('no-scroll');
  dlg.showModal();
}

/** Makes every [data-video] button on the page open its own video. Called once, by mountLayout. */
export function wireVideos() {
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-video]');
    if (b) openVideo(b.dataset.video);
  });
}
