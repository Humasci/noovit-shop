// IndexNow (3 Dec): tells Bing (and through it Copilot and ChatGPT search), Yandex, Seznam and Naver that a page is new
// or changed, so they crawl it within hours instead of weeks. Google does not use IndexNow (Search Console + sitemap).
// The key is public by design: it is served at /<key>.txt (public/), which proves we own the host.
import { db } from '@/lib/db/server';
import { SITE_URL } from '@/lib/site';
import { siteLive } from '@/lib/launch';
import sitemap from '@/app/sitemap';

export const INDEXNOW_KEY = 'beb1ff9d139fcdff3923ce5a852e0635';
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const STATE_KEY = 'indexnow.state'; // settings row: { "<url>": "<lastModified or ''>" } as last submitted
const MAX_PER_REQUEST = 10_000;

type State = Record<string, string>;

const stamp = (d: string | Date | undefined) => (d ? new Date(d).toISOString().slice(0, 10) : '');

export async function submitToIndexNow(urls: string[]): Promise<{ status: number; sent: number }> {
  if (!urls.length) return { status: 200, sent: 0 };
  const host = new URL(SITE_URL).host;
  let status = 200;
  for (let i = 0; i < urls.length; i += MAX_PER_REQUEST) {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`, urlList: urls.slice(i, i + MAX_PER_REQUEST) }),
    });
    status = res.status;
    // 200 = accepted, 202 = accepted while the key is checked. Anything else: stop and report.
    if (res.status !== 200 && res.status !== 202) return { status, sent: i };
  }
  return { status, sent: urls.length };
}

/**
 * Daily (cron): sends the sitemap URLs that are new, or whose lastModified moved, since the last successful submit.
 * The first run sends every URL. Only while the site is live: pre-launch pages are noindex.
 */
export async function pingChangedPages(): Promise<{ sent: number; status?: number; skipped?: string }> {
  if (!siteLive()) return { sent: 0, skipped: 'site not live' };
  if (!/^https:\/\/(www\.)?noovit\.com$/.test(SITE_URL)) return { sent: 0, skipped: 'not production' };

  const entries = await sitemap();
  const current: State = Object.fromEntries(entries.map((e) => [e.url, stamp(e.lastModified)]));

  const { data } = await db().from('settings').select('value').eq('key', STATE_KEY).maybeSingle();
  let previous: State = {};
  try { previous = data?.value ? (JSON.parse(data.value) as State) : {}; } catch { previous = {}; }

  const changed = Object.keys(current).filter((u) => !(u in previous) || previous[u] !== current[u]);
  if (!changed.length) return { sent: 0 };

  const result = await submitToIndexNow(changed);
  if (result.status === 200 || result.status === 202) {
    await db().from('settings').upsert({ key: STATE_KEY, value: JSON.stringify(current), updated_at: new Date().toISOString() }, { onConflict: 'key' });
  }
  return { sent: result.sent, status: result.status };
}
