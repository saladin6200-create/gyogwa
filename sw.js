// 교과 관리 프로그램: 인터넷이 없어도 열리게 프로그램 파일을 보관한다.
// 학생 자료는 여기서 다루지 않는다(자료는 브라우저 저장소와 선생님 컴퓨터의 작업 폴더에만 있다).
// 인터넷이 되면 늘 새 버전을 먼저 받고, 안 되면 보관해 둔 것을 연다.
const CACHE = 'gyogwa-app-v1';
const FILES = ['./index.html', './%EA%B5%90%EA%B3%BC%EA%B4%80%EB%A6%AC.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new URL(f, location).href))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.ok && FILES.some(f => new URL(f, location).pathname === url.pathname)) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match(new URL('./%EA%B5%90%EA%B3%BC%EA%B4%80%EB%A6%AC.html', location).href)))
  );
});
