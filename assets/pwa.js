/* AH Blood Connect — PWA install banner + service worker registration.
   Chrome decides install eligibility; this only shows our Bangla banner
   when the browser offers beforeinstallprompt (or iOS instructions).
   Dismiss = snooze 7 days. Hidden when already installed/standalone. */
(function () {
  "use strict";
  if (window.__ahPwa) return; window.__ahPwa = true;

  var prefix = document.body ? document.body.getAttribute("data-prefix") : null;
  if (prefix == null) {
    prefix = /\/(profile|login|register|admin|activities|guidelines|coordinators|poster|privacy|terms|developer)\//.test(location.pathname) ? "../" : "";
  }

  var SNOOZE_KEY = "ah_pwa_snooze_until";
  var INSTALLED_KEY = "ah_pwa_installed";
  var deferredPrompt = null;
  var banner = null;

  function standalone() {
    return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      window.navigator.standalone === true;
  }
  function snoozed() {
    try { return Date.now() < (+localStorage.getItem(SNOOZE_KEY) || 0); } catch (e) { return false; }
  }
  function installed() {
    try { return localStorage.getItem(INSTALLED_KEY) === "1"; } catch (e) { return false; }
  }
  function isIos() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }
  function isIosSafari() {
    return isIos() && /safari/i.test(navigator.userAgent) &&
      !/crios|fxios|edgios|opios/i.test(navigator.userAgent);
  }

  function injectStyle() {
    if (document.getElementById("ahPwaStyle")) return;
    var st = document.createElement("style");
    st.id = "ahPwaStyle";
    st.textContent =
      ".ah-pwa-banner{position:fixed;left:12px;right:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:9990;" +
      "max-width:430px;margin:0 auto;background:linear-gradient(145deg,#fff,#fef2f2);border:1px solid #fecaca;border-radius:20px;" +
      "box-shadow:0 22px 48px rgba(69,10,10,.28);padding:14px;display:flex;gap:12px;align-items:center;" +
      "font-family:'Hind Siliguri',system-ui,sans-serif;animation:ahPwaUp .35s ease}" +
      "@media(min-width:901px){.ah-pwa-banner{left:auto;right:20px;bottom:20px}}" +
      "@keyframes ahPwaUp{from{transform:translateY(18px);opacity:0}to{transform:none;opacity:1}}" +
      "@media(prefers-reduced-motion:reduce){.ah-pwa-banner{animation:none}}" +
      ".ah-pwa-banner img{width:52px;height:52px;border-radius:14px;flex:none}" +
      ".ah-pwa-txt{flex:1;min-width:0}.ah-pwa-txt b{display:block;color:#7f1d1d;font-size:1rem;line-height:1.35}" +
      ".ah-pwa-txt span{display:block;color:#4b5563;font-size:.86rem;line-height:1.45}" +
      ".ah-pwa-actions{display:flex;gap:8px;flex:none;flex-direction:column}" +
      ".ah-pwa-install{background:#991b1b;color:#fff;border:0;border-radius:999px;padding:10px 18px;font:inherit;font-weight:700;cursor:pointer;min-height:44px}" +
      ".ah-pwa-later{background:transparent;color:#7f1d1d;border:1px solid #fca5a5;border-radius:999px;padding:8px 16px;font:inherit;font-weight:600;cursor:pointer;min-height:40px}" +
      ".ah-pwa-toast{position:fixed;left:12px;right:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:9991;max-width:430px;margin:0 auto;" +
      "background:#1f2937;color:#fff;border-radius:16px;padding:12px 14px;display:flex;gap:10px;align-items:center;" +
      "font-family:'Hind Siliguri',system-ui,sans-serif;box-shadow:0 18px 40px rgba(0,0,0,.3)}" +
      "@media(min-width:901px){.ah-pwa-toast{left:auto;right:20px;bottom:20px}}" +
      ".ah-pwa-toast span{flex:1}.ah-pwa-toast button{background:#dc2626;color:#fff;border:0;border-radius:999px;" +
      "padding:9px 16px;font:inherit;font-weight:700;cursor:pointer;min-height:44px;flex:none}";
    document.head.appendChild(st);
  }

  function hideBanner() { document.body.classList.remove("ah-pwa-open"); if (banner) { banner.remove(); banner = null; } }

  function snooze() {
    try { localStorage.setItem(SNOOZE_KEY, String(Date.now() + 7 * 24 * 60 * 60 * 1000)); } catch (e) {}
    hideBanner();
  }

  function showBanner(kind) {
    if (banner || standalone() || installed()) return;
    injectStyle();
    banner = document.createElement("div");
    banner.className = "ah-pwa-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-label", "অ্যাপ ইনস্টল করুন");
    var sub = kind === "ios"
      ? "Safari-র Share বাটনে চাপ দিয়ে “Add to Home Screen” বেছে নিন।"
      : "মোবাইলে ইনস্টল করে হোম স্ক্রিন থেকে সরাসরি ব্যবহার করুন। ছোট অ্যাপ, জায়গা কম লাগে।";
    banner.innerHTML =
      '<img src="' + prefix + 'assets/icons/icon.svg" alt="">' +
      '<div class="ah-pwa-txt"><b>AH Blood অ্যাপ ইনস্টল করুন</b><span>' + sub + "</span></div>" +
      '<div class="ah-pwa-actions">' +
      (kind === "ios" ? "" : '<button type="button" class="ah-pwa-install">ইনস্টল করুন</button>') +
      '<button type="button" class="ah-pwa-later">পরে</button></div>';
    document.body.appendChild(banner); document.body.classList.add("ah-pwa-open");
    var later = banner.querySelector(".ah-pwa-later");
    if (later) later.addEventListener("click", snooze);
    var btn = banner.querySelector(".ah-pwa-install");
    if (btn) btn.addEventListener("click", doInstall);
  }

  function doInstall() {
    if (!deferredPrompt) { hideBanner(); return; }
    var p = deferredPrompt;
    deferredPrompt = null;
    p.prompt();
    if (p.userChoice) {
      p.userChoice.then(function (choice) {
        if (choice && choice.outcome === "accepted") {
          try { localStorage.setItem(INSTALLED_KEY, "1"); } catch (e) {}
          hideBanner(); syncMenuEntry();
        } else {
          snooze();
        }
      }).catch(function () { hideBanner(); });
    } else {
      hideBanner();
    }
  }

  function syncMenuEntry() {
    var entry = document.getElementById("ahInstallEntry");
    if (!entry) return;
    var show = !standalone() && !installed() && (!!deferredPrompt || isIosSafari());
    entry.style.display = show ? "" : "none";
  }

  window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    deferredPrompt = event;
    syncMenuEntry();
    if (!snoozed()) setTimeout(function () { showBanner("chrome"); }, 1200);
  });

  window.addEventListener("appinstalled", function () {
    try { localStorage.setItem(INSTALLED_KEY, "1"); } catch (e) {}
    deferredPrompt = null;
    hideBanner(); syncMenuEntry();
  });

  /* Sidebar entry click (entry itself is created by shell.js) */
  document.addEventListener("click", function (event) {
    var entry = event.target.closest ? event.target.closest("#ahInstallEntry") : null;
    if (!entry) return;
    event.preventDefault();
    if (deferredPrompt) doInstall();
    else if (isIosSafari()) showBanner("ios");
  });

  /* iOS Safari has no install prompt: show instructions once in a while */
  if (isIosSafari() && !standalone() && !installed() && !snoozed()) {
    setTimeout(function () { showBanner("ios"); }, 2500);
  }
  syncMenuEntry();

  /* Service worker + safe update toast */
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    var reloading = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (reloading) return; reloading = true; location.reload();
    });
    window.addEventListener("load", function () {
      navigator.serviceWorker.register(prefix + "sw.js", { scope: prefix || "./" })
        .then(function (reg) {
          function offerUpdate(worker) {
            if (!worker || !navigator.serviceWorker.controller) return;
            injectStyle();
            if (document.querySelector(".ah-pwa-toast")) return;
            var toast = document.createElement("div");
            toast.className = "ah-pwa-toast";
            toast.innerHTML = "<span>নতুন আপডেট এসেছে।</span>" +
              '<button type="button">আপডেট করুন</button>';
            document.body.appendChild(toast);
            toast.querySelector("button").addEventListener("click", function () {
              worker.postMessage({ type: "SKIP_WAITING" });
              toast.remove();
            });
          }
          if (reg.waiting) offerUpdate(reg.waiting);
          reg.addEventListener("updatefound", function () {
            var worker = reg.installing;
            if (!worker) return;
            worker.addEventListener("statechange", function () {
              if (worker.state === "installed") offerUpdate(worker);
            });
          });
        })
        .catch(function () { /* PWA is progressive enhancement; site works without it */ });
    });
  }
})();
