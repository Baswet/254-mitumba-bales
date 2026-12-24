import { mountLayout } from '../components/layout.js';
import { pic } from '../components/bale-art.js';
import { contactList } from '../components/contact-cards.js';
import { I } from '../components/icons.js';
import { BUSINESS } from '../data/business.js';
import { generalLink } from '../lib/whatsapp.js';
import { qs, announce } from '../lib/util.js';

mountLayout('contact');
qs('[data-ct-photo]').innerHTML = pic('container-unloading-team', { sizes: '(max-width: 900px) 100vw, 50vw', eager: true });
qs('[data-contact-cards]').innerHTML = contactList();

qs('[data-map-link]').href = BUSINESS.location.mapUrl;
qs('[data-map]').innerHTML = `<iframe src="${BUSINESS.location.mapEmbed}" title="Map of Gikomba Market, Nairobi" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;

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

  const text = `Hello ${BUSINESS.name},\n\nTopic: ${d.topic}\n${d.message.trim()}\n\nName: ${d.name.trim()}\nPhone: ${d.phone.trim()}`;
  const url = via === 'mail'
    ? `mailto:${BUSINESS.email}?subject=${encodeURIComponent(`${d.topic} – website enquiry`)}&body=${encodeURIComponent(text)}`
    : generalLink(text);
  if (via === 'mail') location.href = url; else window.open(url, '_blank', 'noopener');
  status.innerHTML = `<p class="notice notice--ok" role="status">${I.check}<span>${via === 'mail' ? 'Your email app' : 'WhatsApp'} has opened with your message. Press send there to reach us. If nothing opened, <a href="${url}" ${via === 'mail' ? '' : 'target="_blank" rel="noopener"'}>tap here</a>.</span></p>`;
});
