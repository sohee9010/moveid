/**
 * 로그인 후 돌아갈 경로를 검증한다.
 * state 는 브라우저를 거쳐 돌아오므로, 같은 앱 안의 경로("/...")만 허용해 열린 리다이렉트를 막는다.
 */
export function safeReturnTo(value: unknown, fallback = '/'): string {
  if (typeof value !== 'string') return fallback;
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return fallback;
  return value;
}

/** signinRedirect 때 함께 보내고, 로그인 콜백에서 돌려받는 값 */
export interface AuthState {
  returnTo?: string;
}

export function createAuthState(returnTo: unknown): AuthState {
  return { returnTo: safeReturnTo(returnTo) };
}

export function readReturnTo(state: unknown, fallback = '/'): string {
  const returnTo = state && typeof state === 'object' ? (state as AuthState).returnTo : undefined;
  return safeReturnTo(returnTo, fallback);
}
