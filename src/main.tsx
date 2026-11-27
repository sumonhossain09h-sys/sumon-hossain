import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Ensure window.fetch is writable and configurable across all runtimes/extensions
try {
  const origFetch = window.fetch;
  let activeFetch = typeof origFetch === 'function' ? origFetch.bind(window) : origFetch;
  Object.defineProperty(window, 'fetch', {
    get: () => activeFetch,
    set: (fn) => { activeFetch = fn; },
    configurable: true,
    enumerable: true
  });
} catch (_) {}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
