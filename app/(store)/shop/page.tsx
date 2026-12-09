import type { Metadata } from 'next';
import { ShopBrowser, TypeFilter } from '@/components/shop/ShopBrowser';
import { getStoreCollections, getStoreProducts } from '@/lib/catalog/server';
import { PRODUCT_TYPES } from '@/data/products';
import { JsonLd } from '@/components/seo/JsonLd';
import { pageLd } from '@/lib/structured-data';
import { productPath } from '@/lib/urls';
import { TEST_KITS, kitSummary } from '@/lib/tests';
import { kitsLive } from '@/lib/kits/config';

// At-home test kits (owner, 24 Nov: tests on the shop page too).
const KITS = TEST_KITS.map(kitSummary);
// Kits appear in the shop only while they can be bought (9 Dec).
const shopKits = () => (kitsLive() ? KITS : []);

export const metadata: Metadata = {
  title: "Magnesium, Lion's Mane & Creatine Supplements | Noovit",
  description: 'Evidence-led supplements for sleep, stress, focus, joints, skin and energy, plus at-home health tests (coming soon). Filter by vegan, gluten-free and more.',
  alternates: { canonical: '/shop' },
};

const TYPES: string[] = ['all', 'best-sellers', 'tests', ...PRODUCT_TYPES.map((t) => t.value)];

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const initialType = (type && TYPES.includes(type) ? type : 'all') as TypeFilter;
  const [products, collections] = await Promise.all([getStoreProducts(), getStoreCollections()]);
  return (
    <>
    <JsonLd data={pageLd({ path: '/shop', name: 'Shop all supplements', crumbs: [['Shop', '/shop']], items: products.map((p) => ({ name: p.name, path: productPath(p.slug) })) })} />
    <ShopBrowser
      key={initialType}
      products={products}
      kits={shopKits()}
      initialType={initialType}
      collections={collections.map((c) => ({ slug: c.slug, title: c.title }))}
    />
    </>
  );
}
