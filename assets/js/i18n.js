/*
 * KO/EN language switch.
 *
 * Korean is the source language and lives in the HTML. English comes from i18n-en.js:
 *   - text: elements with data-i18n="<key>" get their innerHTML swapped (keys are "<section>.<n>").
 *   - attr: alt / aria-label / placeholder / title values are swapped by their Korean text.
 *   - meta: document title and meta description.
 * The original Korean is cached on first switch, so switching back is lossless.
 *
 * Other scripts use window.FIJAB.i18n:
 *   current()      → "ko" | "en"
 *   pick(ko, en)   → the string for the current language
 *   and listen for the "fijab:langchange" event on document.
 */
(() => {
  "use strict";

  const STORAGE_KEY = "fijab-lang";
  const ATTRS = ["alt", "aria-label", "placeholder", "title"];
  const EN = Object.assign({ text: {}, attr: {}, meta: {} }, window.FIJAB_I18N_EN);
  const root = document.documentElement;
  const koText = new Map();
  const description = document.querySelector('meta[name="description"]');
  const koMeta = { title: document.title, description: description ? description.content : "" };

  const current = () => (root.lang === "en" ? "en" : "ko");
  const pick = (ko, en) => (current() === "en" ? en : ko);

  function translateText(en) {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (!koText.has(key)) koText.set(key, el.innerHTML);
      const html = en ? EN.text[key] : koText.get(key);
      if (html != null && el.innerHTML !== html) el.innerHTML = html;
    });
  }

  function translateAttributes(en) {
    const selector = ATTRS.map((name) => `[${name}]`).join(",");
    document.querySelectorAll(selector).forEach((el) => {
      ATTRS.forEach((name) => {
        if (!el.hasAttribute(name)) return;
        const cacheAttr = `data-ko-${name}`;
        let ko = el.getAttribute(cacheAttr);
        if (ko == null) {
          ko = el.getAttribute(name);
          if (!EN.attr[ko]) return; // not a translatable string
          el.setAttribute(cacheAttr, ko);
        }
        el.setAttribute(name, en ? EN.attr[ko] : ko);
      });
    });
  }

  function translateMeta(en) {
    document.title = (en && EN.meta.title) || koMeta.title;
    if (description) description.content = (en && EN.meta.description) || koMeta.description;
  }

  function apply(lang) {
    const en = lang === "en";
    root.lang = en ? "en" : "ko";
    translateText(en);
    translateAttributes(en);
    translateMeta(en);
    document.querySelectorAll(".lang-sw [data-lang]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.lang === current()));
    });
    try {
      localStorage.setItem(STORAGE_KEY, current());
    } catch {}
    document.dispatchEvent(new CustomEvent("fijab:langchange", { detail: current() }));
  }

  document.querySelectorAll(".lang-sw [data-lang]").forEach((button) => {
    button.addEventListener("click", () => {
      apply(button.dataset.lang);
      // If the page was opened with ?lang=, keep the URL in step so a reload shows the chosen language.
      const url = new URL(location.href);
      if (url.searchParams.has("lang")) {
        url.searchParams.set("lang", current());
        history.replaceState(history.state, "", url);
      }
    });
  });

  window.FIJAB = Object.assign(window.FIJAB || {}, { i18n: { current, pick, apply } });

  // lang-init.js already set <html lang>; translate the markup if English was requested.
  if (current() === "en") apply("en");
})();
