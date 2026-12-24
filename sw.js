// Opens from the saved copy at once, and fetches any newer version for next time.
const C = 'n10k-v1';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'barlow-400.woff2', 'barlow-500.woff2', 'barlow-600.woff2', 'barlow-700.woff2', 'barlow-condensed-600.woff2', 'barlow-condensed-700.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('n10k-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const fresh = fetch(e.request).then(async r => { if (r.ok) await (await caches.open(C)).put(key, r.clone()); return r; });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(C).then(c => c.match(key)).then(hit => hit || fresh));
});
