import { mountLayout } from '../components/layout.js';
import { pic } from '../components/bale-art.js';
import { cutout } from '../data/cutouts.js';
import { createViewer } from '../components/lightbox.js';
import { VIDEOS } from '../data/videos.js';
import { MEDIA } from '../data/media.js';
import { I } from '../components/icons.js';
import { BUSINESS } from '../data/business.js';
import { generalLink } from '../lib/whatsapp.js';
import { qs, qsa, esc, compact, announce, toast } from '../lib/util.js';

mountLayout('contact');
const L = BUSINESS.location;

/* ---------- 1. hero ---------- */
qs('[data-ways]').innerHTML = [
  ['WhatsApp', BUSINESS.phoneLocal, 'Prices, photos and orders', generalLink(`Hello ${BUSINESS.name}, I would like to ask about your bales.`), true],
  ['Call or text', BUSINESS.phoneDisplay, 'The same number', `tel:${BUSINESS.phoneTel}`],
  ['Email', BUSINESS.email, 'For longer enquiries', `mailto:${BUSINESS.email}`],
]
  .map(([k, v, s, href, ext]) => `<a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}><b>${k}</b><strong>${v}</strong><small>${s}</small></a>`)
  .join('');
qs('[data-man]').innerHTML = cutout('man-standing', { alt: 'Man in a printed Hawaii shirt' }).replace('loading="lazy"', 'fetchpriority="high"');

/* ---------- 2. questions: each answer has one photo and one next step ---------- */
qs('[data-faq]').innerHTML = [
  ['How do I order a bale?', 'Add bales to your basket or send us the bale code. We confirm the price and stock on WhatsApp before you pay.', 'jeans-stack-tags', 'Browse all bales', 'shop.html'],
  ['Can I start with one bale?', 'Yes. Start with one bale and build from there. Tell us what you plan to sell.', 'bale-fleece-pajamas', 'Tell us what you sell', '#message', 'Placing an order'],
  ['Do you deliver?', BUSINESS.deliveryNote, 'truck-bales-street', 'Ask about delivery', '#message', 'Delivery'],
  ['Can I see a bale before I buy?', 'Yes. Watch the bale video or visit our store in Gikomba.', 'dresses-opened-bale', 'Watch bale videos', 'inside-254.html'],
]
  .map(([q, a, photo, go, href, topic], n) => `<details name="faq"${n ? '' : ' open'}><summary><span><i aria-hidden="true"></i>${q}</span></summary><div class="qa__a"><p>${a}</p><a href="${href}"${topic ? ` data-topic="${topic}"` : ''}>${go}</a><div class="qa__pic">${pic(photo, { sizes: '(max-width: 760px) 40vw, 310px' })}</div></div></details>`)
  .join('');
// fetch the photos in closed answers as the questions come near, so none opens blank
new IntersectionObserver((en, io) => { if (en.some((x) => x.isIntersecting)) { qsa('.qa img').forEach((i) => (i.loading = 'eager')); io.disconnect(); } }, { rootMargin: '400px' }).observe(qs('.qa'));

