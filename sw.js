/* AH Blood Connect — service worker (PWA)
   Network-first for pages, stale-while-revalidate for static assets.
   NEVER caches Supabase/Auth/OTP/API traffic or cross-origin requests.
   Works at GitHub Pages subpath and Vercel root: all paths relative to SW scope. */
"use strict";
var VERSION = "ah-pwa-v7";
var STATIC_CACHE = VERSION + "-static";
var PAGE_CACHE = VERSION + "-pages";
var CORE = [
  "./",
  "offline.html",
  "manifest.webmanifest",
  "assets/icons/icon.svg",
  "assets/icons/maskable.svg",
  "assets/logo.png",
  "assets/logo.svg",
  "assets/site.css",
  "assets/shell.css",
  "assets/assistant.css",
  "assets/config.js",
  "assets/auth.js",
  "assets/shell.js",
  "assets/site.js",
  "assets/assistant.js",
  "assets/pwa.js",
  "assets/referral.js"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(STATIC_CACHE).then(function (cache) {
      /* addAll fails atomically; add individually so one 404 cannot break install */
      return Promise.all(CORE.map(function (url) {
        return cache.add(new Request(url, { cache: "reload" })).catch(function () {});
      }));
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key.indexOf("ah-pwa-") === 0 && key !== STATIC_CACHE && key !== PAGE_CACHE) {
          return caches.delete(key);
        }
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("message", function (event) {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

function isApiOrAuth(url) {
  /* Supabase REST/Auth/Edge Functions (OTP) and any API path: network only */
  return /(^|\.)supabase\.co$/i.test(url.hostname) ||
    /\/(rest|auth|functions)\/v1\//.test(url.pathname);
}

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return; /* POST/PATCH (OTP, requests, login) untouched */
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return; /* cross-origin: network only */
  if (isApiOrAuth(url)) return;

  /* Page navigations: network-first, cached page, then offline fallback.
     Admin HTML is never stored. */
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok && url.pathname.indexOf("/admin") === -1) {
          var copy = res.clone();
          caches.open(PAGE_CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (hit) {
          return hit || caches.match("offline.html");
        });
      })
    );
    return;
  }

  /* JS/CSS: network-first (3.5s) so installed PWA never runs stale code
     against new HTML; cache only as slow/offline fallback. */
  if (/\.(?:css|js)$/i.test(url.pathname)) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(function (cache) {
        return cache.match(req).then(function (hit) {
          var network = fetch(req).then(function (res) {
            if (res && res.ok) cache.put(req, res.clone());
            return res;
          });
          if (!hit) return network;
          return Promise.race([
            network,
            new Promise(function (resolve) { setTimeout(function () { resolve(hit); }, 3500); })
          ]).catch(function () { return hit; });
        });
      })
    );
    return;
  }
  /* Images/fonts/manifest: stale-while-revalidate */
  if (/\.(?:png|jpe?g|svg|webp|ico|woff2?|webmanifest)$/i.test(url.pathname)) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(function (cache) {
        return cache.match(req).then(function (hit) {
          var network = fetch(req).then(function (res) {
            if (res && res.ok) cache.put(req, res.clone());
            return res;
          }).catch(function () { return hit; });
          return hit || network;
        });
      })
    );
  }
  /* Anything else same-origin: default network handling */
});
