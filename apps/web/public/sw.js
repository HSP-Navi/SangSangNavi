// 휴대폰 홈 화면에 설치한 앱이 인터넷이 약한 곳에서도 열리게 한다.
// 화면(index.html)은 새 판을 먼저 받아 보고, 안 되면 저장해 둔 판을 연다.
// 나머지 파일(이름에 판 번호가 붙은 코드·그림)은 한 번 받으면 저장해 두고 쓴다.
const CACHE = 'snv-v1';
const CORE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './img/boogi-front.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(
      fetch(r)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html')),
    );
    return;
  }
  e.respondWith(
    caches.match(r).then(
      (hit) =>
        hit ||
        fetch(r).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(r, copy));
          }
          return res;
        }),
    ),
  );
});
