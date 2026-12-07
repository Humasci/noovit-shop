import { GET as googleXml } from '../google.xml/route';

// Same feed as /feeds/google.xml under a neutral name (7 Dec, owner): use this address for Microsoft Merchant Center and
// any other shopping channel. Google can keep using google.xml; both always match. (`dynamic` must be declared here:
// Next.js reads route config statically and refuses a re-exported one.)
export const dynamic = 'force-dynamic';
export const GET = () => googleXml();
