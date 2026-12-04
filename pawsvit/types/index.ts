// Pawsvit sells pet supplements; the field stays so the catalog can grow (treats, wellness checks) without a migration.
export type ProductType = 'supplements';

export type Species = 'dog' | 'cat';

// Label facts shoppers filter by (only claim one when the supplier's real label says so).
export type DietaryTag = 'grain-free' | 'gluten-free' | 'chicken-free' | 'sugar-free' | 'xylitol-free';

export interface Ingredient {
  name: string;
  amount: string;
  description?: string;
  // Shorter name for the printed Supplement Facts when the full one won't fit (common name + plant part; FDA
  // doesn't require the Latin name when the common name is standard).
  label?: string;
}

export interface FAQ {
  q: string;
  a: string;
}

export type ProductForm = 'chews' | 'powder' | 'softgels' | 'liquid';

export type ProductStatus = 'active' | 'out_of_stock' | 'hidden';

// The editable product fields, stored as JSON in products.data.
export interface ProductData {
  name: string;
  // Product page headline after the name, e.g. "Dog Hip & Joint Chews: Comfortable Movement".
  tagline?: string;
  shortBenefit: string;
  description: string;
  whoFor: string;
  benefits: string[];
  ingredients: Ingredient[];
  otherIngredients: string;
  dosage: string;
  servings: number;
  // Net weight exactly as on the supplier's label, for powders (e.g. "281 g (9.9 oz)"); otherwise computed.
  netWeight?: string;
  form: ProductForm;
  basePrice: number;
  color: string;
  productType: ProductType;
  dietaryTags: DietaryTag[];
  // Which pets it is made for. Every Pawsvit product names its species: dosing and safety differ for dogs and cats.
  species: Species[];
  ageRestricted?: boolean;
  bestSeller: boolean;
  // Placeholder display values, replaced by real figures once approved reviews exist.
  rating: number;
  reviewCount: number;
  extraFaqs: FAQ[];
  // A bundle sells as one item; fulfilment ships its component products.
  bundleItems?: BundleItem[];
  // Resolved component products of a bundle (no nesting), so its image can show the real bottles.
  bundleComponents?: Product[];
}

export interface BundleItem {
  slug: string;
  quantity: number;
}

export interface Collection {
  slug: string;
  title: string;
  description: string;
  image: string | null;
  productSlugs: string[];
  status: 'active' | 'hidden';
  seoTitle: string | null;
  seoDescription: string | null;
}

export interface Product extends ProductData {
  id: string;
  slug: string;
  status: ProductStatus;
  images: string[];
  seoTitle?: string | null;
  seoDescription?: string | null;
  supplierSku?: string | null;
  hasRealReviews: boolean;
  faqs: FAQ[];
}

export type PurchaseMode = 'subscribe' | 'one-time';
export type Frequency = 30 | 60 | 90;

export interface PackOption {
  bottles: number;
  pricePerBottle: number;
}

export interface CartItem {
  key: string;
  product: Product;
  mode: PurchaseMode;
  frequency?: Frequency;
  bottles: number;
  pricePerBottle: number;
  quantity: number;
}

export interface Review {
  id: string;
  name: string;
  productSlug: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  verified?: boolean;
  freeProduct?: boolean; // reviewer programme: received the product free (disclosed on the review)
  image?: string;
}

export interface Expert {
  name: string;
  credentials: string; // as they hold it, e.g. "RDN" (US) or "Registered Dietitian (Greece), MSc"; never upgraded
  quote: string;
  slug?: string; // profile page /experts/<slug>
  title?: string; // e.g. "Nutrition advisor"
  bio?: string; // short, factual: training, registration, experience
  photo?: string; // /experts/<slug>.jpg in public/, with consent
  registration?: string; // where the credential can be checked, e.g. "Hellenic Ministry of Health licence no. …"
  profileUrl?: string; // their own site or LinkedIn
}
