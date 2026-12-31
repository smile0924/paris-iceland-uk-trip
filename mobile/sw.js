// 沒網路也能看這份行程。網頁：有網路就抓最新的，等 3.5 秒沒回應就先用存好的。照片、字型：存過就用存的。
// 換掉同名的照片時，trip-img-1 的數字要加 1，index.html 裡那兩個也要一起改。
const PG='trip-page-1',IMG='trip-img-1',FNT='trip-font-1',HOME=new URL('./',self.registration.scope).href;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(PG).then(c=>c.add(new Request(HOME,{cache:'no-cache'}))))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('trip-')&&![PG,IMG,FNT].includes(k))await caches.delete(k);
  await self.clients.claim()})()));
const keep=async(name,req,ask)=>{const c=await caches.open(name),h=await c.match(req.url);if(h)return h;const r=await fetch(ask||req);if(r.ok)await c.put(req.url,r.clone());return r};
const page=async e=>{const c=await caches.open(PG),old=await c.match(HOME),
    net=fetch(e.request).then(async r=>{if(r.ok&&!r.redirected){await c.put(HOME,r.clone());return r}return old||r});
  e.waitUntil(net.catch(()=>{}));
  return old?Promise.race([net.catch(()=>old),new Promise(s=>setTimeout(()=>s(old),3500))]):net};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  if(q.mode==='navigate'){if(u.origin+u.pathname===HOME||u.origin+u.pathname===HOME+'index.html')e.respondWith(page(e));return}
  if(u.origin===location.origin&&u.pathname.endsWith('.webp'))e.respondWith(keep(IMG,q));
  else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(keep(FNT,q,new Request(q.url,{mode:'cors',credentials:'omit'})))});
