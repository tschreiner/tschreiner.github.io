/* Konzept 2: Klartext & Präsenz — Personal Brand Interactions */

(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) {
    document.documentElement.classList.add('js-enhanced');
  }

  // Top vermilion scroll progress indicator
  const progress = document.getElementById('scroll-progress');
  const updateProgress = () => {
    if (!progress) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
    progress.style.width = `${pct}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Fail-safe reveal animations
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  const revealVisible = () => {
    const vh = window.innerHeight || 900;
    const atBottom = window.scrollY + vh >= document.documentElement.scrollHeight - 80;
    reveals.forEach((el) => {
      if (atBottom || el.getBoundingClientRect().top < vh + 140) {
        el.classList.add('is-visible');
      }
    });
  };

  if (!reduced && 'IntersectionObserver' in window) {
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
    window.addEventListener('scroll', revealVisible, { passive: true });
    window.addEventListener('hashchange', revealVisible);
    revealVisible();
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  // Mobile Menu
  const toggleBtn = document.getElementById('mobile-toggle');
  const mobilePanel = document.getElementById('mobile-panel');
  if (toggleBtn && mobilePanel) {
    const setOpen = (open) => {
      mobilePanel.classList.toggle('is-open', open);
      toggleBtn.setAttribute('aria-expanded', String(open));
      toggleBtn.textContent = open ? 'Schließen' : 'Menü';
    };
    toggleBtn.addEventListener('click', () => setOpen(!mobilePanel.classList.contains('is-open')));
    mobilePanel.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  }

  // Interactive Competency Tabs + "Alle anzeigen" toggle
  const skillTabs = Array.from(document.querySelectorAll('.skill-tab'));
  const skillCards = Array.from(document.querySelectorAll('.skill-card'));
  const modeBtn = document.getElementById('skills-mode-btn');
  const grid = document.getElementById('skills-panel-grid');

  const activateSkill = (key) => {
    if (grid && grid.classList.contains('is-all-mode')) {
      grid.classList.remove('is-all-mode');
      if (modeBtn) {
        modeBtn.setAttribute('aria-pressed', 'false');
        modeBtn.textContent = 'Alle 5 gleichzeitig zeigen';
      }
    }
    skillTabs.forEach((t) => {
      const active = t.dataset.skill === key;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    skillCards.forEach((c) => {
      c.classList.toggle('is-visible', c.dataset.skillPanel === key);
    });
  };

  skillTabs.forEach((tab) => {
    tab.addEventListener('click', () => activateSkill(tab.dataset.skill));
  });

  if (modeBtn && grid) {
    modeBtn.addEventListener('click', () => {
      const next = !grid.classList.contains('is-all-mode');
      grid.classList.toggle('is-all-mode', next);
      modeBtn.setAttribute('aria-pressed', String(next));
      modeBtn.textContent = next ? 'Einzelansicht' : 'Alle 5 gleichzeitig zeigen';
    });
  }

  // Interactive Editorial Project Stage
  const projects = {
    ansible: {
      kicker: 'Fallstudie 01 / 03 · Automation',
      title: 'Netzwerk\u00ADautomatisierung mit Ansible',
      captionLeft: 'POSTER 01 · REPRODUZIERBARE ABLÄUFE',
      captionRight: 'ANSIBLE · REST',
      ausgangslage:
        'Wiederkehrende Netzwerkänderungen und Abfragen liefen manuell ab. Jeder Eingriff erforderte hohe Konzentration, ließ sich nur mühsam nachvollziehen und band im Alltag unnötig viel Zeit.',
      herangehensweise:
        'Standardisierung über Ansible-Playbooks, saubere REST-Schnittstellen und strukturierte Inventardaten. Logik und Gerätedaten sind klar voneinander getrennt; vor und nach produktiven Änderungen greifen definierte Prüfschritte.',
      nutzen:
        'Produktive Netzwerke werden verantwortungsvoll und reproduzierbar gepflegt. Änderungen bleiben nachvollziehbar, einheitlich dokumentiert und jederzeit wiederholbar.',
      tags: ['Ansible', 'REST APIs', 'Strukturiertes Inventar', 'Python'],
      svg: `
        <svg viewBox="0 0 480 390" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Grafische Darstellung standardisierter Netzwerkautomatisierung mit Ansible">
          <rect width="480" height="390" fill="#121517"/>
          <rect x="24" y="24" width="432" height="342" rx="6" fill="#181C1F" stroke="#2D343A"/>
          <text x="44" y="58" fill="#A3ABB2" font-family="Space Mono, monospace" font-size="11">01 // PIPELINE-STRUKTUR</text>
          <circle cx="424" cy="54" r="6" fill="#D9381E"/>

          <!-- Bold Poster Tracks -->
          <rect x="44" y="88" width="108" height="248" rx="6" fill="#F4F0E6"/>
          <text x="60" y="118" fill="#121517" font-family="Space Mono, monospace" font-size="10" font-weight="700">INVENTAR</text>
          <rect x="60" y="138" width="76" height="12" rx="2" fill="#121517"/>
          <rect x="60" y="160" width="58" height="10" rx="2" fill="#C7BEAE"/>
          <rect x="60" y="180" width="70" height="10" rx="2" fill="#C7BEAE"/>
          <rect x="60" y="200" width="52" height="10" rx="2" fill="#C7BEAE"/>
          <line x1="60" y1="234" x2="136" y2="234" stroke="#D6CEBE"/>
          <text x="60" y="258" fill="#D9381E" font-family="Space Mono, monospace" font-size="9.5" font-weight="700">GEPRÜFT</text>
          <text x="60" y="278" fill="#3D4348" font-family="Plus Jakarta Sans Variable, sans-serif" font-size="11">Geräte &amp; Rollen</text>
          <text x="60" y="296" fill="#3D4348" font-family="Plus Jakarta Sans Variable, sans-serif" font-size="11">Soll-Parameter</text>

          <!-- Flow Bars -->
          <path d="M152 152 H194" stroke="#D9381E" stroke-width="3"/>
          <path d="M152 212 H194" stroke="#F4F0E6" stroke-width="2" stroke-dasharray="4 4"/>
          <path d="M152 272 H194" stroke="#F4F0E6" stroke-width="2" stroke-dasharray="4 4"/>

          <!-- Central Playbook Engine -->
          <rect x="196" y="88" width="124" height="248" rx="6" fill="#D9381E"/>
          <text x="212" y="118" fill="#FFFFFF" font-family="Space Mono, monospace" font-size="10" font-weight="700">ANSIBLE</text>
          <rect x="212" y="138" width="92" height="44" rx="4" fill="#121517"/>
          <text x="223" y="164" fill="#F4F0E6" font-family="Space Mono, monospace" font-size="10">01 CHECK</text>

          <rect x="212" y="194" width="92" height="44" rx="4" fill="#121517"/>
          <text x="223" y="220" fill="#F4F0E6" font-family="Space Mono, monospace" font-size="10">02 APPLY</text>

          <rect x="212" y="250" width="92" height="44" rx="4" fill="#F4F0E6"/>
          <text x="223" y="276" fill="#121517" font-family="Space Mono, monospace" font-size="10" font-weight="700">03 VERIFY</text>

          <!-- Right Output Stack -->
          <path d="M320 160 H352" stroke="#F4F0E6" stroke-width="2"/>
          <path d="M320 216 H352" stroke="#F4F0E6" stroke-width="2"/>
          <path d="M320 272 H352" stroke="#D9381E" stroke-width="3"/>

          <rect x="352" y="128" width="84" height="58" rx="6" fill="#232A2F" stroke="#3B454D"/>
          <text x="364" y="154" fill="#FFFFFF" font-family="Space Mono, monospace" font-size="9.5">REST</text>
          <text x="364" y="170" fill="#A3ABB2" font-family="Space Mono, monospace" font-size="8.5">API-Abruf</text>

          <rect x="352" y="196" width="84" height="58" rx="6" fill="#232A2F" stroke="#3B454D"/>
          <text x="364" y="222" fill="#FFFFFF" font-family="Space Mono, monospace" font-size="9.5">NETZ</text>
          <text x="364" y="238" fill="#A3ABB2" font-family="Space Mono, monospace" font-size="8.5">Änderung</text>

          <rect x="352" y="264" width="84" height="58" rx="6" fill="#F4F0E6"/>
          <text x="364" y="290" fill="#121517" font-family="Space Mono, monospace" font-size="9.5" font-weight="700">AUDIT</text>
          <text x="364" y="306" fill="#D9381E" font-family="Space Mono, monospace" font-size="8.5">Protokoll</text>
        </svg>
      `
    },
    idoit: {
      kicker: 'Fallstudie 02 / 03 · Datenmodell',
      title: 'Network Source of Truth mit i\u2011doit',
      captionLeft: 'POSTER 02 · VERLÄSSLICHE DATENBASIS',
      captionRight: 'I-DOIT · CMDB',
      ausgangslage:
        'Wenn Netzwerkinformationen über verschiedene Tabellen, Notizen und Köpfe verteilt liegen, fehlt sowohl dem Tagesbetrieb als auch jeder Automatisierung eine verlässliche Grundlage.',
      herangehensweise:
        'Strukturierter Aufbau einer Network Source of Truth in i-doit: klare Objektmodelle, eindeutige Beziehungen zwischen Geräten, Netzen und Standorten sowie alltagstaugliche Verantwortlichkeiten für die dauerhafte Pflege.',
      nutzen:
        'Dokumentation, Netzwerkbetrieb und Automatisierung greifen auf dieselbe gepflegte Wahrheit zu – ohne doppelte Datenpflege und mit klarer Transparenz über Abhängigkeiten.',
      tags: ['i-doit', 'Datenmodellierung', 'Objektbeziehungen', 'Pflegeprozesse'],
      svg: `
        <svg viewBox="0 0 480 390" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Grafische Darstellung einer Network Source of Truth in i-doit">
          <rect width="480" height="390" fill="#121517"/>
          <rect x="24" y="24" width="432" height="342" rx="6" fill="#181C1F" stroke="#2D343A"/>
          <text x="44" y="58" fill="#A3ABB2" font-family="Space Mono, monospace" font-size="11">02 // SOURCE OF TRUTH</text>
          <circle cx="424" cy="54" r="6" fill="#D9381E"/>

          <!-- Concentric Orbital Graphic -->
          <circle cx="240" cy="210" r="126" stroke="#2D343A" stroke-width="1.5" stroke-dasharray="5 5"/>
          <circle cx="240" cy="210" r="84" stroke="#3F4952" stroke-width="1.5"/>

          <!-- Connector spokes -->
          <line x1="240" y1="210" x2="106" y2="128" stroke="#F4F0E6" stroke-width="1.8"/>
          <line x1="240" y1="210" x2="374" y2="128" stroke="#D9381E" stroke-width="2.2"/>
          <line x1="240" y1="210" x2="106" y2="294" stroke="#F4F0E6" stroke-width="1.8"/>
          <line x1="240" y1="210" x2="374" y2="294" stroke="#D9381E" stroke-width="2.2"/>

          <!-- Core Disc -->
          <circle cx="240" cy="210" r="56" fill="#D9381E"/>
          <text x="240" y="203" text-anchor="middle" fill="#FFFFFF" font-family="Space Mono, monospace" font-size="11" font-weight="700">I-DOIT</text>
          <text x="240" y="222" text-anchor="middle" fill="#F4F0E6" font-family="Plus Jakarta Sans Variable, sans-serif" font-size="11">Datenmodell</text>

          <!-- 4 Poster Satellite Cards -->
          <rect x="44" y="96" width="124" height="58" rx="6" fill="#F4F0E6"/>
          <text x="58" y="121" fill="#121517" font-family="Space Mono, monospace" font-size="9.5" font-weight="700">OBJEKTE</text>
          <text x="58" y="139" fill="#5F666C" font-family="Plus Jakarta Sans Variable, sans-serif" font-size="10.5">Geräte &amp; Links</text>

          <rect x="312" y="96" width="124" height="58" rx="6" fill="#232A2F" stroke="#D9381E"/>
          <text x="326" y="121" fill="#FFFFFF" font-family="Space Mono, monospace" font-size="9.5" font-weight="700">BETRIEB</text>
          <text x="326" y="139" fill="#A3ABB2" font-family="Plus Jakarta Sans Variable, sans-serif" font-size="10.5">Klare Übersicht</text>

          <rect x="44" y="266" width="124" height="58" rx="6" fill="#F4F0E6"/>
          <text x="58" y="291" fill="#121517" font-family="Space Mono, monospace" font-size="9.5" font-weight="700">PFLEGE</text>
          <text x="58" y="309" fill="#5F666C" font-family="Plus Jakarta Sans Variable, sans-serif" font-size="10.5">Verantwortung</text>

          <rect x="312" y="266" width="124" height="58" rx="6" fill="#F4F0E6"/>
          <text x="326" y="291" fill="#D9381E" font-family="Space Mono, monospace" font-size="9.5" font-weight="700">AUTOMATION</text>
          <text x="326" y="309" fill="#121517" font-family="Plus Jakarta Sans Variable, sans-serif" font-size="10.5">Verlässliche API</text>
        </svg>
      `
    },
    lab: {
      kicker: 'Fallstudie 03 / 03 · Testumgebung',
      title: 'Virtuelles Netzwerk-Lab',
      captionLeft: 'POSTER 03 · KONTROLLIERT TESTEN',
      captionRight: 'EVE-NG · GNS3',
      ausgangslage:
        'Produktive Netzwerke sind der falsche Ort für Experimente. Gleichzeitig müssen technische Annahmen, komplexe Topologien und neue Playbooks realistisch überprüft werden können.',
      herangehensweise:
        'Aufbau einer virtuellen Laborumgebung mit EVE-NG und GNS3. Relevante Netzwerkszenarien werden isoliert nachgebaut, Automatisierungsabläufe wiederholbar getestet und Erkenntnisse direkt dokumentiert.',
      nutzen:
        'Technische Entscheidungen basieren auf überprüften Beobachtungen statt Vermutungen – das schafft Ruhe und Sicherheit, bevor Änderungen in den Produktivbetrieb gehen.',
      tags: ['EVE-NG', 'GNS3', 'Virtuelle Topologien', 'Verifikation'],
      svg: `
        <svg viewBox="0 0 480 390" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Grafische Darstellung eines virtuellen Netzwerk-Labs mit EVE-NG und GNS3">
          <rect width="480" height="390" fill="#121517"/>
          <rect x="24" y="24" width="432" height="342" rx="6" fill="#181C1F" stroke="#2D343A"/>
          <text x="44" y="58" fill="#A3ABB2" font-family="Space Mono, monospace" font-size="11">03 // SANDBOX-TOPOLOGIE</text>
          <circle cx="424" cy="54" r="6" fill="#D9381E"/>

          <!-- Outer Sandbox Frame -->
          <rect x="44" y="84" width="392" height="184" rx="8" fill="#121517" stroke="#D9381E" stroke-width="1.6" stroke-dasharray="8 6"/>
          <text x="62" y="108" fill="#FF8C78" font-family="Space Mono, monospace" font-size="9.5">EVE-NG / GNS3 ISOLATIONSZONE</text>

          <!-- Geometric Topology -->
          <line x1="120" y1="156" x2="240" y2="156" stroke="#F4F0E6" stroke-width="2"/>
          <line x1="240" y1="156" x2="360" y2="156" stroke="#F4F0E6" stroke-width="2"/>
          <line x1="120" y1="156" x2="176" y2="226" stroke="#A3ABB2" stroke-width="1.6"/>
          <line x1="240" y1="156" x2="176" y2="226" stroke="#D9381E" stroke-width="2.2"/>
          <line x1="240" y1="156" x2="304" y2="226" stroke="#D9381E" stroke-width="2.2"/>
          <line x1="360" y1="156" x2="304" y2="226" stroke="#A3ABB2" stroke-width="1.6"/>

          <rect x="82" y="136" width="76" height="40" rx="5" fill="#F4F0E6"/>
          <text x="120" y="160" text-anchor="middle" fill="#121517" font-family="Space Mono, monospace" font-size="10" font-weight="700">NODE A</text>

          <rect x="202" y="136" width="76" height="40" rx="5" fill="#D9381E"/>
          <text x="240" y="160" text-anchor="middle" fill="#FFFFFF" font-family="Space Mono, monospace" font-size="10" font-weight="700">CORE</text>

          <rect x="322" y="136" width="76" height="40" rx="5" fill="#F4F0E6"/>
          <text x="360" y="160" text-anchor="middle" fill="#121517" font-family="Space Mono, monospace" font-size="10" font-weight="700">NODE B</text>

          <rect x="134" y="206" width="84" height="38" rx="5" fill="#232A2F" stroke="#4D5862"/>
          <text x="176" y="229" text-anchor="middle" fill="#F4F0E6" font-family="Space Mono, monospace" font-size="9.5">TEST-NET 1</text>

          <rect x="262" y="206" width="84" height="38" rx="5" fill="#232A2F" stroke="#4D5862"/>
          <text x="304" y="229" text-anchor="middle" fill="#F4F0E6" font-family="Space Mono, monospace" font-size="9.5">TEST-NET 2</text>

          <!-- Bottom Repeatability Cards -->
          <rect x="44" y="286" width="122" height="58" rx="6" fill="#232A2F"/>
          <text x="58" y="310" fill="#FFFFFF" font-family="Space Mono, monospace" font-size="9.5" font-weight="700">01 PRÜFEN</text>
          <text x="58" y="328" fill="#A3ABB2" font-family="Plus Jakarta Sans Variable, sans-serif" font-size="10.5">Annahmen testen</text>

          <rect x="179" y="286" width="122" height="58" rx="6" fill="#232A2F"/>
          <text x="193" y="310" fill="#FFFFFF" font-family="Space Mono, monospace" font-size="9.5" font-weight="700">02 DOKU</text>
          <text x="193" y="328" fill="#A3ABB2" font-family="Plus Jakarta Sans Variable, sans-serif" font-size="10.5">Wissen sichern</text>

          <rect x="314" y="286" width="122" height="58" rx="6" fill="#F4F0E6"/>
          <text x="328" y="310" fill="#D9381E" font-family="Space Mono, monospace" font-size="9.5" font-weight="700">03 REPLAY</text>
          <text x="328" y="328" fill="#121517" font-family="Plus Jakarta Sans Variable, sans-serif" font-size="10.5">Wiederholbar</text>
        </svg>
      `
    }
  };

  const keys = ['ansible', 'idoit', 'lab'];
  const selectors = Array.from(document.querySelectorAll('.project-selector'));
  const stageArtwork = document.getElementById('stage-artwork');
  const stageKicker = document.getElementById('stage-kicker');
  const stageTitle = document.getElementById('stage-title');
  const stageAusgang = document.getElementById('stage-ausgang');
  const stageVorgehen = document.getElementById('stage-vorgehen');
  const stageNutzen = document.getElementById('stage-nutzen');
  const stageTags = document.getElementById('stage-tags');
  const prevBtn = document.getElementById('stage-prev');
  const nextBtn = document.getElementById('stage-next');

  let currentKey = 'ansible';

  const renderProject = (key) => {
    const p = projects[key];
    if (!p) return;
    currentKey = key;

    selectors.forEach((btn) => {
      const active = btn.dataset.project === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    stageArtwork.innerHTML = `
      ${p.svg}
      <div class="artwork-caption">
        <span>${p.captionLeft}</span>
        <span>${p.captionRight}</span>
      </div>
    `;
    stageKicker.textContent = p.kicker;
    stageTitle.textContent = p.title;
    stageAusgang.textContent = p.ausgangslage;
    stageVorgehen.textContent = p.herangehensweise;
    stageNutzen.textContent = p.nutzen;
    stageTags.innerHTML = p.tags.map((t) => `<span class="tag">${t}</span>`).join('');
  };

  selectors.forEach((btn) => {
    btn.addEventListener('click', () => renderProject(btn.dataset.project));
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const idx = keys.indexOf(currentKey);
      renderProject(keys[(idx - 1 + keys.length) % keys.length]);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const idx = keys.indexOf(currentKey);
      renderProject(keys[(idx + 1) % keys.length]);
    });
  }

  renderProject('ansible');

  // Copy email pill
  const copyPill = document.getElementById('copy-email-pill');
  if (copyPill) {
    copyPill.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('info@teddschreiner.de');
        copyPill.textContent = 'Kopiert ✓';
        copyPill.classList.add('is-copied');
        setTimeout(() => {
          copyPill.textContent = 'E-Mail kopieren';
          copyPill.classList.remove('is-copied');
        }, 2200);
      } catch {
        window.location.href = 'mailto:info@teddschreiner.de';
      }
    });
  }
})();
