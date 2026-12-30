import { mkdtempSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { Files } from '../../helper/src/files.ts';
import { site } from '../../helper/src/site.ts';

test('the helper: a link opens an exercise, results are shared, and the plan shows', async ({ page }) => {
  const files = new Files(mkdtempSync(join(tmpdir(), 'accentio-')));
  files.savePlan('Three sessions this week.');
  const server = site(files);
  await new Promise<void>((done) => { server.listen(0, '127.0.0.1', done); });
  const home = `http://localhost:${(server.address() as AddressInfo).port}/`;
  try {
    await page.goto(`${home}#do=phrase%3Av-w%3A0a`);
    await expect(page.getByRole('heading', { name: 'From your coach' })).toBeVisible();
    await page.getByRole('button', { name: 'Hear a model' }).click();
    await page.getByLabel('What do you want to get better at?').fill('Clear class talks');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect.poll(() => files.results()?.data.profile.goal).toBe('Clear class talks');

    await page.goto(`${home}#do=session%3Al-r`);
    await page.getByRole('button', { name: /^Start: Daily session on/ }).click();
    await expect(page.getByText('Three sessions this week.')).toBeVisible();
    await expect(page.getByRole('radio').nth(1)).toBeChecked();
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
