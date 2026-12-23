import { LogoMark } from '@/components/logo';
import { cn } from '@/lib/utils';

/**
 * A sparse field of START emblems behind a centred hero (Vercel's /events
 * glyph field, made from START's own mark). Positions are fixed, so it renders
 * the same on the server and the client. Decorative: aria-hidden, muted, no
 * motion.
 */
const MARKS = [
  { x: 6, y: 18, s: 14, o: 'opacity-20' },
  { x: 14, y: 64, s: 10, o: 'opacity-10' },
  { x: 22, y: 34, s: 18, o: 'opacity-15' },
  { x: 30, y: 82, s: 12, o: 'opacity-20' },
  { x: 38, y: 12, s: 10, o: 'opacity-10' },
  { x: 61, y: 14, s: 12, o: 'opacity-15' },
  { x: 70, y: 78, s: 16, o: 'opacity-10' },
  { x: 78, y: 30, s: 10, o: 'opacity-20' },
  { x: 86, y: 60, s: 20, o: 'opacity-15' },
  { x: 93, y: 22, s: 12, o: 'opacity-10' },
  { x: 48, y: 90, s: 10, o: 'opacity-15' },
  { x: 3, y: 88, s: 16, o: 'opacity-10' },
] as const;

export function MarkField({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('absolute inset-0 text-foreground', className)}>
      {MARKS.map((mark) => (
        <LogoMark
          key={`${mark.x}-${mark.y}`}
          title=""
          className={cn('absolute -translate-1/2', mark.o)}
          // Runtime position and size of each mark in the fixed layout above.
          style={{ left: `${mark.x}%`, top: `${mark.y}%`, width: mark.s, height: mark.s }}
        />
      ))}
    </div>
  );
}
