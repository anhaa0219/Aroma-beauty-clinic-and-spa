import { Star } from 'lucide-react';

/** Read-only stars; parts of a star are filled for averages such as 4.6. */
export default function Stars({ value, className = 'h-4 w-4' }) {
  const row = (filled) => (
    <span className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`${className} shrink-0 ${filled ? 'fill-amber-500 text-amber-500' : 'fill-foreground/15 text-transparent'}`} />)}
    </span>
  );
  return (
    <span aria-hidden className="relative inline-flex shrink-0">
      {row(false)}
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${(value / 5) * 100}%` }}>{row(true)}</span>
    </span>
  );
}
