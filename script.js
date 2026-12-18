/**
 * ============================================================================
 * GUJARATI WEDDING DIGITAL INVITATION — PURE LOGIC & INTERACTIVE CONTROLLER
 * ============================================================================
 * Pure helper functions are defined first and optionally exported for Node tests
 * without affecting plain-browser <script src="script.js"> execution.
 */

(function (root) {
  "use strict";

  /* --------------------------------------------------------------------------
     1. PURE HELPER FUNCTIONS (TESTABLE WITHOUT DOM)
     -------------------------------------------------------------------------- */

  function sanitizePhoneDigits(phone) {
    return String(phone || "").replace(/\D/g, "");
  }

  function getEnabledEvents(config) {
    if (!config || !Array.isArray(config.events)) {
      return [];
    }
    return config.events.filter(function (ev) {
      return ev && ev.enabled !== false;
    });
  }

  function calculateCountdown(targetISO, nowMs) {
    var currentMs = typeof nowMs === "number" ? nowMs : Date.now();
    var targetMs = Date.parse(targetISO);

    if (!Number.isFinite(targetMs)) {
      return {
        valid: false,
        passed: false,
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
      };
    }

    var diff = targetMs - currentMs;
    if (diff <= 0) {
      return {
        valid: true,
        passed: true,
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
      };
    }

    var totalSeconds = Math.floor(diff / 1000);
    var days = Math.floor(totalSeconds / 86400);
    var hours = Math.floor((totalSeconds % 86400) / 3600);
    var minutes = Math.floor((totalSeconds % 3600) / 60);
    var seconds = totalSeconds % 60;

    return {
      valid: true,
      passed: false,
      days: days,
      hours: hours,
      minutes: minutes,
      seconds: seconds,
    };
  }

  function padTwo(num) {
    var n = Math.max(0, Math.floor(Number(num) || 0));
    return n < 10 ? "0" + n : String(n);
  }

  function clamp01(value) {
    var n = Number(value);
    if (!Number.isFinite(n)) {
      return 0;
    }
    if (n <= 0) return 0;
    if (n >= 1) return 1;
    return n;
  }

  function computeScrollRatio(scrollY, scrollHeight, innerHeight) {
    var maxScroll = Number(scrollHeight) - Number(innerHeight);
    if (!Number.isFinite(maxScroll) || maxScroll <= 0) {
      return 0;
    }
    return clamp01(Number(scrollY) / maxScroll);
  }

  function computeTimelineProgress(rectTop, rectHeight, viewportHeight) {
    var height = Number(rectHeight);
    var vh = Number(viewportHeight);
    var top = Number(rectTop);
    if (!Number.isFinite(height) || height <= 0 || !Number.isFinite(vh) || !Number.isFinite(top)) {
      return 0;
    }
    var triggerAnchor = vh * 0.68;
    return clamp01((triggerAnchor - top) / height);
  }

  function resolveAnimationConfig(config, prefersReducedMotion) {
    var reduced = Boolean(prefersReducedMotion);
    var anim = (config && config.animations) || {};
    return {
      reduced: reduced,
      petals: !reduced && anim.petals !== false,
      doorReveal: !reduced && anim.doorReveal !== false,
      burstOnOpen: !reduced && anim.burstOnOpen !== false,
    };
  }

  function escapeICS(value) {
    return String(value || "")
      .replace(/\\/g, "\\\\")
      .replace(/\r\n|\r|\n/g, "\\n")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,");
  }

  function formatICSDateUTC(isoString) {
    var ms = Date.parse(isoString);
    if (!Number.isFinite(ms)) {
      return "";
    }
    var d = new Date(ms);
    return (
      d.getUTCFullYear() +
      padTwo(d.getUTCMonth() + 1) +
      padTwo(d.getUTCDate()) +
      "T" +
      padTwo(d.getUTCHours()) +
      padTwo(d.getUTCMinutes()) +
      padTwo(d.getUTCSeconds()) +
      "Z"
    );
  }

  function generateICS(eventObj, config, nowDate) {
    var cal = (eventObj && eventObj.calendar) || {};
    var startISO = cal.startISO || (config && config.weddingDateISO) || "";
    var startMs = Date.parse(startISO);
    var endISO =
      cal.endISO ||
      (Number.isFinite(startMs)
        ? new Date(startMs + 3 * 3600 * 1000).toISOString()
        : startISO);

    var dtStart = formatICSDateUTC(startISO);
    var dtEnd = formatICSDateUTC(endISO);
    var dtStamp = formatICSDateUTC(
      (nowDate instanceof Date ? nowDate : new Date()).toISOString()
    );

    var couple = (config && config.couple) || {};
    var summary =
      cal.title ||
      (eventObj && eventObj.name
        ? eventObj.name + " — " + (couple.monogram || "Wedding")
        : "Wedding Celebration");
    var location =
      cal.location ||
      [eventObj && eventObj.venue, eventObj && eventObj.address]
        .filter(Boolean)
        .join(", ");
    var description =
      cal.description ||
      "Celebrating " + (couple.groom || "") + " & " + (couple.bride || "");
    var uidBase = (eventObj && eventObj.id ? eventObj.id : "wedding-event")
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-");

    var lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Gujarati Wedding Digital Invitation//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:" + uidBase + "-" + (dtStart || "invite") + "@wedding-invite",
      "DTSTAMP:" + dtStamp,
      "DTSTART:" + dtStart,
      "DTEND:" + dtEnd,
      "SUMMARY:" + escapeICS(summary),
      "LOCATION:" + escapeICS(location),
      "DESCRIPTION:" + escapeICS(description),
      "END:VEVENT",
      "END:VCALENDAR",
    ];

    return lines.join("\r\n") + "\r\n";
  }

  function buildWhatsAppRsvpMessage(payload, config) {
    var couple = (config && config.couple) || {};
    var blessing = (config && config.blessing) || "|| Shree Ganeshay Namah ||";
    var guestName = String((payload && payload.guestName) || "").trim();
    var attending = Boolean(payload && payload.attending);
    var guestCount = Number(payload && payload.guestCount) || 1;
    var selectedEvents = Array.isArray(payload && payload.selectedEvents)
      ? payload.selectedEvents.filter(Boolean)
      : [];
    var blessingMessage = String(
      (payload && payload.blessingMessage) || ""
    ).trim();

    var lines = [
      blessing,
      "Wedding RSVP for " +
        (couple.groomFirst || "Groom") +
        " & " +
        (couple.brideFirst || "Bride") +
        (couple.hashtag ? " (" + couple.hashtag + ")" : ""),
      "",
      "Guest Name: " + guestName,
      "Response: " +
        (attending ? "Joyfully Attending" : "Regretfully Declining"),
    ];

    if (attending) {
      lines.push(
        "Number of Guests: " +
          guestCount +
          (guestCount === 1 ? " Guest" : " Guests")
      );
      lines.push(
        "Ceremonies: " +
          (selectedEvents.length > 0
            ? selectedEvents.join(", ")
            : "To be confirmed")
      );
    }

    if (blessingMessage) {
      lines.push("Blessings / Note: " + blessingMessage);
    }

    return lines.join("\n");
  }

  function buildWhatsAppUrl(phoneNumber, message) {
    var digits = sanitizePhoneDigits(phoneNumber);
    var encoded = encodeURIComponent(String(message || ""));
    return "https://wa.me/" + digits + "?text=" + encoded;
  }

  var pureExports = {
    sanitizePhoneDigits: sanitizePhoneDigits,
    getEnabledEvents: getEnabledEvents,
    calculateCountdown: calculateCountdown,
    padTwo: padTwo,
    clamp01: clamp01,
    computeScrollRatio: computeScrollRatio,
    computeTimelineProgress: computeTimelineProgress,
    resolveAnimationConfig: resolveAnimationConfig,
    escapeICS: escapeICS,
    formatICSDateUTC: formatICSDateUTC,
    generateICS: generateICS,
    buildWhatsAppRsvpMessage: buildWhatsAppRsvpMessage,
    buildWhatsAppUrl: buildWhatsAppUrl,
  };

  root.__WEDDING_LOGIC__ = pureExports;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = pureExports;
  }

  if (typeof document === "undefined") {
    return;
  }

  /* --------------------------------------------------------------------------
     2. BESPOKE INSTANT-PREVIEW ROYAL ART CARDS (INLINE SVG + CSS)
     -------------------------------------------------------------------------- */

  var SVG_NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        if (attrs[key] !== undefined && attrs[key] !== null) {
          node.setAttribute(key, String(attrs[key]));
        }
      });
    }
    if (text !== undefined && text !== null) {
      node.textContent = String(text);
    }
    return node;
  }

  function svgMarkupNode(markup, className) {
    var wrapper = document.createElement("div");
    wrapper.innerHTML = markup.trim();
    var svg = wrapper.firstElementChild;
    if (svg && className) {
      svg.setAttribute("class", className);
    }
    return svg;
  }

  function createHeroArtElement(config) {
    var couple = (config && config.couple) || {};
    var heroMeta = (config && config.photos && config.photos.hero) || {};

    var card = el("div", { class: "art-card art-hero" });
    var svg = svgMarkupNode(
      '<svg viewBox="0 0 240 210" fill="none" xmlns="' +
        SVG_NS +
        '" aria-hidden="true">' +
        '<path d="M120 18c16 14 28 24 52 34 10 4 18 14 18 26v98H50V78c0-12 8-22 18-26 24-10 36-20 52-34Z" stroke="#C59B43" stroke-width="1.3" fill="rgba(255,253,248,0.45)"/>' +
        '<path d="M120 30c13 12 24 20 43 29 7 3 13 11 13 20v85H64V79c0-9 6-17 13-20 19-9 30-17 43-29Z" stroke="#7B1E2B" stroke-opacity="0.32" stroke-width="1"/>' +
        '<circle cx="120" cy="108" r="44" stroke="#C59B43" stroke-width="1.1" stroke-dasharray="3 4"/>' +
        '<circle cx="120" cy="108" r="35" stroke="#7B1E2B" stroke-opacity="0.35" stroke-width="1"/>' +
        '<path d="M120 52c4 7 7 12 7 17a7 7 0 1 1-14 0c0-5 3-10 7-17Z" stroke="#C59B43" stroke-width="1.2" fill="rgba(197,155,67,0.16)"/>' +
        '<path d="M111 68c-6-2-12 0-14 4 4 3 9 3 14 1M129 68c6-2 12 0 14 4-4 3-9 3-14 1" stroke="#C59B43" stroke-width="1.1" stroke-linecap="round"/>' +
        '<path d="M84 176h72" stroke="#C59B43" stroke-width="1.1" stroke-linecap="round"/>' +
        '<circle cx="120" cy="176" r="2.6" fill="#7B1E2B"/>' +
        "</svg>",
      "art-svg"
    );
    card.appendChild(svg);

    card.appendChild(
      el("div", { class: "art-hero-monogram" }, couple.monogram || "A & D")
    );
    card.appendChild(
      el("div", { class: "art-hero-label" }, heroMeta.label || "Shubh Vivah")
    );
    card.appendChild(
      el(
        "div",
        { class: "art-hero-sublabel" },
        heroMeta.sublabel || couple.dateSummary || "14 February 2027"
      )
    );
    return card;
  }

  function getGallerySvgByTheme(theme) {
    switch (theme) {
      case "first-meet":
        return (
          '<svg viewBox="0 0 180 180" fill="none" xmlns="' +
          SVG_NS +
          '" aria-hidden="true">' +
          '<path d="M36 146V82c0-28 24-50 54-50s54 22 54 50v64" stroke="#C59B43" stroke-width="1.4"/>' +
          '<circle cx="76" cy="96" r="20" stroke="#7B1E2B" stroke-width="1.4" fill="rgba(123,30,43,0.06)"/>' +
          '<circle cx="104" cy="96" r="20" stroke="#C59B43" stroke-width="1.4" fill="rgba(197,155,67,0.08)"/>' +
          '<path d="M90 48c4 6 6 10 6 14a6 6 0 1 1-12 0c0-4 2-8 6-14Z" stroke="#7B1E2B" stroke-width="1.2"/>' +
          '<path d="M52 146h76" stroke="#C59B43" stroke-width="1.2" stroke-linecap="round"/>' +
          "</svg>"
        );
      case "ring-ceremony":
        return (
          '<svg viewBox="0 0 180 180" fill="none" xmlns="' +
          SVG_NS +
          '" aria-hidden="true">' +
          '<circle cx="90" cy="90" r="54" stroke="#C59B43" stroke-width="1.1" stroke-dasharray="3 4"/>' +
          '<circle cx="78" cy="96" r="22" stroke="#C59B43" stroke-width="2"/>' +
          '<circle cx="104" cy="96" r="22" stroke="#7B1E2B" stroke-width="1.8"/>' +
          '<path d="M78 64l6 8-6 8-6-8 6-8Z" fill="#C59B43" fill-opacity="0.3" stroke="#C59B43" stroke-width="1.2"/>' +
          '<path d="M90 30v12M90 138v12M30 90h12M138 90h12" stroke="#C59B43" stroke-width="1.2" stroke-linecap="round"/>' +
          "</svg>"
        );
      case "sunset":
        return (
          '<svg viewBox="0 0 180 180" fill="none" xmlns="' +
          SVG_NS +
          '" aria-hidden="true">' +
          '<circle cx="90" cy="84" r="28" fill="#D49B27" fill-opacity="0.28" stroke="#C59B43" stroke-width="1.4"/>' +
          '<path d="M26 116c18-10 38-10 56 0 22 12 46 12 72 0" stroke="#7B1E2B" stroke-opacity="0.55" stroke-width="1.4" stroke-linecap="round"/>' +
          '<path d="M36 132c20-8 38-8 54 0 20 9 38 9 54 0" stroke="#C59B43" stroke-width="1.2" stroke-linecap="round"/>' +
          '<path d="M44 148V82c0-26 20-44 46-44s46 18 46 44v66" stroke="#7B1E2B" stroke-opacity="0.38" stroke-width="1.2"/>' +
          "</svg>"
        );
      case "blessing":
        return (
          '<svg viewBox="0 0 180 180" fill="none" xmlns="' +
          SVG_NS +
          '" aria-hidden="true">' +
          '<path d="M32 48c18 14 38 14 58 0 20 14 40 14 58 0" stroke="#7B1E2B" stroke-width="1.4" stroke-linecap="round"/>' +
          '<path d="M68 124c0-16 10-26 22-26s22 10 22 26c0 12-10 20-22 20s-22-8-22-20Z" stroke="#C59B43" stroke-width="1.6" fill="rgba(197,155,67,0.12)"/>' +
          '<path d="M77 98h26l-4-12H81l-4 12Z" stroke="#7B1E2B" stroke-width="1.3"/>' +
          '<path d="M90 66c5 6 7 12 7 18H83c0-6 2-12 7-18Z" stroke="#7B1E2B" stroke-width="1.2" fill="rgba(123,30,43,0.12)"/>' +
          '<path d="M74 86c-6-6-12-7-16-4 2 5 7 9 14 9M106 86c6-6 12-7 16-4-2 5-7 9-14 9" stroke="#C59B43" stroke-width="1.2" stroke-linecap="round"/>' +
          "</svg>"
        );
      case "mehndi":
        return (
          '<svg viewBox="0 0 180 180" fill="none" xmlns="' +
          SVG_NS +
          '" aria-hidden="true">' +
          '<path d="M90 38c24 0 42 18 42 44 0 32-26 52-42 62-16-10-42-30-42-62 0-26 18-44 42-44Z" stroke="#C59B43" stroke-width="1.4" fill="rgba(212,155,39,0.08)"/>' +
          '<path d="M90 56c12 8 18 20 18 32 0 16-10 28-18 34-8-6-18-18-18-34 0-12 6-24 18-32Z" stroke="#7B1E2B" stroke-opacity="0.6" stroke-width="1.3"/>' +
          '<circle cx="90" cy="88" r="6" stroke="#C59B43" stroke-width="1.4"/>' +
          '<circle cx="62" cy="64" r="3" fill="#C59B43"/>' +
          '<circle cx="118" cy="64" r="3" fill="#C59B43"/>' +
          "</svg>"
        );
      default:
        return (
          '<svg viewBox="0 0 180 180" fill="none" xmlns="' +
          SVG_NS +
          '" aria-hidden="true">' +
          '<circle cx="90" cy="88" r="46" stroke="#F2D694" stroke-width="1.2" stroke-dasharray="3 4"/>' +
          '<circle cx="90" cy="88" r="36" stroke="#F2D694" stroke-width="1.3"/>' +
          '<path d="M90 32l5 10-5 10-5-10 5-10Z" fill="#F2D694"/>' +
          '<path d="M56 144h68" stroke="#F2D694" stroke-width="1.1" stroke-linecap="round"/>' +
          "</svg>"
        );
    }
  }

  function createGalleryArtElement(item, config) {
    var theme = (item && item.artTheme) || "first-meet";
    var card = el("div", { class: "art-card art-theme-" + theme });
    var svg = svgMarkupNode(getGallerySvgByTheme(theme), "art-svg");
    card.appendChild(svg);

    var themeLabels = {
      "first-meet": "Chapter I · Mulakat",
      "ring-ceremony": "Chapter II · Sagai",
      sunset: "Chapter III · Sandhya",
      blessing: "Chapter IV · Ashish",
      mehndi: "Chapter V · Mehndi",
    };

    if (theme === "save-date") {
      var monogram = (config && config.couple && config.couple.monogram) || "A & D";
      card.appendChild(el("div", { class: "art-card-badge" }, monogram));
    } else {
      card.appendChild(
        el(
          "div",
          { class: "art-card-badge" },
          themeLabels[theme] || (item && item.subtitle) || "Keepsake"
        )
      );
    }
    return card;
  }

  function createResilientMediaNode(item, config, isHero) {
    var src = item && typeof item.src === "string" ? item.src.trim() : "";
    var fallbackBuilder = function () {
      return isHero
        ? createHeroArtElement(config)
        : createGalleryArtElement(item, config);
    };

    if (!src) {
      return fallbackBuilder();
    }

    var img = el("img", {
      src: src,
      alt: (item && item.alt) || (item && item.title) || "Wedding memory",
      referrerpolicy: "no-referrer",
      loading: isHero ? "eager" : "lazy",
    });

    img.addEventListener("error", function () {
      if (img.parentNode) {
        img.parentNode.replaceChild(fallbackBuilder(), img);
      }
    });

    return img;
  }

  /* --------------------------------------------------------------------------
     3. BROWSER INTERACTIVE INITIALIZATION
     -------------------------------------------------------------------------- */

  document.addEventListener("DOMContentLoaded", function () {
    var config = root.WEDDING_CONFIG || {};
    var couple = config.couple || {};
    var enabledEvents = getEnabledEvents(config);

    var prefersReduced = Boolean(
      root.matchMedia &&
        root.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
    var animState = resolveAnimationConfig(config, prefersReduced);

    // Core Elements
    var coverOverlay = document.getElementById("cover-overlay");
    var openInviteBtn = document.getElementById("open-invite-btn");
    var mainContent = document.getElementById("main-content");
    var toastEl = document.getElementById("toast");
    var toastTimer = null;

    var scrollProgressBar = document.getElementById("scroll-progress-bar");
    var petalsCanvas = document.getElementById("petals-canvas");
    var burstCanvas = document.getElementById("burst-canvas");
    var petalToggleBtn = document.getElementById("petal-toggle-btn");
    var heroParallaxFrame = document.getElementById("hero-parallax-frame");
    var heroFloralLeft = document.querySelector(".hero-floral-left");
    var heroFloralRight = document.querySelector(".hero-floral-right");

    function showToast(message) {
      if (!toastEl) {
        return;
      }
      toastEl.textContent = message;
      toastEl.hidden = false;
      if (toastTimer) {
        clearTimeout(toastTimer);
      }
      toastTimer = setTimeout(function () {
        toastEl.hidden = true;
      }, 2800);
    }

    // Bind scalar fields safely
    var bindMap = {
      blessing: config.blessing || "|| Shree Ganeshay Namah ||",
      groom: couple.groom || "Aarav Patel",
      bride: couple.bride || "Diya Shah",
      groomFirst: couple.groomFirst || "Aarav",
      brideFirst: couple.brideFirst || "Diya",
      monogram: couple.monogram || "A & D",
      hashtag: couple.hashtag || "#AaravWedsDiya",
      city: couple.city || "Gandhidham, Gujarat",
      dateSummary: couple.dateSummary || "Sunday, 14 February 2027",
    };

    document.querySelectorAll("[data-bind]").forEach(function (node) {
      var key = node.getAttribute("data-bind");
      if (key && Object.prototype.hasOwnProperty.call(bindMap, key)) {
        node.textContent = bindMap[key];
      }
    });

    /* ------------------------------------------------------------------------
       A. OPENING SHIMMER & CELEBRATION BURST CANVAS (#burst-canvas)
       ------------------------------------------------------------------------ */
    var burstCtx = burstCanvas ? burstCanvas.getContext("2d") : null;
    var burstParticles = [];
    var burstRafId = null;
    var burstLastTs = 0;

    function resizeBurstCanvas() {
      if (!burstCanvas || !burstCtx) return;
      var dpr = Math.min(root.devicePixelRatio || 1, 2);
      var w = root.innerWidth || 360;
      var h = root.innerHeight || 640;
      burstCanvas.width = Math.round(w * dpr);
      burstCanvas.height = Math.round(h * dpr);
      burstCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function stepBurst(ts) {
      if (!burstCtx || !burstCanvas) {
        burstRafId = null;
        return;
      }
      if (!burstLastTs) burstLastTs = ts;
      var dt = Math.min((ts - burstLastTs) / 1000, 0.05);
      burstLastTs = ts;

      var w = root.innerWidth || 360;
      var h = root.innerHeight || 640;
      burstCtx.clearRect(0, 0, w, h);

      var alive = [];
      for (var i = 0; i < burstParticles.length; i++) {
        var p = burstParticles[i];
        p.age += dt;
        if (p.age >= p.life) continue;

        p.vx *= 1 - p.drag * dt;
        p.vy = p.vy * (1 - p.drag * dt) + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vRot * dt;

        var progress = p.age / p.life;
        var alpha = progress < 0.15 ? progress / 0.15 : 1 - (progress - 0.15) / 0.85;
        alpha = Math.max(0, Math.min(1, alpha)) * p.maxAlpha;

        burstCtx.save();
        burstCtx.translate(p.x, p.y);
        burstCtx.rotate(p.rot);
        burstCtx.globalAlpha = alpha;
        burstCtx.fillStyle = p.color;

        if (p.kind === "sparkle") {
          var s = p.size;
          burstCtx.beginPath();
          burstCtx.moveTo(0, -s);
          burstCtx.lineTo(s * 0.45, 0);
          burstCtx.lineTo(0, s);
          burstCtx.lineTo(-s * 0.45, 0);
          burstCtx.closePath();
          burstCtx.fill();
        } else {
          burstCtx.beginPath();
          burstCtx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
          burstCtx.fill();
        }
        burstCtx.restore();

        alive.push(p);
      }

      burstParticles = alive;
      if (burstParticles.length > 0 && !document.hidden) {
        burstRafId = root.requestAnimationFrame(stepBurst);
      } else {
        burstCtx.clearRect(0, 0, w, h);
        burstRafId = null;
        burstLastTs = 0;
      }
    }

    function fireBurst(originX, originY, count) {
      if (prefersReduced || !burstCanvas || !burstCtx) {
        return;
      }
      resizeBurstCanvas();
      var palette = ["#C59B43", "#E8C773", "#D49B27", "#7B1E2B", "#E49BA3", "#FFF7DF"];
      var total = count || 36;
      for (var i = 0; i < total; i++) {
        var angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.45;
        var speed = 95 + Math.random() * 220;
        var isSparkle = i % 3 === 0;
        burstParticles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (65 + Math.random() * 55),
          gravity: isSparkle ? 140 : 195,
          drag: 1.5 + Math.random() * 0.7,
          size: isSparkle ? 2.5 + Math.random() * 2.5 : 3.2 + Math.random() * 3.4,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 5.2,
          age: 0,
          life: 1.65 + Math.random() * 0.95,
          maxAlpha: isSparkle ? 0.9 : 0.78,
          color: palette[i % palette.length],
          kind: isSparkle ? "sparkle" : "petal",
        });
      }
      if (!burstRafId) {
        burstLastTs = 0;
        burstRafId = root.requestAnimationFrame(stepBurst);
      }
    }

    /* ------------------------------------------------------------------------
       B. GENTLE AMBIENT FLOATING PETALS CANVAS & TOGGLE (#petals-canvas)
       ------------------------------------------------------------------------ */
    var petalsCtx = petalsCanvas ? petalsCanvas.getContext("2d") : null;
    var ambientPetals = [];
    var petalsRafId = null;
    var petalsLastTs = 0;
    var petalsUserPaused = false;
    var petalsStarted = false;

    function syncPetalToggleUI() {
      if (!petalToggleBtn) return;
      if (!animState.petals) {
        petalToggleBtn.hidden = true;
        return;
      }
      var active = !petalsUserPaused;
      petalToggleBtn.hidden = false;
      petalToggleBtn.setAttribute("aria-pressed", active ? "true" : "false");
      petalToggleBtn.setAttribute(
        "aria-label",
        active ? "Pause falling petals" : "Resume falling petals"
      );
      if (petalsCanvas) {
        petalsCanvas.classList.toggle("is-paused", !active);
      }
    }

    function createAmbientPetal(startAtTop) {
      var w = root.innerWidth || 390;
      var h = root.innerHeight || 760;
      var colors = [
        "rgba(212, 155, 39, 0.72)", // Marigold gold
        "rgba(197, 155, 67, 0.62)", // Antique gold
        "rgba(216, 138, 146, 0.55)", // Soft rose
        "rgba(255, 250, 236, 0.78)", // Delicate ivory
      ];
      return {
        x: Math.random() * w,
        y: startAtTop ? -12 - Math.random() * 60 : Math.random() * h,
        vy: 18 + Math.random() * 20,
        swayAmp: 12 + Math.random() * 18,
        swayFreq: 0.7 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.9,
        rx: 2.6 + Math.random() * 2.8,
        ry: 1.5 + Math.random() * 1.7,
        color: colors[Math.floor(Math.random() * colors.length)],
      };
    }

    function initAmbientPetalPool() {
      var targetCount = (root.innerWidth || 390) < 600 ? 15 : 24;
      ambientPetals = [];
      for (var i = 0; i < targetCount; i++) {
        ambientPetals.push(createAmbientPetal(false));
      }
    }

    function resizePetalsCanvas() {
      if (!petalsCanvas || !petalsCtx) return;
      var dpr = Math.min(root.devicePixelRatio || 1, 2);
      var w = root.innerWidth || 390;
      var h = root.innerHeight || 760;
      petalsCanvas.width = Math.round(w * dpr);
      petalsCanvas.height = Math.round(h * dpr);
      petalsCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var desired = w < 600 ? 15 : 24;
      while (ambientPetals.length > desired) {
        ambientPetals.pop();
      }
      while (ambientPetals.length < desired) {
        ambientPetals.push(createAmbientPetal(false));
      }
    }

    function stepPetals(ts) {
      if (
        !petalsCtx ||
        !petalsCanvas ||
        !animState.petals ||
        petalsUserPaused ||
        document.hidden
      ) {
        petalsRafId = null;
        petalsLastTs = 0;
        return;
      }

      if (!petalsLastTs) petalsLastTs = ts;
      var dt = Math.min((ts - petalsLastTs) / 1000, 0.05);
      petalsLastTs = ts;

      var w = root.innerWidth || 390;
      var h = root.innerHeight || 760;
      petalsCtx.clearRect(0, 0, w, h);

      var timeSec = ts / 1000;
      for (var i = 0; i < ambientPetals.length; i++) {
        var p = ambientPetals[i];
        p.y += p.vy * dt;
        p.rot += p.vRot * dt;
        var drawX = p.x + Math.sin(timeSec * p.swayFreq + p.phase) * p.swayAmp;

        if (p.y > h + 18) {
          ambientPetals[i] = createAmbientPetal(true);
          continue;
        }

        petalsCtx.save();
        petalsCtx.translate(drawX, p.y);
        petalsCtx.rotate(p.rot);
        petalsCtx.fillStyle = p.color;
        petalsCtx.beginPath();
        petalsCtx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
        petalsCtx.fill();
        petalsCtx.restore();
      }

      petalsRafId = root.requestAnimationFrame(stepPetals);
    }

    function startAmbientPetalsIfEnabled() {
      syncPetalToggleUI();
      if (!animState.petals || petalsUserPaused || document.hidden || !petalsCanvas || !petalsCtx) {
        return;
      }
      if (!petalsStarted) {
        petalsStarted = true;
        initAmbientPetalPool();
      }
      resizePetalsCanvas();
      if (!petalsRafId) {
        petalsLastTs = 0;
        petalsRafId = root.requestAnimationFrame(stepPetals);
      }
    }

    function stopAmbientPetals() {
      if (petalsRafId) {
        root.cancelAnimationFrame(petalsRafId);
        petalsRafId = null;
      }
      petalsLastTs = 0;
    }

    syncPetalToggleUI();
    if (petalToggleBtn) {
      petalToggleBtn.addEventListener("click", function () {
        if (!animState.petals) return;
        petalsUserPaused = !petalsUserPaused;
        syncPetalToggleUI();
        if (petalsUserPaused) {
          stopAmbientPetals();
          if (petalsCtx && petalsCanvas) {
            petalsCtx.clearRect(0, 0, root.innerWidth || 390, root.innerHeight || 760);
          }
          showToast("Ambient petals paused");
        } else {
          startAmbientPetalsIfEnabled();
          showToast("Ambient petals resumed");
        }
      });
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stopAmbientPetals();
      } else if (petalsStarted && !petalsUserPaused) {
        startAmbientPetalsIfEnabled();
      }
    });

    /* ------------------------------------------------------------------------
       C. COVER SPLIT-DOOR OVERLAY & HERO CHOREOGRAPHED STAGGER
       ------------------------------------------------------------------------ */
    var searchParams = new URLSearchParams(root.location ? root.location.search : "");
    var autoStart = searchParams.get("autostart") === "1";
    var isOpeningCover = false;

    function finishCoverClose(focusMain) {
      if (coverOverlay) {
        coverOverlay.style.display = "none";
        coverOverlay.hidden = true;
      }
      document.body.classList.remove("is-cover-open");
      document.documentElement.classList.add("is-hero-revealed");
      if (focusMain && mainContent) {
        mainContent.setAttribute("tabindex", "-1");
        mainContent.focus({ preventScroll: true });
      }
    }

    function openCover(immediate) {
      if (!coverOverlay || coverOverlay.hidden || isOpeningCover) {
        return;
      }
      isOpeningCover = true;
      document.body.classList.remove("is-cover-open");

      if (immediate || !animState.doorReveal) {
        if (!immediate && animState.burstOnOpen) {
          fireBurst((root.innerWidth || 390) / 2, (root.innerHeight || 640) / 2, 34);
        }
        startAmbientPetalsIfEnabled();
        finishCoverClose(!immediate);
        return;
      }

      // Phase 1: Wax seal & central arch card dissolve gracefully
      coverOverlay.classList.add("is-sealing");

      setTimeout(function () {
        // Phase 2: Royal ivory & gold arch doors glide apart + shimmer burst + hero stagger
        coverOverlay.classList.add("is-doors-parting");
        document.documentElement.classList.add("is-hero-revealed");

        if (animState.burstOnOpen) {
          fireBurst((root.innerWidth || 390) / 2, (root.innerHeight || 640) / 2, 42);
        }
        startAmbientPetalsIfEnabled();
      }, 240);

      setTimeout(function () {
        // Phase 3: Permanently hide overlay after door transition completes (~1.1s)
        finishCoverClose(true);
      }, 1360);
    }

    if (autoStart) {
      document.documentElement.classList.add("is-hero-revealed");
      openCover(true);
    } else if (coverOverlay && !coverOverlay.hidden) {
      if (!prefersReduced) {
        document.documentElement.classList.add("has-hero-stagger");
      } else {
        document.documentElement.classList.add("is-hero-revealed");
      }
      document.body.classList.add("is-cover-open");
      if (openInviteBtn) {
        openInviteBtn.addEventListener("click", function () {
          openCover(false);
        });
      }
    } else {
      document.documentElement.classList.add("is-hero-revealed");
      startAmbientPetalsIfEnabled();
    }

    // Hero Portrait Frame
    var heroMediaFrame = document.getElementById("hero-media-frame");
    if (heroMediaFrame) {
      heroMediaFrame.innerHTML = "";
      var heroPhotoCfg = (config.photos && config.photos.hero) || {};
      heroMediaFrame.appendChild(createResilientMediaNode(heroPhotoCfg, config, true));
    }

    // Calendar Download Helper
    function downloadEventICS(eventObj) {
      if (!eventObj) {
        return;
      }
      var icsContent = generateICS(eventObj, config, new Date());
      var blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      var safeId = String(eventObj.id || "wedding-event")
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, "-");
      a.href = url;
      a.download = safeId + ".ics";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
      showToast("Calendar invite downloaded!");
    }

    var heroAddLaganBtn = document.getElementById("hero-add-lagan-btn");
    if (heroAddLaganBtn) {
      heroAddLaganBtn.addEventListener("click", function () {
        var laganEvent =
          enabledEvents.find(function (ev) {
            return ev.id === "lagan";
          }) || enabledEvents[0];
        if (laganEvent) {
          downloadEventICS(laganEvent);
        }
      });
    }

    /* ------------------------------------------------------------------------
       D. LIVE COUNTDOWN TIMER WITH CHANGING-DIGIT TICK ANIMATION
       ------------------------------------------------------------------------ */
    var cdDays = document.getElementById("cd-days");
    var cdHours = document.getElementById("cd-hours");
    var cdMinutes = document.getElementById("cd-minutes");
    var cdSeconds = document.getElementById("cd-seconds");
    var cdCelebration = document.getElementById("countdown-celebration");
    var cdGrid = document.getElementById("countdown-grid");

    var lastCountdownText = {
      days: null,
      hours: null,
      minutes: null,
      seconds: null,
    };

    if (cdCelebration) {
      cdCelebration.textContent =
        "Shubh Vivah Day is Here — Wishing " +
        (couple.groomFirst || "Aarav") +
        " & " +
        (couple.brideFirst || "Diya") +
        " a lifetime of joy and blessings!";
    }

    function setCountdownValue(elNode, key, formattedValue) {
      if (!elNode) return;
      var prev = lastCountdownText[key];
      if (prev === formattedValue) {
        return;
      }
      elNode.textContent = formattedValue;
      lastCountdownText[key] = formattedValue;
      if (prev !== null && !prefersReduced) {
        elNode.classList.remove("is-ticking");
        void elNode.offsetWidth;
        elNode.classList.add("is-ticking");
      }
    }

    function updateCountdownUI() {
      var res = calculateCountdown(config.weddingDateISO, Date.now());
      setCountdownValue(cdDays, "days", padTwo(res.days));
      setCountdownValue(cdHours, "hours", padTwo(res.hours));
      setCountdownValue(cdMinutes, "minutes", padTwo(res.minutes));
      setCountdownValue(cdSeconds, "seconds", padTwo(res.seconds));

      if (res.passed) {
        if (cdCelebration) cdCelebration.hidden = false;
        if (cdGrid) cdGrid.setAttribute("data-passed", "true");
      } else {
        if (cdCelebration) cdCelebration.hidden = true;
      }
    }

    updateCountdownUI();
    setInterval(updateCountdownUI, 1000);

    // Welcome & Family Blessing Section
    var welcome = config.welcome || {};
    var welcomeEyebrow = document.getElementById("welcome-eyebrow");
    var welcomeHeading = document.getElementById("welcome-heading");
    var welcomeMessage = document.getElementById("welcome-message");
    if (welcomeEyebrow && welcome.eyebrow) welcomeEyebrow.textContent = welcome.eyebrow;
    if (welcomeHeading && welcome.title) welcomeHeading.textContent = welcome.title;
    if (welcomeMessage && welcome.message) welcomeMessage.textContent = welcome.message;

    var familiesGrid = document.getElementById("families-grid");
    var families = config.families || {};
    if (familiesGrid) {
      familiesGrid.innerHTML = "";
      [families.groomSide, families.brideSide].forEach(function (side) {
        if (!side) return;
        var sideBox = el("div", { class: "family-side" });
        sideBox.appendChild(el("p", { class: "family-heading" }, side.heading || ""));
        sideBox.appendChild(el("p", { class: "family-parents" }, side.parents || ""));
        if (side.grandparents) {
          sideBox.appendChild(
            el("p", { class: "family-elders" }, "Grandparents: " + side.grandparents)
          );
        }
        if (side.hometown) {
          sideBox.appendChild(el("p", { class: "family-hometown" }, side.hometown));
        }
        familiesGrid.appendChild(sideBox);
      });
    }

    var snehadhinLine = document.getElementById("snehadhin-line");
    if (snehadhinLine && families.snehadhin) {
      snehadhinLine.textContent = families.snehadhin;
    }

    /* ------------------------------------------------------------------------
       E. EVENTS SCHEDULE TIMELINE & SELF-DRAWING GOLD TRACK
       ------------------------------------------------------------------------ */
    var eventsTimeline = document.getElementById("events-timeline");
    var timelineProgressLine = null;
    if (eventsTimeline) {
      eventsTimeline.innerHTML = "";
      var track = el("div", { class: "timeline-track", "aria-hidden": "true" });
      timelineProgressLine = el("div", {
        id: "timeline-progress-line",
        class: "timeline-progress-line",
      });
      track.appendChild(timelineProgressLine);
      eventsTimeline.appendChild(track);

      enabledEvents.forEach(function (ev) {
        var card = el("article", {
          class: "event-card",
          "data-accent": ev.accent || "lagan",
          "data-reveal": "",
        });

        card.appendChild(el("span", { class: "event-node", "aria-hidden": "true" }));

        var header = el("div", { class: "event-header" });
        var titleWrap = el("div");
        titleWrap.appendChild(el("h3", { class: "event-title" }, ev.name));
        if (ev.subtitle) {
          titleWrap.appendChild(el("p", { class: "event-subtitle" }, ev.subtitle));
        }
        header.appendChild(titleWrap);
        header.appendChild(
          el("span", { class: "event-time-badge" }, ev.muhuratLabel || ev.time)
        );
        card.appendChild(header);

        var details = el("div", { class: "event-details" });
        details.appendChild(el("div", { class: "event-date-row" }, ev.date));

        var venueRow = el("div", { class: "event-venue-row" });
        venueRow.appendChild(
          el("span", { class: "event-venue-name" }, ev.venue || "")
        );
        if (ev.address) {
          venueRow.appendChild(document.createTextNode(" · " + ev.address));
        }
        details.appendChild(venueRow);

        if (ev.dressCode) {
          var dressRow = el("div", { class: "event-dress-row" });
          dressRow.appendChild(
            el("span", { class: "event-dress-label" }, "Dress Code:")
          );
          dressRow.appendChild(
            el("span", { class: "event-dress-badge" }, ev.dressCode)
          );
          details.appendChild(dressRow);
        }
        card.appendChild(details);

        var actions = el("div", { class: "event-actions" });

        if (ev.mapUrl) {
          var mapLink = el("a", {
            class: "btn-secondary event-btn",
            href: ev.mapUrl,
            target: "_blank",
            rel: "noopener noreferrer",
            "aria-label": "Open Map for " + ev.name,
          });
          mapLink.appendChild(
            svgMarkupNode(
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
              "icon-svg"
            )
          );
          mapLink.appendChild(el("span", null, "Open Map"));
          actions.appendChild(mapLink);
        }

        var calBtn = el("button", {
          type: "button",
          class: "btn-primary event-btn",
          "aria-label": "Add " + ev.name + " to Calendar",
        });
        calBtn.appendChild(
          svgMarkupNode(
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
            "icon-svg"
          )
        );
        calBtn.appendChild(el("span", null, "Add to Calendar"));
        calBtn.addEventListener("click", function () {
          downloadEventICS(ev);
        });
        actions.appendChild(calBtn);

        card.appendChild(actions);
        eventsTimeline.appendChild(card);
      });
    }

    /* ------------------------------------------------------------------------
       F. MOMENTS GALLERY STAGGER & SPRING ZOOM / CROSS-FADE LIGHTBOX
       ------------------------------------------------------------------------ */
    var galleryItems =
      (config.photos && Array.isArray(config.photos.gallery)
        ? config.photos.gallery
        : []) || [];
    var galleryGrid = document.getElementById("gallery-grid");
    var lightbox = document.getElementById("lightbox");
    var lightboxBackdrop = document.getElementById("lightbox-backdrop");
    var lightboxStage = document.getElementById("lightbox-stage");
    var lightboxMedia = document.getElementById("lightbox-media");
    var lightboxTitle = document.getElementById("lightbox-title");
    var lightboxSubtitle = document.getElementById("lightbox-subtitle");
    var lightboxCounter = document.getElementById("lightbox-counter");
    var lightboxClose = document.getElementById("lightbox-close");
    var lightboxPrev = document.getElementById("lightbox-prev");
    var lightboxNext = document.getElementById("lightbox-next");

    var activeLightboxIndex = 0;
    var lastFocusedGalleryTrigger = null;
    var lightboxCloseTimer = null;
    var lightboxFadeTimer = null;

    function applySlideContent(index) {
      if (!galleryItems.length) return;
      var len = galleryItems.length;
      activeLightboxIndex = ((index % len) + len) % len;
      var item = galleryItems[activeLightboxIndex];

      if (lightboxMedia) {
        lightboxMedia.innerHTML = "";
        lightboxMedia.appendChild(createResilientMediaNode(item, config, false));
      }
      if (lightboxTitle) lightboxTitle.textContent = item.title || "Moment";
      if (lightboxSubtitle) lightboxSubtitle.textContent = item.subtitle || "";
      if (lightboxCounter) {
        lightboxCounter.textContent = activeLightboxIndex + 1 + " / " + len;
      }
    }

    function renderLightboxSlide(index, withTransition) {
      if (!galleryItems.length) return;
      if (lightboxFadeTimer) {
        clearTimeout(lightboxFadeTimer);
        lightboxFadeTimer = null;
      }

      if (
        withTransition &&
        !prefersReduced &&
        lightboxMedia &&
        lightbox &&
        lightbox.classList.contains("is-open")
      ) {
        lightboxMedia.classList.add("is-fading");
        lightboxFadeTimer = setTimeout(function () {
          applySlideContent(index);
          root.requestAnimationFrame(function () {
            if (lightboxMedia) {
              lightboxMedia.classList.remove("is-fading");
            }
          });
          lightboxFadeTimer = null;
        }, 125);
      } else {
        if (lightboxMedia) lightboxMedia.classList.remove("is-fading");
        applySlideContent(index);
      }
    }

    function openLightbox(index, triggerEl) {
      if (!lightbox || !galleryItems.length) return;
      if (lightboxCloseTimer) {
        clearTimeout(lightboxCloseTimer);
        lightboxCloseTimer = null;
      }
      lastFocusedGalleryTrigger = triggerEl || document.activeElement;
      renderLightboxSlide(index, false);
      lightbox.hidden = false;
      document.body.classList.add("is-lightbox-open");
      document.body.style.overflow = "hidden";

      if (prefersReduced) {
        lightbox.classList.add("is-open");
      } else {
        root.requestAnimationFrame(function () {
          if (lightbox) {
            lightbox.classList.add("is-open");
          }
        });
      }

      if (lightboxClose) {
        lightboxClose.focus();
      }
    }

    function closeLightbox() {
      if (!lightbox || lightbox.hidden) return;
      if (lightboxFadeTimer) {
        clearTimeout(lightboxFadeTimer);
        lightboxFadeTimer = null;
      }
      if (lightboxMedia) {
        lightboxMedia.classList.remove("is-fading");
      }
      lightbox.classList.remove("is-open");
      document.body.classList.remove("is-lightbox-open");
      document.body.style.overflow = "";

      if (prefersReduced) {
        lightbox.hidden = true;
      } else {
        lightboxCloseTimer = setTimeout(function () {
          if (lightbox) {
            lightbox.hidden = true;
          }
          lightboxCloseTimer = null;
        }, 260);
      }

      if (
        lastFocusedGalleryTrigger &&
        typeof lastFocusedGalleryTrigger.focus === "function"
      ) {
        lastFocusedGalleryTrigger.focus();
      }
    }

    if (galleryGrid) {
      galleryGrid.innerHTML = "";
      galleryItems.forEach(function (item, idx) {
        var btn = el("button", {
          type: "button",
          class: "gallery-card",
          "data-reveal": "",
          "aria-label":
            "Open " + (item.title || "Moment " + (idx + 1)) + " in gallery viewer",
        });
        btn.style.setProperty("--stagger-index", String(idx));

        var mediaBox = el("div", { class: "gallery-media" });
        mediaBox.appendChild(createResilientMediaNode(item, config, false));
        btn.appendChild(mediaBox);

        var caption = el("div", { class: "gallery-caption" });
        caption.appendChild(
          el("h3", { class: "gallery-card-title" }, item.title || "Moment")
        );
        if (item.subtitle) {
          caption.appendChild(
            el("p", { class: "gallery-card-subtitle" }, item.subtitle)
          );
        }
        btn.appendChild(caption);

        btn.addEventListener("click", function () {
          openLightbox(idx, btn);
        });
        galleryGrid.appendChild(btn);
      });
    }

    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);
    if (lightboxPrev) {
      lightboxPrev.addEventListener("click", function () {
        renderLightboxSlide(activeLightboxIndex - 1, true);
      });
    }
    if (lightboxNext) {
      lightboxNext.addEventListener("click", function () {
        renderLightboxSlide(activeLightboxIndex + 1, true);
      });
    }

    document.addEventListener("keydown", function (e) {
      if (!lightbox || lightbox.hidden) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        renderLightboxSlide(activeLightboxIndex - 1, true);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        renderLightboxSlide(activeLightboxIndex + 1, true);
      }
    });

    // Swipe support inside Lightbox
    if (lightboxStage) {
      var touchStartX = null;
      lightboxStage.addEventListener(
        "touchstart",
        function (e) {
          if (e.changedTouches && e.changedTouches.length > 0) {
            touchStartX = e.changedTouches[0].clientX;
          }
        },
        { passive: true }
      );
      lightboxStage.addEventListener(
        "touchend",
        function (e) {
          if (
            touchStartX === null ||
            !e.changedTouches ||
            e.changedTouches.length === 0
          ) {
            return;
          }
          var deltaX = e.changedTouches[0].clientX - touchStartX;
          touchStartX = null;
          if (Math.abs(deltaX) >= 40) {
            if (deltaX < 0) {
              renderLightboxSlide(activeLightboxIndex + 1, true);
            } else {
              renderLightboxSlide(activeLightboxIndex - 1, true);
            }
          }
        },
        { passive: true }
      );
    }

    /* ------------------------------------------------------------------------
       G. RSVP FORM, MESSAGE PREVIEW & JOYFUL CELEBRATION SPARKLE BURST
       ------------------------------------------------------------------------ */
    var rsvpDeadlineEl = document.getElementById("rsvp-deadline");
    if (rsvpDeadlineEl && config.rsvp && config.rsvp.rsvpDeadline) {
      rsvpDeadlineEl.textContent =
        "Kindly confirm your presence by " + config.rsvp.rsvpDeadline;
    }

    var rsvpEventsGroup = document.getElementById("rsvp-events-group");
    if (rsvpEventsGroup) {
      rsvpEventsGroup.innerHTML = "";
      enabledEvents.forEach(function (ev) {
        var label = el("label", { class: "check-option" });
        var checkbox = el("input", {
          type: "checkbox",
          name: "events",
          value: ev.name,
          checked: "checked",
        });
        label.appendChild(checkbox);
        label.appendChild(el("span", null, ev.name));
        rsvpEventsGroup.appendChild(label);
      });
    }

    var rsvpForm = document.getElementById("rsvp-form");
    var rsvpNameInput = document.getElementById("rsvp-name");
    var rsvpNameError = document.getElementById("rsvp-name-error");
    var rsvpAttendingDetails = document.getElementById("rsvp-attending-details");
    var rsvpGuestsSelect = document.getElementById("rsvp-guests");
    var rsvpMessageInput = document.getElementById("rsvp-message");
    var rsvpPreviewCard = document.getElementById("rsvp-preview-card");
    var rsvpSummaryMeta = document.getElementById("rsvp-summary-meta");
    var rsvpPreviewText = document.getElementById("rsvp-preview-text");
    var copyRsvpBtn = document.getElementById("copy-rsvp-btn");
    var sendWhatsappLink = document.getElementById("send-whatsapp-link");
    var editRsvpBtn = document.getElementById("edit-rsvp-btn");
    var rsvpDemoNote = document.getElementById("rsvp-demo-note");

    if (rsvpDemoNote && config.rsvp && config.rsvp.isDemoNumber === false) {
      rsvpDemoNote.hidden = true;
    }

    function syncAttendingState() {
      if (!rsvpForm || !rsvpAttendingDetails) return;
      var checkedRadio = rsvpForm.querySelector('input[name="attending"]:checked');
      var isAttending = !checkedRadio || checkedRadio.value === "attending";
      rsvpAttendingDetails.classList.toggle("is-disabled", !isAttending);
      rsvpAttendingDetails
        .querySelectorAll("select, input")
        .forEach(function (ctrl) {
          ctrl.disabled = !isAttending;
        });
    }

    if (rsvpForm) {
      rsvpForm
        .querySelectorAll('input[name="attending"]')
        .forEach(function (radio) {
          radio.addEventListener("change", syncAttendingState);
        });
      syncAttendingState();

      if (rsvpNameInput) {
        rsvpNameInput.addEventListener("input", function () {
          if (rsvpNameInput.value.trim()) {
            rsvpNameInput.removeAttribute("aria-invalid");
            if (rsvpNameError) rsvpNameError.hidden = true;
          }
        });
      }

      rsvpForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var guestName = rsvpNameInput ? rsvpNameInput.value.trim() : "";

        if (!guestName) {
          if (rsvpNameInput) {
            rsvpNameInput.setAttribute("aria-invalid", "true");
            rsvpNameInput.focus();
          }
          if (rsvpNameError) rsvpNameError.hidden = false;
          return;
        }

        if (rsvpNameInput) rsvpNameInput.removeAttribute("aria-invalid");
        if (rsvpNameError) rsvpNameError.hidden = true;

        var checkedRadio = rsvpForm.querySelector('input[name="attending"]:checked');
        var attending = !checkedRadio || checkedRadio.value === "attending";
        var guestCount = rsvpGuestsSelect ? Number(rsvpGuestsSelect.value) : 1;
        var selectedEvents = Array.prototype.slice
          .call(rsvpForm.querySelectorAll('input[name="events"]:checked'))
          .map(function (cb) {
            return cb.value;
          });
        var blessingMessage = rsvpMessageInput ? rsvpMessageInput.value.trim() : "";

        var formattedMessage = buildWhatsAppRsvpMessage(
          {
            guestName: guestName,
            attending: attending,
            guestCount: guestCount,
            selectedEvents: selectedEvents,
            blessingMessage: blessingMessage,
          },
          config
        );

        var waNumber =
          (config.rsvp && config.rsvp.hostWhatsAppNumber) || "919800000000";
        var waUrl = buildWhatsAppUrl(waNumber, formattedMessage);

        if (rsvpSummaryMeta) {
          rsvpSummaryMeta.textContent = attending
            ? guestName +
              " · " +
              guestCount +
              (guestCount === 1 ? " Guest" : " Guests") +
              (selectedEvents.length ? " · " + selectedEvents.join(", ") : "")
            : guestName + " · Regretfully Declining";
        }
        if (rsvpPreviewText) {
          rsvpPreviewText.textContent = formattedMessage;
        }
        if (sendWhatsappLink) {
          sendWhatsappLink.href = waUrl;
        }
        if (rsvpPreviewCard) {
          rsvpPreviewCard.hidden = false;
          rsvpPreviewCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
          if (attending && !prefersReduced) {
            setTimeout(function () {
              if (!rsvpPreviewCard || rsvpPreviewCard.hidden) return;
              var rect = rsvpPreviewCard.getBoundingClientRect();
              var originX = rect.left + rect.width * 0.5;
              var originY = Math.max(80, Math.min((root.innerHeight || 640) - 80, rect.top + 48));
              fireBurst(originX, originY, 24);
            }, 220);
          }
        }
      });
    }

    function copyTextToClipboard(text, successMsg) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(function () {
            showToast(successMsg);
          })
          .catch(function () {
            fallbackCopy(text, successMsg);
          });
      } else {
        fallbackCopy(text, successMsg);
      }
    }

    function fallbackCopy(text, successMsg) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast(successMsg);
      } catch (err) {
        showToast("Please copy the text manually.");
      }
      document.body.removeChild(ta);
    }

    if (copyRsvpBtn) {
      copyRsvpBtn.addEventListener("click", function () {
        var msg = rsvpPreviewText ? rsvpPreviewText.textContent : "";
        if (msg) {
          copyTextToClipboard(msg, "RSVP message copied!");
        }
      });
    }

    if (editRsvpBtn) {
      editRsvpBtn.addEventListener("click", function () {
        if (rsvpPreviewCard) rsvpPreviewCard.hidden = true;
        if (rsvpNameInput) rsvpNameInput.focus();
      });
    }

    // Family Contacts
    var contactsGrid = document.getElementById("contacts-grid");
    var contacts = Array.isArray(config.contacts) ? config.contacts : [];
    if (contactsGrid) {
      contactsGrid.innerHTML = "";
      contacts.forEach(function (contact) {
        var card = el("div", { class: "contact-card" });
        card.appendChild(el("p", { class: "contact-side" }, contact.side || ""));
        card.appendChild(el("h3", { class: "contact-name" }, contact.name || ""));
        if (contact.relation) {
          card.appendChild(
            el("p", { class: "contact-relation" }, contact.relation)
          );
        }
        if (contact.phoneTel) {
          var callLink = el("a", {
            class: "contact-call-link",
            href: "tel:" + contact.phoneTel,
          });
          callLink.appendChild(
            svgMarkupNode(
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>',
              "icon-svg"
            )
          );
          callLink.appendChild(
            el("span", null, contact.phoneDisplay || contact.phoneTel)
          );
          card.appendChild(callLink);
        }
        contactsGrid.appendChild(card);
      });
    }

    // Share Invite Button (with clipboard fallback)
    function handleShareInvite() {
      var shareUrl = root.location ? root.location.href : "";
      var shareTitle =
        (couple.groomFirst || "Aarav") +
        " & " +
        (couple.brideFirst || "Diya") +
        " — Wedding Invitation";
      var shareText =
        (config.blessing || "") +
        " You are warmly invited to the Shubh Vivah of " +
        (couple.groom || "Aarav Patel") +
        " & " +
        (couple.bride || "Diya Shah") +
        " on " +
        (couple.dateSummary || "14 February 2027") +
        ".";

      if (navigator.share) {
        navigator
          .share({
            title: shareTitle,
            text: shareText,
            url: shareUrl,
          })
          .catch(function (err) {
            if (!err || err.name !== "AbortError") {
              copyTextToClipboard(shareUrl, "Invitation link copied!");
            }
          });
      } else {
        copyTextToClipboard(shareUrl, "Invitation link copied!");
      }
    }

    var shareInviteBtn = document.getElementById("share-invite-btn");
    var topbarShareBtn = document.getElementById("topbar-share-btn");
    if (shareInviteBtn) shareInviteBtn.addEventListener("click", handleShareInvite);
    if (topbarShareBtn) topbarShareBtn.addEventListener("click", handleShareInvite);

    // Footer Credit
    var footerCreditEl = document.getElementById("footer-credit");
    var fc = config.footerCredit;
    if (footerCreditEl) {
      if (fc && fc.enabled) {
        footerCreditEl.innerHTML = "";
        if (fc.link) {
          footerCreditEl.appendChild(
            el("a", { href: fc.link }, fc.text || "Sample Demo Invite")
          );
        } else {
          footerCreditEl.textContent = fc.text || "";
        }
      } else {
        footerCreditEl.hidden = true;
      }
    }

    // Sticky Bottom & Topbar Nav Scroll-Spy
    var navLinks = Array.prototype.slice.call(
      document.querySelectorAll("[data-nav]")
    );
    var sectionIds = ["home", "events", "gallery", "rsvp"];
    var trackedSections = sectionIds
      .map(function (id) {
        return document.getElementById(id);
      })
      .filter(Boolean);

    function setActiveNav(sectionId) {
      navLinks.forEach(function (link) {
        var isMatch = link.getAttribute("data-nav") === sectionId;
        link.classList.toggle("is-active", isMatch);
        if (isMatch) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }

    if ("IntersectionObserver" in root && trackedSections.length) {
      var navObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              setActiveNav(entry.target.id);
            }
          });
        },
        {
          rootMargin: "-35% 0px -45% 0px",
          threshold: 0.01,
        }
      );

      trackedSections.forEach(function (sec) {
        navObserver.observe(sec);
      });
    }

    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        var id = link.getAttribute("data-nav");
        if (id) setActiveNav(id);
      });
    });

    /* ------------------------------------------------------------------------
       H. SCROLL PROGRESS THREAD, TIMELINE SELF-DRAW & SUBTLE HERO PARALLAX
       ------------------------------------------------------------------------ */
    var scrollRafPending = false;

    function updateScrollEffects() {
      scrollRafPending = false;
      var scrollY = root.scrollY || root.pageYOffset || 0;
      var docHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight
      );
      var winHeight = root.innerHeight || document.documentElement.clientHeight || 640;

      if (scrollProgressBar) {
        var scrollRatio = computeScrollRatio(scrollY, docHeight, winHeight);
        scrollProgressBar.style.transform = "scaleX(" + scrollRatio.toFixed(4) + ")";
      }

      if (timelineProgressLine && eventsTimeline) {
        if (prefersReduced) {
          timelineProgressLine.style.transform = "scaleY(1)";
        } else {
          var rect = eventsTimeline.getBoundingClientRect();
          var tlProgress = computeTimelineProgress(rect.top, rect.height, winHeight);
          timelineProgressLine.style.transform = "scaleY(" + tlProgress.toFixed(4) + ")";
        }
      }

      if (!prefersReduced) {
        var activeScroll = Math.max(0, Math.min(scrollY, winHeight));
        var frameOffset = Math.min(18, activeScroll * 0.045);
        var floralOffset = Math.max(-18, activeScroll * -0.04);

        if (heroParallaxFrame) {
          heroParallaxFrame.style.transform =
            "translate3d(0, " + frameOffset.toFixed(2) + "px, 0)";
        }
        if (heroFloralLeft) {
          heroFloralLeft.style.transform =
            "translate3d(0, " + floralOffset.toFixed(2) + "px, 0)";
        }
        if (heroFloralRight) {
          heroFloralRight.style.transform =
            "translate3d(0, " + floralOffset.toFixed(2) + "px, 0)";
        }
      }
    }

    function scheduleScrollEffects() {
      if (!scrollRafPending) {
        scrollRafPending = true;
        root.requestAnimationFrame(updateScrollEffects);
      }
    }

    root.addEventListener("scroll", scheduleScrollEffects, { passive: true });
    root.addEventListener(
      "resize",
      function () {
        if (petalsStarted && !petalsUserPaused) {
          resizePetalsCanvas();
        }
        if (burstParticles.length > 0) {
          resizeBurstCanvas();
        }
        scheduleScrollEffects();
      },
      { passive: true }
    );
    updateScrollEffects();

    /* ------------------------------------------------------------------------
       I. SCROLL REVEAL & SVG LOTUS DIVIDER STROKE DRAW
       ------------------------------------------------------------------------ */
    var revealNodes = Array.prototype.slice.call(
      document.querySelectorAll("[data-reveal]")
    );
    var svgDrawNodes = Array.prototype.slice.call(
      document.querySelectorAll("[data-svg-draw]")
    );

    if (!prefersReduced && "IntersectionObserver" in root) {
      document.documentElement.classList.add("has-reveal-js");

      // Prepare SVG divider paths
      var preparedSvgs = [];
      svgDrawNodes.forEach(function (svg) {
        var paths = Array.prototype.slice.call(svg.querySelectorAll("path"));
        paths.forEach(function (path) {
          try {
            var len = Math.ceil(path.getTotalLength());
            path.style.strokeDasharray = String(len);
            path.style.strokeDashoffset = String(len);
          } catch (err) {
            // Fallback silently if getTotalLength is unavailable
          }
        });
        preparedSvgs.push({ svg: svg, paths: paths });
      });

      function revealSvgDraw(svg) {
        svg.classList.add("is-drawn");
        svg.querySelectorAll("path").forEach(function (path) {
          path.style.strokeDashoffset = "0";
        });
      }

      if (revealNodes.length) {
        var revealObserver = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
              }
            });
          },
          {
            rootMargin: "0px 0px -36px 0px",
            threshold: 0.05,
          }
        );

        revealNodes.forEach(function (node) {
          var rect = node.getBoundingClientRect();
          if (rect.top < (root.innerHeight || 640)) {
            node.classList.add("is-visible");
          } else {
            revealObserver.observe(node);
          }
        });
      }

      if (preparedSvgs.length) {
        var svgObserver = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                revealSvgDraw(entry.target);
                svgObserver.unobserve(entry.target);
              }
            });
          },
          {
            rootMargin: "0px 0px -24px 0px",
            threshold: 0.15,
          }
        );

        preparedSvgs.forEach(function (item) {
          var rect = item.svg.getBoundingClientRect();
          if (rect.top < (root.innerHeight || 640)) {
            revealSvgDraw(item.svg);
          } else {
            svgObserver.observe(item.svg);
          }
        });
      }
    } else {
      revealNodes.forEach(function (node) {
        node.classList.add("is-visible");
      });
      svgDrawNodes.forEach(function (svg) {
        svg.classList.add("is-drawn");
      });
    }
  });
})(typeof window !== "undefined" ? window : globalThis);
