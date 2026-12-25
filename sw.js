const CACHE_NAME = 'studyflip-v20';
const ASSETS = [
  './',
  './index.html',
  './manifest.json?v=20',
  './favicon.png?v=20',
  './badge.png?v=20',
  './notif-icon.png?v=20',
  './icon-192.png?v=20',
  './icon-512.png?v=20'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

self.addEventListener('notificationclick', (event) => {
  const action = event.action;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientsList) => {
      if (action === 'toggle') {
        clientsList.forEach((client) => client.postMessage({ type: 'STUDYFLIP_TOGGLE_TIMER' }));
        return;
      }
      if (action === 'cancel') {
        event.notification.close();
        clientsList.forEach((client) => client.postMessage({ type: 'STUDYFLIP_CANCEL_TIMER' }));
        return;
      }
      event.notification.close();
      for (const client of clientsList) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow('./index.html');
    })
  );
});
