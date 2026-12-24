// Photo gallery with a full-screen viewer (arrow keys, swipe-free buttons, Escape closes).
import { MEDIA } from '../data/media.js';
import { pic } from './bale-art.js';
import { I } from './icons.js';

/** @param items [{name, caption, cls}] */
export function mountGallery(root, items) {
  root.innerHTML = items
    .map((x, i) => `<button type="button" class="shot ${x.cls || ''}" data-shot="${i}" aria-label="Open photo: ${MEDIA[x.name].alt.replace(/"/g, '&quot;')}">${pic(x.name, { sizes: x.sizes || '(max-width: 760px) 50vw, 33vw' })}${x.caption ? `<span>${x.caption}</span>` : ''}</button>`)
    .join('');
  let at = 0;
  const dlg = document.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.setAttribute('aria-label', 'Photo viewer');
  document.body.append(dlg);
  const draw = () => {
    dlg.innerHTML = `${pic(items[at].name, { sizes: '94vw', eager: true })}
      <p>${items[at].caption || MEDIA[items[at].name].alt} <small>${at + 1} / ${items.length}</small></p>
      <button type="button" class="icon-btn lightbox__x" data-lb="0" aria-label="Close photo">${I.close}</button>
      <button type="button" class="icon-btn lightbox__p" data-lb="-1" aria-label="Previous photo">${I.back}</button>
      <button type="button" class="icon-btn lightbox__n" data-lb="1" aria-label="Next photo">${I.arrow}</button>`;
  };
  const go = (d) => { at = (at + d + items.length) % items.length; draw(); };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-shot]');
    if (!b) return;
    at = Number(b.dataset.shot);
    draw();
    document.body.classList.add('no-scroll');
    dlg.showModal();
  });
  dlg.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lb]');
    if (b) Number(b.dataset.lb) ? go(Number(b.dataset.lb)) : dlg.close();
    else if (e.target === dlg) dlg.close();
  });
  dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
  dlg.addEventListener('close', () => document.body.classList.remove('no-scroll'));
}
