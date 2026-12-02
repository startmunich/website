import { expect, test } from '@playwright/test';

import { rtssConfig } from '../../app/eventpage/rtss/rtss-data';

const guidePath = '/eventpage/rtss/partners';

test('partner link opens the guide and its team contacts', async ({ page }) => {
  const response = await page.goto(guidePath);
  expect(response?.status()).toBe(200);
  expect(response?.headers()['x-robots-tag']).toContain('noindex');
  await expect(page).toHaveURL(new RegExp(`${guidePath}$`));
  const tickets = page.locator('#top').getByRole('link', { name: 'Tickets', exact: true });
  await expect(tickets).toHaveCount(1);
  await expect(tickets).toBeVisible();
  await expect(tickets).toHaveAttribute('href', rtssConfig.ticketUrl);
  await page.locator('#team button').first().click();
  const profile = page.getByRole('dialog');
  await expect(profile.locator('a[href^="mailto:"]')).toBeVisible();
  await profile.getByRole('button', { name: 'Close' }).click();
  await expect(profile).toBeHidden();
});

test('partner link is omitted from the event page and sitemap', async ({ page, request }) => {
  await page.goto('/eventpage/rtss');
  await expect(page.locator(`a[href*="${guidePath}"]`)).toHaveCount(0);
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBeTruthy();
  expect(await sitemap.text()).not.toContain(guidePath);
});
