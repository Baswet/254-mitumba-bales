// Searchable, filterable product grid used by Shop, Category, New Arrivals and Most Watched.
// Every filter is built from the data actually present, so no filter is ever decorative:
// a filter group appears only when the catalogue has values for it.
import { CATEGORIES, categoryBySlug } from '../data/categories.js';
import { productCard } from './product-card.js';
import { I } from './icons.js';
import { esc, ksh, isNew, qs, qsa, announce, AVAILABILITY } from '../lib/util.js';
import { generalLink } from '../lib/whatsapp.js';

// Lowest and highest advertised price (they differ only when a post gives a range).
const low = (p) => p.price ?? p.priceRange?.[0];
const high = (p) => p.price ?? p.priceRange?.[1];

const SORTS = {
  newest: { label: 'Newest arrivals', fn: (a, b) => b.postedAt.localeCompare(a.postedAt) },
  'price-asc': { label: 'Price: low to high', fn: (a, b) => (low(a) ?? Infinity) - (low(b) ?? Infinity) },
  'price-desc': { label: 'Price: high to low', fn: (a, b) => (high(b) ?? -Infinity) - (high(a) ?? -Infinity) },
  name: { label: 'Name: A to Z', fn: (a, b) => a.name.localeCompare(b.name) },
  relevance: { label: 'Best match', fn: (a, b, q) => score(b, q) - score(a, q) || b.postedAt.localeCompare(a.postedAt) }, // offered only while searching
};

// Product types read from the bale name, so a new bale sorts itself.
const TYPES = [
  ['jackets', 'Jackets', /jacket/i], ['denim', 'Denim & jeans', /jeans|denim/i], ['dresses', 'Dresses', /dress/i],
  ['tshirts', 'T-shirts', /t-shirt/i], ['shirts', 'Shirts', /(^|[^-])shirts/i], ['tops', 'Tops & bodysuits', /tops|bodysuit/i],
  ['hoodies', 'Hoodies & winter wear', /hoodie|sweatshirt|winter/i], ['bottoms', 'Trousers, skirts & shorts', /pants|skirt|shorts/i],
  ['shoes', 'Shoes', /sneaker|shoe/i], ['baby', 'Babylight', /babylight/i], ['bags', 'Bags', /bag/i], ['household', 'Household', /household/i],
];
const typesOf = (p) => TYPES.filter(([, , re]) => re.test(p.name)).map(([k]) => k);
// Who the bale is for.
const FOR = [['ladies', 'Ladies'], ['men', 'Men & unisex'], ['children', 'Children']];
const forWhom = (p) => (p.category === 'home-lifestyle' ? '' : p.category === 'ladies' ? 'ladies' : p.category === 'kids' || /kids|child|girls|boys|school/i.test(p.name) ? 'children' : 'men');

const PAGE = 16; // bales shown at a time; "Show more" adds the next group

