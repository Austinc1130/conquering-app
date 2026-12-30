// Works offline: serve the newest copy when online, the saved copy when not.
const C='conquer-5',F=['./','index.html','style.css','core.js','app.js','manifest.json','icon-192.png','icon-512.png','verses.js','banners/carry.jpg','banners/run.jpg','banners/estate.jpg','banners/jet.jpg','banners/planner.jpg','banners/money.jpg','banners/sandiego.jpg','banners/yosemite.jpg','banners/car.jpg','banners/gym.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
