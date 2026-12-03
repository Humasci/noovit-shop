import { getStoreProducts } from '@/lib/catalog/server';
import { buyable, googleCsv, kitFeedItems, toFeedItem } from '@/lib/feeds';

// Google feed as CSV, for the Google Sheet version of the feed (IMPORTDATA). Always current: built per request.
export const dynamic = 'force-dynamic';

export async function GET() {
  const items = buyable([...(await getStoreProducts()).filter((p) => p.productType !== 'pets').map(toFeedItem), ...kitFeedItems()]); // test kits: Google + ChatGPT only, never Meta/TikTok (lib/feeds/kits.ts)
  return new Response(googleCsv(items), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
}
