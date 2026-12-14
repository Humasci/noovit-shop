import { CROSS_GAP, MARK_CROSS, crossTile } from '@/lib/brand/cross';

// The five-tile mosaic cross as a still decoration (14 Dec: shop hero accents). Same geometry and tile opacities as the
// logo mark; decorative only, hidden from screen readers.
export function MosaicCross({ size = 56, color = 'var(--color-orange)', className = '' }: { size?: number; color?: string; className?: string }) {
  const t = crossTile(MARK_CROSS, size);
  const step = t * (1 + CROSS_GAP);
  return (
    <span aria-hidden className={`pointer-events-none absolute block ${className}`} style={{ width: size, height: size }}>
      {MARK_CROSS.tiles.map(({ c, r, o }) => (
        <span key={`${c}${r}`} className="absolute" style={{ left: c * step, top: r * step, width: t, height: t, borderRadius: t * 0.14, background: color, opacity: o }} />
      ))}
    </span>
  );
}
