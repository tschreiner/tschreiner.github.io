// Konzept 2 — Einmal richtig.: Kopfzeile, Menü, Einblendungen, Hand-vs-Automatik-Demo, Details, Kopieren.
(() => {
  document.documentElement.classList.add("js");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Kopfzeile wird nach dem Hero hell
  const bar = document.getElementById("top-bar");
  const hero = document.querySelector(".hero, .case-hero");
  const onScroll = () => {
    if (!bar) return;
    const limit = 30;
    bar.classList.toggle("is-solid", scrollY > limit);
  };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  // Mobiles Menü
  const burger = document.querySelector(".burger");
  const menu = document.getElementById("menu");
  if (burger && menu) {
    const setOpen = (open, focusBack) => {
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
      menu.classList.toggle("is-open", open);
      bar.classList.toggle("menu-open", open);
      document.body.style.overflow = open ? "hidden" : "";
      if (open) menu.querySelector("a")?.focus();
      else if (focusBack) burger.focus();
    };
    burger.addEventListener("click", () => setOpen(burger.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("is-open")) setOpen(false, true); });
    matchMedia("(min-width: 901px)").addEventListener("change", (m) => { if (m.matches) setOpen(false); });
  }

  // Einblendungen
  const show = (el) => el.classList.add("is-in");
  document.querySelectorAll(".hero .rise, .case-hero .rise").forEach((el) => requestAnimationFrame(() => requestAnimationFrame(() => show(el))));
  const items = document.querySelectorAll(".pop, .rise:not(.hero .rise)");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    items.forEach((el) => io.observe(el));
  } else items.forEach(show);

  // Demo: Von Hand vs. automatisiert
  const demo = document.getElementById("demo");
  if (demo) {
    const grid = demo.querySelector(".grid-devices");
    const count = demo.querySelector("[data-count]");
    const caption = demo.querySelector("[data-caption]");
    const buttons = [...demo.querySelectorAll("[data-mode]")];
    const N = 48;
    const devs = Array.from({ length: N }, () => { const d = document.createElement("span"); d.className = "dev"; grid.appendChild(d); return d; });
    const texts = {
      hand: "Von Hand: Gerät für Gerät, jeder Handgriff ein bisschen anders. Und hinterher weiß keiner genau, was wo passiert ist.",
      auto: "Automatisiert: eine Beschreibung, dasselbe Ergebnis auf jedem Gerät. Nachvollziehbar und jederzeit wiederholbar."
    };
    let timers = [];
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    const jitter = () => `rotate(${(Math.random() * 16 - 8).toFixed(1)}deg) scale(${(0.82 + Math.random() * 0.22).toFixed(2)})`;
    const run = (mode) => {
      clear();
      demo.classList.toggle("mode-auto", mode === "auto");
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
      caption.textContent = texts[mode];
      devs.forEach((d) => { d.classList.remove("on"); d.style.transform = ""; d.style.opacity = ""; });
      count.textContent = "0";
      const cols = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
      let done = 0;
      const tick = (d) => { d.classList.add("on"); done++; count.textContent = String(done); };
      if (mode === "hand") {
        devs.forEach((d) => { d.style.transform = jitter(); });
        if (reduce) { devs.forEach((d) => { tick(d); d.style.opacity = String(0.7 + Math.random() * 0.3); }); return; }
        let t = 0;
        devs.forEach((d) => {
          t += 70 + Math.random() * 160;
          timers.push(setTimeout(() => { tick(d); d.style.opacity = String(0.7 + Math.random() * 0.3); }, t));
        });
      } else {
        if (reduce) { devs.forEach(tick); return; }
        devs.forEach((d, i) => {
          const r = Math.floor(i / cols), c = i % cols;
          timers.push(setTimeout(() => tick(d), 120 + (r + c) * 45));
        });
      }
    };
    buttons.forEach((b) => b.addEventListener("click", () => run(b.dataset.mode)));
    if ("IntersectionObserver" in window) {
      const o = new IntersectionObserver((es) => { if (es[0].isIntersecting) { run("hand"); o.disconnect(); } }, { threshold: 0.4 });
      o.observe(demo);
    } else run("hand");
  }

  // Projekt-Details auf- und zuklappen
  document.querySelectorAll(".toggle").forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (!panel) return;
    panel.inert = true;
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      btn.firstChild.textContent = open ? "Weniger " : "Details ";
      panel.classList.toggle("is-open", open);
      panel.inert = !open;
    });
  });

  // E-Mail-Adresse kopieren
  document.querySelectorAll("[data-copy]").forEach((b) => {
    const label = b.textContent;
    b.addEventListener("click", async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(b.dataset.copy); ok = true; } catch {
        const t = document.createElement("textarea");
        t.value = b.dataset.copy; t.style.position = "fixed"; t.style.opacity = "0";
        document.body.appendChild(t); t.select();
        try { ok = document.execCommand("copy"); } catch { ok = false; }
        t.remove();
      }
      b.textContent = ok ? "Kopiert!" : "Bitte manuell kopieren";
      setTimeout(() => { b.textContent = label; }, 2200);
    });
  });
})();
