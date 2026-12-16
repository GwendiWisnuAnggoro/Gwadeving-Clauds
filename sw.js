const CACHE_NAME = 'gwadeving-cloud-v13';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './Script.js',
  './manifest.json',
  './logo.png'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(keyList.map((key) => {
        if (key !== CACHE_NAME) {
          return caches.delete(key);
        }
      }));
    })
  );
  clients.claim();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  // Hanya GET milik situs ini yang ditangani. Request ke Worker, GAS, Telegram, dll (lintas
  // origin) dibiarkan langsung ke jaringan supaya error aslinya terlihat dan tidak ada
  // "Failed to convert value to 'Response'".
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    // Network First; kalau gagal ambil dari Cache; kalau tidak ada juga, error jaringan yang valid
    fetch(req).catch(async () => (await caches.match(req, { ignoreSearch: true })) || Response.error())
  );
});
