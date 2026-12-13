/* Language switch + scroll reveal. No dependencies. */
(function () {
  "use strict";

  var KEY = "rm-portfolio-lang";
  var root = document.documentElement;
  var btn = document.getElementById("lang");
  var nav = document.querySelector(".site-nav");

  var COPY = {
    ar: {
      title: "\u0631\u0628\u064a\u0639 \u0645\u062d\u0645\u0648\u062f \u2014 Rabea Mahmoud \u00b7 Front-end developer",
      switchTo: "\u062a\u0628\u062f\u064a\u0644 \u0625\u0644\u0649 \u0627\u0644\u0639\u0631\u0628\u064a\u0629",
      navLabel: "\u0623\u0642\u0633\u0627\u0645 \u0627\u0644\u0635\u0641\u062d\u0629"
    },
    en: {
      title: "Rabea Mahmoud \u2014 \u0631\u0628\u064a\u0639 \u0645\u062d\u0645\u0648\u062f \u00b7 Front-end developer",
      switchTo: "Switch to English",
      navLabel: "Sections"
    }
  };

  function apply(lang) {
    var isAr = lang === "ar";
    var c = isAr ? COPY.ar : COPY.en;

    root.setAttribute("lang", isAr ? "ar" : "en");
    root.setAttribute("dir", isAr ? "rtl" : "ltr");
    document.title = c.title;

    var nodes = document.querySelectorAll("[data-en][data-ar]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var text = el.getAttribute(isAr ? "data-ar" : "data-en");
      if (text !== null) el.textContent = text;
    }

    if (btn) btn.setAttribute("aria-label", c.switchTo);
    if (nav) nav.setAttribute("aria-label", c.navLabel);

    try { localStorage.setItem(KEY, lang); } catch (e) { /* private mode */ }
  }

  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* ignore */ }
  apply(saved === "en" ? "en" : "ar");

  if (btn) {
    btn.addEventListener("click", function () {
      apply(root.getAttribute("lang") === "ar" ? "en" : "ar");
    });
  }

  /* ---------- reveal on scroll ---------- */
  var items = document.querySelectorAll(".reveal");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduce || !("IntersectionObserver" in window)) {
    for (var j = 0; j < items.length; j++) items[j].classList.add("in");
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    for (var k = 0; k < items.length; k++) io.observe(items[k]);
  }
})();
