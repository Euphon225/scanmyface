(() => {
  "use strict";
  const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);
  // Preview deployments do not pollute the public Simple Analytics dashboard.
  const isPublic = ["scanmyface.tech", "www.scanmyface.tech"].includes(
    location.hostname,
  );
  if (!isLocal && window.SMF_VERCEL === true) {
    window.va =
      window.va ||
      function () {
        (window.vaq = window.vaq || []).push(arguments);
      };
    const script = document.createElement("script");
    script.defer = true;
    script.src = "/_vercel/insights/script.js";
    document.head.append(script);
  }
  if (isPublic) {
    window.sa_event =
      window.sa_event ||
      function () {
        (window.sa_event.q = window.sa_event.q || []).push(
          Array.from(arguments),
        );
      };
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://scripts.simpleanalyticscdn.com/latest.js";
    script.dataset.collectDnt = "false";
    document.head.append(script);
  }
  // Strict event allow-list. No form data, email, query strings or free text.
  const allowed = new Set([
    "waitlist_cta_nav",
    "waitlist_cta_hero",
    "waitlist_cta_project",
    "waitlist_view",
    "waitlist_start",
    "waitlist_submit",
    "waitlist_success",
    "waitlist_error",
    "faq_open",
    "contact_click",
    "language_switch",
    "demo_phase",
    "demo_toggle",
  ]);
  function track(name) {
    if (!allowed.has(name)) return;
    try {
      window.sa_event?.(name, { language: document.documentElement.lang });
    } catch (_) {
      /* Analytics must never block the form. */
    }
  }
  document.addEventListener("smf:demo", (e) => {
    if (["demo_phase", "demo_toggle"].includes(e.detail)) track(e.detail);
  });
  document
    .querySelectorAll("[data-event]")
    .forEach((el) =>
      el.addEventListener("click", () => track(el.dataset.event)),
    );
  document.querySelectorAll("details").forEach((el) =>
    el.addEventListener("toggle", () => {
      if (el.open) track("faq_open");
    }),
  );
  const form = document.querySelector("#waitlist-form");
  if (!form) return;
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          track("waitlist_view");
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(form);
  }
  form.addEventListener("focusin", () => track("waitlist_start"), {
    once: true,
  });
  const en = document.documentElement.lang === "en";
  const status = document.querySelector("#form-status");
  const button = form.querySelector("button");
  const buttonText = button.innerHTML;
  let submitting = false;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (submitting || !form.reportValidity()) return;
    submitting = true;
    button.disabled = true;
    form.setAttribute("aria-busy", "true");
    button.textContent = en ? "Saving…" : "Enregistrement…";
    status.textContent = "";
    status.classList.remove("error", "success");
    track("waitlist_submit");
    const data = new FormData(form);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          email: data.get("email"),
          platform: data.get("platform"),
          consent: data.get("consent") === "on",
          website: data.get("website"),
          language: en ? "en" : "fr",
        }),
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true)
        throw new Error("registration_failed");
      status.classList.add("success");
      status.textContent = en
        ? "Thank you! Your email address has been registered.\nYou’re on the FC27 waitlist. We’ll keep you posted on project updates and the opening of testing."
        : "Merci ! Ton adresse e-mail a bien été prise en compte.\nTu es sur la liste d’attente FC27. Nous te préviendrons des nouvelles du projet et de l’ouverture des tests.";
      form.reset();
      track("waitlist_success");
    } catch (_) {
      status.classList.add("error");
      status.textContent = en
        ? "We couldn’t confirm your registration. Please try again or email support@scanmyface.tech."
        : "Nous n’avons pas pu confirmer ton inscription. Réessaie ou écris à support@scanmyface.tech.";
      track("waitlist_error");
    } finally {
      clearTimeout(timer);
      submitting = false;
      button.disabled = false;
      button.innerHTML = buttonText;
      form.removeAttribute("aria-busy");
      status.focus();
    }
  });
})();
