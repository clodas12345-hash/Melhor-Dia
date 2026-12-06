const CACHE_NAME = 'gkd-melhor-dia-v2';
const STATIC_ASSETS = [
  '/manifest.json',
  '/pwa-192x192.png',
  '/pwa-512x512.png'
];

const isLocalCapacitor =
  self.location.hostname === 'localhost' ||
  self.location.hostname === '127.0.0.1';

// Install Event — activate immediately to replace stale v1 service workers
self.addEventListener('install', (event) => {
  if (isLocalCapacitor) {
    self.skipWaiting();
    return;
  }

  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

// Activate Event — clear ALL outdated caches (fixes white screen after APK update)
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames.map((name) => {
          if (isLocalCapacitor || name !== CACHE_NAME) {
            return caches.delete(name);
          }
          return Promise.resolve(false);
        })
      );

      await self.clients.claim();

      // Inside Capacitor APK, all assets are already bundled locally — unregister SW
      // and reload any stuck client that had been served stale v1 HTML.
      if (isLocalCapacitor) {
        try {
          await self.registration.unregister();
        } catch {
          // ignore
        }
        const clients = await self.clients.matchAll({ type: 'window' });
        for (const client of clients) {
          if ('navigate' in client) {
            client.navigate(client.url).catch(() => {});
          }
        }
      }
    })()
  );
});

// Fetch Event — Network-First for HTML/navigation; never serve HTML for JS/CSS assets
self.addEventListener('fetch', (event) => {
  if (isLocalCapacitor) return;
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isNavigation =
    event.request.mode === 'navigate' ||
    event.request.destination === 'document' ||
    url.pathname === '/' ||
    url.pathname.endsWith('.html');

  if (isNavigation) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.ok) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy)).catch(() => {});
          }
          return networkResponse;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Only cache-fallback static icons/manifest; let hashed JS/CSS go straight to network
  if (STATIC_ASSETS.includes(url.pathname)) {
    event.respondWith(
      caches.match(event.request).then((cached) => cached || fetch(event.request))
    );
  }
});
