// 소미의 동화책 서비스 워커
// 앱 화면·라이브러리를 저장해 두고, 한 번 읽은 책은 와이파이 없이도 열리게 합니다.
// index.html 등 앱 파일을 고쳤다면 아래 버전 숫자를 올려 주세요 (v1 → v2).
const VERSION = 'somi-v16';
const SHELL_CACHE = VERSION + '-shell';
const BOOK_CACHE = 'somi-books'; // 책 PDF·표지는 버전이 바뀌어도 유지

const SHELL_FILES = [
  './',
  './index.html',
  './lib/rest.js',
  './play/img/somi_winter.webp',
  './manifest.json',
  './lib/pdf.min.js',
  './lib/pdf.worker.min.js',
  './lib/page-flip.browser.js',
  './icons/play-192.png',
  './icons/play-512.png',
  './lib/sound.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './lib/shelf/jua.woff2',
  './lib/shelf/back.webp',
  './lib/shelf/board.webp',
  './lib/shelf/cat.webp',
  './lib/shelf/teddy.webp',
  './lib/shelf/globe.webp',
  './lib/shelf/plant.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((c) => c.addAll(SHELL_FILES)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith('somi-') /* 옷장 등 다른 앱 저장본은 두기 */ && k !== SHELL_CACHE && k !== BOOK_CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// 인터넷 먼저, 안 되면 저장본
async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const res = await fetch(request, { cache: 'no-store' });
    if (res.ok) cache.put(request, res.clone());
    return res;
  } catch (e) {
    const hit = await cache.match(request, { ignoreSearch: true });
    if (hit) return hit;
    throw e;
  }
}

// 저장본 먼저, 없으면 인터넷에서 받아 저장
async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok && res.status === 200) cache.put(request, res.clone());
  return res;
}

// 책 목록에서 빠진 옛 책(예전 버전 PDF·표지)은 태블릿 저장공간에서 지워요
async function pruneBooks(listResponse) {
  try {
    const list = await listResponse.json();
    const keep = new Set();
    list.forEach((b) => {
      if (b.pdf) keep.add(new URL(b.pdf, self.location.href).href);
      if (b.cover) keep.add(new URL(b.cover, self.location.href).href);
    });
    const cache = await caches.open(BOOK_CACHE);
    for (const req of await cache.keys()) {
      if (!keep.has(req.url)) await cache.delete(req);
    }
  } catch (e) {}
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const path = url.pathname;
  if (/\/(closet|play|paint|shop|write|clock|puzzle|castle|nail|house|backup|duel|tower|survive|island|world|games|parent|hospital)\//.test(path)) return; // 옷장·놀이터·색칠·가게·작가의 방·시계탑은 서비스 워커가 따로 있음

  // 책 목록·앱 설정은 항상 최신으로 (새 책이 바로 보이도록)
  if (path.endsWith('/books.json') || path.endsWith('/manifest.json')) {
    const isList = path.endsWith('/books.json');
    event.respondWith((async () => {
      const res = await networkFirst(req, SHELL_CACHE);
      if (isList && res.ok) event.waitUntil(pruneBooks(res.clone()));
      return res;
    })());
    return;
  }

  // 책 PDF와 표지 이미지: 한 번 받으면 저장
  if (path.includes('/books/')) {
    if (req.headers.has('range')) return; // 부분 요청은 저장하지 않음
    event.respondWith(cacheFirst(req, BOOK_CACHE));
    return;
  }

  // 앱 화면: 인터넷 먼저 (수정 사항이 바로 반영되도록)
  if (req.mode === 'navigate') {
    event.respondWith(networkFirst(req, SHELL_CACHE));
    return;
  }

  // 그 밖의 앱 파일(라이브러리·아이콘)
  event.respondWith(cacheFirst(req, SHELL_CACHE));
});
