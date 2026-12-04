import type { Metadata } from 'next';
import { ShopBrowser, TypeFilter } from '@/components/shop/ShopBrowser';
import { getStoreCollections, getStoreProducts } from '@/lib/catalog/server';
import { JsonLd } from '@/components/seo/JsonLd';
import { pageLd } from '@/lib/structured-data';
import { productPath } from '@/lib/urls';

export const metadata: Metadata = {
  title: 'Shop Supplements for Dogs and Cats | Pawsvit',
  description: 'Hip and joint, calming, probiotic, and skin and coat supplements for dogs and cats, dosed by weight. Free US shipping and a 90-day guarantee.',
  alternates: { canonical: '/shop' },
};

const TYPES: string[] = ['all', 'best-sellers', 'dog', 'cat'];

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ type?: string; species?: string }> }) {
  const { type, species } = await searchParams;
  const wanted = species ?? type;
  const initialType = (wanted && TYPES.includes(wanted) ? wanted : 'all') as TypeFilter;
  const [products, collections] = await Promise.all([getStoreProducts(), getStoreCollections()]);
  return (
    <>
    <JsonLd data={pageLd({ path: '/shop', name: 'Shop all supplements for dogs and cats', crumbs: [['Shop', '/shop']], items: products.map((p) => ({ name: p.name, path: productPath(p.slug) })) })} />
    <ShopBrowser
      key={initialType}
      products={products}
      initialType={initialType}
      collections={collections.map((c) => ({ slug: c.slug, title: c.title }))}
    />
    </>
  );
}
