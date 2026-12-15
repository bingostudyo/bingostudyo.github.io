(() => {
  const APP_STORE_URL = "https://apps.apple.com/tr/app/bingo-tahmin-et/id6846684463";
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
        openGooglePlay: "Open in Google Play",
        iosOpening: "iOS detected · Opening App Store...",
        iosFallback: "Didn't open automatically? Tap the green button below.",
        androidOpening: "Android detected · Opening Google Play...",
        androidFallback: "Didn't open automatically? Tap the green button below.",
        escapeBadge: 'Tap ⋯ above → "Open in Browser"',
        escapeTitle: (appName) => `${appName || "In-app browser"} blocks direct store downloads`,
        escapeStep1: 'Tap the <strong>⋯</strong> menu at the top right',
        escapeStep2: (storeName) => `Choose <strong>"Open in Browser"</strong> — ${storeName} will open automatically!`,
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
        openGooglePlay: "Google Play'de Aç",
        iosOpening: "iOS cihaz algılandı · App Store açılıyor...",
        iosFallback: "Otomatik açılmadıysa aşağıdaki yeşil butona dokun.",
        androidOpening: "Android cihaz algılandı · Google Play açılıyor...",
        androidFallback: "Otomatik açılmadıysa aşağıdaki yeşil butona dokun.",
        escapeBadge: 'Yukarıdaki ⋯ → "Tarayıcıda Aç"',
        escapeTitle: (appName) => `${appName ? appName + " içi tarayıcı" : "Uygulama içi tarayıcı"} doğrudan mağaza kurulumunu engelliyor`,
        escapeStep1: 'Sağ üstteki <strong>⋯</strong> menüsüne dokun',
        escapeStep2: (storeName) => `<strong>"Tarayıcıda Aç"</strong> seç — ${storeName} otomatik açılır!`,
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

  // Detect OS & in-app browsers (including iPadOS Macintosh UA & TikTok/IG WebViews)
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

  const isRealIOSBrowser = /Safari|CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
  const pageSource = (document.body && document.body.getAttribute("data-source")) || "";
  let isIOSWebView = detectedOS === "ios" && (Boolean(inAppName) || !isRealIOSBrowser);

  if (isIOSWebView && !inAppName) {
    if (pageSource === "tiktok") inAppName = "TikTok";
    else if (pageSource.startsWith("ig")) inAppName = "Instagram";
  }

  // TikTok blocks native store handoffs on BOTH Android (login wall / error) & iOS/iPadOS (error)
  let needsBrowserEscape = inAppName === "TikTok" || isIOSWebView;

  // QA simulation modes
  if (testMode === "ios") { detectedOS = "ios"; inAppName = ""; isIOSWebView = false; needsBrowserEscape = false; }
  if (testMode === "android") { detectedOS = "android"; inAppName = ""; isIOSWebView = false; needsBrowserEscape = false; }
  if (testMode === "ig_ios") { detectedOS = "ios"; inAppName = "Instagram"; isIOSWebView = true; needsBrowserEscape = true; }
  if (testMode === "tiktok_ipad" || testMode === "tiktok_ios") { detectedOS = "ios"; inAppName = "TikTok"; isIOSWebView = true; needsBrowserEscape = true; }
  if (testMode === "tiktok_android") { detectedOS = "android"; inAppName = "TikTok"; isIOSWebView = false; needsBrowserEscape = true; }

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
  const qrBlock = document.getElementById("indirQrBlock");

  let targetUrl = "";
  let targetStore = "";
  let storeDisplayName = "";
  let openingMsg = "";
  let fallbackMsg = "";

  if (detectedOS === "ios") {
    targetUrl = APP_STORE_URL;
    targetStore = "app_store";
    storeDisplayName = "App Store";
    openingMsg = T.iosOpening;
    fallbackMsg = T.iosFallback;
    if (actionsBox) actionsBox.classList.add("has-primary");
    if (btnAppStore) btnAppStore.classList.add("is-primary-store");
    if (labelAppStore) labelAppStore.textContent = T.openAppStore;
    if (qrBlock) qrBlock.hidden = true;
  } else if (detectedOS === "android") {
    targetUrl = GOOGLE_PLAY_URL;
    targetStore = "google_play";
    storeDisplayName = "Google Play";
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

  function bindCopyButton(btn) {
    if (!btn || !targetUrl) return;
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(targetUrl);
        btn.textContent = T.copiedBtn;
        if (window.BingoAnalytics) {
          window.BingoAnalytics.track("store_link_copy", { store: targetStore });
        }
      } catch {
        window.prompt(T.copyBtn, targetUrl);
      }
    });
  }

  bindCopyButton(copyBtn);

  function showBrowserEscapeGuide() {
    // 1. Add floating top-right pointer badge pointing straight to TikTok/IG ⋯ menu
    if (!document.getElementById("indirTopPointer")) {
      document.body.classList.add("has-top-pointer");
      const pointer = document.createElement("div");
      pointer.id = "indirTopPointer";
      pointer.className = "indir-top-pointer";
      pointer.innerHTML = `<span>${T.escapeBadge}</span><span class="indir-pointer-arrow" aria-hidden="true">↗</span>`;
      document.body.appendChild(pointer);
    }

    // 2. Render crisp 2-step escape guide right above the store buttons
    if (inAppTipBox) {
      inAppTipBox.classList.add("indir-escape-box");
      inAppTipBox.innerHTML = `
        <p class="indir-escape-title">${T.escapeTitle(inAppName)}</p>
        <ol class="indir-escape-steps">
          <li><span>1</span><div>${T.escapeStep1}</div></li>
          <li><span>2</span><div>${T.escapeStep2(storeDisplayName)}</div></li>
        </ol>
        <button class="indir-copy-btn" type="button" id="btnCopyStoreLinkDynamic">${T.copyBtn}</button>
      `;
      inAppTipBox.hidden = false;
      // Place guide prominently ABOVE the store buttons inside the card
      if (actionsBox && actionsBox.parentNode) {
        actionsBox.parentNode.insertBefore(inAppTipBox, actionsBox);
      }
      bindCopyButton(document.getElementById("btnCopyStoreLinkDynamic"));
    }

    // Soften the green highlight on store buttons when inside TikTok so user follows the 2-step guide first
    if (btnAppStore) btnAppStore.classList.remove("is-primary-store");
    if (btnGooglePlay) btnGooglePlay.classList.remove("is-primary-store");
    if (actionsBox) actionsBox.classList.remove("has-primary");
    if (statusBox) statusBox.hidden = true;
  }

  if (targetUrl && statusBox && statusText) {
    // Inside TikTok (Android & iOS/iPadOS) or iOS WKWebView:
    // Do NOT trap the user in a broken Play Web login wall or App Store "Operation cannot be completed" dialog.
    // Guide them cleanly to ⋯ -> "Open in Browser", where Chrome/Safari immediately opens the native store!
    if (needsBrowserEscape) {
      showBrowserEscapeGuide();
      return;
    }

    // Real mobile browser (Chrome / Safari): auto-redirect straight into the native Play Store / App Store!
    statusText.textContent = openingMsg;
    statusBox.hidden = false;

    if (!previewOnly) {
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
      }, 550);

      fallbackTimer = setTimeout(() => {
        if (!leftPage && !document.hidden) {
          statusText.textContent = fallbackMsg;
          statusBox.classList.add("is-ready");
        }
      }, 2200);
    }
  }
})();
