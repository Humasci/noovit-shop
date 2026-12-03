import 'server-only';
import { SITE_URL } from '@/lib/site';
import { siteLive } from '@/lib/launch';

// IndexNow (3 Dec 2026): tells Bing (and Yandex, Seznam, Naver; Bing shares it with ChatGPT search and Copilot) the
// moment a page changes, instead of waiting for a crawl. The key (Vercel env INDEX_NOW_KEY, 8–128 letters, digits or
// dashes) is published at /indexnow-key.txt and named as keyLocation in every submission. Production only, and only
// while the site is public (pre-launch pages are noindex, so there is nothing to submit).
export const indexNowKey = () => {
  const k = (process.env.INDEX_NOW_KEY ?? '').trim();
  return /^[a-zA-Z0-9-]{8,128}$/.test(k) ? k : null;
};

export async function submitIndexNow(urls: string[]): Promise<{ ok: boolean; status?: number; skipped?: string }> {
  const key = indexNowKey();
  if (!key) return { ok: false, skipped: 'no INDEX_NOW_KEY' };
  if (process.env.VERCEL_ENV !== 'production') return { ok: false, skipped: 'not production' };
  if (!siteLive()) return { ok: false, skipped: 'site not public yet' };
  const list = [...new Set(urls)].filter((u) => u.startsWith(SITE_URL)).slice(0, 10_000);
  if (!list.length) return { ok: false, skipped: 'nothing to send' };
  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(SITE_URL).host, key, keyLocation: `${SITE_URL}/indexnow-key.txt`, urlList: list }),
      signal: AbortSignal.timeout(10_000),
    });
    return { ok: res.status === 200 || res.status === 202, status: res.status };
  } catch {
    return { ok: false, skipped: 'IndexNow did not answer' };
  }
}
