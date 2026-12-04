import { DietaryTag, FAQ, PackOption, Product, ProductData, ProductForm, ProductStatus, ProductType, PurchaseMode, Species } from '@/types';
import { buildProduct, withBundleComponents } from '@/lib/catalog/build';

type Seed = Omit<ProductData, 'extraFaqs' | 'rating' | 'reviewCount'> & {
  slug: string;
  faqs?: FAQ[];
  reviewCount?: number;
  status?: ProductStatus; // 'hidden' = draft, visible only in the admin
};

// PLACEHOLDER (4 Dec 2026): every formula, dose and price below is a DRAFT carried over from the Noovit Pets drafts.
// Nothing goes live until (1) a supplier is confirmed and the formula is matched to its real facts panel, (2) a
// veterinarian has reviewed the doses by body weight, and (3) FDA CVM / AAFCO / state feed-registration checks are done
// (docs/TODO.md). Claims are structure/function only ("supports"), never "treats/cures/prevents". Never xylitol.
const seeds: Seed[] = [
  {
    name: 'Hip & Joint Chews for Dogs',
    slug: 'dog-hip-joint-chews',
    status: 'hidden',
    tagline: 'Mobility Support for Dogs',
    shortBenefit: 'Supports mobility, hips and joints.',
    description: 'Glucosamine, chondroitin, MSM and green-lipped mussel in a soft chew, with the dose for your dog’s weight printed on the label.',
    whoFor: 'Senior dogs, large breeds, and active dogs who love to run and jump.',
    benefits: ['Supports joint comfort', 'Supports cartilage health', 'Supports mobility', 'Soft chew'],
    ingredients: [
      { name: 'Glucosamine HCl', amount: '500mg' },
      { name: 'Chondroitin Sulfate', amount: '100mg' },
      { name: 'MSM', amount: '250mg' },
      { name: 'Green-Lipped Mussel', amount: '50mg' },
    ],
    otherIngredients: 'Duck, sweet potato, oat flour, natural duck flavor.',
    dosage: 'Under 25 lb: 1 chew daily. 25–75 lb: 2 chews. Over 75 lb: 3 chews. Check with your vet first.',
    servings: 90, form: 'chews', basePrice: 40, color: '#2E7D6B',
    productType: 'supplements', dietaryTags: ['sugar-free', 'xylitol-free'], species: ['dog'],
    bestSeller: false, reviewCount: 0,
  },
  {
    name: 'Calming Chews for Dogs',
    slug: 'dog-calming-chews',
    status: 'hidden',
    tagline: 'Everyday Calm for Dogs',
    shortBenefit: 'Supports calm during storms, travel and alone time.',
    description: 'L-theanine, chamomile and thiamine in a turkey-flavored soft chew for calmer moments.',
    whoFor: 'Dogs who get anxious with fireworks, car rides, vet visits or time alone.',
    benefits: ['Supports relaxation', 'Supports calm behavior', 'Soft chew', 'Easy to bring on trips'],
    ingredients: [
      { name: 'L-Theanine', amount: '50mg' },
      { name: 'Chamomile', amount: '75mg' },
      { name: 'Thiamine (B1)', amount: '25mg' },
    ],
    otherIngredients: 'Turkey, oat flour, sunflower oil, natural turkey flavor.',
    dosage: 'Give 30–60 minutes before a stressful event. Under 25 lb: 1 chew. 25–75 lb: 2. Over 75 lb: 3. Check with your vet first.',
    servings: 90, form: 'chews', basePrice: 38, color: '#7B6BB5',
    productType: 'supplements', dietaryTags: ['xylitol-free'], species: ['dog'],
    bestSeller: false, reviewCount: 0,
  },
  {
    name: 'Probiotic Chews for Dogs',
    slug: 'dog-probiotic-chews',
    status: 'hidden',
    tagline: 'Digestive Balance for Dogs',
    shortBenefit: 'Supports healthy digestion and firm stools.',
    description: 'A dog-specific probiotic blend with pumpkin fiber in a soft chicken-flavored chew.',
    whoFor: 'Dogs with sensitive tummies, diet changes, or occasional loose stools.',
    benefits: ['Supports digestive balance', 'Supports stool quality', 'Supports immune health', 'Soft chew'],
    ingredients: [
      { name: 'Probiotic Blend (6 strains)', amount: '3 Billion CFU' },
      { name: 'Pumpkin Powder', amount: '200mg' },
      { name: 'Inulin', amount: '50mg' },
    ],
    otherIngredients: 'Chicken liver, oat flour, sunflower oil, natural chicken flavor.',
    dosage: 'Under 25 lb: 1 chew daily. 25–75 lb: 2 chews. Over 75 lb: 3 chews. Check with your vet first.',
    servings: 90, form: 'chews', basePrice: 38, color: '#E8833A',
    productType: 'supplements', dietaryTags: ['sugar-free', 'xylitol-free'], species: ['dog'],
    bestSeller: false, reviewCount: 0,
  },
  {
    name: 'Skin & Coat Chews for Dogs',
    slug: 'dog-skin-coat-chews',
    status: 'hidden',
    tagline: 'Healthy Skin & Coat for Dogs',
    shortBenefit: 'Supports a healthy coat and skin comfort.',
    description: 'Wild salmon oil omega-3s with biotin and vitamin E in a soft salmon-flavored chew.',
    whoFor: 'Dogs with dry skin, a dull coat, or seasonal shedding.',
    benefits: ['Supports skin moisture', 'Supports a glossy coat', 'Supports normal shedding', 'Omega-3 from wild salmon oil'],
    ingredients: [
      { name: 'Wild Alaskan Salmon Oil', amount: '300mg', description: 'EPA + DHA' },
      { name: 'Biotin', amount: '100mcg' },
      { name: 'Vitamin E', amount: '10 IU' },
    ],
    otherIngredients: 'Salmon, oat flour, natural salmon flavor.',
    dosage: 'Under 25 lb: 1 chew daily. 25–75 lb: 2 chews. Over 75 lb: 3 chews. Check with your vet first.',
    servings: 90, form: 'chews', basePrice: 38, color: '#D9668F',
    productType: 'supplements', dietaryTags: ['xylitol-free'], species: ['dog'],
    bestSeller: false, reviewCount: 0,
  },
  {
    name: 'Probiotic Powder for Cats',
    slug: 'cat-probiotic-powder',
    status: 'hidden',
    tagline: 'Digestive Support for Cats',
    shortBenefit: 'Supports digestion and litter-box regularity.',
    description: 'An unflavored probiotic powder that sprinkles over wet or dry food, made for picky cats.',
    whoFor: 'Cats with sensitive stomachs, hairballs, or recent food changes.',
    benefits: ['Supports digestive health', 'Supports litter-box regularity', 'Supports immune health', 'Unflavored, mixes into food'],
    ingredients: [
      { name: 'Probiotic Blend (4 strains)', amount: '1 Billion CFU' },
      { name: 'Inulin', amount: '30mg' },
    ],
    otherIngredients: 'Maltodextrin (carrier).',
    dosage: 'Sprinkle 1 scoop over food once daily. Check with your vet first.',
    servings: 60, form: 'powder', basePrice: 35, color: '#3E86B8',
    productType: 'supplements', dietaryTags: ['gluten-free', 'grain-free', 'sugar-free', 'xylitol-free'], species: ['cat'],
    bestSeller: false, reviewCount: 0,
  },
  {
    name: 'Hairball & Digestive Chews for Cats',
    slug: 'cat-hairball-chews',
    status: 'hidden',
    tagline: 'Hairball & Digestive Support for Cats',
    shortBenefit: 'Supports hairball control and healthy digestion.',
    description: 'Salmon-flavored soft chews with psyllium, pumpkin and digestive enzymes.',
    whoFor: 'Long-haired cats, frequent groomers, and cats prone to hairballs.',
    benefits: ['Supports hairball elimination', 'Supports digestion', 'Supports skin and coat', 'Soft chew'],
    ingredients: [
      { name: 'Psyllium Husk', amount: '100mg' },
      { name: 'Pumpkin Powder', amount: '50mg' },
      { name: 'Digestive Enzyme Blend', amount: '10mg' },
    ],
    otherIngredients: 'Salmon, chicken liver, oat flour, natural salmon flavor.',
    dosage: 'Give 2 chews daily. Check with your vet first.',
    servings: 60, form: 'chews', basePrice: 32, color: '#C9A13B',
    productType: 'supplements', dietaryTags: ['xylitol-free'], species: ['cat'],
    bestSeller: false, reviewCount: 0,
  },
];

