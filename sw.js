/* Web School service worker: makes the course work offline.
   - The page itself: network first, so updates arrive; the saved copy when offline.
   - Everything else (icons, images, data, the TypeScript compiler): saved copy first,
     refreshed in the background.
   Change VERSION when files change, so old copies are cleared. */
const VERSION = 'web-school-v66';
const CORE = [
  './',
  './index.html',
  './guided/level-1.js',
  './guided/level-2.js',
  './guided/level-3.js',
  './guided/level-4.js',
  './guided/level-5.js',
  './guided/level-6.js',
  './guided/level-7.js',
  './databases/engine.js',
  './databases/engine.css',
  './databases/worker.js',
  './databases/er.js',
  './databases/ra.js',
  './databases/fd.js',
  './databases/grant.js',
  './databases/inside.js',
  './databases/trans.js',
  './databases/big.js',
  './databases/mongo.js',
  './databases/mongo-worker.js',
  './vendor/mingo.min.js',
  './databases/level-1.js',
  './databases/level-2.js',
  './databases/level-3.js',
  './databases/level-4.js',
  './databases/level-5.js',
  './databases/level-6.js',
  './databases/level-7.js',
  './databases/project-11-code.js',
  './databases/project-11.js',
  './git/run.js',
  './git/panel.js',
  './git/panel.css',
  './git/level-1.js',
  './git/level-2.js',
  './git/level-3.js',
  './git/level-4.js',
  './git/level-5.js',
  './study/goals.js',
  './study/sources.js',
  './study/tests.js',
  './search/search.js',
  './search/search.css',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './data/timetable.json',
  './data/islands.json',
  './data/usernames.json',
  './data/kaiki.sql',
  './downloads/web-school-node-exercises.zip',
  './images/avatar.svg', './images/bread.svg', './images/fish.svg', './images/logo.svg',
  './images/sea.svg', './images/terrace.svg', './images/wine.svg',
  './images/sea-480.jpg', './images/sea-960.jpg', './images/sea-1600.jpg',
  './images/bay-wide.jpg', './images/bay-square.jpg',
  './images/home-kaiki.jpg', './images/home-tcp.jpg', './images/home-ask.jpg', './images/home-db.jpg',
  './media/harbour.jpg', './media/harbour.vtt', './media/weather.html',
];
/* Big files, saved too, so TypeScript chapters, the 3D models and SQL work offline */
const EXTRA = ['./vendor/typescript.min.js', './vendor/ts-libs.json', './vendor/three.min.js', './vendor/sql-wasm.js', './vendor/sql-wasm.wasm'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(CORE);
    await cache.addAll(EXTRA).catch(() => { /* saved later, when first used */ });
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('web-school-') && k !== VERSION).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  /* Only our own files; video and audio stream in ranges, so leave them to the network */
  if (req.method !== 'GET' || url.origin !== location.origin || req.headers.has('range')) return;

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res.ok) (await caches.open(VERSION)).put('./index.html', res.clone());
        return res;
      } catch (e) {
        return (await caches.match('./index.html')) || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const saved = await cache.match(req, { ignoreSearch: true });
    const fresh = fetch(req).then((res) => {
      if (res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    }).catch(() => null);
    if (saved) {
      event.waitUntil(fresh);
      return saved;
    }
    return (await fresh) || Response.error();
  })());
});
