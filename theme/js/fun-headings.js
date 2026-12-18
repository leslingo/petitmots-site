/* PetitMots playful headings: wraps heading letters in coloured spans.
   Screen readers get the heading's aria-label; the letter spans are aria-hidden. */
(function () {
  "use strict";
  var SEL = [
    "h2.title",
    ".services_part h1", ".why_choose h1",
    "main h1", "main h2", "main h3",
    "section h1", ".tz-parents h2", ".tz-sing h3", ".lg-friend h3",
    ".section-title h2", ".theme-heading h3", "h4"
  ].join(",");
  var COLORS = 5;

  function graphemes(s) {
    if (window.Intl && Intl.Segmenter) {
      return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s), function (x) { return x.segment; });
    }
    return Array.from(s.normalize("NFC"));
  }

  function decorate(h) {
    if (h.classList.contains("pm-fun")) return;
    var label = (h.textContent || "").replace(/\s+/g, " ").trim();
    if (!label) return;

    var walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);

    var idx = 0;
    nodes.forEach(function (node) {
      var text = node.nodeValue;
      if (!text.trim()) return;
      var frag = document.createDocumentFragment();
      var lead = text.match(/^\s*/)[0], tail = text.match(/\s*$/)[0];
      var core = text.slice(lead.length, text.length - tail.length);
      if (lead) frag.appendChild(document.createTextNode(" "));
      core.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
        var w = document.createElement("span");
        w.className = "pm-w";
        w.setAttribute("aria-hidden", "true");
        graphemes(part).forEach(function (g) {
          var l = document.createElement("span");
          l.className = "pm-l pm-c" + (idx % COLORS);
          l.style.setProperty("--i", String(Math.min(idx, 22)));
          l.textContent = g;
          w.appendChild(l);
          idx++;
        });
        frag.appendChild(w);
      });
      if (tail) frag.appendChild(document.createTextNode(" "));
      node.parentNode.replaceChild(frag, node);
    });

    h.setAttribute("aria-label", label);
    h.classList.add("pm-fun");
    if (getComputedStyle(h).textAlign !== "center") h.classList.add("pm-left");

    var tag = h.tagName.toLowerCase();
    var dark = !!h.closest(".bredcrumb-section");
    if (dark) h.classList.add("pm-on-dark");

    var big = (tag === "h1" || tag === "h2" || dark);
    if (big) {
      h.classList.add("pm-deco-on");
      var a = document.createElement("span"), b = document.createElement("span");
      a.className = "pm-deco pm-star pm-star-a";
      b.className = "pm-deco pm-star pm-star-b";
      a.setAttribute("aria-hidden", "true");
      b.setAttribute("aria-hidden", "true");
      h.insertBefore(a, h.firstChild);
      h.appendChild(document.createTextNode(" "));
      h.appendChild(b);
    }

    // one-time pop on scroll-in (skipped for reduced motion or no observer support)
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce && "IntersectionObserver" in window && tag !== "h3") {
      var r = h.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.9) {
        h.classList.add("pm-wait");
        io.observe(h);
      }
    }
  }

  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.remove("pm-wait");
        e.target.classList.add("pm-pop");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.2, rootMargin: "0px 0px -8% 0px" }) : null;

  function run() {
    var list = document.querySelectorAll(SEL);
    for (var i = 0; i < list.length; i++) {
      var h = list[i];
      if (h.closest("header, nav, footer")) continue;
      if (h.tagName === "H4" && !/Questions/.test(h.textContent)) continue;
      decorate(h);
    }
    // h4 card titles on coloured cards: rounded font only, keep white
    document.querySelectorAll(".single_fetures_part h4").forEach(function (h) { h.classList.add("pm-fun"); });
    // safety: never leave letters hidden
    setTimeout(function () {
      document.querySelectorAll(".pm-wait").forEach(function (h) { h.classList.remove("pm-wait"); });
    }, 6000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
