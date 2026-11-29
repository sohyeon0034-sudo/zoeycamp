/*
 * Offline support for the installed app (PWA).
 * - Page navigations: network first, falling back to the cached app shell when offline.
 * - Same-origin assets (hashed JS/CSS, icons, audio) and CDN scripts/fonts: cache first, filled as they load.
 * Bump VERSION to drop old caches after a deploy that changes cached file names in place.
 */
const VERSION = 'zoeycamp-v2';
const SHELL = ['./', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(VERSION).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (req.mode === 'navigate') {
    event.respondWith(
      // Bypass the browser's HTTP cache (GitHub Pages caches pages for 10 minutes) so a new deploy shows up on the next open.
      fetch(req, { cache: 'no-store' })
        .then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put('./', copy)); return res; })
        .catch(() => caches.match('./'))
    );
    return;
  }

  const cacheable = url.origin === self.location.origin
    || /(^|\.)(cdn\.tailwindcss\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(url.hostname);
  if (!cacheable) return;

  event.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }))
  );
});
