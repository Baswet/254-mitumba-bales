// Searchable, filterable product grid used by Shop, Category, New Arrivals and Most Watched.
// Every filter is built from the data actually present, so no filter is ever decorative:
// a filter group appears only when the catalogue has values for it.
import { CATEGORIES, categoryBySlug } from '../data/categories.js';
import { productCard } from './product-card.js';
import { I } from './icons.js';
import { esc, ksh, isNew, qs, qsa, announce, AVAILABILITY } from '../lib/util.js';
import { ownFirst } from './bale-art.js';
import { generalLink } from '../lib/whatsapp.js';

// Lowest and highest advertised price (they differ only when a post gives a range).
const low = (p) => p.price ?? p.priceRange?.[0];
const high = (p) => p.price ?? p.priceRange?.[1];

const SORTS = {
  featured: { label: 'Recommended', fn: (a, b) => ownFirst(a, b) || b.postedAt.localeCompare(a.postedAt) },
  newest: { label: 'Newest first', fn: (a, b) => b.postedAt.localeCompare(a.postedAt) },
  'price-asc': { label: 'Price: low to high', fn: (a, b) => (low(a) ?? Infinity) - (low(b) ?? Infinity) },
  'price-desc': { label: 'Price: high to low', fn: (a, b) => (high(b) ?? -Infinity) - (high(a) ?? -Infinity) },
  watched: { label: 'Most watched on TikTok', fn: (a, b) => (b.video?.views || 0) - (a.video?.views || 0) },
};

const PAGE = 16; // bales shown at a time; "Show more" adds the next group

const norm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '');

export function matchesQuery(p, q) {
  if (!q) return true;
  const hay = norm([p.name, p.code, p.grade, p.description, p.sizes, p.origin, categoryBySlug(p.category)?.name, ...(p.highlights || [])].join(' '));
  return norm(q).split(/\s+/).filter(Boolean).every((w) => hay.includes(w) || hay.includes(w.replace(/s$/, '')));
}

/**
 * @param {HTMLElement} root
 * @param {object} o
 * @param {Array} o.products base product list
 * @param {string} [o.lockCategory] hide the category filter and keep this category
 * @param {string} [o.defaultSort]
 * @param {string} [o.emptyText]
 * @param {string} [o.title] heading over the grid
 * @param {Array} [o.bands] [{after, html}] promotions between the cards, shown while nothing is filtered
 */
