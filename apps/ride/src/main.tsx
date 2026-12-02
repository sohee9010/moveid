import { renderDemoApp } from '@moveid/demo';

renderDemoApp({
  app: 'ride',
  name: 'MoveID Ride',
  tagline: '가까운 차를 바로 불러요',
  emoji: '🚕',
  accent: '#0f6cbd',
  other: { app: 'charge', name: 'MoveID Charge' },
});
