import { APP_URLS, useMoveIdAuth } from '@moveid/auth';
import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { Link, Navigate } from 'react-router';

import styles from './demo.module.css';
import type { DemoConfig } from './types.ts';

function Card({ config, children }: { config: DemoConfig; children: ReactNode }) {
  return (
    <main className={styles.page} style={{ '--accent': config.accent } as CSSProperties}>
      <div className={styles.card}>
        <p className={styles.brand}>
          <span className={styles.emoji} aria-hidden="true">
            {config.emoji}
          </span>
          {config.name}
        </p>
        {children}
      </div>
    </main>
  );
}

function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}

/** / — 시작 화면 */
export function StartPage({ config }: { config: DemoConfig }) {
  const auth = useMoveIdAuth();
  usePageTitle(config.name);

  if (auth.isAuthenticated) return <Navigate to="/home" replace />;

  return (
    <Card config={config}>
      <h1 className={styles.title}>{config.tagline}</h1>
      {auth.endReason === 'signedOut' && (
        <p className={styles.notice} role="status">
          다른 MoveID 서비스에서 로그아웃해 이 서비스에서도 로그아웃되었어요.
        </p>
      )}
      {auth.endReason === 'expired' && (
        <p className={styles.notice} role="status">
          로그인 시간이 만료되었어요. 다시 로그인해 주세요.
        </p>
      )}
      <p className={styles.text}>MoveID 계정 하나로 Ride와 Charge를 모두 이용할 수 있어요.</p>
      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={() => void auth.login()}>
          MoveID로 로그인
        </button>
        <button type="button" className={styles.secondary} onClick={() => void auth.signup()}>
          MoveID 가입하기
        </button>
      </div>
    </Card>
  );
}

const timeFormat = new Intl.DateTimeFormat('ko-KR', { timeStyle: 'medium' });

/** /home — 로그인 후 화면. SSO 로 들어왔는지 보여 준다. */
export function HomePage({ config }: { config: DemoConfig }) {
  const auth = useMoveIdAuth();
  usePageTitle(`홈 - ${config.name}`);

  const profile = auth.user?.profile;
  // auth_time: MoveID(Keycloak)에 실제로 로그인한 시각 / iat: 이 서비스용 토큰이 발급된 시각
  const authTime = typeof profile?.auth_time === 'number' ? profile.auth_time : undefined;
  const issuedAt = profile?.iat;
  const methodText = {
    sso: 'SSO — 이미 로그인된 MoveID 세션으로 통과',
    direct: '이 서비스에서 직접 로그인',
    unknown: '확인할 수 없음',
  }[auth.loginMethod];

  return (
    <Card config={config}>
      <h1 className={styles.title}>{auth.name}님 환영합니다</h1>
      <p className={styles.text}>{auth.email}</p>

      <dl className={styles.sso} aria-label="로그인 정보">
        <dt>로그인 방식</dt>
        <dd data-testid="login-method">{methodText}</dd>
        {authTime !== undefined && (
          <>
            <dt>MoveID 로그인</dt>
            <dd>{timeFormat.format(authTime * 1000)}</dd>
          </>
        )}
        {issuedAt !== undefined && (
          <>
            <dt>{config.name} 접속</dt>
            <dd>{timeFormat.format(issuedAt * 1000)}</dd>
          </>
        )}
      </dl>

      <div className={styles.actions}>
        <a className={styles.primary} href={`${APP_URLS[config.other.app]}/home`}>
          {config.other.name} 바로가기
        </a>
        <a className={styles.secondary} href={APP_URLS.account}>
          MoveID 내 계정
        </a>
        <button type="button" className={styles.secondary} onClick={() => void auth.logout()}>
          로그아웃
        </button>
      </div>
    </Card>
  );
}

/** /welcome — 가입 완료 (가입 3단계 중 3단계) */
export function WelcomePage({ config }: { config: DemoConfig }) {
  const auth = useMoveIdAuth();
  usePageTitle(`가입 완료 - ${config.name}`);

  return (
    <Card config={config}>
      <p className={styles.steps}>3 / 3 단계 · 가입 완료</p>
      <h1 className={styles.title}>{auth.name}님, 가입을 환영해요</h1>
      <p className={styles.text}>이제 MoveID 계정 하나로 Ride와 Charge를 모두 이용할 수 있어요.</p>
      <div className={styles.actions}>
        <Link className={styles.primary} to="/home" replace>
          {config.name} 시작하기
        </Link>
      </div>
    </Card>
  );
}

export function NotFoundPage({ config }: { config: DemoConfig }) {
  usePageTitle(`페이지를 찾을 수 없어요 - ${config.name}`);
  return (
    <Card config={config}>
      <h1 className={styles.title}>페이지를 찾을 수 없어요</h1>
      <div className={styles.actions}>
        <Link className={styles.secondary} to="/">
          처음으로
        </Link>
      </div>
    </Card>
  );
}
