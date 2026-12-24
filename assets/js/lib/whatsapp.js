// Builds WhatsApp links that always name the exact bale(s) being discussed.
import { BUSINESS } from '../data/business.js';
import { ksh, piecesLabel, priceText } from './util.js';

const link = (text) => `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(text)}`;

// Only share a link when the site is actually online (not opened from a file on this computer).
const pageUrl = (p) => {
  if (!/^https?:$/.test(location.protocol) || /^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname)) return '';
  try {
    return new URL(`product.html?id=${encodeURIComponent(p.id)}`, location.href).href;
  } catch {
    return '';
  }
};

const productLines = (p, qty) =>
  [
    `• ${p.name}`,
    `  Code: ${p.code}`,
    `  Price: ${priceText(p) ? priceText(p) + ' per bale' : 'please quote'}`,
    piecesLabel(p) ? `  Contents: ${piecesLabel(p)}` : null,
    `  Quantity: ${qty} bale${qty > 1 ? 's' : ''}`,
  ]
    .filter(Boolean)
    .join('\n');

export function productEnquiryLink(p, qty = 1, enquiry = '') {
  const text = [
    `Hello ${BUSINESS.name}, I would like to order or ask about this bale:`,
    '',
    productLines(p, qty),
    pageUrl(p) ? `  Link: ${pageUrl(p)}` : null,
    '',
    enquiry ? `My question: ${enquiry}` : 'Is it available, and what is the delivery arrangement?',
  ]
    .filter((l) => l !== null)
    .join('\n');
  return link(text);
}

export function basketOrderLink(lines, totals, customer) {
  const text = [
    `Hello ${BUSINESS.name}, I would like to order these bales:`,
    '',
    ...lines.map((l) => productLines(l.product, l.qty)),
    '',
    totals.total ? `Total for priced bales: ${ksh(totals.total)}` : null,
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

export function generalLink(message = `Hello ${BUSINESS.name}, I would like to know which bales are available today.`) {
  return link(message);
}
