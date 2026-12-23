// site_yap.py üretir, elle düzenleme.
// Sayfa: önce internet (en çok 3 sn), olmazsa kayıtlı kopya. Sesler ve simgeler: kayıtlı kopya.
const ON_EK = 'piyano-';
const DEPO = ON_EK + 'ea9bcde4ff2f';
const DOSYALAR = ["./", "manifest.webmanifest", "simge-180.png", "simge-192.png", "simge-512.png", "sesler/21.mp3", "sesler/24.mp3", "sesler/27.mp3", "sesler/30.mp3", "sesler/33.mp3", "sesler/36.mp3", "sesler/39.mp3", "sesler/42.mp3", "sesler/45.mp3", "sesler/48.mp3", "sesler/51.mp3", "sesler/54.mp3", "sesler/57.mp3", "sesler/60.mp3", "sesler/63.mp3", "sesler/66.mp3", "sesler/69.mp3", "sesler/72.mp3", "sesler/75.mp3", "sesler/78.mp3", "sesler/81.mp3", "sesler/84.mp3", "sesler/87.mp3", "sesler/90.mp3", "sesler/93.mp3", "sesler/96.mp3", "sesler/99.mp3", "sesler/102.mp3", "sesler/105.mp3", "sesler/108.mp3"];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(DEPO).then(function (c) {
    return c.addAll(DOSYALAR.map(function (u) { return new Request(u, { cache: 'no-cache' }); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.startsWith(ON_EK) && k !== DEPO; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function sayfa(istek) {
  const kayitli = caches.match('./', { cacheName: DEPO });
  const ag = fetch(istek.url, { cache: 'no-cache' }).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r;
  });
  const sure = new Promise(function (_, red) { setTimeout(red, 3000, new Error('yavaş')); });
  return Promise.race([ag, sure]).catch(function () {
    return kayitli.then(function (k) { return k || ag; });
  });
}

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  if (e.request.mode === 'navigate') { e.respondWith(sayfa(e.request)); return; }
  e.respondWith(caches.match(e.request, { cacheName: DEPO }).then(function (k) {
    return k || fetch(e.request);
  }));
});
