// Offline cache: app shell plus map tiles/style/fonts and geocode/route
// lookups, so a tablet that loaded at base keeps the full map all day.
const CACHE='darren-v1';
const SHELL=['./','index.html','planner.css','planner.js','scheduler.js','holidays.js','vendor/jspdf.umd.min.js','vendor/jspdf.plugin.autotable.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 const cacheable=url.origin===self.location.origin
  ||url.hostname.endsWith('openfreemap.org')
  ||url.hostname==='nominatim.openstreetmap.org'
  ||url.hostname==='router.project-osrm.org';
 if(!cacheable)return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const cached=await cache.match(e.request,{ignoreSearch:url.origin===self.location.origin});
  const network=fetch(e.request).then(res=>{if(res.ok||res.type==='opaque')cache.put(e.request,res.clone());return res;}).catch(()=>null);
  // App shell: fresh when online, cached offline. Tiles/lookups: cache first.
  if(url.origin===self.location.origin){const fresh=await network;return fresh||cached;}
  return cached||await network||Response.error();
 })());
});
