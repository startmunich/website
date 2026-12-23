'use client';

/**
 * The START Network's chapters as a ruled list of cities. Munich, the home
 * chapter, is a button: activate it and confetti in the CI colours bursts out
 * of the word (imported on click, honours reduced motion). The list ends on a
 * "More chapters" cell that spans what is left of the last row, so the ruled
 * grid never ends on an empty cell whatever the chapter count.
 */
import { type MouseEvent, useCallback } from 'react';

import { Button } from '@/components/ui/button';
import { StatusDot } from '@/components/ui/status-dot';
import { type GridColumns, spanRest } from '@/lib/grid';
import { HOME_CHAPTER, START_CHAPTERS } from '@/lib/startNetwork';
import { cn } from '@/lib/utils';

const COLUMNS: GridColumns = { base: 2, sm: 3 };

// canvas-confetti only accepts hex strings, so the CI colours are spelled out here.
// eslint-disable-next-line no-restricted-syntax -- library API needs literal hex values.
const CONFETTI_COLOURS = ['#d0006f', '#ffffff', '#05c3de', '#00002c'];

export function ChapterList() {
  const handleCheer = useCallback(async (event: MouseEvent<HTMLButtonElement>) => {
    // Read the geometry before the await: React releases `currentTarget` after it.
    const rect = event.currentTarget.getBoundingClientRect();
    const origin = {
      x: (rect.left + rect.width / 2) / window.innerWidth,
      y: (rect.top + rect.height / 2) / window.innerHeight,
    };
    const { default: confetti } = await import('canvas-confetti');
    confetti({ origin, colors: CONFETTI_COLOURS, disableForReducedMotion: true });
  }, []);

  return (
    // Beside the flare panel (lg+), the list's own height sets the shared row (the panel has
    // none of its own), so both blocks end on the same line. Cells hug their two lines.
    <ul className="grid-ruled grid-cols-2 sm:grid-cols-3 lg:h-full lg:auto-rows-fr">
      {START_CHAPTERS.map((chapter) => (
        <li key={chapter.city} className="flex flex-col justify-center px-4 py-3">
          {chapter.city === HOME_CHAPTER ? (
            <Button
              variant="ghost"
              onClick={handleCheer}
              className="-mx-2 -my-1 h-auto flex-col items-start gap-0 px-2 py-1 text-left"
            >
              <span className="text-label-16 font-medium text-link">{chapter.city}</span>
              <span className="text-label-13 text-muted-foreground">{chapter.country}</span>
              {/* Extra context after the visible text, so the name still starts with what sighted
                  speech-input users see (WCAG 2.5.3). */}
              <span className="sr-only">. Our home chapter: activate to say Prost.</span>
            </Button>
          ) : (
            <>
              <span className="text-label-16 text-foreground">{chapter.city}</span>
              <span className="text-label-13 text-muted-foreground">{chapter.country}</span>
            </>
          )}
        </li>
      ))}
      <li
        className={cn(
          'flex flex-col justify-center px-4 py-3',
          spanRest(START_CHAPTERS.length, START_CHAPTERS.length + 1, COLUMNS),
        )}
      >
        <StatusDot status="pending" label="More chapters" className="text-label-16" />
        <span className="pl-4 text-label-13 text-muted-foreground">Coming soon</span>
      </li>
    </ul>
  );
}
