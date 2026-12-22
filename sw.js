// CV Studio service worker: ilovani internetsiz ishlatish uchun
const CACHE='cvstudio-v3.4.1';
const FONTS='cvstudio-fonts-1'; // shriftlar nomi tarkibidan olinadi, versiyalar orasida saqlanadi
const FILES=['./','index.html','manifest.webmanifest','gc.js','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
const UI_FONTS=['fonts/d60fe850d1.woff2','fonts/69ec309900.woff2','fonts/d8b4e62dbb.woff2'];
self.addEventListener('install',e=>{e.waitUntil(Promise.all([
  caches.open(CACHE).then(c=>c.addAll(FILES)),
  caches.open(FONTS).then(c=>c.addAll(UI_FONTS)).catch(()=>{})
]).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==FONTS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const cached=()=>caches.open(CACHE).then(c=>c.match('index.html'));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  if(r.mode==='navigate'){
    // Avval tarmoq; server xato bersa yoki 4 soniyada javob bermasa, saqlangan nusxa ochiladi
    e.respondWith((async()=>{
      const net=fetch(r).then(async res=>{
        const isApp=/\/(index\.html)?$/.test(u.pathname);
        if(res.ok&&isApp){const c=await caches.open(CACHE);await c.put('index.html',res.clone())}
        if(!res.ok){const m=await cached();if(m)return m}
        return res});
      const m=await cached();
      if(!m)return net;
      const t=new Promise(ok=>setTimeout(()=>ok(m),4000));
      return Promise.race([net.catch(()=>m),t])})());
    return}
  if(u.pathname.includes('/fonts/')){ // shrift: keshdan, bo'lmasa tarmoqdan olib keshga qo'shadi
    e.respondWith(caches.open(FONTS).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r)));
});
