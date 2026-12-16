/* Konzept 1: Ruhe & Präzision — Interactive Monograph Controls */

(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion) {
    document.documentElement.classList.add('js-enhanced');
  }

  // Fail-safe reveal observer
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  const revealAllVisible = () => {
    const vh = window.innerHeight || 900;
    const atBottom = window.scrollY + vh >= document.documentElement.scrollHeight - 80;
    reveals.forEach((el) => {
      if (atBottom || el.getBoundingClientRect().top < vh + 140) {
        el.classList.add('is-visible');
      }
    });
  };

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 120px 0px' }
    );
    reveals.forEach((el) => io.observe(el));
    window.addEventListener('scroll', revealAllVisible, { passive: true });
    window.addEventListener('hashchange', revealAllVisible);
    revealAllVisible();
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  // Mobile navigation drawer
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (menuBtn && mobileDrawer) {
    const toggleDrawer = (force) => {
      const open = typeof force === 'boolean' ? force : !mobileDrawer.classList.contains('is-open');
      mobileDrawer.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? 'Schließen' : 'Menü';
    };

    menuBtn.addEventListener('click', () => toggleDrawer());
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggleDrawer(false));
    });
  }

  // Active nav scrollspy
  const navLinks = Array.from(document.querySelectorAll('.site-nav .nav-link'));
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (observedSections.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    observedSections.forEach((sec) => spy.observe(sec));
  }

  // Case Study Slide-Over Reading Sheet
  const caseStudies = {
    ansible: {
      index: 'Fallstudie 01 / 03',
      shortLabel: 'Ansible',
      title: 'Netzwerk\u00ADautomatisierung mit Ansible',
      lead:
        'Wie wiederkehrende Netzwerkänderungen und Abfragen über strukturierte Inventardaten, Ansible-Playbooks und REST-Schnittstellen in reproduzierbare Abläufe überführt wurden.',
      diagramId: 'diagram-ansible',
      ausgangslage:
        'In gewachsenen Netzwerkumgebungen laufen wiederkehrende Anpassungen und Statusabfragen oft über manuelle Einzelschritte auf verschiedenen Geräten. Das kostet Zeit, erschwert die Nachvollziehbarkeit und erhöht das Risiko unbeabsichtigter Abweichungen zwischen dem dokumentierten und dem tatsächlichen Zustand.',
      herangehensweise:
        'Statt Einzelbefehle lediglich in Skripte zu verpacken, stand die saubere Struktur im Vordergrund: Eingangsdaten aus einem verlässlichen Inventar, klare Ansible-Rollen mit idempotenten Aufgaben, standardisierte REST-API-Aufrufe sowie eindeutige Prüf- und Ausgabeschritte vor und nach Änderungen.',
      prinzipien: [
        'Änderungen werden als versionierte Playbooks formuliert und vor produktiven Läufen gezielt geprüft.',
        'Strukturierte Inventardaten trennen logische Abläufe konsequent von gerätespezifischen Parametern.',
        'Abfragen und Anpassungen erzeugen einheitliche, überprüfbare Ergebnisse für das gesamte Team.'
      ],
      nutzen:
        'Wiederkehrende Aufgaben im Netzwerkbetrieb laufen einheitlich, ruhiger und deutlich nachvollziehbarer ab. Produktive Änderungen bleiben überprüfbar, und neue Teammitglieder können Abläufe direkt im Code lesen statt auf implizites Erfahrungswissen angewiesen zu sein.',
      tools: ['Ansible', 'REST APIs', 'Strukturiertes Inventar', 'Python', 'Versionierte Workflows']
    },
    idoit: {
      index: 'Fallstudie 02 / 03',
      shortLabel: 'i\u2011doit SoT',
      title: 'Network Source of Truth mit i\u2011doit',
      lead:
        'Aufbau und Strukturierung einer verlässlichen Datenbasis, auf der Netzwerkbetrieb, Dokumentation und nachgelagerte Automatisierung gemeinsam aufbauen können.',
      diagramId: 'diagram-idoit',
      ausgangslage:
        'Wenn Informationen über Netzwerkkomponenten, Verbindungen und Zuständigkeiten über Tabellen, Wikis und Einzelköpfe verteilt liegen, scheitert jede Automatisierung an widersprüchlichen Grundlagen. Eine Source of Truth entsteht nicht allein durch die Installation eines Tools, sondern durch ein tragfähiges Datenmodell.',
      herangehensweise:
        'Im Zentrum stand die klare Modellierung technischer Objekte und ihrer Beziehungen zueinander: Welche Attribute sind für Betrieb und Automatisierung wirklich relevant? Wer pflegt welche Daten zu welchem Zeitpunkt im Lebenszyklus? Erst mit klaren Verantwortlichkeiten und realistischen Pflegeprozessen bleibt eine Datenbasis dauerhaft aktuell.',
      prinzipien: [
        'Objektbeziehungen zwischen Geräten, Schnittstellen, Netzen und Standorten eindeutig abbilden.',
        'Datenqualität vor Vollständigkeitsfantasie: lieber schlanke, gepflegte Pflichtfelder als veraltete Freitexte.',
        'Schnittstellen von Beginn an so mitdenken, dass Automatisierungsprozesse die Daten direkt konsumieren können.'
      ],
      nutzen:
        'Betrieb, Dokumentation und Automatisierung greifen auf dieselbe verlässliche Grundlage zu. Entscheidungen im Alltag werden sicherer, Rückfragen sinken, und Automatisierungs-Workflows erhalten eine saubere, langlebige Datenschicht.',
      tools: ['i-doit', 'Datenmodellierung', 'Objektbeziehungen', 'Pflegeprozesse', 'API-Anbindung']
    },
    lab: {
      index: 'Fallstudie 03 / 03',
      shortLabel: 'Netzwerk-Lab',
      title: 'Virtuelles Netzwerk-Lab',
      lead:
        'Eine reproduzierbare Testumgebung mit EVE-NG und GNS3, in der Netzwerkszenarien, technische Annahmen und Automatisierungsabläufe sicher untersucht werden.',
      diagramId: 'diagram-lab',
      ausgangslage:
        'Änderungen an produktiven Netzwerken dulden kein Ausprobieren auf Verdacht. Gleichzeitig braucht ein Team Raum, um neue Topologien, Konfigurationsideen oder Ansible-Playbooks realistisch durchzuspielen, Fehlerfälle bewusst zu provozieren und Erkenntnisse sauber festzuhalten.',
      herangehensweise:
        'Mit EVE-NG und GNS3 wurde eine virtuelle Laborumgebung aufgebaut, in der relevante Netzwerkszenarien realitätsnah nachgestellt werden können. Automatisierungsläufe und Konfigurationsänderungen durchlaufen definierte Testzustände, lassen sich zurücksetzen und Schritt für Schritt dokumentieren.',
      prinzipien: [
        'Technische Annahmen werden vorab im isolierten Lab überprüft statt im laufenden Betrieb.',
        'Wiederholbare Ausgangszustände erlauben es, Playbooks und Änderungen beliebig oft sauber zu testen.',
        'Erkenntnisse und Topologien werden begleitend festgehalten und bleiben für das Team abrufbar.'
      ],
      nutzen:
        'Höhere Sicherheit vor produktiven Eingriffen, schnellere Klärung komplexer technischer Fragen und eine praxisnahe Grundlage für Entwicklung, Fehlersuche und Wissensaustausch.',
      tools: ['EVE-NG', 'GNS3', 'Virtuelle Topologien', 'Ansible-Tests', 'Dokumentation']
    }
  };

  const order = ['ansible', 'idoit', 'lab'];
  const sheet = document.getElementById('case-sheet');
  const backdrop = document.getElementById('sheet-backdrop');
  const closeBtn = document.getElementById('sheet-close');
  const prevBtn = document.getElementById('sheet-prev');
  const nextBtn = document.getElementById('sheet-next');
  const sheetBody = document.getElementById('sheet-body');
  const sheetKicker = document.getElementById('sheet-kicker');

  let activeKey = null;
  let lastTrigger = null;

  const renderCase = (key) => {
    const item = caseStudies[key];
    if (!item || !sheetBody) return;
    activeKey = key;

    const sourceSvg = document.getElementById(item.diagramId);
    const svgMarkup = sourceSvg ? sourceSvg.outerHTML : '';

    sheetKicker.textContent = item.index;
    sheetBody.innerHTML = `
      <h2 class="sheet-title" id="sheet-title">${item.title}</h2>
      <p class="sheet-lead">${item.lead}</p>
      <div class="sheet-diagram" aria-hidden="true">${svgMarkup}</div>
      <div class="sheet-section">
        <h3>Ausgangslage</h3>
        <p>${item.ausgangslage}</p>
      </div>
      <div class="sheet-section">
        <h3>Herangehensweise</h3>
        <p>${item.herangehensweise}</p>
        <ul class="sheet-bullets">
          ${item.prinzipien.map((p) => `<li>${p}</li>`).join('')}
        </ul>
      </div>
      <div class="sheet-section">
        <h3>Fachlicher Nutzen</h3>
        <p>${item.nutzen}</p>
      </div>
      <div class="sheet-section">
        <h3>Schwerpunkte &amp; Werkzeuge</h3>
        <div class="competency-tools">
          ${item.tools.map((t) => `<span class="tool-chip">${t}</span>`).join('')}
        </div>
      </div>
    `;

    sheetBody.scrollTop = 0;

    const idx = order.indexOf(key);
    const prevKey = order[(idx - 1 + order.length) % order.length];
    const nextKey = order[(idx + 1) % order.length];
    prevBtn.dataset.target = prevKey;
    nextBtn.dataset.target = nextKey;
    prevBtn.textContent = `← ${caseStudies[prevKey].shortLabel}`;
    nextBtn.textContent = `${caseStudies[nextKey].shortLabel} →`;
  };

  const openSheet = (key, triggerEl) => {
    if (!caseStudies[key]) return;
    lastTrigger = triggerEl || document.activeElement;
    renderCase(key);
    sheet.classList.add('is-open');
    backdrop.classList.add('is-open');
    sheet.setAttribute('aria-hidden', 'false');
    document.body.classList.add('sheet-open');
    closeBtn.focus();
  };

  const closeSheet = () => {
    if (!sheet.classList.contains('is-open')) return;
    sheet.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    sheet.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('sheet-open');
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  };

  document.querySelectorAll('[data-open-case]').forEach((btn) => {
    btn.addEventListener('click', () => openSheet(btn.dataset.openCase, btn));
  });

  if (closeBtn) closeBtn.addEventListener('click', closeSheet);
  if (backdrop) backdrop.addEventListener('click', closeSheet);
  if (prevBtn) prevBtn.addEventListener('click', () => renderCase(prevBtn.dataset.target));
  if (nextBtn) nextBtn.addEventListener('click', () => renderCase(nextBtn.dataset.target));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sheet.classList.contains('is-open')) {
      closeSheet();
    }
  });

  // Copy Email Micro-Interaction
  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = 'info@teddschreiner.de';
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.textContent = 'Adresse kopiert';
        copyBtn.classList.add('is-copied');
        setTimeout(() => {
          copyBtn.textContent = 'Adresse kopieren';
          copyBtn.classList.remove('is-copied');
        }, 2200);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }
})();
