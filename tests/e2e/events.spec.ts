import { expect, type Page, test } from '@playwright/test';

import { FIXTURES, gotoSettled } from './support';

/**
 * `/events` behaviour against a real feed.
 *
 * Every assertion here is one that can fail: counts greater than zero, URLs matching `^https?:`,
 * and `data-testid` hooks rather than Tailwind class chains that change whenever someone restyles.
 * The previous version of this spec asserted on strings that no longer existed in the codebase and
 * accepted `href="#"`, so it passed with zero tiles on the page.
 *
 * CI runs against a Vercel preview, which may be built without `STARTMUNICH_API_KEY` — a preview
 * must still render. So the data-dependent tests assert the *correct* behaviour for whichever state
 * the page is in: populated cards with real links, or an explicit empty state. Neither branch is a
 * no-op, so a page that silently renders nothing still fails.
 *
 * `/events` streams, so every test loads it with `gotoSettled()`: right after `load` a section can
 * still be unrevealed, and a `count()` taken then reads 0 cards *and* no empty state.
 *
 * Under `pnpm test:e2e:fixtures` the feed is `scripts/mock-members-platform.mjs`, and the last
 * block asserts its exact events instead.
 */

/** True when a section rendered its explicit empty state rather than a populated grid. */
async function sectionIsEmpty(page: Page, section: 'upcoming' | 'past'): Promise<boolean> {
  return (await page.getByTestId(`${section}-events-empty`).count()) > 0;
}

test.describe('events page', () => {
  test('renders the page with every section present', async ({ page }) => {
    const response = await gotoSettled(page, '/events');
    expect(response?.status()).toBe(200);
    // The root layout owns the page's single <main>; sections render inside it.
    await expect(page.getByRole('main')).toBeVisible();
    await expect(page.getByRole('heading', { name: /upcoming events/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /past events/i })).toBeVisible();
  });

  test('renders upcoming events, or an explicit empty state', async ({ page }) => {
    await gotoSettled(page, '/events');

    if (await sectionIsEmpty(page, 'upcoming')) {
      // A misconfigured preview degrades here, and says so.
      await expect(page.getByTestId('upcoming-events-empty')).toContainText(/check back soon/i);
      return;
    }

    const cards = page.getByTestId('upcoming-event');
    await expect(cards.first()).toBeVisible();
    expect(await cards.count()).toBeGreaterThan(0);
  });

  test('every upcoming event links to a real registration URL', async ({ page }) => {
    await gotoSettled(page, '/events');
    if (await sectionIsEmpty(page, 'upcoming')) return;

    const cards = page.getByTestId('upcoming-event');
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i += 1) {
      const link = cards.nth(i).getByRole('link').first();
      await expect(link).toHaveAttribute('href', /^https?:\/\/.+/);
    }
  });

  test('renders the past-events archive, or an explicit empty state', async ({ page }) => {
    await gotoSettled(page, '/events');

    if (await sectionIsEmpty(page, 'past')) {
      await expect(page.getByTestId('past-events-empty')).toBeVisible();
      return;
    }

    await expect(page.getByTestId('past-events').first()).toBeVisible();
  });

  test('renders either the annual calendar or its explicit empty state', async ({ page }) => {
    await gotoSettled(page, '/events');
    const calendar = page.getByTestId('events-calendar');
    const empty = page.getByTestId('events-calendar-empty');

    // Exactly one of the two — never a blank box because a fetch failed.
    await expect(calendar.or(empty).first()).toBeVisible();
    if ((await calendar.count()) > 0) {
      await expect(empty).toHaveCount(0);
    }
  });

  test('never shows a dead "#" link on a card', async ({ page }) => {
    await gotoSettled(page, '/events');
    // A card with no registration URL must render a plain card, not an anchor to nowhere.
    await expect(page.locator('a[href="#"]')).toHaveCount(0);
  });

  test('hero statistics render', async ({ page }) => {
    await gotoSettled(page, '/events');
    await expect(page.getByText(/hackathons yearly/i).first()).toBeVisible();
    await expect(page.getByText(/public events yearly/i).first()).toBeVisible();
  });

  test('hero counts are positive under either event source', async ({ page }) => {
    await gotoSettled(page, '/events');

    // Platform-fed or Luma-fed, a zero count falls back to a fixed figure, so neither ever reads 0.
    // `.first()` because `Hero` renders its children once per breakpoint.
    await expect(page.getByTestId('hackathon-count').first()).toHaveText(/^[1-9]\d*$/);
    await expect(page.getByTestId('event-count').first()).toHaveText(/^[1-9]\d*$/);
  });
});

