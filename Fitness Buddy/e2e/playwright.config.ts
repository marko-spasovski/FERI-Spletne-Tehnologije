import { defineConfig, devices } from '@playwright/test';

// Zagon:   E2E_BASE_URL=http://localhost:5173 npx playwright test
// Priporočeno za TC-05 (Service Worker): npm run build && npm run preview (v Client/),
//          nato E2E_BASE_URL=http://localhost:4173 npx playwright test
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  timeout: 90_000,
  expect: { timeout: 10_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'results.xml' }],
  ],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:5173',
    serviceWorkers: 'allow',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
