// Builds WhatsApp links that always name the exact bale(s) being discussed.
import { BUSINESS } from '../data/business.js';
import { isEstimate, ksh, priceText } from './util.js';
import { isGuide, orderQuantityText, quantityLabel } from './quantity.js';

const link = (text) => `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(text)}`;

// The public address, used when the site is being viewed on this computer, so every message carries a working link.
const LIVE = 'https://baswet.github.io/254-mitumba-bales/';
export const pageUrl = (p) => {
  const here = /^https?:$/.test(location.protocol) && !/^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname) ? location.href : LIVE;
  return new URL(`product.html?id=${encodeURIComponent(p.id)}`, here).href;
};

const productLines = (p, qty) =>
  [
    `• ${p.name}`,
    `  Price: ${priceText(p) ? priceText(p) + ' per bale' + (isEstimate(p) ? ' (estimated price on your website, please confirm)' : '') : 'please quote'}`,
    `  In each bale: ${quantityLabel(p, true)}${isGuide(p) ? ' (estimate, please confirm)' : ''}`,
    `  Number of bales: ${qty}`,
    p.price != null && qty > 1 ? `  Total for ${qty} bales: ${ksh(p.price * qty)}` : null,
  ]
    .filter(Boolean)
    .join('\n');

const OPENING = { order: 'I would like to order or ask about this bale:', stock: 'please confirm if this bale is available today:', delivery: 'I would like to ask about delivery for this bale:' };
const QUESTION = { order: 'Is it available, and what is the delivery arrangement?', stock: 'Is it in stock, and is the price the same?', delivery: 'How do you deliver, how long does it take and what does it cost? My town is: ' };

/** @param about order | stock | delivery: what the customer pressed */
export function productEnquiryLink(p, qty = 1, enquiry = '', about = 'order') {
  const text = [
    `Hello ${BUSINESS.name}, ${OPENING[about]}`,
    '',
    productLines(p, qty),
    `  Link: ${pageUrl(p)}`,
    '',
    about !== 'order' || !enquiry ? QUESTION[about] : null,
    enquiry ? `My question: ${enquiry}` : null,
  ]
    .filter((l) => l !== null)
    .join('\n');
  return link(text);
}

export function basketOrderLink(lines, totals, customer) {
  const text = [
    `Hello ${BUSINESS.name}, I would like to order these bales:`,
    '',
    ...lines.map((l) => `${productLines(l.product, l.qty)}\n  Link: ${pageUrl(l.product)}`),
    '',
    totals.total ? `Total${totals.unpriced ? ' for priced bales' : ''}: ${ksh(totals.total)}${lines.some((l) => isEstimate(l.product)) ? ' (includes estimated prices, please confirm)' : ''}` : null,
    orderQuantityText(lines) ? `Items in this order: ${orderQuantityText(lines)}` : null,
    totals.unpriced ? `${totals.unpriced} bale type(s) need a price quote.` : null,
    '',
    `Name: ${customer.name}`,
    `Phone: ${customer.phone}`,
    `Delivery location: ${customer.location}`,
    customer.notes ? `Notes: ${customer.notes}` : null,
    '',
    'Please confirm availability, payment and delivery. Thank you.',
  ]
    .filter((l) => l !== null)
    .join('\n');
  return link(text);
}

export function generalLink(message = `Hello ${BUSINESS.name}, I would like to ask about your bales.`) {
  return link(message);
}

/** A review, typed out for WhatsApp. The review desk reads this layout back, so keep the words before each colon. */
export const reviewLink = (p, r) =>
  link([`Hello ${BUSINESS.name}, this is my review of a bale:`, ' ', `Bale: ${p.name}`, `Link: ${pageUrl(p)}`, `Stars: ${r.stars} out of 5`, r.title.trim() && `Title: ${r.title.trim()}`, `Review: ${r.body.trim()}`, `Name to show: ${r.name.trim()}`, r.order?.trim() && `Order number: ${r.order.trim()}`].filter(Boolean).join('\n'));

export const reportLink = (p, r, reason) =>
  link([`Hello ${BUSINESS.name}, please check a review on your website.`, '', `Bale: ${p.name}`, `Review by: ${r.name}, ${r.date}`, `Problem: ${reason}`].join('\n'));
