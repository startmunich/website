import { expect, type Page, test } from '@playwright/test';

import { FIXTURES } from './support';

// Boards and batch members come from the members platform at request time. When that read fails
// (a revoked or missing STARTMUNICH_API_KEY, a timeout), the pages must say the data is
// unavailable rather than render empty sections that look like "no members".
//
// The first block runs everywhere (CI runs against the Vercel preview with whatever key that
// environment has) and records which state it saw. The second needs the fake platform, which
// `pnpm test:e2e:fixtures` starts along with a production server (CI: e2e-fixtures.yml):
//
//   pnpm build && pnpm test:e2e:fixtures tests/e2e/members-data.spec.ts
//
// Against a dev server you started on the mock yourself, set E2E_MEMBERS_FIXTURE=1 instead.

// `.first()` throughout: while a streamed page reveals, a locator can briefly match the content
// twice (see members-navigation.spec.ts).
const peopleIn = (page: Page, scope: string) =>
  page.locator(`${scope} [data-slot="people-grid"] > li`);

test.describe('members data is shown, or said to be unavailable', () => {
  test.describe.configure({ timeout: 60_000 });

  test('/members shows the boards or says why not', async ({ page }) => {
    await page.goto('/members');
    const boards = page.locator('#boards');
    const people = peopleIn(page, '#boards');
    const status = boards.getByTestId(/^boards-(unavailable|empty)$/).first();

    await expect(people.or(status).first()).toBeVisible({ timeout: 20_000 });
    const state = (await status.isVisible())
      ? await status.getAttribute('data-testid')
      : `boards (${await people.count()} people in the open tab)`;
    test.info().annotations.push({ type: 'members platform', description: `/members: ${state}` });
  });

  test('a batch page shows its members or says why not', async ({ page }) => {
    await page.goto('/members');
    const href = await page.locator('#batches a[href^="/members/"]').first().getAttribute('href');
    test.skip(!href, 'No batch is listed on /members');

    await page.goto(href!);
    const people = peopleIn(page, 'main');
    const status = page.getByTestId(/^batch-members-(unavailable|empty)$/).first();

    await expect(people.or(status).first()).toBeVisible({ timeout: 20_000 });
    const state = (await status.isVisible())
      ? await status.getAttribute('data-testid')
      : `${await people.count()} members`;
    test.info().annotations.push({ type: 'members platform', description: `${href}: ${state}` });
  });
});

test.describe('with the fake members platform', () => {
  test.skip(!FIXTURES, 'Needs scripts/mock-members-platform.mjs (pnpm test:e2e:fixtures)');
  test.describe.configure({ timeout: 60_000 });

  test('/members lists every board with its seats and every batch', async ({ page }) => {
    await page.goto('/members');
    const boards = page.locator('#boards');

    await expect(boards.getByRole('tab')).toHaveText([
      'Board 26-27',
      'Board 25-26',
      'Board 23-24',
      'Board 21-22',
    ]);
    // The current board is open: 3 executive and 4 department seats.
    await expect(peopleIn(page, '#boards [role="tabpanel"]:visible')).toHaveCount(7);
    await expect(boards.getByText('President', { exact: true }).first()).toBeVisible();

    await boards.getByRole('tab', { name: 'Board 23-24' }).click();
    await expect(peopleIn(page, '#boards [role="tabpanel"]:visible')).toHaveCount(2);

    const batches = page.locator('#batches li');
    await expect(batches).toHaveCount(6);
    await expect(batches.first()).toContainText('Winter 2026');
    await expect(batches.first()).toContainText('9 members');
    await expect(page.getByTestId('batch-members-unavailable')).toHaveCount(0);
  });

  test('a batch page lists all of its members, same-named people included', async ({ page }) => {
    await page.goto('/members/ws26');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Winter 2026');
    await expect(peopleIn(page, 'main')).toHaveCount(9);
    await expect(page.getByText('Sam Twin', { exact: true })).toHaveCount(2);

    await page.goto('/members/ss25');
    await expect(peopleIn(page, 'main')).toHaveCount(4);
  });
});