// The launch catalog. Seeds the database (npm run catalog:seed) and is the fallback when no database is connected.
export const SEED_PRODUCTS: Product[] = withBundleComponents(
  seeds.map(({ slug, faqs, status, ...data }) => buildProduct({ slug, status, data: { ...data, rating: 0, reviewCount: 0, extraFaqs: faqs ?? [] } }))
);

export const findProduct = (list: Product[], slug: string) => list.find((p) => p.slug === slug);

// Products made for one species (all of them when none is given).
export const forSpecies = (list: Product[], species?: Species) => list.filter((p) => !species || p.species.includes(species));

// Real best sellers once flagged (after launch, from sales); until then the core range, hero first, so suggestion
// rows never come up empty and nothing is called a "best seller" without sales behind it.
const CORE_ORDER = ['dog-hip-joint-chews', 'dog-probiotic-chews', 'dog-calming-chews', 'cat-probiotic-powder', 'dog-skin-coat-chews', 'cat-hairball-chews'];
export const bestSellers = (list: Product[]) => {
  const flagged = list.filter((p) => p.bestSeller);
  if (flagged.length) return flagged;
  const rank = (p: Product) => { const i = CORE_ORDER.indexOf(p.slug); return i < 0 ? CORE_ORDER.length : i; };
  return [...list].sort((a, b) => rank(a) - rank(b));
};

