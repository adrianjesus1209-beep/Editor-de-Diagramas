const CACHE_NAME = 'diagram-editor-v1';
const ASSETS = [
  './',
  './index.html',
  './logo.webp',
  './manifest.json',
  './css/main.css',
  './css/editor.css',
  './css/components.css',
  './js/app.js',
  './js/store.js',
  './js/engine/canvas.js',
  './js/engine/exporter.js',
  './js/engine/history.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      return cachedResponse || fetch(event.request).catch(() => caches.match('./index.html'));
    })
  );
});
