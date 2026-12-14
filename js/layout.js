/* Shared chrome: logo sprite, header, bag drawer, footer, cart store, falling petals. */
(function () {
  const P = window.AL_PRODUCTS || [];
  const fmt = (n) => "₹" + n.toLocaleString("en-IN");
  window.AL_FMT = fmt;

  /* ---------- Logo sprite (hand-drawn AL monogram + sakura blossom) ---------- */
  const sprite = `
  <svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <defs>
      <radialGradient id="petalGrad" cx="50%" cy="85%" r="90%">
        <stop offset="0" stop-color="#E7A2AE"/>
        <stop offset=".35" stop-color="#F6D3D8"/>
        <stop offset="1" stop-color="#FFF8F8"/>
      </radialGradient>
    </defs>
    <symbol id="al-mono" viewBox="6 6 90 84">
      <path class="m" d="M37 13 L42.6 13 L64.4 85 L56 85 Z"/>
      <path class="m" d="M37 13 L38.7 13 L15.2 85 L13.6 85 Z"/>
      <path class="m" d="M22.4 59.4 L49.2 59.4 L49.6 60.8 L22 60.8 Z"/>
      <path class="m" d="M8.6 84.4 L20.4 84.4 L20.4 85.8 L8.6 85.8 Z"/>
      <path class="m" d="M50.6 84.4 L64.4 84.4 L64.4 85.8 L50.6 85.8 Z"/>
      <path class="m" d="M63 36.6 L64.7 36.6 L64.7 85 L63 85 Z"/>
      <path class="m" d="M59.6 36 L68 36 L68 37.3 L59.6 37.3 Z"/>
      <path class="m" d="M63 81.2 L88.4 81.2 C90 79.4 90.8 77 91 73.6 L92 73.6 L91.4 85.8 L63 85.8 Z"/>
      <path class="m spark" d="M76 18.5 Q76.9 26.2 84.5 27.2 Q76.9 28.2 76 35.9 Q75.1 28.2 67.5 27.2 Q75.1 26.2 76 18.5 Z"/>
    </symbol>
    <symbol id="blossom" viewBox="-10 -10 20 20">
      <g>
        ${[0, 72, 144, 216, 288].map(r => `<path transform="rotate(${r})" fill="url(#petalGrad)" stroke="#E9B7BF" stroke-width=".25" d="M0 -.6 C-3.4 -2.4 -4 -7.2 -1.3 -9 L0 -7.7 L1.3 -9 C4 -7.2 3.4 -2.4 0 -.6Z"/>`).join("")}
        ${[18, 90, 162, 234, 306, 54, 126, 198, 270, 342].map((r, i) => `<g transform="rotate(${r})"><line y1="-.8" y2="${i % 2 ? -3.4 : -4.2}" stroke="#C9926C" stroke-width=".28"/><circle cy="${i % 2 ? -3.6 : -4.4}" r=".42" fill="#C99A4E"/></g>`).join("")}
        <circle r="1" fill="#D9808F"/>
      </g>
    </symbol>
    <symbol id="i-leaf" viewBox="0 0 24 24"><path d="M5 19C5 10 10 5 19 5c0 9-5 14-14 14Zm0 0 8-8" fill="none" stroke="currentColor" stroke-width="1"/></symbol>
    <symbol id="i-drop" viewBox="0 0 24 24"><path d="M12 3.5s6 6.6 6 10.6a6 6 0 0 1-12 0c0-4 6-10.6 6-10.6Z" fill="none" stroke="currentColor" stroke-width="1"/><path d="M8 8l8 10" stroke="currentColor" stroke-width="1"/></symbol>
    <symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 19.5S4.5 15 4.5 9.6A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7.5 1.6C19.5 15 12 19.5 12 19.5Z" fill="none" stroke="currentColor" stroke-width="1"/></symbol>
    <symbol id="i-bag" viewBox="0 0 24 24"><path d="M5 8.5h14l-1 11.5H6L5 8.5Z M9 8.5V7a3 3 0 0 1 6 0v1.5" fill="none" stroke="currentColor" stroke-width="1.1"/></symbol>
    <symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="1.1"/></symbol>
    <symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 9h16M4 15h16" stroke="currentColor" stroke-width="1.1"/></symbol>
  </svg>`;
  document.body.insertAdjacentHTML("afterbegin", sprite);

  const mono = (cls = "") => `<svg class="mono ${cls}" viewBox="6 6 90 84" aria-hidden="true"><use href="#al-mono"/></svg>`;
  window.AL_MONO = mono;

  const page = document.body.dataset.page || "";
  const home = page === "home";
  const link = (h) => (home && h.startsWith("#") ? h : (h.startsWith("#") ? "index.html" + h : h));

  /* ---------- Header ---------- */
  const header = document.querySelector("[data-header]");
  if (header) {
    header.outerHTML = `
    <header class="site-header ${home ? "is-over-hero" : ""}">
      <nav class="nav nav-left" aria-label="Main">
        <button class="icon-btn menu-btn" aria-label="Open menu" aria-expanded="false"><svg><use href="#i-menu"/></svg></button>
        <a href="shop.html" ${page === "shop" ? 'aria-current="page"' : ""}>Shop</a>
        <a href="${link("#ritual")}">The ritual</a>
        <a href="${link("#sakura")}">Sakura soap</a>
      </nav>
      <a class="brand" href="index.html" aria-label="Alaysa Luxe home">
        ${mono()}
        <span class="wordmark">Alaysa Luxe</span>
      </a>
      <nav class="nav nav-right" aria-label="Account">
        <a href="${link("#story")}">Our story</a>
        <button class="bag-btn" data-open-bag aria-label="Open bag">
          <svg><use href="#i-bag"/></svg><span>Bag</span><b class="bag-count" data-bag-count>0</b>
        </button>
      </nav>
    </header>
    <div class="mobile-menu" hidden>
      <a href="shop.html">Shop all</a>
      <a href="${link("#ritual")}">The ritual</a>
      <a href="${link("#sakura")}">Sakura soap</a>
      <a href="${link("#story")}">Our story</a>
    </div>`;
  }

  /* ---------- Footer ---------- */
  const footer = document.querySelector("[data-footer]");
  if (footer) {
    footer.outerHTML = `
    <footer class="site-footer">
      <div class="footer-mark">
        ${mono()}
        <span class="wordmark">Alaysa Luxe</span>
        <p class="script">Pure care, real results</p>
      </div>
      <div class="footer-cols">
        <div><h4>Shop</h4>
          <a href="product.html?id=japanese-brightening-soap">Japanese Brightening Soap</a>
          <a href="product.html?id=moroccan-nila-face-wash">Moroccan Nila Face Wash</a>
          <a href="product.html?id=brightening-serum">Brightening Serum</a>
          <a href="product.html?id=brightening-cream">Brightening Cream</a>
          <a href="shop.html?c=sets">Sets &amp; gifts</a></div>
        <div><h4>Help</h4>
          <a href="checkout.html">Checkout</a>
          <a href="mailto:hello@alaysaluxe.com">hello@alaysaluxe.com</a>
          <span>Shipping across India in 3–6 days</span></div>
        <form class="newsletter" onsubmit="event.preventDefault();this.querySelector('p').textContent='You\\'re on the list. Watch your inbox for our next blossom.';this.reset();">
          <h4>Letters from the garden</h4>
          <label for="nl-email" class="sr-only">Email address</label>
          <div class="nl-row"><input id="nl-email" type="email" required placeholder="Your email address"><button type="submit">Join</button></div>
          <p>New launches and rituals, once a month.</p>
        </form>
      </div>
      <div class="footer-base"><span>© ${new Date().getFullYear()} Alaysa Luxe</span><span lang="ja" class="jp">桜の輝き</span></div>
    </footer>`;
  }

  /* ---------- Bag drawer ---------- */
  document.body.insertAdjacentHTML("beforeend", `
    <div class="scrim" data-close-bag hidden></div>
    <aside class="drawer" aria-label="Your bag" aria-hidden="true" tabindex="-1">
      <div class="drawer-head"><h3>Your bag</h3><button class="icon-btn" data-close-bag aria-label="Close bag"><svg><use href="#i-close"/></svg></button></div>
      <div class="drawer-body" data-bag-items></div>
      <div class="drawer-foot">
        <div class="subtotal"><span>Subtotal</span><strong data-bag-subtotal>₹0</strong></div>
        <p class="fine">Free shipping on orders over ₹999. Taxes included.</p>
        <a class="btn btn-solid btn-block" href="checkout.html" data-checkout>Checkout</a>
      </div>
    </aside>
    <div class="toast" role="status" aria-live="polite"></div>
    <canvas class="petals" aria-hidden="true"></canvas>`);

  /* ---------- Cart store ---------- */
  const KEY = "alaysa-bag";
  let bag = [];
  try { bag = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { bag = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch (e) {} };
  const find = (id) => P.find((p) => p.id === id);

  const Cart = {
    items: () => bag.filter((l) => find(l.id)),
    count: () => Cart.items().reduce((s, l) => s + l.qty, 0),
    subtotal: () => Cart.items().reduce((s, l) => s + find(l.id).price * l.qty, 0),
    add(id, qty = 1) {
      const l = bag.find((x) => x.id === id);
      l ? (l.qty += qty) : bag.push({ id, qty });
      save(); render(); toast(`${find(id).name} added to your bag`);
    },
    set(id, qty) {
      bag = bag.map((l) => (l.id === id ? { ...l, qty } : l)).filter((l) => l.qty > 0);
      save(); render();
    },
    clear() { bag = []; save(); render(); }
  };
  window.AL_CART = Cart;

  const drawer = document.querySelector(".drawer");
  const scrim = document.querySelector(".scrim");
  function render() {
    document.querySelectorAll("[data-bag-count]").forEach((el) => {
      el.textContent = Cart.count();
      el.classList.toggle("has", Cart.count() > 0);
    });
    const box = document.querySelector("[data-bag-items]");
    const items = Cart.items();
    box.innerHTML = items.length
      ? items.map((l) => {
          const p = find(l.id);
          return `<div class="line">
            <img src="${p.images[0]}" alt="" width="72" height="90">
            <div class="line-info">
              <a href="product.html?id=${p.id}" class="line-name">${p.name}</a>
              <span class="line-size">${p.size}</span>
              <div class="stepper" aria-label="Quantity">
                <button data-q="${p.id}" data-d="-1" aria-label="One less">−</button><span>${l.qty}</span><button data-q="${p.id}" data-d="1" aria-label="One more">+</button>
              </div>
            </div>
            <div class="line-price">${fmt(p.price * l.qty)}<button class="link-btn" data-rm="${p.id}">Remove</button></div>
          </div>`;
        }).join("")
      : `<div class="empty">${mono("empty-mono")}<p>Your bag is empty.</p><a class="btn btn-line" href="shop.html">Browse the collection</a></div>`;
    document.querySelector("[data-bag-subtotal]").textContent = fmt(Cart.subtotal());
    document.querySelector("[data-checkout]").classList.toggle("is-disabled", !items.length);
    document.dispatchEvent(new CustomEvent("bag:change"));
  }

  let lastFocus;
  function openBag() {
    lastFocus = document.activeElement;
    scrim.hidden = false;
    requestAnimationFrame(() => { drawer.classList.add("open"); scrim.classList.add("open"); });
    drawer.setAttribute("aria-hidden", "false");
    drawer.focus();
  }
  function closeBag() {
    drawer.classList.remove("open"); scrim.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    setTimeout(() => (scrim.hidden = true), 400);
    lastFocus && lastFocus.focus();
  }
  window.AL_OPEN_BAG = openBag;

  document.addEventListener("click", (e) => {
    const t = e.target.closest("button, a");
    if (!t) return;
    if (t.matches("[data-open-bag]")) openBag();
    else if (t.matches("[data-close-bag]")) closeBag();
    else if (t.dataset.add) { Cart.add(t.dataset.add, +(t.dataset.qty || 1)); }
    else if (t.dataset.q) { const l = bag.find((x) => x.id === t.dataset.q); Cart.set(t.dataset.q, l.qty + +t.dataset.d); }
    else if (t.dataset.rm) Cart.set(t.dataset.rm, 0);
    else if (t.matches(".menu-btn")) {
      const m = document.querySelector(".mobile-menu");
      const open = m.hidden;
      m.hidden = !open; t.setAttribute("aria-expanded", String(open));
    } else if (t.closest(".mobile-menu")) document.querySelector(".mobile-menu").hidden = true;
  });
  scrim.addEventListener("click", closeBag);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && drawer.classList.contains("open")) closeBag(); });

  let tTimer;
  function toast(msg) {
    const el = document.querySelector(".toast");
    el.innerHTML = `<span>${msg}</span><button class="link-btn" data-open-bag>View bag</button>`;
    el.classList.add("show");
    clearTimeout(tTimer);
    tTimer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  /* Header state on scroll */
  const hdr = document.querySelector(".site-header");
  const reelEl = document.querySelector(".reel");
  const solidAt = () => (reelEl ? reelEl.offsetTop + reelEl.offsetHeight - window.innerHeight * 1.05 : home ? window.innerHeight * 0.6 : 10);
  const onScroll = () => hdr && hdr.classList.toggle("is-solid", window.scrollY > solidAt());
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  render();

  /* ---------- Falling sakura petals ----------
     One petal is painted once to a small sprite; each frame only blits it,
     so the overlay stays cheap on phones. */
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cv = document.querySelector(".petals");
  if (!reduce && cv && cv.getContext) {
    const ctx = cv.getContext("2d");
    const mobile = Math.min(innerWidth, innerHeight) < 700;
    const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
    const N = home ? (mobile ? 14 : 24) : (mobile ? 6 : 10);
    let W, H;
    const size = () => {
      const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
      if (w === W && Math.abs(h - H) < 160 * dpr) return; /* ignore the mobile address bar */
      W = cv.width = w; H = cv.height = h;
    };
    size(); addEventListener("resize", size, { passive: true });

    /* sprite */
    const S = Math.round(32 * dpr);
    const sp = document.createElement("canvas");
    sp.width = sp.height = S;
    const sc = sp.getContext("2d");
    const g = sc.createLinearGradient(0, 0, 0, S);
    g.addColorStop(0, "#FFF3F4"); g.addColorStop(1, "#EFB1BC");
    sc.fillStyle = g;
    sc.translate(S / 2, S / 2);
    const s = S * 0.46;
    sc.beginPath();
    sc.moveTo(0, s);
    sc.bezierCurveTo(-s * 0.9, s * 0.3, -s * 0.7, -s * 0.8, -s * 0.15, -s);
    sc.lineTo(0, -s * 0.78);
    sc.lineTo(s * 0.15, -s);
    sc.bezierCurveTo(s * 0.7, -s * 0.8, s * 0.9, s * 0.3, 0, s);
    sc.fill();

    const petals = [];
    const spawn = (p, top) => Object.assign(p, {
      x: Math.random() * W, y: top ? -20 * dpr : Math.random() * H,
      s: (5 + Math.random() * 7) * dpr, vy: (0.35 + Math.random() * 0.6) * dpr,
      sway: Math.random() * 6.28, sw: 0.6 + Math.random() * 1.2, r: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 0.03, flip: Math.random() * 6.28, a: 0.55 + Math.random() * 0.4
    });
    for (let i = 0; i < N; i++) petals.push(spawn({}, false));
    let run = !document.hidden, last = 0;
    document.addEventListener("visibilitychange", () => { const was = run; run = !document.hidden; if (run && !was) requestAnimationFrame(tick); });
    function tick(t) {
      if (!run) return;
      const k = last ? Math.min(3, (t - last) / 16.7) : 1; /* same speed at 60 or 120 Hz */
      last = t;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (const p of petals) {
        p.sway += 0.012 * k; p.flip += 0.02 * k; p.r += p.vr * k;
        p.y += p.vy * k; p.x += (Math.sin(p.sway) * p.sw * dpr * 0.6 + 0.25 * dpr) * k;
        if (p.y > H + 30 || p.x > W + 30) spawn(p, true);
        const sy = Math.abs(Math.cos(p.flip)) * 0.7 + 0.3;
        const c = Math.cos(p.r), sn = Math.sin(p.r), q = (p.s * 2.2) / S;
        ctx.globalAlpha = p.a;
        ctx.setTransform(c * q, sn * q, -sn * sy * q, c * sy * q, p.x, p.y);
        ctx.drawImage(sp, -S / 2, -S / 2);
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
})();
