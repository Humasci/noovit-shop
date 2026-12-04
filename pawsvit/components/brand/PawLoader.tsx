import { PawMark } from './PawMark';

// The paw "breathing": each toe lights up in turn, then the pad. Pure CSS (keyframes in globals.css).
export function PawLoader({ size = 40, color = 'var(--color-orange)', label = 'Loading' }: { size?: number; color?: string; label?: string }) {
  return (
    <span role="status" aria-label={label} className="inline-block shrink-0" style={{ width: size, height: size }}>
      <PawMark pulse color={color} className="h-full w-full" />
    </span>
  );
}

// Full-area loading state for route transitions and long waits.
export function LoadingScreen({ message }: { message?: string }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
      <PawLoader size={52} />
      {message && <p className="text-sm text-[var(--color-muted)]">{message}</p>}
    </div>
  );
}
