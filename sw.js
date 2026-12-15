// 오프라인 사용: 처음 열 때 앱 파일을 기기에 저장한다.
// 인터넷이 되면 새 파일을 먼저 받고, 안 되면 저장해 둔 파일을 쓴다.
// 중급부터의 단원 파일(levels.json의 lazy 단계)은 이 목록에 넣지 않는다. 그 단계를 처음 열 때 받아 저장한다.
// 파일을 고치면 VERSION 숫자를 올린다. js/version.js의 값도 같이 올린다(node --test tests/ 가 목록과 두 값을 검사한다).
const VERSION = 'v76-2026-12-14';
const CACHE = 'hangul-topik-' + VERSION;
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'js/app.js',
  'js/backup.js',
  'js/bus.js',
  'js/components.js',
  'js/data.js',
  'js/exam.js',
  'js/i18n.js',
  'js/chart.js',
  'js/paper.js',
  'js/personalize.js',
  'js/store.js',
  'js/tts.js',
  'js/ui.js',
  'js/version.js',
  'js/views/culture.js',
  'js/views/examview.js',
  'js/views/hangul.js',
  'js/views/home.js',
  'js/views/learn.js',
  'js/views/me.js',
  'js/views/onboarding.js',
  'js/views/paperview.js',
  'js/views/talk.js',
  'js/views/topik.js',
  'data/ui.json',
  'data/hangul.json',
  'data/levels.json',
  'data/dialogues.json',
  'data/wordsets.json',
  'data/culture.json',
  'data/lessons/beginner1.json',
  'data/lessons/beginner2.json',
  'data/topik/blueprint.json',
  'data/topik/topik1-listening.json',
  'data/topik/topik1-reading.json',
  'data/topik/topik2-reading.json',
  'data/topik/topik2-listening.json',
  'data/topik/topik2-exam.json',
  'data/topik/topik2-writing.json',
  'js/views/write.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'img/topik/t1-L5-01-1.webp',
  'img/topik/t1-L5-01-2.webp',
  'img/topik/t1-L5-01-3.webp',
  'img/topik/t1-L5-01-4.webp',
  'img/topik/t1-L5-02-1.webp',
  'img/topik/t1-L5-02-2.webp',
  'img/topik/t1-L5-02-3.webp',
  'img/topik/t1-L5-02-4.webp',
  'img/topik/t1-L5-03-1.webp',
  'img/topik/t1-L5-03-2.webp',
  'img/topik/t1-L5-03-3.webp',
  'img/topik/t1-L5-03-4.webp',
  'img/topik/t1-L5-04-1.webp',
  'img/topik/t1-L5-04-2.webp',
  'img/topik/t1-L5-04-3.webp',
  'img/topik/t1-L5-04-4.webp',
  'img/topik/t1-L5-05-1.webp',
  'img/topik/t1-L5-05-2.webp',
  'img/topik/t1-L5-05-3.webp',
  'img/topik/t1-L5-05-4.webp',
  'img/topik/t1-L5-06-1.webp',
  'img/topik/t1-L5-06-2.webp',
  'img/topik/t1-L5-06-3.webp',
  'img/topik/t1-L5-06-4.webp',
  'img/topik/t1-L5-07-1.webp',
  'img/topik/t1-L5-07-2.webp',
  'img/topik/t1-L5-07-3.webp',
  'img/topik/t1-L5-07-4.webp',
  'img/topik/t1-L5-08-1.webp',
  'img/topik/t1-L5-08-2.webp',
  'img/topik/t1-L5-08-3.webp',
  'img/topik/t1-L5-08-4.webp',
  'img/topik/t2-K6-01-1.webp',
  'img/topik/t2-K6-01-2.webp',
  'img/topik/t2-K6-01-3.webp',
  'img/topik/t2-K6-01-4.webp',
  'img/topik/t2-K6-02-1.webp',
  'img/topik/t2-K6-02-2.webp',
  'img/topik/t2-K6-02-3.webp',
  'img/topik/t2-K6-02-4.webp',
  'img/topik/t2-K6-03-1.webp',
  'img/topik/t2-K6-03-2.webp',
  'img/topik/t2-K6-03-3.webp',
  'img/topik/t2-K6-03-4.webp',
  'img/topik/t2-K6-04-1.webp',
  'img/topik/t2-K6-04-2.webp',
  'img/topik/t2-K6-04-3.webp',
  'img/topik/t2-K6-04-4.webp',
  'img/topik/t2-K6-05-1.webp',
  'img/topik/t2-K6-05-2.webp',
  'img/topik/t2-K6-05-3.webp',
  'img/topik/t2-K6-05-4.webp',
  'img/topik/t2-K6-06-1.webp',
  'img/topik/t2-K6-06-2.webp',
  'img/topik/t2-K6-06-3.webp',
  'img/topik/t2-K6-06-4.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      // 브라우저가 따로 저장해 둔 복사본(10분쯤 남는다)을 쓰지 않고 서버의 지금 파일을 받는다.
      .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'no-cache' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then(async (keys) => {
        const old = keys.filter((k) => k.startsWith('hangul-topik-') && k !== CACHE);
        // 열 때 받아 둔 단원 파일(lazy 단계)은 새 저장분으로 옮겨 둔다. 그래야 버전이 바뀐 뒤에도 인터넷 없이 열린다.
        const cache = await caches.open(CACHE);
        for (const k of old) {
          const oc = await caches.open(k);
          for (const req of await oc.keys()) {
            if (!new URL(req.url).pathname.includes('/data/lessons/') || (await cache.match(req, { ignoreSearch: true }))) continue;
            const res = await oc.match(req);
            if (res) await cache.put(req, res);
          }
        }
        await Promise.all(old.map((k) => caches.delete(k)));
      })
      .then(() => self.clients.claim()),
  );
});

function timeout(ms) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms));
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      try {
        // no-cache: 저장해 둔 복사본을 쓰기 전에 서버에 새 파일이 있는지 꼭 물어본다(바뀌지 않았으면 내려받지 않는다).
        const res = await Promise.race([fetch(req, { cache: 'no-cache' }), timeout(3500)]);
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      } catch {
        const hit = (await cache.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' ? await cache.match('index.html') : null);
        if (hit) return hit;
        return new Response('오프라인이에요. 인터넷에 연결한 뒤 다시 열어 주세요.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    })(),
  );
});
