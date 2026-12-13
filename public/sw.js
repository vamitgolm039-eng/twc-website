// Minimal service worker so phones offer "Install app". It does not cache anything:
// every request goes to the network, so visitors always see the latest website.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
