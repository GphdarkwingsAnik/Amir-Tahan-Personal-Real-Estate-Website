/* مجلهٔ امیر طهان — رفتارهای جزئی صفحات سمت سرور: منوی موبایل،
   سایهٔ هدر هنگام اسکرول و نمایش فعالِ فهرست مطالب هنگام خواندن. */
(function () {
  "use strict";

  /* ---------- هدر ---------- */
  var header = document.getElementById("m-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 30);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- منوی موبایل ---------- */
  var burger = document.getElementById("m-burger");
  var menu = document.getElementById("m-mobile-menu");
  if (burger && menu) {
    var setOpen = function (open) {
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "بستن منو" : "باز کردن منو");
      menu.hidden = !open;
    };
    burger.addEventListener("click", function () {
      setOpen(burger.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && burger.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        burger.focus();
      }
    });
  }

  /* ---------- فهرست مطالب: هایلایت بخش در حال مطالعه ---------- */
  var toc = document.querySelector(".m-toc");
  if (toc && "IntersectionObserver" in window) {
    var links = Array.prototype.slice.call(toc.querySelectorAll("a[href^='#sec-']"));
    var targets = links
      .map(function (link) {
        return document.getElementById(link.getAttribute("href").slice(1));
      })
      .filter(Boolean);
    if (targets.length) {
      var setActive = function (id) {
        links.forEach(function (link) {
          link.classList.toggle("active", link.getAttribute("href") === "#" + id);
        });
      };
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              setActive(entry.target.id);
            }
          });
        },
        { rootMargin: "-20% 0px -70% 0px", threshold: 0 }
      );
      targets.forEach(function (target) {
        observer.observe(target);
      });
    }
  }
})();
