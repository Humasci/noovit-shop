import Image from 'next/image';
import { Product } from '@/types';
import { ImageVariant, jarSvg, productImageSrc } from '@/lib/product-art';
import { productSpec } from '@/lib/seo';

export type { ImageVariant };
export { productImageSrc };

const LABELS: Record<ImageVariant, string> = { front: 'jar', facts: 'what is inside' };

// Uploaded photos win for the main image; otherwise a Pawsvit jar drawn from the product data (lib/product-art.ts),
// served as a resized, cached image. `inline` draws the SVG in place instead (the admin editor's live preview).
export function ProductImage({
  product,
  variant = 'front',
  className = '',
  sizes = '(min-width: 1024px) 25vw, 50vw',
  priority = false,
  inline = false,
}: {
  product: Product;
  variant?: ImageVariant;
  className?: string;
  sizes?: string;
  priority?: boolean;
  inline?: boolean;
}) {
  // Alt text names the product and what it is ("Hip & Joint Chews for Dogs, glucosamine 500mg: jar"): helps Image search.
  const spec = productSpec(product);
  const alt = `${product.name}${spec ? `, ${spec}` : ''}: ${LABELS[variant]}`;
  if (variant === 'front' && product.images?.length) {
    return <img src={product.images[0]} alt={alt} className={`object-cover ${className}`} loading={priority ? 'eager' : 'lazy'} />;
  }
  if (inline) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`overflow-hidden [&>svg]:h-full [&>svg]:w-full ${className}`}
        // Built from our own product data with every text value escaped.
        dangerouslySetInnerHTML={{ __html: jarSvg(product, variant) }}
      />
    );
  }
  return (
    <Image
      src={productImageSrc(product, variant)}
      alt={alt}
      width={1000}
      height={1000}
      sizes={sizes}
      priority={priority}
      className={`bg-[var(--color-soft)] object-cover ${className}`}
    />
  );
}
