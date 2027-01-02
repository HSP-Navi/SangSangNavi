/* 앱으로 설치했을 때, 인터넷이 끊기거나 서버를 새로 켜는 동안 안내 화면을 보여 준다.
   화면과 학생 기록은 저장해 두지 않는다. 그래서 옛 화면이 남는 일이 없다. */
const KEEP = 'navi-wait-1', PAGE = '/wait.html', FILES = [PAGE, '/img/boogi-front.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(KEEP).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k !== KEEP).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).then((r) => (r.status >= 502 && r.status <= 504 ? caches.match(PAGE) : r)).catch(() => caches.match(PAGE)));
  else if (new URL(e.request.url).pathname === FILES[1]) e.respondWith(fetch(e.request).catch(() => caches.match(FILES[1])));
});
