// Draws a colourful bale illustration for products that do not have real photographs yet.
// It is deliberately an illustration (not a fake photo) and the UI labels it as such.
import { categoryBySlug } from '../data/categories.js';

export const ICONS = {
  tshirt: 'M30 20 L42 14 Q50 22 58 14 L70 20 L84 34 L74 44 L68 38 L68 86 L32 86 L32 38 L26 44 L16 34 Z',
  dress: 'M40 12 L60 12 L58 30 L66 40 L82 86 L18 86 L34 40 L42 30 Z',
  onesie: 'M34 14 L46 14 Q50 20 54 14 L66 14 L80 30 L72 38 L66 32 L66 62 L60 86 L54 86 L50 72 L46 86 L40 86 L34 62 L34 32 L28 38 L20 30 Z',
  sneaker: 'M10 62 L13 42 Q24 45 32 39 L44 29 L52 37 Q62 46 80 51 Q91 55 89 66 L89 73 L10 73 Z',
  bag: 'M30 34 Q30 16 50 16 Q70 16 70 34 L76 40 L76 84 Q76 89 71 89 L29 89 Q24 89 24 84 L24 40 Z M39 33 Q39 24 50 24 Q61 24 61 33 Z',
  jacket: 'M36 13 L64 13 L85 28 L87 80 L72 80 L70 47 L69 87 L31 87 L30 47 L28 80 L13 80 L15 28 Z',
  home: 'M50 14 L88 46 L79 46 L79 86 L21 86 L21 46 L12 46 Z',
};

