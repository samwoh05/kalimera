// Lets the planner open without internet. It always tries the network first, so your edits show up.
const CACHE = 'kalimera-6';
const FILES = [
  './',
  'index.html',
  'css/styles.css',
  'css/page.css',
  'sitemap.html',
  'manifest.webmanifest',
  'assets/figtree.woff2',
  'assets/icon-192.png',
  'js/planner.js',
  'js/look.js',
  'js/voice.js',
  'js/say.js',
  'js/tips.js',
  'js/workouts-medals.js',
  'js/views.js',
  'js/dialogs.js',
  'js/welcome.js',
  'js/app.js',
  'js/firebase-config.js',
  'js/sync.js',
];
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok) {
          const copy = r.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || Response.error())),
  );
});
