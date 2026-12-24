import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  // Serves the built site: run npm run build first. PREVIEW_URL tests a site that already runs elsewhere.
  webServer: process.env.PREVIEW_URL ? undefined : { command: 'npx vite preview --host 127.0.0.1 --port 5187 --strictPort', url: 'http://127.0.0.1:5187', reuseExistingServer: !process.env.CI },
  use: { baseURL: process.env.PREVIEW_URL || 'http://127.0.0.1:5187', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1080 } } },
    { name: 'iphone-webkit', use: { ...devices['iPhone 13'], defaultBrowserType: 'webkit' } },
  ],
  reporter: [['list'], ['html', { open: 'never', outputFolder: '../evidence/browser-report' }]],
});
