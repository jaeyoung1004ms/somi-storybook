// 작은 놀이(games/) 서비스 워커: 한 번 열면 와이파이 없이도 되게 저장. 지울 때는 games- 로 시작하는 것만 지움.
const VERSION='games-v1',FILES=["./","./index.html","./bunsik.html","./magic_puzzle.html","./fruit_peel.html","./fishing.html","./jump_rope.html","./starlight_escape.html","../closet/fonts/jua.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('games-')&&n!==VERSION).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;const first=q.mode==='navigate'||/\.(js|json)$/.test(u.pathname);
  e.respondWith((async()=>{const c=await caches.open(VERSION),key=q.mode==='navigate'?u.pathname:q;if(!first){const h=await c.match(key);if(h)return h}
    try{const r=await fetch(q,first?{cache:'no-store'}:undefined);if(r.ok&&r.status===200)c.put(key,r.clone());return r}catch(x){const h=await c.match(key,{ignoreSearch:true});if(h)return h;throw x}})())});
