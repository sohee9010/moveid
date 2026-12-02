import { defineConfig, devices } from '@playwright/test';

// 전제: Keycloak 이 떠 있고(pnpm kc:up) 시드가 들어가 있다(pnpm seed).
// 앱 개발 서버는 아래 webServer 설정이 띄운다 (이미 떠 있으면 재사용).

const isCI = !!process.env.CI;

const app = (name: string, port: number) => ({
  command: `pnpm --filter @moveid/${name} dev`,
  url: `http://localhost:${port}`,
  reuseExistingServer: !isCI,
  cwd: '..',
  timeout: 60_000,
});

export default defineConfig({
  testDir: './tests',
  // 모든 테스트가 같은 Keycloak 을 쓰므로 순서대로 실행한다
  workers: 1,
  fullyParallel: false,
  retries: isCI ? 1 : 0,
  forbidOnly: isCI,
  reporter: isCI ? [['list'], ['html', { open: 'never' }]] : 'list',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: {
    locale: 'ko-KR',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    ...devices['Desktop Chrome'],
  },
  webServer: [app('ride', 5175), app('charge', 5176)],
});
