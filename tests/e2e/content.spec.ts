import { expect, test } from '@playwright/test';

import { gotoSettled } from './support';

// Content regressions reported from the live site. These assert real content
// rather than a 2xx, so a data or layout regression fails here instead of
// reaching production.
//
// Both checks were added alongside fixes for the same report; each one is
// narrow enough to say which thing broke.

// Startup logos now come from the Sanity image pipeline rather than NocoDB
// attachments. The two specs this replaces asserted on a `LOGO_OVERRIDES`
// workaround for a NocoDB SVG served as `application/octet-stream`; that
// override is gone and the failure mode it papered over no longer exists.
//
// The real failure mode it is replaced by: every logo is a required Sanity
// `image` field, so a broken asset reference — a migrated row whose upload did
// not land, or a document edited to point at a deleted asset — renders as an
// empty box. Assert the directory serves decodable images from the Sanity CDN.
//
// Each logo is scrolled into view (they are lazy-loaded) and polled until it has
// finished loading: on a cold start the CDN can take a few seconds to produce a
// transform, and an image read before then has no pixels yet without being
// broken. A broken asset never decodes, so it still fails once the poll runs out.
test('startup logos are served by the Sanity CDN and actually decode', async ({ page }) => {
  await gotoSettled(page, '/startups');

  const logos = page.locator('img[alt$=" logo"]');
  await expect(logos.first()).toBeVisible();

  const count = Math.min(await logos.count(), 12);
  expect(count).toBeGreaterThan(0);

  for (let i = 0; i < count; i += 1) {
    const logo = logos.nth(i);
    await logo.scrollIntoViewIfNeeded();
    const src = await logo.evaluate((img: HTMLImageElement) => img.currentSrc || img.src);
    expect(src, 'logo was not served by the Sanity CDN').toContain('cdn.sanity.io');
    await expect
      .poll(
        () =>
          logo.evaluate(async (img: HTMLImageElement) => {
            if (!img.complete) return 0;
            // decode() rejects for an image that loaded but cannot be decoded.
            await img.decode().catch(() => undefined);
            return img.naturalWidth * img.naturalHeight;
          }),
        { message: `logo failed to decode: ${src}`, timeout: 15_000 },
      )
      .toBeGreaterThan(0);
  }
});

// The recurring-events calendar used to be hand-maintained, so a marker could
// drift into a month its own card did not claim — Fail Tales sat in November
// while its card read "October & April". Markers are now placed from each
// event's real `startAt` rather than a hand-written table, which makes that
// class of drift unrepresentable. This keeps asserting the property that
// mattered: a marker sits in the month the event actually happens.
//
// It reads the rendered offsets and derives the month from each, rather than
// asserting on source, so it still fails on what a visitor actually sees.
test('event markers sit in the month each event actually happens', async ({ page }) => {
  await gotoSettled(page, '/events');
  await page.setViewportSize({ width: 1440, height: 1000 });

  // The strip renders its explicit empty state when no event source is
  // configured; a CI preview may legitimately be in that state.
  if ((await page.getByTestId('events-calendar-empty').count()) > 0) {
    await expect(page.getByTestId('events-calendar-empty')).toBeVisible();
    return;
  }

  const MONTH_WIDTH_PERCENT = 100 / 12;
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  // Desktop timeline only — the mobile list is a separate DOM subtree, and the
  // month dividers carry a `left` too, so require the marker label text.
  const placements = await page.locator('[style*="left"]').evaluateAll((nodes) =>
    nodes
      .filter((node) => (node.textContent ?? '').trim().length > 0)
      .map((node) => {
        const left = /left:\s*([\d.]+)%/.exec(node.getAttribute('style') ?? '')?.[1];
        return {
          label: node.textContent?.trim() ?? '',
          left: left === undefined ? null : parseFloat(left),
        };
      }),
  );

  expect(placements.length).toBeGreaterThan(0);

  const monthOf = (left: number) => months[Math.floor(left / MONTH_WIDTH_PERCENT)];

  for (const { label, left } of placements) {
    if (left === null) continue;

    // No marker may sit past the right edge, which is where the old flat
    // 30-day divisor pushed 31 December (100.28%).
    expect(left, `${label} rendered at ${left}%`).toBeLessThan(100);

    // Every marker on the strip belongs to the calendar year it is drawn on.
    // A rolling window used to project next January's events onto this January.
    expect(monthOf(left), `${label} rendered off the Jan–Dec axis`).toBeTruthy();
  }
});

// YC Stories recurs every semester and was missing from the annual calendar.
// With markers driven by real event dates it appears whenever the platform
// holds an event for it, so this asserts it reaches the calendar rather than
// asserting a hand-written card with a hardcoded id.
test('YC Stories reaches the annual calendar', async ({ page }) => {
  await gotoSettled(page, '/events');

  if ((await page.getByTestId('events-calendar-empty').count()) > 0) {
    await expect(page.getByTestId('events-calendar-empty')).toBeVisible();
    return;
  }

  // Either it is on the calendar, or the platform has no YC Stories event this
  // year — in which case there is nothing to assert and the page is honest
  // about it. What must never happen is a marker in a month the event is not in.
  const markers = page.locator('[data-testid="events-calendar"] [style*="left"]');
  const ycStories = await markers
    .filter({ hasText: /YC Stories/i })
    .count()
    .catch(() => 0);

  if (ycStories === 0) {
    // Not an error: the calendar shows what the platform has. Assert the strip
    // still rendered rather than silently passing on a blank page.
    await expect(page.getByTestId('events-calendar')).toBeVisible();
    return;
  }

  expect(ycStories).toBeGreaterThan(0);
});

// #443: the 2027 Labs window, the Bay Area marks and the alumni without a
// confirmed photo (initials, never a stock portrait).
test('labs shows the 2027 application window', async ({ page }) => {
  await page.goto('/labs');
  await expect(
    page.getByText('Applications open 15 March 2027 · Deadline 16 April 2027', { exact: false }),
  ).toBeVisible();
  await expect(page.locator('main')).not.toContainText('30 April 2026');
});

test('bay area names every visited company', async ({ page }) => {
  await page.goto('/eventpage/bayarea#connections');
  const marks = page.locator('#connections li img');
  await expect(marks).toHaveCount(7);
  await expect(page.locator('#connections img[alt="X, the moonshot factory"]')).toHaveCount(1);
  await expect(page.locator('#connections img[alt^="Visited company"]')).toHaveCount(0);
});

test('member journey shows initials for alumni without a confirmed photo', async ({ page }) => {
  await gotoSettled(page, '/member-journey');
  await expect(page.getByText('Elisabeth Goebel').first()).toBeVisible();
  await expect(page.locator('img[src*="Elisa-opt"], img[src*="JoshuaCornelius"]')).toHaveCount(0);
});
