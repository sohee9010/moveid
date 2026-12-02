import { useEffect, useRef, type ReactNode } from 'react';
import { useAuth } from 'react-oidc-context';
import { Navigate, useLocation, useNavigate } from 'react-router';

import { createAuthState, readReturnTo } from './returnTo.ts';
import { useMoveIdAuth } from './useMoveIdAuth.ts';

/**
 * 로그인해야 볼 수 있는 화면을 감싼다.
 * - 로그인 안 됨 → 지금 경로를 기억하고 Keycloak 로그인으로 이동 (SSO 세션이 있으면 화면 없이 바로 돌아온다)
 * - 다른 앱에서 로그아웃되어 끊김 → 자동 재로그인하지 않고 시작 화면으로 보내 안내한다
 */
export function RequireAuth({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  const auth = useAuth();
  const { endReason } = useMoveIdAuth();
  const location = useLocation();
  const started = useRef(false);

  const shouldLogin =
    !auth.isLoading && !auth.isAuthenticated && !auth.activeNavigator && !auth.error && !endReason;

  useEffect(() => {
    if (shouldLogin && !started.current) {
      started.current = true;
      void auth.signinRedirect({
        state: createAuthState(location.pathname + location.search),
        ui_locales: document.documentElement.lang || 'ko',
      });
    }
  }, [shouldLogin, auth, location.pathname, location.search]);

  if (endReason) return <Navigate to="/" replace />;
  if (auth.error) {
    return (
      <p role="alert">
        로그인 중 문제가 발생했어요. <a href="/">처음으로</a>
      </p>
    );
  }
  if (!auth.isAuthenticated) return fallback ?? <p role="status">로그인 확인 중…</p>;
  return children;
}

/** 역할이 없으면 403 화면을 보여 준다. RequireAuth 안에서 쓴다. */
export function RequireRole({
  role,
  children,
  forbidden,
}: {
  role: string;
  children: ReactNode;
  forbidden: ReactNode;
}) {
  const { roles } = useMoveIdAuth();
  return roles.includes(role) ? children : forbidden;
}

/**
 * /callback 화면. 토큰 교환은 Provider 가 처리하고, 여기서는 원래 가려던 경로로 보낸다.
 * 사용자가 동의 화면에서 취소하면 error=access_denied 로 돌아온다.
 */
export function AuthCallback() {
  const auth = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (auth.isAuthenticated) {
      void navigate(readReturnTo(auth.user?.state), { replace: true });
    }
  }, [auth.isAuthenticated, auth.user, navigate]);

  if (auth.error) {
    const denied = auth.error.message.includes('access_denied');
    return (
      <div role="alert">
        <p>{denied ? '권한 동의를 취소해 로그인하지 않았어요.' : '로그인에 실패했어요.'}</p>
        <a href="/">처음으로</a>
      </div>
    );
  }
  if (!auth.isLoading && !auth.isAuthenticated) return <Navigate to="/" replace />;
  return <p role="status">로그인 처리 중…</p>;
}
