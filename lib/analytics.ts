// Client-side event tracking. Opt-out model: events flow unless the visitor declined cookies; calls to a pixel that isn't loaded are no-ops.

type Fn = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Fn;
    fbq?: Fn;
    ttq?: { track: Fn; page: Fn };
    uetq?: { push: Fn } | unknown[];
    __noovitFbq?: unknown[][];
    __noovitTtq?: unknown[][];
  }
}

// Meta and TikTok load a few seconds after the page (or on the first scroll/tap, components/analytics/Analytics.tsx),
// so a product page's ViewContent used to fire before either pixel existed and was lost (12 Dec, checked live).
// Calls made before a pixel loads wait here; the pixel's loader replays them right after it starts.
const fb = (...args: unknown[]) => (window.fbq ? window.fbq(...args) : (window.__noovitFbq ??= []).push(args));
const tt = (...args: unknown[]) => (window.ttq ? window.ttq.track(...args) : (window.__noovitTtq ??= []).push(args));

export interface TrackItem {
  id: string;
  name: string;
  price: number;
  quantity?: number;
}

export type TrackEvent =
  | { name: 'view_item'; item: TrackItem }
  | { name: 'add_to_cart'; item: TrackItem }
  | { name: 'begin_checkout'; value: number; items: TrackItem[] }
  | { name: 'purchase'; transactionId: string; value: number; items: TrackItem[] };

export const CONSENT_KEY = 'noovit-consent';
export const hasConsent = () => typeof window !== 'undefined' && localStorage.getItem(CONSENT_KEY) !== 'denied';

const gaItems = (items: TrackItem[]) => items.map((i) => ({ item_id: i.id, item_name: i.name, price: i.price, quantity: i.quantity ?? 1 }));

export function track(e: TrackEvent) {
  if (!hasConsent()) return;
  const items = e.name === 'view_item' || e.name === 'add_to_cart' ? [e.item] : e.items;
  const value = e.name === 'view_item' || e.name === 'add_to_cart' ? e.item.price * (e.item.quantity ?? 1) : e.value;
  const ids = items.map((i) => i.id);

  // Google Tag Manager: GA4 ecommerce format. Clearing `ecommerce` first stops items leaking between events.
  if (window.dataLayer) {
    window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push({
      event: e.name,
      ecommerce: { currency: 'USD', value, items: gaItems(items), ...(e.name === 'purchase' ? { transaction_id: e.transactionId } : {}) },
    });
  }

  window.gtag?.('event', e.name, {
    currency: 'USD',
    value,
    items: gaItems(items),
    ...(e.name === 'purchase' ? { transaction_id: e.transactionId } : {}),
  });

  const meta = { view_item: 'ViewContent', add_to_cart: 'AddToCart', begin_checkout: 'InitiateCheckout', purchase: 'Purchase' }[e.name];
  fb('track', meta, { currency: 'USD', value, content_ids: ids, content_type: 'product' }, e.name === 'purchase' ? { eventID: e.transactionId } : undefined);

  // Microsoft Ads (UET): standard ecommerce events; purchases carry revenue for conversion tracking.
  (window.uetq as { push: Fn } | undefined)?.push('event', e.name, {
    ecomm_prodid: ids,
    ecomm_pagetype: e.name === 'purchase' ? 'purchase' : e.name === 'view_item' ? 'product' : 'cart',
    revenue_value: value,
    currency: 'USD',
  });

  const tiktok = { view_item: 'ViewContent', add_to_cart: 'AddToCart', begin_checkout: 'InitiateCheckout', purchase: 'CompletePayment' }[e.name];
  tt(tiktok, {
    currency: 'USD',
    value,
    contents: items.map((i) => ({ content_id: i.id, content_name: i.name, price: i.price, quantity: i.quantity ?? 1 })),
    content_type: 'product',
  });
}

// Email sign-ups, as GA4's recommended lead event; `lead_source` says which form it came from.
export type SignupSource = 'launch_waitlist' | 'newsletter_popup' | 'newsletter_section' | 'quiz' | 'tests_waitlist';

export function trackSignup(source: SignupSource) {
  if (!hasConsent()) return;
  window.dataLayer?.push({ event: 'generate_lead', lead_source: source });
  window.gtag?.('event', 'generate_lead', { lead_source: source });
  fb('track', 'Lead', { content_name: source });
  tt('SubmitForm', { content_name: source });
}
