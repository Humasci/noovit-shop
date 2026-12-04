import type { Metadata } from 'next';
import { Funnel_Display, Inter, Manrope } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import { SITE_URL } from '@/lib/site';
import { getSettings } from '@/lib/settings';

const base: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Pawsvit — Supplements for Dogs and Cats',
  description:
    'Pawsvit makes supplements and chews for dogs and cats, dosed by weight: hip and joint, calming, probiotic, skin and coat, and hairball support. Free US shipping.',
  keywords: ['dog supplements', 'cat supplements', 'dog joint chews', 'dog hip and joint supplement', 'dog probiotic', 'cat probiotic', 'dog calming chews', 'dog skin and coat chews', 'cat hairball chews'],
  openGraph: { siteName: 'Pawsvit', type: 'website', locale: 'en_US' },
  twitter: { card: 'summary_large_image' },
};

// On every page, including the pre-launch "Coming soon" page Google sees while the store is hidden.
export async function generateMetadata(): Promise<Metadata> {
  const { google_site_verification } = await getSettings();
  return google_site_verification ? { ...base, verification: { google: google_site_verification } } : base;
}

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap' });
const funnel = Funnel_Display({ subsets: ['latin'], variable: '--font-funnel', display: 'swap' });

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-US" className={`${inter.variable} ${manrope.variable} ${funnel.variable}`}>
      <body className="antialiased">
        {children}
        <Toaster position="top-center" containerStyle={{ zIndex: 70 }} />
      </body>
    </html>
  );
}
