import type { Locator, Page } from '@playwright/test';

export const URLS = {
  keycloak: 'http://localhost:8080',
  account: 'http://localhost:5173',
  admin: 'http://localhost:5174',
  ride: 'http://localhost:5175',
  charge: 'http://localhost:5176',
} as const;

export const PASSWORD = 'User1234!';

/** Keycloak 로그인 폼에 입력하고 제출한다. */
export async function submitKeycloakLogin(page: Page, email: string, password = PASSWORD) {
  await page.locator('#username').fill(email);
  await page.locator('#password').fill(password);
  await page.locator('#kc-login').click();
}

/**
 * Keycloak 권한 동의 화면이 나오면 동의한다 (이미 동의했다면 화면이 나오지 않는다).
 * done: 로그인이 끝났을 때 앱에 보이는 요소. 앱 주소에 도착했다는 것만으로는 부족하다
 *       (앱이 잠깐 뜬 뒤 Keycloak 으로 다시 이동하기 때문).
 */
export async function acceptConsentIfShown(page: Page, done: Locator) {
  const accept = page.locator('[name="accept"]');
  await accept.or(done).first().waitFor({ state: 'visible', timeout: 20_000 });
  if (await accept.isVisible()) await accept.click();
  await done.waitFor({ state: 'visible', timeout: 20_000 });
}

/**
 * Keycloak 이 로그인 폼(아이디·비밀번호 입력)을 보여 준 적이 있는지 기록한다.
 * 로그인 폼이 필요하면 인가 엔드포인트가 200 으로 폼을 그리고,
 * SSO 세션이 있으면 302 로 바로 앱(또는 동의 화면)으로 돌려보낸다.
 * 응답 본문은 읽지 않는다 (리다이렉트로 사라진 응답의 본문을 기다리면 테스트가 멈출 수 있다).
 */
export function trackLoginForm(page: Page) {
  const seen = { loginForm: false };
  page.on('response', (res) => {
    const url = res.url();
    const realm = `${URLS.keycloak}/realms/moveid`;
    const isLoginPage =
      url.startsWith(`${realm}/protocol/openid-connect/auth`) ||
      url.startsWith(`${realm}/login-actions/authenticate`);
    if (isLoginPage && res.status() === 200 && res.request().isNavigationRequest()) {
      seen.loginForm = true;
    }
  });
  return seen;
}
