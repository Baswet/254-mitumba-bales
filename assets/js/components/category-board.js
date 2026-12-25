// Quick links into a category ("Dresses", "Jeans"…), worked out from the catalogue.
import { PRODUCTS } from '../data/catalogue.js';
import { matchesQuery } from './catalogue-view.js';
import { esc, categoryUrl } from '../lib/util.js';

const inCategory = (slug) => PRODUCTS.filter((p) => p.published !== false && p.category === slug);

/** Quick links into a category. A link is left out when it would find nothing. */
export function quickLinks(c) {
  const list = inCategory(c.slug);
  return (c.lines || [])
    .filter(([, q]) => list.some((p) => matchesQuery(p, q)))
    .map(([label, q]) => `<a href="${categoryUrl(c.slug)}&q=${encodeURIComponent(q)}">${esc(label)}</a>`)
    .join('');
}
