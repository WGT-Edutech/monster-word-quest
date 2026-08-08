/* Monster Word Quest service worker — cache-first, offline ready */
var CACHE = 'mwl-v1';
var CORE = [
  './',
  './index.html',
  './vocab.json',
  './manifest.webmanifest',
  './assets/img/tilemap_packed.png',
  './assets/img/tilemap-characters_packed.png',
  './assets/img/tilemap-backgrounds_packed.png',
  './assets/img/icon-192.png',
  './assets/img/icon-512.png',
  './assets/img/icon-180.png'
];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(CORE); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var url = new URL(e.request.url);
  if(e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request).then(function(hit){
      if(hit) return hit;
      return fetch(e.request).then(function(res){
        if(res && res.status === 200 && (res.type === 'basic' || res.type === 'default')){
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
        }
        return res;
      }).catch(function(){ return caches.match('./'); });
    })
  );
});
