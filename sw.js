// Saves the app shell for offline use. Network first, so new pushes show up right away.
// API calls (TMDB, RapidAPI) are never cached here.
const CACHE = 'watch-shell-v3';
// './' and not 'index.html': Cloudflare redirects index.html to './', and a redirected copy cannot be used as an offline page.
const SHELL = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'fonts/bricolage-latin.woff2', 'fonts/bricolage-latin-ext.woff2', 'fonts/bricolage-vietnamese.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // leave APIs, fonts and posters alone
  e.respondWith(
    fetch(e.request, {cache: 'no-cache'}) // always ask the server if the file changed (GitHub Pages says 10 minutes otherwise)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./')))
  );
});
