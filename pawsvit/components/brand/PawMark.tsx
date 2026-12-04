// The Pawsvit mark: a paw (four toes and a pad). Drawn in SVG so it keeps its shape in every font and size.
// `pulse` lights the toes in turn (loader); static for reduced-motion users (CSS in globals.css).
const TOES = [
  { cx: 17, cy: 44, rx: 9, ry: 12, rot: -22 },
  { cx: 36, cy: 24, rx: 9.5, ry: 13, rot: -8 },
  { cx: 64, cy: 24, rx: 9.5, ry: 13, rot: 8 },
  { cx: 83, cy: 44, rx: 9, ry: 12, rot: 22 },
];

export function PawMark({ className = 'h-4 w-4', color = 'var(--color-orange)', pulse = false }: { className?: string; color?: string; pulse?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" className={`inline-block shrink-0 ${className}`} fill={color}>
      {TOES.map((t, i) => (
        <ellipse key={i} cx={t.cx} cy={t.cy} rx={t.rx} ry={t.ry} transform={`rotate(${t.rot} ${t.cx} ${t.cy})`} className={pulse ? 'paw-pad' : undefined} style={pulse ? { animationDelay: `${i * 0.25}s` } : undefined} />
      ))}
      <path d="M50 46c-13 0-27 15-27 28 0 9 7 13 15 13 5 0 8-2 12-2s7 2 12 2c8 0 15-4 15-13 0-13-14-28-27-28z" className={pulse ? 'paw-pad' : undefined} style={pulse ? { animationDelay: '1s' } : undefined} />
    </svg>
  );
}
