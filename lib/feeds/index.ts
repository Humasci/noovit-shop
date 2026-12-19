import { ordersOpen } from '@/lib/launch';
import { Product } from '@/types';
import { SITE_URL, productImageUrl, productUrl } from '@/lib/site';
import { productSpec } from '@/lib/seo';
import { productGalleryUrls } from '@/lib/labels/image-url';
import { GOAL_PAGES } from '@/lib/goals';
import { goalsForProduct } from '@/lib/quiz';
import { FOR_HER_WEB } from '@/lib/for-her';
import { labelCounts, netQuantity } from '@/lib/labels/svg';
export { kitFeedItems } from '@/lib/feeds/kits';

const GOOGLE_CATEGORY = 'Health & Beauty > Health Care > Fitness & Nutrition > Vitamins & Supplements';

export interface FeedItem {
  id: string;
  title: string;
  description: string;
  link: string;
  image: string;
  extraImages: string[];
  inStock: boolean;
  price: string;
  category: string;
  productType: string;
  highlights: string[];
  isBundle: boolean;
  goal: string;
  forHer: boolean;
  kit?: boolean; // at-home test kit (lib/feeds/kits.ts): no returns once shipped
  mpn?: string; // our SKU (NV-…), with brand it identifies the product when there is no GTIN
  details?: [string, string][]; // product_detail: attribute name → value (facts only)
  priceBand?: string; // custom_label_2 for campaign grouping
}

// Only what can be bought right now goes into any shopping feed (3 Dec 2026). Google Merchant Center suspended the
// account ("destination URL down", "usefulness") after crawling product pages that only said "Coming soon": until
// orders (and, for kits, KITS_OPEN) are open, every feed is empty, so no catalog can send shoppers to a page with no
// way to buy.
export const buyable = (items: FeedItem[]) => items.filter((i) => i.inStock);

// Shopping titles: brand + product + the spec people search for + count, e.g.
// "Noovit Magnesium Sleep+ – Magnesium Glycinate 275 mg – 90 Capsules". No promo words (Google disapproves them).
// Specs live in lib/seo.ts (PRODUCT_SPECS), shared with image alt text and structured data.
// Hand-written titles (7 Dec, feed audit): brand + what it is + dose + count, no repeated words, the key terms within the
// first ~70 characters Google shows. Product names like "Sleep+" are left out (they read as benefit claims). New
// products fall back to the generated title below.
const FEED_TITLES: Record<string, string> = {
  'magnesium-complex': 'Noovit Magnesium Glycinate 275 mg – 90 Capsules',
  ashwagandha: 'Noovit KSM-66 Ashwagandha 600 mg with D3, B6 & B12 – 60 Capsules',
  'lions-mane': "Noovit Lion's Mane Mushroom 1,000 mg – 60 Capsules",
  coq10: 'Noovit CoQ10 Ubiquinone 200 mg – 30 Capsules',
  'turmeric-complex': 'Noovit Turmeric Curcumin with Glucosamine & Chondroitin – 60 Capsules',
  creatine: 'Noovit Creatine Monohydrate Powder 5 g – 281 g, 50 Servings',
  'creatine-for-women': 'Noovit Creatine Monohydrate for Women 5 g – 281 g, 50 Servings',
  'creatine-for-men': 'Noovit Creatine Monohydrate for Men 5 g – 281 g, 50 Servings',
  'magnesium-for-women': 'Noovit Magnesium Glycinate for Women 275 mg – 90 Capsules',
  'creatine-hydration': 'Noovit Creatine 5 g with Electrolytes, Lemon – 300 g, 30 Servings',
  'sleep-calm-stack': 'Noovit Sleep & Calm Bundle – Magnesium Glycinate + KSM-66 Ashwagandha',
  'strength-stack': 'Noovit Strength Bundle – Creatine Monohydrate + Magnesium Glycinate',
  'her-strength-stack': 'Noovit Strength Bundle for Women – Creatine + Magnesium Glycinate',
  'men-strength-stack': 'Noovit Strength Bundle for Men – Creatine + Magnesium Glycinate',
  'focus-stack': "Noovit Focus Bundle – Lion's Mane Mushroom + CoQ10 200 mg",
  'calm-focus-stack': "Noovit Calm & Focus Bundle – KSM-66 Ashwagandha + Lion's Mane",
};
// Third level of product_type: the main ingredient, so campaigns can bid by ingredient.
const FEED_INGREDIENT: Record<string, string> = {
  'magnesium-complex': 'Magnesium', ashwagandha: 'Ashwagandha', 'lions-mane': "Lion's Mane", coq10: 'CoQ10', 'turmeric-complex': 'Turmeric',
  creatine: 'Creatine', 'creatine-for-women': 'Creatine', 'creatine-for-men': 'Creatine', 'creatine-hydration': 'Creatine',
};

