import { renderDemoApp } from '@moveid/demo';

renderDemoApp({
  app: 'charge',
  name: 'MoveID Charge',
  tagline: '근처 충전소를 찾고 바로 충전해요',
  emoji: '⚡',
  accent: '#0e8a43',
  other: { app: 'ride', name: 'MoveID Ride' },
});
