import { getStoreProducts } from '@/lib/catalog/server';
import { buyable, catalogCsv, toFeedItem } from '@/lib/feeds';

// Always current (prices, products, launch switch): built per request, the catalog itself is cached.
export const dynamic = 'force-dynamic';

export async function GET() {
  const items = buyable((await getStoreProducts()).map(toFeedItem));
  return new Response(catalogCsv(items, 'sku_id'), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
}
