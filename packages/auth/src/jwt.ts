/**
 * JWT 의 payload 를 읽는다 (서명 검증 없음).
 * 화면에서 역할에 따라 메뉴를 보여 줄지 정하는 용도로만 쓴다.
 * 실제 권한 검사는 Keycloak 이 API 요청마다 토큰을 검증해서 한다.
 */
export function decodeJwtPayload(token: string | undefined): Record<string, unknown> {
  const part = token?.split('.')[1];
  if (!part) return {};
  try {
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const json = new TextDecoder().decode(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)));
    const payload: unknown = JSON.parse(json);
    return payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function getRealmRoles(accessToken: string | undefined): string[] {
  const payload = decodeJwtPayload(accessToken);
  const realmAccess = payload.realm_access as { roles?: unknown } | undefined;
  return Array.isArray(realmAccess?.roles)
    ? realmAccess.roles.filter((r): r is string => typeof r === 'string')
    : [];
}
