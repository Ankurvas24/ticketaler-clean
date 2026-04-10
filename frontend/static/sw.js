// TicketAlert Service Worker — notification-only build
const CACHE_NAME = "ticketalert-v3";

self.addEventListener("install",  (e) => { self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(clients.claim()); });

self.addEventListener("push", (event) => {
  if (!event.data) return;
  let payload;
  try { payload = event.data.json(); }
  catch { payload = { title: "TicketAlert", body: event.data.text() }; }

  const isAlarm = payload.alarm === true || payload.type === "AVAILABLE";

  const options = {
    body:               payload.body || "Ticket status changed",
    icon:               "/static/icon-192.png",
    badge:              "/static/badge.png",
    tag:                payload.tag || "ticketalert",
    data:               { url: payload.url || "/", type: payload.type || "", watcherId: payload.watcher_id || null },
    requireInteraction: isAlarm,
    silent:             false,
    vibrate:            payload.vibrate || (isAlarm ? [300, 100, 300, 100, 300, 100, 600] : [200]),
    actions: isAlarm
      ? [{ action: "open", title: "Book Tickets →" }, { action: "dismiss", title: "Dismiss" }]
      : [{ action: "open", title: "View" }],
  };

  event.waitUntil(
    self.registration.showNotification(payload.title || "TicketAlert", options)
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  if (event.action === "dismiss") return;

  const url       = event.notification.data?.url || "/";
  const watcherId = event.notification.data?.watcherId || "";
  const type      = event.notification.data?.type || "";

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      // Wake up an existing TicketAlert tab and post the alert data to it
      for (const client of clientList) {
        if (client.url.includes(self.location.hostname)) {
          client.focus();
          client.postMessage({ type: "TICKET_AVAILABLE", url, watcherId, notificationType: type });
          return;
        }
      }
      // No tab open — open a new one
      const appUrl = watcherId
        ? `/?alert=${encodeURIComponent(type.toLowerCase())}&watcher=${encodeURIComponent(watcherId)}&url=${encodeURIComponent(url)}`
        : "/";
      return clients.openWindow(appUrl);
    })
  );
});
