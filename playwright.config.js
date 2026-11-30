import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  outputDir: 'test-results',
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure'
  },
  webServer: {
    command: 'python -m http.server 4173 --bind 127.0.0.1',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000
  },
  projects: [
    { name: 'Desktop Chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } } },
    { name: 'Microsoft Edge', use: { ...devices['Desktop Chrome'], channel: 'msedge', viewport: { width: 1280, height: 720 } } },
    { name: 'Desktop Firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 720 } } },
    { name: 'Desktop WebKit', use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 720 } } },
    { name: 'Mobile Chromium', use: { ...devices['Pixel 5'] } },
    { name: 'Mobile WebKit', use: { ...devices['iPhone 13'] } }
  ]
});
