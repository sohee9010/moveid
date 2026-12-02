import { UserManager } from 'oidc-client-ts';
import { createContext, useContext } from 'react';

import { SILENT_CALLBACK_PATH, createOidcSettings, type AppId } from './config.ts';

/**
 * 세션이 "왜" 끊겼는지. 화면에서 안내 문구를 다르게 보여 주기 위해 기억한다.
 * - signedOut: 다른 앱(또는 다른 탭)에서 로그아웃해 Keycloak 세션이 끝남
 * - expired:   토큰 자동 갱신에 실패함 (세션 유휴 시간 초과 등)
 */
export type SessionEndReason = 'signedOut' | 'expired' | null;

export interface SessionContextValue {
  app: AppId;
  endReason: SessionEndReason;
  clearEndReason: () => void;
}

export const SessionContext = createContext<SessionContextValue | null>(null);

export function useSessionContext(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('MoveIdAuthProvider 안에서만 사용할 수 있습니다.');
  return ctx;
}

/**
 * 숨은 iframe 안에서 열린 /silent-callback 이면 결과를 부모 창에 넘기고 앱은 그리지 않는다.
 * main.tsx 에서 앱을 렌더링하기 전에 호출한다.
 */
export function handleSilentCallback(app: AppId): boolean {
  if (window.location.pathname !== SILENT_CALLBACK_PATH) return false;
  void new UserManager(createOidcSettings(app)).signinSilentCallback();
  return true;
}
