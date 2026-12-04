// Ingredient guides for pet owners ("<ingredient> for dogs: what the evidence says") at /guides/<slug>.
// Built for search (people-also-ask questions, AI overviews): a short answer first, evidence graded honestly,
// every claim tied to a numbered source. Text may cite sources as [1], [2] … (1-based into `sources`).
// Keep claims within FDA structure/function rules; these pages inform, they don't sell. EVERY pet guide needs a veterinary
// reviewer before it goes public (docs/TODO.md), and must say which species the evidence is in (dogs, cats, or lab animals).

export type Evidence = 'Moderate' | 'Limited' | 'Early' | 'Insufficient';

export interface GuideSource {
  label: string; // "Kim JY et al. Hypertension Research, 2008"
  title: string;
  url: string;
}

export interface Guide {
  slug: string;
  ingredient: string;
  metaTitle: string;
  metaDescription: string;
  published: string; // YYYY-MM-DD
  updated: string;
  summary: string; // 2–3 sentence direct answer shown first
  quickFacts: { label: string; value: string }[];
  whatItIs: string[];
  benefits: { title: string; evidence: Evidence; text: string }[];
  dosage: string[];
  sideEffects: string[];
  interactions: string[];
  avoidIf: string[];
  howToChoose: string[];
  faqs: { q: string; a: string }[];
  sources: GuideSource[];
  relatedProducts: string[]; // product slugs, shown as "From our range" when active
  relatedGoals: string[]; // goal page slugs
  reviewer?: { name: string; credentials: string; url?: string }; // a real, consenting medical reviewer
  // Topic guides (not a single ingredient) override the page title and section headings.
  h1?: string;
  layout?: 'file'; // 'file' = evidence-file layout (21 Nov prototype: sticky TOC, section cards, evidence stamps)
  // Answer-ready blocks (20 Nov): each section opens with a 40–60 word answer under a question heading, then a real table or
  // list, which answer boxes and AI tools quote. All optional; [n] cites the sources like everywhere else.
  answers?: Partial<Record<'benefits' | 'dosage' | 'timing' | 'sideEffects' | 'compare', string>>;
  dosageTable?: { caption: string; head: string[]; rows: string[][] };
  timing?: { rows: [string, string][] }; // goal → when
  compare?: { title: string; head: string[]; rows: { label: string; values: string[] }[]; note?: string };
  intake?: { recommended: string; maximum?: string }; // for the DietarySupplement structured data
  sectionTitles?: Partial<Record<'what' | 'benefits' | 'dosage' | 'timing' | 'sideEffects' | 'interactions' | 'avoid' | 'compare' | 'choose' | 'faq', string>>;
}

// No guides yet (4 Dec 2026): Noovit's human guides were not carried over, because dog and cat evidence is different.
// First candidates: glucosamine/chondroitin for dogs, omega-3 for dogs and cats, probiotics for dogs, L-theanine for dogs.
// Brief: docs/research/GUIDE_RESEARCH_BRIEF.md (add species and vet-review rules before writing).
export const GUIDES: Guide[] = [];

export const findGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);

// Guides linked from a product page, by ingredient slug match.
export const guidesForProduct = (productSlug: string) => GUIDES.filter((g) => g.relatedProducts.includes(productSlug));
