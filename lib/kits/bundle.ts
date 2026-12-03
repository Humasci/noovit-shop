import { packOptions } from '@/data/products';
import { supplementsForKit } from '@/lib/test-pairings';
import type { Product } from '@/types';

// Test + supplement bundle (3 Dec 2026): on a kit's order form, one bottle of the first active supplement paired with
// that kit (lib/test-pairings.ts), $5 off its one-bottle price. Shown only when kits are on sale. Kits with no pairing
// (thyroid, heart, kidney, liver, AMH: safety and claims rules) offer no add-on.
export const ADDON_OFF = 5;

export interface KitAddon { slug: string; name: string; regular: number; price: number }

export function kitAddon(kitSlug: string, catalog: Product[]): KitAddon | null {
  for (const slug of supplementsForKit(kitSlug)) {
    const p = catalog.find((x) => x.slug === slug && x.status === 'active' && !x.bundleItems?.length);
    const one = p && packOptions(p, 'one-time').find((o) => o.bottles === 1);
    if (p && one) {
      const regular = Math.round(one.pricePerBottle * 100) / 100;
      return { slug: p.slug, name: p.name, regular, price: Math.max(0, regular - ADDON_OFF) };
    }
  }
  return null;
}
