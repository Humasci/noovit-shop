import { getStoreProducts } from '@/lib/catalog/server';
import { googleFeed, kitFeedItems, toFeedItem } from '@/lib/feeds';
import { SITE_URL } from '@/lib/site';

// Always current (prices, products, launch switch): built per request, the catalog itself is cached.
export const dynamic = 'force-dynamic';

export async function GET() {
  const items = [...(await getStoreProducts()).map(toFeedItem), ...kitFeedItems()]; // test kits: Google + ChatGPT only, never Meta/TikTok (lib/feeds/kits.ts)
  return new Response(googleFeed(items, SITE_URL), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