const norm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[’'`]/g, '').replace(/[^\w\s-]/g, ' ');
// Words shoppers use for the same thing.
const SAME = [['kids', 'kid', 'child', 'children', 'childrens', 'boys', 'girls', 'baby'], ['ladies', 'lady', 'women', 'womens', 'woman'], ['men', 'mens', 'man'], ['shoes', 'shoe', 'sneakers', 'sneaker', 'trainers', 'canvas'], ['jeans', 'jean', 'denim'], ['tshirt', 't-shirt', 'tshirts', 't-shirts', 'tee'], ['hoodie', 'hoodies', 'sweatshirt', 'sweatshirts'], ['bag', 'bags', 'schoolbag', 'schoolbags', 'backpack', 'backpacks'], ['trousers', 'pants', 'trackpants'], ['bedding', 'duvet', 'curtains', 'household']];
const SKIP = new Set(['bale', 'bales', 'for', 'the', 'and', 'of', 'a']);
const words = (q) => norm(q).split(/\s+/).filter((w) => w && !SKIP.has(w));
const forms = (w) => { const g = SAME.find((x) => x.includes(w)); return g || [w, w.replace(/(es|s)$/, (m) => (m === 'es' && /(ss|sh|ch|x)es$/.test(w) ? '' : m === 'es' ? 'e' : ''))]; };
// Short words must start a word, so "men" does not find "women".
const has1 = (hay, w) => w && new RegExp(`(^|[\\s-])${w.replace(/[-]/g, '\\-')}`).test(hay);
const head = (p) => norm(`${p.name} ${p.code} ${categoryBySlug(p.category)?.name}`);
const body = (p) => norm([p.grade, p.description, p.sizes, p.origin, ...(p.highlights || [])].join(' '));

export function matchesQuery(p, q) {
  const h = `${head(p)} ${body(p)}`;
  return words(q).every((w) => forms(w).some((f) => has1(h, f)));
}
// Name first, then category and code, then the description. An exact word beats a similar one.
const score = (p, q) => words(q).reduce((n, w) => n + (has1(norm(p.name), w.replace(/s$/, '')) ? 6 : forms(w).some((f) => has1(norm(p.name), f)) ? 4 : forms(w).some((f) => has1(head(p), f)) ? 2 : 1), 0);

/**
 * @param {HTMLElement} root
 * @param {object} o
 * @param {Array} o.products base product list
 * @param {string} [o.lockCategory] hide the category filter and keep this category
 * @param {string} [o.defaultSort]
 * @param {string} [o.emptyText]
 * @param {string} [o.title] heading over the grid
 * @param {boolean} [o.bar] filters in one row above the grid instead of a column (a drawer on phones)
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
  const types = TYPES.filter(([k]) => base.some((p) => typesOf(p).includes(k)));
  const whom = FOR.filter(([k]) => base.some((p) => forWhom(p) === k));
  const avails = [...new Set(base.map((p) => p.availability))].filter((a) => AVAILABILITY[a].label);

  const group = (title, body, open = !o.bar) =>
    `<details class="fgroup"${o.bar ? ' name="fbar"' : ''} ${open ? 'open' : ''}><summary>${title}${I.chevron}</summary><div class="fgroup__body">${body}</div></details>`;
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
<div class="catalog ${o.bar ? 'catalog--bar ' : ''}${base.length ? '' : 'catalog--empty'}">
  <div class="catalog__filters" id="filters-panel">
    <div class="catalog__filters-head only-mobile"><h2 class="h-card">Filter bales</h2><button class="icon-btn" type="button" data-filters-close aria-label="Close filters">${I.close}</button></div>
    <form class="filters" id="filters" aria-label="Filter bales">
      <div class="filters__search">
        <label for="f-q" class="flabel">Search these bales</label>
        <div class="finput">${I.search}<input id="f-q" name="q" type="search" placeholder="Name or code" value="${esc(params.get('q') || '')}"></div>
      </div>
      ${!o.lockCategory && cats.length > 1 ? group('Category', cats.map((c) => check('category', c.slug, c.name, base.filter((p) => p.category === c.slug).length)).join('')) : ''}
      ${!o.lockCategory && whom.length > 1 ? group('For', whom.map(([k, l]) => check('for', k, l, 0)).join('')) : ''}
      ${types.length > 1 ? group('Product type', types.map(([k, l]) => check('type', k, l, 0)).join(''), !o.bar && !!o.lockCategory) : ''}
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
    <div class="catalog__filters-foot only-mobile"><button type="button" class="btn btn--ghost" data-reset>Reset filters</button><button type="button" class="btn btn--dark" data-filters-close>Apply filters</button></div>
  </div>
  <div class="catalog__main">
    <div class="catalog__bar">
      <${o.heading || 'h2'} class="catalog__title">${esc(o.title || 'Bales')}</${o.heading || 'h2'}>
      <p class="catalog__count" aria-live="polite"><span data-count>0</span> <span data-count-word>bales</span> found</p>
      <label class="sort"><span>Sort by</span>
        <select name="sort" form="filters" aria-label="Sort bales">${Object.entries(SORTS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}</select>
      </label>
    </div>
  <div class="fab" data-fab>
    <label class="fab__sort">Sort by ${I.sort}<select data-sort-m aria-label="Sort bales">${Object.entries(SORTS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}</select></label>
    <button type="button" data-filters-open aria-controls="filters-panel">Filter ${I.filter}<span class="count count--inline" data-filter-n hidden></span></button>
  </div>
    <div class="quick" role="group" aria-label="Quick filters">${quick.map(([n, v, l]) => `<button type="button" class="quick__b" data-quick="${n}" data-v="${esc(v)}" aria-pressed="false">${esc(l)}</button>`).join('')}</div>
    <div class="catalog__chips" data-chips hidden></div>
    <div class="grid grid--catalog" data-grid></div>
    <div class="more" data-more hidden></div>
  </div>
</div>`;

  const HOME = o.defaultSort || 'newest';
  const form = qs('#filters', root);
  const grid = qs('[data-grid]', root);
  const sortSel = qs('select[name="sort"]', root);
  const panel = qs('#filters-panel', root);
  const sortM = qs('[data-sort-m]', root);

  // Initial state from URL (category, sort, new, video).
  sortSel.value = params.get('sort') && SORTS[params.get('sort')] ? params.get('sort') : params.get('q') ? 'relevance' : HOME;
  params.getAll('category').forEach((c) => { const el = qs(`input[name="category"][value="${CSS.escape(c)}"]`, form); el && (el.checked = true); });
  ['grade', 'origin', 'avail', 'type', 'for'].forEach((k) => params.getAll(k).forEach((v) => { const el = qs(`input[name="${k}"][value="${CSS.escape(v)}"]`, form); el && (el.checked = true); }));
  ['video', 'new', 'priced'].forEach((k) => { if (params.get(k)) { const el = qs(`input[name="${k}"]`, form); el && (el.checked = true); } });
  ['min', 'max'].forEach((k) => { if (/^\d+$/.test(params.get(k) || '') && form[k]) form[k].value = params.get(k); });

  // "Best match" belongs to a search: it appears with one and leaves with it.
  let hadQ = null;
  function matchSort(q) {
    if (!!q === hadQ) return;
    if (hadQ !== null) sortSel.value = q ? 'relevance' : sortSel.value === 'relevance' ? HOME : sortSel.value;
    hadQ = !!q;
    [sortSel, sortM].forEach((sel) => { const x = qs('option[value="relevance"]', sel); x.hidden = x.disabled = !q; });
  }

  function state() {
    matchSort((form.q.value || '').trim());
    const fd = new FormData(form);
    return {
      q: (fd.get('q') || '').trim(),
      category: fd.getAll('category'),
      grade: fd.getAll('grade'),
      type: fd.getAll('type'),
      whom: fd.getAll('for'),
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
      type: (p) => !s.type.length || typesOf(p).some((k) => s.type.includes(k)),
      for: (p) => !s.whom.length || s.whom.includes(forWhom(p)),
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
      type: (p, v) => typesOf(p).includes(v),
      for: (p, v) => forWhom(p) === v,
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
    list = list.sort((a, b) => SORTS[s.sort].fn(a, b, s.q));

    qs('[data-count]', root).textContent = list.length;
    qs('[data-count-word]', root).textContent = list.length === 1 ? 'bale' : 'bales';

    // Active filter chips.
    const chips = [];
    if (s.q) chips.push(['q', '', `“${s.q}”`]);
    s.category.forEach((c) => chips.push(['category', c, categoryBySlug(c).name]));
    s.whom.forEach((k) => chips.push(['for', k, FOR.find((x) => x[0] === k)[1]]));
    s.type.forEach((k) => chips.push(['type', k, TYPES.find((x) => x[0] === k)[1]]));
    s.grade.forEach((g) => chips.push(['grade', g, g === '__none' ? 'Ask us about grade' : g]));
    if (priceActive) chips.push(['price', '', `${s.min != null ? ksh(s.min) : 'Any'} – ${s.max != null ? ksh(s.max) : 'any'}`]);
    if (s.priced) chips.push(['priced', '1', 'Has price']);
    s.origin.forEach((x) => chips.push(['origin', x, x]));
    s.avail.forEach((a) => chips.push(['avail', a, AVAILABILITY[a].label]));
    if (s.video) chips.push(['video', '1', 'Has video']);
    if (s.isnew) chips.push(['new', '1', 'New']);
    const chipBox = qs('[data-chips]', root);
    chipBox.hidden = !chips.length;
    chipBox.innerHTML = chips
      .map(([n, v, l]) => `<button type="button" class="chip" data-chip="${n}" data-v="${esc(v)}" aria-label="Remove filter ${esc(l)}">${esc(l)} ${I.close}</button>`)
      .join('') + (chips.length ? '<button type="button" class="chip chip--clear" data-reset>Clear all</button>' : '');
    const fn = qs('[data-filter-n]', root);
    fn.textContent = chips.length;
    fn.hidden = !chips.length;

    shown = PAGE;
    current = list;
    banded = !chips.length && s.sort === HOME;
    grid.innerHTML = list.length
      ? cards(0)
      : `<div class="empty empty--wide"><div class="empty__art">${I.search}</div>
          <p><strong>${o.emptyText || 'No bales match these filters.'}</strong></p>
          <p>Tell us what you want to sell and we will help you find it.</p>
          <div class="empty__actions">${base.length ? '<button type="button" class="btn btn--ghost" data-reset>Reset filters</button>' : '<a class="btn btn--ghost" href="shop.html">See all bales</a>'}
          <a class="btn btn--wa" target="_blank" rel="noopener" href="${generalLink(`Hello 254 Mitumba Bales, I am looking for ${s.q || (o.lockCategory ? categoryBySlug(o.lockCategory).name.toLowerCase() : 'a bale')}. What do you have?`)}">${I.whatsapp} Ask on WhatsApp</a></div></div>`;

    drawMore();

    // Reflect the main state in the URL so results can be shared.
    const u = new URL(location.href);
    ['q', 'category', 'sort', 'video', 'new', 'grade', 'origin', 'avail', 'priced', 'min', 'max', 'type', 'for'].forEach((k) => u.searchParams.delete(k));
    if (s.q) u.searchParams.set('q', s.q);
    if (!o.lockCategory) s.category.forEach((c) => u.searchParams.append('category', c));
    if (s.sort !== (s.q ? 'relevance' : HOME)) u.searchParams.set('sort', s.sort);
    if (s.video) u.searchParams.set('video', '1');
    if (s.isnew) u.searchParams.set('new', '1');
    ['grade', 'origin', 'avail'].forEach((k) => s[k].forEach((v) => u.searchParams.append(k, v)));
    s.type.forEach((v) => u.searchParams.append('type', v));
    s.whom.forEach((v) => u.searchParams.append('for', v));
    if (s.priced) u.searchParams.set('priced', '1');
    if (s.min != null) u.searchParams.set('min', s.min);
    if (s.max != null) u.searchParams.set('max', s.max);
    history.replaceState(null, '', u);
    o.onChange?.(s);
    return list.length;
  }

  let t;
  form.addEventListener('input', () => { clearTimeout(t); t = setTimeout(apply, 120); });
  form.addEventListener('change', apply);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('reset', () => setTimeout(() => { form.q.value = ''; sortSel.value = HOME; announce(`Filters reset. ${apply()} bales.`); }));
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

  if (o.bar) document.addEventListener('click', (e) => qsa('.fgroup[open]', form).forEach((d) => { if (!d.contains(e.target) && !panel.classList.contains('is-open')) d.open = false; }));

  // Keep the header search in step when searching from the header while on this page.
  qsa('.search input[name="q"]').forEach((i) => i.closest('form').addEventListener('submit', (e) => { e.preventDefault(); form.q.value = i.value; apply(); grid.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));

  apply();
  // Lets a page switch category from outside the filter column (New Arrivals tabs).
  return {
    /** One shortcut at a time: a category, or a product type such as denim. */
    pick(name, value) {
      qsa('input[name="category"], input[name="type"]', form).forEach((el) => (el.checked = el.name === name && el.value === value));
      return apply();
    },
  };
}
