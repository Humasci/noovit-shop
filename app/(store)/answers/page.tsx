import Link from 'next/link';
import type { Metadata } from 'next';
import { GUIDES } from '@/lib/guides';
import { getPublishedPosts } from '@/lib/blog';
import { TOPICS, TOPIC_KINDS } from '@/lib/topics';
import { JsonLd } from '@/components/seo/JsonLd';
import { pageLd } from '@/lib/structured-data';
import { siteLive } from '@/lib/launch';
import { PUBLIC_EARLY_GUIDES } from '@/lib/public-early';
import { HeaderCorners } from '@/components/brand/MosaicCorner';
import { kitsLive } from '@/lib/kits/config';

export const metadata: Metadata = {
  title: 'Answers: Supplements, Symptoms, Testing & Health by Life Stage | Noovit',
  description: 'Evidence-graded guides and plain-English articles, organised by ingredient, by symptom, by test, and for women and men. Every claim sourced.',
  alternates: { canonical: '/answers' },
};

export default async function AnswersIndex() {
  const posts = new Map((await getPublishedPosts().catch(() => [])).map((p) => [p.slug, p.title]));
  const guides = new Map(GUIDES.filter((g) => siteLive() || PUBLIC_EARLY_GUIDES.includes(g.slug)).map((g) => [g.slug, `${g.h1 ?? g.ingredient}: benefits, dosage & side effects`]));
  const showTests = kitsLive();
  const topics = TOPICS.map((t) => ({
    ...t,
    links: [
      ...t.guides.filter((s) => guides.has(s)).map((s) => ({ href: `/guides/${s}`, title: guides.get(s)!, kind: 'Evidence guide' })),
      ...t.posts.filter((s) => posts.has(s)).map((s) => ({ href: `/blog/${s}`, title: posts.get(s)!, kind: 'Journal' })),
    ],
  })).filter((t) => t.links.length > 0);
  const flat = topics.flatMap((t) => t.links);
  const seen = new Set<string>();
  return (
    <>
      <JsonLd data={pageLd({ path: '/answers', name: 'Answers', crumbs: [['Answers', '/answers']], items: flat.filter((l) => !seen.has(l.href) && seen.add(l.href)).map((l) => ({ name: l.title, path: l.href })) })} />
      <section className="relative overflow-hidden bg-[var(--color-soft)] py-20">
        <HeaderCorners left={false} />
        <div className="container relative px-6">
          <h1 className="text-4xl md:text-5xl">Answers</h1>
          <p className="mt-3 max-w-2xl text-[var(--color-muted)]">
            Evidence-graded guides and plain-English articles, organised the way people look for answers: by ingredient, by symptom, by test, and for women and men.
          </p>
          <nav aria-label="Topics" className="mt-6 flex flex-wrap gap-2 text-sm">
            {TOPIC_KINDS.map((k) => (
              <a key={k.kind} href={`#${k.kind}`} className="rounded-full border border-[var(--color-line)] bg-white px-4 py-1.5 font-semibold hover:border-[var(--color-navy)]">{k.title}</a>
            ))}
          </nav>
        </div>
      </section>
      {TOPIC_KINDS.map((k) => {
        const list = topics.filter((t) => t.kind === k.kind);
        if (list.length === 0) return null;
        return (
          <section key={k.kind} id={k.kind} className="section scroll-mt-24">
            <div className="container px-6">
              <h2 className="text-3xl">{k.title}</h2>
              <p className="mt-2 max-w-2xl text-[var(--color-muted)]">{k.intro}</p>
              <div className="mt-8 grid gap-5 md:grid-cols-2">
                {list.map((t) => (
                  <div key={t.slug} id={t.slug} className="scroll-mt-24 rounded-2xl border border-[var(--color-line)] p-6">
                    <h3 className="text-xl">{t.name}</h3>
                    <p className="mt-1 text-sm text-[var(--color-muted)]">{t.blurb}</p>
                    <ul className="mt-4 space-y-2 text-sm">
                      {t.links.map((l) => (
                        <li key={l.href}>
                          <Link href={l.href} className="font-semibold text-[var(--color-accent)] hover:underline">{l.title}</Link>
                          <span className="ml-2 text-xs uppercase tracking-wide text-[var(--color-muted)]">{l.kind}</span>
                        </li>
                      ))}
                      {t.href && (t.href !== '/at-home-tests' || showTests) && (
                        <li><Link href={t.href} className="font-bold text-[var(--color-navy)] hover:underline">{t.hrefLabel} →</Link></li>
                      )}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      })}
      <section className="section pt-0">
        <p className="container max-w-3xl px-6 text-xs text-[var(--color-muted)]">
          For general information only, not medical advice. Talk to your doctor before starting a supplement, especially if you are pregnant, breastfeeding or take medication.
        </p>
      </section>
    </>
  );
}
