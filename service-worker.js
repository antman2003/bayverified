// BayVerified PWA service worker (2026-12-10)
// HTML + CSS/JS/manifest: network-first, so verification status and page code are
// never stale while online. Images/icons: stale-while-revalidate.
// Offline: cached page, else redirect home. Bump CACHE only when the CORE list or
// the caching policy changes and old entries should be purged.
const CACHE = 'bayverified-v5'; // v5: homepage brand 2026-12-19, purge old css/html
const CORE = ['/', '/directory.html', '/assets/css/style.css?v=4120d555e2', '/assets/js/main.js?v=2c1abf8f4c', '/assets/search-index.json?v=3b6a9c3f69',
  '/assets/icons/icon-192.png?v=2', '/assets/icons/icon-512.png?v=2', '/manifest.json'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => caches.open(CACHE))
    .then(c => c.keys().then(reqs => Promise.all(reqs
      .filter(r => r.url.includes('/assets/search-index.json') && !CORE.some(u => r.url.endsWith(u)))
      .map(r => c.delete(r)))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // fonts / tally / beacon: network only
  if (url.pathname.startsWith('/cdn-cgi/')) return; // Cloudflare internals: never intercept
  const isNav = req.mode === 'navigate';
  if (isNav || /\.(css|js)$/.test(url.pathname) || url.pathname === '/manifest.json') {
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(req, copy))); }
      return res;
    }).catch(() => caches.match(req)
      .then(hit => hit || caches.match(req, {ignoreSearch: true}))
      .then(hit => hit || (isNav && url.pathname !== '/' ? Response.redirect('/', 302) : Response.error()))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(req, copy))); }
      return res;
    }).catch(() => hit || Response.error());
    return hit || net;
  }));
});
