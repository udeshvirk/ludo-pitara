import { MotionConfig } from 'framer-motion';
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import './fonts.css'
import './index.css'
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import { IS_ITCH } from './lib/target';

if (!IS_ITCH && 'serviceWorker' in navigator) {
  registerSW({ immediate: true });
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <HashRouter>
          <App />
        </HashRouter>
      </ErrorBoundary>
    </MotionConfig>
  </StrictMode>,
)
