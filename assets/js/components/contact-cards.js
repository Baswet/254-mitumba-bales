import { BUSINESS } from '../data/business.js';
import { I } from './icons.js';
import { generalLink } from '../lib/whatsapp.js';

/** Every verified way to reach the business, as a plain list of links. */
export function contactList() {
  const L = BUSINESS.location;
  return [
    [I.whatsapp, 'WhatsApp', BUSINESS.phoneLocal, 'Fastest for prices and orders', generalLink(), true],
    [I.phone, 'Call or text', BUSINESS.phoneDisplay, 'Same number as WhatsApp', `tel:${BUSINESS.phoneTel}`],
    [I.mail, 'Email', BUSINESS.email, BUSINESS.emailVerifiedOnOwnProfiles ? '' : 'As published on our business listing', `mailto:${BUSINESS.email}`],
    [I.pin, 'Visit', L.building, `${L.market}, ${L.city}`, L.mapUrl, true],
    [I.tiktok, 'TikTok', BUSINESS.social.tiktok.handle, `${BUSINESS.tiktokStats.followers} followers`, BUSINESS.social.tiktok.url, true],
    [I.facebook, 'Facebook', BUSINESS.social.facebook.handle, `${BUSINESS.social.facebook.followers} followers`, BUSINESS.social.facebook.url, true],
    [I.instagram, 'Instagram', BUSINESS.social.instagram.handle, 'Linked from our TikTok', BUSINESS.social.instagram.url, true],
  ]
    .map(([icon, k, v, s, href, ext]) => `<a href="${href}" ${ext ? 'target="_blank" rel="noopener"' : ''}>${icon}<span>${k}</span><strong>${v}</strong>${s ? `<small>${s}</small>` : ''}</a>`)
    .join('');
}
