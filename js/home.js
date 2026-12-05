/* Home page: sakura blossoms on the branches + GSAP scroll choreography. */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Portrait screens see only the middle of the 1600-wide scene: pull the framing elements inward */
  const fitScene = () => {
    const svg = document.querySelector(".landscape");
    const r = svg.getBoundingClientRect();
    const scale = Math.max(r.width / 1600, r.height / 1000);
    const half = r.width / scale / 2;              // visible half-width in scene units
    const shift = Math.max(0, 800 - half);          // how much is cropped off each side
    const k = shift > 0 ? Math.min(1, 0.55 + half / 1600) : 1;
    document.getElementById("pos-left").setAttribute("transform", `translate(${shift} ${shift ? 40 : 0}) scale(${k})`);
    document.getElementById("pos-right").setAttribute("transform", `translate(${-shift + 1600 * (1 - k)} ${shift ? 40 : 0}) scale(${k})`);
    document.getElementById("pos-torii").setAttribute("transform", shift ? `translate(${shift + 14} ${(1 - 0.62) * 752}) scale(.62) translate(-228 0)` : "");
    const sun = document.querySelector("#sun circle");
    sun.setAttribute("cx", shift ? Math.min(1068, 800 + half - 70) : 1068);
    sun.setAttribute("cy", shift ? 300 : 392);
  };
  fitScene();
  window.addEventListener("resize", fitScene);

  /* Seeded random so the branches always bloom the same way */
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  document.querySelectorAll("#branch-left, #branch-right").forEach((branch) => {
    const blooms = branch.querySelector(".blooms");
    branch.querySelectorAll(".bough").forEach((path, bi) => {
      const len = path.getTotalLength();
      const n = Math.round(len / (bi === 0 ? 26 : 30));
      for (let i = 0; i < n; i++) {
        const t = 0.12 + rnd() * 0.88;
        const pt = path.getPointAtLength(len * t);
        const cluster = rnd() > 0.55 ? 3 : rnd() > 0.4 ? 2 : 1;
        for (let c = 0; c < cluster; c++) {
          const u = document.createElementNS(NS, "use");
          const s = 22 + rnd() * 26;
          const x = pt.x + (rnd() - 0.5) * 46;
          const y = pt.y + (rnd() - 0.45) * 40;
          u.setAttribute("href", "#blossom");
          u.setAttribute("width", s); u.setAttribute("height", s);
          u.setAttribute("x", -s / 2); u.setAttribute("y", -s / 2);
          u.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${Math.round(rnd() * 72)})`);
          u.setAttribute("class", "bloom");
          blooms.appendChild(u);
        }
      }
      /* a few buds */
      for (let i = 0; i < 4; i++) {
        const pt = path.getPointAtLength(len * (0.3 + rnd() * 0.7));
        const b = document.createElementNS(NS, "ellipse");
        b.setAttribute("cx", (pt.x + (rnd() - 0.5) * 30).toFixed(1));
        b.setAttribute("cy", (pt.y + (rnd() - 0.5) * 24).toFixed(1));
        b.setAttribute("rx", 4); b.setAttribute("ry", 6);
        b.setAttribute("fill", "#EFA9B6");
        blooms.appendChild(b);
      }
    });
  });

  const mono = document.querySelector(".hero-mark .mono");
  const parts = mono.querySelectorAll(".m");

  if (!window.gsap || reduce) {
    parts.forEach((p) => (p.style.fill = getComputedStyle(p).stroke));
    document.querySelectorAll(".marumado, .marumado-ring, .window-copy").forEach((el) => (el.style.display = "none"));
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Page-load moment: ink draws the monogram ---------- */
  gsap.set(parts, { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(".marumado-ring circle", { strokeDasharray: 1, strokeDashoffset: 1 });
  const intro = gsap.timeline({ defaults: { ease: "power2.out" } });
  intro
    .from("#sun", { y: 90, opacity: 0, duration: 2.4 }, 0)
    .from("#fuji", { opacity: 0, y: 24, duration: 2 }, 0)
    .from(".bloom", { scale: 0, transformOrigin: "50% 50%", duration: 0.9, stagger: { each: 0.008, from: "random" }, ease: "back.out(2)" }, 0.3)
    .to(parts, { strokeDashoffset: 0, duration: 1.4, stagger: 0.09, ease: "power1.inOut" }, 0.2)
    .to(parts, { fill: (i, el) => (el.classList.contains("spark") ? "#AF8C54" : "#231F1E"), duration: 0.8, stagger: 0.04 }, 1.3)
    .from(".hero-mark .wordmark", { opacity: 0, letterSpacing: "0.7em", duration: 1.6 }, 1.1)
    .from(".hero-mark .rule", { scaleX: 0, duration: 1 }, 1.6)
    .from(".hero-mark .tag", { opacity: 0, y: 10, duration: 1 }, 1.8)
    .from(".hero-kana", { opacity: 0, y: -20, duration: 1.4 }, 1.4)
    .from(".scroll-cue", { opacity: 0, duration: 1 }, 2.2);

  const mm = gsap.matchMedia();

  /* ---------- Hero scroll scene (pinned) ---------- */
  const hero = gsap.timeline({
    scrollTrigger: { trigger: ".hero", start: "top top", end: "+=260%", scrub: 1, pin: true, anticipatePin: 1 }
  });
  hero
    .to(".scroll-cue", { opacity: 0, duration: 0.1 }, 0)
    .to("#sun", { y: -150, duration: 1 }, 0)
    .to("#fuji", { scale: 1.14, y: 34, transformOrigin: "50% 100%", duration: 1.2 }, 0)
    .to("#hills", { y: 20, duration: 1.2 }, 0)
    .to("#torii", { x: -320, scale: 1.08, transformOrigin: "50% 100%", duration: 1.2 }, 0)
    .to("#torii", { opacity: 0, duration: 0.35 }, 0.7)
    .to("#branch-left", { x: -260, y: -60, rotation: -5, transformOrigin: "0% 0%", duration: 1 }, 0)
    .to("#branch-right", { x: 260, y: -60, rotation: 5, transformOrigin: "100% 0%", duration: 1 }, 0)
    .to("#mist-a", { x: -180, duration: 1.4 }, 0)
    .to("#mist-b", { x: 220, y: -30, duration: 1.4 }, 0)
    .to(".hero-mark", { y: -90, opacity: 0, duration: 0.45 }, 0.15)
    .to(".hero-kana", { opacity: 0, y: -40, duration: 0.4 }, 0.15)
    .to(".marumado", { scale: 1, duration: 0.7, ease: "power2.out" }, 0.45)
    .fromTo(".marumado img", { scale: 1.45 }, { scale: 1, duration: 1.1, ease: "none" }, 0.45)
    .to(".marumado-ring circle", { strokeDashoffset: 0, duration: 0.6 }, 0.85)
    .fromTo(".window-copy.left", { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.4 }, 1.0)
    .fromTo(".window-copy.right", { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.4 }, 1.1)
    .to({}, { duration: 0.4 });

  /* ---------- Ritual: horizontal travel on desktop ---------- */
  mm.add("(min-width: 861px)", () => {
    const track = document.querySelector("[data-ritual-track]");
    const dist = () => track.scrollWidth - window.innerWidth;
    const tl = gsap.timeline({
      scrollTrigger: { trigger: ".ritual", start: "top top", end: () => "+=" + dist(), scrub: 0.8, pin: true, invalidateOnRefresh: true, anticipatePin: 1 }
    });
    tl.to(track, { x: () => -dist(), ease: "none" }, 0)
      .to(".ritual-progress i", { scaleX: 1, ease: "none" }, 0);
    gsap.utils.toArray(".ritual-step .arch img").forEach((img) => {
      gsap.fromTo(img, { scale: 1.2 }, { scale: 1, ease: "none", scrollTrigger: { trigger: img.closest(".ritual-panel"), containerAnimation: tl, start: "left right", end: "center center", scrub: true } });
    });
  });

  /* ---------- Soap feature: the rising sun ---------- */
  gsap.fromTo(".sakura-media .sun", { y: 60, opacity: 0 }, { y: 0, opacity: 0.9, ease: "none", scrollTrigger: { trigger: ".sakura", start: "top 80%", end: "center center", scrub: true } });

  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
