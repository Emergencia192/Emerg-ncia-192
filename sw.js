const CACHE = 'samu-conecta-v15';
const ASSETS = ['./','./index.html','./style.css?v=15','./app.js?v=15','./config.js?v=15','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('samu-conecta-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request, {cache:'no-cache'}).then(r => {if(r.ok){const copy=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(e.request,copy)));}return r;}).catch(async()=> (await caches.match(e.request)) || (e.request.mode==='navigate' ? await caches.match('./index.html') : null) || new Response('Offline',{status:503})));
});