import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: process.env.PLAYWRIGHT_TEST_DIR || './tests', fullyParallel: false, workers: 1,
  timeout: 30000, expect: { timeout: 7000 },
  reporter: [['list'], ['html', { open: 'never' }], ['./scripts/playwright-completion-reporter.mjs']],
  use: { baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4174', channel: 'chrome', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  ...(process.env.PLAYWRIGHT_EXTERNAL_SERVER === 'true' ? {} : {
    webServer: { command: 'node ../node_modules/vite/bin/vite.js --host 127.0.0.1 --port 4174 --strictPort', url: 'http://127.0.0.1:4174', reuseExistingServer: !process.env.CI, timeout: 60000, env: { VITE_DATA_ADAPTER: 'demo' } },
  }),
});
