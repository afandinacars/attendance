// أفندينا — حضور: service worker بسيط عشان الصفحة تتنزّل كتطبيق.
// بيجيب أحدث نسخة من النت دايماً، وبيستخدم النسخة المحفوظة بس لو النت فاصل.
// مش بيلمس أي طلب للسيرفر (Google Apps Script) أو لتسجيل الدخول.
const CACHE = 'afandina-att-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', '/assets/logo-t.webp', '/assets/icon-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Apps Script / Google sign-in / fonts: untouched
  if (!url.pathname.startsWith('/attendance/') && !url.pathname.startsWith('/assets/')) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
  );
});
