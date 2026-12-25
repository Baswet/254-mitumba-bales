// Searchable, filterable product grid used by Shop, Category, New Arrivals and Most Watched.
// Every filter is built from the data actually present, so no filter is ever decorative:
// a filter group appears only when the catalogue has values for it.
import { CATEGORIES, categoryBySlug } from '../data/categories.js';
import { productCard } from './product-card.js';
import { I } from './icons.js';
import { isOwn, coverName } from './bale-art.js';
import { esc, ksh, isNew, qs, qsa, announce, AVAILABILITY } from '../lib/util.js';
import { generalLink } from '../lib/whatsapp.js';

// Lowest and highest advertised price (they differ only when a post gives a range).
const low = (p) => p.price ?? p.priceRange?.[0];
const high = (p) => p.price ?? p.priceRange?.[1];

// "Recommended" is not a popularity claim: it puts the bales we can show best first (our own photos, a video,
// a published price), then the newest.
const shown_ = (p) => (isOwn(coverName(p)) ? 2 : 0) + (p.video ? 1 : 0) + (low(p) != null ? 1 : 0) + (p.featured ? 4 : 0);

const SORTS = {
  recommended: { label: 'Recommended', fn: (a, b) => shown_(b) - shown_(a) || b.postedAt.localeCompare(a.postedAt) },
  newest: { label: 'Newest', fn: (a, b) => b.postedAt.localeCompare(a.postedAt) },
  'price-asc': { label: 'Price: low to high', fn: (a, b) => (low(a) ?? Infinity) - (low(b) ?? Infinity) },
  'price-desc': { label: 'Price: high to low', fn: (a, b) => (high(b) ?? -Infinity) - (high(a) ?? -Infinity) },
  name: { label: 'Name: A to Z', fn: (a, b) => a.name.localeCompare(b.name) },
  relevance: { label: 'Best match', fn: (a, b, q) => score(b, q) - score(a, q) || b.postedAt.localeCompare(a.postedAt) }, // offered only while searching
};

// Product types read from the bale name, so a new bale sorts itself.
const TYPES = [
  ['jackets', 'Jackets', /jacket/i], ['denim', 'Denim & jeans', /jeans|denim|dungaree/i], ['dresses', 'Dresses', /dress/i],
  ['tshirts', 'T-shirts', /t-shirt/i], ['shirts', 'Shirts', /(^|[^-])shirts/i], ['tops', 'Tops & bodysuits', /tops|bodysuit|blouse/i],
  ['hoodies', 'Hoodies & winter wear', /hoodie|sweatshirt|winter/i], ['bottoms', 'Trousers, skirts & shorts', /pants|skirt|shorts/i],
  ['shoes', 'Shoes', /sneaker|shoe/i], ['baby', 'Babylight', /babylight/i], ['bags', 'Schoolbags & bags', /bag/i], ['backpacks', 'Backpacks', /backpack/i], ['caps', 'Caps', /\bcaps?\b/i], ['socks', 'Socks', /socks/i], ['nightwear', 'Nightwear', /pajama/i], ['mixed', 'Mixed clothing', /rummage/i], ['household', 'Household', /household/i],
];
const typesOf = (p) => TYPES.filter(([, , re]) => re.test(p.name)).map(([k]) => k);
// Who the bale is for.
const FOR = [['ladies', 'Ladies'], ['men', 'Men & unisex'], ['children', 'Children']];
const forWhom = (p) => (p.category === 'home-lifestyle' ? '' : p.category === 'ladies' ? 'ladies' : p.category === 'kids' || /kids|child|girls|boys|school/i.test(p.name) ? 'children' : 'men');

// How many pieces are in the bale: [value, label, fewest, most]
const PIECES = [['0-99', 'Under 100', 0, 99], ['100-199', '100 to 199', 100, 199], ['200', '200 or more', 200, Infinity]];
const piecesIn = (p, v) => { const g = PIECES.find((x) => x[0] === v), n = p.piecesRange || (p.pieces == null ? null : [p.pieces, p.piecesTo || p.pieces]); return !!g && !!n && n[0] <= g[3] && n[1] >= g[2]; };
const weightKey = (p) => (p.weightKg ? String(p.weightKg) : '__none');


