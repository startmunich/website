import { expect, test } from '@playwright/test';

import { gotoSettled } from './support';

/**
 * The shared back link on detail pages (`BackLink` from `components/ui/back-link.tsx`): a real link to the
 * parent index, which goes back in history instead when the visitor came from this site.
 *
 * Both pages stream, so they are loaded with `gotoSettled()`: mid-reveal the back link exists
 * twice (the hidden streamed copy and the revealed one), which trips Playwright's strict mode.
 */

test('a detail page opened directly links back to its parent index', async ({ page }) => {
  await gotoSettled(page, '/startups');
  const href = await page.locator('a[href^="/startup-details/"]').first().getAttribute('href');
  if (!href) return; // no startups in this environment
  await gotoSettled(page, href);
  const back = page.locator('[data-slot="back-link"]');
  await expect(back).toHaveAttribute('href', '/startups');
  await expect(back).toHaveText(/back to startups/i);
  await back.click();
  await expect(page).toHaveURL(/\/startups$/);
});

test('the back link returns to the page the visitor came from', async ({ page }) => {
  await gotoSettled(page, '/startups');
  const card = page.locator('a[href^="/startup-details/"]').first();
  if ((await card.count()) === 0) return; // no startups in this environment
  await card.click();
  await expect(page).toHaveURL(/\/startup-details\//);
  const back = page.locator('[data-slot="back-link"]');
  // A client navigation has no streamed copy, but wait out any transition before strict checks.
  await expect(back).toHaveCount(1);
  await expect(back).toHaveAttribute('href', '/startups');
  await back.click();
  await expect(page).toHaveURL(/\/startups$/);
});
