(() => {
  /**
   * Bingo Stüdyo — Linktree Tarzı Tıklama & Ziyaretçi İstatistikleri (Google Analytics 4)
   */
  const GA_MEASUREMENT_ID = "G-6ZZQM6J3N4";

  const params = new URLSearchParams(window.location.search);
  const ua = navigator.userAgent || "";

  function detectDeviceOS() {
    const isIPadOS =
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ||
      (/Macintosh/i.test(ua) && "ontouchend" in document);
    if (/iPad|iPhone|iPod/i.test(ua) || isIPadOS) {
      return "ios";
    }
    if (/Android/i.test(ua)) {
      return "android";
    }
    return "desktop";
  }

  function detectInAppBrowser() {
    if (/Instagram/i.test(ua)) return "instagram";
    if (/TikTok|musical_ly|BytedanceWebview|ByteLocale|JsSdk|Aweme|Trill/i.test(ua)) return "tiktok";
    if (/FBAN|FBAV|FB_IAB/i.test(ua)) return "facebook";
    if (/Twitter/i.test(ua)) return "x";
    if (/Snapchat/i.test(ua)) return "snapchat";
    if (/WhatsApp/i.test(ua)) return "whatsapp";
    // On iOS/iPadOS, embedded WKWebViews omit Safari/CriOS/FxiOS/EdgiOS tokens
    if (detectDeviceOS() === "ios" && !/Safari|CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua)) {
      return "ios_webview";
    }
    return "browser";
  }

  function detectTrafficSource() {
    const explicit = (params.get("kaynak") || params.get("source") || params.get("utm_source") || "").trim().toLowerCase();
    if (explicit) return explicit;

    const bodySource = (document.body && document.body.getAttribute("data-source")) || "";
    if (bodySource) return bodySource.trim().toLowerCase();

    const path = (window.location.pathname || "").toLowerCase();
    if (path.startsWith("/tt")) return "tiktok";
    if (path.startsWith("/ig")) return "ig_studyo";
    if (path.startsWith("/go")) return "ig_oyun";

    const inApp = detectInAppBrowser();
    if (inApp !== "browser" && inApp !== "ios_webview") return inApp;

    const ref = (document.referrer || "").toLowerCase();
    if (ref.includes("instagram.com")) return "instagram";
    if (ref.includes("tiktok.com")) return "tiktok";
    if (ref.includes("google.")) return "google";
    if (ref.includes("bing.com")) return "bing";
    if (ref.includes("bingostudyo.github.io")) return "internal";
    return "direct";
  }

  const context = {
    device_os: detectDeviceOS(),
    in_app_browser: detectInAppBrowser(),
    traffic_source: detectTrafficSource(),
    page_lang: (document.documentElement.lang || "tr").toLowerCase()
  };

  // Load Google Analytics 4 lazily if configured
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = window.gtag || gtag;

  if (GA_MEASUREMENT_ID && /^G-[A-Z0-9]+$/i.test(GA_MEASUREMENT_ID)) {
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
    document.head.appendChild(script);

    gtag("js", new Date());
    gtag("config", GA_MEASUREMENT_ID, {
      anonymize_ip: true,
      transport_type: "beacon"
    });
  }

  function trackEvent(eventName, extraParams = {}) {
    const payload = {
      ...context,
      traffic_source: detectTrafficSource(),
      ...extraParams,
      transport_type: "beacon"
    };

    if (GA_MEASUREMENT_ID && typeof window.gtag === "function") {
      window.gtag("event", eventName, payload);
    }

    window.__bingoTrackedEvents = window.__bingoTrackedEvents || [];
    window.__bingoTrackedEvents.push({ event: eventName, params: payload, ts: Date.now() });
  }

  window.BingoAnalytics = {
    isConfigured: Boolean(GA_MEASUREMENT_ID),
    context,
    track: trackEvent
  };

  // Auto-track store & social clicks across all pages
  document.addEventListener("click", (event) => {
    const anchor = event.target.closest("a[href]");
    if (!anchor) return;
    const href = anchor.getAttribute("href") || "";

    if (href.includes("apps.apple.com")) {
      trackEvent("store_click", {
        game: anchor.getAttribute("data-game") || "bingo",
        store: "app_store",
        placement: document.body && document.body.classList.contains("indir-page") ? "indir" : "website"
      });
    } else if (href.includes("play.google.com")) {
      trackEvent("store_click", {
        game: anchor.getAttribute("data-game") || (href.includes("com.atlas") ? "atlas" : "bingo"),
        store: "google_play",
        placement: document.body && document.body.classList.contains("indir-page") ? "indir" : "website"
      });
    } else if (href.includes("instagram.com")) {
      const handle = href.includes("bingotahminet") ? "bingotahminet" : "bingostudyo";
      trackEvent("social_click", { platform: "instagram", account: handle });
    } else if (href.includes("tiktok.com")) {
      trackEvent("social_click", { platform: "tiktok", account: "bingostudyo" });
    }
  });
})();
