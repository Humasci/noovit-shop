import { getStoreProduct } from '@/lib/catalog/server';
import { ART_VARIANTS, ArtVariant, productImageSrc } from '@/lib/product-art';
import { renderProductPng } from '@/lib/product-art-png';

// Storefront product images: /product-image/<slug>/<variant>-<hash>.png. The hash comes from the drawing (see
// productImageSrc), so a changed product gets a new URL and the image can be cached forever.
export async function GET(req: Request, { params }: { params: Promise<{ slug: string; file: string }> }) {
  const { slug, file } = await params;
  const variant = file.match(/^([a-z]+)-[a-z0-9]+\.png$/)?.[1] as ArtVariant | undefined;
  if (!variant || !ART_VARIANTS.includes(variant)) return new Response('Not found', { status: 404 });
  const product = await getStoreProduct(slug);
  if (!product) return new Response('Not found', { status: 404 });
  // Only the current hash is rendered; old or made-up hashes redirect to the current image.
  const current = productImageSrc(product, variant);
  if (!current.endsWith(`/${file}`)) return Response.redirect(new URL(current, req.url), 308);
  return new Response(new Uint8Array(renderProductPng(product, variant)), {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
}