export function mountCatalogue(root, o) {
  const base = o.products.filter((p) => p.published !== false && (!o.lockCategory || p.category === o.lockCategory));
  const params = new URLSearchParams(location.search);
  const grades = [...new Set(base.map((p) => p.grade).filter(Boolean))].sort();
  const origins = [...new Set(base.map((p) => p.origin).filter(Boolean))];
  const hasWeight = base.some((p) => p.weightKg);
  const priced = base.filter((p) => low(p) != null).map(low);
  const cats = CATEGORIES.filter((c) => base.some((p) => p.category === c.slug));
  const avails = [...new Set(base.map((p) => p.availability))].filter((a) => AVAILABILITY[a].label);

  const group = (title, body, open = true) =>
    `<details class="fgroup" ${open ? 'open' : ''}><summary>${title}${I.chevron}</summary><div class="fgroup__body">${body}</div></details>`;
  const check = (name, value, label, count) =>
    `<label class="fcheck"><input type="checkbox" name="${name}" value="${esc(value)}"><span class="fcheck__box" aria-hidden="true">${I.check}</span><span>${esc(label)}</span>${count != null ? `<i hidden data-n="${name}|${esc(value)}"></i>` : ''}</label>`;
  // Shortcuts above the grid. Each one ticks the same box as the filter column.
  const quick = [
    base.some((p) => p.video) && ['video', '1', 'Has a video'],
    base.some(isNew) && !base.every(isNew) && ['new', '1', 'New arrivals'],
    priced.length && priced.length < base.length && ['priced', '1', 'With a price'],
    ...grades.slice(0, 2).map((g) => ['grade', g, g]),
  ].filter(Boolean);

  root.innerHTML = `
<div class="catalog ${base.length ? '' : 'catalog--empty'}">
  <div class="catalog__filters" id="filters-panel">
    <div class="catalog__filters-head only-mobile"><h2 class="h-card">Filter bales</h2><button class="icon-btn" type="button" data-filters-close aria-label="Close filters">${I.close}</button></div>
    <form class="filters" id="filters" aria-label="Filter bales">
      <div class="filters__search">
        <label for="f-q" class="flabel">Search name, code or category</label>
        <div class="finput">${I.search}<input id="f-q" name="q" type="search" placeholder="e.g. jeans, 254-SN-02" value="${esc(params.get('q') || '')}"></div>
      </div>
      ${!o.lockCategory && cats.length > 1 ? group('Category', cats.map((c) => check('category', c.slug, c.name, base.filter((p) => p.category === c.slug).length)).join('')) : ''}
      ${grades.length ? group('Grade', grades.map((g) => check('grade', g, g, base.filter((p) => p.grade === g).length)).join('') + check('grade', '__none', 'Ask us about grade', base.filter((p) => !p.grade).length)) : ''}
      ${priced.length ? group('Price (KSh)', `
        <div class="frange">
          <label><span class="sr-only">Minimum price</span><input name="min" type="number" inputmode="numeric" min="0" step="1000" placeholder="Min"></label>
          <span aria-hidden="true">–</span>
          <label><span class="sr-only">Maximum price</span><input name="max" type="number" inputmode="numeric" min="0" step="1000" placeholder="Max"></label>
        </div>
        <div class="fpills">
          <button type="button" class="pill" data-price="0-30000">Under 30K</button>
          <button type="button" class="pill" data-price="30000-40000">30K–40K</button>
          <button type="button" class="pill" data-price="40000-">40K+</button>
        </div>
        ${check('priced', '1', 'Only bales with a price', priced.length)}`) : ''}
      ${hasWeight ? group('Weight (kg)', `<div class="frange"><input name="wmin" type="number" placeholder="Min"><span>–</span><input name="wmax" type="number" placeholder="Max"></div>`) : ''}
      ${origins.length ? group('Origin', origins.map((x) => check('origin', x, x, base.filter((p) => p.origin === x).length)).join('')) : ''}
      ${avails.length ? group('Availability', avails.map((a) => check('avail', a, AVAILABILITY[a].label, base.filter((p) => p.availability === a).length)).join('')) : ''}
      ${group('More', check('video', '1', 'Has a bale video', base.filter((p) => p.video).length) + check('new', '1', 'New arrivals (last 30 days)', base.filter(isNew).length))}
      <button type="reset" class="btn btn--ghost btn--block">Reset filters</button>
    </form>
    <div class="catalog__filters-foot only-mobile"><button type="button" class="btn btn--dark btn--block" data-filters-close>Show matching bales</button></div>
  </div>
  <div class="catalog__main">
    <div class="catalog__bar">
      <h2 class="catalog__title">${esc(o.title || 'Bales')}</h2>
      <p class="catalog__count sr-only" aria-live="polite"><span data-count>0</span> <span data-count-word>bales</span> found</p>
      <label class="sort"><span>Sort by</span>
        <select name="sort" form="filters" aria-label="Sort bales">${Object.entries(SORTS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}</select>
      </label>
    </div>
    <div class="quick" role="group" aria-label="Quick filters">${quick.map(([n, v, l]) => `<button type="button" class="quick__b" data-quick="${n}" data-v="${esc(v)}" aria-pressed="false">${esc(l)}</button>`).join('')}</div>
    <div class="catalog__chips" data-chips hidden></div>
    <div class="grid grid--catalog" data-grid></div>
    <div class="more" data-more hidden></div>
  </div>
  <div class="fab" data-fab>
    <label class="fab__sort">Sort by ${I.sort}<select data-sort-m aria-label="Sort bales">${Object.entries(SORTS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}</select></label>
    <button type="button" data-filters-open aria-controls="filters-panel">Filter ${I.filter}<span class="count count--inline" data-filter-n hidden></span></button>
  </div>
</div>`;

  const form = qs('#filters', root);
  const grid = qs('[data-grid]', root);
  const sortSel = qs('select[name="sort"]', root);
  const panel = qs('#filters-panel', root);
  const sortM = qs('[data-sort-m]', root);

  // Initial state from URL (category, sort, new, video).
  sortSel.value = params.get('sort') && SORTS[params.get('sort')] ? params.get('sort') : o.defaultSort || 'newest';
  params.getAll('category').forEach((c) => { const el = qs(`input[name="category"][value="${CSS.escape(c)}"]`, form); el && (el.checked = true); });
  ['grade', 'origin', 'avail'].forEach((k) => params.getAll(k).forEach((v) => { const el = qs(`input[name="${k}"][value="${CSS.escape(v)}"]`, form); el && (el.checked = true); }));
  ['video', 'new', 'priced'].forEach((k) => { if (params.get(k)) { const el = qs(`input[name="${k}"]`, form); el && (el.checked = true); } });
  ['min', 'max'].forEach((k) => { if (/^\d+$/.test(params.get(k) || '') && form[k]) form[k].value = params.get(k); });

  function state() {
    const fd = new FormData(form);
    return {
      q: (fd.get('q') || '').trim(),
      category: fd.getAll('category'),
      grade: fd.getAll('grade'),
      min: fd.get('min') ? Number(fd.get('min')) : null,
      max: fd.get('max') ? Number(fd.get('max')) : null,
      priced: fd.get('priced') === '1',
      origin: fd.getAll('origin'),
      avail: fd.getAll('avail'),
      video: fd.get('video') === '1',
      isnew: fd.get('new') === '1',
      sort: sortSel.value,
    };
  }

  let shown = PAGE;
  let current = [];
  let banded = false;
  const cards = (from) => current.slice(from, shown).map((p, i) => productCard(p) + (banded ? (o.bands || []).filter((b) => b.after === from + i + 1).map((b) => b.html).join('') : '')).join('');
  function drawMore() {
    const m = qs('[data-more]', root);
    m.hidden = current.length <= shown;
    m.innerHTML = `<button type="button" class="btn btn--dark" data-show-more>Show more bales</button>`;
  }

  function apply() {
    const s = state();
    const priceActive = s.min != null || s.max != null;
    // One test per filter group, so the count beside an option can ignore its own group.
    const tests = {
      q: (p) => matchesQuery(p, s.q),
      category: (p) => !s.category.length || s.category.includes(p.category),
      grade: (p) => !s.grade.length || s.grade.includes(p.grade || '__none'),
      price: (p) => !priceActive || (low(p) != null && (s.min == null || high(p) >= s.min) && (s.max == null || low(p) <= s.max)),
      priced: (p) => !s.priced || low(p) != null,
      origin: (p) => !s.origin.length || s.origin.includes(p.origin),
      avail: (p) => !s.avail.length || s.avail.includes(p.availability),
      video: (p) => !s.video || !!p.video,
      new: (p) => !s.isnew || isNew(p),
    };
    const has = {
      category: (p, v) => p.category === v,
      grade: (p, v) => (p.grade || '__none') === v,
      origin: (p, v) => p.origin === v,
      avail: (p, v) => p.availability === v,
      priced: (p) => low(p) != null,
      video: (p) => !!p.video,
      new: (p) => isNew(p),
    };
    const passes = (p, skip) => Object.keys(tests).every((k) => k === skip || tests[k](p));
    qsa('[data-n]', form).forEach((el) => {
      const i = el.dataset.n.indexOf('|');
      const k = el.dataset.n.slice(0, i), v = el.dataset.n.slice(i + 1);
      const n = base.filter((p) => passes(p, k) && has[k](p, v)).length;
      el.textContent = n;
      el.closest('.fcheck').classList.toggle('is-none', !n);
    });
    qsa('[data-quick]', root).forEach((b) => {
      const el = qs(`input[name="${b.dataset.quick}"][value="${CSS.escape(b.dataset.v)}"]`, form);
      b.setAttribute('aria-pressed', String(!!el && el.checked));
    });
    sortM.value = s.sort;
    let list = base.filter((p) => passes(p));
    list = list.sort(SORTS[s.sort].fn);

    qs('[data-count]', root).textContent = list.length;
    qs('[data-count-word]', root).textContent = list.length === 1 ? 'bale' : 'bales';

    // Active filter chips.
    const chips = [];
    if (s.q) chips.push(['q', '', `“${s.q}”`]);
    s.category.forEach((c) => chips.push(['category', c, categoryBySlug(c).name]));
    s.grade.forEach((g) => chips.push(['grade', g, g === '__none' ? 'Ask us about grade' : g]));
    if (priceActive) chips.push(['price', '', `${s.min != null ? ksh(s.min) : 'Any'} – ${s.max != null ? ksh(s.max) : 'any'}`]);
    if (s.priced) chips.push(['priced', '1', 'Has price']);
    s.origin.forEach((x) => chips.push(['origin', x, x]));
    s.avail.forEach((a) => chips.push(['avail', a, AVAILABILITY[a].label]));
    if (s.video) chips.push(['video', '1', 'Has video']);
    if (s.isnew) chips.push(['new', '1', 'New']);
    const chipBox = qs('[data-chips]', root);
    chipBox.hidden = !chips.length;
    qs('.catalog__count', root).classList.toggle('sr-only', !chips.length);
    chipBox.innerHTML = chips
      .map(([n, v, l]) => `<button type="button" class="chip" data-chip="${n}" data-v="${esc(v)}" aria-label="Remove filter ${esc(l)}">${esc(l)} ${I.close}</button>`)
      .join('') + (chips.length ? '<button type="button" class="chip chip--clear" data-reset>Clear all</button>' : '');
    const fn = qs('[data-filter-n]', root);
    fn.textContent = chips.length;
    fn.hidden = !chips.length;

    shown = PAGE;
    current = list;
    banded = !chips.length && s.sort === (o.defaultSort || 'newest');
    grid.innerHTML = list.length
      ? cards(0)
      : `<div class="empty empty--wide"><div class="empty__art">${I.search}</div>
          <p><strong>${o.emptyText || 'No bales match these filters.'}</strong></p>
          <p>New stock reaches our Gikomba store regularly. Tell us what you are looking for and our team will help.</p>
          <div class="empty__actions">${base.length ? '<button type="button" class="btn btn--ghost" data-reset>Reset filters</button>' : '<a class="btn btn--ghost" href="shop.html">See all bales</a>'}
          <a class="btn btn--wa" target="_blank" rel="noopener" href="${generalLink(`Hello 254 Mitumba Bales, I am looking for ${s.q || (o.lockCategory ? categoryBySlug(o.lockCategory).name.toLowerCase() : 'a bale')}. What do you have?`)}">${I.whatsapp} Ask on WhatsApp</a></div></div>`;

    drawMore();

    // Reflect the main state in the URL so results can be shared.
    const u = new URL(location.href);
    ['q', 'category', 'sort', 'video', 'new', 'grade', 'origin', 'avail', 'priced', 'min', 'max'].forEach((k) => u.searchParams.delete(k));
    if (s.q) u.searchParams.set('q', s.q);
    if (!o.lockCategory) s.category.forEach((c) => u.searchParams.append('category', c));
    if (s.sort !== (o.defaultSort || 'newest')) u.searchParams.set('sort', s.sort);
    if (s.video) u.searchParams.set('video', '1');
    if (s.isnew) u.searchParams.set('new', '1');
    ['grade', 'origin', 'avail'].forEach((k) => s[k].forEach((v) => u.searchParams.append(k, v)));
    if (s.priced) u.searchParams.set('priced', '1');
    if (s.min != null) u.searchParams.set('min', s.min);
    if (s.max != null) u.searchParams.set('max', s.max);
    history.replaceState(null, '', u);
    return list.length;
  }

  let t;
  form.addEventListener('input', () => { clearTimeout(t); t = setTimeout(apply, 120); });
  form.addEventListener('change', apply);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('reset', () => setTimeout(() => { form.q.value = ''; sortSel.value = o.defaultSort || 'newest'; announce(`Filters reset. ${apply()} bales.`); }));
  sortSel.addEventListener('change', apply);
  sortM.addEventListener('change', () => { sortSel.value = sortM.value; apply(); });

  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-show-more]')) {
      const from = shown;
      shown += PAGE;
      grid.insertAdjacentHTML('beforeend', cards(from));
      drawMore();
      const next = qsa('.pcard__title a', grid)[from];
      next && next.focus({ preventScroll: true });
    }
    const pill = e.target.closest('[data-price]');
    if (pill) {
      const [a, b] = pill.dataset.price.split('-');
      form.min.value = a; form.max.value = b || '';
      apply();
    }
    const quickB = e.target.closest('[data-quick]');
    if (quickB) {
      const el = qs(`input[name="${quickB.dataset.quick}"][value="${CSS.escape(quickB.dataset.v)}"]`, form);
      if (el) { el.checked = !el.checked; apply(); }
    }
    const chip = e.target.closest('[data-chip]');
    if (chip) {
      const n = chip.dataset.chip, v = chip.dataset.v;
      if (n === 'q') form.q.value = '';
      else if (n === 'price') { form.min.value = ''; form.max.value = ''; }
      else { const el = qs(`input[name="${n}"][value="${CSS.escape(v)}"]`, form); el && (el.checked = false); }
      apply();
    }
    if (e.target.closest('[data-reset]')) form.reset();
    if (e.target.closest('[data-filters-open]')) { panel.classList.add('is-open'); document.body.classList.add('no-scroll'); qs('input', panel).focus(); }
    if (e.target.closest('[data-filters-close]')) { panel.classList.remove('is-open'); document.body.classList.remove('no-scroll'); qs('[data-filters-open]', root).focus(); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('is-open')) { panel.classList.remove('is-open'); document.body.classList.remove('no-scroll'); } });

  // Keep the header search in step when searching from the header while on this page.
  qsa('.search input[name="q"]').forEach((i) => i.closest('form').addEventListener('submit', (e) => { e.preventDefault(); form.q.value = i.value; apply(); grid.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));

  apply();
  // Lets a page switch category from outside the filter column (New Arrivals tabs).
  return {
    setCategory(slug) {
      qsa('input[name="category"]', form).forEach((el) => (el.checked = el.value === slug));
      return apply();
    },
  };
}
