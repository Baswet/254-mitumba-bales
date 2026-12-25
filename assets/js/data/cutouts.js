// Our own product photos with the background taken away, for New Arrivals and About.
// Key = photo name in data/media.js. Files: assets/images/cutouts/<name>.webp
export const CUTOUTS = {
  'sneakers-blue-hand': { w: 658, h: 800, alt: 'Pair of blue high-top sneakers' },
  'kids-jeans-pink': { w: 462, h: 781, alt: 'Pink kids jeans with paint splashes' },
  'sneakers-maroon-hand': { w: 694, h: 676, alt: 'Hand holding a pair of maroon sneakers' },
  'man-standing': { w: 514, h: 1460, alt: 'Man in a printed Hawaii shirt' },
  'man-dinner-jacket': { w: 900, h: 1337, alt: 'Man in a black dinner jacket and bow tie' },
  'kids-sneakers-pink': { w: 609, h: 660, alt: 'Pair of pink kids sneakers' },
};

export const cutoutName = (p) => p.images.find((n) => CUTOUTS[n]);
export const cutout = (name, o = {}) => {
  const c = CUTOUTS[name];
  return `<img src="assets/images/cutouts/${name}.webp" width="${c.w}" height="${c.h}" alt="${o.alt ?? c.alt}" loading="lazy" decoding="async"${o.cls ? ` class="${o.cls}"` : ''}>`;
};
