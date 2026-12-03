import { defineConfig, devices } from '@playwright/test';

/**
 * Prueba end to end contra la base definida en gamijira_backend/.env.
 * Los datos de prueba (usuarios e2e_*@test.local) se borran en global-teardown.
 *
 * Los puertos por defecto (3001/4201) evitan chocar con otros servicios locales
 * en 3000/4200. Se pueden cambiar con E2E_API_PORT y E2E_WEB_PORT.
 */
const apiPort = process.env['E2E_API_PORT'] ?? '3001';
const webPort = process.env['E2E_WEB_PORT'] ?? '4201';

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  fullyParallel: false,
  workers: 1,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  globalSetup: './e2e/global-setup.ts',
  globalTeardown: './e2e/global-teardown.ts',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${webPort}`,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 20_000,
    viewport: { width: 1440, height: 900 },
  },
  webServer: [
    {
      command: 'yarn start',
      cwd: '../gamijira_backend',
      env: { PORT: apiPort, AUTH_RATE_LIMIT_IP: '5000', AUTH_RATE_LIMIT_ACCOUNT: '500' },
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
