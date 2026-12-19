import Link from 'next/link';
import { Instagram, Facebook, Lock } from 'lucide-react';
import { PAYMENT_METHODS } from '@/data/content';
import { PaymentIcons } from '@/components/brand/PaymentIcons';
import { GOAL_PAGES } from '@/lib/goals';
import { CookiePreferencesLink } from '@/components/analytics/Analytics';
import { Logo } from '@/components/layout/Logo';
import { brandify } from '@/components/brand/Brand';
import { LEGAL_NAME, SUPPORT_PHONE, SUPPORT_PHONE_TEL } from '@/lib/site';

const COLUMNS = [
  {
    title: 'Customer Support',
    links: [
      { name: 'My Account', href: '/account' },
      { name: 'FAQ', href: '/faq' },
      { name: 'Delivery & Returns', href: '/policies/delivery-returns' },
      { name: 'Contact Us', href: '/contact' },
    ],
  },
  {
    title: 'Our Products',
    links: [
      { name: 'Shop All', href: '/shop' },
      { name: 'Stacks', href: '/stacks' },
      { name: "Women's Health", href: '/womens-health' },
      { name: "Men's Health", href: '/mens-health' },
      { name: 'At-Home Tests', href: '/at-home-tests' },
      { name: 'Supplements', href: '/shop?type=supplements' },
    ],
  },
  {
    title: 'Shop by Goal',
    links: GOAL_PAGES.map((g) => ({ name: g.name, href: `/goals/${g.slug}` })), // trimmed to live goals, max 6, in Footer()
  },
  {
    title: 'Info',
    links: [
      { name: 'Journal', href: '/blog' },
      { name: 'Supplement Guides', href: '/guides' },
      { name: 'Learn by topic', href: '/learn' },
      { name: 'About Us', href: '/about' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { name: 'Terms & Conditions', href: '/policies/terms' },
      { name: 'Privacy Policy', href: '/policies/privacy' },
      { name: 'Consumer Health Data', href: '/policies/consumer-health-data' },
      { name: 'Your Privacy Choices', href: '/policies/privacy#choices' },
      { name: 'Accessibility', href: '/policies/accessibility' },
    ],
  },
];

function TikTok({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.8 5.8 0 1 0 5 5.7V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.3-1.6z" />
    </svg>
  );
}

// Profile URLs come from NEXT_PUBLIC_INSTAGRAM_URL / _TIKTOK_URL / _FACEBOOK_URL; icons without a URL are hidden.
const SOCIALS = [
  { name: 'Instagram', url: process.env.NEXT_PUBLIC_INSTAGRAM_URL, Icon: Instagram },
  { name: 'TikTok', url: process.env.NEXT_PUBLIC_TIKTOK_URL, Icon: TikTok },
  { name: 'Facebook', url: process.env.NEXT_PUBLIC_FACEBOOK_URL, Icon: Facebook },
].filter((s) => s.url);

export function SocialLinks({ className = '' }: { className?: string }) {
  if (!SOCIALS.length) return null;
  return (
    <div className={`flex gap-2 ${className}`}>
      {SOCIALS.map(({ name, url, Icon }) => (
        <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={`Noovit on ${name}`} className="p-2 first:-ml-2">
          <Icon className="h-5 w-5" />
        </a>
      ))}
    </div>
  );
}

export function Footer({ liveGoals, kitsOpen = true }: { liveGoals?: string[]; kitsOpen?: boolean } = {}) {
  const columns = COLUMNS.map((c) => (c.title === 'Shop by Goal' && liveGoals ? { ...c, links: c.links.filter((l) => liveGoals.some((g) => l.href === `/goals/${g}`)).slice(0, 6) } : c))
    // At-Home Tests link only while kits are on sale (9 Dec).
    .map((c) => (kitsOpen ? c : { ...c, links: c.links.filter((l) => l.href !== '/at-home-tests') }));
  return (
    <footer className="bg-[var(--color-navy)] text-white">
      <div className="container grid gap-10 px-6 py-14 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        <div>
          <Link href="/" aria-label="Noovit home" className="mb-4 inline-block text-[2rem] leading-none text-white">
            <Logo />
          </Link>
          <p className="max-w-xs text-sm text-white/70">Evidence-led wellness: supplements, at-home health tests and more. Every dose clearly labeled.</p>
          <SocialLinks className="mt-5 text-white/80" />
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">{col.title}</h2>
            <ul className="space-y-1 text-sm text-white/70">
              {col.links.map((l) => (
                <li key={l.name}>
                  <Link href={l.href} className="inline-block py-1 hover:text-white">
                    {brandify(l.name)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="container flex flex-col items-center justify-between gap-4 px-6 py-6 text-xs text-white/60 md:flex-row">
          <div className="flex flex-col items-center gap-3 md:flex-row md:gap-5">
            <Link href="/" aria-label="Noovit home" className="text-[1.6rem] leading-none text-white">
              <Logo />
            </Link>
            <p>
              © {new Date().getFullYear()} {LEGAL_NAME}, 30 N Gould St Ste R, Sheridan, WY 82801 · <a href="mailto:hello@noovit.com" className="hover:text-white">hello@noovit.com</a> · <a href={`tel:${SUPPORT_PHONE_TEL}`} className="hover:text-white">{SUPPORT_PHONE}</a> · <CookiePreferencesLink />
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="mr-2 flex items-center gap-1"><Lock className="h-3 w-3" /> Secure checkout</span>
            <PaymentIcons methods={PAYMENT_METHODS} />
          </div>
        </div>
        <p className="container px-6 pb-6 text-[11px] leading-relaxed text-white/60">
          These statements have not been evaluated by the Food and Drug Administration. These products are not intended to diagnose,
          treat, cure, or prevent any disease. Consult your healthcare provider before use if you are pregnant, nursing, taking
          medication, or have a medical condition.
        </p>
      </div>
    </footer>
  );
}
