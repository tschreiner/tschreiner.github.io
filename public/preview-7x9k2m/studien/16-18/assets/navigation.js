(() => {
  const button = document.querySelector(".nav-toggle");
  const nav = button.closest("nav");
  const isOpen = () => button.getAttribute("aria-expanded") === "true";
  const setOpen = value => button.setAttribute("aria-expanded", String(value));
  button.addEventListener("click", () => setOpen(!isOpen()));
  nav.addEventListener("click", event => {
    if (event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && isOpen()) {
      setOpen(false);
      button.focus();
    }
  });
  for (const type of ["click", "focusin"]) {
    document.addEventListener(type, event => {
      if (isOpen() && !nav.contains(event.target)) setOpen(false);
    });
  }
  matchMedia("(max-width: 760px)").addEventListener("change", () => setOpen(false));
  document.documentElement.classList.add("js");
})();
