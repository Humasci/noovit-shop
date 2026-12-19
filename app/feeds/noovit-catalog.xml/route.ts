import { GET as googleXml } from '../google.xml/route';

// The same feed under a fresh address (19 Dec, owner): Merchant Center and Microsoft kept showing errors from the earlier
// fetches of google.xml / products.xml, so a new address gives them a clean start. All of these always match; the
// firewall's "Bypass feeds" rule already covers every /feeds/ path. (`dynamic` must be declared here: Next.js reads
// route config statically and refuses a re-exported one.)
export const dynamic = 'force-dynamic';
export const GET = () => googleXml();
