// Best Time HomeCare service worker: makes the site installable and shows push notifications.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

// Pass-through fetch handler (no offline caching: the CRM must always show live data)
self.addEventListener('fetch', () => {});

self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = { title: 'Best Time HomeCare', body: event.data?.text() }; }
  event.waitUntil(self.registration.showNotification(data.title || 'Best Time HomeCare', {
    body: data.body || '',
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-96.png',
    tag: data.id,               // same tag as the in-page alert, so the user never sees it twice
    renotify: true,
    data: { tab: data.tab || 'dashboard' },
  }));
});

// Tap on a notification: focus an open CRM window (and switch tab) or open a new one
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const tab = event.notification.data?.tab || 'dashboard';
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const crm = windows.find(w => new URL(w.url).pathname === '/');
    if (crm) {
      crm.postMessage({ type: 'open-tab', tab });
      return crm.focus();
    }
    return self.clients.openWindow(`/?tab=${encodeURIComponent(tab)}`);
  })());
});
