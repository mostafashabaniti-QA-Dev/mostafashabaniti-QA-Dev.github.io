/* Mostafa Shaban — portfolio interactions.
   Everything here is optional polish: the page reads fine without JS. */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nav = document.getElementById("nav");
  var progressBar = document.getElementById("progressBar");
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll(".nav__links a")
  );

  /* --- reveal on scroll ------------------------------------------------- */

  var revealItems = Array.prototype.slice.call(
    document.querySelectorAll(".reveal")
  );

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { root: null, rootMargin: "0px 0px -12% 0px", threshold: 0.08 }
    );

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* --- nav border + scroll progress ------------------------------------- */

  var ticking = false;

  function onScroll() {
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    var docHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    if (nav) {
      nav.classList.toggle("is-scrolled", scrollTop > 8);
    }

    if (scrollTop < window.innerHeight * 0.7) {
      setActive(null);
    }

    if (progressBar) {
      var ratio = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;
      progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }

    ticking = false;
  }

  function requestScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(onScroll);
  }

  window.addEventListener("scroll", requestScroll, { passive: true });
  window.addEventListener("resize", requestScroll);
  onScroll();

  /* --- active section in the nav ---------------------------------------- */

  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      return id && id.charAt(0) === "#"
        ? document.querySelector(id)
        : null;
    })
    .filter(Boolean);

  function setActive(id) {
    navLinks.forEach(function (link) {
      var isActive = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if (sections.length && "IntersectionObserver" in window) {
    var visible = {};

    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible[entry.target.id] = entry.isIntersecting
            ? entry.intersectionRatio
            : 0;
        });

        var bestId = null;
        var bestRatio = 0;
        Object.keys(visible).forEach(function (id) {
          if (visible[id] > bestRatio) {
            bestRatio = visible[id];
            bestId = id;
          }
        });

        if (bestId) setActive(bestId);
      },
      {
        rootMargin: "-40% 0px -45% 0px",
        threshold: [0, 0.25, 0.5, 1]
      }
    );

    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* --- project demos: play only while the card is on screen -------------- */

  var demoVideos = Array.prototype.slice.call(
    document.querySelectorAll(".card__demo video")
  );

  if (demoVideos.length) {
    if (!("IntersectionObserver" in window)) {
      demoVideos.forEach(function (video) {
        video.controls = true;
      });
    } else {
      var demoObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            var video = entry.target;
            if (entry.isIntersecting) {
              var playing = video.play();
              if (playing && playing.catch) playing.catch(function () {});
            } else {
              video.pause();
            }
          });
        },
        { threshold: 0.4 }
      );

      demoVideos.forEach(function (video) {
        demoObserver.observe(video);
      });
    }
  }

  /* --- close the mobile nav gap: keep the brand honest on scroll -------- */
  if (navLinks.length) {
    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        setActive(link.getAttribute("href").slice(1));
      });
    });
  }
})();
