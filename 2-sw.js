// Service worker: passthrough بس. مفيش أي كاش ومفيش نسخة أوفلاين،
// عشان مفيش خطر إن المتصفح يعرض نسخة قديمة بعد أي تحديث.
// وجوده بيرجّع زرار التثبيت في نسخ كروم اللي لسه بتطلب fetch handler.

self.addEventListener('install', (event) => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        try {
            const keys = await caches.keys();
            await Promise.all(keys.map((k) => caches.delete(k)));
        } catch (e) {}
        try { await self.clients.claim(); } catch (e) {}
    })());
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    let sameOrigin = false;
    try { sameOrigin = new URL(req.url).origin === self.location.origin; } catch (e) { sameOrigin = false; }
    // أي حاجة مش GET أو مش من نفس الأصل (زي نداءات Apps Script) بتعدي للشبكة عادي
    if (req.method !== 'GET' || !sameOrigin) return;
    event.respondWith((async () => {
        const fresh = await fetch(req, { cache: 'no-store', credentials: 'same-origin', redirect: 'follow' });
        return fresh;
    })());
});
