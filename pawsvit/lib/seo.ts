import type { Product } from '@/types';
import { labelSubtitle } from '@/lib/product-art';

// What the product is, in the words people search for ("Glucosamine 500mg Dog Chews"). Used in Shopping feed titles,
// image alt text and the Product structured data. Products not listed fall back to the label subtitle.
export const PRODUCT_SPECS: Record<string, string> = {
  'dog-hip-joint-chews': 'Glucosamine & Chondroitin Dog Chews',
  'dog-calming-chews': 'L-Theanine & Chamomile Calming Dog Chews',
  'dog-probiotic-chews': 'Probiotic Dog Chews with Pumpkin',
  'dog-skin-coat-chews': 'Salmon Oil Skin & Coat Dog Chews',
  'cat-probiotic-powder': 'Probiotic Powder for Cats',
  'cat-hairball-chews': 'Hairball & Digestive Cat Chews',
};
export const productSpec = (p: Product) => PRODUCT_SPECS[p.slug] ?? (p.bundleItems?.length ? '' : labelSubtitle(p));

// Search titles and descriptions for product pages. People search for the product type and species ("dog hip and joint
// chews"), so the title leads with that. Order of precedence: what staff type in Admin (seo_title / seo_description) >
// this map > a title built from the product's headline. Keep titles under ~60 characters and descriptions under ~155,
// with structure/function wording only. Drafts: check each against the real supplier facts before launch.
const PRODUCT_SEO: Record<string, { title: string; description: string }> = {
  'dog-hip-joint-chews': {
    title: 'Hip & Joint Chews for Dogs: Glucosamine | Pawsvit',
    description: 'Soft chews with glucosamine, chondroitin, MSM and green-lipped mussel to support mobility, dosed by your dog’s weight. Free US shipping, 90-day guarantee.',
  },
  'dog-calming-chews': {
    title: 'Calming Chews for Dogs: L-Theanine | Pawsvit',
    description: 'Soft chews with L-theanine, chamomile and thiamine to support calm during storms, travel and time alone. Free US shipping, 90-day guarantee.',
  },
  'dog-probiotic-chews': {
    title: 'Probiotic Chews for Dogs with Pumpkin | Pawsvit',
    description: 'A dog-specific probiotic blend with pumpkin fiber in a soft chew, to support healthy digestion and firm stools. Free US shipping, 90-day guarantee.',
  },
  'dog-skin-coat-chews': {
    title: 'Skin & Coat Chews for Dogs: Salmon Oil | Pawsvit',
    description: 'Wild salmon oil omega-3s with biotin and vitamin E in a soft chew, to support skin comfort and a glossy coat. Free US shipping, 90-day guarantee.',
  },
  'cat-probiotic-powder': {
    title: 'Probiotic Powder for Cats, Unflavored | Pawsvit',
    description: 'An unflavored probiotic powder that sprinkles over wet or dry food, to support digestion and litter-box regularity. Free US shipping, 90-day guarantee.',
  },
  'cat-hairball-chews': {
    title: 'Hairball & Digestive Chews for Cats | Pawsvit',
    description: 'Salmon-flavored soft chews with psyllium, pumpkin and digestive enzymes, to support hairball elimination and digestion. Free US shipping, 90-day guarantee.',
  },
};

export function productSeo(p: Product) {
  const preset = PRODUCT_SEO[p.slug];
  const built = p.tagline && `${p.name}: ${p.tagline} | Pawsvit`.length <= 65 ? `${p.name}: ${p.tagline} | Pawsvit` : `${p.name} | Pawsvit`;
  // Short product descriptions get the store promise added, so search snippets aren't thin (Google shows ~155 chars).
  const tail = ' Free US shipping, 90-day first-jar guarantee.';
  const fallback = p.description.length < 110 && p.description.length + tail.length <= 160 ? p.description + tail : p.description;
  return {
    title: p.seoTitle || preset?.title || built,
    description: p.seoDescription || preset?.description || fallback,
  };
}
