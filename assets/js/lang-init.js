/*
 * Runs in <head>, before first paint, so the page renders in the right language without a flash.
 * Priority: ?lang=en|ko in the URL → the shopper's last choice (localStorage) → Korean.
 */
(() => {
  let lang = null;
  try {
    lang = new URLSearchParams(location.search).get("lang");
  } catch {}
  if (lang !== "en" && lang !== "ko") {
    try {
      lang = localStorage.getItem("fijab-lang");
    } catch {}
  }
  document.documentElement.lang = lang === "en" ? "en" : "ko";
})();
