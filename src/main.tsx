import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { SettingsProvider } from './hooks/useSettings';
import './index.css';

const Resume = lazy(() => import('./sections/Resume'));
const showResume = new URLSearchParams(window.location.search).has('resume');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SettingsProvider>{showResume ? <Suspense fallback={null}><Resume /></Suspense> : <App />}</SettingsProvider>
  </StrictMode>,
);
