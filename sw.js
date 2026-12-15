/* TK ISLAM BINA TAQWA — GitHub Pages push service worker.
   Minimal worker: receives school announcements and opens the correct page. */
self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', event => {
  event.waitUntil((async () => {
    let payload = {};
    try {
      payload = event.data ? event.data.json() : {};
    } catch (_) {
      payload = { body: event.data ? event.data.text() : '' };
    }

    await self.registration.showNotification(
      payload.title || 'Pengumuman TK Islam Bina Taqwa',
      {
        body: payload.body || 'Ada informasi terbaru dari sekolah.',
        icon: '/logo-tk-bina-taqwa.png',
        badge: '/logo-tk-bina-taqwa.png',
        tag: 'tk-bina-taqwa-announcement',
        renotify: true,
        data: { url: payload.url || '/#announcementBell' }
      }
    );
  })());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const target = new URL(event.notification.data?.url || '/', self.location.origin);
    if (target.origin !== self.location.origin) target.href = '/';
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clients) {
      if ('focus' in client) {
        await client.focus();
        if ('navigate' in client) await client.navigate(target.href);
        return;
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target.href);
  })());
});
