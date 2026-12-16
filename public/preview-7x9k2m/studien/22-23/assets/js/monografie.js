// Konzept 1 — Monografie: Kolumnentitel, Inhaltsverzeichnis, Einblendungen, E-Mail kopieren.
(() => {
  const root = document.documentElement;
  root.classList.add("js");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Kopfzeile: Haarlinie nach dem ersten Scrollen
  const head = document.querySelector(".head");
  const onScroll = () => head && head.classList.toggle("is-scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Kolumnentitel folgt dem aktuellen Kapitel
  const runner = document.querySelector(".runner");
  const chapters = [...document.querySelectorAll("[data-chapter]")];
  const navLinks = [...document.querySelectorAll(".nav a")];
  if (runner && chapters.length) {
    const num = runner.querySelector(".runner__num");
    const text = runner.querySelector(".runner__text");
    let current = null;
    const set = (el) => {
      if (el === current) return;
      current = el;
      const apply = () => {
        num.textContent = el.dataset.num || "";
        text.textContent = el.dataset.chapter;
        runner.classList.remove("is-changing");
      };
      if (reduce) apply(); else { runner.classList.add("is-changing"); setTimeout(apply, 220); }
      navLinks.forEach((a) => a.setAttribute("aria-current", a.getAttribute("href") === "#" + el.id ? "true" : "false"));
    };
    const pick = () => {
      const line = innerHeight * 0.38;
      let active = chapters[0];
      for (const c of chapters) if (c.getBoundingClientRect().top <= line) active = c;
      set(active);
    };
    addEventListener("scroll", pick, { passive: true });
    pick();
  }

  // Inhaltsverzeichnis (mobil)
  const btn = document.querySelector(".toc-btn");
  const toc = document.getElementById("toc");
  if (btn && toc) {
    const close = (focus) => {
      btn.setAttribute("aria-expanded", "false");
      toc.classList.remove("is-open");
      document.body.style.overflow = "";
      if (focus) btn.focus();
    };
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      toc.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";
      if (open) toc.querySelector("a")?.focus();
    });
    toc.addEventListener("click", (e) => { if (e.target.closest("a")) close(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && toc.classList.contains("is-open")) close(true); });
    matchMedia("(min-width: 1081px)").addEventListener("change", (m) => { if (m.matches) close(false); });
  }

  // Einblendungen und gezeichnete Tafeln
  const items = document.querySelectorAll(".rv, .draw");
  if ("IntersectionObserver" in window && !reduce) {
    // Elemente mit clip-path werden über ihr Elternelement beobachtet,
    // weil der eigene Clip die Schnittfläche auf null setzt.
    const map = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        (map.get(e.target) || [e.target]).forEach((t) => t.classList.add("is-in"));
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach((el) => {
      const target = el.classList.contains("portrait") ? el.parentElement : el;
      if (target !== el) map.set(target, [...(map.get(target) || []), el]);
      io.observe(target);
    });
  } else {
    items.forEach((el) => el.classList.add("is-in"));
  }

  // Zwischenbild: leichte Parallaxe
  const par = document.querySelector("[data-parallax]");
  if (par && !reduce) {
    const box = par.parentElement;
    let raf = 0;
    const move = () => {
      raf = 0;
      const r = box.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // -1 … 1
      par.style.transform = `translate3d(0, ${(-4.5 + Math.max(-1, Math.min(1, p)) * 4.5).toFixed(2)}%, 0)`;
    };
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(move); }, { passive: true });
    move();
  }

  // E-Mail-Adresse kopieren
  document.querySelectorAll("[data-copy]").forEach((b) => {
    const label = b.textContent;
    b.addEventListener("click", async () => {
      const value = b.dataset.copy;
      let ok = false;
      try { await navigator.clipboard.writeText(value); ok = true; } catch {
        const t = document.createElement("textarea");
        t.value = value; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
        document.body.appendChild(t); t.select();
        try { ok = document.execCommand("copy"); } catch { ok = false; }
        t.remove();
      }
      b.textContent = ok ? "Kopiert" : "Bitte manuell kopieren";
      b.classList.toggle("is-done", ok);
      setTimeout(() => { b.textContent = label; b.classList.remove("is-done"); }, 2200);
    });
  });
})();
