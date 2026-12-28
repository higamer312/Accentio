import { expect, type Page } from '@playwright/test';

/** Remembers the last word clip the page asked for, so a test can answer right or wrong on purpose. */
export function spyOnWords(page: Page) {
  const heard: string[] = [];
  page.on('request', (r) => {
    const word = /\/clips\/[a-z_]+\/[vl]-[wr]\/([a-z]+)\.mp3$/.exec(r.url())?.[1];
    if (word) heard.push(word);
  });
  return {
    async answer(correct: boolean): Promise<void> {
      const count = heard.length;
      const word = heard.at(-1)!;
      const buttons = page.locator('.answers button');
      const target = buttons.getByText(word, { exact: true }).or(buttons.filter({ hasText: new RegExp(`^${word}$`) })).first();
      if (correct) {
        await target.click();
      } else {
        await buttons.filter({ hasNotText: new RegExp(`^${word}$`) }).first().click();
        await expect(page.getByText(`It was “${word}”`)).toBeVisible();
        await target.click();
      }
      await expect.poll(() => heard.length).toBeGreaterThan(count);
    },
    heard,
  };
}
export async function record(page: Page, label: string | RegExp = 'Record') {
  await page.getByRole('button', { name: label }).click();
  await page.getByRole('button', { name: /^Stop/ }).waitFor();
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: /^Stop/ }).click();
}
