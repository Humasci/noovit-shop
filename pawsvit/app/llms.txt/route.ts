// llms.txt: a plain-text index of our public pages for AI crawlers and assistants (llmstxt.org convention).
// Pre-launch it returns a short notice so nothing is advertised early.
import { SITE_URL } from '@/lib/site';
import { siteLive } from '@/lib/launch';
import { getStoreProducts } from '@/lib/catalog/server';
import { getPublishedPosts } from '@/lib/blog';
import { productPath } from '@/lib/urls';

export const revalidate = 3600;

export async function GET() {
  const head = `# Pawsvit\n\n> US pet wellness brand: supplements for dogs and cats, dosed by weight, with every ingredient and amount listed. Always check with your vet before starting a supplement.\n`;
  const headers = { 'Content-Type': 'text/plain; charset=utf-8' };
  if (!siteLive()) return new Response([head, 'The shop opens soon.'].join('\n') + '\n', { headers });
  const [products, posts] = await Promise.all([getStoreProducts(), getPublishedPosts().catch(() => [])]);
  const lines = [
    head,
    '## Journal',
    ...posts.map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug})${p.excerpt ? `: ${p.excerpt}` : ''}`),
    '',
    '## Products',
    ...products.filter((p) => p.status === 'active').map((p) => `- [${p.name}](${SITE_URL}${productPath(p.slug)}): ${p.description}`),
    '',
    '## Policies',
    `- [Delivery & returns](${SITE_URL}/policies/delivery-returns): free US shipping, 90-day first-jar guarantee`,
    `- [FAQ](${SITE_URL}/faq)`,
    '',
    'These statements have not been evaluated by the Food and Drug Administration. Our products are not intended to diagnose, treat, cure, or prevent any disease. Talk to your veterinarian before giving your pet a supplement.',
  ];
  return new Response(lines.join('\n') + '\n', { headers });
}
