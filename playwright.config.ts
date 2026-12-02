import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  use: { channel: process.env.CI ? undefined : 'chrome', trace: 'retain-on-failure' },
  projects: [
    { name: 'development-desktop', use: { ...devices['Desktop Chrome'], baseURL: 'http://127.0.0.1:4201' } },
    { name: 'pages-desktop', use: { ...devices['Desktop Chrome'], baseURL: 'http://127.0.0.1:4173/AngularVoc/' } },
    { name: 'pages-mobile', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium', baseURL: 'http://127.0.0.1:4173/AngularVoc/' } }
  ],
  webServer: [
    { command: 'npm start -- --host 127.0.0.1 --port 4201', url: 'http://127.0.0.1:4201', reuseExistingServer: !process.env.CI, timeout: 120000 },
    { command: 'npm run preview:pages', url: 'http://127.0.0.1:4173/AngularVoc/', reuseExistingServer: !process.env.CI, timeout: 30000 }
  ]
});
