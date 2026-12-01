/*
 * Three views share one page: HIJAB TRY ON / OUTFIT TRY ON / 도입문의.
 * The URL hash selects a view (#hijab-try-on, #outfit-try-on, #contact) or any element id inside a view
 * (e.g. #live-try-on), in which case that view is shown and the element is scrolled into view.
 */
(() => {
  "use strict";

  const views = [...document.querySelectorAll("[data-view-panel]")];
  const tabs = [...document.querySelectorAll(".tabs a[data-view]")];
  if (!views.length) return;

  function readHash() {
    try {
      return decodeURIComponent(location.hash.slice(1));
    } catch {
      return "";
    }
  }

  function route() {
    const hash = readHash();
    let view = views.find((panel) => panel.dataset.viewPanel === hash) || null;
    let target = null;

    if (!view && hash) {
      target = document.getElementById(hash);
      view = target ? target.closest("[data-view-panel]") : null;
    }
    view = view || views[0];

    views.forEach((panel) => {
      panel.hidden = panel !== view;
    });
    tabs.forEach((tab) => {
      if (tab.dataset.view === view.dataset.viewPanel) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
    });

    if (target) target.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }

  window.addEventListener("hashchange", route);
  // Re-clicking a link to the current hash (e.g. the logo or the active tab) doesn't fire hashchange.
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (link && link.getAttribute("href") === location.hash) {
      event.preventDefault();
      route();
    }
  });
  route();
})();
