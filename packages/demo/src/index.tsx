import { AuthCallback, MoveIdAuthProvider, RequireAuth, handleSilentCallback } from '@moveid/auth';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';

import { HomePage, NotFoundPage, StartPage, WelcomePage } from './pages.tsx';
import type { DemoConfig } from './types.ts';

export type { DemoConfig } from './types.ts';

function createRouter(config: DemoConfig) {
  return createBrowserRouter([
    { path: '/', element: <StartPage config={config} /> },
    { path: '/callback', element: <AuthCallback /> },
    {
      path: '/home',
      element: (
        <RequireAuth>
          <HomePage config={config} />
        </RequireAuth>
      ),
    },
    {
      path: '/welcome',
      element: (
        <RequireAuth>
          <WelcomePage config={config} />
        </RequireAuth>
      ),
    },
    { path: '*', element: <NotFoundPage config={config} /> },
  ]);
}

/** Ride·Charge 공통 진입점. 두 앱은 config 만 다르다. */
export function renderDemoApp(config: DemoConfig) {
  if (handleSilentCallback(config.app)) return;

  const root = document.getElementById('root');
  if (!root) throw new Error('#root 요소를 찾을 수 없습니다.');

  createRoot(root).render(
    <StrictMode>
      <MoveIdAuthProvider app={config.app}>
        <RouterProvider router={createRouter(config)} />
      </MoveIdAuthProvider>
    </StrictMode>,
  );
}
