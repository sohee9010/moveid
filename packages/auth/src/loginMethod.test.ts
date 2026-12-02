import { afterEach, describe, expect, it, vi } from 'vitest';

import { getLoginMethod, readLoginMethod, saveLoginMethod } from './loginMethod.ts';

describe('getLoginMethod — Keycloak acr 클레임으로 SSO 여부 판단', () => {
  it('acr "0" 은 SSO 세션 쿠키로 통과한 것', () => {
    expect(getLoginMethod('0')).toBe('sso');
  });

  it.each(['1', '2'])('acr "%s" 는 이번에 직접 인증한 것', (acr) => {
    expect(getLoginMethod(acr)).toBe('direct');
  });

  it.each([undefined, null, '', 0, 1])('acr 가 없거나 형식이 다르면(%s) 알 수 없음', (acr) => {
    expect(getLoginMethod(acr)).toBe('unknown');
  });
});

describe('saveLoginMethod / readLoginMethod', () => {
  const store = new Map<string, string>();
  vi.stubGlobal('sessionStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  });
  afterEach(() => store.clear());

  it('저장한 값을 읽는다', () => {
    saveLoginMethod('sso');
    expect(readLoginMethod()).toBe('sso');
  });

  it('저장된 값이 없으면 알 수 없음', () => {
    expect(readLoginMethod()).toBe('unknown');
  });

  it('저장소를 쓸 수 없어도 오류를 내지 않는다', () => {
    vi.stubGlobal('sessionStorage', {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    });
    expect(() => saveLoginMethod('direct')).not.toThrow();
    expect(readLoginMethod()).toBe('unknown');
  });
});
