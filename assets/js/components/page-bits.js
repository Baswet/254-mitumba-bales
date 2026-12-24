import { CATEGORIES } from '../data/categories.js';
import { PRODUCTS } from '../data/catalogue.js';
import { iconSvg, pic, coverName } from './bale-art.js';
import { esc, categoryUrl, qs } from '../lib/util.js';

export function renderCatStrip(el, active) {
  if (!el) return;
  el.innerHTML = `<a href="shop.html" style="--c-bg:#fff;--c-ink:var(--ink)" ${!active ? 'aria-current="page"' : ''}><span style="font-size:18px;padding-left:6px">✱</span>All bales</a>` +
    CATEGORIES.map((c) => `<a href="${categoryUrl(c.slug)}" style="--c-bg:${c.theme.bg};--c-ink:${c.theme.ink}" ${active === c.slug ? 'aria-current="page"' : ''}>${iconSvg(c.icon)}${esc(c.name)}</a>`).join('');
}

/** Two tilted bale photos for compact page heroes. */
export function renderHeroArt(el, ids) {
  if (!el) return;
  const ps = ids.map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean);
  el.innerHTML = ps
    .map((p, i) => `<div class="tilt" style="position:absolute;width:${i ? 150 : 180}px;aspect-ratio:4/5;border-radius:20px;overflow:hidden;box-shadow:var(--shadow-lg);${i ? 'right:0;top:46%;transform:rotate(8deg)' : 'right:150px;top:4%;transform:rotate(-6deg)'}">${pic(coverName(p), { sizes: '180px', alt: '' })}</div>`)
    .join('');
}

export function setMeta(title, description) {
  document.title = title;
  let m = qs('meta[name="description"]');
  if (m) m.content = description;
}
