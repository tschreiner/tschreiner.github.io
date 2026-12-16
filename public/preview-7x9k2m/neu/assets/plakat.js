const cover = document.querySelector('.cover');
const swap = cover.querySelector('.swap');
const job = cover.querySelector('.job span');
const lead = cover.querySelector('.lead');
const [day, duty] = cover.querySelectorAll('.photo');
const initialText = lead.innerHTML;

swap.addEventListener('click', () => {
  const alternate = cover.classList.toggle('changed');
  swap.setAttribute('aria-pressed', String(alternate));
  swap.setAttribute('aria-label', alternate
    ? 'Porträt wechseln – Tedd im Beruf zeigen'
    : 'Porträt wechseln – Tedd im Ehrenamt zeigen');
  day.setAttribute('aria-hidden', String(alternate));
  duty.setAttribute('aria-hidden', String(!alternate));
  job.textContent = alternate ? 'Sanitätshelfer' : 'DevOps Engineer';
  lead.innerHTML = alternate
    ? 'Im Einsatz beim DRK Dortmund.<br>Beim Fußball, auf Festivals und Konzerten.'
    : initialText;
});

// Collapsing an earlier case can pull the newly opened heading above the viewport.
for (const summary of document.querySelectorAll('.work summary')) {
  summary.addEventListener('click', () => {
    requestAnimationFrame(() => {
      if (!summary.parentElement.open) return;
      const {top, bottom} = summary.getBoundingClientRect();
      if (top < 0 || bottom > innerHeight * .72) {
        summary.scrollIntoView({block: 'start', behavior: top < 0 ? 'instant' : 'auto'});
      }
    });
  });
}
