// Which campaigns show today. Dates are read in Nairobi time, on the visitor's device, so a campaign starts and
// ends by itself without anyone touching the site.
import { CAMPAIGNS } from '../data/campaigns.js';

const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
/** Today in Nairobi as YYYY-MM-DD. On this computer only, ?on=2027-01-05 shows the site as it will be that day. */
export function today() {
  const on = local && new URLSearchParams(location.search).get('on');
  return on && /^\d{4}-\d\d-\d\d$/.test(on) ? on : new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Nairobi' });
}
export const isLive = (c, day = today()) => c.status === 'active' && (!c.start || c.start <= day) && (!c.end || c.end >= day);
export const campaignsFor = (placement, day) => CAMPAIGNS.filter((c) => c.placement === placement && isLive(c, day)).sort((a, b) => a.order - b.order);
