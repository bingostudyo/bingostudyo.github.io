(() => {
  /**
   * Bingo Stüdyo — Çok Oyunlu Akıllı Hub & Linktree Sayfaları Kontrolcüsü
   * (/tt, /ig, /nuh sayfalarında cihaz algılama, mağaza vurgulama, TikTok tarayıcı rehberi ve bildirimler)
   */
  const params = new URLSearchParams(window.location.search);
  const testMode = (params.get("test") || "").toLowerCase();
  const ua = navigator.userAgent || "";

  const isIPadOS =
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ||
    (/Macintosh/i.test(ua) && "ontouchend" in document);

  let detectedOS = "desktop";
  if (/iPad|iPhone|iPod/i.test(ua) || isIPadOS) {
    detectedOS = "ios";
  } else if (/Android/i.test(ua)) {
    detectedOS = "android";
  }

  let inAppName = "";
  if (/Instagram/i.test(ua)) inAppName = "Instagram";
  else if (/TikTok|musical_ly|BytedanceWebview|ByteLocale|JsSdk|Aweme|Trill/i.test(ua)) inAppName = "TikTok";
  else if (/FBAN|FBAV|FB_IAB/i.test(ua)) inAppName = "Facebook";

  const isRealIOSBrowser = /Safari|CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
  const pageSource = (document.body && document.body.getAttribute("data-source")) || "";
  let isIOSWebView = detectedOS === "ios" && (Boolean(inAppName) || !isRealIOSBrowser);
  if (isIOSWebView && !inAppName) {
    if (pageSource === "tiktok") inAppName = "TikTok";
    else if (pageSource.startsWith("ig")) inAppName = "Instagram";
  }

  if (testMode === "ios") { detectedOS = "ios"; inAppName = ""; isIOSWebView = false; }
  if (testMode === "android") { detectedOS = "android"; inAppName = ""; isIOSWebView = false; }
  if (testMode === "tiktok_android") { detectedOS = "android"; inAppName = "TikTok"; isIOSWebView = false; }
  if (testMode === "tiktok_ios" || testMode === "tiktok_ipad") { detectedOS = "ios"; inAppName = "TikTok"; isIOSWebView = true; }

  // Highlight visitor's native store button on mobile
  if (detectedOS === "ios") {
    document.querySelectorAll('[data-os-btn="ios"]:not(.is-soon-store)').forEach((btn) => {
      btn.classList.add("is-primary-store");
    });
  } else if (detectedOS === "android") {
    document.querySelectorAll('[data-os-btn="android"]:not(.is-soon-store)').forEach((btn) => {
      btn.classList.add("is-primary-store");
    });
  }

  // Toast helper
  const toastEl = document.getElementById("siteToast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3400);
  }
  window.showBingoToast = showToast;

  // Handle "Coming Soon" store buttons (e.g. Atlas iOS before App Store release)
  document.querySelectorAll(".is-soon-store").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.preventDefault();
      const msg = btn.getAttribute("data-soon-msg") || "iOS (App Store) sürümü çok yakında yayında!";
      showToast(msg);
    });
  });

  // Show clean TikTok / blocked WebView top pointer + inline banner so downloads never fail
  const needsBrowserEscape = inAppName === "TikTok" || isIOSWebView;
  if (needsBrowserEscape) {
    document.body.classList.add("has-top-pointer");

    if (!document.getElementById("indirTopPointer")) {
      const pointer = document.createElement("div");
      pointer.id = "indirTopPointer";
      pointer.className = "indir-top-pointer";
      pointer.innerHTML = '<span>Yukarıdaki ⋯ → "Tarayıcıda Aç"</span><span class="indir-pointer-arrow" aria-hidden="true">↗</span>';
      document.body.appendChild(pointer);
    }

    const banner = document.getElementById("hubInAppBanner");
    if (banner) {
      const appLabel = inAppName ? `${inAppName} içi tarayıcı` : "Uygulama içi tarayıcı";
      banner.innerHTML = `<strong>${appLabel} mağaza açılışını engelleyebilir:</strong> Sağ üstteki <strong>⋯</strong> menüsünden <strong>"Tarayıcıda Aç"</strong> seçerek oyunları sorunsuz indirebilirsin.`;
      banner.hidden = false;
    }
  }

  // Log hub visit to GA4
  if (window.BingoAnalytics) {
    window.BingoAnalytics.track("hub_visit", {
      hub_type: document.body.classList.contains("bio-page") ? "nuh_bio" : "studio_hub",
      detected_os: detectedOS,
      in_app_name: inAppName || (isIOSWebView ? "ios_webview" : "none")
    });
  }
})();
