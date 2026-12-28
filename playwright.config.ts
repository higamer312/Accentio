import { defineConfig, devices } from '@playwright/test';

// CI installs Playwright's own browser. Set CHROMIUM_PATH to use another one.
const executablePath = process.env.CHROMIUM_PATH;
export default defineConfig({
  testDir: 'apps/web/e2e',
  fullyParallel: true,
  use: {
    ...devices['Pixel 7'],
    baseURL: 'http://localhost:4173/',
    launchOptions: {
      args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'],
      ...(executablePath ? { executablePath } : {}),
    },
  },
  webServer: { command: 'npm run build && npm run preview -w @accentio/web -- --port 4173 --strictPort', url: 'http://localhost:4173/', reuseExistingServer: !process.env.CI },
});
