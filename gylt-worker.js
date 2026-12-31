// No API responses, auth callbacks or game data are cached by this worker.
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))
self.addEventListener('push', (event) => {
  event.waitUntil(
    self.registration.showNotification('GYLT', {
      body: 'A reminder is due. Open GYLT for details.',
      icon: '/gylt-192.png',
      tag: 'gylt-reminder',
    }),
  )
})
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      const app = windows.find((client) => new URL(client.url).pathname === '/')
      if (app) return app.focus()
      return self.clients.openWindow('/')
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const req = event.request
  const url = new URL(req.url)
  if (
    req.mode !== 'navigate' ||
    req.method !== 'GET' ||
    url.origin !== self.location.origin ||
    url.pathname !== '/' ||
    url.search
  )
    return
  event.respondWith(
    fetch(req).catch(
      () =>
        new Response(
          '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><title>GYLT offline</title><body style="background:#041426;color:#e5faff;font:18px/1.6 system-ui;padding:10vw"><h1>GYLT</h1><h2>You’re offline</h2><p>Reconnect to open your private dashboard. You can keep using GYLT offline in a tab that’s already signed in.</p><a style="color:#69e5ff" href="/">Try again</a></body>',
          {
            headers: {
              'Content-Type': 'text/html; charset=utf-8',
              'Cache-Control': 'no-store',
              'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'",
            },
          },
        ),
    ),
  )
})
