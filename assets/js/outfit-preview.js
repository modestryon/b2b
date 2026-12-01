/*
 * OUTFIT TRY ON concept mock: cycles hijab → top → bottom → outer → full look.
 * Each step zooms the photo onto a garment box and outlines it; the list on the right follows along.
 * Pauses while hovered, focused or off-screen. With prefers-reduced-motion it shows the full look only.
 */
(() => {
  "use strict";

  const figure = document.getElementById("of-mock");
  if (!figure) return;

  const { pick } = window.FIJAB.i18n;

  // Garment boxes in pixels on look-ploum.webp (864 × 1152): [x0, y0, x1, y1].
  const PHOTO_W = 864;
  const PHOTO_H = 1152;
  const MAX_ZOOM = 2.1;
  const INTERVAL_MS = 1900;
  const STEPS = [
    { part: "hijab", label: ["히잡 · 새틴 숄 스트라이프", "Hijab · Satin shawl, stripe"], box: [352, 34, 540, 590] },
    { part: "top", label: ["상의 · 화이트 셔츠", "Top · White shirt"], box: [360, 200, 470, 452] },
    { part: "bottom", label: ["하의 · 와이드 슬랙스", "Bottom · Wide slacks"], box: [300, 428, 560, 1112] },
    { part: "outer", label: ["아우터 · 레더 재킷", "Outer · Leather jacket"], box: [262, 186, 620, 595] },
    { part: "all", label: ["풀룩 · 히잡 고정", "Full look · Hijab locked"], box: null },
  ];
  const BADGES = {
    locked: ["고정", "Locked"],
    wearing: ["착용 중", "Wearing"],
    match: ["잘 어울림", "Good match"],
  };
  // Big outer rectangle; combined with the box (even-odd) it dims everything except the garment.
  const OUTSIDE = "M-2000 -2000 H3000 V3400 H-2000 Z ";

  const photo = figure.querySelector(".of-mock-photo img");
  const overlay = figure.querySelector(".of-hl");
  const dim = overlay.querySelector(".of-dim");
  const outline = overlay.querySelector(".of-line");
  const tag = document.getElementById("of-tag");
  const dots = figure.querySelectorAll(".of-dots i");
  const rows = new Map([...figure.querySelectorAll(".of-items li")].map((li) => [li.dataset.part, li]));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function roundedRect([x0, y0, x1, y1], r = 14) {
    return (
      `M${x0 + r} ${y0} H${x1 - r} A${r} ${r} 0 0 1 ${x1} ${y0 + r} V${y1 - r} ` +
      `A${r} ${r} 0 0 1 ${x1 - r} ${y1} H${x0 + r} A${r} ${r} 0 0 1 ${x0} ${y1 - r} ` +
      `V${y0 + r} A${r} ${r} 0 0 1 ${x0 + r} ${y0} Z`
    );
  }

  /** Zoom so the box fills ~80% of the frame, clamped so the photo always covers the frame. */
  function cameraTransform(box) {
    if (!box) return "scale(1) translate(0%, 0%)";
    const x0 = box[0] / PHOTO_W;
    const y0 = box[1] / PHOTO_H;
    const x1 = box[2] / PHOTO_W;
    const y1 = box[3] / PHOTO_H;
    const scale = Math.max(1, Math.min(MAX_ZOOM, 0.8 / (x1 - x0), 0.8 / (y1 - y0)));
    const clamp = (c) => Math.min(Math.max(c, 1 / (2 * scale)), 1 - 1 / (2 * scale));
    const cx = clamp((x0 + x1) / 2);
    const cy = clamp((y0 + y1) / 2);
    return `scale(${scale}) translate(${(0.5 - cx) * 100}%, ${(0.5 - cy) * 100}%)`;
  }

  let index = reduceMotion ? STEPS.length - 1 : 0;
  let timer = null;

  function show(n) {
    const step = STEPS[n];
    const transform = cameraTransform(step.box);
    photo.style.transform = transform;
    overlay.style.transform = transform;

    if (step.box) {
      const path = roundedRect(step.box);
      dim.setAttribute("d", OUTSIDE + path);
      outline.setAttribute("d", path);
      overlay.classList.remove("off");
    } else {
      overlay.classList.add("off");
    }
    tag.textContent = pick(...step.label);

    rows.forEach((row, part) => {
      const badge = row.querySelector(".of-badge");
      row.classList.toggle("act", part === step.part);
      if (part === "hijab") {
        badge.className = part === step.part ? "of-badge on" : "of-badge";
        badge.textContent = pick(...BADGES.locked);
        return;
      }
      const wearing = part === step.part || step.part === "all";
      badge.className = `of-badge ${wearing ? "on" : "fit"}`;
      badge.textContent = pick(...(wearing ? BADGES.wearing : BADGES.match));
    });
    dots.forEach((dot, j) => dot.classList.toggle("on", j === n));
  }

  function start() {
    if (timer || reduceMotion) return;
    timer = setInterval(() => {
      index = (index + 1) % STEPS.length;
      show(index);
    }, INTERVAL_MS);
  }

  function stop() {
    clearInterval(timer);
    timer = null;
  }

  show(index);
  new IntersectionObserver((entries) => entries.forEach((entry) => (entry.isIntersecting ? start() : stop())), {
    threshold: 0.3,
  }).observe(figure);
  figure.addEventListener("mouseenter", stop);
  figure.addEventListener("mouseleave", start);
  figure.addEventListener("focusin", stop);
  figure.addEventListener("focusout", start);
  document.addEventListener("fijab:langchange", () => show(index));
})();
