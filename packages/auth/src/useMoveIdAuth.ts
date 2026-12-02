import { useMemo } from 'react';
import { useAuth } from 'react-oidc-context';

import { getRealmRoles } from './jwt.ts';
import { readLoginMethod } from './loginMethod.ts';
import { useSessionContext } from './session.ts';
import { createAuthState } from './returnTo.ts';

export interface LoginOptions {
  /** 로그인 후 돌아올 앱 안의 경로 */
  returnTo?: string;
  /** 로그인 화면 언어 (Keycloak ui_locales) */
  locale?: string;
}

/** MoveID 앱들이 공통으로 쓰는 인증 훅 */
export function useMoveIdAuth() {
  const auth = useAuth();
  const { endReason, clearEndReason } = useSessionContext();

  return useMemo(() => {
    const profile = auth.user?.profile;
    const accessToken = auth.user?.access_token;

    const signin = (opts: LoginOptions & { prompt?: string; action?: string }) => {
      clearEndReason();
      return auth.signinRedirect({
        state: createAuthState(opts.returnTo),
        ui_locales: opts.locale ?? (document.documentElement.lang || 'ko'),
        ...(opts.prompt ? { prompt: opts.prompt } : {}),
        ...(opts.action ? { extraQueryParams: { kc_action: opts.action } } : {}),
      });
    };

    return {
      isLoading: auth.isLoading,
      isAuthenticated: auth.isAuthenticated,
      error: auth.error,
      /** 세션이 끊긴 이유 (안내 문구용) */
      endReason,
      user: auth.user,
      accessToken,
      name: profile?.given_name ?? profile?.name ?? profile?.email ?? '',
      email: profile?.email ?? '',
      roles: getRealmRoles(accessToken),
      /** 이번 로그인이 SSO 였는지 (데모 화면 표시용) */
      loginMethod: readLoginMethod(),

      /** 로그인 화면으로 이동 */
      login: (opts: LoginOptions = {}) => signin(opts),
      /** 회원가입 화면으로 바로 이동 (OIDC prompt=create) */
      signup: (opts: LoginOptions = {}) =>
        signin({ ...opts, prompt: 'create', returnTo: opts.returnTo ?? '/welcome' }),
      /** Keycloak 의 비밀번호 변경 화면으로 이동 (Application Initiated Action) */
      changePassword: (opts: LoginOptions = {}) => signin({ ...opts, action: 'UPDATE_PASSWORD' }),
      /** Keycloak 세션까지 종료 → 같은 세션을 쓰던 다른 앱도 로그아웃된다 */
      logout: () => auth.signoutRedirect(),
    };
  }, [auth, endReason, clearEndReason]);
}

export type MoveIdAuth = ReturnType<typeof useMoveIdAuth>;
