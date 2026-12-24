// Bales this visitor opened, newest first. Kept only in their own browser.
const KEY = 'mb254.seen.v1';
export function seen() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch { return []; }
}
export function remember(id) {
  try { localStorage.setItem(KEY, JSON.stringify([id, ...seen().filter((x) => x !== id)].slice(0, 9))); } catch { /* private window: nothing to remember */ }
}
