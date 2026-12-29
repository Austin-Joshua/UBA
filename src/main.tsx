import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import ErrorBoundary from './components/ui/ErrorBoundary.tsx';
import { initGlobalErrorHandlers, logRuntimeArchitectureMode } from './lib/telemetry.ts';

initGlobalErrorHandlers();
logRuntimeArchitectureMode('local-browser-storage');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
