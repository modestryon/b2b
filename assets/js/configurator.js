/*
 * Solution 01 · Live hijab try-on (prepared looks).
 *
 * Every product × drape combination is a prepared photo of the sample model wearing it
 * (assets/img/looks/<sku>-<drape>.webp, 640 × 800): the same images the Modestry On
 * try-on service shows, so what a brand sees here is what its shoppers get.
 * Shawl and bawal each have 5 products and 5 drapes (50 looks in total).
 * "Try on with my photo" opens the live service (photo → analysis → try-on), in a new tab.
 */
(() => {
  "use strict";

  const root = document.getElementById("cfg");
  if (!root) return;

  const { pick } = window.FIJAB.i18n;
  const LOOK = (sku, drape) => `assets/img/looks/${sku}-${drape}.webp`;

  const FORMS = [
    { id: "bawal", ko: "바왈", en: "Bawal", sizeKo: "90 × 90 cm (35 × 35 in)", sizeEn: "90 × 90 cm (35 × 35 in)" },
    { id: "shawl", ko: "숄", en: "Shawl", sizeKo: "70 × 180 cm (27.5 × 71 in)", sizeEn: "70 × 180 cm (27.5 × 71 in)" },
  ];
  const SKUS = [
    { id: "bw-01", form: "bawal", en: "Olive Greige Dot", ko: "올리브 그레이지 도트", hex: "#999B83" },
    { id: "bw-02", form: "bawal", en: "Blue Gray Dot", ko: "블루 그레이 도트", hex: "#8C9B9E" },
    { id: "bw-03", form: "bawal", en: "Warm Sand Taupe Dot", ko: "웜 샌드 토프 도트", hex: "#A8977D" },
    { id: "bw-04", form: "bawal", en: "Smoky Gray Dot", ko: "스모키 그레이 도트", hex: "#858881" },
    { id: "bw-05", form: "bawal", en: "Dusty Mauve Dot", ko: "더스티 모브 도트", hex: "#A58C8C" },
    { id: "sw-01", form: "shawl", en: "Dark Brown Stripe", ko: "다크 브라운 스트라이프", hex: "#4B3B30" },
    { id: "sw-02", form: "shawl", en: "Warm Taupe Stripe", ko: "웜 토프 스트라이프", hex: "#9C8E7E" },
    { id: "sw-03", form: "shawl", en: "Deep Olive Stripe", ko: "딥 올리브 스트라이프", hex: "#5C6145" },
    { id: "sw-04", form: "shawl", en: "Near Black Stripe", ko: "니어 블랙 스트라이프", hex: "#2B2A28" },
    { id: "sw-05", form: "shawl", en: "Dusty Blue Stripe", ko: "더스티 블루 스트라이프", hex: "#566C86" },
  ];
  const DRAPES = {
    shawl: [
      ["Shoulder drape", "숄더 드레이프"],
      ["Side fall", "사이드 폴"],
      ["Chest cover", "체스트 커버"],
      ["Loose side", "루즈 사이드"],
      ["One shoulder", "원 숄더"],
    ],
    bawal: [
      ["Tied front", "타이드 프론트"],
      ["Side drape", "사이드 드레이프"],
      ["Chest cover", "체스트 커버"],
      ["Side knot", "사이드 노트"],
      ["Neck tuck", "넥 턱"],
    ],
  };
  const PROPS = { ko: ["광택", "비침", "신축", "드레이프"], en: ["Gloss", "Sheer", "Stretch", "Drape"] };
  const SATIN = [4, 1, 1, 4];
  const ORIGINAL = { form: "bawal", sku: "bw-02", drape: "1" };

  const state = { ...ORIGINAL };
  const lastSku = { bawal: "bw-02", shawl: "sw-01" };
  const imgA = document.getElementById("cfg-img-a");
  const imgB = document.getElementById("cfg-img-b");
  const cap = document.getElementById("cfg-cap");
  const propsEl = document.getElementById("cfg-props");
  const sizeEl = document.getElementById("cfg-size");
  const boxes = {
    form: document.getElementById("opt-form"),
    sku: document.getElementById("opt-sku"),
    drape: document.getElementById("opt-drape"),
  };
  const byId = (list, id) => list.find((x) => x.id === id) || list[0];
  const L = (ko, en) => pick(ko, en);

  // ---------------------------------------------------------------- render
  let front = imgA;
  let back = imgB;
  let token = 0;
  const preload = (src) =>
    new Promise((ok) => {
      const i = new Image();
      i.onload = i.onerror = () => ok();
      i.src = src;
    });

  async function show() {
    const src = LOOK(state.sku, state.drape);
    const t = ++token;
    if (front.getAttribute("src") === src) return;
    await preload(src);
    if (t !== token) return;
    back.src = src;
    back.classList.add("on");
    front.classList.remove("on");
    back.alt = front.alt;
    front.alt = "";
    back.removeAttribute("aria-hidden");
    front.setAttribute("aria-hidden", "true");
    [front, back] = [back, front];
  }

  function caption() {
    const sku = byId(SKUS, state.sku);
    const drape = DRAPES[state.form][+state.drape - 1];
    cap.textContent = `Ploum · ${L(sku.ko, sku.en)} · ${L(drape[1], drape[0])}`;
    const labels = PROPS[L("ko", "en")];
    propsEl.innerHTML = SATIN.map(
      (v, i) =>
        `<span>${labels[i]} <i aria-hidden="true">${"●".repeat(v)}<em>${"●".repeat(4 - v)}</em></i><b class="sr-only">${v}/4</b></span>`,
    ).join("");
    const form = byId(FORMS, state.form);
    sizeEl.textContent = `${L(form.ko, form.en)} · ${L(form.sizeKo, form.sizeEn)} · ${L("새틴, 비치지 않음", "Satin, opaque")}`;
  }

  // ---------------------------------------------------------------- options (ARIA radio groups)
  function button(option, value, html, cls) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = cls;
    b.setAttribute("role", "radio");
    b.dataset.option = option;
    b.dataset.value = value;
    b.innerHTML = html;
    b.addEventListener("click", () => select(option, value));
    return b;
  }

  function build() {
    boxes.form.innerHTML = "";
    FORMS.forEach((f) =>
      boxes.form.append(
        button(
          "form",
          f.id,
          `<span class="cfg-form-img" style="background-image:url(assets/img/drape/${f.id}-1.webp)"></span><span class="cfg-form-t"><b></b><small>${f.sizeKo.split(" (")[0]}</small></span>`,
          "cfg-form",
        ),
      ),
    );
    buildForm();
  }

  function buildForm() {
    boxes.sku.innerHTML = "";
    SKUS.filter((s) => s.form === state.form).forEach((s) =>
      boxes.sku.append(
        button(
          "sku",
          s.id,
          `<span class="cfg-pattern-swatch" style="background-image:url(assets/img/sw-${s.id}.webp)"></span><span class="cfg-pattern-name"></span>`,
          "cfg-pattern",
        ),
      ),
    );
    boxes.drape.innerHTML = "";
    DRAPES[state.form].forEach((d, i) =>
      boxes.drape.append(
        button(
          "drape",
          String(i + 1),
          `<span class="cfg-style-img" style="background-image:url(assets/img/drape/${state.form}-${i + 1}.webp)"></span><span class="cfg-style-name"></span>`,
          "cfg-style",
        ),
      ),
    );
    label();
    mark();
  }

  function label() {
    root.querySelectorAll("[data-option]").forEach((b) => {
      const { option, value } = b.dataset;
      if (option === "form") {
        const f = byId(FORMS, value);
        b.querySelector("b").textContent = L(f.ko, f.en);
        b.setAttribute("aria-label", `${L(f.ko, f.en)} ${f.sizeKo}`);
      } else if (option === "sku") {
        const s = byId(SKUS, value);
        b.querySelector(".cfg-pattern-name").textContent = L(s.ko, s.en).replace(/ (도트|스트라이프|Dot|Stripe)$/, "");
        b.setAttribute("aria-label", L(s.ko, s.en));
        b.title = s.en;
      } else {
        const d = DRAPES[state.form][+value - 1];
        b.querySelector(".cfg-style-name").textContent = L(d[1], d[0]);
        b.setAttribute("aria-label", L(d[1], d[0]));
      }
    });
  }

  function mark() {
    root.querySelectorAll("[data-option]").forEach((b) => {
      const on = state[b.dataset.option] === b.dataset.value;
      b.setAttribute("aria-checked", String(on));
      b.tabIndex = on ? 0 : -1;
    });
  }

  function update() {
    mark();
    caption();
    show();
  }

  function select(option, value) {
    if (option === "form" && value !== state.form) {
      state.form = value;
      state.sku = lastSku[value];
      buildForm();
    } else {
      state[option] = value;
      if (option === "sku") lastSku[state.form] = value;
    }
    update();
  }

  function keys(event) {
    const steps = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (!(event.key in steps)) return;
    const list = [...event.currentTarget.querySelectorAll("[data-option]")];
    const from = list.indexOf(document.activeElement);
    if (from < 0) return;
    event.preventDefault();
    const next = list[(from + steps[event.key] + list.length) % list.length];
    select(next.dataset.option, next.dataset.value);
    const again = event.currentTarget.querySelector(`[data-value="${next.dataset.value}"]`);
    if (again) again.focus();
  }
  Object.values(boxes).forEach((b) => b.addEventListener("keydown", keys));

  const rand = (n, not) => {
    let v;
    do v = 1 + Math.floor(Math.random() * n);
    while (String(v) === not && n > 1);
    return String(v);
  };
  document.getElementById("cfg-random").addEventListener("click", () => {
    const form = Math.random() < 0.5 ? "bawal" : "shawl";
    const list = SKUS.filter((s) => s.form === form);
    let sku;
    do sku = list[Math.floor(Math.random() * list.length)].id;
    while (sku === state.sku);
    if (form !== state.form) {
      state.form = form;
      buildForm();
    }
    state.sku = sku;
    lastSku[form] = sku;
    state.drape = rand(5, state.drape);
    update();
  });
  document.getElementById("cfg-reset").addEventListener("click", () => {
    const rebuild = state.form !== ORIGINAL.form;
    Object.assign(state, ORIGINAL);
    lastSku.bawal = "bw-02";
    if (rebuild) buildForm();
    update();
  });

  document.addEventListener("fijab:langchange", () => {
    label();
    caption();
  });

  build();
  update();
  // Warm the cache for the current form's looks once the section is near.
  new IntersectionObserver(
    (entries, obs) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      obs.disconnect();
      SKUS.forEach((s) => preload(LOOK(s.id, "1")));
    },
    { rootMargin: "600px 0px" },
  ).observe(root);
})();
