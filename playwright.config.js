// Browser tests: npm run test:browser (see README). Serves the repo with Python's static
// server, as GitHub Pages would, and drives the real page in Chromium.
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: 'tests/browser',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  // The page downloads sql.js and Pyodide from CDNs; one retry in CI absorbs a slow download.
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:8123', trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: { command: 'python3 -m http.server 8123', url: 'http://localhost:8123', reuseExistingServer: !process.env.CI }
});
