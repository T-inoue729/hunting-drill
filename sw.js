// ネット優先（更新がすぐ届く）。取得できないときだけキャッシュを使う。
const C='hunting-drill-v6';
const FILES=['./','index.html','style.css','data.js','app.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','icon-32.png','icon-maskable-192.png','icon-maskable-512.png','img/mallard.jpg','img/mandarin.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match('./'))))});
