const CACHE_NAME = 'foysal-app-shell-v6';
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/assets/wedding-poster.jpg',
  '/favicon.svg',
  '/apple-touch-icon.png',
  '/manifest.webmanifest',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // CRITICAL: Never intercept MP4 streams, Range requests, or dynamic APIs
  // so iOS WebKit streams video natively via HTTP Cache-Control: immutable
  if (
    request.headers.has('range') ||
    url.pathname.endsWith('.mp4') ||
    url.pathname.startsWith('/api/') ||
    url.pathname === '/dua' ||
    url.hostname !== self.location.hostname &&
      !url.hostname.includes('fonts.googleapis.com') &&
      !url.hostname.includes('fonts.gstatic.com')
  ) {
    return;
  }

  // Stale-While-Revalidate for HTML, CSS, JS, Fonts, and Poster/Icons
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request);
      const networkPromise = fetch(request)
        .then((response) => {
          if (response && response.ok && response.type !== 'opaque') {
            cache.put(request, response.clone());
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkPromise;
    })
  );
});
