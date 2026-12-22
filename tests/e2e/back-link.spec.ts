import { expect, test } from '@playwright/test';

/**
 * The shared back link on detail pages (`components/site/back-link.tsx`): a real link to the
 * parent index, which goes back in history instead when the visitor came from this site.
 */

test('a detail page opened directly links back to its parent index', async ({ page }) => {
  const response = await page.goto('/members/ws25');
  if (response?.status() === 404) return; // batch not on the platform in this environment
  const back = page.locator('[data-slot="back-link"]');
  await expect(back).toHaveAttribute('href', '/members');
  await expect(back).toHaveText(/back to members/i);
  await back.click();
  await expect(page).toHaveURL(/\/members$/);
});

test('the back link returns to the page the visitor came from', async ({ page }) => {
  await page.goto('/startups');
  const card = page.locator('a[href^="/startup-details/"]').first();
  if ((await card.count()) === 0) return; // no startups in this environment
  await card.click();
  await expect(page).toHaveURL(/\/startup-details\//);
  const back = page.locator('[data-slot="back-link"]');
  await expect(back).toHaveAttribute('href', '/startups');
  await back.click();
  await expect(page).toHaveURL(/\/startups$/);
});
