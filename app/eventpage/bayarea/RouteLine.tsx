import { PlaneIcon } from 'lucide-react';

/**
 * Munich to San Francisco as one quiet line: the two airport codes, a dashed
 * arc in the border colour and a plane at its peak. Static, so there is
 * nothing to reduce for reduced motion; it follows the theme through tokens.
 */
export function RouteLine() {
  return (
    <figure className="flex flex-col gap-4 border-t pt-8 md:pt-10">
      <div className="grid grid-cols-[auto_1fr_auto] items-end gap-4 md:gap-8">
        <div className="flex flex-col gap-1">
          <span className="text-display-32 text-foreground tabular-nums md:text-display-48">
            MUC
          </span>
          <span className="text-label-14 text-muted-foreground">Munich</span>
        </div>
        <div className="relative mb-10 h-16 text-border md:mb-12 md:h-24">
          <svg
            viewBox="0 0 400 100"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
            aria-hidden="true"
          >
            <path
              d="M2 98 Q200 -30 398 98"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="6 6"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span className="absolute top-0 left-1/2 flex size-10 -translate-x-1/2 -translate-y-1/3 items-center justify-center rounded-full bg-background text-foreground shadow-border">
            <PlaneIcon className="size-4 rotate-45" aria-hidden="true" />
          </span>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="text-display-32 text-foreground tabular-nums md:text-display-48">
            SF
          </span>
          <span className="text-label-14 text-muted-foreground">San Francisco</span>
        </div>
      </div>
      <figcaption className="text-label-14 text-muted-foreground">
        Two weeks in the Bay Area, every March.
      </figcaption>
    </figure>
  );
}
