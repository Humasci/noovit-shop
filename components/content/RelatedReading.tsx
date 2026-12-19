import Link from 'next/link';
import type { ContentRef, Topic } from '@/lib/topics';

// "More on <topic>" under a guide or Journal post: the other guides and articles in the same content hub, plus a link
// to the hub itself (/answers#<topic>). Server component; the list is resolved by relatedContent() in lib/topics.ts.
export function RelatedReading({ topic, items, className = '' }: { topic: Topic | null; items: ContentRef[]; className?: string }) {
  if (!topic || items.length === 0) return null;
  return (
    <section className={className} aria-labelledby="more-on-topic">
      <h2 id="more-on-topic" className="text-2xl">More on {topic.name}</h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} className="block h-full rounded-2xl border border-[var(--color-line)] p-4 hover:border-[var(--color-navy)]">
              <span className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--color-accent)]">{i.kind === 'guide' ? 'Evidence guide' : 'Journal'}</span>
              <span className="mt-1 block font-semibold leading-snug">{i.title}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm">
        <Link href={`/answers#${topic.slug}`} className="font-bold text-[var(--color-accent)] hover:underline">Everything on {topic.name} →</Link>
      </p>
    </section>
  );
}
