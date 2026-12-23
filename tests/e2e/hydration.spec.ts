import { expect, test } from '@playwright/test';

import { waitForStreaming } from './support';

/**
 * Hydration under concurrent load (#453).
 *
 * When many pages load at once, hydration can start before the route's React Server Components
 * payload has fully arrived, so the route's content is still a lazy element. React used to throw
 * hydration error #418 ("server rendered HTML didn't match the client") on about one load in
 * twenty, because `SiteChrome` put that content straight into `<main>`: React replayed `<main>`
 * and claimed its DOM node twice. `RouteContent` keeps a component between the two.
 *
 * Sequential loads never showed it, so this opens the streamed pages from several browser
 * contexts at the same time, like the original repro, and fails on any uncaught page error.
 */

const CONTEXTS = 8;
const ROUNDS = 2;
const PATHS = ['/', '/events'];

test('the home and events pages hydrate without errors under concurrent load', async ({
  browser,
  baseURL,
}) => {
  test.slow();
  const errors: string[] = [];

  await Promise.all(
    Array.from({ length: CONTEXTS }, async () => {
      const context = await browser.newContext({ baseURL });
      const page = await context.newPage();
      let current = '';
      page.on('pageerror', (error) => errors.push(`${current}: ${error.message}`));
      for (let round = 0; round < ROUNDS; round += 1) {
        for (const path of PATHS) {
          current = path;
          await page.goto(path);
          await waitForStreaming(page);
          // Recoverable hydration errors are reported after the commit, a moment after load.
          await page.waitForTimeout(500);
        }
      }
      await context.close();
    }),
  );

  expect(errors).toEqual([]);
});
