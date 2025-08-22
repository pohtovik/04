import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import { LangCode, Translations } from '@/types';

// The server will inject this object via a script tag
declare global {
  interface Window {
    __INITIAL_DATA__?: {
      initialLangCode: LangCode;
      initialTranslations: Translations;
    };
  }
}

const container = document.getElementById('root');
if (container) {
  const app = (
    <React.StrictMode>
      <App 
        initialLangCode={window.__INITIAL_DATA__?.initialLangCode} 
        initialTranslations={window.__INITIAL_DATA__?.initialTranslations}
      />
    </React.StrictMode>
  );

  // If the container has children, it means the HTML was pre-rendered.
  // In that case, we hydrate it to make it interactive.
  if (container.hasChildNodes()) {
    hydrateRoot(container, app);
  } else {
    // Otherwise, this is a client-only render (e.g., in development).
    createRoot(container).render(app);
  }
}