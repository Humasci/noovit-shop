import { getStoreProducts } from '@/lib/catalog/server';
import { buyable, googleFeed, toFeedItem } from '@/lib/feeds';
import { SITE_URL } from '@/lib/site';

// Always current (prices, products, launch switch): built per request, the catalog itself is cached.
export const dynamic = 'force-dynamic';

export async function GET() {
  const items = buyable((await getStoreProducts()).map(toFeedItem));
  return new Response(googleFeed(items, SITE_URL), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
