import Link from 'next/link';
import type { Metadata } from 'next';
import { getPublishedPosts } from '@/lib/blog';
import { postDate } from '@/components/blog/Article';
import { SiteImage } from '@/components/ui/SiteImage';
import { JsonLd } from '@/components/seo/JsonLd';
import { pageLd } from '@/lib/structured-data';
import { HeaderCorners } from '@/components/brand/MosaicCorner';

export async function generateMetadata(): Promise<Metadata> {
  const posts = await getPublishedPosts();
  return {
    title: 'Journal: Supplement Research, Explained | Noovit',
    description: 'Science-backed guides on supplements, sleep, gut health, nutrition and wellness from the Noovit team.',
    alternates: { canonical: '/blog' },
    // An empty journal is thin content: keep it out of search until the first article is published.
    ...(posts.length ? {} : { robots: { index: false } }),
  };
}

export default async function BlogIndex() {
  const posts = await getPublishedPosts();
  return (
    <>
      <JsonLd data={pageLd({ path: '/blog', name: 'Noovit Journal', crumbs: [['Journal', '/blog']], items: posts.map((p) => ({ name: p.title, path: `/blog/${p.slug}` })) })} />
      <section className="relative overflow-hidden bg-[var(--color-soft)] py-16 text-center">
        <HeaderCorners />
        <div className="container px-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-accent)]">Noovit Journal</p>
          <h1 className="mt-3 text-4xl md:text-5xl">Guides for feeling your best</h1>
          <p className="mt-3 text-[var(--color-muted)]">Practical, evidence-based reads on supplements, sleep, gut health and more.</p>
        </div>
      </section>
      <section className="section">
        <div className="container px-6">
          {posts.length === 0 ? (
            <p className="text-center text-[var(--color-muted)]">New articles are on the way.</p>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((p) => (
                <Link key={p.slug} href={`/blog/${p.slug}`} className="group">
                  <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-[var(--color-soft)]">
                    {p.coverImage && <SiteImage src={p.coverImage} alt={p.coverAlt} width={p.coverSize?.width ?? 1600} height={p.coverSize?.height ?? 1000} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />}
                  </div>
                  <p className="mt-4 text-xs text-[var(--color-muted)]">{postDate(p.publishedAt)}</p>
                  <h2 className="mt-1 text-xl group-hover:text-[var(--color-accent)]">{p.title}</h2>
                  {p.excerpt && <p className="mt-2 text-sm text-[var(--color-muted)]">{p.excerpt}</p>}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
