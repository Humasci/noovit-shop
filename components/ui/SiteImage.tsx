import Image from 'next/image';

// Web-optimised image (5 Dec): our own files (`/images/...`) go through next/image, which serves AVIF/WebP at the size
// each screen needs (next.config.ts `images.formats`). Anything else (e.g. a blog cover uploaded in Admin to Supabase
// storage, which next/image isn't configured for) falls back to a plain <img> with the same attributes.
type Props = {
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes: string;
  className?: string;
  priority?: boolean;
};

export function SiteImage({ src, alt, width, height, sizes, className, priority }: Props) {
  if (src.startsWith('/')) {
    return <Image src={src} alt={alt} width={width} height={height} sizes={sizes} className={className} priority={priority} />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- remote file outside next/image's allowed hosts
    <img src={src} alt={alt} width={width} height={height} className={className} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async" />
  );
}
