// Serves the app and its clips when there is no connection.
// The page itself fills the caches (see src/offline.ts).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  // Pages come from the network first, so an update is never hidden by an old copy.
  event.respondWith(request.mode === 'navigate'
    ? fetch(request).catch(async () => (await caches.match(request, { ignoreSearch: true, ignoreVary: true })) ?? Response.error())
    : caches.match(request, { ignoreVary: true }).then((hit) => hit ?? fetch(request)));
});
