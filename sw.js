// Код обновляется из сети. Иллюстрации берутся из кэша текущей сборки.
const C='lifequest-v51';
const HERO_ART=['first-echo','elf-village','elf-woman-starter','elf-man-starter','observatory-dawn','aasimar','aasimar-woman','lantern-canal','tiefling','tiefling-woman'];
const FILES=['./','index.html','manifest.webmanifest','icon.svg?v=37','icon-192.png?v=37','icon-512.png?v=37','apple-touch-icon.png?v=37','game-intro.css','themes.css?v=51','hero-art.js','hero-art.css',...HERO_ART.map(name=>'assets/'+name+'.webp')];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(file=>new Request(new URL(file,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&/^lifequest-v\d+$/.test(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const cache=await caches.open(C);
    if(u.pathname.includes('/assets/')&&u.pathname.endsWith('.webp')){
      const artwork=await cache.match(e.request);
      if(artwork)return artwork;
    }
    try{
      const response=e.request.mode==='navigate'?await fetch(e.request,{cache:'no-store'}):await fetch(e.request);
      if(response.ok)e.waitUntil(cache.put(e.request,response.clone()));
      return response;
    }catch{
      const saved=await cache.match(e.request);
      if(saved)return saved;
      return e.request.mode==='navigate'?(await cache.match('index.html'))||Response.error():Response.error();
    }
  })());
});
