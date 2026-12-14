/* Home hero: the first 7 s of the brand film as a scroll-scrubbed frame sequence.
   Scroll forward and the film plays; scroll back and it rewinds.

   Built for smooth playback on phones (iOS Safari in particular):
   - three frame sets: lg 1600x900, sm 1024x576, pt 608x1080 (portrait phones, the
     centre of the film at native resolution, so a phone draws it without resampling)
   - every frame is fetched as compressed WebP up front (coarse-to-fine order, so
     scrubbing works before all arrive), but only a window of frames around the
     playhead is kept decoded, as ImageBitmaps decoded off the main thread
   - the canvas is sized to the visible part of the source frame: each draw is a
     1:1 copy and the GPU does the scaling
   - the mist pane is painted once; its fade and zoom are GPU transforms
   - no layout reads in the frame loop, and styles are written only when they change */
(function () {
  const reel = document.querySelector(".reel");
  if (!reel) return;

  const TOTAL = 168;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const conn = navigator.connection || {};
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const canBitmap = typeof createImageBitmap === "function" && typeof fetch === "function" && location.protocol !== "file:";

  const stage = reel.querySelector(".reel-stage");
  const cv = reel.querySelector(".reel-canvas");
  const ctx = cv.getContext("2d", { alpha: false, desynchronized: true }) || cv.getContext("2d");
  const mist = reel.querySelector(".reel-mist");
  const mctx = mist.getContext("2d");
  const veil = reel.querySelector(".reel-veil");
  const haze = reel.querySelector(".reel-haze");
  const chs = {};
  reel.querySelectorAll("[data-ch]").forEach((el) => (chs[el.dataset.ch] = el));
  const hudItems = [...reel.querySelectorAll("[data-hud]")];
  const hudLine = reel.querySelector(".hud-line i");
  const hudFrame = reel.querySelector("[data-frame]");
  const hudLoad = reel.querySelector("[data-load]");
  reel.querySelector("[data-total]").textContent = TOTAL;

  /* Layout essentials are set here too, so the film can never render at raw pixel
     size even if a browser serves an outdated stylesheet from cache. */
  Object.assign(stage.style, { position: "sticky", top: "0", height: "100vh", overflow: "hidden", backgroundSize: "cover", backgroundPosition: "center", backgroundRepeat: "no-repeat" });
  if (window.CSS && CSS.supports && CSS.supports("height", "100svh")) stage.style.height = "100svh";
  if (parseFloat(getComputedStyle(reel).height) < innerHeight * 3) reel.style.height = innerWidth < 861 ? "680vh" : "760vh";
  for (const c of [cv, mist]) Object.assign(c.style, { position: "absolute", left: "0", top: "0", width: "100%", height: "100%", display: "block" });

  /* ---------- Which frame set ---------- */
  const pickSet = () => {
    const w = innerWidth, h = innerHeight;
    if (w / h <= 0.62) return "pt";
    const slow = conn.saveData || /(^|-)(2g|3g)$/.test(conn.effectiveType || "");
    const need = Math.max(w, (h * 16) / 9) * Math.min(DPR, 1.5);
    return slow || need < 1200 || w < 760 ? "sm" : "lg";
  };
  let SET = "";
  const src = (i) => `assets/frames/${SET}/f_${String(i + 1).padStart(3, "0")}.webp`;

  /* ---------- Loading: compressed frames for all, decoded window around the playhead ---------- */
  const ORDER = (() => {
    const o = [], seen = new Set();
    for (const step of [TOTAL, 16, 8, 4, 2, 1]) for (let i = 0; i < TOTAL; i += step) if (!seen.has(i)) { seen.add(i); o.push(i); }
    o.splice(1, 0, TOTAL - 1);
    return o.filter((v, k) => o.indexOf(v) === k);
  })();
  let gen = 0;            // bumps when the set changes, so late responses are dropped
  let blobs, imgs, bmps, decoding, loaded, cursor;
  const AHEAD = 14, BEHIND = 10, KEEP = 22, DECODERS = 3;
  let inflight = 0;

  const startSet = (name) => {
    if (name === SET) return;
    SET = name; gen++;
    if (bmps) bmps.forEach((b) => b && b.close && b.close());
    blobs = new Array(TOTAL); imgs = new Array(TOTAL); bmps = new Array(TOTAL); decoding = new Set();
    loaded = 0; cursor = 0; inflight = 0;
    stage.style.backgroundImage = `url(${src(0)})`;
    reel.classList.remove("is-loaded");
    for (let k = 0; k < 6; k++) loadNext(gen);
    needsDraw = true; sized = false;
  };

  const progressLabel = () => {
    hudLoad.textContent = loaded >= TOTAL ? "Ready" : `Loading ${Math.round((loaded / TOTAL) * 100)}%`;
    if (loaded >= TOTAL) reel.classList.add("is-loaded");
  };

  function loadNext(g) {
    if (g !== gen || cursor >= ORDER.length) return;
    const i = ORDER[cursor++];
    const finish = () => { if (g !== gen) return; loaded++; progressLabel(); pump(); loadNext(g); };
    if (canBitmap) {
      fetch(src(i), { priority: i === 0 ? "high" : "auto" })
        .then((r) => (r.ok ? r.blob() : Promise.reject(r.status)))
        .then((b) => { if (g === gen) blobs[i] = b; finish(); })
        .catch(() => fallbackImage(i, g, finish));
    } else fallbackImage(i, g, finish);
  }
  function fallbackImage(i, g, finish) {
    const img = new Image();
    img.decoding = "async";
    img.src = src(i);
    const ok = () => { if (g === gen) { imgs[i] = img; needsDraw = true; } finish(); };
    (img.decode ? img.decode() : Promise.reject()).then(ok, () => { img.onload = ok; img.onerror = finish; if (img.complete && img.naturalWidth) ok(); });
  }

  /* keep frames near the playhead decoded, release the rest */
  let head = 0, dir = 1;
  function pump() {
    if (!canBitmap) return;
    const lo = Math.max(0, head - (dir > 0 ? BEHIND : AHEAD));
    const hi = Math.min(TOTAL - 1, head + (dir > 0 ? AHEAD : BEHIND));
    for (let i = 0; i < TOTAL; i++) {
      if (bmps[i] && (i < head - KEEP || i > head + KEEP)) { bmps[i].close && bmps[i].close(); bmps[i] = null; }
    }
    /* nearest first, in the direction of travel */
    for (let d = 0; d <= Math.max(AHEAD, BEHIND) && inflight < DECODERS; d++) {
      for (const i of [head + d * dir, head - d * dir]) {
        if (i < lo || i > hi || bmps[i] || decoding.has(i) || !blobs[i] || inflight >= DECODERS) continue;
        const g = gen;
        decoding.add(i); inflight++;
        createImageBitmap(blobs[i]).then((b) => {
          if (g !== gen) { b.close && b.close(); return; }
          decoding.delete(i); inflight--;
          if (Math.abs(i - head) > KEEP) { b.close && b.close(); } else { bmps[i] = b; if (i === drawnWant) needsDraw = true; else if (!bmps[drawn]) needsDraw = true; }
          pump();
        }, () => { decoding.delete(i); inflight--; });
      }
    }
  }

  const pick = (i) => {
    const has = (k) => (bmps[k] || imgs[k]);
    if (has(i)) return [i, has(i)];
    for (let d = 1; d < TOTAL; d++) {
      if (i - d >= 0 && has(i - d)) return [i - d, has(i - d)];
      if (i + d < TOTAL && has(i + d)) return [i + d, has(i + d)];
    }
    return [-1, null];
  };

  /* ---------- Canvas sizing: backing store = visible part of the source frame ---------- */
  let cssW = 0, cssH = 0, sized = false, crop = null;
  const SRC_DIM = { lg: [1600, 900], sm: [1024, 576], pt: [608, 1080] };
  const sizeCanvas = () => {
    const [iw, ih] = SRC_DIM[SET];
    const s = Math.max(cssW / iw, cssH / ih);           // cover
    const sw = cssW / s, sh = cssH / s;                 // visible source region
    crop = { sx: (iw - sw) / 2, sy: (ih - sh) / 2, sw, sh };
    /* never bigger than the screen needs, never bigger than the source has */
    const k = Math.min(1, (cssW * DPR) / sw);
    const w = Math.max(1, Math.round(sw * k)), h = Math.max(1, Math.round(sh * k));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = k < 1 ? "medium" : "low";
    sized = true; needsDraw = true;
  };

  const drawFrame = (img) => {
    const sw0 = img.width || img.naturalWidth, sh0 = img.height || img.naturalHeight;
    if (!sw0) return;
    const [iw, ih] = SRC_DIM[SET];
    const fx = sw0 / iw, fy = sh0 / ih; // tolerate a frame of unexpected size
    ctx.drawImage(img, crop.sx * fx, crop.sy * fy, crop.sw * fx, crop.sh * fy, 0, 0, cv.width, cv.height);
  };

  /* ---------- Mist pane: painted once per size, animated with transform/opacity ---------- */
  let fontReady = false;
  const paintMist = () => {
    const k = Math.min(DPR, 2);
    const W = Math.round(cssW * k), H = Math.round(cssH * k);
    mist.width = W; mist.height = H;
    mctx.clearRect(0, 0, W, H);
    const g = mctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "rgba(240,236,240,.88)");
    g.addColorStop(0.55, "rgba(246,242,243,.82)");
    g.addColorStop(1, "rgba(250,247,245,.92)");
    mctx.fillStyle = g;
    mctx.fillRect(0, 0, W, H);
    [[0.15, 0.3, 0.45], [0.8, 0.22, 0.4], [0.5, 0.75, 0.55], [0.1, 0.85, 0.35], [0.9, 0.7, 0.4]].forEach(([x, y, r]) => {
      const R = r * Math.max(W, H), X = x * W, Y = y * H;
      const rg = mctx.createRadialGradient(X, Y, 0, X, Y, R);
      rg.addColorStop(0, "rgba(255,255,255,.45)");
      rg.addColorStop(1, "rgba(255,255,255,0)");
      mctx.fillStyle = rg;
      mctx.fillRect(X - R, Y - R, R * 2, R * 2);
    });
    if (!fontReady) return;
    const word = "Alaysa";
    let fs = Math.min(W * 0.4, H * 0.42);
    const font = (n) => `600 ${n}px "Cormorant Garamond", serif`;
    mctx.font = font(fs);
    const mw = mctx.measureText(word).width;
    if (mw > W * 0.86) { fs *= (W * 0.86) / mw; mctx.font = font(fs); }
    mctx.textAlign = "center";
    mctx.textBaseline = "alphabetic";
    if ("letterSpacing" in mctx) mctx.letterSpacing = `${-fs * 0.025}px`;
    const ty = H * 0.47 + fs * 0.3;
    mctx.globalCompositeOperation = "destination-out";
    mctx.fillStyle = "#000";
    mctx.fillText(word, W / 2, ty);
    mctx.globalCompositeOperation = "source-over";
    mctx.lineWidth = Math.max(1, fs * 0.006);
    mctx.strokeStyle = "rgba(60,44,50,.32)";
    mctx.strokeText(word, W / 2, ty + fs * 0.004);
    mctx.strokeStyle = "rgba(255,255,255,.75)";
    mctx.strokeText(word, W / 2, ty - fs * 0.006);
  };
  const fontsDone = () => { if (fontReady) return; fontReady = true; if (cssW) paintMist(); };
  if (document.fonts && document.fonts.load) {
    document.fonts.load('600 100px "Cormorant Garamond"').then(fontsDone, fontsDone);
    setTimeout(fontsDone, 2500);
  } else fontsDone();

  /* ---------- Scroll → story ---------- */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const range = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const CH = { mist: [0, 0.14], lift: [0.14, 0.52], bloom: [0.52, 0.8], glow: [0.8, 1] };
  const frameAt = (p) => {
    if (p <= 0.03) return 0;
    if (p <= CH.lift[1]) return ease(range(p, 0.03, CH.lift[1])) * 92;
    if (p <= CH.bloom[1]) return 92 + range(p, CH.bloom[0], CH.bloom[1]) * 52;
    return 144 + range(p, CH.glow[0], 0.96) * (TOTAL - 1 - 144);
  };
  const win = (p, a, b, f = 0.035) => Math.min(range(p, a, a + f), 1 - range(p, b - f, b));

  /* write a style only when its rounded value changes */
  const memo = new WeakMap();
  const set = (el, prop, val) => {
    let m = memo.get(el); if (!m) memo.set(el, (m = {}));
    if (m[prop] !== val) { m[prop] = val; el.style[prop] = val; }
  };
  const show = (el, o, dy = 18) => {
    o = Math.round(o * 200) / 200;
    set(el, "opacity", String(o));
    set(el, "transform", `translate3d(0,${((1 - o) * dy).toFixed(1)}px,0)`);
    set(el, "visibility", o <= 0 ? "hidden" : "visible");
  };

  let hdrEl = null, lastChapter = -1, lastLight = null, lastBrand = null;
  const apply = (p) => {
    const m = ease(range(p, 0.02, CH.mist[1]));
    const ma = Math.round((1 - m) * 500) / 500;
    set(mist, "opacity", String(ma));
    set(mist, "transform", `scale(${(1 + m * 1.4).toFixed(4)})`);
    set(mist, "visibility", ma <= 0 ? "hidden" : "visible");

    show(chs.intro, 1 - range(p, 0.015, 0.07), -24);
    show(chs.line1, win(p, 0.15, 0.29));
    show(chs.line2, win(p, 0.3, 0.44));
    show(chs.quote, win(p, 0.47, 0.62), 24);
    show(chs.product, win(p, 0.62, 0.8), 24);
    const v = range(p, 0.84, 0.93);
    set(veil, "opacity", (Math.round(ease(v) * 0.9 * 200) / 200).toString());
    set(haze, "opacity", (Math.round((1 - v * 0.6) * 200) / 200).toString());
    show(chs.cta, range(p, 0.88, 0.95), 26);
    set(hudLine, "transform", `scaleX(${p.toFixed(3)})`);

    const light = v > 0.5;
    if (light !== lastLight) { lastLight = light; reel.classList.toggle("is-light", light); }
    const chapter = p < CH.mist[1] ? 0 : p < CH.lift[1] ? 1 : p < CH.bloom[1] ? 2 : 3;
    if (chapter !== lastChapter) { lastChapter = chapter; hudItems.forEach((li, n) => li.classList.toggle("on", n === chapter)); }
    hdrEl = hdrEl || document.querySelector(".site-header");
    const brand = p > CH.mist[1];
    if (hdrEl && brand !== lastBrand) { lastBrand = brand; hdrEl.classList.toggle("show-brand", brand); }
  };

  /* ---------- Geometry, cached (no layout reads in the frame loop) ---------- */
  let reelTop = 0, span = 1;
  const measure = () => {
    const r = reel.getBoundingClientRect();
    reelTop = r.top + scrollY;
    span = Math.max(1, reel.offsetHeight - innerHeight);
    const sr = stage.getBoundingClientRect();
    const w = sr.width, h = sr.height;
    const want = pickSet();
    if (want !== SET && (SET === "" || Math.abs(w - cssW) > 1)) startSet(want);
    if (Math.abs(w - cssW) > 1 || Math.abs(h - cssH) > 1 || !sized) {
      /* the address bar sliding in/out only changes height a little: keep the canvas */
      const onlyBar = Math.abs(w - cssW) <= 1 && cssH && Math.abs(h - cssH) < 140;
      cssW = w; cssH = h;
      if (!onlyBar || !sized) { sizeCanvas(); paintMist(); }
    }
  };

  /* ---------- Smooth wheel scrolling (Lenis); touch stays native ---------- */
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
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute("href").length < 2) return;
      const t = document.querySelector(a.getAttribute("href"));
      if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: 0, duration: 1.6 }); }
    });
  }

  /* ---------- Frame loop ---------- */
  let cur = 0, drawn = -1, drawnWant = -1, needsDraw = true, lastP = -1, running = true;
  function tick(t) {
    if (lenis && !window.gsap) lenis.raf(t);
    const y = window.scrollY;
    const inView = y < reelTop + span + innerHeight;
    if (inView) {
      const p = clamp((y - reelTop) / span);
      const target = frameAt(p);
      cur = reduce ? target : cur + (target - cur) * 0.3;
      if (Math.abs(target - cur) < 0.02) cur = target;
      const want = Math.round(clamp(cur, 0, TOTAL - 1));
      if (want !== head) { dir = want > head ? 1 : -1; head = want; pump(); }
      const [got, img] = pick(want);
      if (img && (got !== drawn || needsDraw)) {
        drawFrame(img);
        drawn = got; needsDraw = false;
        hudFrame.textContent = String(want + 1).padStart(3, "0");
      }
      drawnWant = want;
      if (Math.abs(p - lastP) > 0.0002) { apply(p); lastP = p; }
    }
    if (running) requestAnimationFrame(tick);
  }
  document.addEventListener("visibilitychange", () => {
    const was = running; running = !document.hidden;
    if (running && !was) requestAnimationFrame(tick);
  });

  measure();
  apply(0);
  addEventListener("resize", measure, { passive: true });
  addEventListener("orientationchange", () => setTimeout(measure, 300));
  addEventListener("load", measure);
  if (window.ResizeObserver) new ResizeObserver(() => measure()).observe(document.body);
  requestAnimationFrame(tick);
})();
