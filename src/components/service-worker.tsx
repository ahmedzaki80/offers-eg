'use client';

import { useEffect } from 'react';

/**
 * Registers the app-shell service worker. It keeps the shell on the device so
 * the app opens without a connection; pages themselves still come from the
 * network first, so a new deploy is what the visitor sees next launch.
 */
export default function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;

    const register = () => {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((registration) => {
          // Ask the browser to look for a newer worker on every launch.
          registration.update().catch(() => {});
          registration.addEventListener('updatefound', () => {
            const next = registration.installing;
            if (!next) return;
            next.addEventListener('statechange', () => {
              if (next.state === 'installed' && navigator.serviceWorker.controller) {
                next.postMessage('skip-waiting');
              }
            });
          });
        })
        .catch(() => {
          /* the site works as a plain website without it */
        });
    };

    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }, []);

  return null;
}
