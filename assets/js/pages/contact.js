import { mountLayout } from '../components/layout.js';
import { pic } from '../components/bale-art.js';
import { cutout } from '../data/cutouts.js';
import { createViewer } from '../components/lightbox.js';
import { openVideo } from '../components/video-modal.js';
import { VIDEOS } from '../data/videos.js';
import { MEDIA } from '../data/media.js';
import { I } from '../components/icons.js';
import { BUSINESS } from '../data/business.js';
import { generalLink } from '../lib/whatsapp.js';
import { qs, qsa, esc, announce, toast } from '../lib/util.js';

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
qs('[data-man]').innerHTML = cutout('man-standing', { alt: 'Man in a printed Hawaii shirt from one of our posts' }).replace('loading="lazy"', 'fetchpriority="high"');
qs('[data-faq]').innerHTML = [
  ['How do I order a bale?', 'Add bales to your basket or send us the bale code. We confirm the details and the current price on WhatsApp before you pay.'],
  ['Can I start with one bale?', 'Yes. Many customers begin with a single bale and build from there. Tell us what you plan to sell.'],
  ['Do you deliver?', BUSINESS.deliveryNote],
  ['Can I see a bale before I buy?', 'Most listings carry our own bale video, and you are welcome to visit the store in Gikomba.'],
]
  .map(([q, a], n) => `<details name="faq"${n ? '' : ' open'}><summary>${q}<i aria-hidden="true"></i></summary><p>${a}</p></details>`)
  .join('');

/* ---------- 2. message ---------- */
qs('[data-down]').innerHTML = I.chevron;
qs('[data-shoe]').innerHTML = cutout('sneakers-blue-hand', { alt: 'Blue high-top sneakers from one of our posts' });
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

