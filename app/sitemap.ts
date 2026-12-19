import type { MetadataRoute } from 'next';
import { getStoreCollections, getStoreProducts } from '@/lib/catalog/server';
import { SITE_URL, productImageUrl } from '@/lib/site';
import { getPublishedPosts } from '@/lib/blog';
import { GOAL_PAGES } from '@/lib/goals';
import { GUIDES } from '@/lib/guides';
import { ADVISORS } from '@/data/content';
import { siteLive } from '@/lib/launch';
import { PUBLIC_EARLY_GUIDES, PUBLIC_EARLY_PROGRAMS } from '@/lib/public-early';
import { MEN_LIVE } from '@/lib/men';
import { kitsEnabled } from '@/lib/kits/config';
import { ordersOpen } from '@/lib/launch';
import { liveGoalSlugs } from '@/lib/goals';
import { TEST_KITS } from '@/lib/tests';
import { productPath } from '@/lib/urls';
import { LIFESTYLE } from '@/lib/lifestyle';

const lifestyleImages = (slug: string) => { const l = LIFESTYLE[slug]; return l ? [l.src, ...(l.detail ? [l.detail.src] : [])].map((src) => `${SITE_URL}${src}`) : []; };

// Always current (prices, products, launch switch): built per request, the catalog itself is cached.
export const dynamic = 'force-dynamic';

const PAGES = ['', '/womens-health', ...(MEN_LIVE ? ['/mens-health'] : []), '/shop', '/stacks', '/quiz', '/about', '/reviews', '/faq', '/contact', '/policies/delivery-returns', '/policies/privacy', '/policies/terms', '/policies/consumer-health-data', '/policies/accessibility', ...PUBLIC_EARLY_PROGRAMS];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Pre-launch every page is noindex (the coming-soon page), so listing them would only produce "noindex page in
  // sitemap" errors in Search Console and audits. The full sitemap appears once SITE_LIVE=true (after a redeploy).
  // The guides that are public early (lib/public-early.ts) are listed now.
  if (!siteLive()) return [
    { url: `${SITE_URL}/guides`, changeFrequency: 'weekly', priority: 0.6 },
    ...PUBLIC_EARLY_PROGRAMS.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...GUIDES.filter((g) => PUBLIC_EARLY_GUIDES.includes(g.slug)).map((g) => ({ url: `${SITE_URL}/guides/${g.slug}`, lastModified: g.updated, changeFrequency: 'monthly' as const, priority: 0.7, images: [`${SITE_URL}/guide-image/${g.slug}`] })),
  ];
  const [products, collections, posts] = await Promise.all([getStoreProducts(), getStoreCollections(), getPublishedPosts()]);
  // /blog is listed only once it has posts (noindex until then).
  // Test kits only once they can be bought (7 Dec, owner): until then their pages stay out of the sitemap and are noindex.
  const kitPages = kitsEnabled() && ordersOpen() ? ['/at-home-tests', ...TEST_KITS.map((k) => `/at-home-tests/${k.slug}`)] : [];
  const live = liveGoalSlugs(products);
  const pages = [...PAGES, ...kitPages, ...(posts.length ? ['/blog'] : [])];
  return [
    ...pages.map((path) => ({ url: `${SITE_URL}${path}`, changeFrequency: 'weekly' as const, priority: path === '' ? 1 : 0.6 })),
    { url: `${SITE_URL}/guides`, changeFrequency: 'weekly' as const, priority: 0.6 },
    { url: `${SITE_URL}/answers`, changeFrequency: 'weekly' as const, priority: 0.7 },
    ...ADVISORS.filter((a) => a.slug).map((a) => ({ url: `${SITE_URL}/experts/${a.slug}`, changeFrequency: 'monthly' as const, priority: 0.4 })),
    ...GUIDES.map((g) => ({ url: `${SITE_URL}/guides/${g.slug}`, lastModified: g.updated, changeFrequency: 'monthly' as const, priority: 0.7, images: [`${SITE_URL}/guide-image/${g.slug}`] })),
    ...GOAL_PAGES.filter((g) => live.includes(g.slug)).map((g) => ({ url: `${SITE_URL}/goals/${g.slug}`, changeFrequency: 'weekly' as const, priority: 0.7 })),
    // Image entries help Google Images / Shopping find the bottle photos.
    // Product photo first, then the page's anatomy illustrations (lib/lifestyle.ts), so Google Images finds them too.
    ...products.map((p) => ({ url: `${SITE_URL}${productPath(p.slug)}`, changeFrequency: 'weekly' as const, priority: 0.8, images: [productImageUrl(p), ...lifestyleImages(p.slug)] })),
    ...collections.map((c) => ({ url: `${SITE_URL}/collections/${c.slug}`, changeFrequency: 'weekly' as const, priority: 0.7 })),
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: p.updatedAt, changeFrequency: 'monthly' as const, priority: 0.5, images: [p.coverImage ? (p.coverImage.startsWith('/') ? `${SITE_URL}${p.coverImage}` : p.coverImage) : `${SITE_URL}/journal-image/${p.slug}`] })),
  ];
}
