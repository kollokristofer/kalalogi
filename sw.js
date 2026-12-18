// KalaLogi v3.5 — only public app files, never personal journal data.
const CACHE = 'kalalogi-shell-v3.5-smart-' + self.registration.scope;
const PREFIX = 'kalalogi-shell-';
const base = new URL(self.registration.scope);
const url = p => new URL(p, base).href;
const SHELL = ['index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','design27.css','design28.css','design286.css','welcome30.css','ux31.css','profile33.css','smart34.css','smart34.js','social35.css','social35.js','cloud-config.js','cloud30.js','welcome-fishing.webp','map286.js','scene-lake.svg','scene-night.svg','scene-underwater.svg','scene-depth.svg'].map(url);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL.map(u => new Request(u,{cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const next=await caches.open(CACHE);
    for (const key of await caches.keys()) if (key !== CACHE && key.startsWith(PREFIX) && key.endsWith('-'+self.registration.scope)) {
      const previous=await caches.open(key);
      for(const u of PHOTO_URLS){try{if(!(await next.match(u))){const old=await previous.match(u);if(old)await next.put(u,old);}}catch{}}
      await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
const LOCAL_PHOTOS = ['background-sunrise.jpg','background-mist.jpg'].map(url);
const REMOTE_PHOTOS = ["https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a1/Laanemaa_j%C3%A4rv_Orkj%C3%A4rve_looduskaitsealal.jpg/1280px-Laanemaa_j%C3%A4rv_Orkj%C3%A4rve_looduskaitsealal.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Uljaste_j%C3%A4rv_udus.jpg/1280px-Uljaste_j%C3%A4rv_udus.jpg"];
const PHOTO_URLS = [...LOCAL_PHOTOS,...REMOTE_PHOTOS];
async function photoResponse(req) {
  const cache=await caches.open(CACHE), found=await cache.match(req);
  if(found) return found;
  const result=await fetch(req);
  if(result.ok||result.type==='opaque') { try { await cache.put(req,result.clone()); } catch {} }
  return result;
}
self.addEventListener('message', event => {
  if(event.data?.type === 'SKIP_WAITING') self.skipWaiting();
  if(event.data?.type==='CACHE_LANDSCAPE' && PHOTO_URLS.includes(event.data.url)) {
    const u=event.data.url;
    event.waitUntil(photoResponse(new Request(u,{mode:REMOTE_PHOTOS.includes(u)?'no-cors':'same-origin',referrerPolicy:'no-referrer'})).catch(()=>{}));
  }
});
self.addEventListener('fetch', event => {
  const req = event.request, u = new URL(req.url);
  if(req.method !== 'GET') return;
  if(PHOTO_URLS.includes(u.href)){event.respondWith(photoResponse(req));return;}
  if(u.origin !== base.origin) return;
  if(u.href===url('cloud-config.js')){event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const r=await fetch(req,{cache:'no-store'});if(r.ok){await cache.put(req,r.clone());return r;}}catch{}return (await cache.match(req))||Response.error();})());return;}
  if(req.mode === 'navigate' && (u.pathname === base.pathname || u.pathname === new URL('index.html',base).pathname)) {
    event.respondWith((async () => (await (await caches.open(CACHE)).match(url('index.html'))) || fetch(req))());
  } else if (SHELL.includes(u.href)) {
    event.respondWith((async () => (await (await caches.open(CACHE)).match(req)) || fetch(req))());
  }
});
