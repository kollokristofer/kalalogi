// KalaLogi v2.6 — only public app files, never personal journal data.
const CACHE = 'kalalogi-shell-v2.6.1-' + self.registration.scope;
const PREFIX = 'kalalogi-shell-';
const base = new URL(self.registration.scope);
const url = p => new URL(p, base).href;
const SHELL = ['index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'].map(url);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL.map(u => new Request(u,{cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== CACHE && key.startsWith(PREFIX) && key.endsWith('-'+self.registration.scope)) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => {if(event.data?.type === 'SKIP_WAITING') self.skipWaiting();});
self.addEventListener('fetch', event => {
  const req = event.request, u = new URL(req.url);
  if(req.method !== 'GET' || u.origin !== base.origin) return;
  if(req.mode === 'navigate' && (u.pathname === base.pathname || u.pathname === new URL('index.html',base).pathname)) {
    event.respondWith((async () => (await (await caches.open(CACHE)).match(url('index.html'))) || fetch(req))());
  } else if (SHELL.includes(u.href)) {
    event.respondWith((async () => (await (await caches.open(CACHE)).match(req)) || fetch(req))());
  }
});
