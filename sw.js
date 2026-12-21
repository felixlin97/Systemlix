const CACHE = 'drenaje-202612211139';
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './icono-192.png', './icono-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 4000);
    try {
      const r = await fetch(req, {signal: ctl.signal, cache: 'no-cache'}); clearTimeout(t);
      if (r.ok) cache.put(req.mode === 'navigate' ? './index.html' : req, r.clone());
      return r;
    } catch (err) {
      clearTimeout(t);
      return (await cache.match(req.mode === 'navigate' ? './index.html' : req, {ignoreSearch: true})) || (await cache.match('./index.html')) || Response.error();
    }
  })());
});