export const packOptions = (product: Product, mode: PurchaseMode): PackOption[] => {
  const b = product.basePrice;
  // Bundles are already discounted: one bundle per line, with the usual $5 off on subscription.
  if (product.bundleItems?.length) return [{ bottles: 1, pricePerBottle: mode === 'subscribe' ? b - 5 : b }];
  return mode === 'subscribe'
    ? [{ bottles: 1, pricePerBottle: b - 5 }, { bottles: 2, pricePerBottle: b - 7.5 }, { bottles: 3, pricePerBottle: b - 10 }]
    : [{ bottles: 1, pricePerBottle: b }, { bottles: 3, pricePerBottle: b - 5 }, { bottles: 6, pricePerBottle: b - 10 }];
};

export const asLowAs = (product: Product) => product.basePrice - (product.bundleItems?.length ? 5 : 10);

export const maxSavingPercent = (product: Product) =>
  Math.round(((product.basePrice - asLowAs(product)) / product.basePrice) * 100);

export const PRODUCT_TYPES: { value: ProductType; label: string }[] = [{ value: 'supplements', label: 'Supplements' }];

export const SPECIES_OPTIONS: { value: Species; label: string }[] = [
  { value: 'dog', label: 'Dogs' },
  { value: 'cat', label: 'Cats' },
];

export const DIETARY_TAGS: { value: DietaryTag; label: string }[] = [
  { value: 'grain-free', label: 'Grain-free' },
  { value: 'gluten-free', label: 'Gluten-free' },
  { value: 'chicken-free', label: 'Chicken-free' },
  { value: 'sugar-free', label: 'Sugar-free' },
  { value: 'xylitol-free', label: 'Xylitol-free' },
];

export const PUBLIC_DIETARY_TAGS = DIETARY_TAGS;

export const PRODUCT_FORMS: ProductForm[] = ['chews', 'powder', 'softgels', 'liquid'];
