/* Earthstrology Live Sky offline helper (Gemini, Dec 23): every file the app loads is saved on the phone.
   With signal the newest copy wins (the page waits up to 4 s for it); with weak or no signal the saved copy opens. */
const C='livesky-v1';   /* v2 (Dec 23): pages always revalidate; the update check skips the cache */
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.add('./')).catch(()=>{}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith('http')||r.cache==='no-store')return;   /* the page's own update check goes straight to the network */
 const nav=r.mode==='navigate',key=nav?'./':r;
 e.respondWith(caches.open(C).then(async c=>{const old=await c.match(key,{ignoreSearch:nav});
  const net=(nav?fetch(r.url,{cache:'no-cache'}):fetch(r)).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(key,res.clone());return res});
  if(!old)return net;
  return Promise.race([net.catch(()=>old),new Promise(ok=>setTimeout(()=>ok(old),nav?4000:2500))])}))});
