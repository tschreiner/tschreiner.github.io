/* Konzept 3: System & Signatur — Interactive Digital Craft & Case-Study Engine */

(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) {
    document.documentElement.classList.add('js-enhanced');
  }

  // Fail-safe reveal observer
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
  const mobileBtn = document.getElementById('mobile-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (mobileBtn && mobileMenu) {
    const toggle = (force) => {
      const open = typeof force === 'boolean' ? force : !mobileMenu.classList.contains('is-open');
      mobileMenu.classList.toggle('is-open', open);
      mobileBtn.setAttribute('aria-expanded', String(open));
      mobileBtn.textContent = open ? 'Schließen' : 'Menü';
    };
    mobileBtn.addEventListener('click', () => toggle());
    mobileMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => toggle(false)));
  }

  // Subtle pointer sheen on Focus Cards (desktop only, respects reduced motion)
  if (!reduced) {
    document.querySelectorAll('.focus-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });
  }

  // Shared Case Study Dataset (used on both mockup-3.html and mockup-3-case-study.html)
  const CASES = {
    ansible: {
      id: 'ansible',
      index: 'PROJEKT 01 / 03',
      category: 'Network Automation',
      title: 'Netzwerk\u00ADautomatisierung mit Ansible',
      shortDesc:
        'Standardisierte Netzwerkänderungen und Abfragen über Ansible, REST-Schnittstellen und strukturierte Inventardaten – reproduzierbar und verantwortungsvoll umgesetzt.',
      canvasLabel: 'SYS-01 // ANSIBLE & REST WORKFLOW',
      tools: ['Ansible', 'REST APIs', 'Strukturiertes Inventar', 'Python'],
      role: 'Konzeption & Umsetzung',
      focus: 'Reproduzierbare Änderungen & Nachvollziehbarkeit',
      steps: [
        {
          id: 1,
          label: '01 · Strukturierte Eingangsdaten',
          text: 'Geräteparameter, Standorte und Zielzustände liegen getrennt von der Ausführungslogik in einem verlässlichen, strukturierten Inventar.'
        },
        {
          id: 2,
          label: '02 · Kontrollierte Ansible-Ausführung',
          text: 'Idempotente Playbooks und REST-Schnittstellen prüfen Voraussetzungen vorab und führen Änderungen einheitlich statt über manuelle Einzelschritte aus.'
        },
        {
          id: 3,
          label: '03 · Verifikation & Protokoll',
          text: 'Nach jedem Lauf werden Abfragen und Ergebnisse überprüfbar festgehalten – produktive Netzwerke bleiben stabil und nachvollziehbar.'
        }
      ],
      ausgangslage:
        'Wiederkehrende Änderungen und Abfragen im Netzwerkbetrieb liefen über manuelle Einzelschritte auf verschiedenen Systemen. Mit wachsender Umgebung steigen dabei Zeitaufwand, Fehlerrisiko und die Gefahr, dass Dokumentation und Realität auseinanderdriften.',
      vorgehen:
        'Statt einzelne Befehle unstrukturiert zu skripten, wurden wiederkehrende Abläufe als versionierte Ansible-Playbooks mit klaren Rollen und REST-API-Aufrufen aufgebaut. Das strukturierte Inventar liefert dabei die verbindlichen Parameter.',
      prinzipien: [
        'Saubere Trennung von Ablauflogik (Playbooks/Rollen) und umgebungsspezifischen Daten (Inventar).',
        'Vorprüfungen und definierte Check-Läufe schützen produktive Netzwerke vor unbeabsichtigten Änderungen.',
        'Einheitliche Ausgabe- und Protokollstrukturen machen jeden Lauf im Team nachvollziehbar.'
      ],
      nutzen:
        'Wiederkehrende Aufgaben im Netzwerkbetrieb sind schneller, ruhiger und verlässlich reproduzierbar. Der Umgang mit produktiven Systemen bleibt kontrolliert, überprüfbar und unabhängig von implizitem Einzelwissen.',
      svg: `
        <svg viewBox="0 0 540 310" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Interaktives Architekturschema der Netzwerkautomatisierung mit Ansible">
          <defs>
            <pattern id="dots-a" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#1E293B"/>
            </pattern>
          </defs>
          <rect width="540" height="310" rx="8" fill="#0B0F14"/>
          <rect width="540" height="310" rx="8" fill="url(#dots-a)"/>

          <!-- Step 1 Group -->
          <g data-step="1">
            <rect x="24" y="54" width="136" height="196" rx="10" fill="#151B23" stroke="#3B82F6" stroke-width="1.5"/>
            <text x="40" y="82" fill="#60A5FA" font-family="JetBrains Mono Variable, monospace" font-size="10">01 INVENTAR</text>
            <rect x="40" y="98" width="104" height="32" rx="6" fill="#0D1117" stroke="#283342"/>
            <text x="50" y="118" fill="#E2E8F0" font-family="Inter Variable, sans-serif" font-size="11">Gerätedaten</text>
            <rect x="40" y="140" width="104" height="32" rx="6" fill="#0D1117" stroke="#283342"/>
            <text x="50" y="160" fill="#E2E8F0" font-family="Inter Variable, sans-serif" font-size="11">Rollen &amp; Gruppen</text>
            <rect x="40" y="182" width="104" height="32" rx="6" fill="#0D1117" stroke="#283342"/>
            <text x="50" y="202" fill="#E2E8F0" font-family="Inter Variable, sans-serif" font-size="11">Soll-Parameter</text>
            <text x="40" y="236" fill="#94A3B8" font-family="JetBrains Mono Variable, monospace" font-size="9">strukturiert</text>
          </g>

          <path d="M160 152 H196" stroke="#3B82F6" stroke-width="2" stroke-dasharray="4 3"/>
          <path d="M190 147 L198 152 L190 157" stroke="#3B82F6" stroke-width="2"/>

          <!-- Step 2 Group -->
          <g data-step="2">
            <rect x="200" y="44" width="150" height="216" rx="10" fill="#172033" stroke="#3B82F6" stroke-width="1.8"/>
            <text x="216" y="72" fill="#93C5FD" font-family="JetBrains Mono Variable, monospace" font-size="10">02 ANSIBLE ENGINE</text>
            <rect x="216" y="88" width="118" height="42" rx="6" fill="#1D4ED8"/>
            <text x="228" y="108" fill="#FFFFFF" font-family="Space Grotesk Variable, sans-serif" font-size="11.5" font-weight="600">Pre-Check</text>
            <text x="228" y="122" fill="#DBEAFE" font-family="JetBrains Mono Variable, monospace" font-size="8.5">Validierung</text>

            <rect x="216" y="140" width="118" height="42" rx="6" fill="#0D1117" stroke="#3B82F6"/>
            <text x="228" y="160" fill="#FFFFFF" font-family="Space Grotesk Variable, sans-serif" font-size="11.5" font-weight="600">Playbooks</text>
            <text x="228" y="174" fill="#93C5FD" font-family="JetBrains Mono Variable, monospace" font-size="8.5">Idempotente Rollen</text>

            <rect x="216" y="192" width="118" height="42" rx="6" fill="#0D1117" stroke="#283342"/>
            <text x="228" y="212" fill="#E2E8F0" font-family="Space Grotesk Variable, sans-serif" font-size="11.5" font-weight="600">REST Calls</text>
            <text x="228" y="226" fill="#94A3B8" font-family="JetBrains Mono Variable, monospace" font-size="8.5">Standardisierte API</text>
          </g>

          <path d="M350 152 H386" stroke="#0EA5E9" stroke-width="2" stroke-dasharray="4 3"/>
          <path d="M380 147 L388 152 L380 157" stroke="#0EA5E9" stroke-width="2"/>

          <!-- Step 3 Group -->
          <g data-step="3">
            <rect x="390" y="54" width="126" height="196" rx="10" fill="#151B23" stroke="#0EA5E9" stroke-width="1.5"/>
            <text x="404" y="82" fill="#38BDF8" font-family="JetBrains Mono Variable, monospace" font-size="10">03 BETRIEB</text>
            <rect x="404" y="100" width="98" height="38" rx="6" fill="#0D1117" stroke="#283342"/>
            <text x="414" y="123" fill="#FFFFFF" font-family="Inter Variable, sans-serif" font-size="10.5">Ziel-Netzwerk</text>
            <rect x="404" y="148" width="98" height="38" rx="6" fill="#0D1117" stroke="#283342"/>
            <text x="414" y="171" fill="#FFFFFF" font-family="Inter Variable, sans-serif" font-size="10.5">Statusabfrage</text>
            <rect x="404" y="196" width="98" height="38" rx="6" fill="#0C2638" stroke="#0EA5E9"/>
            <text x="414" y="219" fill="#7DD3FC" font-family="JetBrains Mono Variable, monospace" font-size="10">Audit-Log ✓</text>
          </g>
        </svg>
      `
    },
    idoit: {
      id: 'idoit',
      index: 'PROJEKT 02 / 03',
      category: 'Data Modeling & SoT',
      title: 'Network Source of Truth mit i\u2011doit',
      shortDesc:
        'Aufbau einer verlässlichen, strukturierten Datenbasis für Netzwerkbetrieb, Dokumentation und Automatisierung – mit Fokus auf Datenqualität und langfristige Pflegeprozesse.',
      canvasLabel: 'SYS-02 // NETWORK SOURCE OF TRUTH (I-DOIT)',
      tools: ['i-doit', 'Datenmodellierung', 'Objektbeziehungen', 'API-Integration'],
      role: 'Datenmodellierung & Prozessstruktur',
      focus: 'Datenqualität, Beziehungen & Verantwortlichkeiten',
      steps: [
        {
          id: 1,
          label: '01 · Klare Objekt- und Beziehungsstruktur',
          text: 'Geräte, Schnittstellen, Netze und Standorte werden in i-doit eindeutig zueinander in Beziehung gesetzt statt in losen Tabellen gepflegt.'
        },
        {
          id: 2,
          label: '02 · Verantwortlichkeiten & Pflegeprozesse',
          text: 'Ein schlankes Pflichtmodell mit klaren Zuständigkeiten sorgt dafür, dass Daten im Alltag aktuell bleiben und Vertrauen gewinnen.'
        },
        {
          id: 3,
          label: '03 · Gemeinsame Basis für Betrieb & Automation',
          text: 'Dokumentation, täglicher Netzwerkbetrieb und nachgelagerte Automatisierung greifen konsistent auf dieselbe Datenquelle zu.'
        }
      ],
      ausgangslage:
        'Verteilte Informationen über Netzwerkkomponenten, Verkabelungen und Abhängigkeiten erschweren sowohl Störungsanalysen als auch jede Form von Automatisierung. Ohne verlässliche Datenbasis entsteht schnell Misstrauen gegenüber vorhandener Dokumentation.',
      vorgehen:
        'In i-doit wurde eine tragfähige Network Source of Truth strukturiert: Welche Objekttypen und Relationen werden wirklich gebraucht? Wie greifen Pflegeprozesse in den regulären Arbeitsalltag, damit Daten nicht nach wenigen Monaten veralten?',
      prinzipien: [
        'Modellierung entlang echter betrieblicher Fragen statt überladener Pflichtformulare.',
        'Eindeutige Beziehungen zwischen technischen Objekten machen Abhängigkeiten sofort sichtbar.',
        'Saubere Datenstruktur als maschinenlesbare Grundlage für nachgelagerte Automatisierung.'
      ],
      nutzen:
        'Teams erhalten eine belastbare Sicht auf ihre Netzwerkinfrastruktur. Dokumentation wird nicht nebenbei gepflegt, sondern ist aktiver Ausgangspunkt für Betrieb und Automatisierung.',
      svg: `
        <svg viewBox="0 0 540 310" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Interaktives Architekturschema der Network Source of Truth mit i-doit">
          <defs>
            <pattern id="dots-b" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#1E293B"/>
            </pattern>
          </defs>
          <rect width="540" height="310" rx="8" fill="#0B0F14"/>
          <rect width="540" height="310" rx="8" fill="url(#dots-b)"/>

          <!-- Links -->
          <line x1="162" y1="104" x2="222" y2="146" stroke="#3B82F6" stroke-width="1.6"/>
          <line x1="162" y1="208" x2="222" y2="168" stroke="#3B82F6" stroke-width="1.6"/>
          <line x1="318" y1="142" x2="380" y2="88" stroke="#0EA5E9" stroke-width="1.6" stroke-dasharray="4 3"/>
          <line x1="324" y1="156" x2="380" y2="156" stroke="#0EA5E9" stroke-width="1.6" stroke-dasharray="4 3"/>
          <line x1="318" y1="170" x2="380" y2="224" stroke="#0EA5E9" stroke-width="1.6" stroke-dasharray="4 3"/>

          <!-- Step 1: Model Inputs -->
          <g data-step="1">
            <rect x="24" y="68" width="138" height="72" rx="10" fill="#151B23" stroke="#3B82F6" stroke-width="1.5"/>
            <text x="38" y="92" fill="#60A5FA" font-family="JetBrains Mono Variable, monospace" font-size="9.5">01 OBJEKTMODELL</text>
            <text x="38" y="114" fill="#FFFFFF" font-family="Space Grotesk Variable, sans-serif" font-size="12" font-weight="600">Geräte &amp; Netze</text>
            <text x="38" y="130" fill="#94A3B8" font-family="Inter Variable, sans-serif" font-size="10">Klare Relationen</text>

            <rect x="24" y="172" width="138" height="72" rx="10" fill="#151B23" stroke="#3B82F6" stroke-width="1.5"/>
            <text x="38" y="196" fill="#60A5FA" font-family="JetBrains Mono Variable, monospace" font-size="9.5">01 STRUKTUR</text>
            <text x="38" y="218" fill="#FFFFFF" font-family="Space Grotesk Variable, sans-serif" font-size="12" font-weight="600">Standorte &amp; Ports</text>
            <text x="38" y="234" fill="#94A3B8" font-family="Inter Variable, sans-serif" font-size="10">Abhängigkeiten</text>
          </g>

          <!-- Step 2: Core Governance & SoT -->
          <g data-step="2">
            <circle cx="270" cy="156" r="64" fill="#172033" stroke="#3B82F6" stroke-width="2"/>
            <circle cx="270" cy="156" r="52" fill="#0D1117" stroke="#283342"/>
            <text x="270" y="140" text-anchor="middle" fill="#60A5FA" font-family="JetBrains Mono Variable, monospace" font-size="9.5">02 I-DOIT</text>
            <text x="270" y="160" text-anchor="middle" fill="#FFFFFF" font-family="Space Grotesk Variable, sans-serif" font-size="15" font-weight="700">Source of</text>
            <text x="270" y="178" text-anchor="middle" fill="#FFFFFF" font-family="Space Grotesk Variable, sans-serif" font-size="15" font-weight="700">Truth</text>
            <rect x="210" y="234" width="120" height="32" rx="8" fill="#151B23" stroke="#3B82F6"/>
            <text x="270" y="254" text-anchor="middle" fill="#93C5FD" font-family="JetBrains Mono Variable, monospace" font-size="9">Pflegeprozesse</text>
          </g>

          <!-- Step 3: Consumers -->
          <g data-step="3">
            <rect x="380" y="62" width="136" height="50" rx="9" fill="#151B23" stroke="#0EA5E9" stroke-width="1.4"/>
            <text x="394" y="84" fill="#38BDF8" font-family="JetBrains Mono Variable, monospace" font-size="9">03 NUTZUNG</text>
            <text x="394" y="101" fill="#FFFFFF" font-family="Space Grotesk Variable, sans-serif" font-size="12" font-weight="600">Netzwerkbetrieb</text>

            <rect x="380" y="130" width="136" height="50" rx="9" fill="#151B23" stroke="#0EA5E9" stroke-width="1.4"/>
            <text x="394" y="152" fill="#38BDF8" font-family="JetBrains Mono Variable, monospace" font-size="9">03 NUTZUNG</text>
            <text x="394" y="169" fill="#FFFFFF" font-family="Space Grotesk Variable, sans-serif" font-size="12" font-weight="600">Dokumentation</text>

            <rect x="380" y="198" width="136" height="50" rx="9" fill="#0C2638" stroke="#0EA5E9" stroke-width="1.6"/>
            <text x="394" y="220" fill="#7DD3FC" font-family="JetBrains Mono Variable, monospace" font-size="9">03 API-KONSUMENT</text>
            <text x="394" y="237" fill="#FFFFFF" font-family="Space Grotesk Variable, sans-serif" font-size="12" font-weight="600">Automatisierung</text>
          </g>
        </svg>
      `
    },
    lab: {
      id: 'lab',
      index: 'PROJEKT 03 / 03',
      category: 'Virtual Lab & Verification',
      title: 'Virtuelles Netzwerk-Lab',
      shortDesc:
        'Eine virtuelle Testumgebung mit EVE-NG und GNS3, in der Netzwerkszenarien, technische Annahmen und Automatisierungsabläufe kontrolliert untersucht und wiederholt werden.',
      canvasLabel: 'SYS-03 // VIRTUELLES LAB (EVE-NG / GNS3)',
      tools: ['EVE-NG', 'GNS3', 'Virtuelle Topologien', 'Ansible-Verifikation'],
      role: 'Aufbau & Szenarien-Design',
      focus: 'Risikofreies Testen & wiederholbare Dokumentation',
      steps: [
        {
          id: 1,
          label: '01 · Realitätsnahe Topologie in Isolation',
          text: 'Relevante Netzwerkszenarien werden mit EVE-NG und GNS3 abseits der Produktion sauber abgebildet.'
        },
        {
          id: 2,
          label: '02 · Annahmen & Playbooks gezielt prüfen',
          text: 'Konfigurationsänderungen, Routing-Verhalten und Automatisierungsläufe lassen sich gefahrlos durchspielen und zurücksetzen.'
        },
        {
          id: 3,
          label: '03 · Ergebnisse dokumentieren & wiederholen',
          text: 'Beobachtete Abläufe werden nachvollziehbar festgehalten und stehen als reproduzierbare Referenz für spätere Änderungen bereit.'
        }
      ],
      ausgangslage:
        'Gerade bei Änderungen an Netzwerktopologien oder neuen Automatisierungs-Playbooks ist ungetestetes Ausprobieren im Produktivbetrieb keine Option. Es braucht einen geschützten Raum, in dem Hypothesen realitätsnah geprüft werden können.',
      vorgehen:
        'Mit EVE-NG und GNS3 wurde ein virtuelles Netzwerk-Lab aufgebaut, das typische Topologien und Konfigurationsszenarien nachbildet. Neue Playbooks und technische Fragen durchlaufen zunächst dieses Lab, bevor sie in den produktiven Kontext gelangen.',
      prinzipien: [
        'Strikte Trennung zwischen Experimentierumgebung und produktiver Infrastruktur.',
        'Wiederholbare Szenarien erlauben systematische Fehlersuche statt Einmal-Beobachtungen.',
        'Ergebnisse fließen direkt in Dokumentation und saubere Automatisierungsvorlagen ein.'
      ],
      nutzen:
        'Höhere Verlässlichkeit bei geplanten Änderungen, fundiertere technische Entscheidungen und ein klarer Ort für Lernen, Verifikation und teaminternes Teilen von Erkenntnissen.',
      svg: `
        <svg viewBox="0 0 540 310" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Interaktives Architekturschema eines virtuellen Netzwerk-Labs mit EVE-NG und GNS3">
          <defs>
            <pattern id="dots-c" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#1E293B"/>
            </pattern>
          </defs>
          <rect width="540" height="310" rx="8" fill="#0B0F14"/>
          <rect width="540" height="310" rx="8" fill="url(#dots-c)"/>

          <!-- Step 1: Virtual Topology -->
          <g data-step="1">
            <rect x="24" y="34" width="318" height="242" rx="12" fill="#121821" stroke="#3B82F6" stroke-width="1.5" stroke-dasharray="7 5"/>
            <text x="40" y="60" fill="#60A5FA" font-family="JetBrains Mono Variable, monospace" font-size="9.5">01 EVE-NG / GNS3 SANDBOX</text>

            <line x1="104" y1="126" x2="184" y2="126" stroke="#475569" stroke-width="1.8"/>
            <line x1="184" y1="126" x2="264" y2="126" stroke="#475569" stroke-width="1.8"/>
            <line x1="104" y1="126" x2="136" y2="212" stroke="#475569" stroke-width="1.6"/>
            <line x1="184" y1="126" x2="136" y2="212" stroke="#3B82F6" stroke-width="1.8"/>
            <line x1="184" y1="126" x2="234" y2="212" stroke="#3B82F6" stroke-width="1.8"/>
            <line x1="264" y1="126" x2="234" y2="212" stroke="#475569" stroke-width="1.6"/>

            <rect x="66" y="106" width="76" height="40" rx="7" fill="#151B23" stroke="#334155"/>
            <text x="104" y="130" text-anchor="middle" fill="#E2E8F0" font-family="JetBrains Mono Variable, monospace" font-size="9.5">EDGE-01</text>

            <rect x="146" y="106" width="76" height="40" rx="7" fill="#1D4ED8"/>
            <text x="184" y="130" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono Variable, monospace" font-size="9.5">CORE-RT</text>

            <rect x="226" y="106" width="76" height="40" rx="7" fill="#151B23" stroke="#334155"/>
            <text x="264" y="130" text-anchor="middle" fill="#E2E8F0" font-family="JetBrains Mono Variable, monospace" font-size="9.5">EDGE-02</text>

            <rect x="94" y="194" width="84" height="38" rx="7" fill="#0D1117" stroke="#283342"/>
            <text x="136" y="217" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono Variable, monospace" font-size="9">VLAN-TEST A</text>

            <rect x="192" y="194" width="84" height="38" rx="7" fill="#0D1117" stroke="#283342"/>
            <text x="234" y="217" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono Variable, monospace" font-size="9">VLAN-TEST B</text>
          </g>

          <!-- Step 2: Controlled Test Run -->
          <g data-step="2">
            <path d="M342 110 H374" stroke="#3B82F6" stroke-width="1.8"/>
            <rect x="374" y="54" width="142" height="92" rx="10" fill="#172033" stroke="#3B82F6" stroke-width="1.6"/>
            <text x="388" y="78" fill="#93C5FD" font-family="JetBrains Mono Variable, monospace" font-size="9.5">02 VERIFIKATION</text>
            <text x="388" y="102" fill="#FFFFFF" font-family="Space Grotesk Variable, sans-serif" font-size="12.5" font-weight="600">Playbook-Lauf</text>
            <text x="388" y="122" fill="#CBD5E1" font-family="Inter Variable, sans-serif" font-size="10">Annahmen &amp; Fehlerfälle</text>
            <text x="388" y="136" fill="#CBD5E1" font-family="Inter Variable, sans-serif" font-size="10">gefahrlos prüfen</text>
          </g>

          <!-- Step 3: Documentation & Repeatability -->
          <g data-step="3">
            <path d="M445 146 V174" stroke="#0EA5E9" stroke-width="1.8"/>
            <rect x="374" y="174" width="142" height="92" rx="10" fill="#0C2638" stroke="#0EA5E9" stroke-width="1.6"/>
            <text x="388" y="198" fill="#7DD3FC" font-family="JetBrains Mono Variable, monospace" font-size="9.5">03 ERGEBNIS</text>
            <text x="388" y="222" fill="#FFFFFF" font-family="Space Grotesk Variable, sans-serif" font-size="12.5" font-weight="600">Wiederholbar</text>
            <text x="388" y="242" fill="#BAE6FD" font-family="Inter Variable, sans-serif" font-size="10">Dokumentierte Abläufe</text>
            <text x="388" y="256" fill="#BAE6FD" font-family="Inter Variable, sans-serif" font-size="10">als Team-Referenz</text>
          </g>
        </svg>
      `
    }
  };

  // --- Homepage Interactive Showcase (`mockup-3.html`) ---
  const archSvgHost = document.getElementById('arch-svg-host');
  if (archSvgHost) {
    const projectTabs = Array.from(document.querySelectorAll('.project-tab'));
    const dirCards = Array.from(document.querySelectorAll('.dir-card'));
    const dirSelectBtns = Array.from(document.querySelectorAll('.dir-select-btn'));
    const canvasLabel = document.getElementById('arch-canvas-label');
    const archKicker = document.getElementById('arch-kicker');
    const archTitle = document.getElementById('arch-title');
    const archDesc = document.getElementById('arch-desc');
    const stepList = document.getElementById('arch-steps');
    const archTools = document.getElementById('arch-tools');
    const deepDiveLink = document.getElementById('arch-deepdive-link');

    let currentProject = 'ansible';
    let currentStep = 1;

    const highlightSvgStep = (stepNum) => {
      currentStep = stepNum;
      const groups = archSvgHost.querySelectorAll('[data-step]');
      groups.forEach((g) => {
        const match = Number(g.getAttribute('data-step')) === stepNum;
        g.classList.toggle('is-highlighted', match);
        g.classList.toggle('is-dimmed', !match);
      });
      if (stepList) {
        stepList.querySelectorAll('.step-btn').forEach((btn) => {
          const active = Number(btn.dataset.stepBtn) === stepNum;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', String(active));
        });
      }
    };

    const renderShowcase = (key) => {
      const item = CASES[key];
      if (!item) return;
      currentProject = key;

      projectTabs.forEach((tab) => {
        const active = tab.dataset.project === key;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });

      dirCards.forEach((card) => {
        card.classList.toggle('is-active', card.dataset.dirCard === key);
      });

      canvasLabel.textContent = item.canvasLabel;
      archSvgHost.innerHTML = item.svg;
      archKicker.textContent = `${item.index} · ${item.category}`;
      archTitle.textContent = item.title;
      archDesc.textContent = item.shortDesc;

      stepList.innerHTML = item.steps
        .map(
          (s) => `
          <button class="step-btn" type="button" data-step-btn="${s.id}" aria-pressed="${s.id === 1}">
            <div class="step-btn-head">${s.label}</div>
            <div class="step-btn-text">${s.text}</div>
          </button>
        `
        )
        .join('');

      stepList.querySelectorAll('.step-btn').forEach((btn) => {
        btn.addEventListener('click', () => highlightSvgStep(Number(btn.dataset.stepBtn)));
      });

      archTools.innerHTML = item.tools.map((t) => `<span class="token-dark">${t}</span>`).join('');
      deepDiveLink.href = `./mockup-3-case-study.html?projekt=${item.id}`;
      highlightSvgStep(1);
    };

    projectTabs.forEach((tab) => {
      tab.addEventListener('click', () => renderShowcase(tab.dataset.project));
    });

    dirSelectBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        renderShowcase(btn.dataset.selectProject);
        document.getElementById('projekte')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      });
    });

    renderShowcase('ansible');
  }

  // --- Career Filter (`mockup-3.html`) ---
  const filterBtns = Array.from(document.querySelectorAll('.filter-pill'));
  const timelineItems = Array.from(document.querySelectorAll('.timeline-item'));
  if (filterBtns.length && timelineItems.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        timelineItems.forEach((item) => {
          const show = filter === 'all' || item.dataset.group === filter;
          item.classList.toggle('is-hidden', !show);
        });
      });
    });
  }

  // --- Dedicated Case-Study Subpage (`mockup-3-case-study.html`) ---
  const casePageRoot = document.getElementById('case-page-root');
  if (casePageRoot) {
    const switchBtns = Array.from(document.querySelectorAll('.case-switch-btn'));

    const renderCasePage = (key) => {
      const item = CASES[key] || CASES.ansible;
      document.title = `${item.title} — Fallstudie · Tedd Schreiner`;

      switchBtns.forEach((b) => {
        const active = b.dataset.caseSwitch === item.id;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      document.getElementById('cp-kicker').textContent = `${item.index} · ${item.category}`;
      document.getElementById('cp-title').textContent = item.title;
      document.getElementById('cp-lead').textContent = item.shortDesc;

      document.getElementById('cp-ausgang').textContent = item.ausgangslage;
      document.getElementById('cp-vorgehen').textContent = item.vorgehen;
      document.getElementById('cp-diagram').innerHTML = item.svg;
      document.getElementById('cp-prinzipien').innerHTML = item.prinzipien.map((p) => `<li>${p}</li>`).join('');
      document.getElementById('cp-nutzen').textContent = item.nutzen;

      document.getElementById('cp-meta-role').textContent = item.role;
      document.getElementById('cp-meta-focus').textContent = item.focus;
      document.getElementById('cp-meta-cat').textContent = item.category;
      document.getElementById('cp-meta-tools').innerHTML = item.tools
        .map((t) => `<span class="token">${t}</span>`)
        .join('');
    };

    const params = new URLSearchParams(window.location.search);
    const initial = params.get('projekt') || 'ansible';
    renderCasePage(initial);

    switchBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextKey = btn.dataset.caseSwitch;
        renderCasePage(nextKey);
        if (window.history && window.history.replaceState) {
          const url = new URL(window.location.href);
          url.searchParams.set('projekt', nextKey);
          window.history.replaceState({}, '', url);
        }
      });
    });
  }

  // Copy email micro-interaction
  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('info@teddschreiner.de');
        copyBtn.textContent = 'Adresse kopiert ✓';
        copyBtn.classList.add('is-copied');
        setTimeout(() => {
          copyBtn.textContent = 'E-Mail kopieren';
          copyBtn.classList.remove('is-copied');
        }, 2200);
      } catch {
        window.location.href = 'mailto:info@teddschreiner.de';
      }
    });
  }
})();
