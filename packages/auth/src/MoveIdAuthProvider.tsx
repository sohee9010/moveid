import { UserManager, type User } from 'oidc-client-ts';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AuthProvider } from 'react-oidc-context';

import { createOidcSettings, type AppId } from './config.ts';
import { getLoginMethod, saveLoginMethod } from './loginMethod.ts';
import { SessionContext, type SessionEndReason } from './session.ts';

/**
 * 로그인 콜백 직후 한 번 실행된다.
 * - 이번 로그인이 SSO 였는지 계산해 기억한다 (state 는 이 시점에만 받을 수 있다)
 * - 주소창에 남은 ?code=&state= 를 지운다 (새로고침 시 재사용 방지)
 */
function onSigninCallback(user: User | undefined) {
  if (user) saveLoginMethod(getLoginMethod(user.profile.acr));
  window.history.replaceState(window.history.state, document.title, window.location.pathname);
}

function SessionEvents({
  app,
  userManager,
  children,
}: {
  app: AppId;
  userManager: UserManager;
  children: ReactNode;
}) {
  const [endReason, setEndReason] = useState<SessionEndReason>(null);

  useEffect(() => {
    // 다른 앱에서 로그아웃 → Keycloak 세션 종료 감지.
    // react-oidc-context 는 화면 상태만 바꾸고 저장된 토큰은 남기므로 직접 지운다.
    // (removeUser → userUnloaded 이벤트 → react-oidc-context 상태도 로그아웃으로 바뀜)
    const offSignedOut = userManager.events.addUserSignedOut(() => {
      setEndReason('signedOut');
      void userManager.removeUser();
    });
    // refresh token 갱신 실패 → 세션 만료
    const offRenewError = userManager.events.addSilentRenewError(() => {
      setEndReason((prev) => prev ?? 'expired');
      void userManager.removeUser();
    });
    return () => {
      offSignedOut();
      offRenewError();
    };
  }, [userManager]);

  const clearEndReason = useCallback(() => setEndReason(null), []);
  const value = useMemo(
    () => ({ app, endReason, clearEndReason }),
    [app, endReason, clearEndReason],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function MoveIdAuthProvider({ app, children }: { app: AppId; children: ReactNode }) {
  const [userManager] = useState(() => new UserManager(createOidcSettings(app)));

  return (
    <AuthProvider userManager={userManager} onSigninCallback={onSigninCallback}>
      <SessionEvents app={app} userManager={userManager}>
        {children}
      </SessionEvents>
    </AuthProvider>
  );
}
