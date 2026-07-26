/* Szókártya PWA service worker.
   A keretet és az ikonokat gyorsítótárazza offline indításhoz.
   A TARTALOM (nyelvek, történet) IndexedDB-ben van, nem itt. */
const CACHE='szokartya-keret-v1';
const ASSETS=[
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png'
];
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS).catch(()=>{})));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(
    ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  // A Google-hangot és a betűket sose cache-eljük — mindig a hálóról.
  if(url.hostname.includes('translate.google') || url.hostname.includes('gstatic') ||
     url.hostname.includes('googleapis')){ return; }
  // Keret: cache-first, hálóra visszaesve.
  e.respondWith(
    caches.match(e.request).then(hit=> hit || fetch(e.request).then(res=>{
      // saját (azonos eredetű) fájlokat menet közben is elteszünk
      if(res.ok && url.origin===location.origin){
        const cp=res.clone(); caches.open(CACHE).then(c=>c.put(e.request,cp));
      }
      return res;
    }).catch(()=> caches.match('./index.html')))
  );
});
