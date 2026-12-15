(() => {
  /**
   * Bingo Stüdyo — Linktree Tarzı Tıklama & Ziyaretçi İstatistikleri (Google Analytics 4)
   *
   * Kurulum (2 dakika):
   * 1. https://analytics.google.com adresinden ücretsiz hesap & web veri akışı oluşturun.
   * 2. Aldığınız Ölçüm Kimliğini (ör. "G-ABC123XYZ9") aşağıdaki GA_MEASUREMENT_ID içine yazın.
   *
   * Biyografi link önerileri (hangi platformdan kaç kişi geldiğini ayrı görmek için):
   * - TikTok biyografi:             https://bingostudyo.github.io/indir/?kaynak=tiktok
   * - Instagram (@bingostudyo):     https://bingostudyo.github.io/indir/?kaynak=ig_studyo
   * - Instagram (@bingotahminet):   https://bingostudyo.github.io/indir/?kaynak=ig_oyun
   */
  const GA_MEASUREMENT_ID = "G-6ZZQM6J3N4";

  const params = new URLSearchParams(window.location.search);
  const ua = navigator.userAgent || "";

  function detectDeviceOS() {
    if (/iPad|iPhone|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
      return "ios";
    }
    if (/Android/i.test(ua)) {
      return "android";
    }
    return "desktop";
  }

  function detectInAppBrowser() {
    if (/Instagram/i.test(ua)) return "instagram";
    if (/TikTok|musical_ly|BytedanceWebview/i.test(ua)) return "tiktok";
    if (/FBAN|FBAV|FB_IAB/i.test(ua)) return "facebook";
    if (/Twitter/i.test(ua)) return "x";
    if (/Snapchat/i.test(ua)) return "snapchat";
    if (/WhatsApp/i.test(ua)) return "whatsapp";
    return "browser";
  }

  function detectTrafficSource() {
    const explicit = (params.get("kaynak") || params.get("source") || params.get("utm_source") || "").trim().toLowerCase();
    if (explicit) return explicit;

    const inApp = detectInAppBrowser();
    if (inApp !== "browser") return inApp;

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
      ...extraParams,
      transport_type: "beacon"
    };

    if (GA_MEASUREMENT_ID && typeof window.gtag === "function") {
      window.gtag("event", eventName, payload);
    }

    // Keep lightweight in-memory debug log for QA verification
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
      trackEvent("store_click", { store: "app_store", placement: document.body.classList.contains("indir-page") ? "indir" : "website" });
    } else if (href.includes("play.google.com")) {
      trackEvent("store_click", { store: "google_play", placement: document.body.classList.contains("indir-page") ? "indir" : "website" });
    } else if (href.includes("instagram.com")) {
      const handle = href.includes("bingotahminet") ? "bingotahminet" : "bingostudyo";
      trackEvent("social_click", { platform: "instagram", account: handle });
    } else if (href.includes("tiktok.com")) {
      trackEvent("social_click", { platform: "tiktok", account: "bingostudyo" });
    }
  });
})();
