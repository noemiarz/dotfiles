/* ============================================================================
 * Rei Ayanami — Spicetify Theme Script (Bloom / Fluent Inspired)
 * 100% self-contained: zero external CDN scripts (no GSAP / no unpkg deps).
 * ============================================================================ */

(function reiAyanamiBloom() {
  "use strict";

  const BACKDROP_BLUR_PX = 24;
  const REVEAL_DURATION_MS = 750;
  let previousAlbumUri = null;
  let lyricsObserver = null;
  let revealRafId = null;

  function waitForElements(selectors, callback, attempts = 60) {
    const els = selectors.map((sel) => document.querySelector(sel));
    if (els.every(Boolean)) {
      callback(els);
    } else if (attempts > 0) {
      setTimeout(() => waitForElements(selectors, callback, attempts - 1), 200);
    }
  }

  function waitForSpicetify(callback, attempts = 120) {
    if (window.Spicetify && Spicetify.Config && Spicetify.Player && Spicetify.Platform?.History) {
      callback();
    } else if (attempts > 0) {
      setTimeout(() => waitForSpicetify(callback, attempts - 1), 150);
    }
  }

  /* ------------------------------------------------------------------------
   * 1. Scheme Detection (dark | light | glass) & Noise Opacity
   * ------------------------------------------------------------------------ */

  function getActiveScheme() {
    const raw = (window.Spicetify?.Config?.color_scheme || "dark").toLowerCase().trim();
    if (raw === "light" || raw === "glass" || raw === "dark") {
      return raw;
    }
    return raw || "dark";
  }

  function applySchemeMetadata() {
    const scheme = getActiveScheme();
    const root = document.documentElement;
    root.dataset.reiScheme = scheme;

    if (scheme === "light") {
      root.style.setProperty("--noise-opacity", "0.035");
      root.style.colorScheme = "light";
      root.classList.add("encore-light-theme");
      root.classList.remove("encore-dark-theme");
    } else {
      root.style.setProperty("--noise-opacity", "0.065");
      root.style.colorScheme = "dark";
      root.classList.add("encore-dark-theme");
      root.classList.remove("encore-light-theme");
    }
  }

  /* ------------------------------------------------------------------------
   * 2. Lyrics Line Reveal & Transform Origin
   * ------------------------------------------------------------------------ */

  function detectTextDirection() {
    const lines = document.getElementsByClassName("lyrics-lyricsContent-lyric");
    if (!lines || lines.length === 0) return "ltr";
    const sample = lines[Math.min(2, lines.length - 1)]?.textContent || "";
    return /[\u0591-\u07FF]/.test(sample) ? "rtl" : "ltr";
  }

  function revealLyricsLines() {
    const lines = Array.from(document.getElementsByClassName("lyrics-lyricsContent-lyric"));
    if (!lines.length) return;

    const direction = detectTextDirection();
    document.documentElement.style.setProperty(
      "--lyrics-text-direction",
      direction === "rtl" ? "right" : "left"
    );

    lines.forEach((line, index) => {
      if (line.classList.contains("rei-lyric-reveal")) return;
      const delay = Math.min(40 + index * 18, 600);
      line.style.animationDelay = `${delay}ms`;
      line.classList.add("rei-lyric-reveal");
    });
  }

  function lockLyricsWidth() {
    const wrapper = document.querySelector(".lyrics-lyrics-contentWrapper");
    const container = document.querySelector(".lyrics-lyrics-contentContainer");
    if (!wrapper || !container) return;

    wrapper.style.maxWidth = "";
    const marginRight = parseInt(window.getComputedStyle(wrapper).marginRight, 10) || 0;
    const maxWidth = Math.max(200, Math.round(0.95 * (container.clientWidth - wrapper.offsetLeft - marginRight)));
    wrapper.style.setProperty("--lyrics-active-max-width", `${maxWidth}px`);
  }

  function updateLyricsPageProperties() {
    const provider = document.querySelector(".lyrics-lyrics-contentContainer .lyrics-lyricsContent-provider");
    if (provider) {
      lockLyricsWidth();
      revealLyricsLines();
    }

    const wrapper = document.querySelector(".lyrics-lyrics-contentWrapper");
    if (wrapper) {
      if (lyricsObserver) lyricsObserver.disconnect();
      lyricsObserver = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          for (const node of mutation.addedNodes) {
            if (node.nodeType === 1 && node.classList?.contains("lyrics-lyricsContent-provider")) {
              lockLyricsWidth();
              revealLyricsLines();
              return;
            }
          }
        }
      });
      lyricsObserver.observe(wrapper, { childList: true });
    }
  }

  /* ------------------------------------------------------------------------
   * 3. Animated Blurred Album-Art Lyrics Backdrop (Canvas + rAF Sine-Out)
   * ------------------------------------------------------------------------ */

  function parseSpiceMainRgb() {
    const raw = getComputedStyle(document.documentElement)
      .getPropertyValue("--spice-rgb-main")
      .split(",")
      .map((n) => parseInt(n.trim(), 10));
    if (raw.length === 3 && raw.every((n) => Number.isFinite(n))) {
      return `rgb(${raw[0]}, ${raw[1]}, ${raw[2]})`;
    }
    return "rgb(23, 32, 44)";
  }

  function fillCanvasBase(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = parseSpiceMainRgb();
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  function computeAdaptiveFilter(img) {
    try {
      const sample = document.createElement("canvas");
      sample.width = 24;
      sample.height = 24;
      const sctx = sample.getContext("2d", { willReadFrequently: true });
      if (!sctx) return "saturate(1.1) brightness(0.85)";
      sctx.drawImage(img, 0, 0, 24, 24);
      const data = sctx.getImageData(0, 0, 24, 24).data;

      let totalBrightness = 0;
      let totalSat = 0;
      let count = 0;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i] / 255;
        const g = data[i + 1] / 255;
        const b = data[i + 2] / 255;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        if (max < 0.08) continue;
        totalBrightness += max;
        totalSat += max > 0 ? (max - min) / max : 0;
        count += 1;
      }

      if (count === 0) return "saturate(1.1) brightness(0.85)";
      const avgB = totalBrightness / count;
      const avgS = totalSat / count;
      const isLight = getActiveScheme() === "light";

      const brightness = isLight
        ? Math.min(1.15, Math.max(0.82, 1.05 - Math.max(0, 0.5 - avgB) * 0.4))
        : Math.min(0.95, Math.max(0.48, avgB > 0.55 ? 0.9 - (avgB - 0.55) : 0.85));
      const saturation = Math.min(1.45, Math.max(0.75, avgS > 0.7 ? 0.9 : 1.15));

      return `saturate(${saturation.toFixed(2)}) brightness(${brightness.toFixed(2)})`;
    } catch (_err) {
      // Cross-origin canvas read blocked; keep safe aesthetic fallback.
      return getActiveScheme() === "light"
        ? "saturate(0.95) brightness(1.05)"
        : "saturate(1.1) brightness(0.72)";
    }
  }

  function animateRadialReveal(prevCanvas, onComplete) {
    if (revealRafId) {
      cancelAnimationFrame(revealRafId);
      revealRafId = null;
    }

    const ctx = prevCanvas.getContext("2d");
    if (!ctx) {
      onComplete();
      return;
    }

    ctx.globalCompositeOperation = "destination-out";
    ctx.filter = `blur(${BACKDROP_BLUR_PX}px)`;

    const cx = prevCanvas.width / 2;
    const cy = prevCanvas.height / 2;
    const maxRadius = Math.ceil(Math.hypot(prevCanvas.width, prevCanvas.height) / 2) + BACKDROP_BLUR_PX;
    const startTime = performance.now();

    function step(now) {
      const t = Math.min(1, (now - startTime) / REVEAL_DURATION_MS);
      const eased = Math.sin((t * Math.PI) / 2); // sine.out
      const radius = eased * maxRadius;

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.closePath();
      ctx.fill();

      if (t < 1) {
        revealRafId = requestAnimationFrame(step);
      } else {
        revealRafId = null;
        onComplete();
      }
    }

    revealRafId = requestAnimationFrame(step);
  }

  function updateLyricsBackdrop() {
    const prevCanvas = document.getElementById("lyrics-backdrop");
    const container = document.getElementById("lyrics-backdrop-container");
    if (!prevCanvas || !container) return;

    const item = window.Spicetify?.Player?.data?.item;
    const metadata = item?.metadata || {};
    const albumUri = metadata.album_uri || item?.uri || null;
    const imageUrl = metadata.image_xlarge_url || metadata.image_large_url || metadata.image_url;

    if (!imageUrl || albumUri === previousAlbumUri) {
      updateLyricsPageProperties();
      return;
    }
    previousAlbumUri = albumUri;

    const rect = container.getBoundingClientRect();
    const width = Math.max(320, Math.round(rect.width || prevCanvas.width || 640));
    const height = Math.max(240, Math.round(rect.height || prevCanvas.height || 480));

    const nextCanvas = document.createElement("canvas");
    nextCanvas.className = "rei-lyrics-backdrop-canvas";
    nextCanvas.width = width;
    nextCanvas.height = height;
    fillCanvasBase(nextCanvas);

    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      const ctx = nextCanvas.getContext("2d");
      if (!ctx) return;
      ctx.imageSmoothingEnabled = true;
      ctx.filter = `blur(${BACKDROP_BLUR_PX}px)`;

      // Cover-fit drawing with blur bleed margin so edges never turn transparent
      const pad = BACKDROP_BLUR_PX * 2;
      const drawW = width + pad * 2;
      const drawH = height + pad * 2;
      const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
      const boxRatio = drawW / drawH;

      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;
      if (imgRatio > boxRatio) {
        sw = sh * boxRatio;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = sw / boxRatio;
        sy = (img.naturalHeight - sh) / 2;
      }

      ctx.drawImage(img, sx, sy, sw, sh, -pad, -pad, drawW, drawH);
      nextCanvas.style.filter = computeAdaptiveFilter(img);

      // Insert behind previous canvas and crossfade via radial cutout
      prevCanvas.insertAdjacentElement("beforebegin", nextCanvas);
      animateRadialReveal(prevCanvas, () => {
        prevCanvas.remove();
        nextCanvas.id = "lyrics-backdrop";
        updateLyricsPageProperties();
      });
    };

    img.onerror = () => {
      previousAlbumUri = null;
    };

    img.src = imageUrl;
  }

  function initLyricsBackdrop() {
    waitForElements([".under-main-view"], ([underMainView]) => {
      if (document.getElementById("lyrics-backdrop-container")) return;

      const container = document.createElement("div");
      container.id = "lyrics-backdrop-container";
      underMainView.prepend(container);

      const canvas = document.createElement("canvas");
      canvas.id = "lyrics-backdrop";
      canvas.className = "rei-lyrics-backdrop-canvas";
      canvas.width = 640;
      canvas.height = 480;
      container.appendChild(canvas);

      fillCanvasBase(canvas);
      previousAlbumUri = null;
      updateLyricsBackdrop();
    });
  }

  function handleLyricsStatus() {
    const container = document.getElementById("lyrics-backdrop-container");
    const lyricsCinema = document.querySelector(".Root__lyrics-cinema");
    const pathname = window.Spicetify?.Platform?.History?.location?.pathname || "";
    const isLyricsPage = pathname.includes("lyrics");
    const isCinemaVisible = Boolean(lyricsCinema?.className?.includes("lyricsCinemaVisible"));

    if (isLyricsPage || isCinemaVisible) {
      if (!container) {
        initLyricsBackdrop();
      } else {
        container.style.display = "block";
        updateLyricsBackdrop();
        updateLyricsPageProperties();
      }
    } else if (container) {
      container.style.display = "none";
    }
  }

  /* ------------------------------------------------------------------------
   * 4. Search Category Card Blurred Backdrops (Bloom signature)
   * ------------------------------------------------------------------------ */

  function addCategoryCardBackdrops() {
    waitForElements([".x-categoryCard-CategoryCard"], () => {
      const cards = document.querySelectorAll(".x-categoryCard-CategoryCard");
      cards.forEach((card) => {
        const img = card.querySelector(".x-categoryCard-image");
        if (!(card instanceof HTMLElement) || !(img instanceof HTMLImageElement)) return;
        if (card.querySelector(".x-categoryCard-backdrop")) return;

        const backdrop = document.createElement("div");
        backdrop.className = "x-categoryCard-backdrop";
        if (img.src) {
          backdrop.style.backgroundImage = `url("${img.src}")`;
        }
        backdrop.style.backgroundColor = card.style.backgroundColor || "transparent";
        card.prepend(backdrop);
      });
    }, 30);
  }

  function onRouteChange(pathname) {
    if (pathname === "/search" || pathname.startsWith("/search/")) {
      addCategoryCardBackdrops();
    }
    handleLyricsStatus();
  }

  /* ------------------------------------------------------------------------
   * 5. Boot
   * ------------------------------------------------------------------------ */

  applySchemeMetadata();

  waitForSpicetify(() => {
    applySchemeMetadata();

    Spicetify.Player.addEventListener("songchange", () => {
      if (document.getElementById("lyrics-backdrop-container")?.style.display !== "none") {
        updateLyricsBackdrop();
      }
    });

    Spicetify.Platform.History.listen(({ pathname }) => {
      onRouteChange(pathname || "");
    });

    onRouteChange(Spicetify.Platform.History.location.pathname || "");

    waitForElements([".Root__lyrics-cinema"], ([lyricsCinema]) => {
      const cinemaObserver = new MutationObserver(handleLyricsStatus);
      cinemaObserver.observe(lyricsCinema, { attributes: true, attributeFilter: ["class"] });
    });

    window.addEventListener("resize", () => {
      if (document.querySelector(".lyrics-lyrics-contentWrapper")) {
        lockLyricsWidth();
      }
    });

    waitForElements(["body"], ([body]) => {
      const bodyObserver = new MutationObserver(applySchemeMetadata);
      bodyObserver.observe(body, { attributes: true, attributeFilter: ["class"] });
    });
  });
})();
