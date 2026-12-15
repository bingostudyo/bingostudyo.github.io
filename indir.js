(() => {
  const APP_STORE_URL = "https://apps.apple.com/tr/app/bingo-tahmin-et/id6846684463";
  const APP_STORE_SAFARI_URL = "x-safari-https://apps.apple.com/tr/app/bingo-tahmin-et/id6846684463";
  const GOOGLE_PLAY_URL = "https://play.google.com/store/apps/details?id=com.bingo.tahminet";

  const params = new URLSearchParams(window.location.search);
  const testMode = (params.get("test") || "").toLowerCase();
  const previewOnly = Boolean(testMode) || params.get("preview") === "1" || params.get("no-redirect") === "1";

  const langParam = (params.get("lang") || "").toLowerCase();
  const browserLang = (navigator.language || "tr").toLowerCase();
  const isEn = langParam === "en" || (langParam !== "tr" && !browserLang.startsWith("tr"));

  const T = isEn
    ? {
        title: "Bingo – Guess It! Download | Bingo Studio",
        badge: "LIVE · FREE",
        headingHtml: 'Bingo – <span class="accent-yellow">Guess It!</span>',
        subtitle: "Discover words, guess football stars, and test your knowledge.",
        qrText: "Scan with your phone camera to open the right store automatically!",
        backText: "← Website",
        homeHref: "../en/",
        openAppStore: "Open in App Store",
        openAppStoreSafari: "Open App Store in Safari",
        openGooglePlay: "Open in Google Play",
        iosOpening: "iOS detected · Opening App Store...",
        iosTapReady: "Tap the green button below to open in Safari.",
        iosFallback: "Didn't open automatically? Tap the green button below.",
        androidOpening: "Android detected · Opening Google Play...",
        androidFallback: "Didn't open automatically? Tap the green button below.",
        inAppTip: (appName) =>
          `If the button doesn't open inside ${appName || "this app"}, tap ⋯ at the top right and choose "Open in Browser" — App Store opens automatically!`,
        copyBtn: "Copy Store Link",
        copiedBtn: "Link Copied ✓"
      }
    : {
        title: "Bingo – Tahmin Et! İndir | Bingo Stüdyo",
        badge: "YAYINDA · ÜCRETSİZ",
        headingHtml: 'Bingo – <span class="accent-yellow">Tahmin Et!</span>',
        subtitle: "Kelimeleri keşfet, futbolcuları tahmin et, bilgini test et.",
        qrText: "Telefon kameranla okut, cihazına uygun mağaza otomatik açılsın!",
        backText: "← Web sitesi",
        homeHref: "../",
        openAppStore: "App Store'da Aç",
        openAppStoreSafari: "Safari ile App Store'da Aç",
        openGooglePlay: "Google Play'de Aç",
        iosOpening: "iOS cihaz algılandı · App Store açılıyor...",
        iosTapReady: "Safari üzerinden App Store'a gitmek için yeşil butona dokun.",
        iosFallback: "Otomatik açılmadıysa aşağıdaki yeşil butona dokun.",
        androidOpening: "Android cihaz algılandı · Google Play açılıyor...",
        androidFallback: "Otomatik açılmadıysa aşağıdaki yeşil butona dokun.",
        inAppTip: (appName) =>
          `${appName ? appName + " içi tarayıcı" : "Uygulama içi tarayıcı"} butonu engellerse sağ üstteki ⋯ menüsünden "Tarayıcıda Aç" seç — App Store otomatik açılır!`,
        copyBtn: "Mağaza Bağlantısını Kopyala",
        copiedBtn: "Bağlantı Kopyalandı ✓"
      };

  const copyBtn = document.getElementById("btnCopyStoreLink");
  if (copyBtn) copyBtn.textContent = T.copyBtn;

  if (isEn) {
    document.documentElement.lang = "en";
    document.title = T.title;
    const badgeEl = document.getElementById("indirBadge");
    const titleEl = document.getElementById("indirTitle");
    const subEl = document.getElementById("indirSubtitle");
    const qrEl = document.getElementById("indirQrText");
    const backEl = document.getElementById("backSiteLink");
    const homeEl = document.getElementById("studioHomeLink");
    if (badgeEl) badgeEl.textContent = T.badge;
    if (titleEl) titleEl.innerHTML = T.headingHtml;
    if (subEl) subEl.textContent = T.subtitle;
    if (qrEl) qrEl.textContent = T.qrText;
    if (backEl) {
      backEl.textContent = T.backText;
      backEl.setAttribute("href", T.homeHref);
    }
    if (homeEl) homeEl.setAttribute("href", T.homeHref);
  }

  // Detect real OS & in-app browser (including iPadOS Macintosh UA & TikTok/IG WKWebView)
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
  else if (/Twitter/i.test(ua)) inAppName = "X";
  else if (/Snapchat/i.test(ua)) inAppName = "Snapchat";

  // Also infer source-based in-app context on iOS/iPadOS when WKWebView omits "Safari/"
  const isRealIOSBrowser = /Safari|CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
  const pageSource = (document.body && document.body.getAttribute("data-source")) || "";
  let isIOSWebView = detectedOS === "ios" && (Boolean(inAppName) || !isRealIOSBrowser);

  if (isIOSWebView && !inAppName) {
    if (pageSource === "tiktok") inAppName = "TikTok";
    else if (pageSource.startsWith("ig")) inAppName = "Instagram";
  }

  // QA test simulation modes
  if (testMode === "ios") { detectedOS = "ios"; inAppName = ""; isIOSWebView = false; }
  if (testMode === "android") { detectedOS = "android"; inAppName = ""; isIOSWebView = false; }
  if (testMode === "ig_ios") { detectedOS = "ios"; inAppName = "Instagram"; isIOSWebView = true; }
  if (testMode === "tiktok_ipad" || testMode === "tiktok_ios") { detectedOS = "ios"; inAppName = "TikTok"; isIOSWebView = true; }
  if (testMode === "tiktok_android") { detectedOS = "android"; inAppName = "TikTok"; isIOSWebView = false; }

  // Log visit analytics immediately (beacon transport)
  if (window.BingoAnalytics) {
    window.BingoAnalytics.track("indir_visit", {
      detected_os: detectedOS,
      in_app_name: inAppName || (isIOSWebView ? "ios_webview" : "none")
    });
  }

  const statusBox = document.getElementById("indirStatus");
  const statusText = document.getElementById("indirStatusText");
  const actionsBox = document.getElementById("indirActions");
  const btnAppStore = document.getElementById("btnAppStore");
  const btnGooglePlay = document.getElementById("btnGooglePlay");
  const labelAppStore = document.getElementById("labelAppStore");
  const labelGooglePlay = document.getElementById("labelGooglePlay");
  const inAppTipBox = document.getElementById("indirInAppTip");
  const inAppTipText = document.getElementById("indirInAppText");
  const qrBlock = document.getElementById("indirQrBlock");

  let targetUrl = "";
  let targetStore = "";
  let openingMsg = "";
  let fallbackMsg = "";

  if (detectedOS === "ios") {
    targetUrl = APP_STORE_URL;
    targetStore = "app_store";
    openingMsg = T.iosOpening;
    fallbackMsg = T.iosFallback;
    if (actionsBox) actionsBox.classList.add("has-primary");
    if (btnAppStore) btnAppStore.classList.add("is-primary-store");
    if (labelAppStore) labelAppStore.textContent = T.openAppStore;
    if (qrBlock) qrBlock.hidden = true;
  } else if (detectedOS === "android") {
    targetUrl = GOOGLE_PLAY_URL;
    targetStore = "google_play";
    openingMsg = T.androidOpening;
    fallbackMsg = T.androidFallback;
    if (actionsBox) actionsBox.classList.add("has-primary");
    if (btnGooglePlay) btnGooglePlay.classList.add("is-primary-store");
    if (labelGooglePlay) labelGooglePlay.textContent = T.openGooglePlay;
    if (qrBlock) qrBlock.hidden = true;
  } else {
    if (btnAppStore) btnAppStore.setAttribute("target", "_blank");
    if (btnGooglePlay) btnGooglePlay.setAttribute("target", "_blank");
  }

  if (copyBtn && targetUrl) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(targetUrl);
        copyBtn.textContent = T.copiedBtn;
        if (window.BingoAnalytics) {
          window.BingoAnalytics.track("store_link_copy", { store: targetStore });
        }
      } catch {
        window.prompt(T.copyBtn, targetUrl);
      }
    });
  }

  if (targetUrl && statusBox && statusText) {
    const showInAppTip = () => {
      if (inAppTipBox && inAppTipText) {
        inAppTipText.textContent = T.inAppTip(inAppName);
        inAppTipBox.hidden = false;
      }
    };

    // CRITICAL FIX FOR iPad / iPhone TikTok & Instagram WKWebView:
    // Switch primary green button to Apple's x-safari-https:// scheme so tapping jumps
    // straight to Safari -> App Store, with a clear ⋯ "Open in Browser" fallback below.
    if (isIOSWebView) {
      if (btnAppStore) btnAppStore.setAttribute("href", APP_STORE_SAFARI_URL);
      if (labelAppStore) labelAppStore.textContent = T.openAppStoreSafari;
      statusText.textContent = T.iosTapReady;
      statusBox.classList.add("is-ready");
      statusBox.hidden = false;
      showInAppTip();
      return;
    }

    statusText.textContent = openingMsg;
    statusBox.hidden = false;

    const showFallbackUI = () => {
      statusText.textContent = fallbackMsg;
      statusBox.classList.add("is-ready");
      if (inAppName) showInAppTip();
    };

    if (previewOnly) {
      if (inAppName) showFallbackUI();
    } else {
      let fallbackTimer = null;
      let leftPage = false;

      const cancelFallback = () => {
        leftPage = true;
        if (fallbackTimer) clearTimeout(fallbackTimer);
      };

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) cancelFallback();
      });
      window.addEventListener("pagehide", cancelFallback);

      setTimeout(() => {
        if (window.BingoAnalytics) {
          window.BingoAnalytics.track("indir_redirect", {
            store: targetStore,
            in_app_name: inAppName || "none"
          });
        }
        window.location.href = targetUrl;
      }, 650);

      fallbackTimer = setTimeout(() => {
        if (!leftPage && !document.hidden) {
          showFallbackUI();
        }
      }, 2200);
    }
  }
})();
