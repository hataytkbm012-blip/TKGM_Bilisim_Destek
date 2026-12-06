/* Güncel kayıtların / GitHub yetkilendirme isteklerinin cache'e yazılması bilinçli olarak yasaktır. */
const CACHE='tkgm-bt-shell-v10';
const ASSETS=['./','./index.html','./css/style.css','./js/app.js','./js/config.js','./js/data.js','./js/il-ilce.js','./js/catalog.js','./js/history.js','./js/directorates.js','./js/github.js','./js/session.js','./js/tutanak.js','./manifest.webmanifest','./assets/icon-192.png','./assets/icon-512.png','./assets/amblemi.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==self.location.origin || url.pathname.includes('/data/') || url.searchParams.has('t'))return;
  if(e.request.mode==='navigate') {e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));return;}
  e.respondWith(fetch(e.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{});}return response;}).catch(()=>caches.match(e.request)));
});
