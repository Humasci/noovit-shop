import { ordersOpen } from '@/lib/launch';
// At-home test kit sales switches (3 Dec 2026). Kits go on sale only when KITS_OPEN=true (after the lab partner is signed);
// until then every kit page shows the waiting list. The Choose Health API is optional: without it, paid kit orders wait
// in Admin → Fulfilment to be placed by hand in the partner's portal.

export const kitsEnabled = () => process.env.KITS_OPEN === 'true';
// Kits shown in the store (homepage, shop, product pages, menus) only when they can actually be bought (9 Dec): "coming soon"
// teasers on Shopping landing pages read as an unfinished store to Google Merchant Center.
export const kitsLive = () => kitsEnabled() && ordersOpen();

// States the lab partner can't serve: Choose Health (4 Dec) ships finger-prick kits to 48 states, not NY or RI.
// Override with KIT_EXCLUDED_STATES="NY,RI".
export const kitExcludedStates = () =>
  (process.env.KIT_EXCLUDED_STATES ?? 'NY,RI')
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter((s) => /^[A-Z]{2}$/.test(s));

export const US_STATES: [string, string][] = [
  ['AL', 'Alabama'], ['AK', 'Alaska'], ['AZ', 'Arizona'], ['AR', 'Arkansas'], ['CA', 'California'], ['CO', 'Colorado'],
  ['CT', 'Connecticut'], ['DE', 'Delaware'], ['DC', 'District of Columbia'], ['FL', 'Florida'], ['GA', 'Georgia'],
  ['HI', 'Hawaii'], ['ID', 'Idaho'], ['IL', 'Illinois'], ['IN', 'Indiana'], ['IA', 'Iowa'], ['KS', 'Kansas'],
  ['KY', 'Kentucky'], ['LA', 'Louisiana'], ['ME', 'Maine'], ['MD', 'Maryland'], ['MA', 'Massachusetts'], ['MI', 'Michigan'],
  ['MN', 'Minnesota'], ['MS', 'Mississippi'], ['MO', 'Missouri'], ['MT', 'Montana'], ['NE', 'Nebraska'], ['NV', 'Nevada'],
  ['NH', 'New Hampshire'], ['NJ', 'New Jersey'], ['NM', 'New Mexico'], ['NY', 'New York'], ['NC', 'North Carolina'],
  ['ND', 'North Dakota'], ['OH', 'Ohio'], ['OK', 'Oklahoma'], ['OR', 'Oregon'], ['PA', 'Pennsylvania'], ['RI', 'Rhode Island'],
  ['SC', 'South Carolina'], ['SD', 'South Dakota'], ['TN', 'Tennessee'], ['TX', 'Texas'], ['UT', 'Utah'], ['VT', 'Vermont'],
  ['VA', 'Virginia'], ['WA', 'Washington'], ['WV', 'West Virginia'], ['WI', 'Wisconsin'], ['WY', 'Wyoming'],
];

// Age in whole years on `today` for a YYYY-MM-DD date of birth (null when the date is invalid).
export function ageOn(dob: string, today = new Date()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const birth = new Date(Date.UTC(y, mo - 1, d));
  if (birth.getUTCFullYear() !== y || birth.getUTCMonth() !== mo - 1 || birth.getUTCDate() !== d) return null;
  let age = today.getUTCFullYear() - y;
  if (today.getUTCMonth() < mo - 1 || (today.getUTCMonth() === mo - 1 && today.getUTCDate() < d)) age--;
  return age;
}
