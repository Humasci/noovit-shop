import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { dbConfigured } from '@/lib/config';
import { handlePartnerEvent, isLabResultPayload } from '@/lib/kits/orders';
import { realKey } from '@/lib/kits/choose-health';

// Choose Health webhooks (3 Dec 2026). Their calls carry the same `x-api-key` as our API key (or a separate
// CHOOSE_HEALTH_WEBHOOK_KEY if they issue one). Kit shipping updates are applied; lab results are acknowledged and
// discarded without being read, stored or logged: results stay in the lab's portal.
const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export async function POST(req: NextRequest) {
  const expected = process.env.CHOOSE_HEALTH_WEBHOOK_KEY || process.env.CHOOSE_HEALTH_API_KEY;
  if (!expected || !realKey(expected) || !dbConfigured()) return NextResponse.json({ error: 'Not configured' }, { status: 503 });
  if (!safeEqual(req.headers.get('x-api-key') ?? '', expected)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  const inner = (body.data && typeof body.data === 'object' ? body.data : body) as Record<string, unknown>;
  if (isLabResultPayload(inner)) return NextResponse.json({ received: true });

  try {
    const result = await handlePartnerEvent(body);
    return NextResponse.json({ received: true, result });
  } catch (err) {
    console.error('Choose Health webhook failed', err instanceof Error ? err.message : err);
    return NextResponse.json({ error: 'Processing failed' }, { status: 500 });
  }
}
