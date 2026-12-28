(() => {
  const GAMES = {
    bingo: {
      appStoreUrl: "https://apps.apple.com/tr/app/bingo-tahmin-et/id6846684463",
      googlePlayUrl: "https://play.google.com/store/apps/details?id=com.bingo.tahminet",
      titleTr: "Bingo – Tahmin Et! İndir | Bingo Stüdyo",
      titleEn: "Bingo – Guess It! Download | Bingo Studio",
      headingEn: 'Bingo – <span class="accent-yellow">Guess It!</span>',
      subtitleEn: "Discover words, guess football stars, and test your knowledge."
    },
    atlas: {
      appStoreUrl: "https://apps.apple.com/tr/app/atlas-tahmin-et/id6852442898",
      googlePlayUrl: "https://play.google.com/store/apps/details?id=com.atlas.tahminet",
      titleTr: "Atlas – Tahmin Et! İndir | Bingo Stüdyo",
      titleEn: "Atlas – Guess It! Download | Bingo Studio",
      headingEn: 'Atlas – <span class="accent-yellow">Guess It!</span>',
      subtitleEn: "Learn countries, guess flags, and explore the world!"
    }
  };

  const gameKey = ((document.body && document.body.getAttribute("data-game")) || "bingo").toLowerCase();
  const game = GAMES[gameKey] || GAMES.bingo;

  const params = new URLSearchParams(window.location.search);
  const testMode = (params.get("test") || "").toLowerCase();
  const previewOnly = Boolean(testMode) || params.get("preview") === "1" || params.get("no-redirect") === "1";

  const langParam = (params.get("lang") || "").toLowerCase();
  const browserLang = (navigator.language || "tr").toLowerCase();
  const isEn = langParam === "en" || (langParam !== "tr" && !browserLang.startsWith("tr"));

  const T = isEn
    ? {
        title: game.titleEn,
        badge: gameKey === "atlas" ? "NEW · LIVE" : "LIVE · FREE",
        headingHtml: game.headingEn,
        subtitle: game.subtitleEn,
        qrText: "Scan with your phone camera to open the right store automatically!",
        backText: "← Website",
        homeHref: "../en/",
        openAppStore: "Open in App Store",
        openGooglePlay: "Open in Google Play",
        appStoreSoonBtn: "App Store (Soon)",
        atlasIosSoonStatus: "Atlas iOS (App Store) is coming very soon!",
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
        title: game.titleTr,
        badge: gameKey === "atlas" ? "YENİ · YAYINDA" : "YAYINDA · ÜCRETSİZ",
        headingHtml: "",
        subtitle: "",
        qrText: "Telefon kameranla okut, cihazına uygun mağaza otomatik açılsın!",
        backText: "← Web sitesi",
        homeHref: "../",
        openAppStore: "App Store'da Aç",
        openGooglePlay: "Google Play'de Aç",
        appStoreSoonBtn: "App Store (Yakında)",
        atlasIosSoonStatus: "Atlas iOS (App Store) sürümü çok yakında yayında!",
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
    if (titleEl && T.headingHtml) titleEl.innerHTML = T.headingHtml;
    if (subEl && T.subtitle) subEl.textContent = T.subtitle;
    if (qrEl) qrEl.textContent = T.qrText;
    if (backEl) {
      backEl.textContent = T.backText;
      backEl.setAttribute("href", T.homeHref);
    }
    if (homeEl) homeEl.setAttribute("href", T.homeHref);
  }

  // Detect OS & in-app browsers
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

  let needsBrowserEscape = inAppName === "TikTok" || isIOSWebView;

  // QA simulation modes
  if (testMode === "ios") { detectedOS = "ios"; inAppName = ""; isIOSWebView = false; needsBrowserEscape = false; }
  if (testMode === "android") { detectedOS = "android"; inAppName = ""; isIOSWebView = false; needsBrowserEscape = false; }
  if (testMode === "ig_ios") { detectedOS = "ios"; inAppName = "Instagram"; isIOSWebView = true; needsBrowserEscape = true; }
  if (testMode === "tiktok_ipad" || testMode === "tiktok_ios") { detectedOS = "ios"; inAppName = "TikTok"; isIOSWebView = true; needsBrowserEscape = true; }
  if (testMode === "tiktok_android") { detectedOS = "android"; inAppName = "TikTok"; isIOSWebView = false; needsBrowserEscape = true; }

  if (window.BingoAnalytics) {
    window.BingoAnalytics.track("indir_visit", {
      game: gameKey,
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
  const crossPromo = document.getElementById("atlasIosPromo");

  if (btnAppStore && !game.appStoreUrl) {
    btnAppStore.classList.add("is-soon-store");
    if (labelAppStore) labelAppStore.textContent = T.appStoreSoonBtn;
    btnAppStore.addEventListener("click", (e) => {
      e.preventDefault();
      if (statusBox && statusText) {
        statusText.textContent = T.atlasIosSoonStatus;
        statusBox.classList.add("is-ready");
        statusBox.hidden = false;
      }
    });
  }

  let targetUrl = "";
  let targetStore = "";
  let storeDisplayName = "";
  let openingMsg = "";
  let fallbackMsg = "";

  if (detectedOS === "ios") {
    if (game.appStoreUrl) {
      targetUrl = game.appStoreUrl;
      targetStore = "app_store";
      storeDisplayName = "App Store";
      openingMsg = T.iosOpening;
      fallbackMsg = T.iosFallback;
      if (actionsBox) actionsBox.classList.add("has-primary");
      if (btnAppStore) btnAppStore.classList.add("is-primary-store");
      if (labelAppStore) labelAppStore.textContent = T.openAppStore;
    } else {
      // Atlas on iOS before App Store release: show friendly notice + Bingo iOS cross-promo
      if (statusBox && statusText) {
        statusText.textContent = T.atlasIosSoonStatus;
        statusBox.classList.add("is-ready");
        statusBox.hidden = false;
      }
      if (crossPromo) crossPromo.hidden = false;
    }
    if (qrBlock) qrBlock.hidden = true;
  } else if (detectedOS === "android") {
    targetUrl = game.googlePlayUrl;
    targetStore = "google_play";
    storeDisplayName = "Google Play";
    openingMsg = T.androidOpening;
    fallbackMsg = T.androidFallback;
    if (actionsBox) actionsBox.classList.add("has-primary");
    if (btnGooglePlay) btnGooglePlay.classList.add("is-primary-store");
    if (labelGooglePlay) labelGooglePlay.textContent = T.openGooglePlay;
    if (qrBlock) qrBlock.hidden = true;
  } else {
    if (btnAppStore && game.appStoreUrl) btnAppStore.setAttribute("target", "_blank");
    if (btnGooglePlay) btnGooglePlay.setAttribute("target", "_blank");
  }

  function bindCopyButton(btn) {
    if (!btn || !targetUrl) return;
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(targetUrl);
        btn.textContent = T.copiedBtn;
        if (window.BingoAnalytics) {
          window.BingoAnalytics.track("store_link_copy", { game: gameKey, store: targetStore });
        }
      } catch {
        window.prompt(T.copyBtn, targetUrl);
      }
    });
  }

  bindCopyButton(copyBtn);

  function showBrowserEscapeGuide() {
    if (!document.getElementById("indirTopPointer")) {
      document.body.classList.add("has-top-pointer");
      const pointer = document.createElement("div");
      pointer.id = "indirTopPointer";
      pointer.className = "indir-top-pointer";
      pointer.innerHTML = `<span>${T.escapeBadge}</span><span class="indir-pointer-arrow" aria-hidden="true">↗</span>`;
      document.body.appendChild(pointer);
    }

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
      if (actionsBox && actionsBox.parentNode) {
        actionsBox.parentNode.insertBefore(inAppTipBox, actionsBox);
      }
      bindCopyButton(document.getElementById("btnCopyStoreLinkDynamic"));
    }

    if (btnAppStore) btnAppStore.classList.remove("is-primary-store");
    if (btnGooglePlay) btnGooglePlay.classList.remove("is-primary-store");
    if (actionsBox) actionsBox.classList.remove("has-primary");
    if (statusBox) statusBox.hidden = true;
  }

  if (targetUrl && statusBox && statusText) {
    if (needsBrowserEscape) {
      showBrowserEscapeGuide();
      return;
    }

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
            game: gameKey,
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
