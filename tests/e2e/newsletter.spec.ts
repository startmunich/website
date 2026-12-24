import { expect, test } from '@playwright/test';

test('an invite link prefills the form and drops the address from the URL', async ({ page }) => {
  await page.goto('/newsletter?signup=ada+start@example.com&utm_source=mail');

  await expect(page.getByLabel('Email address')).toHaveValue('ada+start@example.com');
  await expect(page).toHaveURL(/\/newsletter\?utm_source=mail$/);
});

test('without an invite the form starts empty', async ({ page }) => {
  await page.goto('/newsletter');

  await expect(page.getByLabel('Email address')).toHaveValue('');
  await expect(page.getByRole('button', { name: 'Subscribe' })).toBeEnabled();
});

test('the confirmation link lands on a thank-you, not the form', async ({ page }) => {
  await page.goto('/newsletter?confirmed=1');

  await expect(page.getByRole('heading', { level: 1 })).toContainText('on the list');
  await expect(page.getByLabel('Email address')).toHaveCount(0);
});
