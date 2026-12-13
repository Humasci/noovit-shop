import { Product } from '@/types';
import { productPath } from '@/lib/urls';

// The company behind the store (Wyoming LLC): footer, policies, label, emails, structured data.
export const LEGAL_NAME = 'Noovit LLC';
// Customer phone line (owner, 12 Dec: the Vapi line). Shown on Contact, the footer and every policy (TikTok, Google and
// Pinterest ask for phone contact on the store).
export const SUPPORT_PHONE = '+1 (307) 368-1165';
export const SUPPORT_PHONE_TEL = '+13073681165';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://noovit.com').replace(/\/$/, '');

export const productUrl = (p: Product) => `${SITE_URL}${productPath(p.slug)}`;

// Uploaded photo if there is one, otherwise a PNG render of the mockup (feeds and social cards can't use SVG).
export const productImageUrl = (p: Product) => p.images[0] ?? `${SITE_URL}/product-image/${p.slug}`;
