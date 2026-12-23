import { expect, type Page, test } from '@playwright/test';

// Regression: in a production build, a client-side navigation from a batch page
// (`/members/ws26`) back to `/members` never committed. The URL and the page stayed
// on the batch. Both routes are dynamic and share the `members` segment; the prefetch
// for `/members` made from the batch page carried no loading state below that segment,
// and Next's router held the transition open for good. `app/members/loading.tsx` fixes it.
// (A direct load has no site history, so the back link is a plain link to `/members`.)
//
// Data-independent: CI has no members-platform key, so batches come from the group-photo
// fallback and have no members. Either way a batch link exists and the navigation must land.

/** A batch page URL taken from `/members`, so the spec follows whatever batches exist. */
// `.first()` on clicks: while a streamed page reveals, a locator can briefly match the content
// twice; the click re-resolves until the visible one is actionable.
async function firstBatchPath(page: Page): Promise<string> {
  await page.goto('/members');
  const href = await page.locator('#batches a[href^="/members/"]').first().getAttribute('href');
  test.skip(!href, 'No batch is listed on /members');
  return href!;
}

/**
 * Production prefetches in-viewport links once the page is idle; wait for the `/members`
 * prefetch so the navigation takes the path that used to hang. `next dev` doesn't prefetch,
 * so a missing prefetch is not a failure.
 */
async function settlePrefetch(page: Page) {
  await page
    .waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/members' &&
        response.request().headers()['next-router-prefetch'] === '1',
      { timeout: 5_000 },
    )
    .catch(() => {});
}

/**
 * The URL commits at once (the segment's loading state shows); the page itself may wait out the
 * members platform's 10 s timeout when the platform is slow, hence the generous bounds.
 */
async function expectMembersPage(page: Page) {
  await expect(page).toHaveURL(/\/members$/, { timeout: 5_000 });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('START Munich members', {
    timeout: 15_000,
  });
}

test.describe('navigating from a batch back to /members', () => {
  // Up to three request-time renders that each may wait out a slow members platform.
  test.describe.configure({ timeout: 60_000 });

  test('the back link completes', async ({ page }) => {
    const batch = await firstBatchPath(page);
    await page.goto(batch);
    await settlePrefetch(page);

    await page.locator('[data-slot="back-link"]').first().click();
    await expectMembersPage(page);
  });

  test('the footer link completes', async ({ page }) => {
    const batch = await firstBatchPath(page);
    await page.goto(batch);
    await settlePrefetch(page);

    await page
      .getByRole('contentinfo')
      .getByRole('link', { name: 'Members', exact: true })
      .first()
      .click();
    await expectMembersPage(page);
  });

  test('opening a batch from /members and going back completes', async ({ page }) => {
    const batch = await firstBatchPath(page);
    await page.locator(`#batches a[href="${batch}"]`).first().click();
    await expect(page).toHaveURL(new RegExp(`${batch}$`), { timeout: 15_000 });

    await page.goBack();
    await expectMembersPage(page);
  });
});
