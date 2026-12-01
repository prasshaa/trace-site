// Reads DEMO_URL and CONTACT_URL from config.js.
(function () {
  document.documentElement.classList.add("js");

  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  function httpOrMailto(value) {
    if (!value) return "";
    if (/^mailto:/i.test(value)) {
      return /^mailto:\s*$/i.test(value) ? "" : value;
    }
    try {
      var parsed = new URL(value);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") return value;
    } catch (err) {
      return "";
    }
    return "";
  }

  ready(function () {
    var demoRaw = typeof DEMO_URL === "string" ? DEMO_URL.trim() : "";
    var contactRaw = typeof CONTACT_URL === "string" ? CONTACT_URL.trim() : "";
    var demoUrl = httpOrMailto(demoRaw);
    var contactUrl = httpOrMailto(contactRaw);

    document.querySelectorAll("[data-demo]").forEach(function (node) {
      if (!demoUrl) {
        node.textContent = "Demo opening soon";
        node.setAttribute("aria-disabled", "true");
        if (node.tagName === "BUTTON") node.disabled = true;
        if (node.tagName === "A") {
          node.removeAttribute("href");
          node.setAttribute("tabindex", "-1");
        }
        return;
      }

      var link = document.createElement("a");
      link.className = node.className;
      link.setAttribute("data-demo", "");
      link.href = demoUrl;
      link.textContent = node.getAttribute("data-label") || "Try the demo";
      node.replaceWith(link);
    });

    document.querySelectorAll("[data-contact]").forEach(function (node) {
      if (!contactUrl) {
        node.hidden = true;
        node.removeAttribute("href");
        return;
      }
      node.hidden = false;
      node.href = contactUrl;
      if (/^mailto:/i.test(contactUrl)) {
        node.removeAttribute("target");
        node.removeAttribute("rel");
        node.removeAttribute("aria-label");
      } else {
        node.target = "_blank";
        node.rel = "noopener noreferrer";
        node.setAttribute("aria-label", "Contact (opens in a new tab)");
      }
    });

    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("site-nav");
    var header = document.querySelector(".site-header");

    function setMenu(open) {
      if (!toggle || !nav) return;
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      var label = toggle.querySelector(".sr-only");
      if (label) label.textContent = open ? "Close menu" : "Open menu";
    }

    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        setMenu(toggle.getAttribute("aria-expanded") !== "true");
      });
      nav.addEventListener("click", function (event) {
        if (event.target.closest("a")) setMenu(false);
      });
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") setMenu(false);
      });
    }

    function onScroll() {
      if (!header) return;
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    var links = Array.prototype.slice.call(document.querySelectorAll(".nav-links a[href^='#']"));
    var sections = links
      .map(function (link) {
        return document.getElementById(link.getAttribute("href").slice(1));
      })
      .filter(Boolean);

    function spy() {
      if (!sections.length) return;
      var y = window.scrollY + 120;
      var current = null;
      sections.forEach(function (section) {
        if (section.offsetTop <= y) current = section;
      });
      links.forEach(function (link) {
        var id = link.getAttribute("href").slice(1);
        if (current && current.id === id) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    }
    spy();
    window.addEventListener("scroll", spy, { passive: true });

    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var reveal = document.querySelectorAll("[data-reveal]");
    if (!reduce && "IntersectionObserver" in window) {
      document.documentElement.classList.add("can-reveal");
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
      );
      reveal.forEach(function (el) {
        observer.observe(el);
      });
    }

    document.addEventListener("click", function (event) {
      if (!nav || !nav.classList.contains("is-open")) return;
      if (event.target.closest("#site-nav") || event.target.closest(".nav-toggle")) return;
      setMenu(false);
    });
  });
})();
