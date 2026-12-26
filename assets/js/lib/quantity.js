// How many items are in a bale. Every page, the basket and every WhatsApp message read it from here.
//   quantity = { typical, min, max, unit, status, either }
//   status   confirmed    counted for this bale by the business
//            approximate  about this many: the business said "about", or it is an estimate from Kenyan wholesale listings
//            varies       the contents differ a lot from bale to bale; min and max, when known, are only a guide
//   either   the bale comes in two sizes: min or max
export const UNITS = { pcs: ['piece', 'pieces'], pairs: ['pair', 'pairs'], sets: ['set', 'sets'], rolls: ['roll', 'rolls'] };
export const QUANTITY_STATUS = ['confirmed', 'approximate', 'varies'];
const nf = (n) => n.toLocaleString('en-KE');

/** The quantity of a catalogue record: set in the bale editor, or read from the record's own piece fields. */
export function quantityOf(p) {
  if (p.quantity) return p.quantity;
  const unit = p.piecesUnit || 'pcs';
  if (p.piecesRange) return { typical: null, min: p.piecesRange[0], max: p.piecesRange[1], unit, status: 'approximate', either: true };
  if (p.pieces == null) return { typical: null, min: null, max: null, unit, status: 'varies' };
  if (p.piecesTo) return { typical: Math.round((p.pieces + p.piecesTo) / 2), min: p.pieces, max: p.piecesTo, unit, status: p.piecesVary ? 'varies' : 'approximate' };
  return { typical: p.pieces, min: p.pieces, max: p.piecesOver ? null : p.pieces, unit, status: p.piecesApprox ? 'approximate' : 'confirmed', over: !!p.piecesOver };
}

/** @param long false: "Approx. 200 pcs" for cards; true: "Approximately 200 pieces" for pages and messages */
export function quantityLabel(p, long = false) {
  const q = p.quantity, one = q.typical === 1 && q.min === q.max, u = long ? UNITS[q.unit][one ? 0 : 1] : q.unit;
  const range = q.min && q.max && q.min !== q.max;
  if (q.status === 'varies') return range ? (long ? `Quantity varies by bale, typically ${nf(q.min)}–${nf(q.max)} ${u}` : `Varies, ${nf(q.min)}–${nf(q.max)} ${u}`) : long ? 'Quantity varies by bale' : 'Quantity varies';
  if (q.either) return `${long ? 'Approximately' : 'Approx.'} ${nf(q.min)} or ${nf(q.max)} ${u}`;
  if (range) return q.status === 'confirmed' ? `${nf(q.min)}–${nf(q.max)} ${u}` : `${long ? 'Typically' : 'Approx.'} ${nf(q.min)}–${nf(q.max)} ${u}`;
  if (q.over) return `Over ${nf(q.min)} ${u}`;
  const n = q.typical ?? q.min ?? q.max;
  return n == null ? (long ? 'Quantity varies by bale' : 'Quantity varies') : `${q.status === 'approximate' ? (long ? 'Approximately ' : 'Approx. ') : ''}${nf(n)} ${u}`;
}

/** Whether the number is only a guide, so pages can say so. */
export const isGuide = (p) => p.quantity.status !== 'confirmed';

/** All the items in an order: [{unit, min, max, guide}]. Bales whose count varies without a range are named in `open`. */
export function orderQuantity(lines) {
  const by = {}; let open = 0;
  for (const { product: p, qty } of lines) {
    const q = p.quantity, lo = q.min ?? q.typical, hi = q.max ?? q.typical ?? lo;
    if (lo == null) { open += 1; continue; }
    const t = (by[q.unit] ||= { unit: q.unit, min: 0, max: 0, guide: false });
    t.min += lo * qty; t.max += hi * qty; t.guide ||= isGuide(p) || !!q.over;
  }
  return { sums: Object.values(by), open };
}
export function orderQuantityText(lines) {
  const { sums, open } = orderQuantity(lines);
  const text = sums.map((t) => `${t.guide ? 'about ' : ''}${t.min === t.max ? nf(t.min) : `${nf(t.min)}–${nf(t.max)}`} ${UNITS[t.unit][t.max === 1 ? 0 : 1]}`).join(' and ');
  return text && open ? `${text}, plus ${open} bale type${open > 1 ? 's' : ''} with a varying count` : text;
}
