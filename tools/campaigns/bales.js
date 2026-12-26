// The bale editor. Only the fields that differ from the original record are stored, so nothing else is touched.
import { quantityLabel } from '/assets/js/lib/quantity.js';
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const HEAD = { 'x-254': 'campaigns' };
let { bales, market, media, edits, categories, videos } = await (await fetch('/api/bales')).json();
let at = new URLSearchParams(location.search).get('id') || bales[0].id, draft = {}, dirty = false;
const orig = () => bales.find((b) => b.id === at);
const est = (f) => orig().market?.includes(f);
const val = (f) => (f in draft ? draft[f] : est(f) ? null : orig()[f]);
let timer;
const say = (t, bad) => { clearTimeout(timer); $('#say').className = bad ? 'bad' : ''; $('#say').textContent = t; if (!bad) timer = setTimeout(() => ($('#say').textContent = ''), 6000); };
const pic = (n) => `/assets/images/${media[n].dir}/${n}-${media[n].sizes[0]}.webp`;
const status = (p) => (p.published === false ? ['Hidden', 'off'] : p.market?.includes('price') ? ['Estimated price', ''] : ['Confirmed price', 'live']);

function drawList() {
  const q = $('#find').value.toLowerCase();
  $('#list').innerHTML = bales.filter((p) => p.name.toLowerCase().includes(q)).map((p) => { const [t, c] = status(p); return `<div class="row${p.id === at ? ' is-on' : ''}"><button type="button" data-id="${p.id}">${esc(p.name)}<small class="${c}">${t}</small></button></div>`; }).join('');
}
function drawPhotos() {
  $('#photos').innerHTML = val('images').map((n, i) => `<figure><img src="${pic(n)}" alt="">${i ? '' : '<b>Main photo</b> '}<span>${esc(media[n].alt)}</span><br><button type="button" data-up="${i}" aria-label="Move photo ${i + 1} earlier"${i ? '' : ' disabled'}>←</button> <button type="button" data-off="${i}" aria-label="Remove photo ${i + 1}">×</button></figure>`).join('');
}
function drawForm() {
  const p = orig(), m = market[at] || {}, opt = (a, v) => a.map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${esc(n)}</option>`).join('');
  const hint = (f, w) => (est(f) && !(f in draft) ? `<small>Showing an estimate: ${esc(w)}. Type the real figure to replace it.</small>` : '');
  const v = val('video');
  const q = val('quantity') || p.quantity;
  $('#edit').innerHTML = `<h2>${esc(p.name)}</h2><p><a href="/product.html?id=${p.id}" target="_blank">See the bale page</a></p>
  ${est('price') ? `<p class="st" style="margin-top:12px">This price is a market estimate (KSh ${m.price.toLocaleString('en-KE')}) and customers see it marked “to confirm”. Type the real price below to confirm it.<br><small>${esc(m.basis)}</small></p>` : ''}
  <form>
    <label class="w">Name<input name="name" value="${esc(val('name'))}" maxlength="80"></label>
    <label class="w">Description<textarea name="description" maxlength="400">${esc(val('description'))}</textarea></label>
    <label>Confirmed price (KSh per bale)<input name="price" type="number" min="500" step="1" value="${val('price') ?? ''}">${hint('price', 'KSh ' + m.price)}${p.priceRange ? `<small>Now a range: KSh ${p.priceRange.join(' to ')}</small>` : ''}</label>
    <label>Category<select name="category">${opt(categories, val('category'))}</select></label>
    <fieldset class="w qn"><legend>Items in one bale</legend>
      <label>How sure is the number?<select name="q.status">${opt([['confirmed', 'Confirmed: counted for this bale'], ['approximate', 'Approximate: about this many'], ['varies', 'Quantity varies by bale']], q.status)}</select></label>
      <label>Counted in<select name="q.unit">${opt([['pcs', 'Pieces'], ['pairs', 'Pairs'], ['sets', 'Sets'], ['rolls', 'Rolls']], q.unit)}</select></label>
      <label>Usual number<input name="q.typical" type="number" min="1" step="1" value="${q.typical ?? ''}"></label>
      <label>Fewest<input name="q.min" type="number" min="1" step="1" value="${q.min ?? ''}"></label>
      <label>Most<input name="q.max" type="number" min="1" step="1" value="${q.max ?? ''}"></label>
      <p class="w"><small>Customers see: <b data-q-say>${esc(quantityLabel({ quantity: q }, true))}</b>.${est('pieces') && !draft.quantity ? ' <span data-q-est>This is an estimate from Kenyan wholesale listings. Type the real figures to replace it.</span>' : ''} For one exact number, fill in only “Usual number”.</small></p>
    </fieldset>
    <label>254 rating (our own score, 3.0 to 4.8)<input name="rating" type="number" min="3" max="4.8" step="0.1" value="${val('rating') ?? ''}"><small>Shown on every card. Customer reviews are counted separately.</small></label>
    <label>Weight (kg)<input name="weightKg" type="number" min="1" step="1" value="${val('weightKg') ?? ''}">${hint('weightKg', m.weightKg)}</label>
    <label>Sizes or ages<input name="sizes" value="${esc(val('sizes') ?? '')}" maxlength="60">${hint('sizes', m.sizes)}</label>
    <label>Grade<input name="grade" value="${esc(val('grade') ?? '')}" maxlength="40"></label>
    <label>Availability<select name="availability">${opt([['confirm', 'Confirmed on WhatsApp'], ['in-stock', 'In stock'], ['sold-out', 'Sold out']], val('availability'))}</select></label>
    <label>On the website<select name="published">${opt([['yes', 'Show'], ['no', 'Hide']], val('published') === false ? 'no' : 'yes')}</select></label>
    <label>Bale video<select name="file">${opt([['', 'No video'], ...videos.map((f) => [f, f.replace('assets/videos/', '')])], v?.file || '')}</select><small>To add one, put an MP4 file in assets/videos and open this page again.</small></label>
    <label class="chk"><input type="checkbox" name="similar"${v?.similar ? ' checked' : ''}> The video shows a similar bale, not this one</label>
    <label class="chk w"><input type="checkbox" name="featured"${val('featured') ? ' checked' : ''}> Featured bale</label>
    <div class="f w"><span>Photos</span><div class="ph" id="photos"></div></div>
    <div class="f w"><span>Add a new photo</span><input id="alt" placeholder="What the photo shows, e.g. Folded blue jeans" maxlength="140" aria-label="What the photo shows"><input type="file" accept="image/*" id="new" aria-label="Choose a photo"><small>Merchandise only: no people or hands. Use only photos you own.</small></div>
    <details class="w"><summary>Choose from photos already on the website</summary><div class="ph lib">${Object.keys(media).map((n) => `<button type="button" data-pick="${n}" aria-label="Add: ${esc(media[n].alt)}"><img loading="lazy" src="${pic(n)}" alt=""></button>`).join('')}</div></details>
    <p class="w"><button class="btn btn--ghost" type="button" data-undo>Undo all changes to this bale</button></p>
  </form>`;
  drawPhotos();
}
const open = (id) => { at = id; draft = { ...(edits[id] || {}) }; dirty = false; drawList(); drawForm(); };
const touch = () => { dirty = true; };
$('#list').addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (b && (!dirty || confirm('Leave without saving this bale?'))) open(b.dataset.id); });
$('#find').addEventListener('input', drawList);
$('#edit').addEventListener('input', (e) => {
  const n = e.target.name, v = e.target.value.trim();
  if (!n) return;
  touch();
  if (n.startsWith('q.')) {
    const f = $('form', $('#edit')), get = (k) => f.elements[`q.${k}`].value, num = (k) => (get(k) === '' ? null : Number(get(k)));
    // Changing the usual number of a bale with one exact figure moves its limits along with it.
    if (n === 'q.typical') { const old = (draft.quantity || orig().quantity); if (old.min === old.max && old.min === old.typical) { f.elements['q.min'].value = v; f.elements['q.max'].value = v; } }
    const q = { typical: num('typical'), min: num('min') ?? num('typical'), max: num('max') ?? num('typical'), unit: get('unit'), status: get('status') };
    draft.quantity = q;
    $('[data-q-say]').textContent = quantityLabel({ quantity: q }, true); $('[data-q-est]')?.remove();
  } else if (['price', 'rating', 'weightKg'].includes(n)) { if (v === '') delete draft[n]; else draft[n] = Number(v); }
  else if (n === 'published') draft.published = v === 'yes';
  else if (n === 'featured') draft.featured = e.target.checked;
  else if (n === 'file' || n === 'similar') { const f = $('form', $('#edit')); draft.video = f.file.value ? { file: f.file.value, ...(f.similar.checked ? { similar: true } : {}) } : null; }
  else if (v === '' && ['sizes', 'grade'].includes(n)) draft[n] = null;
  else draft[n] = v;
});
$('#edit').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const im = [...val('images')], d = b.dataset;
  if (d.up) { im.splice(d.up - 1, 0, im.splice(d.up, 1)[0]); }
  else if (d.off) { if (im.length < 2) return say('Keep at least one photo.', true); im.splice(d.off, 1); }
  else if (d.pick) { if (im.includes(d.pick)) return; im.push(d.pick); say('Photo added.'); }
  else if ('undo' in d) { if (!confirm('Put this bale back to its original record?')) return; draft = {}; save(); return; }
  else return;
  draft.images = im; touch(); drawPhotos();
});
$('#edit').addEventListener('change', async (e) => {
  if (e.target.id !== 'new' || !e.target.files[0]) return;
  try {
    const im = await createImageBitmap(e.target.files[0]), files = [];
    if (im.width < 800) throw new Error('That photo is too small. Use one at least 800 pixels wide.');
    for (const w of [400, 800, 1440]) { if (w > im.width) continue; const c = Object.assign(document.createElement('canvas'), { width: w, height: Math.round((im.height * w) / im.width) }); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); files.push({ w, data: c.toDataURL('image/webp', 0.75).split(',')[1] }); }
    const r = await fetch('/api/photo', { method: 'POST', headers: HEAD, body: JSON.stringify({ name: at, alt: $('#alt').value, w: im.width, h: im.height, files }) }), d = await r.json();
    if (!r.ok) throw new Error((d.wrong || [d.error]).join(' '));
    media[d.name] = d.photo; draft.images = [...val('images'), d.name]; touch(); drawPhotos(); say('Photo added.');
  } catch (x) { say(x.message, true); }
  e.target.value = '';
});
async function save() {
  $('#save').disabled = true; say('Saving…');
  const r = await fetch(`/api/bale?id=${at}`, { method: 'PUT', headers: HEAD, body: JSON.stringify(draft) }), d = await r.json();
  $('#save').disabled = false;
  if (!r.ok) return say((d.wrong || [d.error]).join('\n'), true);
  ({ bales, market, media, edits, categories, videos } = await (await fetch('/api/bales')).json());
  open(at); say(d.fault ? `Saved, but the pages could not be rebuilt: ${d.fault}` : 'Saved. Publish the website to show it to customers.', !!d.fault);
}
$('#save').addEventListener('click', save);
addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });
open(bales.some((b) => b.id === at) ? at : bales[0].id);
