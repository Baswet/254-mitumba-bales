// The screen of the campaign manager. The previews use the website's own banner code and styles.
import { campaign } from '/assets/js/components/banner.js';
import { isLive, today } from '/assets/js/lib/campaigns.js';
import { esc } from '/assets/js/lib/util.js';

const $ = (s, r = document) => r.querySelector(s);
const HEAD = { 'x-254': 'campaigns' };
let { list, categories, pages } = await (await fetch('/api/campaigns')).json();
const SPOTS = [['hero', 'Home: main slider'], ['double', 'Home: two banners'], ['triple', 'Home: three banners'], ...categories.map(([s, n]) => [`strip:${s}`, `${n}: strip`]), ['gallery', 'Inside 254 video page']];
const SIZE = { hero: [2000, 640, 800, 860], double: [1300, 520, 800, 440], gallery: [1300, 520, 800, 440], triple: [900, 640, 800, 340], strip: [2000, 300, 800, 330] };
const sizeOf = (c) => SIZE[c.placement.split(':')[0]];
const LINKS = [...pages.filter((p) => !/^(category|product|index|basket|inside-the)/.test(p)), ...categories.map(([s]) => `category.html?c=${s}`)];
let at = list[0]?.id, dirty = false;
const now = () => list.find((c) => c.id === at);
const inSpot = (s) => list.filter((c) => c.placement === s).sort((a, b) => a.order - b.order);

let timer;
function say(text, bad) { clearTimeout(timer); $('#say').className = bad ? 'bad' : ''; $('#say').textContent = text; if (!bad) timer = setTimeout(() => ($('#say').textContent = ''), 6000); }
const state = (c) => (c.status !== 'active' ? ['Off', 'off'] : isLive(c) ? [c.end ? `Showing until ${c.end}` : 'Showing', 'live'] : c.start && c.start > today() ? [`Starts ${c.start}`, ''] : [`Ended ${c.end}`, 'off']);

function drawList() {
  $('#list').innerHTML = SPOTS.map(([s, name]) => { const g = inSpot(s); return g.length ? `<h3>${esc(name)}</h3>${g.map((c, i) => `<div class="row${c.id === at ? ' is-on' : ''}" data-id="${c.id}"><button type="button" data-do="open"${c.id === at ? ' aria-current="true"' : ''}>${esc(c.title)}<small class="${state(c)[1]}">${esc(state(c)[0])}</small></button><button type="button" class="mv" data-do="up" ${i ? '' : 'disabled'} aria-label="Move ${esc(c.title)} up">↑</button><button type="button" class="mv" data-do="down" ${i < g.length - 1 ? '' : 'disabled'} aria-label="Move ${esc(c.title)} down">↓</button></div>`).join('')}` : ''; }).join('');
}

const page = (html) => `<!DOCTYPE html><base href="/"><link rel="stylesheet" href="assets/css/styles.css"><link rel="stylesheet" href="assets/css/market.css"><link rel="stylesheet" href="assets/css/campaigns.css"><style>body{padding:0!important;background:none;overflow:hidden}</style><body class="mk">${html}`;
function drawPreview() {
  const c = now(), f = c.placement.split(':')[0], [w, h, mw, mh] = sizeOf(c);
  const html = c.image && c.mobileImage ? campaign(c, f === 'gallery' ? 'double' : f, { eager: true }) : '<p style="padding:20px">Add both pictures to see the campaign.</p>';
  const d = $('#pd'), m = $('#pm');
  const width = { hero: 1300, double: 643, gallery: 643, triple: 424, strip: 1040 }[f];
  // Drawn at its real size on the website, then scaled to fit here.
  const room = d.parentElement.clientWidth, k = Math.min(1, room / 1300), H = f === 'strip' ? 156 : Math.round((width * h) / w);
  Object.assign(d.style, { width: `${Math.max(width, 780)}px`, height: `${H}px`, scale: k, transformOrigin: '0 0', marginBottom: `${H * k - H}px` });
  d.srcdoc = page(`<div style="width:${width}px">${html}</div>`);
  m.style.height = `${Math.round((366 * mh) / mw)}px`; m.srcdoc = page(html);
}

function drawForm() {
  const c = now();
  if (!c) { $('#edit').innerHTML = '<p>Choose a campaign, or make a new one.</p>'; return; }
  const [w, h, mw, mh] = sizeOf(c);
  const opt = (a, v) => a.map(([k, n]) => `<option value="${esc(k)}"${k === v ? ' selected' : ''}>${esc(n)}</option>`).join('');
  $('#edit').innerHTML = `<h2>${esc(c.title || 'New campaign')}</h2>
  <div class="pv"><div><h3>On a computer</h3><iframe id="pd" title="Computer preview"></iframe></div><div><h3>On a phone</h3><iframe id="pm" title="Phone preview" style="width:366px"></iframe></div></div>
  <form>
    <label class="w">Headline<input name="title" value="${esc(c.title)}" maxlength="40"></label>
    <label>Short message<input name="text" value="${esc(c.text)}" maxlength="70"></label>
    <label>Button words<input name="cta" value="${esc(c.cta)}" maxlength="24"></label>
    <label>Button opens<input name="href" value="${esc(c.href)}" list="links"><small>A page of this website, such as category.html?c=ladies</small></label><datalist id="links">${LINKS.map((l) => `<option value="${esc(l)}">`).join('')}</datalist>
    <label>Where it shows<select name="placement">${opt(SPOTS, c.placement)}</select></label>
    <label>Status<select name="status">${opt([['active', 'On'], ['inactive', 'Off']], c.status)}</select></label>
    <label>Words are<select name="ink">${opt([['light', 'Light, on a dark colour'], ['dark', 'Dark, on a light or bright colour']], c.ink)}</select></label>
    <label>Start date<input type="date" name="start" value="${c.start}"><small>Empty: starts now</small></label>
    <label>End date<input type="date" name="end" value="${c.end}"><small>Last day it shows. Empty: no end</small></label>
    <label>Computer picture<input type="file" accept="image/*" data-pic="desktop"><small>${w} × ${h}. Keep the left side plain for the words. No words in the picture.</small></label>
    <label>Phone picture<input type="file" accept="image/*" data-pic="mobile"><small>${mw} × ${mh}${c.placement === 'hero' ? '. Photo at the top, plain colour in the bottom third' : '. Keep the left half plain'}</small></label>
    <label>Colour behind the words<input type="color" name="ground" value="${c.ground}"></label>
    <label>What the picture shows (for people who cannot see it)<input name="alt" value="${esc(c.alt)}" maxlength="140"></label>
    <label class="chk w"><input type="checkbox" name="editorial"${c.editorial ? ' checked' : ''}> The person in the picture is a model, and the clothes are not our stock (adds “Styled photo”)</label>
    <p class="w"><small>Do not add a price, discount or stock claim unless it is true and in the catalogue. Use only pictures you own or have permission to use.</small></p>
    <p class="w"><button class="btn btn--ghost" type="button" data-do="drop">Remove this campaign</button></p>
  </form>`;
  drawPreview();
}

