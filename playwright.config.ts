import { defineConfig, devices } from '@playwright/test';

const apiPort = process.env['E2E_API_PORT'] ?? '3001';
const webPort = process.env['E2E_WEB_PORT'] ?? '4201';

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  fullyParallel: false,
  workers: 1,
  timeout: 300_000,
  expect: { timeout: 15_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  globalTeardown: './e2e/global-teardown.ts',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${webPort}`,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 20_000,
  },
  webServer: [
    {
      command: 'yarn start',
      cwd: '../gamijira_backend',
      env: { PORT: apiPort },
      url: `http://localhost:${apiPort}/api/v1/users`,
      reuseExistingServer: true,
      timeout: 180_000,
    },
    {
      command: `npx ng serve --port ${webPort} --proxy-config e2e/proxy.e2e.conf.cjs`,
      env: { E2E_API_PORT: apiPort },
      url: `http://localhost:${webPort}`,
      reuseExistingServer: true,
      timeout: 180_000,
    },
  ],
});
