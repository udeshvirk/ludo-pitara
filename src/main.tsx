import { MotionConfig } from 'framer-motion';
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createHashRouter, RouterProvider } from 'react-router-dom'
import './fonts.css'
import './index.css'
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import { IS_ITCH } from './lib/target';

if (!IS_ITCH && 'serviceWorker' in navigator) {
  registerSW({ immediate: true });
}
// A data router (rather than <HashRouter>) so game pages can hold the phone's
// Back button with useBlocker. App keeps its own <Routes> under the catch-all.
const router = createHashRouter([{ path: '*', element: <App /> }]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <RouterProvider router={router} />
      </ErrorBoundary>
    </MotionConfig>
  </StrictMode>,
)
