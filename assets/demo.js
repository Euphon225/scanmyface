(() => {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const sections = document.querySelectorAll(".reveal");
  // Progressive enhancement: never hide content when observers are unavailable.
  if (!reduced.matches && "IntersectionObserver" in window) {
    document.body.classList.add("motion-ready");
    const reveals = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          reveals.unobserve(entry.target);
        });
      },
      { threshold: 0.08 },
    );
    sections.forEach((section) => reveals.observe(section));
  }
  const demo = document.querySelector("#scan-demo");
  if (!demo) return;
  const buttons = [...demo.querySelectorAll(".demo-step")];
  const label = demo.querySelector("#demo-phase-label");
  const phases = new Set(["photo", "scan", "recipe"]);
  const toggle = demo.querySelector(".replay");
  const durations = { photo: 1200, scan: 2400, recipe: 3600 };
  const nextPhase = { photo: "scan", scan: "recipe", recipe: "photo" };
  const en = document.documentElement.lang === "en";
  let timer = null;
  let visible = !("IntersectionObserver" in window);
  let paused = false;

  function stop() {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  }
  function schedule() {
    stop();
    if (paused || reduced.matches || document.hidden || !visible) return;
    timer = setTimeout(() => {
      timer = null;
      phase(nextPhase[demo.dataset.phase] || "photo");
      schedule();
    }, durations[demo.dataset.phase] || durations.photo);
  }
  function updateToggle() {
    toggle.hidden = reduced.matches;
    const text = paused
      ? en
        ? "Resume animation"
        : "Reprendre l’animation"
      : en
        ? "Pause animation"
        : "Mettre l’animation en pause";
    toggle.setAttribute("aria-label", text);
    toggle.setAttribute("title", text);
    toggle.innerHTML = paused
      ? '<svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m8 5 11 7-11 7Z"/></svg>'
      : '<svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 5v14M16 5v14"/></svg>';
  }
  function phase(value) {
    if (!phases.has(value)) return;
    demo.dataset.phase = value;
    demo
      .querySelector(".recipe-sheet")
      .setAttribute("aria-hidden", String(value !== "recipe"));
    label.textContent = demo.dataset[`${value}Label`];
    buttons.forEach((button) => {
      const active = button.dataset.phase === value;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }
  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      phase(button.dataset.phase);
      schedule();
      document.dispatchEvent(
        new CustomEvent("smf:demo", { detail: "demo_phase" }),
      );
    }),
  );
  toggle.addEventListener("click", () => {
    paused = !paused;
    updateToggle();
    schedule();
    document.dispatchEvent(
      new CustomEvent("smf:demo", { detail: "demo_toggle" }),
    );
  });
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        schedule();
      },
      { threshold: 0.45 },
    );
    observer.observe(demo);
  }
  document.addEventListener("visibilitychange", schedule);
  reduced.addEventListener("change", () => {
    updateToggle();
    schedule();
  });
  updateToggle();
  schedule();
})();
