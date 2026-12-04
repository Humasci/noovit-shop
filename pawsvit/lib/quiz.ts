import { Product, Species } from '@/types';

// The pet quiz: questions, and a transparent scoring model that maps answers to products.
// Pure functions, used client-side. Only products currently on sale for the chosen species can be recommended.
// General wellness suggestions only: the results always send health questions, medication and young, nursing or
// ill pets to the vet.

export type Size = 'small' | 'medium' | 'large'; // dogs: under 25 lb, 25–75 lb, over 75 lb
export type LifeStage = 'young' | 'adult' | 'senior';

export interface QuizAnswers {
  species?: Species;
  size?: Size;
  life?: LifeStage;
  goals: string[];
  signs: string[];
  diet: string[]; // 'grain-free' | 'chicken-free'
  nursing?: 'yes' | 'no'; // pregnant or nursing
  medication?: 'yes' | 'no'; // on medication or being treated for a condition
}

export const GOALS: { id: string; label: string; species?: Species }[] = [
  { id: 'joints', label: 'Hips, joints & mobility' },
  { id: 'gut', label: 'Digestion & gut health' },
  { id: 'calm', label: 'Calm & everyday stress', species: 'dog' },
  { id: 'skin', label: 'Skin & coat' },
  { id: 'hairballs', label: 'Hairballs', species: 'cat' },
];

export const SIGNS: { id: string; label: string; species?: Species }[] = [
  { id: 'stiff', label: 'Slow to get up, or stiff after naps' },
  { id: 'stairs', label: 'Hesitates on stairs or jumps' },
  { id: 'loose', label: 'Loose stools or gas' },
  { id: 'tummy', label: 'Sensitive tummy after food changes' },
  { id: 'itchy', label: 'Dry or itchy skin' },
  { id: 'dull', label: 'Dull coat or heavy shedding' },
  { id: 'anxious', label: 'Anxious with storms, travel or time alone', species: 'dog' },
  { id: 'hairball', label: 'Frequent hairballs', species: 'cat' },
];

export const DIETS = [
  { id: 'grain-free', label: 'Grain-free' },
  { id: 'chicken-free', label: 'Chicken-free' },
];

// Weights per product: goal and sign matches, plus small nudges for size and life stage.
interface Weights {
  goals?: Record<string, number>;
  signs?: Record<string, number>;
  base?: number;
  bonus?: (a: QuizAnswers) => number;
}

const WEIGHTS: Record<string, Weights> = {
  'dog-hip-joint-chews': { goals: { joints: 4 }, signs: { stiff: 3, stairs: 3 }, bonus: (a) => (a.life === 'senior' ? 2 : 0) + (a.size === 'large' ? 1 : 0) },
  'dog-calming-chews': { goals: { calm: 4 }, signs: { anxious: 4 } },
  'dog-probiotic-chews': { goals: { gut: 4 }, signs: { loose: 3, tummy: 3 } },
  'dog-skin-coat-chews': { goals: { skin: 4 }, signs: { itchy: 3, dull: 3 } },
  'cat-probiotic-powder': { goals: { gut: 4 }, signs: { loose: 3, tummy: 3 } },
  'cat-hairball-chews': { goals: { hairballs: 4, gut: 1, skin: 1 }, signs: { hairball: 4, dull: 1 } },
};

export interface Recommendation {
  product: Product;
  score: number;
  reasons: string[];
}

const label = (list: { id: string; label: string }[], id: string) => list.find((x) => x.id === id)?.label ?? id;

// Species, diet and nursing filters always win over scores.
function allowed(p: Product, a: QuizAnswers) {
  if (a.species && !p.species.includes(a.species)) return false;
  if (a.diet.includes('grain-free') && !p.dietaryTags.includes('grain-free')) return false;
  if (a.diet.includes('chicken-free') && !p.dietaryTags.includes('chicken-free')) return false;
  // Pregnant or nursing pet: no product suggestions at all. Whether a supplement suits is a call for the vet, not a quiz.
  if (a.nursing === 'yes') return false;
  return true;
}

export function recommend(products: Product[], a: QuizAnswers, count = 3): Recommendation[] {
  const scored = products
    .filter((p) => p.status === 'active' && !p.bundleItems?.length && allowed(p, a))
    .map((p) => {
      const w = WEIGHTS[p.slug] ?? {};
      const reasons: string[] = [];
      let score = w.base ?? 0;
      for (const g of a.goals) if (w.goals?.[g]) { score += w.goals[g]; reasons.push(label(GOALS, g)); }
      for (const s of a.signs) if (w.signs?.[s]) { score += w.signs[s]; reasons.push(label(SIGNS, s)); }
      if (score > 0) score += w.bonus?.(a) ?? 0;
      return { product: p, score, reasons: [...new Set(reasons)].slice(0, 3) };
    })
    .filter((r) => r.score > 0)
    .sort((x, y) => y.score - x.score || Number(y.product.bestSeller) - Number(x.product.bestSeller));
  return scored.slice(0, count);
}

// Products for a goal, strongest match first (used by the "Shop by concern" pages). Same weights as the quiz.
export function productsForGoal(products: Product[], goal: string) {
  return products
    .filter((p) => p.status !== 'hidden' && (WEIGHTS[p.slug]?.goals?.[goal] ?? 0) > 0)
    .sort((a, b) => (WEIGHTS[b.slug]?.goals?.[goal] ?? 0) - (WEIGHTS[a.slug]?.goals?.[goal] ?? 0) || Number(b.bestSeller) - Number(a.bestSeller));
}

// The goals a product serves, strongest first (goal ids from GOALS).
export const goalsForProduct = (slug: string) =>
  Object.entries(WEIGHTS[slug]?.goals ?? {})
    .sort((a, b) => b[1] - a[1])
    .map(([goal]) => goal);

// Products that serve the same goals for the same species, most overlap first: "pairs well with" on product pages.
export function relatedByGoal(product: Product, products: Product[], count = 4) {
  const mine = WEIGHTS[product.slug]?.goals ?? {};
  return products
    .filter((p) => p.slug !== product.slug && p.status === 'active' && !p.bundleItems?.length && p.species.some((s) => product.species.includes(s)))
    .map((p) => {
      const theirs = WEIGHTS[p.slug]?.goals ?? {};
      const overlap = Object.keys(mine).reduce((sum, g) => sum + Math.min(mine[g], theirs[g] ?? 0), 0);
      return { p, overlap };
    })
    .sort((a, b) => b.overlap - a.overlap || Number(b.p.bestSeller) - Number(a.p.bestSeller))
    .slice(0, count)
    .map((x) => x.p);
}
