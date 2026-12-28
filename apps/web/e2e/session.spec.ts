import { expect, test } from '@playwright/test';
import { record, spyOnWords } from './helpers.ts';

test('a full session from start to history', async ({ page }) => {
  test.setTimeout(90_000);
  await page.clock.install();
  const words = spyOnWords(page);
  await page.goto('/');
  await page.getByText('V and W').click();
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await page.getByRole('button', { name: 'Play the first word' }).click();
  await expect.poll(() => words.heard.length).toBeGreaterThan(0);

  await words.answer(false);
  for (let i = 0; i < 19; i++) await words.answer(true);
  await expect(page.getByText('19 of 20 right today')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Mixed voices' })).toBeVisible();

  await page.clock.fastForward('04:00');
  await page.getByRole('button', { name: 'Next step' }).click();

  await expect(page.getByRole('heading', { name: 'Say it' })).toBeVisible();
  const kept = await page.locator('.say').textContent();
  await record(page);
  await page.getByRole('button', { name: 'Play mine' }).click();
  await page.getByRole('button', { name: /Not yet/ }).click();
  await page.getByRole('button', { name: 'Next step' }).click();
  await expect(page.getByRole('heading', { name: 'Stress it' })).toBeVisible();
  await page.getByRole('button', { name: 'Another one' }).click();
  await page.getByRole('button', { name: 'Next step' }).click();
  await expect(page.getByRole('heading', { name: 'Use it' })).toBeVisible();
  await record(page, 'Start talking');
  await page.getByRole('button', { name: 'Save this recording' }).click();
  await expect(page.getByText('Saved on this device')).toBeVisible();
  await page.getByRole('button', { name: 'Next step' }).click();
  await expect(page.locator('.say')).toHaveText(kept!);
  await page.getByRole('button', { name: 'Finish' }).click();

  await expect(page.getByText('19 of 20')).toBeVisible();
  await page.getByRole('button', { name: 'Back to start' }).click();
  await page.getByRole('button', { name: 'Progress' }).click();
  await expect(page.getByText('V and W, 12 minutes')).toBeVisible();
  await expect(page.getByText('95%')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Recordings' })).toBeVisible();
});

test('a closed page can be picked up again', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await page.getByRole('button', { name: 'Play the first word' }).click();
  await page.getByRole('button', { name: 'Skip ahead' }).click();
  await expect(page.getByRole('heading', { name: 'Say it' })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Carry on' }).click();
  await expect(page.getByRole('heading', { name: 'Say it' })).toBeVisible();
});

test('without a microphone, listening works and speaking explains itself', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('no', 'NotAllowedError'));
  });
  const words = spyOnWords(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await page.getByRole('button', { name: 'Play the first word' }).click();
  await expect.poll(() => words.heard.length).toBeGreaterThan(0);
  await words.answer(true);
  await page.getByRole('button', { name: 'Skip ahead' }).click();
  await page.getByRole('button', { name: 'Record' }).click();
  await expect(page.getByRole('alert')).toContainText('microphone is off');
  await page.getByRole('button', { name: 'Next step' }).click();
  await expect(page.getByRole('heading', { name: 'Stress it' })).toBeVisible();
});

test('a sore voice gets warning signs and no speaking', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel(/hoarse or sore/).check();
  await expect(page.getByText(/coughing|cough up blood/)).toBeVisible();
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(1);
  await page.getByRole('button', { name: 'Play the first word' }).click();
  await page.getByRole('button', { name: 'Skip ahead' }).click();
  await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();
});

test('new voices are tested at level 3, without hints', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/');
  // Put the learner at level 3 with a backup, the same way a restored device would be.
  const trial = { contrastId: 'v-w', word: 'vest', foil: 'west', side: 'a', voice: 'af_heart', level: 3, phrase: 0 };
  const backup = { app: 'accentio', version: 1, sessions: [], probes: [], recordings: [], checks: [],
    answers: [{ trial, correct: true, at: '2027-01-01T08:00:00Z' }] };
  await page.getByRole('button', { name: 'Progress' }).click();
  await page.getByLabel('Restore a copy').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) });
  await expect(page.getByText('Restored.')).toBeVisible();
  await page.getByRole('button', { name: 'Accentio, home' }).click();
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await page.getByRole('button', { name: 'Play the first word' }).click();
  await expect(page.getByRole('heading', { name: 'Whole sentences' })).toBeVisible();
  const voices = new Set<string>();
  await page.getByRole('button', { name: 'Skip ahead' }).click();
  page.on('request', (r) => { const v = /clips\/([a-z_]+)\//.exec(r.url())?.[1]; if (v) voices.add(v); });
  await page.getByRole('button', { name: 'Start the test' }).click();
  for (let i = 1; i <= 24; i++) {
    await expect(page.getByText(`${i} of 24`)).toBeVisible();
    await expect(page.getByText(/It was/)).toHaveCount(0);
    await page.locator('.answers button').first().click();
  }
  await expect(page.getByRole('heading', { name: 'Say it' })).toBeVisible();
  expect([...voices].filter((v) => !['af_nova', 'am_puck', 'bm_george'].includes(v))).toEqual([]);
});
