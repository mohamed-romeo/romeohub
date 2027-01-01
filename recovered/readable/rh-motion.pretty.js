/* Romeo Hub — page motion layer.
   Nothing here holds the tap back: the router handles the click exactly as it would
   without this file. The only work is a 100ms opacity fade-in the moment the new page
   paints, run on the compositor. No view-transition snapshots, no click replay, no
   reflow, no listeners that touch layout. */
(function () {
  "use strict";
  if (window.__rhMotion) return;
  window.__rhMotion = 1;

  var doc = document;
  var mq = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;
  var lastKey = location.pathname + location.search;
  var lastPaint = 0;

  function reduced() {
    return !!(mq && mq.matches);
  }

  function fadeIn() {
    if (reduced()) return;
    var now = Date.now();
    if (now - lastPaint < 150) return;
    lastPaint = now;
    var el = doc.getElementById("root") || doc.body;
    if (!el) return;
    if (el.animate) {
      el.animate([{ opacity: 0.55 }, { opacity: 1 }], {
        duration: 100,
        easing: "ease-out",
      });
    } else {
      el.classList.remove("rh-in");
      el.classList.add("rh-in");
      setTimeout(function () {
        el.classList.remove("rh-in");
      }, 200);
    }
  }

  function watch() {
    var el = doc.getElementById("root");
    if (!el) {
      setTimeout(watch, 60);
      return;
    }
    if (!window.MutationObserver) return;
    new MutationObserver(function () {
      var k = location.pathname + location.search;
      if (k === lastKey) return;
      lastKey = k;
      fadeIn();
    }).observe(el, { childList: true, subtree: true });
  }

  window.addEventListener("popstate", function () {
    lastKey = location.pathname + location.search;
    fadeIn();
  });

  if (doc.readyState === "loading")
    doc.addEventListener("DOMContentLoaded", watch);
  else watch();
})();
