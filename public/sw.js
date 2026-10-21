// Swapnokutir Web Push & Notification Service Worker
const SW_VERSION = 'v1.0.0';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Listen for incoming Push Events (e.g. from backend Web Push)
self.addEventListener('push', (event) => {
  let data = {
    title: 'Swapnokutir (স্বপ্ন কুঠির)',
    body: 'নতুন আপডেট ও এক্সক্লুসিভ অফার দেখুন!',
    icon: '/icon-192.png',
    badge: '/badge-72.png',
    url: '/',
    type: 'general'
  };

  if (event.data) {
    try {
      const payload = event.data.json();
      data = { ...data, ...payload };
    } catch {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: data.icon || 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=192&auto=format&fit=crop&q=80',
    badge: data.badge || 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=72&auto=format&fit=crop&q=80',
    vibrate: [200, 100, 200],
    data: {
      url: data.url || '/',
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      { action: 'explore', title: 'ভিউ করুন (View)' },
      { action: 'close', title: 'বন্ধ করুন' }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Handle Notification Clicks (Focus or Open new window)
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'close') {
    return;
  }

  const targetUrl = event.notification.data?.url || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // If a window is already open, focus it and navigate
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          if ('navigate' in client && client.url !== targetUrl) {
            client.navigate(targetUrl);
          }
          return;
        }
      }
      // Otherwise open a new window
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
