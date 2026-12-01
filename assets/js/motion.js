/*
 * Small motion helpers.
 *  - Results: the purple "after" bars grow when each metric card scrolls into view.
 *  - prefers-reduced-motion: no bar animation, and the animated WebP demos in Solution 02
 *    are swapped for their still posters (data-still).
 */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion) {
    document.querySelectorAll("img[data-still]").forEach((img) => {
      img.src = img.dataset.still;
    });
    return;
  }

  const results = document.getElementById("results");
  if (!results) return;

  results.classList.add("anim-bars");
  const cards = [...results.querySelectorAll(".metric")];

  // Stagger the bars by column so a row fills left to right (column count follows the responsive grid).
  cards.forEach((card) => {
    const grid = card.parentNode;
    const columns = getComputedStyle(grid).gridTemplateColumns.split(" ").length || 1;
    const column = [...grid.children].indexOf(card) % columns;
    card.querySelectorAll(".bar.a").forEach((bar) => {
      bar.style.transitionDelay = `${0.12 * column}s`;
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.45 },
  );
  cards.forEach((card) => observer.observe(card));
})();
