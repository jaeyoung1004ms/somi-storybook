// 시계탑 서비스 워커: 한 번 열면 와이파이 없이도 되게 저장. 화면과 목록은 인터넷 먼저, 그림은 저장본 먼저.
// 같은 이름의 그림을 바꾸면 VERSION을 올릴 것. 지울 때는 clock- 로 시작하는 것만 지움.
const VERSION='clock-v1',FILES=["./index.html", "../play/kit.css", "../play/kit.js", "../closet/icons.js", "../closet/fonts/jua.woff2", "./clock.js", "../closet/img/v_moon.webp", "../play/img/village_winter_d.webp", "../play/img/village_winter_n.webp"];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('clock-')&&n!==VERSION).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;const first=q.mode==='navigate'||/\.(js|json)$/.test(u.pathname);
  e.respondWith((async()=>{const c=await caches.open(VERSION),key=q.mode==='navigate'?'./index.html':q;if(!first){const h=await c.match(key);if(h)return h}
    try{const r=await fetch(q,first?{cache:'no-store'}:undefined);if(r.ok&&r.status===200)c.put(key,r.clone());return r}catch(x){const h=await c.match(key,{ignoreSearch:true});if(h)return h;throw x}})())});
