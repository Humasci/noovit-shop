import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LEGAL_NAME, SUPPORT_PHONE, SUPPORT_PHONE_TEL } from '@/lib/site';
import { getSettings, supportEmail } from '@/lib/settings';
import { JsonLd } from '@/components/seo/JsonLd';
import { pageLd } from '@/lib/structured-data';
import { HeaderCorners } from '@/components/brand/MosaicCorner';

// Drafts (21 Nov audit): written to match what the site actually does. Have a US lawyer review them before launch
// (docs/hiring brief 02). `id` gives a section an anchor (e.g. /policies/privacy#choices).
type Section = { h: string; p: string | string[]; id?: string };
// Plain URLs in policy text become links (opt-out pages for ad partners).
const linkify = (t: string) =>
  t.split(/(https:\/\/[^\s,]+[^\s,.)])/).map((part, i) =>
    i % 2 ? <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="underline">{part.replace(/^https:\/\//, '')}</a> : part
  );

const UPDATED = 'December 3, 2026';
const PRIVACY_UPDATED = 'December 12, 2026'; // Microsoft Advertising named, company named up front (Microsoft Merchant Center review, 12 Dec)
const POLICIES: Record<string, { title: string; intro?: string; sections: Section[] }> = {
  'delivery-returns': {
    title: 'Delivery & Returns',
    sections: [
      { h: 'Shipping', p: 'Free standard shipping on all US orders. Orders usually ship within 2–5 business days and arrive 2–4 business days after shipping (USPS). You get a tracking link by email as soon as your order ships. We ship to US addresses only.' },
      { h: '90-day first-bottle guarantee', p: "If the first bottle you try of any product isn't right for you, tell us within 90 days of delivery and we'll refund the price of that bottle, opened or not. No need to send it back. One refund per product per customer. Damaged, missing or wrong items are replaced free (see below)." },
      { h: 'Unopened bottles', p: 'Changed your mind? Any unopened bottle can be returned within 30 days of delivery for a full refund of its price. Contact us first and we will email you a prepaid return label, so returns are free.' },
      { h: 'Damaged or missing items', p: 'Let us know within 14 days of delivery and we will send a replacement at no cost.' },
      { id: 'how-to', h: 'How to ask for a refund or replacement', p: 'Email hello@noovit.com or call +1 (307) 368-1165 with your order number and what went wrong. We reply within one business day. Refunds go back to your original payment method, and banks usually show them within 5–10 business days.' },
      { id: 'subscriptions', h: 'Subscriptions', p: 'Subscribe & save orders renew automatically at the interval and price you chose (every 30, 60 or 90 days) until you cancel. You can skip, change or cancel anytime online from My Account before your next billing date, with no fee. The 90-day first-bottle guarantee and the 30-day unopened-bottle returns apply to subscription orders too. Full terms: https://noovit.com/policies/terms' },
      { id: 'test-kits', h: 'At-home test kits', p: [
        'Test kits ship from our lab partner, Choose Health, with a prepaid envelope to return your sample. Kits can’t ship to New York or Rhode Island, and are for adults 18+ only.',
        'You can cancel for a full refund until your kit ships. Once a kit has shipped it can’t be returned, because it is a single-use medical collection kit. If your kit arrives damaged, or the lab can’t analyze your sample, contact us and we will arrange a replacement.',
        'The 90-day first-bottle guarantee applies to supplements, not to test kits.',
      ] },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    intro: `Last updated ${PRIVACY_UPDATED}. Noovit LLC (“Noovit”, “we”), a Wyoming limited liability company, runs noovit.com and is responsible for the personal information collected on it. This policy explains what we collect, why, who we share it with and how to opt out. It applies to noovit.com and our emails. Questions: hello@noovit.com.`,
    sections: [
      { h: 'What we collect', p: [
        'Information you give us: your name, email, shipping address and order details when you buy; your email when you join our list, a waitlist (including which at-home test you are interested in) or contact us; reviews you submit; your answers to the quiz; and questions you type into the AI advisor.',
        'If you order an at-home test kit: your date of birth, sex and phone number, which our lab partner needs to process the test. We pass them to the lab partner and delete the date of birth from our systems once the lab has your order. We never receive or store your test results.',
        'Payment details are entered on Stripe’s secure checkout page. We never see or store your full card number.',
        'Information collected automatically: pages visited, device and browser type, approximate location from your IP address, and cookies or similar technologies (see “Cookies, analytics and ads”).',
      ] },
      { h: 'How we use it', p: 'To process and ship orders, manage subscriptions, provide support, send the emails you asked for (order updates, and marketing only if you opted in), improve the site, prevent fraud and meet legal obligations.' },
      { h: 'Who we share it with', p: [
        'Service providers who work for us: Stripe (payments), Supliful (manufacturing and shipping; receives your name and address), Choose Health and its affiliated clinicians and CLIA-certified labs (at-home test kits: receive the details above to ship your kit, review the order, run the test and give you your results under their own privacy policy and HIPAA), Supabase (database), Vercel (hosting), Resend (email delivery), Google (Tag Manager and Analytics; and Gemini, which answers AI advisor questions), and, if enabled, Klaviyo (email marketing).',
        'Advertising partners (Google, Microsoft Advertising, Meta, TikTok and Pinterest) receive limited browsing information through cookies and similar technologies, such as pages viewed and products added to the cart, so we can measure our ads and show relevant ads, unless you opt out (below). Under some US state laws this counts as “sharing” or “selling” for targeted advertising.',
        'We may also disclose information to comply with the law, protect our rights, or as part of a business transfer.',
      ] },
      { id: 'cookies', h: 'Cookies, analytics and ads', p: 'We use cookies to keep your cart, remember your choices, measure traffic and, unless you opt out, show relevant ads. Click “Decline” in the cookie banner or “Cookie preferences” in the footer to turn analytics and ad tags off on this browser. We honor the Global Privacy Control browser signal as an opt-out. No analytics or advertising tags run on our at-home test pages. We use Microsoft Advertising’s Universal Event Tracking (UET) to see which ads lead to visits and purchases; Microsoft may use this information as described in its privacy statement (https://privacy.microsoft.com/privacystatement). You can also opt out of personalized ads from Microsoft at https://account.microsoft.com/privacy/ad-settings, from Google at https://adssettings.google.com, from Meta in your Facebook or Instagram ad preferences, and from many ad companies at https://optout.aboutads.info.' },
      { id: 'choices', h: 'Your privacy choices', p: [
        'Opt out of targeted advertising and the “sale” or “sharing” of personal information: use “Cookie preferences” in the footer, or turn on Global Privacy Control in your browser.',
        'Unsubscribe from marketing emails with the link in any email.',
        'Depending on where you live (for example California, Colorado, Connecticut, Virginia, Texas, Oregon and other states), you may have the right to know, access, correct, delete or get a copy of your personal information, to limit the use of sensitive information, and to appeal our decision. Email us to make a request; we will verify it and reply within the time the law requires. We will not discriminate against you for using these rights.',
      ] },
      { h: 'Health-related information', p: 'Some information can relate to your health: products you buy, the at-home tests you order or join a waitlist for, quiz answers, or questions you ask the AI advisor. We use it only to provide what you asked for, never for advertising, and we never share which test you ordered with advertising or analytics partners. See our Consumer Health Data Privacy Policy.' },
      { id: 'ai-advisor', h: 'AI advisor', p: 'Questions you type are sent to Google’s Gemini service to generate an answer and are processed under Google’s terms. Please don’t enter personal health details, names or contact information.' },
      { h: 'Retention and security', p: 'We keep order records as long as tax and accounting rules require, and other information only as long as needed for the purposes above. We use encryption in transit and access controls, but no system is perfectly secure.' },
      { h: 'Children', p: 'Our site is not directed to children under 13 and we do not knowingly collect their information. Some products are for adults 18+ only.' },
      { h: 'Changes', p: 'We will post any changes here and update the date above. Significant changes will be highlighted on the site or by email.' },
    ],
  },
  'consumer-health-data': {
    title: 'Consumer Health Data Privacy Policy',
    intro: `Last updated ${UPDATED}. This policy applies to “consumer health data” as defined by Washington’s My Health My Data Act, Nevada SB 370 and similar laws.`,
    sections: [
      { h: 'What we collect', p: 'Products you buy or view that relate to a health goal, the at-home tests you order (with the date of birth and sex the lab needs) or join a waitlist for, your quiz answers (for example goals, symptoms, diet or pregnancy status), and questions you ask the AI advisor. We do not collect or store test results: they stay with the lab partner.' },
      { h: 'Where it comes from', p: 'Directly from you when you shop, order a test, take the quiz, join a waitlist or use the advisor.' },
      { h: 'Why we use it', p: 'Only to provide the products and services you request: fulfilling orders, sending your test kit to our lab partner, recommending products in the quiz, telling you when a test launches, and answering your question. We do not use it for advertising and we do not sell it.' },
      { h: 'Who we share it with', p: 'Only the service providers needed to deliver those services (Stripe, Supliful, Choose Health and its clinicians and labs for test kits, Supabase, Vercel, Resend, and Google Gemini for the advisor), under contracts that limit their use. We do not share it with advertising partners: no analytics or ad tags run on our at-home test pages, and test orders are never sent to marketing tools.' },
      { h: 'How long we keep it', p: 'The date of birth you give for a test kit is deleted once the lab partner has your order. Order records are kept as long as tax and accounting rules require.' },
      { h: 'Your rights', p: 'You can confirm whether we hold your consumer health data, see it, ask us to delete it, and withdraw consent. Email us from the address you used with us; we will respond within 45 days. You can appeal a decision by replying to our response.' },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    intro: `Last updated ${UPDATED}. These terms apply to your use of noovit.com and any purchase from us.`,
    sections: [
      { h: 'Use of this site', p: 'Content on this site, including guides, the quiz and the AI advisor, is general information, not medical advice. Talk to your doctor before starting a supplement, especially if you are pregnant, breastfeeding, take medication or have a medical condition. These statements have not been evaluated by the Food and Drug Administration. Our products are not intended to diagnose, treat, cure, or prevent any disease.' },
      { h: 'Eligibility', p: 'You must be 18 or older to buy from us. Some products, such as creatine, are sold only to adults 18+, and we ship only to US addresses.' },
      { h: 'Orders and pricing', p: 'Prices are in USD and may change. We may refuse or cancel an order (for example a pricing error or suspected fraud) and will refund any payment in full.' },
      { h: 'Subscriptions', p: 'Subscriptions renew automatically at the frequency and price shown when you subscribed until you cancel. You can change or cancel online from “My Account” at any time before your next billing date. If a subscription price changes, we email you before your next renewal so you can cancel or change it.' },
      { h: 'Returns and guarantee', p: 'See Delivery & Returns for our 90-day first-bottle guarantee and how to claim it.' },
      { id: 'test-kits', h: 'At-home test kits', p: [
        'Our at-home tests are wellness screens, not a diagnosis, and not a substitute for care from your doctor. They are for adults 18+ and can’t be shipped to every state.',
        'Kits are processed by our lab partner, Choose Health: its affiliated licensed clinicians review each order, CLIA-certified labs analyze your sample, and Choose Health gives you your results on its secure results page, under its own terms and privacy policy. Noovit never sees your results.',
        'Follow the collection instructions in the kit. If the lab can’t analyze your sample, we will arrange a replacement. Discuss any result outside the normal range with your doctor. If you have symptoms that worry you, contact your doctor; in an emergency, call 911.',
      ] },
      { h: 'Discount codes', p: 'One code per order unless stated. Codes have no cash value and may expire.' },
      { h: 'Reviews', p: 'Reviews must be honest and about your own experience. We moderate reviews for spam and offensive content, but we do not remove reviews because they are negative.' },
      { h: 'Intellectual property', p: 'The site’s content, design and brand belong to Noovit LLC and may not be copied without permission.' },
      { h: 'Limitation of liability', p: 'To the extent the law allows, our total liability for any claim relating to a product or this site is limited to the amount you paid for that product. Nothing in these terms limits rights you have under consumer protection law that cannot be waived.' },
      { h: 'Governing law', p: 'These terms are governed by the laws of the State of Wyoming, without regard to conflict-of-law rules. Please contact us first so we can try to resolve any issue informally.' },
    ],
  },
  accessibility: {
    title: 'Accessibility',
    intro: 'We want noovit.com to work for everyone.',
    sections: [
      { h: 'Our approach', p: 'We design and test the site against the Web Content Accessibility Guidelines (WCAG) 2.1 level AA: keyboard navigation, screen-reader labels, text alternatives for images, sufficient color contrast and layouts that work at any screen size.' },
      { h: 'Tell us if something doesn’t work', p: 'If any part of the site is hard to use, email us with the page and the problem. We will reply and help you complete your order another way if needed.' },
    ],
  },
};

const POLICY_DESCRIPTIONS: Record<string, string> = {
  'delivery-returns': 'Free US shipping, delivery times and tracking, our 90-day first-bottle guarantee, 30-day returns on unopened bottles, and how to ask for a refund.',
  privacy: 'What personal data Noovit collects, who we share it with, cookies and ads, and your privacy choices and rights.',
  terms: 'The terms for using noovit.com: eligibility, how subscriptions renew and how to cancel, returns, liability and governing law.',
  'consumer-health-data': 'How Noovit collects, uses and shares consumer health data, and your rights under Washington, Nevada and similar laws.',
  accessibility: 'Our commitment to an accessible website (WCAG 2.1 AA) and how to tell us if something on noovit.com is hard to use.',
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) return { title: 'Page not found | Noovit', robots: { index: false } };
  const description = POLICY_DESCRIPTIONS[slug] ?? `Noovit ${policy.title.toLowerCase()}.`;
  return { title: `${policy.title} | Noovit`, description, alternates: { canonical: `/policies/${slug}` } };
}

export function generateStaticParams() {
  return Object.keys(POLICIES).map((slug) => ({ slug }));
}

export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const policy = POLICIES[(await params).slug];
  if (!policy) notFound();
  const [email, settings] = await Promise.all([supportEmail(), getSettings()]);
  const slug = (await params).slug;
  return (
    <>
    <JsonLd data={pageLd({ path: `/policies/${slug}`, name: policy.title, crumbs: [[policy.title, `/policies/${slug}`]] })} />
    <section className="relative overflow-hidden bg-[var(--color-soft)]">
      <HeaderCorners left={false} />
      <div className="container relative max-w-3xl px-6 py-14 md:py-16">
        <h1 className="text-4xl md:text-5xl">{policy.title}</h1>
        {policy.intro && <p className="mt-4 text-[var(--color-muted)]">{policy.intro}</p>}
      </div>
    </section>
    <article className="container max-w-3xl px-6 pb-16 pt-4">
      {policy.sections.map((s) => (
        <section key={s.h} id={s.id} className="mt-8 scroll-mt-28">
          <h2 className="text-xl">{s.h}</h2>
          {(Array.isArray(s.p) ? s.p : [s.p]).map((t) => <p key={t} className="mt-2 text-[var(--color-muted)]">{linkify(t)}</p>)}
        </section>
      ))}
      <section className="mt-8">
        <h2 className="text-xl">Who we are</h2>
        <p className="mt-2 text-[var(--color-muted)]">
          noovit.com is operated by {LEGAL_NAME}, a Wyoming limited liability company
          {settings.business_address ? `, ${settings.business_address.replace(/^Noovit LLC,?\s*/i, '')}` : ''}. Contact us at{' '}
          <a href={`mailto:${email}`} className="underline">{email}</a> or <a href={`tel:${SUPPORT_PHONE_TEL}`} className="underline">{SUPPORT_PHONE}</a>.
        </p>
      </section>
    </article>
    </>
  );
}
