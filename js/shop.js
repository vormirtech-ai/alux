/* Product cards + page renderers (home grid, shop page, product page, checkout). */
(function () {
  const P = window.AL_PRODUCTS, fmt = window.AL_FMT, Cart = window.AL_CART;
  const byId = (id) => P.find((p) => p.id === id);
  const priceHTML = (p) => `${fmt(p.price)}${p.compareAt ? `<s>${fmt(p.compareAt)}</s>` : ""}`;
  const claims = (p) => `<div class="claims">${p.claims.map((c) => `<span>${c}</span>`).join("")}</div>`;

  const card = (p) => `
    <article class="card">
      <a class="card-media" href="product.html?id=${p.id}" aria-label="${p.name}">
        <img src="${p.images[0]}" alt="${p.name}" loading="lazy">
        ${p.images[1] ? `<img src="${p.images[1]}" alt="" loading="lazy">` : ""}
        ${p.compareAt ? `<span class="badge">Save ${fmt(p.compareAt - p.price)}</span>` : ""}
      </a>
      <div class="card-body">
        <a class="card-name" href="product.html?id=${p.id}">${p.name}</a>
        <span class="card-price">${priceHTML(p)}</span>
        <span class="card-size">${p.size}</span>
        ${claims(p)}
      </div>
      <button class="btn btn-line card-add" data-add="${p.id}">Add to bag</button>
    </article>`;

  document.querySelectorAll("[data-price]").forEach((el) => { const p = byId(el.dataset.price); if (p) el.innerHTML = priceHTML(p); });

  /* ---------- Home ---------- */
  const homeGrid = document.querySelector('[data-grid="home"]');
  if (homeGrid) homeGrid.innerHTML = P.map(card).join("");

  const track = document.querySelector("[data-ritual-track]");
  if (track) {
    const nums = ["一", "二", "三"];
    track.insertAdjacentHTML("beforeend", P.filter((p) => p.step).map((p, i) => `
      <div class="ritual-panel ritual-step">
        <div class="step-media"><div class="arch frame-gold"><img src="${p.images[0]}" alt="${p.name}" loading="lazy"></div></div>
        <div class="step-copy">
          <span class="step-num jp" lang="ja" aria-label="Step ${i + 1}">${nums[i]}</span>
          <h3 class="step-name">${p.step}</h3>
          <p class="product-title">${p.name} <span style="color:var(--ink-faint)">· ${p.size}</span></p>
          ${claims(p)}
          <p>${p.desc}</p>
          <p class="script">${p.script}</p>
          <div class="buy-row"><span class="price">${priceHTML(p)}</span><button class="btn btn-solid" data-add="${p.id}">Add to bag</button><a class="link-btn" href="product.html?id=${p.id}">Details</a></div>
        </div>
      </div>`).join(""));
  }

  /* ---------- Shop ---------- */
  const shopGrid = document.querySelector('[data-grid="shop"]');
  if (shopGrid) {
    const filters = document.querySelector(".filters");
    let cat = new URLSearchParams(location.search).get("c") || "all";
    if (!window.AL_CATEGORIES[cat]) cat = "all";
    filters.innerHTML = Object.entries(window.AL_CATEGORIES)
      .map(([k, v]) => `<button class="chip" data-cat="${k}" aria-pressed="${k === cat}">${v}</button>`).join("");
    const draw = () => {
      const list = P.filter((p) => cat === "all" || p.category === cat);
      shopGrid.innerHTML = list.map(card).join("");
      document.querySelector("[data-count]").textContent = `${list.length} ${list.length === 1 ? "product" : "products"}`;
    };
    filters.addEventListener("click", (e) => {
      const b = e.target.closest("[data-cat]"); if (!b) return;
      cat = b.dataset.cat;
      filters.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c === b));
      history.replaceState(null, "", cat === "all" ? "shop.html" : `shop.html?c=${cat}`);
      draw();
    });
    draw();
  }

  /* ---------- Product ---------- */
  const pdp = document.querySelector("[data-pdp]");
  if (pdp) {
    const p = byId(new URLSearchParams(location.search).get("id")) || P[0];
    document.title = `${p.name} — Alaysa Luxe`;
    let qty = 1;
    pdp.innerHTML = `
      <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> / <a href="shop.html">Shop</a> / <span>${p.name}</span></nav>
      <div class="pdp-grid">
        <div class="gallery">
          <div class="thumbs">${p.images.map((src, i) => `<button data-shot="${i}" aria-current="${i === 0}" aria-label="View image ${i + 1}"><img src="${src}" alt=""></button>`).join("")}</div>
          <div class="main-shot"><img src="${p.images[0]}" alt="${p.name}" data-main></div>
        </div>
        <div class="pdp-info">
          ${p.kana ? `<span class="kana jp" lang="ja">${p.kana}</span>` : ""}
          ${p.step ? `<span class="label step-label">Step ${["one", "two", "three"][P.filter((x) => x.step).indexOf(p)]} · ${p.step}</span>` : ""}
          <h1>${p.name}</h1>
          ${claims(p)}
          <span class="price">${priceHTML(p)} <span class="card-size" style="margin-left:.6em">${p.size}</span></span>
          <p class="lead">${p.desc}</p>
          <p class="note">${p.note}</p>
          <div class="pdp-buy">
            <div class="stepper" aria-label="Quantity"><button data-pq="-1" aria-label="One less">−</button><span data-qty>1</span><button data-pq="1" aria-label="One more">+</button></div>
            <button class="btn btn-solid" data-add="${p.id}" data-qty="1">Add to bag · ${fmt(p.price)}</button>
          </div>
          <p class="fine">Free shipping on orders over ₹999. Ships in 3–6 days.</p>
          <p class="script">${p.script}</p>
          <div class="promise-inline">
            <div><svg><use href="#i-leaf"/></svg>Natural ingredients</div>
            <div><svg><use href="#i-drop"/></svg>No harsh chemicals</div>
            <div><svg><use href="#i-heart"/></svg>All skin types</div>
          </div>
          <details open><summary>How to use</summary><p>${p.use}</p></details>
          <details><summary>Shipping &amp; returns</summary><p>Orders ship within 48 hours and arrive in 3–6 days across India. Unopened products can be returned within 14 days.</p></details>
        </div>
      </div>`;
    const addBtn = pdp.querySelector("[data-add]");
    pdp.addEventListener("click", (e) => {
      const s = e.target.closest("[data-shot]");
      if (s) {
        pdp.querySelector("[data-main]").src = p.images[+s.dataset.shot];
        pdp.querySelectorAll("[data-shot]").forEach((b) => b.setAttribute("aria-current", b === s));
      }
      const q = e.target.closest("[data-pq]");
      if (q) {
        qty = Math.max(1, Math.min(10, qty + +q.dataset.pq));
        pdp.querySelector("[data-qty]").textContent = qty;
        addBtn.dataset.qty = qty;
        addBtn.textContent = `Add to bag · ${fmt(p.price * qty)}`;
      }
    });
    const rel = document.querySelector('[data-grid="related"]');
    if (rel) rel.innerHTML = P.filter((x) => x.id !== p.id).slice(0, 3).map(card).join("");
  }

  /* ---------- Checkout ---------- */
  const co = document.querySelector("[data-checkout-page]");
  if (co) {
    const sum = co.querySelector("[data-summary]");
    const drawSum = () => {
      const items = Cart.items(), sub = Cart.subtotal(), ship = sub >= 999 || sub === 0 ? 0 : 79;
      sum.innerHTML = items.length
        ? items.map((l) => { const p = byId(l.id); return `<div class="line"><img src="${p.images[0]}" alt="" width="72" height="90"><div class="line-info"><span class="line-name">${p.name}</span><span class="line-size">${p.size} · Qty ${l.qty}</span></div><div class="line-price">${fmt(p.price * l.qty)}</div></div>`; }).join("") +
          `<div class="sum-row" style="margin-top:12px"><span>Subtotal</span><span>${fmt(sub)}</span></div>
           <div class="sum-row"><span>Shipping</span><span>${ship ? fmt(ship) : "Free"}</span></div>
           <div class="sum-row total"><span>Total</span><span>${fmt(sub + ship)}</span></div>`
        : `<p style="color:var(--ink-soft)">Your bag is empty. <a class="link-btn" href="shop.html">Browse the collection</a></p>`;
      co.querySelector("[data-place]").classList.toggle("is-disabled", !items.length);
    };
    document.addEventListener("bag:change", drawSum);
    drawSum();
    co.querySelector("form").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!Cart.items().length) return;
      const name = co.querySelector("#co-name").value.split(" ")[0];
      const order = "AL" + Date.now().toString().slice(-6);
      Cart.clear();
      co.innerHTML = `<div class="done">${window.AL_MONO()}<h1>Thank you, ${name}.</h1><p>Order ${order} is confirmed. We'll email your tracking link as soon as it ships.</p><p class="script" style="font-size:1.8rem">Thank you for being a part of our journey</p><a class="btn btn-line" href="shop.html" style="margin-top:20px">Continue shopping</a></div>`;
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();