/* ---------- 3. store ---------- */
qs('[data-map-link]').href = L.directionsUrl;
qs('[data-map]').innerHTML = `<iframe src="${L.mapEmbed}" title="Map showing 254 Mitumba Bales in Gikomba, Nairobi" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;
qs('[data-store-photo]').innerHTML = pic('bales-wall-colour', { sizes: '(max-width: 760px) 100vw, 30vw' });
qs('[data-copy]').addEventListener('click', async (e) => {
  const text = `${BUSINESS.name}, ${L.building}, ${L.market}, ${L.city}`;
  try { await navigator.clipboard.writeText(text); toast('Address copied.'); e.target.textContent = 'Address copied'; }
  catch { toast(text); }
});

/* ---------- 4. visit ---------- */
const PILE = [
  ['bales-stacked-high', 'Bales stacked in the store'],
  ['container-unloading-team', 'Offloading a container'],
  ['jeans-sorting-staff', 'Sorting jeans by hand'],
  ['college-jackets-rail', 'College jackets on the rail'],
  ['caps-shelf', 'Caps on the shelf'],
];
const photos = [...PILE, ['bales-wall-colour', 'Bales in the store']].map(([name, caption]) => ({ name, caption }));
const view = createViewer(photos);
const shot = ([name, cap], n) => `<li><button type="button" data-shot="${n}" aria-label="Open photo: ${cap}">${pic(name, { sizes: '(max-width: 760px) 46vw, 22vw', alt: MEDIA[name].alt })}</button></li>`;
qs('[data-pile]').innerHTML = shot(PILE[0], 0) + shot(PILE[1], 1)
  + `<li class="cv__note"><a href="tel:${BUSINESS.phoneTel}"><span>3rd floor</span><span>Room T4</span><u>Call when you reach the market</u></a></li>`
  + PILE.slice(2).map((p, n) => shot(p, n + 2)).join('');
qs('[data-pile]').addEventListener('click', (e) => { const b = e.target.closest('[data-shot]'); if (b) view(Number(b.dataset.shot)); });
qs('[data-store-photo]').addEventListener('click', () => view(photos.length - 1));

/* ---------- 5. social: each picture is cut into strips so the ribbon bends like paper ---------- */
const STRIPS = 9;
const ribbon = qs('[data-ribbon]');
const seenCover = new Set();
const clips = VIDEOS.filter((v) => !MEDIA[v.cover].stock && !seenCover.has(v.cover) && seenCover.add(v.cover)).sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 7);
ribbon.innerHTML = clips.map((v, n) => {
  const m = MEDIA[v.cover];
  const w = m.sizes.find((s) => s >= 800) || m.sizes[m.sizes.length - 1];
  return `<button type="button" data-clip="${n}" aria-label="Play video: ${esc(v.title)}" style="--p:${n - (clips.length - 1) / 2};" data-img="${new URL(`assets/images/${m.dir}/${v.cover}-${w}.webp`, document.baseURI).href}">${Array.from({ length: STRIPS }, (_, s) => `<i style="--s:${s - (STRIPS - 1) / 2};--b:${(s / (STRIPS - 1)) * 100}%"></i>`).join('')}</button>`;
}).join('');
// pictures load when the ribbon comes near the screen
new IntersectionObserver((en, io) => {
  if (!en.some((x) => x.isIntersecting)) return;
  io.disconnect();
  qsa('[data-img]', ribbon).forEach((b) => b.style.setProperty('--img', `url("${b.dataset.img}")`));
}, { rootMargin: '700px' }).observe(ribbon);
// drag or swipe to turn it; keyboard focus brings a picture to the middle
const PITCH = 9.55, LIMIT = ((clips.length - 1) / 2) * PITCH;
let turn = 0, from = null, moved = 0;
const setTurn = (t) => { turn = Math.max(-LIMIT, Math.min(LIMIT, t)); ribbon.style.setProperty('--turn', turn); };
ribbon.addEventListener('pointerdown', (e) => { from = { x: e.clientX, turn }; moved = 0; });
addEventListener('pointermove', (e) => {
  if (!from) return;
  const d = e.clientX - from.x;
  moved = Math.max(moved, Math.abs(d));
  if (moved > 6) { ribbon.classList.add('is-drag'); setTurn(from.turn + (d / ribbon.clientWidth) * (ribbon.clientWidth < 760 ? 13 : 28)); }
});
const drop = () => { from = null; ribbon.classList.remove('is-drag'); };
addEventListener('pointerup', drop);
addEventListener('pointercancel', drop);
ribbon.addEventListener('focusin', (e) => { const b = e.target.closest('[data-clip]'); if (b && b.matches(':focus-visible')) { setTurn((clips.length - 1 - 2 * b.dataset.clip) / 2 * PITCH); ribbon.scrollLeft = 0; } });
ribbon.addEventListener('click', (e) => { if (moved > 6) return; const b = e.target.closest('[data-clip]'); if (b) openVideo(clips[Number(b.dataset.clip)].id, clips); });
const S = BUSINESS.social;
qs('[data-social]').innerHTML = [
  ['TikTok', I.tiktok, S.tiktok, `${BUSINESS.tiktokStats.followers} followers`],
  ['Facebook', I.facebook, S.facebook, `${S.facebook.followers} followers`],
  ['Instagram', I.instagram, S.instagram, 'New stock in pictures'],
].map(([k, icon, o, s]) => `<a href="${o.url}" target="_blank" rel="noopener" aria-label="${k}, ${o.handle}">${icon}<span><b>${k}</b><small>${s}</small></span></a>`).join('');
qs('[data-social-note]').textContent = `Tap a picture to play our bale video. Followers read from our pages on ${BUSINESS.tiktokStats.asOf}.`;

/* ---------- 6. last word ---------- */
qs('[data-end-photo]').innerHTML = pic('container-full-of-bales', { sizes: '100vw', alt: '' });
qs('[data-arrow]').innerHTML = I.arrow;
qsa('[data-wa]').forEach((a) => (a.href = generalLink(`Hello ${BUSINESS.name}, I would like to talk about a bale.`)));
