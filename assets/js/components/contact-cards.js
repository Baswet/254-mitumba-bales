import { BUSINESS } from '../data/business.js';
import { I } from './icons.js';
import { generalLink } from '../lib/whatsapp.js';

export function contactCards() {
  const L = BUSINESS.location;
  return [
    [I.whatsapp, 'WhatsApp', BUSINESS.phoneLocal, 'Fastest for prices and orders', generalLink(), '#d3f5e2', true],
    [I.phone, 'Call or text', BUSINESS.phoneDisplay, 'Same number as WhatsApp', `tel:${BUSINESS.phoneTel}`, 'var(--yellow-soft)'],
    [I.mail, 'Email', BUSINESS.email, BUSINESS.emailVerifiedOnOwnProfiles ? '' : 'As published on our business listing', `mailto:${BUSINESS.email}`, 'var(--pink-soft)'],
    [I.pin, 'Visit', `${L.building}`, `${L.market}, ${L.city}`, L.mapUrl, 'var(--orange-soft)', true],
    [I.tiktok, 'TikTok', BUSINESS.social.tiktok.handle, `${BUSINESS.tiktokStats.followers} followers`, BUSINESS.social.tiktok.url, 'var(--lilac)', true],
    [I.facebook, 'Facebook', BUSINESS.social.facebook.handle, `${BUSINESS.social.facebook.followers} followers`, BUSINESS.social.facebook.url, '#dfe9ff', true],
    [I.instagram, 'Instagram', BUSINESS.social.instagram.handle, 'Linked from our TikTok', BUSINESS.social.instagram.url, '#ffe6f2', true],
  ]
    .map(([i, k, v, s, href, c, ext]) => `<a class="ccard" style="--c:${c}" href="${href}" ${ext ? 'target="_blank" rel="noopener"' : ''}>${i}<strong>${k}</strong><span>${v}</span>${s ? `<small>${s}</small>` : ''}</a>`)
    .join('');
}
