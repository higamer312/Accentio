import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { fakeSpeech } from '../../../packages/core/test/speech.ts';

/** A file the browser plays into its pretend microphone. */
function speechFile(): string {
  const { samples, rate } = fakeSpeech({ seconds: 36, perSecond: 4, pause: 0.6, rate: 48_000 });
  const wav = Buffer.alloc(44 + samples.length * 2);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + samples.length * 2, 4); wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34);
  wav.write('data', 36); wav.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => wav.writeInt16LE(Math.round(s * 32_767), 44 + i * 2));
  const path = join(tmpdir(), `accentio-speech-${process.pid}.wav`);
  writeFileSync(path, wav);
  return path;
}
const executablePath = process.env.CHROMIUM_PATH;
test.use({
  launchOptions: {
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-audio-capture=${speechFile()}`],
    ...(executablePath ? { executablePath } : {}),
  },
});

async function openTalk(page: import('@playwright/test').Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await page.getByRole('button', { name: 'Play the first word' }).click();
  await page.getByRole('button', { name: 'Skip ahead' }).click();
  await page.getByRole('button', { name: 'Next step' }).click();
  await page.getByRole('button', { name: 'Next step' }).click();
  await page.getByRole('button', { name: 'Start talking' }).click();
}

test('a talk is measured on the device, fillers are counted by ear, and Progress keeps both', async ({ page }) => {
  test.setTimeout(90_000);
  const sent: string[] = [];
  page.on('request', (r) => { if (r.method() !== 'GET') sent.push(r.url()); });
  await openTalk(page);
  await page.waitForTimeout(23_000); // Real sound has to be recorded in real time.
  await page.getByRole('button', { name: /^Stop/ }).click();

  const report = page.getByRole('region', { name: 'What this recording shows' });
  const pace = Number(/([\d.]+) syllables/.exec((await report.textContent({ timeout: 15_000 }))!)![1]);
  expect(pace).toBeGreaterThan(3); // 12 syllables every 3.6 s is 3.3 a second.
  expect(pace).toBeLessThan(3.7);
  await expect(report).toContainText('After three talks');

  await page.getByRole('button', { name: 'Listen and count' }).click();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: /^Um/ }).click();
  await expect(page.getByText('You heard 3 fillers.')).toBeVisible({ timeout: 40_000 });

  await page.getByRole('button', { name: 'Accentio, home' }).click();
  await page.getByRole('button', { name: 'Progress' }).click();
  const row = page.getByRole('row').nth(1);
  await expect(row).toContainText(pace.toFixed(1));
  await expect(row.getByRole('cell').last()).toHaveText(/^[78]\.\d$/); // 3 in about 23 seconds
  expect(sent).toEqual([]);
});
test('a short talk says how long to talk, with no numbers', async ({ page }) => {
  await openTalk(page);
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: /^Stop/ }).click();
  await expect(page.getByText('Talk for at least 20 seconds')).toBeVisible();
  await expect(page.getByText('syllables a second')).toHaveCount(0);
});
