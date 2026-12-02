import { describe, expect, it } from 'vitest';

import { createAuthState, readReturnTo, safeReturnTo } from './returnTo.ts';

// 로그인 후 돌아갈 경로(returnTo)는 브라우저를 거쳐 돌아오는 값이라 조작될 수 있다.
// 같은 앱 안의 경로만 허용하는지 동등 분할로 검사한다.
describe('safeReturnTo — 열린 리다이렉트 방지', () => {
  it.each([
    ['/', '/'],
    ['/home', '/home'],
    ['/users/123?tab=sessions', '/users/123?tab=sessions'],
  ])('같은 앱 경로 %s 는 그대로 허용한다', (input, expected) => {
    expect(safeReturnTo(input)).toBe(expected);
  });

  it.each([
    ['다른 사이트 절대 주소', 'https://evil.example/steal'],
    ['프로토콜 상대 주소', '//evil.example'],
    ['역슬래시 우회', '/\\evil.example'],
    ['javascript: 주소', 'javascript:alert(1)'],
    ['상대 경로', 'home'],
    ['빈 문자열', ''],
  ])('%s 는 거부하고 기본값으로 바꾼다', (_label, input) => {
    expect(safeReturnTo(input)).toBe('/');
  });

  it.each([undefined, null, 123, {}, ['/home']])('문자열이 아니면(%s) 기본값', (input) => {
    expect(safeReturnTo(input, '/fallback')).toBe('/fallback');
  });
});

describe('createAuthState / readReturnTo', () => {
  it('보낸 경로를 그대로 돌려받는다', () => {
    expect(readReturnTo(createAuthState('/welcome'))).toBe('/welcome');
  });

  it('만들 때부터 위험한 경로는 / 로 바꿔 둔다', () => {
    expect(createAuthState('https://evil.example')).toEqual({ returnTo: '/' });
  });

  it.each([undefined, null, 'string', { other: 1 }])('state 가 %s 이면 기본값', (state) => {
    expect(readReturnTo(state, '/home')).toBe('/home');
  });
});