export function feedTitle(p: Product) {
  if (FEED_TITLES[p.slug]) return FEED_TITLES[p.slug];
  if (p.bundleItems?.length) {
    const spec = productSpec(p);
    return `Noovit ${p.name} – ${spec ? `${spec} ` : ''}${p.bundleItems.length}-Product Supplement Bundle`.slice(0, 150);
  }
  const spec = productSpec(p);
  const grams = netQuantity(p).match(/^Net Wt (\d+ g)/)?.[1];
  const qty = grams ? `${grams} (${labelCounts(p).servingsPerContainer} Servings)` : netQuantity(p);
  return [`Noovit ${p.name}`, spec, qty].filter(Boolean).join(' – ').slice(0, 150);
}

// Hidden products are already excluded by the caller; out-of-stock ones stay listed as such.
export const toFeedItem = (p: Product): FeedItem => ({
  id: p.slug,
  title: feedTitle(p),
  // Facts only, no benefit line (29 Nov): Google Merchant Center's automated "misleading health claims" check flagged
  // structure/function wording such as "healthy inflammatory response", "heart health" and "nerve health". Those claims
  // are legal on the label and site (with the FDA disclaimer), but shopping ads show no disclaimer, so feeds skip them.
  description: feedDescription(p),
  link: productUrl(p),
  image: productImageUrl(p),
  // Fact images, label close-up and Supplement Facts as extra images (Shopping shows them in the product panel).
  // Extra images: label close-up and Supplement Facts only. The "In every serving" and dose-comparison graphics carry
  // added text, which Google and Microsoft don't allow in product images (12 Dec audit); they stay on the site.
  extraImages: productGalleryUrls(p, SITE_URL).slice(1, 11).filter((u) => !/\/(highlights|compare)-/.test(u)),
  // Google rejects a feed that says "in stock" while the page says "Coming soon": follow the coming-soon switch.
  inStock: p.status === 'active' && ordersOpen(),
  price: `${p.basePrice.toFixed(2)} USD`,
  category: GOOGLE_CATEGORY,
  productType: feedProductType(p),
  // No product highlights for now (29 Nov): they were the benefit lines, which Google's health-claims check flags (see
  // description above). Factual highlights (dose, servings, form) can go here later.
  highlights: feedHighlights(p),
  isBundle: Boolean(p.bundleItems?.length),
  goal: feedGoal(p),
  forHer: FOR_HER_WEB.has(p.slug),
  mpn: p.supplierSku || undefined,
  details: feedDetails(p),
  priceBand: p.basePrice < 30 ? 'under-30' : p.basePrice < 40 ? '30-39' : '40-plus',
});

// Facts-only feed text (7 Dec; no promotional lines such as free shipping, which Google disallows in feed text): what it is, what is in each serving, how many, how to take it, dietary and allergens.
// Search engines match these words to shoppers' searches ("magnesium glycinate 275 mg capsules vegan"); no benefit or
// health claims (Google's health-claims check, 29 Nov). Dietary tags are whitelisted: no "pregnancy-safe" etc.
const FEED_TAGS: Record<string, string> = { vegan: 'Vegan', 'gluten-free': 'Gluten-free', 'sugar-free': 'Sugar-free', 'dairy-free': 'Dairy-free', 'non-gmo': 'Non-GMO' };
const tags = (p: Product) => p.dietaryTags.map((t) => FEED_TAGS[t]).filter(Boolean);
const allergens = (p: Product) => p.otherIngredients.match(/Contains:?\s*([^.]+(?:\([^)]*\))?)/i)?.[1]?.trim();
const servingLine = (p: Product) => p.ingredients.slice(0, 6).map((i) => `${i.name} ${i.amount}`.replace(/(\d)(mg|mcg|g)\b/g, '$1 $2')).join(', ');
function feedDescription(p: Product) {
  const { perServing, servingsPerContainer } = labelCounts(p);
  const unit = p.form === 'powder' ? 'scoop' : p.form === 'softgels' ? 'softgel' : 'capsule';
  const parts = p.bundleItems?.length
    ? [`${p.name}: ${p.description}`, `Includes: ${p.ingredients.map((i) => i.name).join(' and ')}.`]
    : [
        `${p.name} by Noovit: ${p.description}`,
        `Each serving (${perServing} ${unit}${perServing === 1 ? '' : 's'}) contains ${servingLine(p)}.`,
        `${netQuantity(p).replace(/^Net Wt /, '')}, ${servingsPerContainer} servings.`,
      ];
  parts.push(`Directions: ${p.dosage}`);
  if (!p.bundleItems?.length && p.otherIngredients) parts.push(`Other ingredients: ${p.otherIngredients}`);
  if (tags(p).length) parts.push(`${tags(p).join(', ')}.`);
  if (p.ageRestricted) parts.push('For adults 18+.');
  return parts.join(' ').replace(/\s+/g, ' ').slice(0, 5000);
}
function feedHighlights(p: Product) {
  const { servingsPerContainer } = labelCounts(p);
  const out = p.bundleItems?.length ? p.ingredients.map((i) => `Includes ${i.name}`) : [`${servingLine(p).split(', ').slice(0, 2).join(' and ')} per serving`, `${netQuantity(p).replace(/^Net Wt /, '')}, ${servingsPerContainer} servings`];
  if (tags(p).length) out.push(tags(p).join(' · '));
  if (allergens(p)) out.push(`Contains ${allergens(p)}`);
  return out.map((h) => h.slice(0, 150)).slice(0, 6);
}
function feedDetails(p: Product): [string, string][] {
  const { perServing, servingsPerContainer } = labelCounts(p);
  const d: [string, string][] = [['Form', p.form === 'powder' ? 'Powder' : p.form === 'softgels' ? 'Softgels' : 'Capsules']];
  if (!p.bundleItems?.length) {
    d.push(['Serving size', `${perServing} ${p.form === 'powder' ? 'scoop' : p.form}`], ['Servings per container', String(servingsPerContainer)], ['Contents', netQuantity(p).replace(/^Net Wt /, '')]);
    p.ingredients.slice(0, 4).forEach((i) => d.push([i.name.replace(/\s*\(.*\)$/, '').slice(0, 60), i.amount.replace(/(\d)(mg|mcg|g)\b/, '$1 $2')]));
  }
  if (tags(p).length) d.push(['Dietary', tags(p).join(', ')]);
  if (allergens(p)) d.push(['Allergens', `Contains ${allergens(p)}`]);
  return d;
}

