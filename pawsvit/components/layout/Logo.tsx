import { PawMark } from '@/components/brand/PawMark';

// The pawsvit wordmark: the paw mark raised like an exponent after the name in Funnel Display. Sizes are in em, so the
// logo scales with the surrounding font-size.
export function Logo({ plusColor }: { plusColor?: string }) {
  return (
    <span className="whitespace-nowrap font-logo font-medium tracking-tight">
      pawsvit
      <PawMark className="ml-[0.08em] h-[0.5em] w-[0.5em] align-[0.28em]" color={plusColor ?? 'var(--color-logo-plus)'} />
    </span>
  );
}

// The paw on its own, sized by className (e.g. h-4 w-4). Used as the "Ask Pawsvit AI" icon.
export function CrossIcon({ className = 'h-4 w-4', color = 'var(--color-orange)' }: { className?: string; color?: string }) {
  return <PawMark className={className} color={color} />;
}
