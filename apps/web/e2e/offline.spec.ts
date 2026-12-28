import { expect, test } from '@playwright/test';

test('after one download, a listening block works with no connection', async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.goto('/');
  await page.getByRole('button', { name: 'Progress' }).click();
  await page.getByRole('button', { name: 'Download all clips' }).click();
  await expect(page.getByRole('button', { name: 'Ready offline' })).toBeVisible({ timeout: 90_000 });
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', { name: 'Start', exact: true }).click({ timeout: 10_000 });
  await page.getByRole('button', { name: 'Play the first word' }).click();
  for (let i = 1; i <= 5; i++) {
    const buttons = page.locator('.answers button');
    await buttons.first().click();
    const wrong = page.getByText(/It was/);
    await expect(wrong.or(page.getByText('✓ Yes'))).toBeVisible();
    if (await wrong.isVisible()) await buttons.last().click();
    await expect(page.getByText(new RegExp(`of ${i} right`))).toBeVisible();
    await expect(page.getByText('✓ Yes')).toHaveCount(0);
  }
  await expect(page.getByText('did not load')).toHaveCount(0);
});
