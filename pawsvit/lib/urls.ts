// Public URL slugs. Products keep their internal slug as their ID (database, Stripe, orders, feeds); the web path comes
// from productPath(). Pawsvit's slugs are already descriptive (dog-hip-joint-chews), so this starts empty: add an entry
// only to give a product a different public address, and add the old one to URL_REDIRECTS.
export const PRODUCT_URL: Record<string, string> = {};
const FROM_URL = Object.fromEntries(Object.entries(PRODUCT_URL).map(([k, v]) => [v, k]));

/** Web path of a product, from its internal slug. */
export const productPath = (slug: string) => `/products/${PRODUCT_URL[slug] ?? slug}`;
/** The URL segment for a product (for static params). */
export const productUrlSlug = (slug: string) => PRODUCT_URL[slug] ?? slug;
/** Internal slug from the URL segment (accepts either form). */
export const productSlugFromUrl = (segment: string) => FROM_URL[segment] ?? segment;

// Old → new redirects (301) for next.config.ts.
export const URL_REDIRECTS: { source: string; destination: string }[] = [
  ...Object.entries(PRODUCT_URL).map(([o, n]) => ({ source: `/products/${o}`, destination: `/products/${n}` })),
];
