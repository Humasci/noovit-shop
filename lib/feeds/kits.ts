import { ordersOpen } from '@/lib/launch';
import { kitsEnabled, kitExcludedStates } from '@/lib/kits/config';
import { TEST_KITS, TEST_CATEGORIES, kitForSale } from '@/lib/tests';
import { testPath } from '@/lib/urls';
import { SITE_URL } from '@/lib/site';
import type { FeedItem } from '@/lib/feeds';

// At-home test kits in the shopping feeds (3 Dec 2026). Only kits we can sell (price + lab product, not hidden), in
// stock only once KITS_OPEN and orders are open. Facts only (markers, sample type, age, states), no health claims.
// Google Merchant Center and the ChatGPT feed only: Meta and TikTok catalogs exist for retargeting by pixel, and we
// never retarget anyone on which test they viewed (FTC Health Breach Notification Rule, WA My Health My Data Act).
const CATEGORY = 'Health & Beauty > Health Care > Medical Tests';

const list = (xs: string[]) => (xs.length < 3 ? xs.join(' and ') : `${xs.slice(0, -1).join(', ')}, and ${xs[xs.length - 1]}`);
// "Cholesterol panel" → "cholesterol panel" in running text; acronyms (TSH, ApoB, eGFR, hs-CRP) stay as they are.
const lower = (s: string) => (/^[A-Z][a-z]+(?=\s|$)/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

export function kitFeedItems(): FeedItem[] {
  const open = kitsEnabled() && ordersOpen();
  const states = kitExcludedStates();
  return TEST_KITS.filter(kitForSale).map((k) => {
    const markers = k.markers.map((m) => m.name);
    const category = TEST_CATEGORIES.find((c) => c.id === k.category)?.name ?? '';
    return {
      id: k.slug,
      title: `Noovit ${k.name} – At-Home Blood Test Kit – ${markers.join(', ')}`.slice(0, 150),
      description: [
        `At-home finger-prick blood test kit. Measures ${list(markers.map(lower))}.`,
        'You collect a small sample at home and post it back in the prepaid envelope. A CLIA-certified US lab analyzes it and a clinician reviews the results, which you view online.',
        `Adults 18+.${states.length ? ` Not available in ${list(states)}.` : ''} A wellness screen, not a diagnosis.`,
      ].join(' '),
      link: `${SITE_URL}${testPath(k.slug)}`,
      image: `${SITE_URL}/images/kits/${k.slug}.jpg`,
      extraImages: [],
      inStock: open,
      price: `${k.price.toFixed(2)} USD`,
      category: CATEGORY,
      productType: ['At-home tests', category].filter(Boolean).join(' > '),
      highlights: [],
      isBundle: false,
      goal: category,
      forHer: k.sex === 'female',
      kit: true,
    };
  });
}
