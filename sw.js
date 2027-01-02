// Brain Insight : fonctionne hors connexion. Aucune donnée personnelle ne passe par ici.
const V='bi-v5';
const CORE=['./','./index.html','./pdf.js?v=2','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./fonts/figtree.woff2','./fonts/bricolage.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put('./index.html',cp))}return res}).catch(()=>caches.match('./index.html')));return}
 e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok&&r.url.startsWith(self.location.origin)){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})))
});
