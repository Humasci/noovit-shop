import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { dbConfigured } from '@/lib/config';
import { sendReviewRequests } from '@/lib/marketing/review-requests';
import { approveDueCommissions } from '@/lib/affiliates';
import { loadSettings } from '@/lib/settings';
import { sendProgramEmails } from '@/lib/marketing/programs';
import { pingChangedPages } from '@/lib/indexnow';

// Vercel Cron calls this daily (vercel.json) with "Authorization: Bearer <CRON_SECRET>".
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !dbConfigured()) return NextResponse.json({ error: 'Not configured' }, { status: 503 });
  const given = Buffer.from(req.headers.get('authorization') ?? '');
  const expected = Buffer.from(`Bearer ${secret}`);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const reviewRequests = await sendReviewRequests();
  const holdDays = Number((await loadSettings()).affiliate_hold_days || 30);
  const commissionsApproved = await approveDueCommissions(holdDays);
  const programEmails = await sendProgramEmails();
  // New or changed pages → Bing/Copilot/ChatGPT search via IndexNow. Never fails the cron.
  const indexNow = await pingChangedPages().catch((e: unknown) => ({ sent: 0, error: String(e) }));
  return NextResponse.json({ ok: true, reviewRequests, commissionsApproved, programEmails, indexNow });
}