// Any picture is cropped to the right shape and turned into WebP here, in the browser.
async function picture(file, w, h, kind) {
  const im = await createImageBitmap(file);
  if (im.width < w * 0.6) throw new Error(`That picture is too small. Use one at least ${w} pixels wide.`);
  const k = Math.max(w / im.width, h / im.height), cv = Object.assign(document.createElement('canvas'), { width: w, height: h });
  cv.getContext('2d').drawImage(im, kind === 'desktop' ? w - im.width * k : (w - im.width * k) / 2, (h - im.height * k) / 2, im.width * k, im.height * k);
  const blob = await new Promise((ok) => cv.toBlob(ok, 'image/webp', 0.8));
  const r = await fetch(`/api/picture?id=${now().id}&kind=${kind}`, { method: 'POST', headers: HEAD, body: blob }), d = await r.json();
  if (!r.ok) throw new Error((d.wrong || [d.error]).join('\n'));
  return d.path;
}

const touched = () => { dirty = true; $('#save').textContent = 'Save changes'; };
$('#edit').addEventListener('input', (e) => {
  const c = now(), el = e.target;
  if (!el.name) return;
  c[el.name] = el.type === 'checkbox' ? el.checked : el.value;
  touched(); drawList();
  if (el.name === 'placement') { c.order = Math.max(0, ...inSpot(c.placement).filter((x) => x !== c).map((x) => x.order)) + 1; drawList(); drawForm(); $('[name=placement]').focus(); } else drawPreview();
});
$('#edit').addEventListener('change', async (e) => {
  const kind = e.target.dataset.pic, f = e.target.files?.[0];
  if (!kind || !f) return;
  const c = now(), [w, h, mw, mh] = sizeOf(c);
  try { c[kind === 'desktop' ? 'image' : 'mobileImage'] = await picture(f, kind === 'desktop' ? w : mw, kind === 'desktop' ? h : mh, kind); touched(); drawPreview(); say('Picture added.'); } catch (x) { say(x.message, true); }
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]');
  if (!b) return;
  const id = b.closest('[data-id]')?.dataset.id;
  if (b.dataset.do === 'open') { at = id; drawList(); drawForm(); }
  if (b.dataset.do === 'up' || b.dataset.do === 'down') {
    const g = inSpot(list.find((c) => c.id === id).placement), i = g.findIndex((c) => c.id === id), j = i + (b.dataset.do === 'up' ? -1 : 1);
    [g[i], g[j]] = [g[j], g[i]]; g.forEach((c, n) => (c.order = n + 1)); touched(); drawList();
  }
  if (b.dataset.do === 'drop' && confirm('Remove this campaign? Its pictures stay in the project. You can also just switch it off.')) { list = list.filter((c) => c.id !== at); at = list[0]?.id; touched(); drawList(); drawForm(); }
});
$('#add').addEventListener('click', () => {
  const id = `campaign-${Date.now().toString(36)}`;
  list.push({ id, placement: 'hero', order: inSpot('hero').length + 1, status: 'inactive', start: '', end: '', title: 'New campaign', text: '', cta: 'Shop now', href: 'shop.html', ground: '#2a1610', ink: 'light', image: '', mobileImage: '', alt: '', editorial: false });
  at = id; touched(); drawList(); drawForm(); $('[name=title]').select();
});
$('#save').addEventListener('click', async () => {
  $('#save').disabled = true; say('Saving…');
  try {
    const r = await fetch('/api/campaigns', { method: 'PUT', headers: { ...HEAD, 'Content-Type': 'application/json' }, body: JSON.stringify(list) }), d = await r.json();
    if (!r.ok) say((d.wrong || [d.error]).join('\n'), true);
    else { dirty = false; $('#save').textContent = 'Save'; d.fault ? say(`Saved, but the pages could not be rebuilt:\n${d.fault}`, true) : say('Saved. Publish the website to show it to customers.'); }
  } catch { say('Could not save. Is the campaign manager window still open?', true); }
  $('#save').disabled = false;
});
$('#see').addEventListener('click', () => { if (dirty) return say('Save first, then preview.', true); open(`/index.html${$('#day').value ? `?on=${$('#day').value}` : ''}`); });
addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });
$('#day').value = today();
drawList(); drawForm();
