/* UNIQUE ANIMATION: Pipeline Railway — a train arriving at the platform.
   Elements slide in from the right (x) with power3 braking, overshoot a
   few px past the stop, then settle back — carriages staggered behind
   the engine. Safe: no-op without GSAP / reduced-motion, never hides
   content in CSS, transform/opacity only, idempotent. */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  if (window.__uniqueAnimDone) return;
  window.__uniqueAnimDone = true;

  var gsap = window.gsap;
  if (!gsap) return; // CDN failed: page stays exactly as it was.
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var hasST = typeof window.ScrollTrigger !== "undefined";
  if (hasST) gsap.registerPlugin(window.ScrollTrigger);

  function visible(el) {
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  function pick(sel) {
    return [].slice.call(document.querySelectorAll(sel)).filter(function (el) {
      return visible(el) && !el.closest("[hidden], dialog");
    });
  }
  /* Train arrival: brake in from +x, tiny overshoot past the platform
     mark, settle to rest. Stagger = carriages following the engine. */
  function arrive(els, delay) {
    if (!els.length) return;
    var tl = gsap.timeline({ delay: delay || 0 });
    tl.fromTo(els,
      { x: 72, autoAlpha: 0 },
      { x: -6, autoAlpha: 1, duration: 0.62, stagger: 0.09, ease: "power3.out" })
      .to(els, {
        x: 0, duration: 0.22, stagger: 0.09, ease: "power2.out",
        clearProps: "transform,opacity,visibility"
      }, "-=0.34");
  }

  function run() {
    /* Engine first: signboard, then headline carriages. */
    var heroBits = pick(".hero .brand, .hero h1, .hero .sub, .hero .hero-actions, .hero .note");
    arrive(heroBits, 0.05);

    /* Departure-board tiles roll in as one rake of carriages. */
    arrive(pick(".stats .stat"), 0.35);

    /* Timetable boards arrive as they enter the platform (viewport). */
    var boards = pick("main .panel, footer");
    if (hasST && boards.length) {
      gsap.set(boards, { x: 72, autoAlpha: 0 });
      window.ScrollTrigger.batch(boards, {
        start: "top 94%",
        once: true,
        onEnter: function (batch) { arrive(batch, 0); }
      });
      /* Safety net: nothing may stay invisible. */
      setTimeout(function () {
        boards.forEach(function (el) {
          if (gsap.getProperty(el, "opacity") === 0) {
            gsap.set(el, { clearProps: "transform,opacity,visibility" });
          }
        });
      }, 3500);
    } else if (boards.length) {
      arrive(boards, 0.5);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();
