(function () {
  const NAV_BREAKPOINT = "(max-width: 799px)";

  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".site-nav-toggle");
  const nav = document.querySelector("#primary-nav");

  if (!header || !navToggle || !nav) return;

  const media = window.matchMedia(NAV_BREAKPOINT);

  function isMobileNav() {
    return media.matches;
  }

  function setOpen(open) {
    const next = Boolean(open) && isMobileNav();
    header.classList.toggle("is-nav-open", next);
    navToggle.setAttribute("aria-expanded", next ? "true" : "false");
    navToggle.setAttribute("aria-label", next ? "Close menu" : "Open menu");
    if (next) {
      const firstLink = nav.querySelector(".site-nav-link");
      if (firstLink) firstLink.focus({ preventScroll: true });
    }
  }

  function closeMenu() {
    setOpen(false);
  }

  navToggle.addEventListener("click", () => {
    const expanded = navToggle.getAttribute("aria-expanded") === "true";
    setOpen(!expanded);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (navToggle.getAttribute("aria-expanded") !== "true") return;
    closeMenu();
    navToggle.focus();
  });

  document.addEventListener("click", (event) => {
    if (navToggle.getAttribute("aria-expanded") !== "true") return;
    if (header.contains(event.target)) return;
    closeMenu();
  });

  media.addEventListener("change", () => {
    closeMenu();
  });

  closeMenu();

  document.addEventListener("click", (event) => {
    if (typeof window.gtag !== "function") return;
    const link = event.target.closest("a");
    if (!link) return;
    const href = link.getAttribute("href") || "";
    if (href.includes("/systems/booking/")) {
      window.gtag("event", "book_strategy_session_click", {
        link_url: href,
        page_path: window.location.pathname,
      });
    } else if (href.includes("thesystemsdad.substack.com")) {
      window.gtag("event", "subscribe_field_notes_click", {
        link_url: href,
        page_path: window.location.pathname,
      });
    }
  });
})();

