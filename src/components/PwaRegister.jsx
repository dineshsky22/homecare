'use client';

import { useEffect } from 'react';

// Registers the service worker so the site can be installed and receive push notifications
export default function PwaRegister() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(err => console.warn('Service worker not registered:', err));
    }
  }, []);
  return null;
}
