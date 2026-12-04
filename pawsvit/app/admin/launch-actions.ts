'use server';

import { redirect, unstable_rethrow } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/admin/auth';
import { sendOpenNotices } from '@/lib/marketing/launch';
import { submitIndexNow } from '@/lib/indexnow';

const back = (msg: string): never => redirect(`/admin?msg=${encodeURIComponent(msg)}`);

// Admin overview → People waiting → "Send 'now open' emails".
export async function sendOpenNoticesAction() {
  await requireAdmin('marketing');
  let msg = '';
  try {
    const { sent, left } = await sendOpenNotices();
    msg = `${sent} "now open" ${sent === 1 ? 'email' : 'emails'} sent.${left ? ` ${left} still to go: press the button again.` : ' Everyone waiting has been told.'}`;
  } catch (e) {
    unstable_rethrow(e);
    msg = `Not sent: ${e instanceof Error ? e.message : 'unknown error'}`;
  }
  revalidatePath('/admin');
  back(msg);
}

// Admin overview → Store status → "Send all pages to Bing": every sitemap address through IndexNow (lib/indexnow.ts).
export async function submitSitemapToIndexNow() {
  await requireAdmin('marketing');
  const { default: sitemap } = await import('@/app/sitemap');
  const urls = (await sitemap()).map((e) => e.url);
  const r = await submitIndexNow(urls);
  back(r.ok ? `${urls.length} pages sent to Bing through IndexNow.` : `Not sent: ${r.skipped ?? `IndexNow answered ${r.status}`}.`);
}
