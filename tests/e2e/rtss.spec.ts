import { expect, test } from '@playwright/test';

test('rtss announces the event and offers attendee tickets after applications close', async ({
  page,
}) => {
  const response = await page.goto('/eventpage/rtss');
  expect(response?.status()).toBeLessThan(400);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Road to START Summit/i);
  for (const section of ['#top', '#schedule', '#tickets']) {
    const tickets = page.locator(section).getByRole('link', { name: 'Tickets', exact: true });
    await expect(tickets).toBeVisible();
    await expect(tickets).toHaveAttribute('href', 'https://luma.com/road-to-start-summit');
  }
  await expect(page.locator('a[href="https://tally.so/r/5BW1Wv"]')).toHaveCount(0);
});

test('rtss loads the bundled logos in every partner tab', async ({ page }) => {
  await page.goto('/eventpage/rtss#partners');
  const partners = page.getByRole('region', { name: 'Partners', exact: true });
  const tabs = partners.getByRole('tab');
  await expect(tabs.first()).toHaveAttribute('aria-controls', /.+/);

  for (const tab of await tabs.all()) {
    const name = await tab.innerText();
    await tab.click();
    const cards = partners.getByRole('tabpanel', { name, exact: true }).getByRole('link');
    await expect(cards.first()).toBeVisible();

    for (const card of await cards.all()) {
      const logo = card.locator('img');
      const partner = await card.innerText();
      await expect(logo, partner).toHaveAttribute('src', /^\/eventpage\/rtss\/partner-marks\//);
      await logo.scrollIntoViewIfNeeded();
      await expect(logo, partner).toHaveJSProperty('complete', true);
      await expect(logo, partner).not.toHaveJSProperty('naturalWidth', 0);
    }
  }
});
