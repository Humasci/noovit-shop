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
