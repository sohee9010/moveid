import { describe, expect, it } from 'vitest';

import { decodeJwtPayload, getRealmRoles } from './jwt.ts';

/** 테스트용 JWT (서명은 검사하지 않으므로 아무 값) */
function fakeJwt(payload: object): string {
  const encode = (obj: object) =>
    btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(obj))))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  return `${encode({ alg: 'RS256' })}.${encode(payload)}.signature`;
}

describe('decodeJwtPayload', () => {
  it('payload 를 읽는다 (한글 포함, base64url)', () => {
    const token = fakeJwt({ sub: 'u1', name: '박무브' });
    expect(decodeJwtPayload(token)).toEqual({ sub: 'u1', name: '박무브' });
  });

  it.each([undefined, '', 'not-a-jwt', 'a.!!!.c', 'a.bnVsbA.c'])(
    '잘못된 토큰(%s)이면 빈 객체',
    (token) => {
      expect(decodeJwtPayload(token)).toEqual({});
    },
  );
});

describe('getRealmRoles', () => {
  it('realm_access.roles 를 읽는다', () => {
    const token = fakeJwt({ realm_access: { roles: ['moveid-admin', 'offline_access'] } });
    expect(getRealmRoles(token)).toEqual(['moveid-admin', 'offline_access']);
  });

  it('역할이 없으면 빈 배열', () => {
    expect(getRealmRoles(fakeJwt({}))).toEqual([]);
    expect(getRealmRoles(undefined)).toEqual([]);
  });

  it('문자열이 아닌 값은 버린다', () => {
    const token = fakeJwt({ realm_access: { roles: ['user', 1, null] } });
    expect(getRealmRoles(token)).toEqual(['user']);
  });
});
