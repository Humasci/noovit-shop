// Content hubs (19 Dec 2026, from Search Console): every guide and Journal post belongs to one or more topics, so the
// site links its own content together instead of leaving each page on its own. Four kinds of hub:
//   substance : one ingredient (Magnesium, Creatine ...). The evidence guide is the pillar; Journal posts are the cluster.
//   symptom   : what someone searches before they know the cause ("low ferritin symptoms", "leg cramps").
//   testing   : what to measure and how (at-home tests, blood work by life stage).
//   audience  : women, men and ages (30s, 40s, 50+). Page hubs already exist at /womens-health and /mens-health.
// Plan and the list of articles still to write: docs/research/SEARCH_CONSOLE_2026-12-19.md.
// Rules: only list slugs that exist (guides in lib/guides.ts, posts in content/journal); missing ones are skipped at render.

export type TopicKind = 'substance' | 'symptom' | 'testing' | 'audience';

export interface Topic {
  slug: string; // anchor on /answers (#slug)
  kind: TopicKind;
  name: string;
  blurb: string;
  guides: string[]; // /guides/<slug>
  posts: string[]; // /blog/<slug>
  href?: string; // an existing page for this topic (hub page, tests index)
  hrefLabel?: string;
}

// Order = the reader's journey: what am I noticing, what can I check, what does the research say, is it written for me.
// Public headings are plain questions; no clinical labels ("concerns", "conditions") on the site.
export const TOPIC_KINDS: { kind: TopicKind; title: string; intro: string }[] = [
  { kind: 'symptom', title: 'What are you noticing?', intro: 'Start from how you feel. What it can mean, what you can check, and when to see a doctor.' },
  { kind: 'testing', title: 'What can you check?', intro: 'What can be measured at home, what a result means, and why to test before you supplement.' },
  { kind: 'substance', title: 'The ingredients', intro: 'What each one is, what the research shows, how much to take, and who should avoid it.' },
  { kind: 'audience', title: 'For women and for men', intro: 'The same science, written for the person reading: women, men and different stages of life.' },
];

