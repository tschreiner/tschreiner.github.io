(() => {
  let opener;
  function show(id) {
    const current = document.querySelector("dialog[open]");
    if (current) current.close();
    const next = document.getElementById(id);
    next.showModal();
    next.scrollTop = 0;
  }
  for (const button of document.querySelectorAll("[data-show]")) {
    button.addEventListener("click", () => {
      opener = button;
      show(button.dataset.show);
    });
  }
  for (const dialog of document.querySelectorAll("dialog")) {
    const next = dialog.querySelector("[data-next]");
    next.addEventListener("click", () => show(next.dataset.next));
    dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      if (!document.querySelector("dialog[open]")) opener?.focus({preventScroll: true});
    });
  }
})();