/* ---------- 3. message ---------- */
qs('[data-topics]').innerHTML = ['Stock and prices', 'Placing an order', 'Delivery', 'Visiting the store', 'Something else']
  .map((t, i) => `<label><input type="radio" name="topic" value="${t}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('');
// a question about delivery arrives with Delivery already ticked
qsa('[data-topic]').forEach((a) => a.addEventListener('click', () => { qs(`[name="topic"][value="${a.dataset.topic}"]`).checked = true; }));
qs('[data-shoe]').innerHTML = cutout('sneakers-blue-hand', { alt: 'Blue high-top sneakers' });
qs('[data-wa-icon]').innerHTML = I.whatsapp;
const validPhone = (v) => /^(?:\+?254|0)(?:7|1)\d{8}$/.test(v.replace(/[\s-]/g, ''));
const form = qs('[data-contact-form]');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const via = e.submitter?.value || 'wa';
  const d = Object.fromEntries(new FormData(form));
  const errs = {
    name: d.name.trim().length < 2 ? 'Please enter your name.' : '',
    phone: !validPhone(d.phone) ? 'Enter a Kenyan mobile number, e.g. 0712 345 678.' : '',
    message: d.message.trim().length < 5 ? 'Please write a short message.' : '',
  };
  let first = null;
  for (const [k, msg] of Object.entries(errs)) {
    const el = form.elements[k];
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    msg ? el.setAttribute('aria-describedby', `e-m-${k}`) : el.removeAttribute('aria-describedby');
    qs(`#e-m-${k}`).textContent = msg;
    if (msg && !first) first = el;
  }
  const status = qs('[data-form-status]');
  if (first) { first.focus(); announce('Please fix the highlighted fields.'); status.innerHTML = ''; return; }
  const text = `Hello ${BUSINESS.name},\n\nSubject: ${d.topic}\n${d.bale.trim() ? `Bale: ${d.bale.trim()}\n` : ''}${d.message.trim()}\n\nName: ${d.name.trim()}\nPhone: ${d.phone.trim()}`;
  const url = via === 'mail'
    ? `mailto:${BUSINESS.email}?subject=${encodeURIComponent(`${d.topic} – website enquiry`)}&body=${encodeURIComponent(text)}`
    : generalLink(text);
  if (via === 'mail') location.href = url; else window.open(url, '_blank', 'noopener');
  status.innerHTML = `<p class="notice notice--ok" role="status">${I.check}<span>Your message is typed in ${via === 'mail' ? 'your email app' : 'WhatsApp'}. <b>Press send there to reach us.</b> If nothing opened, <a href="${esc(url)}" ${via === 'mail' ? '' : 'target="_blank" rel="noopener"'}>tap here</a>.</span></p>`;
});

