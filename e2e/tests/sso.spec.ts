import { expect, test, type Page } from '@playwright/test';

import { URLS, acceptConsentIfShown, submitKeycloakLogin, trackLoginForm } from './helpers.ts';

// 시드 계정 중 SSO 테스트 전용으로 쓰는 회원
const EMAIL = 'user05@moveid.local';

const welcome = (page: Page) => page.getByRole('heading', { name: /님 환영합니다/ });

test.describe('SSO (Ride ↔ Charge)', () => {
  test('Ride 에서 로그인하면 Charge 는 로그인 화면 없이 들어간다', async ({ page }) => {
    // 1. Ride: 로그인 화면에서 직접 로그인
    await page.goto(URLS.ride);
    await page.getByRole('button', { name: 'MoveID로 로그인' }).click();
    await page.waitForURL(`${URLS.keycloak}/**`);
    await submitKeycloakLogin(page, EMAIL);
    await acceptConsentIfShown(page, welcome(page));

    await expect(page).toHaveURL(`${URLS.ride}/home`);
    await expect(page.getByRole('heading', { name: /님 환영합니다/ })).toBeVisible();
    await expect(page.getByTestId('login-method')).toHaveText(/직접 로그인/);

    // 2. Charge: 로그인 폼이 한 번도 나오지 않아야 한다 (첫 방문이면 권한 동의만 나옴)
    const charge = trackLoginForm(page);
    await page.getByRole('link', { name: 'MoveID Charge 바로가기' }).click();
    await acceptConsentIfShown(page, welcome(page));

    await expect(page).toHaveURL(`${URLS.charge}/home`);
    await expect(page.getByRole('heading', { name: /님 환영합니다/ })).toBeVisible();
    await expect(page.getByTestId('login-method')).toHaveText(/SSO/);
    expect(charge.loginForm, 'Charge 진입 중 로그인 폼이 보이면 안 된다').toBe(false);
  });

  test('한 서비스에서 로그아웃하면 다른 서비스도 로그아웃된다', async ({ context }) => {
    // 같은 브라우저에서 Ride 와 Charge 를 각각 탭으로 연다
    const ride = await context.newPage();
    await ride.goto(`${URLS.ride}/home`);
    await ride.waitForURL(`${URLS.keycloak}/**`);
    await submitKeycloakLogin(ride, EMAIL);
    await acceptConsentIfShown(ride, welcome(ride));
    await expect(ride.getByRole('heading', { name: /님 환영합니다/ })).toBeVisible();

    const charge = await context.newPage();
    await charge.goto(`${URLS.charge}/home`);
    await acceptConsentIfShown(charge, welcome(charge));
    await expect(charge.getByRole('heading', { name: /님 환영합니다/ })).toBeVisible();

    // Charge 에서 로그아웃 → Keycloak 세션 종료 → Charge 시작 화면
    await charge.getByRole('button', { name: '로그아웃' }).click();
    await expect(charge).toHaveURL(`${URLS.charge}/`);
    await expect(charge.getByRole('button', { name: 'MoveID로 로그인' })).toBeVisible();

    // Ride 탭은 세션 감시로 로그아웃을 감지해 시작 화면과 안내 문구를 보여 준다
    await ride.bringToFront();
    await expect(ride.getByText('다른 MoveID 서비스에서 로그아웃해')).toBeVisible();
    await expect(ride).toHaveURL(`${URLS.ride}/`);
  });

  test('로그인하지 않고 보호된 화면에 들어가면 로그인 화면으로 보내고, 로그인 후 원래 화면으로 돌아온다', async ({
    page,
  }) => {
    await page.goto(`${URLS.charge}/welcome`);
    await page.waitForURL(`${URLS.keycloak}/**`);
    await submitKeycloakLogin(page, EMAIL);
    await acceptConsentIfShown(page, page.getByText('3 / 3 단계'));
    await expect(page).toHaveURL(`${URLS.charge}/welcome`);
    await expect(page.getByText('3 / 3 단계')).toBeVisible();
  });
});
