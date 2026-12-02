import type { AppId } from '@moveid/auth';

export interface DemoConfig {
  app: Extract<AppId, 'ride' | 'charge'>;
  name: string;
  tagline: string;
  emoji: string;
  /** 서비스 대표색 (CSS 색상값) */
  accent: string;
  other: { app: Extract<AppId, 'ride' | 'charge'>; name: string };
}
