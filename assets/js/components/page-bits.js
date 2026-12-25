import { MEDIA } from '../data/media.js';
import { pic } from './bale-art.js';
import { qs } from '../lib/util.js';

/** Edge-to-edge photos on the right of a page heading. */
export function renderHeroArt(el, names) {
  if (!el) return;
  el.innerHTML = names
    .map((n) => `<div>${pic(n, { sizes: `(max-width: 900px) ${Math.round(100 / names.length)}vw, ${Math.round(56 / names.length)}vw`, alt: '', eager: true })}${MEDIA[n].stock ? '<span class="tag">Representative</span>' : ''}</div>`)
    .join('');
}

export function setMeta(title, description) {
  document.title = title;
  let m = qs('meta[name="description"]');
  if (m) m.content = description;
}