export const TOPICS: Topic[] = [
  // ---- substances ----
  {
    slug: 'magnesium', kind: 'substance', name: 'Magnesium',
    blurb: 'Forms, doses, timing and sleep: the most searched topic on the site.',
    guides: ['magnesium-glycinate', 'magnesium'],
    posts: ['when-to-take-magnesium-for-sleep', 'magnesium-glycinate-for-women', 'magnesium-glycinate-vs-citrate-vs-oxide', 'magnesium-glycinate-vs-threonate', 'magnesium-and-ashwagandha-together', 'magnesium-for-leg-cramps', 'can-you-test-magnesium-at-home'],
  },
  {
    slug: 'creatine', kind: 'substance', name: 'Creatine',
    blurb: 'Strength, safety and the myths: loading, kidneys, hair and women.',
    guides: ['creatine'],
    posts: ['creatine-for-women', 'creatine-loading-phase', 'is-creatine-safe-for-your-kidneys', 'does-creatine-cause-hair-loss'],
  },
  {
    slug: 'ashwagandha', kind: 'substance', name: 'Ashwagandha',
    blurb: 'Extracts compared, how long it takes and what to pair it with.',
    guides: ['ashwagandha'],
    posts: ['how-long-does-ashwagandha-take-to-work', 'ksm-66-vs-sensoril', 'ashwagandha-for-women', 'ashwagandha-with-maca', 'magnesium-and-ashwagandha-together'],
  },
  { slug: 'coq10', kind: 'substance', name: 'CoQ10', blurb: 'Ubiquinone or ubiquinol, and what dose studies use.', guides: ['coq10'], posts: ['ubiquinol-vs-ubiquinone'] },
  { slug: 'lions-mane', kind: 'substance', name: "Lion's mane", blurb: 'Fruiting body or mycelium, and what the trials show.', guides: ['lions-mane'], posts: ['lions-mane-fruiting-body-vs-mycelium'] },
  { slug: 'turmeric', kind: 'substance', name: 'Turmeric and curcumin', blurb: 'Why curcumin is not the same as turmeric.', guides: ['turmeric'], posts: ['turmeric-vs-curcumin'] },
  { slug: 'biotin', kind: 'substance', name: 'Biotin', blurb: 'Dose, benefits and the lab-test interference warning.', guides: ['biotin'], posts: [] },
  { slug: 'nattokinase', kind: 'substance', name: 'Nattokinase', blurb: 'Dose, side effects and blood-thinner cautions.', guides: ['nattokinase'], posts: [] },
  // ---- symptoms ----
  {
    slug: 'perimenopause', kind: 'symptom', name: 'Perimenopause: changes in your 40s',
    blurb: 'Sleep, mood, energy and muscle in the years before menopause: what the research says and what you can check.',
    guides: ['magnesium-glycinate', 'creatine'], posts: ['magnesium-glycinate-for-women', 'creatine-for-women', 'ashwagandha-for-women'],
    href: '/programs/perimenopause', hrefLabel: 'Free 6-week guide: Perimenopause, Decoded',
  },
  {
    slug: 'strength', kind: 'symptom', name: 'Muscle and strength',
    blurb: 'Keeping muscle with training and age: creatine, safety and the myths.',
    guides: ['creatine'], posts: ['creatine-for-women', 'creatine-loading-phase', 'is-creatine-safe-for-your-kidneys', 'does-creatine-cause-hair-loss'],
  },
  {
    slug: 'low-iron-ferritin', kind: 'symptom', name: 'Tired all the time',
    blurb: 'Low ferritin signs, cut-offs labs use, and why to test before taking iron.',
    guides: [], posts: ['low-ferritin-symptoms'],
  },
  {
    slug: 'sleep', kind: 'symptom', name: 'Trouble sleeping',
    blurb: 'Magnesium timing and dose, and what else the research looks at.',
    guides: ['magnesium-glycinate'], posts: ['when-to-take-magnesium-for-sleep', 'magnesium-and-ashwagandha-together'],
  },
  {
    slug: 'cramps', kind: 'symptom', name: 'Muscle cramps',
    blurb: 'What the trials found for magnesium and cramps, including in pregnancy.',
    guides: [], posts: ['magnesium-for-leg-cramps', 'magnesium-glycinate-for-women'],
  },
  {
    slug: 'stress', kind: 'symptom', name: 'Stress and low mood days',
    blurb: 'Ashwagandha doses, timing and who should avoid it.',
    guides: ['ashwagandha'], posts: ['how-long-does-ashwagandha-take-to-work', 'ksm-66-vs-sensoril'],
  },
  // ---- testing ----
  {
    slug: 'at-home-testing', kind: 'testing', name: 'Testing at home',
    blurb: 'Which markers you can measure yourself, and which ones a supplement cannot be judged by.',
    guides: [], posts: ['can-you-test-magnesium-at-home', 'low-ferritin-symptoms'],
    href: '/at-home-tests', hrefLabel: 'At-home tests',
  },
  {
    slug: 'reading-labels', kind: 'testing', name: 'Reading what you buy',
    blurb: 'How to read a Supplement Facts label before you spend money.',
    guides: [], posts: ['how-to-read-a-supplement-facts-label'],
  },
  // ---- audience ----
  {
    slug: 'women', kind: 'audience', name: "Women's health",
    blurb: 'Magnesium, creatine, ashwagandha and iron, written for women.',
    guides: [], posts: ['magnesium-glycinate-for-women', 'creatine-for-women', 'ashwagandha-for-women', 'low-ferritin-symptoms'],
    href: '/womens-health', hrefLabel: "Women's Health",
  },
  {
    slug: 'men', kind: 'audience', name: "Men's health",
    blurb: 'Creatine, magnesium and the myths men ask about.',
    guides: [], posts: ['is-creatine-safe-for-your-kidneys', 'does-creatine-cause-hair-loss', 'creatine-loading-phase'],
    href: '/mens-health', hrefLabel: "Men's Health",
  },
];

export interface ContentRef { href: string; title: string; kind: 'guide' | 'post' }

/** Topics that list this guide or post, substance first. */
export function topicsFor(type: 'guide' | 'post', slug: string): Topic[] {
  const order: TopicKind[] = ['substance', 'symptom', 'testing', 'audience'];
  return TOPICS.filter((t) => (type === 'guide' ? t.guides : t.posts).includes(slug)).sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
}

/**
 * Siblings of a page: the other guides and posts in the topics it belongs to. `titles` maps what exists (published
 * posts, shown guides) to its display title; anything not in it is skipped. The page's own topic order decides the order.
 */
export function relatedContent(
  type: 'guide' | 'post',
  slug: string,
  titles: { guides: Map<string, string>; posts: Map<string, string> },
  max = 6
): { topic: Topic | null; items: ContentRef[] } {
  const topics = topicsFor(type, slug);
  const seen = new Set<string>([`${type}:${slug}`]);
  const items: ContentRef[] = [];
  for (const t of topics) {
    for (const g of t.guides) {
      const title = titles.guides.get(g);
      if (title && !seen.has(`guide:${g}`)) { seen.add(`guide:${g}`); items.push({ href: `/guides/${g}`, title, kind: 'guide' }); }
    }
    for (const p of t.posts) {
      const title = titles.posts.get(p);
      if (title && !seen.has(`post:${p}`)) { seen.add(`post:${p}`); items.push({ href: `/blog/${p}`, title, kind: 'post' }); }
    }
  }
  return { topic: topics[0] ?? null, items: items.slice(0, max) };
}
