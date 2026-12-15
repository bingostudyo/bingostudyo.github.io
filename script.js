(() => {
  /**
   * Site bağlantı ve iletişim ayarları
   */
  const SITE_CONFIG = {
    appStoreUrl: "https://apps.apple.com/tr/app/bingo-tahmin-et/id6846684463",
    googlePlayUrl: "https://play.google.com/store/apps/details?id=com.bingo.tahminet",
    contactEmail: "nuhfinity@gmail.com",
    formEndpoint: "https://formsubmit.co/ajax/nuhfinity@gmail.com"
  };

  const isEn = (document.documentElement.lang || "tr").toLowerCase().startsWith("en");

  const COPY = isEn
    ? {
        invalidEmail: "Please enter a valid email address.",
        emptyMessage: "Please write your message.",
        sending: "Sending...",
        sendFallbackBtn: "Send",
        sentInline: "Your message has been sent! We'll get back to you soon.",
        sentToast: "Message sent successfully.",
        subject: "Bingo Studio Website Contact Form",
        mailtoSubject: "Bingo Studio Contact Form",
        mailtoFrom: "From",
        mailtoRedirect: (email) => `Opening your email app to message ${email}...`
      }
    : {
        invalidEmail: "Lütfen geçerli bir e-posta adresi gir.",
        emptyMessage: "Lütfen mesajını yaz.",
        sending: "Gönderiliyor...",
        sendFallbackBtn: "Gönder",
        sentInline: "Mesajın gönderildi! En kısa sürede dönüş yapacağız.",
        sentToast: "Mesajın başarıyla gönderildi.",
        subject: "Bingo Stüdyo Web Sitesi İletişim Formu",
        mailtoSubject: "Bingo Stüdyo İletişim Formu",
        mailtoFrom: "Gönderen",
        mailtoRedirect: (email) => `E-posta uygulaman üzerinden ${email} adresine yönlendiriliyorsun...`
      };

  // Toast helper
  const toastEl = document.getElementById("siteToast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3400);
  }

  // Store links sync
  document.querySelectorAll('[data-store="appstore"]').forEach((link) => {
    if (SITE_CONFIG.appStoreUrl) {
      link.setAttribute("href", SITE_CONFIG.appStoreUrl);
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
    }
  });

  document.querySelectorAll('[data-store="googleplay"]').forEach((link) => {
    if (SITE_CONFIG.googlePlayUrl) {
      link.setAttribute("href", SITE_CONFIG.googlePlayUrl);
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
    }
  });

  // FAQ accordion
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    const panel = item.querySelector(".faq-panel");
    if (!trigger || !panel) return;

    trigger.addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");

      faqItems.forEach((other) => {
        if (other !== item) {
          other.classList.remove("is-open");
          const otherTrigger = other.querySelector(".faq-trigger");
          const otherPanel = other.querySelector(".faq-panel");
          if (otherTrigger) otherTrigger.setAttribute("aria-expanded", "false");
          if (otherPanel) otherPanel.hidden = true;
        }
      });

      item.classList.toggle("is-open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
      panel.hidden = !willOpen;
    });
  });

  // Contact form (FormSubmit AJAX with mailto fallback)
  const form = document.getElementById("contactForm");
  const feedback = document.getElementById("formFeedback");

  if (form && feedback) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const emailInput = form.querySelector("#contactEmail");
      const messageInput = form.querySelector("#contactMessage");
      const submitBtn = form.querySelector('button[type="submit"]');

      const email = emailInput ? emailInput.value.trim() : "";
      const message = messageInput ? messageInput.value.trim() : "";

      feedback.className = "form-feedback";
      feedback.textContent = "";

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailValid) {
        feedback.textContent = COPY.invalidEmail;
        feedback.classList.add("is-error");
        if (emailInput) emailInput.focus();
        return;
      }

      if (message.length < 4) {
        feedback.textContent = COPY.emptyMessage;
        feedback.classList.add("is-error");
        if (messageInput) messageInput.focus();
        return;
      }

      const originalBtnText = submitBtn ? submitBtn.textContent : COPY.sendFallbackBtn;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = COPY.sending;
      }

      try {
        const response = await fetch(SITE_CONFIG.formEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify({
            email,
            message,
            _replyto: email,
            _subject: COPY.subject,
            _captcha: "false"
          })
        });

        if (!response.ok) {
          throw new Error("Submission failed");
        }

        form.reset();
        feedback.textContent = COPY.sentInline;
        feedback.classList.add("is-success");
        showToast(COPY.sentToast);
      } catch {
        const subject = encodeURIComponent(COPY.mailtoSubject);
        const body = encodeURIComponent(`${COPY.mailtoFrom}: ${email}\n\n${message}`);
        window.location.href = `mailto:${SITE_CONFIG.contactEmail}?subject=${subject}&body=${body}`;
        feedback.textContent = COPY.mailtoRedirect(SITE_CONFIG.contactEmail);
        feedback.classList.add("is-success");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      }
    });
  }

  // Screenshot Lightbox Gallery
  const lightbox = document.getElementById("shotLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  const shotButtons = Array.from(document.querySelectorAll("[data-lightbox-src]"));

  if (lightbox && lightboxImg && lightboxCaption && shotButtons.length > 0) {
    let activeIndex = 0;

    function renderShot(index) {
      activeIndex = (index + shotButtons.length) % shotButtons.length;
      const btn = shotButtons[activeIndex];
      const img = btn.querySelector("img");
      lightboxImg.src = btn.getAttribute("data-lightbox-src") || "";
      lightboxImg.alt = img ? img.alt : "";
      lightboxCaption.textContent = btn.getAttribute("data-lightbox-caption") || "";
    }

    function openLightbox(index) {
      renderShot(index);
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      if (lightboxClose) lightboxClose.focus();
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.style.overflow = "";
    }

    shotButtons.forEach((btn, idx) => {
      btn.addEventListener("click", () => openLightbox(idx));
    });

    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener("click", () => renderShot(activeIndex - 1));
    if (lightboxNext) lightboxNext.addEventListener("click", () => renderShot(activeIndex + 1));

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (event) => {
      if (lightbox.hidden) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") renderShot(activeIndex - 1);
      if (event.key === "ArrowRight") renderShot(activeIndex + 1);
    });
  }
})();
