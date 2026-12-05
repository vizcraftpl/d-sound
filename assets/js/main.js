/* D-Sound — site behaviour */
(function () {
  "use strict";

  // Formspree endpoint. Set to e.g. "https://formspree.io/f/abcdwxyz" after
  // creating a form at formspree.io. Left empty, the form falls back to
  // opening the visitor's e-mail client (mailto).
  var FORM_ENDPOINT = "https://formspree.io/f/mrpkgbqk";
  var CONTACT_EMAIL = "info@d-sound.pl";

  var isEnglish = document.documentElement.lang === "en";

  // ----- Light/dark theme toggle -----
  // The saved theme is applied by a tiny inline script in <head> (pre-paint);
  // here we only handle switching.
  var THEME_KEY = "dsound-theme";
  document.querySelectorAll(".theme-toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var light = document.documentElement.getAttribute("data-theme") !== "light";
      if (light) {
        document.documentElement.setAttribute("data-theme", "light");
      } else {
        document.documentElement.removeAttribute("data-theme");
      }
      try {
        localStorage.setItem(THEME_KEY, light ? "light" : "dark");
      } catch (e) { /* private mode */ }
    });
  });

  // ----- Hero photo slideshow -----
  // Loads assets/img/hero/1.jpg, 2.jpg, … until the first missing number
  // (drop photos into that folder, numbered consecutively). The EQ animation
  // and gradient overlay render on top of the photos.
  var slidesWrap = document.querySelector(".hero-slides");
  if (slidesWrap) {
    var slideRoot = slidesWrap.getAttribute("data-root") || "assets/img/hero/";
    var MAX_SLIDES = 12;
    var sources = [];

    var startSlideshow = function () {
      if (!sources.length) return; // no photos — CSS gradient fallback stays
      var slides = sources.map(function (src) {
        var el = document.createElement("div");
        el.className = "hero-slide";
        el.style.backgroundImage = 'url("' + src + '")';
        slidesWrap.appendChild(el);
        return el;
      });
      var idx = 0;
      slides[0].classList.add("active");
      var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (slides.length > 1 && !reduced) {
        setInterval(function () {
          slides[idx].classList.remove("active");
          idx = (idx + 1) % slides.length;
          slides[idx].classList.add("active");
        }, 4000);
      }
    };

    var probeSlide = function (i) {
      if (i > MAX_SLIDES) return startSlideshow();
      var img = new Image();
      img.onload = function () {
        sources.push(slideRoot + i + ".jpg");
        probeSlide(i + 1);
      };
      img.onerror = startSlideshow;
      img.src = slideRoot + i + ".jpg";
    };

    probeSlide(1);
  }

  // ----- Sticky header shadow -----
  var header = document.querySelector(".site-header");
  var onScroll = function () {
    header.classList.toggle("scrolled", window.scrollY > 10);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ----- Mobile nav -----
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("nav-menu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        menu.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // ----- Scroll reveal -----
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  // ----- Animated counters -----
  var animateCount = function (el) {
    var target = parseInt(el.dataset.count, 10) || 0;
    var suffix = el.dataset.suffix || "";
    var duration = 1400;
    var start = null;
    var step = function (ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      // ease-out cubic
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  var counters = document.querySelectorAll(".stat-num");
  if ("IntersectionObserver" in window && counters.length) {
    var countObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (el) { countObserver.observe(el); });
  } else {
    counters.forEach(function (el) {
      el.textContent = (el.dataset.count || "0") + (el.dataset.suffix || "");
    });
  }

  // ----- Footer year -----
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // ----- Contact form -----
  var form = document.getElementById("contact-form");
  if (form) {
    var status = form.querySelector(".form-status");
    var msg = {
      sending: isEnglish ? "Sending…" : "Wysyłanie…",
      ok: isEnglish
        ? "Thank you! Your message has been sent."
        : "Dziękujemy! Wiadomość została wysłana.",
      err: isEnglish
        ? "Something went wrong. Please e-mail us directly at " + CONTACT_EMAIL + "."
        : "Coś poszło nie tak. Napisz bezpośrednio na " + CONTACT_EMAIL + ".",
      invalid: isEnglish
        ? "Please fill in all fields correctly."
        : "Uzupełnij poprawnie wszystkie pola."
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        status.textContent = msg.invalid;
        status.className = "form-status err";
        return;
      }

      var data = new FormData(form);

      if (!FORM_ENDPOINT) {
        // Fallback: open the visitor's mail client with the message pre-filled.
        var body =
          data.get("name") + " <" + data.get("email") + ">\n\n" + data.get("message");
        window.location.href =
          "mailto:" + CONTACT_EMAIL +
          "?subject=" + encodeURIComponent(data.get("subject")) +
          "&body=" + encodeURIComponent(body);
        return;
      }

      status.textContent = msg.sending;
      status.className = "form-status";

      fetch(FORM_ENDPOINT, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" }
      })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          form.reset();
          status.textContent = msg.ok;
          status.className = "form-status ok";
        })
        .catch(function () {
          status.textContent = msg.err;
          status.className = "form-status err";
        });
    });
  }
})();
