import type { Page } from '@playwright/test';

/**
 * Shared helpers for the Playwright specs.
 *
 * `FIXTURES` is on when the suite runs against `scripts/mock-members-platform.mjs` (set by
 * `pnpm test:e2e:fixtures`, see `playwright.config.ts`). Specs use it to assert exact fixture
 * content instead of accepting "populated or empty" as they must against a Vercel preview, whose
 * data is live. `E2E_MEMBERS_FIXTURE` is the older name for the same thing.
 */
export const FIXTURES = Boolean(process.env.E2E_FIXTURES || process.env.E2E_MEMBERS_FIXTURE);

/**
 * Resolves once the page has replaced its loading fallback and revealed every streamed Suspense
 * boundary.
 *
 * The data-driven pages are dynamic, so their HTML streams: the shell arrives first, each
 * boundary's content arrives later in a hidden `<div id="S:n">` and an inline script swaps it in
 * for its `<template id="B:n">` placeholder. React throttles those reveals, so they can still be
 * pending after the `load` event that `page.goto()` waits for. Under load the document can even
 * finish with only the route's `loading.tsx` spinner, and the content arrives client-side after
 * hydration. Until then a section can look empty (no cards yet, no empty state either) or match a
 * locator twice (the hidden copy and the revealed one). Waiting here makes `count()`,
 * `evaluateAll()` and strict locators deterministic.
 */
export async function waitForStreaming(page: Page): Promise<void> {
  await page.waitForFunction(
    () =>
      document.querySelector(
        'template[id^="B:"], div[hidden][id^="S:"], [data-testid="route-loading"]',
      ) === null,
  );
}

/** `page.goto()` that also waits for streaming to finish. */
export async function gotoSettled(page: Page, path: string) {
  const response = await page.goto(path);
  await waitForStreaming(page);
  return response;
}
