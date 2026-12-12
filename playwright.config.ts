import { defineConfig, devices } from '@playwright/test';

// Browser tests: the real widget on the demo host pages (`npm run test:e2e`).
// Visual baselines are per platform (e.g. *-darwin.png); refresh them with `npm run test:e2e:update`.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  timeout: 60_000,
  expect: { timeout: 20_000, toHaveScreenshot: { maxDiffPixels: 50, animations: 'disabled', caret: 'hide' } },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://localhost:5199', trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } }],
  webServer: { command: 'npx vite --port 5199 --strictPort', url: 'http://localhost:5199', reuseExistingServer: true },
});
