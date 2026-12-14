/* Home page: GSAP scroll choreography below the hero film (the film itself is js/reel.js). */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!window.gsap || !window.ScrollTrigger || reduce) return;

  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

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

  /* ---------- Story: copy rises out of the mist ---------- */
  gsap.from(".story-copy > *", { opacity: 0, y: 30, filter: "blur(6px)", stagger: 0.08, duration: 1, ease: "power2.out", scrollTrigger: { trigger: ".story", start: "top 70%" } });

  /* ---------- Soap feature: the rising sun ---------- */
  gsap.fromTo(".sakura-media .sun", { y: 60, opacity: 0 }, { y: 0, opacity: 0.9, ease: "none", scrollTrigger: { trigger: ".sakura", start: "top 80%", end: "center center", scrub: true } });

  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
