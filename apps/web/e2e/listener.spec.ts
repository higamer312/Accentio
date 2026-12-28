import { expect, test } from '@playwright/test';
import sentences from '../../../packages/content/data/sentences.json' with { type: 'json' };
import { record } from './helpers.ts';

test('listener check: record, hand over, score, and use new sentences next time', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Listener check' }).click();
  await page.getByRole('button', { name: 'Start recording' }).click();
  const first = sentences.filter((s) => s.set === 1);
  for (const s of first) {
    await expect(page.getByText(s.text)).toBeVisible();
    await record(page);
    await page.getByRole('button', { name: 'Keep it' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Send, then type what they heard' })).toBeVisible();
  // The clips wait for the listener's answer, even if the page is closed.
  await page.reload();
  await page.getByRole('button', { name: 'Listener check' }).click();
  const names = page.locator('a[download]');
  await expect(names).toHaveCount(6);
  await expect(names.first()).toHaveText(/^clip-1\.(m4a|webm)$/);
  for (const s of first) await expect(page.getByText(s.text)).toHaveCount(0);

  await page.getByLabel('What they heard in clip 1').fill('The purple ladder sold a quiet river');
  await page.getByLabel('What they heard in clip 2').fill('seven wets carried the long light');
  await page.getByText('7', { exact: true }).click();
  await page.getByRole('button', { name: 'See the result' }).click();
  const total = first.reduce((n, s) => n + s.text.split(' ').length, 0);
  await expect(page.getByText(`${Math.round((100 * 11) / total)}%`)).toBeVisible();
  await expect(page.getByText('7 of 9')).toBeVisible();

  await page.getByRole('button', { name: 'Progress' }).click();
  await expect(page.getByRole('row')).toHaveCount(2);
  await page.getByRole('button', { name: 'Listener check' }).click();
  await page.getByRole('button', { name: 'Start recording' }).click();
  await expect(page.getByText(sentences.find((s) => s.set === 2)!.text)).toBeVisible();
});
