import { WebStorageStateStore, type UserManagerSettings } from 'oidc-client-ts';

const env = import.meta.env as Record<string, string | undefined>;

export const KEYCLOAK_URL = env.VITE_KEYCLOAK_URL ?? 'http://localhost:8080';
export const REALM = 'moveid';
export const AUTHORITY = `${KEYCLOAK_URL}/realms/${REALM}`;

/** MoveID 앱 목록. 포트는 Keycloak 클라이언트의 redirect URI 와 맞물려 있다. */
export const APP_URLS = {
  account: env.VITE_ACCOUNT_URL ?? 'http://localhost:5173',
  admin: env.VITE_ADMIN_URL ?? 'http://localhost:5174',
  ride: env.VITE_RIDE_URL ?? 'http://localhost:5175',
  charge: env.VITE_CHARGE_URL ?? 'http://localhost:5176',
} as const;

export type AppId = keyof typeof APP_URLS;

export const CLIENT_IDS: Record<AppId, string> = {
  account: 'moveid-account',
  admin: 'moveid-admin',
  ride: 'moveid-ride',
  charge: 'moveid-charge',
};

export const CALLBACK_PATH = '/callback';
export const SILENT_CALLBACK_PATH = '/silent-callback';

export function createOidcSettings(app: AppId): UserManagerSettings {
  const appUrl = APP_URLS[app];
  return {
    authority: AUTHORITY,
    client_id: CLIENT_IDS[app],
    redirect_uri: `${appUrl}${CALLBACK_PATH}`,
    // 세션 감시(monitorSession)가 "아직 로그인 상태인지"를 숨은 iframe 으로 확인할 때 쓰는 주소
    silent_redirect_uri: `${appUrl}${SILENT_CALLBACK_PATH}`,
    post_logout_redirect_uri: `${appUrl}/`,
    response_type: 'code', // Authorization Code + PKCE (PKCE 는 oidc-client-ts 가 자동으로 붙인다)
    scope: 'openid profile email',
    // 기본값은 acr·auth_time 등 프로토콜 클레임을 프로필에서 지운다. SSO 여부 표시(acr)와 로그인 시각(auth_time)에 필요해 남긴다.
    filterProtocolClaims: ['nbf', 'jti', 'nonce', 'at_hash'],

    // Access Token 이 만료되기 전에 refresh token 으로 자동 갱신
    automaticSilentRenew: true,
    // Keycloak 세션이 바뀌면(다른 앱에서 로그아웃 등) userSignedOut 이벤트를 받는다
    monitorSession: true,

    // 토큰은 sessionStorage 에만 둔다: 탭을 닫으면 사라지고, 새 탭은 Keycloak 세션(SSO)으로 바로 다시 로그인된다
    userStore: new WebStorageStateStore({ store: window.sessionStorage }),
  };
}
