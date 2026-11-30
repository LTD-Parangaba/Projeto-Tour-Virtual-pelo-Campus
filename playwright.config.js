import { defineConfig, devices } from '@playwright/test';

const portaE2E = Number(process.env.E2E_PORT || 4173);
const baseUrl = `http://127.0.0.1:${portaE2E}`;

export default defineConfig({
  testDir: './e2e',
  testMatch: /.*\.e2e\.mjs/,
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['list']],
  use: {
    baseURL: baseUrl,
    trace: 'on-first-retry',
  },
  webServer: {
    command: `PORT=${portaE2E} bun server.js`,
    url: `${baseUrl}/data/campus_parangaba_p0.geojson`,
    reuseExistingServer: false,
    timeout: 20_000,
  },
  projects: [
    {
      name: 'desktop-firefox',
      use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 800 } },
    },
    {
      name: 'mobile-chromium',
      use: { ...devices['Pixel 7'] },
    },
  ],
});
