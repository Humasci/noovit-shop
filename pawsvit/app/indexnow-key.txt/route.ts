import { indexNowKey } from '@/lib/indexnow';

// The IndexNow key file (lib/indexnow.ts): search engines fetch it to check that our submissions are really ours.
export const dynamic = 'force-dynamic';

export function GET() {
  const key = indexNowKey();
  if (!key) return new Response('Not found', { status: 404 });
  return new Response(key, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
