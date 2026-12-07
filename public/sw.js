const CACHE_NAME = 'foysal-wedding-media-v5';
const STATIC_ASSETS = ['/assets/wedding-poster.jpg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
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
  const url = new URL(event.request.url);
  // Never intercept MP4 or Range requests so iOS Safari streams video natively
  if (
    event.request.headers.has('range') ||
    url.pathname.endsWith('.mp4') ||
    !url.pathname.startsWith('/assets/')
  ) {
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(url.pathname);
      if (cached) return cached;
      const networkResp = await fetch(url.pathname);
      if (networkResp.ok) {
        await cache.put(url.pathname, networkResp.clone());
      }
      return networkResp;
    })
  );
});
