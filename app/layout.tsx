import type { Metadata } from 'next';
import { Funnel_Display, Inter, Manrope } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import { SITE_URL } from '@/lib/site';
import { getSettings } from '@/lib/settings';

const base: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Noovit — Evidence-Led Supplements and At-Home Health Tests',
  description:
    'Evidence-led wellness from Noovit: supplements with every dose clearly labeled, at-home health tests and more. Free US shipping.',
  keywords: ['supplements', 'at-home health tests', 'magnesium glycinate', 'ksm-66 ashwagandha', 'creatine monohydrate', "lion's mane", 'coq10', 'turmeric curcumin'],
  openGraph: { siteName: 'Noovit', type: 'website', locale: 'en_US' },
  twitter: { card: 'summary_large_image' },
};

// On every page, including the pre-launch "Coming soon" page Google sees while the store is hidden.
export async function generateMetadata(): Promise<Metadata> {
  const { google_site_verification } = await getSettings();
  // Pinterest website claim (owner, 12 Dec): public by design, it sits in every page's HTML.
  const other = { 'p:domain_verify': '76ee8ea6fdafe77093b9b686dec42bb3' };
  return { ...base, verification: { ...(google_site_verification ? { google: google_site_verification } : {}), other } };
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