/* ---------- 4. store ---------- */
qs('[data-map-link]').href = L.directionsUrl;
qs('[data-map]').innerHTML = `<iframe src="${L.mapEmbed}" title="Map showing 254 Mitumba Bales in Gikomba, Nairobi" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;
qs('[data-store-photo]').innerHTML = pic('bennar-among-bales', { sizes: '(max-width: 760px) 100vw, 30vw' });
qs('[data-copy]').addEventListener('click', async (e) => {
  const text = `${BUSINESS.name}, ${L.building}, ${L.market}, ${L.city}`;
  try { await navigator.clipboard.writeText(text); toast('Address copied.'); e.target.textContent = 'Address copied'; }
  catch { toast(text); }
});

/* ---------- 5. visit: the bale ---------- */
const LAYERS = [
  ['jeans-sorting-table', 'Going through the denim', '50% 42%'],
  ['truck-bales-street', 'A full load arrives', '50% 45%'],
  ['fleece-rack', 'Fleece on the rail', '50% 40%'],
  ['dresses-opened-bale', 'Dresses, fresh from the bale', '50% 55%'],
  ['sneakers-heap-pink', 'Sneakers by the heap', '50% 55%'],
  ['caps-wall-white', 'Caps on the shelf', '50% 50%'],
];
const view = createViewer([...LAYERS, ['bennar-among-bales', 'In the store']].map(([name, caption]) => ({ name, caption })));
const bale = qs('[data-bale]');
bale.innerHTML = `<div class="dv__stack">${LAYERS.map(([n, cap, at], i) => `<button type="button" data-layer="${i}" class="${i === 3 ? 'is-on' : ''}" aria-label="Open photo: ${cap}" style="--at:${at}">${pic(n, { sizes: '(max-width: 760px) 100vw, 56vw', alt: '' })}<span>${cap}</span></button>`).join('')}</div>
  <i class="dv__strap" aria-hidden="true"></i><i class="dv__strap dv__strap--cut" aria-hidden="true"><b></b><b></b></i>
  <a class="dv__tag" href="${L.directionsUrl}" target="_blank" rel="noopener"><strong>3rd Floor<br>Room T4</strong><span>Platinum 7 Building<br>${L.market}, ${L.city}</span><u>Get directions</u></a>`;
const layers = qsa('[data-layer]', bale);
const openLayer = (b) => layers.forEach((x) => x.classList.toggle('is-on', x === b));
bale.addEventListener('pointerover', (e) => { const b = e.target.closest('[data-layer]'); if (b && e.pointerType === 'mouse') openLayer(b); });
bale.addEventListener('focusin', (e) => { const b = e.target.closest('[data-layer]'); if (b?.matches(':focus-visible')) openLayer(b); });
// first tap opens a layer, a tap on the open layer shows the whole photograph
bale.addEventListener('click', (e) => {
  const b = e.target.closest('[data-layer]');
  if (b) b.classList.contains('is-on') ? view(Number(b.dataset.layer)) : openLayer(b);
});
new IntersectionObserver((en, io) => { if (en.some((x) => x.isIntersecting)) { bale.classList.add('is-cut'); io.disconnect(); } }, { threshold: 0.45 }).observe(bale);
qs('[data-store-photo]').addEventListener('click', () => view(LAYERS.length));

/* ---------- 6. social: one player. A picture in the strip changes what it plays ---------- */
const used = new Set();
const clips = VIDEOS.filter((v) => !MEDIA[v.cover].stock && !used.has(v.cover) && used.add(v.cover)).sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 10);
const screen = qs('[data-screen]'), film = qs('[data-strip]');
let clip = Math.max(0, clips.findIndex((v) => v.cover === 'leather-jackets-tan'));
const post = (v) => `${BUSINESS.social.tiktok.url}/video/${v.id}`;
function poster(focus) {
  const v = clips[clip];
  screen.className = 'fb__screen';
  screen.innerHTML = `<button type="button" class="fb__poster" data-play aria-label="Play video: ${esc(v.title)}">${pic(v.cover, { sizes: '(max-width: 760px) 74vw, 380px', alt: '' })}<span class="fb__play">${I.play}</span><span class="fb__cap"><b>${esc(v.title)}</b>${v.views ? `${compact(v.views)} views on TikTok` : 'Play video'}</span></button>`;
  if (focus) qs('[data-play]', screen).focus({ preventScroll: true });
}
// TikTok's own player, loaded only after a press, so sound never starts by itself.
function play() {
  const v = clips[clip];
  screen.className = 'fb__screen is-playing';
  screen.innerHTML = `<iframe src="https://www.tiktok.com/player/v1/${v.id}?autoplay=1&rel=0&description=0" title="TikTok video: ${esc(v.title)}" allow="autoplay; fullscreen; encrypted-media" allowfullscreen></iframe><div class="fb__bar"><a href="${post(v)}" target="_blank" rel="noopener">Open on TikTok</a><button type="button" data-stop>${I.close} Close</button></div>`;
  qs('[data-stop]', screen).focus({ preventScroll: true });
  announce(`Playing ${v.title}`);
}
const mark = () => qsa('button', film).forEach((b, i) => (b.hidden = i === clip)); // the one in the player leaves the strip
film.innerHTML = clips.map((v, i) => `<button type="button" data-clip="${i}" aria-label="Play video: ${esc(v.title)}">${pic(v.cover, { sizes: '(max-width: 760px) 44vw, 300px', alt: '' })}<span>${I.play}${esc(v.title)}</span></button>`).join('');
poster(); mark();
screen.addEventListener('click', (e) => { if (e.target.closest('[data-play]')) play(); else if (e.target.closest('[data-stop]')) poster(true); });
screen.addEventListener('keydown', (e) => { if (e.key === 'Escape' && screen.classList.contains('is-playing')) poster(true); });
film.addEventListener('click', (e) => {
  const b = e.target.closest('[data-clip]');
  if (!b) return;
  clip = Number(b.dataset.clip); mark(); play();
  screen.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
});
// a video left behind stops talking
new IntersectionObserver(([x]) => { if (!x.isIntersecting) qs('iframe', screen)?.contentWindow.postMessage({ type: 'pause', 'x-tiktok-player': true }, 'https://www.tiktok.com'); }).observe(screen);

const S = BUSINESS.social;
qs('[data-social]').innerHTML = [
  ['TikTok', I.tiktok, S.tiktok, `${BUSINESS.tiktokStats.followers} followers`],
  ['Facebook', I.facebook, S.facebook, `${S.facebook.followers} followers`],
  ['Instagram', I.instagram, S.instagram, 'New stock photos'],
].map(([k, icon, o, s]) => `<a href="${o.url}" target="_blank" rel="noopener" aria-label="${k}, ${o.handle}, ${s}">${icon}<b>${k}</b><span>${s}</span></a>`).join('');
qs('[data-social-note]').textContent = `Followers on ${BUSINESS.tiktokStats.asOf}.`;
