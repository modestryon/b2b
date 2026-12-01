/*
 * Inquiry forms: the quick-inquiry band (HIJAB TRY ON view) and the contact form (도입문의 view).
 *
 * To receive submissions, set INQUIRY_ENDPOINT to a URL that accepts a JSON POST:
 *   { "name": "...", "phone": "...", "email": "...", "lang": "ko" | "en", "source": "quick-inquiry" | "contact" }
 * A 2xx response counts as success. While INQUIRY_ENDPOINT is empty the forms still validate,
 * but only show a demo notice and send nothing.
 */
(() => {
  "use strict";

  const INQUIRY_ENDPOINT = "";

  const { pick, current } = window.FIJAB.i18n;
  const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  const MESSAGES = {
    name: ["이름 또는 회사명을 입력해 주세요.", "Please enter your name or company."],
    email: ["이메일 주소를 확인해 주세요.", "Please check your email address."],
    sending: ["보내는 중입니다…", "Sending…"],
    sent: ["문의가 접수되었습니다. 담당자가 곧 연락드립니다.", "Thank you. Our team will be in touch soon."],
    failed: [
      "전송하지 못했습니다. 잠시 후 다시 시도해 주세요.",
      "We couldn't send your inquiry. Please try again shortly.",
    ],
    demo: [
      "감사합니다. 데모 페이지라 아직 실제로 전송되지는 않습니다.",
      "Thank you. This is a demo page, so nothing is sent yet.",
    ],
  };

  const say = (output, key) => {
    output.textContent = pick(...MESSAGES[key]);
  };

  /** Marks invalid fields with aria-invalid and returns the first invalid field, or null. */
  function validate(form) {
    const { name, email } = form.elements;
    const checks = [
      [name, name.value.trim() !== ""],
      [email, EMAIL_PATTERN.test(email.value.trim())],
    ];
    let firstInvalid = null;
    checks.forEach(([field, valid]) => {
      field.setAttribute("aria-invalid", String(!valid));
      if (!valid && !firstInvalid) firstInvalid = field;
    });
    return firstInvalid;
  }

  async function send(form, output) {
    if (!INQUIRY_ENDPOINT) {
      say(output, "demo");
      return;
    }
    const field = (key) => form.elements[key].value.trim();
    const payload = {
      name: field("name"),
      phone: field("phone"),
      email: field("email"),
      lang: current(),
      source: form.dataset.source,
    };
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    say(output, "sending");
    try {
      const response = await fetch(INQUIRY_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      form.reset();
      say(output, "sent");
    } catch {
      say(output, "failed");
    } finally {
      button.disabled = false;
    }
  }

  document.querySelectorAll("form.js-inquiry").forEach((form) => {
    const output = form.querySelector(".form-msg");
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const invalid = validate(form);
      if (invalid) {
        say(output, invalid.name === "email" ? "email" : "name");
        invalid.focus();
        return;
      }
      send(form, output);
    });
  });

  // Messages are language-specific; clear them when the language changes.
  document.addEventListener("fijab:langchange", () => {
    document.querySelectorAll("form.js-inquiry .form-msg").forEach((output) => {
      output.textContent = "";
    });
  });
})();
