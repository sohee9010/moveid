export type LoginMethod = 'sso' | 'direct' | 'unknown';

/**
 * 이번 로그인이 SSO(이미 있던 MoveID 세션으로 통과)였는지 판단한다.
 *
 * Keycloak 은 ID 토큰의 acr(Authentication Context Class Reference) 클레임에 인증 수준을 담는다.
 * - "1": 이번 요청에서 아이디·비밀번호로 인증함 → 직접 로그인
 * - "0": 이미 있던 SSO 세션 쿠키로 통과함      → SSO
 *
 * (처음에는 auth_time 과 시각을 비교했지만, 아주 빨리 이동하면 1초 안에 일어나 구분이 안 됐다.
 *  서버가 알려 주는 값을 쓰는 쪽이 정확하다.)
 */
export function getLoginMethod(acr: unknown): LoginMethod {
  if (acr === '0') return 'sso';
  if (typeof acr === 'string' && acr !== '') return 'direct';
  return 'unknown';
}

// 토큰이 자동 갱신되면 acr 도 갱신 기준으로 바뀌므로, 로그인 콜백 시점의 결과를 탭 단위로 기억한다.
const STORAGE_KEY = 'moveid.loginMethod';

export function saveLoginMethod(method: LoginMethod) {
  try {
    sessionStorage.setItem(STORAGE_KEY, method);
  } catch {
    // 저장소를 쓸 수 없는 환경(사생활 보호 모드 등)에서는 표시만 생략한다
  }
}

export function readLoginMethod(): LoginMethod {
  try {
    const value = sessionStorage.getItem(STORAGE_KEY);
    return value === 'sso' || value === 'direct' ? value : 'unknown';
  } catch {
    return 'unknown';
  }
}
