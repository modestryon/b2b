/*
 * B2C service section + small loops.
 *  - "Try it here": swaps the auto-playing service video for the live try-on service in an iframe
 *    (camera allowed). The button toggles back to the video.
 *  - Virtual try-on card 03: cycles through prepared looks while visible.
 */
(() => {
  "use strict";

  const { pick } = window.FIJAB.i18n;
  const SERVICE_URL = "https://modestryon.github.io/tryon-service/";

  const button = document.getElementById("svc-live");
  const device = document.getElementById("svc-device");
  if (button && device) {
    const screen = device.querySelector(".svc-screen");
    const video = document.getElementById("svc-video");
    let frame = null;
    const labels = () => [pick("여기서 직접 체험하기", "Try it right here"), pick("자동 재생으로 돌아가기", "Back to the demo loop")];
    button.addEventListener("click", () => {
      if (!frame) {
        frame = document.createElement("iframe");
        frame.src = SERVICE_URL;
        frame.title = pick("Modestry On 트라이온 서비스", "Modestry On try-on service");
        frame.allow = "camera; fullscreen";
        frame.loading = "eager";
        screen.append(frame);
        video.pause();
        video.hidden = true;
        device.classList.add("live");
        button.textContent = labels()[1];
      } else {
        frame.remove();
        frame = null;
        video.hidden = false;
        video.play().catch(() => {});
        device.classList.remove("live");
        button.textContent = labels()[0];
      }
    });
    document.addEventListener("fijab:langchange", () => {
      button.textContent = labels()[frame ? 1 : 0];
    });
  }

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".vt-shot").forEach((shot) => {
    const imgs = [...shot.querySelectorAll(".vt-cycle")];
    if (imgs.length < 2 || reduce) return;
    let i = 0;
    let timer = null;
    const step = () => {
      imgs[i].classList.remove("on");
      i = (i + 1) % imgs.length;
      imgs[i].classList.add("on");
    };
    new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting && !timer) timer = setInterval(step, 1800);
        if (!e.isIntersecting) {
          clearInterval(timer);
          timer = null;
        }
      }),
    ).observe(shot);
  });

  if (reduce) document.querySelectorAll("video[autoplay]").forEach((v) => v.removeAttribute("autoplay"));
})();
