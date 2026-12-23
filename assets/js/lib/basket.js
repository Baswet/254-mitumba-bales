// Order basket, kept in this browser only (localStorage).
// Nothing here is sent to the business: the order is sent by the customer on WhatsApp.
import { productById } from '../data/catalogue.js';

const KEY = 'mb254.basket.v1';
const MAX_QTY = 20;
const listeners = new Set();

function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    // Drop lines whose product no longer exists or is sold out, so stale stock never lingers.
    return raw.filter((l) => {
      const p = productById(l.id);
      return p && p.availability !== 'sold-out';
    });
  } catch {
    return [];
  }
}

function write(lines) {
  localStorage.setItem(KEY, JSON.stringify(lines));
  listeners.forEach((fn) => fn(lines));
}

export const basket = {
  lines: () => read(),
  count: () => read().reduce((n, l) => n + l.qty, 0),
  add(id, qty = 1) {
    const lines = read();
    const line = lines.find((l) => l.id === id);
    if (line) line.qty = Math.min(MAX_QTY, line.qty + qty);
    else lines.push({ id, qty: Math.min(MAX_QTY, qty) });
    write(lines);
  },
  setQty(id, qty) {
    const lines = read();
    const line = lines.find((l) => l.id === id);
    if (!line) return;
    line.qty = Math.max(1, Math.min(MAX_QTY, qty));
    write(lines);
  },
  remove(id) {
    write(read().filter((l) => l.id !== id));
  },
  clear() {
    write([]);
  },
  detailed() {
    return read().map((l) => ({ ...l, product: productById(l.id) }));
  },
  // Total of the priced lines only. Lines without a published price are counted separately.
  totals() {
    const d = this.detailed();
    const priced = d.filter((l) => l.product.price != null);
    return {
      total: priced.reduce((s, l) => s + l.product.price * l.qty, 0),
      unpriced: d.filter((l) => l.product.price == null).length,
      bales: d.reduce((n, l) => n + l.qty, 0),
    };
  },
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  MAX_QTY,
};

// Keep several open tabs in step.
window.addEventListener('storage', (e) => {
  if (e.key === KEY) listeners.forEach((fn) => fn(read()));
});
