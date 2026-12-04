import { getStoreProduct } from '@/lib/catalog/server';
import { renderProductPng } from '@/lib/product-art-png';

// PNG of the product jar for product feeds and link previews.
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const product = await getStoreProduct((await params).slug);
  if (!product) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(renderProductPng(product, 'front')), {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400, s-maxage=604800' },
  });
}
