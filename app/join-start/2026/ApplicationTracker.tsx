'use client';

import posthog from 'posthog-js';
import type * as React from 'react';

/**
 * Tracks clicks on the application link (`application_started`) anywhere inside, with the
 * `data-track-location` of the nearest marked section. The blocks render plain links without
 * event props, so this listens in the capture phase instead.
 */
export function ApplicationTracker({
  applicationUrl,
  children,
}: {
  applicationUrl: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="contents"
      onClickCapture={(event) => {
        const target = event.target as HTMLElement;
        const link = target.closest(`a[href="${applicationUrl}"]`);
        if (!link) return;
        const location =
          link.closest<HTMLElement>('[data-track-location]')?.dataset.trackLocation ?? 'page';
        posthog.capture('application_started', { location });
      }}
    >
      {children}
    </div>
  );
}