test.describe('event cards', () => {
  // Long titles and missing places used to make cards in one grid different heights.
  for (const width of [390, 768, 1440]) {
    test(`every past-event card has the same height at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await gotoSettled(page, '/events');
      if (await sectionIsEmpty(page, 'past')) {
        await expect(page.getByTestId('past-events-empty')).toBeVisible();
        return;
      }
      const cards = page.getByTestId('past-events').locator(':scope > ul > li > *');
      await expect(cards.first()).toBeVisible();
      // Web fonts and cover images can still be settling, and a row measured mid-swap differs by a
      // line. Poll until the heights agree; a real mismatch never converges and still fails.
      await page.evaluate(() => document.fonts.ready);
      const heights = () =>
        cards.evaluateAll((cards) =>
          cards.map((card) => Math.round(card.getBoundingClientRect().height)),
        );
      await expect
        .poll(async () => new Set(await heights()).size, {
          message: `card heights: ${(await heights()).join(', ')}`,
          timeout: 5_000,
        })
        .toBe(1);
      expect((await heights()).length).toBeGreaterThan(0);
    });
  }
});

test.describe('with the fixture event feed', () => {
  test.skip(!FIXTURES, 'Needs pnpm test:e2e:fixtures (scripts/mock-members-platform.mjs)');

  // `scripts/mock-members-platform.mjs` dates its events relative to now, so these hold on any day.
  // Filtered to the fixture titles: `lib/manualEvents.ts` merges its hand-kept entries in too.
  const UPCOMING = [
    'Info Event',
    'Founder Fail Tales vol. 9',
    'Road to START Hack',
    'Road to START Summit',
    'Munich Hacking Legal',
    'START Labs',
  ];
  const PAST = ['PITCH & NETWORK', 'Summer BBQ'];

  const titles = async (page: Page, testId: string, fixture: string[]) =>
    // The title is an `<h3>` inside the card's link, which hides it from `getByRole('heading')`.
    (await page.getByTestId(testId).locator('h3').allInnerTexts())
      .map((title) => title.trim())
      .filter((title) => fixture.includes(title));

  test('upcoming lists every fixture event, soonest first', async ({ page }) => {
    await gotoSettled(page, '/events');
    await expect(page.getByTestId('upcoming-events-empty')).toHaveCount(0);
    expect(await titles(page, 'upcoming-event', UPCOMING)).toEqual(UPCOMING);
  });

  test('upcoming cards link to their Luma registration', async ({ page }) => {
    await gotoSettled(page, '/events');
    const cards = page.getByTestId('upcoming-event');
    for (const title of UPCOMING) {
      const card = cards.filter({ has: page.locator(`h3[title="${title}"]`) });
      await expect(card.getByRole('link').first()).toHaveAttribute(
        'href',
        /^https:\/\/lu\.ma\/[a-z-]+$/,
      );
    }
  });

  test('the archive lists the past fixture events, newest first', async ({ page }) => {
    await gotoSettled(page, '/events');
    await expect(page.getByTestId('past-events-empty')).toHaveCount(0);
    expect(await titles(page, 'past-events', PAST)).toEqual(PAST);
  });
});
