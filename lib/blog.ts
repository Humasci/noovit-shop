import 'server-only';
import { unstable_cache } from 'next/cache';
import { db } from '@/lib/db/server';
import { dbConfigured } from '@/lib/config';

export const BLOG_TAG = 'blog';

export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  coverImage: string | null;
  coverAlt: string; // describes the cover for search engines and screen readers (falls back to the title)
  coverSize: { width: number; height: number } | null; // known size of built-in covers (layout stability, structured data)
  author: string;
  status: 'draft' | 'published';
  publishedAt: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: string;
}

interface PostRow {
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover_image: string | null;
  author: string;
  status: 'draft' | 'published';
  published_at: string | null;
  seo_title: string | null;
  seo_description: string | null;
  updated_at: string;
}

// Default cover photos for Journal posts without one set in Admin (owner photos, 20 Nov).
// Alt text for the built-in covers (5 Dec, SEO): describe what is in the picture, with the article's topic in plain
// words; no claims, no keyword stuffing.
const COVER_ALT: Record<string, string> = {
  'magnesium-glycinate-for-women': 'Magnesium glycinate capsules beside a glass supplement bottle and a cup of chamomile tea on a linen tablecloth',
  'magnesium-and-ashwagandha-together': 'Dried ashwagandha root and white supplement capsules on a linen table next to a glass of water',
  'can-you-test-magnesium-at-home': 'At-home finger-prick blood test kit with a lancet, a sample vial and gauze on a stone tray',
  'does-creatine-cause-hair-loss': 'Creatine monohydrate powder in a glass dish beside a wooden hairbrush',
  'ubiquinol-vs-ubiquinone': 'Two amber CoQ10 softgels in a clear glass dish in warm sunlight',
  'magnesium-glycinate-vs-threonate': 'Magnesium powder and magnesium capsules in two ceramic bowls',
  'when-to-take-magnesium-for-sleep': 'Magnesium capsules on a bedside table at night beside a lamp, a glass of water and a book',
  'creatine-loading-phase': 'A scoop of creatine monohydrate powder next to a glass of water',
  'magnesium-glycinate-vs-citrate-vs-oxide': 'Magnesium capsules, tablets and powder in three glass bowls, showing different supplement forms',
};
const JOURNAL_IMAGE_SIZE = { width: 1376, height: 768 }; // public/images/journal/*.jpg

const JOURNAL_COVERS: Record<string, string> = {
  'creatine-for-women': '/images/women/creatine-for-women.jpg',
  'ashwagandha-for-women': '/images/women/ashwagandha-for-women.jpg',
  // Feature images (owner, 5 Dec; still lifes, no text or doses on them): public/images/journal/<slug>.jpg
  ...Object.fromEntries(
    ['magnesium-glycinate-for-women', 'magnesium-and-ashwagandha-together', 'can-you-test-magnesium-at-home', 'does-creatine-cause-hair-loss', 'ubiquinol-vs-ubiquinone', 'magnesium-glycinate-vs-threonate', 'when-to-take-magnesium-for-sleep', 'creatine-loading-phase', 'magnesium-glycinate-vs-citrate-vs-oxide'].map((s) => [s, `/images/journal/${s}.jpg`])
  ),
};

export const toPost = (r: PostRow): Post => ({
  slug: r.slug,
  title: r.title,
  excerpt: r.excerpt,
  body: r.body,
  coverImage: r.cover_image || JOURNAL_COVERS[r.slug] || null,
  coverAlt: (!r.cover_image && COVER_ALT[r.slug]) || r.title,
  coverSize: !r.cover_image && JOURNAL_COVERS[r.slug]?.startsWith('/images/journal/') ? JOURNAL_IMAGE_SIZE : null,
  author: r.author,
  status: r.status,
  publishedAt: r.published_at,
  seoTitle: r.seo_title,
  seoDescription: r.seo_description,
  updatedAt: r.updated_at,
});

export async function loadPosts(includeDrafts = false): Promise<Post[]> {
  if (!dbConfigured()) return [];
  let q = db().from('posts').select('*').order('published_at', { ascending: false, nullsFirst: true });
  if (!includeDrafts) q = q.eq('status', 'published').lte('published_at', new Date().toISOString());
  const { data, error } = await q;
  if (error) throw error;
  return (data as PostRow[]).map(toPost);
}

// Published posts only; revalidated hourly so scheduled posts appear on time.
export const getPublishedPosts = unstable_cache(() => loadPosts(false), ['posts-v1'], { tags: [BLOG_TAG], revalidate: 3600 });