const norm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[’'`]/g, '').replace(/[^\w\s-]/g, ' ');
// Words shoppers use for the same thing.
const SAME = [['kids', 'kid', 'child', 'children', 'childrens', 'boys', 'girls', 'baby'], ['ladies', 'lady', 'women', 'womens', 'woman'], ['men', 'mens', 'man'], ['shoes', 'shoe', 'sneakers', 'sneaker', 'trainers', 'canvas'], ['jeans', 'jean', 'denim'], ['tshirt', 't-shirt', 'tshirts', 't-shirts', 'tee'], ['hoodie', 'hoodies', 'sweatshirt', 'sweatshirts'], ['bag', 'bags', 'schoolbag', 'schoolbags', 'backpack', 'backpacks'], ['trousers', 'pants', 'trackpants'], ['bedding', 'duvet', 'curtains', 'household']];
const SKIP = new Set(['bale', 'bales', 'for', 'the', 'and', 'of', 'a']);
const words = (q) => norm(q).split(/\s+/).filter((w) => w && !SKIP.has(w));
const forms = (w) => { const g = SAME.find((x) => x.includes(w)); return g || [w, w.replace(/(es|s)$/, (m) => (m === 'es' && /(ss|sh|ch|x)es$/.test(w) ? '' : m === 'es' ? 'e' : ''))]; };
// Short words must start a word, so "men" does not find "women".
const has1 = (hay, w) => w && new RegExp(`(^|[\\s-])${w.replace(/[-]/g, '\\-')}`).test(hay);
const head = (p) => norm(`${p.name} ${categoryBySlug(p.category)?.name}`);
const body = (p) => norm([p.grade, p.description, p.sizes, p.origin, ...(p.highlights || [])].join(' '));

export function matchesQuery(p, q) {
  const h = `${head(p)} ${body(p)}`;
  return words(q).every((w) => forms(w).some((f) => has1(h, f)));
}
// Name first, then category, then the description. An exact word beats a similar one.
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
  const PAGE = o.bar ? 24 : 20; // full rows of six or five; the next group is added as the visitor scrolls
  const base = o.products.filter((p) => p.published !== false && (!o.lockCategory || p.category === o.lockCategory));
  const grades = [...new Set(base.map((p) => p.grade).filter(Boolean))].sort();
  const origins = [...new Set(base.map((p) => p.origin).filter(Boolean))];
  const weights = [...new Set(base.map((p) => p.weightKg).filter(Boolean))].sort((a, b) => a - b);
  const pieces = PIECES.filter(([v]) => base.some((p) => piecesIn(p, v)));
  const priced = base.filter((p) => low(p) != null).map(low);
  // The ends of the price slider are the real lowest and highest prices in this list, rounded out to a thousand.
  const STEP = 1000;
  const floor = Math.floor(Math.min(...priced) / STEP) * STEP;
  const ceil = Math.ceil(Math.max(...base.filter((p) => high(p) != null).map(high)) / STEP) * STEP;
  const cats = CATEGORIES.filter((c) => base.some((p) => p.category === c.slug));
  const types = TYPES.filter(([k]) => base.some((p) => typesOf(p).includes(k)));
  const whom = FOR.filter(([k]) => base.some((p) => forWhom(p) === k));
  const avails = [...new Set(base.map((p) => p.availability))].filter((a) => AVAILABILITY[a].label);

  const group = (title, body, open = !o.bar) =>
    `<details class="fgroup"${o.bar ? ' name="fbar"' : ''} ${open ? 'open' : ''}><summary>${title}${I.chevron}</summary><div class="fgroup__body">${body}</div></details>`;
  const check = (name, value, label, count) =>
    `<label class="fcheck"><input type="checkbox" name="${name}" value="${esc(value)}"><span class="fcheck__box" aria-hidden="true">${I.check}</span><span>${esc(label)}</span>${count != null ? `<i data-n="${name}|${esc(value)}"></i>` : ''}</label>`;
  // Shortcuts above the grid. Each one ticks the same box as the filter column.
  const quick = [
    base.some((p) => p.video) && ['video', '1', 'Has a video'],
    base.some(isNew) && !base.every(isNew) && ['new', '1', 'New arrivals'],
    base.some((p) => p.advertisedDelivery) && !base.every((p) => p.advertisedDelivery) && ['delivery', '1', 'Free delivery'],
    priced.length && priced.length < base.length && ['priced', '1', 'With a price'],
    ...grades.slice(0, 3).map((g) => ['grade', g, g]),
  ].filter(Boolean);

  // The smaller groups. In a bar they share one "More filters" menu, so the row never overflows.
  const small = (title, body, open) => (o.bar ? `<p class="fsub">${title}</p>${body}` : group(title, body, open));
  const whoFor = !o.lockCategory && whom.length > 1 ? small('For', whom.map(([k, l]) => check('for', k, l, 0)).join('')) : '';
  const rest = `${pieces.length > 1 ? small('Pieces in the bale', pieces.map(([v, l]) => check('pieces', v, l, 0)).join(''), false) : ''}${weights.length ? small('Weight', weights.map((w) => check('weight', String(w), `${w} kg`, 0)).join(''), false) : ''}${origins.length ? small('Origin', origins.map((x) => check('origin', x, x, 0)).join(''), false) : ''}${avails.length ? small('Availability', avails.map((a) => check('avail', a, AVAILABILITY[a].label, base.filter((p) => p.availability === a).length)).join('')) : ''}${small('Video and delivery', check('video', '1', 'Bale video', 0) + check('delivery', '1', 'Free delivery advertised', 0) + check('new', '1', 'New in the last 30 days', 0))}`;
  const more = o.bar ? group('More filters', `${whoFor}${rest}`) : rest;

  root.innerHTML = `
<div class="catalog ${o.bar ? 'catalog--bar ' : ''}${base.length ? '' : 'catalog--empty'}">
  <div class="catalog__filters" id="filters-panel">
    <div class="catalog__filters-top${o.bar ? ' only-mobile' : ''}"><h2 class="h-card">Filters <span class="count count--inline" data-filter-n hidden></span></h2><button type="button" class="ftop__reset" data-reset data-reset-top hidden>Reset all</button><button class="icon-btn" type="button" data-filters-close aria-label="Close filters">${I.close}</button></div>
    <form class="filters" id="filters" aria-label="Filter bales">
      <div class="filters__search">
        <label for="f-q" class="sr-only">Search these bales</label>
        <div class="finput">${I.search}<input id="f-q" name="q" type="search" placeholder="Search these bales"></div>
      </div>
      ${!o.lockCategory && cats.length > 1 ? group('Category', cats.map((c) => check('category', c.slug, c.name, base.filter((p) => p.category === c.slug).length)).join('')) : ''}
      ${o.bar ? '' : whoFor}
      ${types.length > 1 ? group('Product type', types.map(([k, l]) => check('type', k, l, 0)).join(''), !o.bar && !!o.lockCategory) : ''}
      ${grades.length ? group('Bale selection', grades.map((g) => check('grade', g, g, base.filter((p) => p.grade === g).length)).join('')) : ''}
      ${priced.length ? group('Price (KSh)', `
        <div class="fprice" data-price-box>
          ${ceil > floor ? `<div class="fslide" data-slide-box><span class="fslide__bar"></span>
            <input type="range" min="${floor}" max="${ceil}" step="${STEP}" value="${floor}" data-slide="min" aria-label="Lowest price">
            <input type="range" min="${floor}" max="${ceil}" step="${STEP}" value="${ceil}" data-slide="max" aria-label="Highest price"></div>` : ''}
          <div class="frange">
            <label><span>Min</span><input name="min" type="number" inputmode="numeric" min="0" step="any" placeholder="${floor}" aria-describedby="f-price-say"></label>
            <span aria-hidden="true">to</span>
            <label><span>Max</span><input name="max" type="number" inputmode="numeric" min="0" step="any" placeholder="${ceil}" aria-describedby="f-price-say"></label>
          </div>
          <p class="fprice__say" id="f-price-say" role="status" data-price-say></p>
          <div class="fprice__go"><button type="button" class="btn btn--dark" data-price-apply>Apply</button><button type="button" class="btn btn--ghost" data-price-reset>Reset</button></div>
        </div>
        ${priced.length < base.length ? check('priced', '1', 'Only bales with a price', 0) : ''}`) : ''}
      ${more}
      <button type="reset" class="btn btn--ghost btn--block">Reset all</button>
    </form>
    <div class="catalog__filters-foot only-mobile"><button type="button" class="btn btn--ghost" data-reset>Reset all</button><button type="button" class="btn btn--dark" data-filters-apply>Apply filters</button></div>
  </div>
  <div class="catalog__main">
    <div class="catalog__bar">
      <${o.heading || 'h2'} class="catalog__title">${esc(o.title || 'Bales')}</${o.heading || 'h2'}>
      <p class="catalog__count" aria-live="polite">Showing <span data-shown>0</span> of <b data-count>0</b> <span data-count-word>bales</span></p>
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

  const HOME = o.defaultSort || 'recommended';
  const form = qs('#filters', root);
  const grid = qs('[data-grid]', root);
  const sortSel = qs('select[name="sort"]', root);
  const panel = qs('#filters-panel', root);
  const sortM = qs('[data-sort-m]', root);

  // The price that is switched on. The two fields and the slider are only a draft until Apply is pressed.
  let price = { min: null, max: null };

  // Reads every filter from the address, so links, Back and Forward all show the same thing.
  const MANY = ['category', 'grade', 'origin', 'avail', 'type', 'for', 'pieces', 'weight'];
  const ONE = ['video', 'new', 'priced', 'delivery'];
  function fromUrl() {
    const u = new URLSearchParams(location.search);
    form.q.value = u.get('q') || '';
    sortSel.value = SORTS[u.get('sort')] ? u.get('sort') : u.get('q') ? 'relevance' : HOME;
    MANY.forEach((k) => { const on = u.getAll(k); qsa(`input[name="${k}"]`, form).forEach((el) => { el.checked = on.includes(el.value); if (el.checked && !o.bar) el.closest('details').open = true; }); });
    ONE.forEach((k) => { const el = qs(`input[name="${k}"]`, form); if (el) el.checked = !!u.get(k); });
    const num = (k) => (form[k] && /^\d+$/.test(u.get(k) || '') ? Number(u.get(k)) : null);
    price = { min: num('min'), max: num('max') };
    if (price.min != null && price.max != null && price.min > price.max) price = { min: price.max, max: price.min };
    drawPrice();
  }

  // Fields, slider and coloured bar always agree.
  const slides = qsa('[data-slide]', form), say = qs('[data-price-say]', form);
  const clamp = (n) => Math.max(floor, Math.min(ceil, n));
  function bar() {
    if (!slides.length) return;
    const [a, b] = slides.map((s) => Number(s.value));
    const box = qs('[data-slide-box]', form);
    box.style.setProperty('--a', `${((a - floor) / (ceil - floor)) * 100}%`);
    box.style.setProperty('--b', `${((b - floor) / (ceil - floor)) * 100}%`);
    slides[0].style.zIndex = a > (floor + ceil) / 2 ? 3 : 2; // the lower handle stays reachable when both meet
    slides.forEach((s) => s.setAttribute('aria-valuetext', ksh(Number(s.value))));
  }
  function drawPrice() {
    if (!form.min) return;
    form.min.value = price.min ?? ''; form.max.value = price.max ?? '';
    if (slides.length) { slides[0].value = clamp(price.min ?? floor); slides[1].value = clamp(price.max ?? ceil); }
    checkPrice();
    bar();
  }
  /** The draft price, or null with a message when it cannot be used. */
  function checkPrice() {
    const v = (k) => (form[k].value.trim() === '' ? null : Number(form[k].value));
    const d = { min: v('min'), max: v('max') };
    const bad = !form.min.validity.valid || !form.max.validity.valid || d.min < 0 || d.max < 0 ? 'Enter prices as whole numbers.' : d.min != null && d.max != null && d.min > d.max ? 'The minimum must be lower than the maximum.' : '';
    const none = base.length - priced.length;
    say.textContent = bad || (none ? `${none} ${none === 1 ? 'bale has' : 'bales have'} no published price and will not show in a price range.` : '');
    say.classList.toggle('is-bad', !!bad);
    [form.min, form.max].forEach((el) => el.setAttribute('aria-invalid', String(!!bad)));
    return bad ? null : d;
  }
  function applyPrice() {
    if (!form.min) return true;
    const d = checkPrice();
    if (!d) return false;
    // A handle left at the end of the slider means "no limit".
    price = { min: d.min === null || d.min <= floor ? null : d.min, max: d.max === null || d.max >= ceil ? null : d.max };
    drawPrice();
    return true;
  }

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
      min: price.min,
      max: price.max,
      pieces: fd.getAll('pieces'),
      weight: fd.getAll('weight'),
      delivery: fd.get('delivery') === '1',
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
  let restored = false;
  function drawMore() {
    const m = qs('[data-more]', root);
    m.hidden = current.length <= shown;
    m.innerHTML = `<button type="button" class="btn btn--dark" data-show-more>Show more bales</button>`;
    qs('[data-shown]', root).textContent = Math.min(shown, current.length);
  }
  function addMore() {
    if (current.length <= shown) return;
    const from = shown;
    shown += PAGE;
    grid.insertAdjacentHTML('beforeend', cards(from));
    drawMore();
    history.replaceState({ ...history.state, shown }, '');
    return from;
  }

  /** @param how 'push' for a choice the visitor made (Back undoes it), 'replace' while typing, 'keep' when the address is already right */
  function apply(how = 'push') {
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
      origin: (p) => !s.origin.length || s.origin.includes(p.origin || '__none'),
      pieces: (p) => !s.pieces.length || s.pieces.some((v) => piecesIn(p, v)),
      weight: (p) => !s.weight.length || s.weight.includes(weightKey(p)),
      delivery: (p) => !s.delivery || !!p.advertisedDelivery,
      avail: (p) => !s.avail.length || s.avail.includes(p.availability),
      video: (p) => !s.video || !!p.video,
      new: (p) => !s.isnew || isNew(p),
    };
    const has = {
      category: (p, v) => p.category === v,
      grade: (p, v) => (p.grade || '__none') === v,
      type: (p, v) => typesOf(p).includes(v),
      for: (p, v) => forWhom(p) === v,
      origin: (p, v) => (p.origin || '__none') === v,
      pieces: piecesIn,
      weight: (p, v) => weightKey(p) === v,
      delivery: (p) => !!p.advertisedDelivery,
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
      // An option that would find nothing steps aside until it can find something again.
      const row = el.closest('.fcheck');
      row.hidden = !n && !qs('input', row).checked;
    });
    qsa('.fgroup', form).forEach((g) => { const rows = qsa('.fcheck', g); g.hidden = !!rows.length && rows.every((x) => x.hidden) && !qs('[data-price-box]', g); });
    qsa('[data-quick]', root).forEach((b) => {
      const el = qs(`input[name="${b.dataset.quick}"][value="${CSS.escape(b.dataset.v)}"]`, form);
      b.setAttribute('aria-pressed', String(!!el && el.checked));
      b.hidden = !!el && el.closest('.fcheck').hidden;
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
    if (priceActive) chips.push(['price', '', s.min == null ? `Up to ${ksh(s.max)}` : s.max == null ? `From ${ksh(s.min)}` : `${ksh(s.min)} – ${ksh(s.max)}`]);
    s.pieces.forEach((v) => chips.push(['pieces', v, `${PIECES.find((x) => x[0] === v)[1]} pieces`]));
    s.weight.forEach((v) => chips.push(['weight', v, v === '__none' ? 'Ask us about weight' : `${v} kg`]));
    if (s.priced) chips.push(['priced', '1', 'Has price']);
    s.origin.forEach((x) => chips.push(['origin', x, x === '__none' ? 'Ask us about origin' : x]));
    s.avail.forEach((a) => chips.push(['avail', a, AVAILABILITY[a].label]));
    if (s.video) chips.push(['video', '1', 'Has video']);
    if (s.delivery) chips.push(['delivery', '1', 'Free delivery']);
    if (s.isnew) chips.push(['new', '1', 'New']);
    const chipBox = qs('[data-chips]', root);
    chipBox.hidden = !chips.length;
    chipBox.innerHTML = chips
      .map(([n, v, l]) => `<button type="button" class="chip" data-chip="${n}" data-v="${esc(v)}" aria-label="Remove filter ${esc(l)}">${esc(l)} ${I.close}</button>`)
      .join('') + (chips.length ? '<button type="button" class="chip chip--clear" data-reset>Reset all</button>' : '');
    qsa('[data-filter-n]', root).forEach((fn) => { fn.textContent = chips.length; fn.hidden = !chips.length; });
    qs('[data-reset-top]', root).hidden = !chips.length;

    shown = how === 'keep' && history.state?.shown > PAGE ? history.state.shown : PAGE;
    current = list;
    banded = !chips.length && s.sort === HOME;
    grid.innerHTML = list.length
      ? cards(0)
      : `<div class="empty empty--wide"><div class="empty__art">${I.search}</div>
          <p><strong>${o.emptyText || 'No bales match these filters.'}</strong></p>
          <p>Tell us what you want to sell and we will help you find it.</p>
          <div class="empty__actions">${base.length ? '<button type="button" class="btn btn--ghost" data-reset>Reset all</button>' : '<a class="btn btn--ghost" href="shop.html">See all bales</a>'}
          <a class="btn btn--wa" target="_blank" rel="noopener" href="${generalLink(`Hello 254 Mitumba Bales, I am looking for ${s.q || (o.lockCategory ? categoryBySlug(o.lockCategory).name.toLowerCase() : 'a bale')}. What do you have?`)}">${I.whatsapp} Ask on WhatsApp</a></div></div>`;

    drawMore();

    // Reflect the main state in the URL so results can be shared.
    const u = new URL(location.href);
    ['q', 'sort', 'min', 'max', ...MANY, ...ONE].forEach((k) => u.searchParams.delete(k));
    const put = (k, v) => u.searchParams.append(k, v);
    if (s.q) put('q', s.q);
    MANY.forEach((k) => { if (k !== 'category' || !o.lockCategory) (k === 'for' ? s.whom : s[k]).forEach((v) => put(k, v)); });
    if (s.sort !== (s.q ? 'relevance' : HOME)) put('sort', s.sort);
    if (s.video) put('video', '1');
    if (s.isnew) put('new', '1');
    if (s.priced) put('priced', '1');
    if (s.delivery) put('delivery', '1');
    if (s.min != null) put('min', s.min);
    if (s.max != null) put('max', s.max);
    if (how !== 'keep' && u.href !== location.href) {
      history[how === 'push' ? 'pushState' : 'replaceState'](null, '', u);
      // Stay where the visitor is, unless the shorter list has ended above the screen.
      const g = grid.getBoundingClientRect();
      if (g.bottom < innerHeight * 0.5 && !panel.classList.contains('is-open')) qs('.catalog__main', root).scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    o.onChange?.(s);
    return list.length;
  }

  let t;
  const isPrice = (el) => el.closest('[data-price-box]');
  form.addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset.slide) {
      const [a, b] = slides;
      // The handles push against each other and never cross.
      if (el === a && Number(a.value) > Number(b.value)) a.value = b.value;
      if (el === b && Number(b.value) < Number(a.value)) b.value = a.value;
      form.min.value = a.value; form.max.value = b.value;
      checkPrice(); bar();
    } else if (isPrice(el)) {
      if (checkPrice() && slides.length) { slides[0].value = clamp(form.min.value === '' ? floor : Number(form.min.value)); slides[1].value = clamp(form.max.value === '' ? ceil : Number(form.max.value)); bar(); }
    } else if (el.name === 'q') { clearTimeout(t); t = setTimeout(() => apply('replace'), 120); }
  });
  form.addEventListener('change', (e) => { if (!isPrice(e.target) && e.target.name !== 'q') apply(); });
  form.addEventListener('submit', (e) => { e.preventDefault(); if (applyPrice()) apply(); });
  form.addEventListener('reset', () => setTimeout(() => { form.q.value = ''; sortSel.value = HOME; price = { min: null, max: null }; drawPrice(); announce(`Filters reset. ${apply()} bales.`); }));
  sortSel.addEventListener('change', () => apply());
  sortM.addEventListener('change', () => { sortSel.value = sortM.value; apply(); });

  const shut = () => { panel.classList.remove('is-open'); document.body.classList.remove('no-scroll'); qs('[data-filters-open]', root).focus({ preventScroll: true }); };
  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-show-more]')) {
      const next = qsa('.pcard__title a', grid)[addMore()];
      next && next.focus({ preventScroll: true });
    }
    if (e.target.closest('[data-price-apply]') && applyPrice()) announce(`${apply()} bales in this price range.`);
    if (e.target.closest('[data-price-reset]')) { price = { min: null, max: null }; drawPrice(); apply(); }
    const quickB = e.target.closest('[data-quick]');
    if (quickB) {
      const el = qs(`input[name="${quickB.dataset.quick}"][value="${CSS.escape(quickB.dataset.v)}"]`, form);
      if (el) { el.checked = !el.checked; apply(); }
    }
    const chip = e.target.closest('[data-chip]');
    if (chip) {
      const n = chip.dataset.chip, v = chip.dataset.v;
      if (n === 'q') form.q.value = '';
      else if (n === 'price') { price = { min: null, max: null }; drawPrice(); }
      else { const el = qs(`input[name="${n}"][value="${CSS.escape(v)}"]`, form); el && (el.checked = false); }
      apply();
    }
    if (e.target.closest('[data-reset]')) form.reset();
    if (e.target.closest('[data-filters-open]')) { panel.classList.add('is-open'); document.body.classList.add('no-scroll'); qs('[data-filters-close]', panel).focus(); }
    if (e.target.closest('[data-filters-close]')) shut();
    if (e.target.closest('[data-filters-apply]') && applyPrice()) { apply(); shut(); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('is-open')) shut(); });

  if (o.bar) document.addEventListener('click', (e) => qsa('.fgroup[open]', form).forEach((d) => { if (!d.contains(e.target) && !panel.classList.contains('is-open')) d.open = false; }));

  // Keep the header search in step when searching from the header while on this page.
  qsa('.search input[name="q"]').forEach((i) => i.closest('form').addEventListener('submit', (e) => { e.preventDefault(); form.q.value = i.value; apply(); grid.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));

  fromUrl();
  const back = history.state?.shown || history.state?.y ? history.state : null;
  apply('keep');

  // Back and Forward between filter choices, without loading the page again.
  addEventListener('popstate', () => { if (!panel.isConnected) return; fromUrl(); apply('keep'); });
  // Remember the place in the list, so coming Back from a bale lands on the same card.
  addEventListener('pagehide', () => history.replaceState({ ...history.state, shown, y: Math.round(scrollY) }, ''));
  if (back && performance.getEntriesByType('navigation')[0]?.type === 'back_forward') {
    restored = true;
    const to = () => scrollTo({ top: back.y || 0, behavior: 'instant' });
    to();
    addEventListener('load', to, { once: true });
  }
  // More bales arrive as the visitor nears the end; the button stays for keyboards.
  const end = qs('[data-more]', root);
  addEventListener('scroll', () => { while (current.length > shown && end.getBoundingClientRect().top < innerHeight + 500) addMore(); }, { passive: true });

  // Lets a page switch category from outside the filter column (New Arrivals tabs).
  return {
    restored,
    /** One shortcut at a time: a category, or a product type such as denim. */
    pick(name, value) {
      qsa('input[name="category"], input[name="type"]', form).forEach((el) => (el.checked = el.name === name && el.value === value));
      return apply();
    },
  };
}
