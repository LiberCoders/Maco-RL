"use strict";

(function () {
  var targets = Array.from(document.querySelectorAll("[data-reveal]"));
  if (!targets.length || !("IntersectionObserver" in window)) return;
  var preference = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var observer = null;
  var configuredHeight = 0;
  var resizeFrame = null;

  function reset() {
    if (observer) observer.disconnect();
    observer = null;
    targets.forEach(function (target) {
      target.classList.remove("reveal-ready", "is-revealed");
    });
  }

  function configure() {
    reset();
    configuredHeight = window.innerHeight;
    if (preference && preference.matches) return;
    // Reveal after the content enters 25% of the viewport height from the bottom.
    var bottomInset = Math.round(configuredHeight * 0.25);
    var revealLine = configuredHeight - bottomInset;
    var nextObserver;
    try {
      nextObserver = new window.IntersectionObserver(function (entries) {
        if (observer !== nextObserver) return;
        entries.forEach(function (entry) {
          // Reveal on entry from below, and reverse when scrolling back past
          // the lower edge. Content above the viewport stays readable.
          var visible = entry.isIntersecting || entry.boundingClientRect.top < 0;
          entry.target.classList.toggle("is-revealed", visible);
        });
      }, {rootMargin: "0px 0px -" + bottomInset + "px 0px", threshold: 0});
      observer = nextObserver;
      targets.forEach(function (target) {
        var visible = target.getBoundingClientRect().top < revealLine;
        target.classList.toggle("is-revealed", visible);
        target.classList.add("reveal-ready");
        observer.observe(target);
      });
    } catch (error) {
      // An unavailable observer must never leave any publication content hidden.
      reset();
    }
  }

  document.addEventListener("focusin", function (event) {
    var target = event.target.closest && event.target.closest("[data-reveal]");
    if (target) target.classList.add("is-revealed");
  });
  if (preference && preference.addEventListener) preference.addEventListener("change", configure);
  else if (preference && preference.addListener) preference.addListener(configure);
  window.addEventListener("resize", function () {
    if (window.innerHeight === configuredHeight || resizeFrame !== null) return;
    resizeFrame = window.requestAnimationFrame(function () {
      resizeFrame = null;
      if (window.innerHeight !== configuredHeight) configure();
    });
  }, {passive: true});
  configure();
}());