// The shop's own category path (Google "product_type"), e.g. "Supplements > Sleep & Stress", for campaign grouping.
function feedGoal(p: Product) {
  // Stacks have no goal of their own: use their first bottle's (Sleep & Calm → Sleep & Stress).
  const slugs = [p.slug, ...(p.bundleItems ?? []).map((b) => b.slug)];
  const g = slugs.flatMap((s) => goalsForProduct(s)).map((x) => GOAL_PAGES.find((page) => page.goal === x)).find(Boolean);
  return g?.name ?? '';
}
function feedProductType(p: Product) {
  // Supplements > goal > ingredient, or Supplements > goal > Bundles (7 Dec: 3 levels, to bid by ingredient).
  const goal = feedGoal(p);
  return ['Supplements', goal || 'Other', p.bundleItems?.length ? 'Bundles' : FEED_INGREDIENT[p.slug] ?? p.name].join(' > ');
}

const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function googleFeed(items: FeedItem[], siteUrl: string) {
  const entries = items
    .map(
      (i) => `    <item>
      <g:id>${xml(i.id)}</g:id>
      <g:title>${xml(i.title)}</g:title>
      <g:description>${xml(i.description)}</g:description>
      <g:link>${xml(i.link)}</g:link>
      <g:image_link>${xml(i.image)}</g:image_link>
${i.extraImages.map((u) => `      <g:additional_image_link>${xml(u)}</g:additional_image_link>\n`).join('')}      <g:availability>${i.inStock ? 'in_stock' : 'out_of_stock'}</g:availability>
      <g:price>${i.price}</g:price>
      <g:brand>Noovit</g:brand>
      <g:condition>new</g:condition>
${i.mpn ? `      <g:mpn>${xml(i.mpn)}</g:mpn>` : '      <g:identifier_exists>no</g:identifier_exists>'}
      <g:google_product_category>${xml(i.category)}</g:google_product_category>
      <g:product_type>${xml(i.productType)}</g:product_type>
${i.isBundle ? '      <g:is_bundle>yes</g:is_bundle>\n' : ''}${i.highlights.map((h) => `      <g:product_highlight>${xml(h)}</g:product_highlight>\n`).join('')}      <g:shipping>
        <g:country>US</g:country>
        <g:service>Standard</g:service>
        <g:price>0.00 USD</g:price>
        <g:min_handling_time>2</g:min_handling_time>
        <g:max_handling_time>5</g:max_handling_time>
        <g:min_transit_time>2</g:min_transit_time>
        <g:max_transit_time>4</g:max_transit_time>
      </g:shipping>
      <g:custom_label_0>${xml(i.goal || 'other')}</g:custom_label_0>
      <g:custom_label_1>${i.forHer ? 'for-her' : 'all'}</g:custom_label_1>
${i.priceBand ? `      <g:custom_label_2>${i.priceBand}</g:custom_label_2>\n` : ''}${(i.details ?? []).map(([n, v]) => `      <g:product_detail><g:section_name>Product facts</g:section_name><g:attribute_name>${xml(n)}</g:attribute_name><g:attribute_value>${xml(v)}</g:attribute_value></g:product_detail>\n`).join('')}    </item>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Noovit</title>
    <link>${xml(siteUrl)}</link>
    <description>Noovit product feed</description>
${entries}
  </channel>
</rss>
`;
}

const csvCell = (v: string) => `"${v.replace(/"/g, '""')}"`;

// Meta (Facebook/Instagram) and TikTok catalogs take the same columns; TikTok calls the id "sku_id".
// Meta extras (12 Dec, checked against Meta's catalog template): free delivery shows the "free delivery" overlay in
// ads; age_group adult (supplements are adult products); gender only where the product is made for one.
const GENDER: Record<string, 'female' | 'male'> = { 'magnesium-for-women': 'female', 'creatine-for-women': 'female', 'her-strength-stack': 'female', 'creatine-for-men': 'male', 'men-strength-stack': 'male' };

export function catalogCsv(items: FeedItem[], idColumn: 'id' | 'sku_id') {
  const meta = idColumn === 'id';
  const head = [idColumn, 'title', 'description', 'availability', 'condition', 'price', 'link', 'image_link', 'additional_image_link', 'brand', 'google_product_category', 'product_type', 'custom_label_0', 'custom_label_1', ...(meta ? ['custom_label_2', 'shipping', 'age_group', 'gender'] : [])];
  const rows = items.map((i) =>
    [i.id, i.title, i.description, i.inStock ? 'in stock' : 'out of stock', 'new', i.price, i.link, i.image, i.extraImages.join(','), 'Noovit', i.category, i.productType, i.goal || 'other', i.forHer ? 'for-her' : 'all',
      ...(meta ? [i.priceBand ?? '', 'US::Free shipping:0.00 USD', 'adult', GENDER[i.id] ?? 'unisex'] : [])]
      .map(csvCell)
      .join(',')
  );
  return [head.join(','), ...rows].join('\n') + '\n';
}

// Google Merchant Center as CSV (same data as google.xml), for a Google Sheet that pulls it live with
// =IMPORTDATA("https://noovit.com/feeds/google.csv"). Shipping as country:region:service:price; handling/transit columns.
export function googleCsv(items: FeedItem[]) {
  const head = ['id', 'title', 'description', 'availability', 'condition', 'price', 'link', 'image_link', 'additional_image_link', 'brand', 'identifier_exists', 'google_product_category', 'product_type', 'product_highlight', 'shipping', 'min_handling_time', 'max_handling_time', 'min_transit_time', 'max_transit_time', 'custom_label_0', 'custom_label_1'];
  const rows = items.map((i) =>
    [i.id, i.title, i.description, i.inStock ? 'in_stock' : 'out_of_stock', 'new', i.price, i.link, i.image, i.extraImages.join(','), 'Noovit', 'no', i.category, i.productType, i.highlights.join(','), 'US::Standard:0.00 USD', '2', '5', '2', '4', i.goal || 'other', i.forHer ? 'for-her' : 'all']
      .map(csvCell)
      .join(',')
  );
  return [head.join(','), ...rows].join('\n') + '\n';
}

// OpenAI (ChatGPT shopping) product feed, JSON Lines, one product per line
// (spec: developers.openai.com/commerce/specs/file-upload/products). Delivered as a hosted HTTPS URL
// (/feeds/openai.jsonl) set up in OpenAI's merchant portal. Discovery only: buyers check out on noovit.com.
export function openaiFeed(items: FeedItem[], site: string) {
  return items
    .map((i) =>
      JSON.stringify({
        item_id: i.id,
        title: i.title,
        description: i.description,
        url: i.link,
        brand: 'Noovit',
        seller_name: 'Noovit',
        seller_url: site,
        image_url: i.image,
        ...(i.extraImages.length ? { additional_image_urls: i.extraImages } : {}),
        availability: i.inStock ? 'in_stock' : 'out_of_stock',
        price: i.price,
        condition: 'new',
        product_category: i.category,
        target_countries: ['US'],
        store_country: 'US',
        shipping_price: '0.00 USD',
        // Kits: cancel for a refund until shipped, no returns after (policies/delivery-returns).
        ...(i.kit ? { accepts_returns: false } : { accepts_returns: true, return_deadline_in_days: 90 }),
        return_policy: `${site}/policies/delivery-returns`,
        seller_privacy_policy: `${site}/policies/privacy`,
        seller_tos: `${site}/policies/terms`,
        is_eligible_search: true,
        is_eligible_checkout: false,
      })
    )
    .join('\n') + '\n';
}
