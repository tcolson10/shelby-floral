import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter as Router } from 'react-router-dom';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import { pageKey } from './data/site';
import './index.css';
import './luxe.css';

const container = document.getElementById('root');

const app = (
  <React.StrictMode>
    <ErrorBoundary>
      <Router>
        <App />
      </Router>
    </ErrorBoundary>
  </React.StrictMode>
);

// The build writes each page out as ready-made HTML (scripts/prerender.js) and
// marks which page it is. When that matches the address being opened, React
// takes over the existing HTML; otherwise it draws the page from scratch.
if (container.dataset.prerendered === pageKey(window.location.pathname)) {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