function seeded(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const asterisk = (cx, cy, r, fill, rot) =>
  `<g transform="translate(${cx} ${cy}) rotate(${rot})" fill="${fill}">${[0, 60, 120]
    .map((a) => `<rect x="${-r * 0.16}" y="${-r}" width="${r * 0.32}" height="${r * 2}" rx="${r * 0.16}" transform="rotate(${a})"/>`)
    .join('')}</g>`;

export function iconSvg(name, cls = 'icon-garment') {
  return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><path d="${ICONS[name] || ICONS.tshirt}" fill="currentColor" fill-rule="evenodd"/></svg>`;
}

/**
 * @param {object} p product
 * @param {object} [o]
 * @param {'card'|'hero'|'thumb'} [o.variant]
 * @param {number} [o.seedShift] alternate composition for gallery views
 */
export function baleArt(p, o = {}) {
  const cat = categoryBySlug(p.category) || categoryBySlug('men');
  const t = cat.theme;
  const rnd = seeded(p.code + (o.seedShift || 0));
  const uid = (p.code + (o.seedShift || 0) + (o.variant || '')).replace(/[^a-z0-9]/gi, '');
  const tilt = (rnd() * 6 - 3).toFixed(1);

  // Folded-garment edges: wavy colour bands across the front of the bale.
  let y = 136;
  let bands = '';
  while (y < 420) {
    const h = 12 + rnd() * 20;
    const c = t.bands[Math.floor(rnd() * t.bands.length)];
    const w1 = 4 + rnd() * 7;
    const w2 = 4 + rnd() * 7;
    bands += `<path d="M60 ${y} Q120 ${y - w1} 180 ${y} T300 ${y} T420 ${y} L420 ${y + h + 2} Q360 ${y + h - w2} 300 ${y + h + 2} T180 ${y + h + 2} T60 ${y + h + 2} Z" fill="${c}"/>`;
    y += h;
  }

  const decoX = rnd() > 0.5 ? 340 : 62;
  const iconRight = decoX < 200;
  const view = o.seedShift === 1 ? 'scale(1.18) translate(-34 -40)' : o.seedShift === 2 ? 'rotate(-8 200 260)' : '';

  return `<svg class="bale-art" viewBox="0 0 400 500" role="img" aria-label="Illustration of the ${p.name.replace(/"/g, '')}" preserveAspectRatio="xMidYMid slice">
  <defs>
    <clipPath id="f${uid}"><rect x="70" y="126" width="252" height="290" rx="22"/></clipPath>
    <linearGradient id="s${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
  </defs>
  <rect width="400" height="500" fill="${t.bg}"/>
  <circle cx="${decoX}" cy="${80 + rnd() * 40}" r="${90 + rnd() * 40}" fill="${t.pop}" opacity=".9"/>
  ${asterisk(iconRight ? 330 : 70, 440, 34, t.deep, rnd() * 60)}
  <path d="M-10 ${360 + rnd() * 40} Q90 ${330 + rnd() * 30} 160 ${400 + rnd() * 20}" stroke="${t.deep}" stroke-width="14" fill="none" stroke-linecap="round" opacity=".35"/>
  <g transform="${view}">
    <ellipse cx="205" cy="438" rx="160" ry="20" fill="${t.ink}" opacity=".22"/>
    <g transform="rotate(${tilt} 200 270)">
      <polygon points="322,126 352,98 352,384 322,416" fill="${t.deep}"/>
      <polygon points="70,126 100,98 352,98 322,126" fill="${t.pop}"/>
      <polygon points="70,126 100,98 352,98 322,126" fill="#fff" opacity=".35"/>
      <g clip-path="url(#f${uid})"><rect x="60" y="120" width="280" height="310" fill="${t.bands[0]}"/>${bands}</g>
      <rect x="70" y="126" width="252" height="290" rx="22" fill="url(#s${uid})"/>
      <rect x="70" y="126" width="252" height="290" rx="22" fill="none" stroke="${t.ink}" stroke-opacity=".25" stroke-width="3"/>
      <g fill="${t.ink}" opacity=".85">
        <rect x="122" y="118" width="15" height="306" rx="4"/><rect x="255" y="118" width="15" height="306" rx="4"/>
        <polygon points="137,118 167,92 182,92 152,118" /><polygon points="270,118 300,92 315,92 285,118"/>
      </g>
      <g transform="translate(${iconRight ? 232 : 84} 300) rotate(${iconRight ? 6 : -6})">
        <rect width="96" height="62" rx="10" fill="#fff" stroke="${t.ink}" stroke-opacity=".2"/>
        <circle cx="14" cy="14" r="5" fill="${t.bg}" stroke="${t.ink}" stroke-opacity=".3"/>
        <text x="48" y="32" text-anchor="middle" font-family="Archivo, Arial, sans-serif" font-weight="800" font-size="13" fill="${t.ink}">${p.code}</text>
        <text x="48" y="50" text-anchor="middle" font-family="DM Sans, Arial, sans-serif" font-size="10.5" fill="${t.ink}" opacity=".75">${p.pieces ? (p.piecesApprox ? '~' : '') + p.pieces + ' ' + p.piecesUnit : '254 BALES'}</text>
      </g>
    </g>
  </g>
  ${o.variant === 'hero' ? `<g transform="translate(${iconRight ? 286 : 26} 22)">
    <circle cx="44" cy="44" r="44" fill="${t.ink}"/>
    <g transform="translate(14 14) scale(.6)" fill="#fff"><path d="${ICONS[cat.icon]}" fill-rule="evenodd"/></g>
  </g>` : ''}
</svg>`;
}

/** Image for a product: the real photo when one exists, otherwise the illustration. */
export function productMedia(p, o = {}) {
  const img = p.images?.[o.index || 0];
  if (img) {
    const src = typeof img === 'string' ? img : img.src;
    const alt = (typeof img === 'object' && img.alt) || `${p.name} (${p.code})`;
    return `<img src="${src}" alt="${alt.replace(/"/g, '&quot;')}" loading="${o.eager ? 'eager' : 'lazy'}" decoding="async" width="800" height="1000">`;
  }
  return baleArt(p, { variant: o.variant, seedShift: o.index || 0 });
}

export const hasPhotos = (p) => Array.isArray(p.images) && p.images.length > 0;
