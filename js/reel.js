/* Home hero: the first 7 s of the brand film as a scroll-scrubbed frame sequence.
   168 WebP frames are preloaded (coarse-to-fine, so scrubbing works before all arrive)
   and painted onto a canvas. Scroll forward and the film plays; scroll back and it rewinds.
   A misty pane carries the wordmark as a cut-out window, then clears as you scroll. */
(function () {
  const reel = document.querySelector(".reel");
  if (!reel) return;

  const TOTAL = 168;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const conn = navigator.connection || {};
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const small = Math.max(innerWidth, innerHeight * 16 / 9) * Math.min(dpr, 1.5) < 1200 ||
    conn.saveData || /(^|-)(2g|3g)$/.test(conn.effectiveType || "");
  const SET = small || innerWidth < 760 ? "sm" : "lg";
  const src = (i) => `assets/frames/${SET}/f_${String(i + 1).padStart(3, "0")}.webp`;

  const stage = reel.querySelector(".reel-stage");
  const cv = reel.querySelector(".reel-canvas");
  const ctx = cv.getContext("2d", { alpha: false });
  const mist = reel.querySelector(".reel-mist");
  const mctx = mist.getContext("2d");
  const veil = reel.querySelector(".reel-veil");
  const haze = reel.querySelector(".reel-haze");
  const hdr = () => document.querySelector(".site-header");
  const chs = {};
  reel.querySelectorAll("[data-ch]").forEach((el) => (chs[el.dataset.ch] = el));
  const hudItems = reel.querySelectorAll("[data-hud]");
  const hudLine = reel.querySelector(".hud-line i");
  const hudFrame = reel.querySelector("[data-frame]");
  const hudLoad = reel.querySelector("[data-load]");
  reel.querySelector("[data-total]").textContent = TOTAL;
  /* Layout essentials are set here too, so the film can never render at raw pixel
     size even if a browser serves an outdated stylesheet from cache. */
  Object.assign(stage.style, {
    position: "sticky", top: "0", height: "100vh", overflow: "hidden",
    backgroundImage: `url(${src(0)})`, backgroundSize: "cover", backgroundPosition: "center", backgroundRepeat: "no-repeat"
  });
  if (CSS.supports && CSS.supports("height", "100svh")) stage.style.height = "100svh";
  if (!reel.style.height && parseFloat(getComputedStyle(reel).height) < innerHeight * 3) reel.style.height = innerWidth < 861 ? "680vh" : "760vh";
  for (const c of [cv, mist]) Object.assign(c.style, { position: "absolute", inset: "0", left: "0", top: "0", width: "100%", height: "100%", display: "block" });

  /* ---------- Preload: first frame, then every 16th, 8th, 4th, 2nd, rest ---------- */
  const frames = new Array(TOTAL);
  const order = [];
  const seen = new Set();
  for (const step of [TOTAL, 16, 8, 4, 2, 1]) {
    for (let i = 0; i < TOTAL; i += step) if (!seen.has(i)) { seen.add(i); order.push(i); }
  }
  if (!seen.has(TOTAL - 1)) order.splice(1, 0, TOTAL - 1);
  let loaded = 0, cursor = 0;
  const loadNext = () => {
    if (cursor >= order.length) return;
    const i = order[cursor++];
    const img = new Image();
    img.decoding = "async";
    if (i === 0) img.fetchPriority = "high";
    img.src = src(i);
    const done = () => {
      frames[i] = img;
      loaded++;
      hudLoad.textContent = `Loading ${Math.round((loaded / TOTAL) * 100)}%`;
      if (loaded === TOTAL) { hudLoad.textContent = "Ready"; reel.classList.add("is-loaded"); }
      needsDraw = true;
      loadNext();
    };
    (img.decode ? img.decode() : Promise.resolve()).then(done, () => {
      img.onload = done; img.onerror = () => { loaded++; loadNext(); };
      if (img.complete && img.naturalWidth) done();
    });
  };
  for (let k = 0; k < 6; k++) loadNext();

  /* nearest frame that has arrived, so scrubbing never shows a blank */
  const nearest = (i) => {
    if (frames[i]) return frames[i];
    for (let d = 1; d < TOTAL; d++) {
      if (frames[i - d]) return frames[i - d];
      if (frames[i + d]) return frames[i + d];
    }
    return null;
  };

  /* ---------- Sizing ---------- */
  let W = 0, H = 0;
  let lastW = 0, lastH = 0;
  const size = () => {
    const r = stage.getBoundingClientRect();
    /* skip the resizes a phone fires when its address bar slides in and out */
    if (Math.abs(r.width - lastW) < 1 && Math.abs(r.height - lastH) < 1) return;
    lastW = r.width; lastH = r.height;
    const k = Math.min(dpr, Math.sqrt(4200000 / Math.max(1, r.width * r.height)));
    W = cv.width = mist.width = Math.round(r.width * k);
    H = cv.height = mist.height = Math.round(r.height * k);
    ctx.imageSmoothingQuality = "high";
    needsDraw = true; mistDirty = true;
  };

  const drawFrame = (i) => {
    const img = nearest(i);
    if (!img || !img.naturalWidth) return;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const s = Math.max(W / iw, H / ih);
    const dw = iw * s, dh = ih * s;
    ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
  };

  /* ---------- Mist pane with the wordmark cut out ---------- */
  let fontReady = false, mistDirty = true, mistAlpha = 1, mistScale = 1;
  const blobs = Array.from({ length: 7 }, (_, n) => ({
    x: (n * 0.17 + 0.08) % 1, y: 0.2 + ((n * 0.37) % 0.7), r: 0.28 + (n % 3) * 0.08, s: 0.6 + (n % 4) * 0.25
  }));
  const drawMist = (t) => {
    mctx.setTransform(1, 0, 0, 1, 0, 0);
    mctx.clearRect(0, 0, W, H);
    if (mistAlpha <= 0.001) return;
    mctx.globalAlpha = mistAlpha;
    mctx.translate(W / 2, H * 0.47);
    mctx.scale(mistScale, mistScale);
    mctx.translate(-W / 2, -H * 0.47);
    const pad = Math.max(W, H);
    mctx.globalCompositeOperation = "source-over";
    const g = mctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "rgba(240,236,240,.86)");
    g.addColorStop(0.55, "rgba(246,242,243,.8)");
    g.addColorStop(1, "rgba(250,247,245,.9)");
    mctx.fillStyle = g;
    mctx.fillRect(-pad, -pad, W + pad * 2, H + pad * 2);
    /* drifting fog */
    for (const b of blobs) {
      const x = (b.x + Math.sin(t * 0.00009 * b.s + b.y * 9) * 0.06) * W;
      const y = (b.y + Math.cos(t * 0.00007 * b.s + b.x * 7) * 0.04) * H;
      const r = b.r * Math.max(W, H);
      const rg = mctx.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, "rgba(255,255,255,.5)");
      rg.addColorStop(1, "rgba(255,255,255,0)");
      mctx.fillStyle = rg;
      mctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    if (!fontReady) return;
    /* wordmark window */
    const word = "Alaysa";
    let fs = Math.min(W * 0.4, H * 0.42);
    mctx.font = `600 ${fs}px "Cormorant Garamond", serif`;
    const mw = mctx.measureText(word).width;
    if (mw > W * 0.86) { fs *= (W * 0.86) / mw; mctx.font = `600 ${fs}px "Cormorant Garamond", serif`; }
    mctx.textAlign = "center";
    mctx.textBaseline = "alphabetic";
    if ("letterSpacing" in mctx) mctx.letterSpacing = `${-fs * 0.025}px`;
    const ty = H * 0.47 + fs * 0.3;
    mctx.globalCompositeOperation = "destination-out";
    mctx.fillStyle = "#000";
    mctx.fillText(word, W / 2, ty);
    /* glass edges: a dark lower lip and a bright upper rim */
    mctx.globalCompositeOperation = "source-over";
    mctx.lineWidth = Math.max(1, fs * 0.006);
    mctx.strokeStyle = "rgba(60,44,50,.32)";
    mctx.strokeText(word, W / 2, ty + fs * 0.004);
    mctx.strokeStyle = "rgba(255,255,255,.75)";
    mctx.strokeText(word, W / 2, ty - fs * 0.006);
  };
  if (document.fonts && document.fonts.load) {
    document.fonts.load('600 100px "Cormorant Garamond"').then(() => { fontReady = true; mistDirty = true; }, () => { fontReady = true; });
    setTimeout(() => { fontReady = true; mistDirty = true; }, 2500);
  } else fontReady = true;

  /* ---------- Scroll → story ---------- */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const range = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  /* chapter windows on the 0–1 progress through the reel */
  const CH = { mist: [0, 0.14], lift: [0.14, 0.52], bloom: [0.52, 0.8], glow: [0.8, 1] };
  const frameAt = (p) => {
    if (p <= CH.mist[0] + 0.03) return 0;
    if (p <= CH.lift[1]) return ease(range(p, 0.03, CH.lift[1])) * 92;
    if (p <= CH.bloom[1]) return 92 + range(p, CH.bloom[0], CH.bloom[1]) * 52;
    return 144 + range(p, CH.glow[0], 0.96) * (TOTAL - 1 - 144);
  };
  /* text in/out: fades in over [a, a+f], out over [b-f, b] */
  const win = (p, a, b, f = 0.035) => Math.min(range(p, a, a + f), 1 - range(p, b - f, b));
  const show = (el, o, dy = 18) => {
    el.style.opacity = o.toFixed(3);
    el.style.transform = `translate3d(0, ${((1 - o) * dy).toFixed(1)}px, 0)`;
    el.style.filter = o > 0.98 || o < 0.02 ? "none" : `blur(${((1 - o) * 6).toFixed(1)}px)`;
    el.style.visibility = o < 0.01 ? "hidden" : "visible";
  };

  let progress = 0, cur = 0, drawn = -1, needsDraw = true;
  const measure = () => {
    const r = reel.getBoundingClientRect();
    const span = r.height - innerHeight;
    progress = span > 0 ? clamp(-r.top / span) : 0;
  };

  const apply = (p) => {
    /* mist: the wordmark rushes toward you as the pane clears */
    const m = range(p, 0.02, CH.mist[1]);
    const na = 1 - ease(m), ns = 1 + ease(m) * 1.4;
    if (Math.abs(na - mistAlpha) > 0.001 || Math.abs(ns - mistScale) > 0.001) { mistAlpha = na; mistScale = ns; mistDirty = true; }
    mist.style.visibility = mistAlpha < 0.002 ? "hidden" : "visible";

    show(chs.intro, 1 - range(p, 0.015, 0.07), -24);
    show(chs.line1, win(p, 0.15, 0.29));
    show(chs.line2, win(p, 0.3, 0.44));
    show(chs.quote, win(p, 0.47, 0.62), 24);
    show(chs.product, win(p, 0.62, 0.8), 24);
    const v = range(p, 0.84, 0.93);
    veil.style.opacity = (ease(v) * 0.9).toFixed(3);
    haze.style.opacity = (1 - v * 0.6).toFixed(3);
    show(chs.cta, range(p, 0.88, 0.95), 26);
    reel.classList.toggle("is-light", v > 0.5);

    const chapter = p < CH.mist[1] ? 0 : p < CH.lift[1] ? 1 : p < CH.bloom[1] ? 2 : 3;
    hudItems.forEach((li, n) => li.classList.toggle("on", n === chapter));
    hudLine.style.transform = `scaleX(${p.toFixed(4)})`;
    const h = hdr();
    if (h) h.classList.toggle("show-brand", p > CH.mist[1]);
  };

  /* ---------- Smooth scrolling (Lenis) ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.11, smoothWheel: true, wheelMultiplier: 0.9 });
    document.documentElement.classList.add("has-lenis");
    if (window.gsap && window.ScrollTrigger) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
    window.AL_LENIS = lenis;
    /* in-page anchors glide too */
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute("href").length < 2) return;
      const t = document.querySelector(a.getAttribute("href"));
      if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: 0, duration: 1.6 }); }
    });
  }

  /* ---------- Render loop ---------- */
  let running = true;
  function tick(t) {
    if (lenis && !window.gsap) lenis.raf(t);
    measure();
    const target = frameAt(progress);
    cur = reduce ? target : cur + (target - cur) * 0.28;
    if (Math.abs(target - cur) < 0.01) cur = target;
    const idx = Math.max(0, Math.min(TOTAL - 1, Math.round(cur)));
    if (idx !== drawn || needsDraw) {
      drawFrame(idx);
      drawn = idx; needsDraw = false;
      hudFrame.textContent = String(idx + 1).padStart(3, "0");
    }
    apply(progress);
    if (mistAlpha > 0.002 && (mistDirty || !reduce)) { drawMist(t); mistDirty = false; }
    else if (mistDirty) { drawMist(t); mistDirty = false; }
    if (running) requestAnimationFrame(tick);
  }
  document.addEventListener("visibilitychange", () => {
    const was = running; running = !document.hidden;
    if (running && !was) requestAnimationFrame(tick);
  });

  size();
  addEventListener("resize", size);
  requestAnimationFrame(tick);
})();
