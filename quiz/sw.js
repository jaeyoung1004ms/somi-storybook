// 초성 퀴즈 놀이방 서비스 워커: 한 번 열면 와이파이 없이도 풀 수 있게 저장해 둡니다.
// 화면은 늘 인터넷에서 먼저 받으므로 문제를 고칠 때는 그대로 두고, 아이콘을 바꿀 때만 버전을 올리세요.
// 동화책(somi-*)·옷장(closet-*)과 같은 주소를 쓰므로, 지울 때는 quiz- 로 시작하는 것만 지웁니다.
const VERSION = 'quiz-v4';
const FONTS = 'quiz-fonts';
const FILES = ['./index.html', '../lib/sound.js', './manifest.json', './icons/icon-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('quiz-') && k !== VERSION && k !== FONTS).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function cacheFirst(req, name) {
  const c = await caches.open(name);
  const hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) c.put(req, res.clone());
  return res;
}

async function page(req) {
  const c = await caches.open(VERSION);
  try {
    const res = await fetch(req, { cache: 'no-store' });
    if (res.ok) c.put('./index.html', res.clone());
    return res;
  } catch (err) {
    const hit = await c.match('./index.html');
    if (hit) return hit;
    throw err;
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (/^(fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net)$/.test(url.hostname)) return e.respondWith(cacheFirst(req, FONTS));
  if (url.origin !== self.location.origin) return;
  e.respondWith(req.mode === 'navigate' ? page(req) : cacheFirst(req, VERSION));
});
