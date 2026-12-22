'use client';

/**
 * The START Network's chapters as a ruled list of cities. Munich, the home
 * chapter, is a button: activate it and confetti in the CI colours bursts out
 * of the word (imported on click, honours reduced motion).
 */
import { type MouseEvent, useCallback } from 'react';

import { Button } from '@/components/ui/button';
import { HOME_CHAPTER, START_CHAPTERS } from '@/lib/startNetwork';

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
    <ul className="grid-ruled grid-cols-2 sm:grid-cols-3">
      {START_CHAPTERS.map((chapter) => (
        <li key={chapter.city} className="flex min-h-16 flex-col justify-center px-4 py-3">
          {chapter.city === HOME_CHAPTER ? (
            <Button
              variant="ghost"
              onClick={handleCheer}
              aria-label={`${HOME_CHAPTER}, our home chapter. Activate to say Prost.`}
              className="-mx-2 -my-1 h-auto flex-col items-start gap-0 px-2 py-1 text-left"
            >
              <span className="text-label-16 font-medium text-link">{chapter.city}</span>
              <span className="text-label-13 text-muted-foreground">Home chapter · Prost</span>
            </Button>
          ) : (
            <>
              <span className="text-label-16 text-foreground">{chapter.city}</span>
              <span className="text-label-13 text-muted-foreground">{chapter.country}</span>
            </>
          )}
        </li>
      ))}
      {/* 23 chapters leave one cell open in both 2 and 3 columns; fill it so the ruled grid stays whole. */}
      <li aria-hidden="true" />
    </ul>
  );
}
