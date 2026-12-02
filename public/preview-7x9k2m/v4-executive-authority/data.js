/*
 * Prototype 4 — Executive Authority & Architectural Precision
 * Content layer for the one-page "Executive Engineering Briefing".
 *
 * Facts (employers, dates, locations, technologies, education, languages,
 * volunteering, contact data) and the legal wording are taken unchanged from
 * the repository sources. The case-study prose is the same content, rewritten
 * in the first person. Interface wording lives in `ui`.
 */
(function () {
  'use strict';

  var IMG = '/images/';

  var site = {
    name: 'Tedd Schreiner',
    domain: 'teddschreiner.de',
    url: 'https://teddschreiner.de',
    email: 'info@teddschreiner.de',
    address: { street: 'Nordring 56', postalCode: '59929', city: 'Brilon', country: 'Deutschland' },
    social: {
      github: 'https://github.com/tschreiner',
      linkedin: 'https://www.linkedin.com/in/teddschreiner/',
      xing: 'https://www.xing.com/profile/Tedd_Schreiner'
    }
  };

  var images = {
    hero: { src: IMG + 'tedd-schreiner-hero.jpg', w: 1600, h: 1600 },
    profile: { src: IMG + 'profile.jpg', w: 1200, h: 1223 },
    drk: { src: IMG + 'drk-engagement.jpg', w: 1122, h: 1402 }
  };

  /* Employer marks. `plate` names the backing the artwork was drawn for. */
  var logos = {
    'eos-devops': { src: IMG + 'logos/eos-technology-solutions.svg', alt: 'EOS Logo', w: 120, h: 45, plate: 'light' },
    'wunschgutschein-it': { src: IMG + 'logos/wunschgutschein.png', alt: 'Wunschgutschein Logo', w: 48, h: 48, plate: 'light', square: true },
    'hammelsprung-automation': { src: IMG + 'logos/hammelsprung.png', alt: 'HAMMELSPRUNG Logo', w: 120, h: 12, plate: 'dark' },
    'maxconvert-founder': { src: IMG + 'logos/maxconvert.svg', alt: 'maxconvert Logo', w: 120, h: 30, plate: 'light' },
    'myboom-developer': { src: IMG + 'logos/myboom.png', alt: 'MYBOOM Logo', w: 120, h: 20, plate: 'light' }
  };

  /*
   * Technology labels differ slightly between content files and languages.
   * The key makes the same technology recognisable everywhere without
   * rewriting the content (mirrors techKey in src/lib/content.ts).
   */
  var techAliases = {
    'rest apis': 'rest',
    'almalinux': 'linux',
    'netzwerkplattformen': 'network platforms',
    'datenmodellierung': 'data modeling',
    'dokumentation': 'documentation',
    'virtualisierung': 'virtualization',
    'netzwerkdesign': 'network design'
  };

  /* The five bands, in page order, and their hash slugs per language. */
  var sections = ['profile', 'decisions', 'capability', 'career', 'contact'];
  var slugs = {
    de: { profile: 'profil', decisions: 'entscheidungen', capability: 'kompetenz', career: 'werdegang', contact: 'kontakt' },
    en: { profile: 'profile', decisions: 'decisions', capability: 'capability', career: 'career', contact: 'contact' }
  };

  /*
   * Evidence per field of work, in the order of `clusters`.
   * `stations` points at highlight sentences of a station (by index), `cases`
   * at case studies. Nothing is claimed beyond what those sentences say; the
   * fifth field has no entry because no station or case study documents it.
   */
  var proof = [
    {
      stations: { 'eos-devops': [2], 'wunschgutschein-it': [0], 'hammelsprung-automation': [2], 'maxconvert-founder': [0] },
      cases: []
    },
    {
      stations: { 'wunschgutschein-it': [2], 'hammelsprung-automation': [1], 'maxconvert-founder': [1] },
      cases: ['network-automation-ansible']
    },
    {
      stations: { 'eos-devops': [2], 'wunschgutschein-it': [2], 'hammelsprung-automation': [0] },
      cases: ['network-source-of-truth-idoit', 'network-automation-ansible']
    },
    {
      stations: { 'eos-devops': [0, 1, 3], 'wunschgutschein-it': [3] },
      cases: ['network-source-of-truth-idoit', 'network-automation-ansible', 'virtual-network-lab']
    },
    { stations: {}, cases: [] }
  ];

  /* ------------------------------------------------------------------ DE */
  var de = {
    meta: {
      title: 'Tedd Schreiner | DevOps Engineer für AWS Cloud, Automation & AI-assisted Software Engineering',
      description: 'Tedd Schreiner ist DevOps Engineer mit Fokus auf AWS Cloud, CI/CD, Kubernetes, Infrastrukturautomatisierung, Netzwerkautomatisierung, ITSM-Prozesse und AI-assisted Software Engineering.',
      jobTitle: 'DevOps Engineer für AWS Cloud, Automation und AI-assisted Software Engineering'
    },
    nav: { profile: 'Überblick', decisions: 'Entscheidungen', capability: 'Kompetenz', career: 'Werdegang', contact: 'Kontakt' },
    rail: { profile: 'Profil', decisions: 'Entscheidungen', capability: 'Kompetenz & Nachweis', career: 'Werdegang & Hintergrund', contact: 'Kontakt' },
    hero: {
      eyebrow: 'Tedd Schreiner · DevOps Engineer',
      title: ['Cloud, Delivery und Betrieb.', 'Als ein System gebaut.'],
      intro: 'Ich entwerfe und betreibe AWS-Infrastruktur, CI/CD-Workflows und Automatisierung – damit Deployments, ITSM-Prozesse und Netzwerke verlässlich laufen.',
      summary: 'Meine Praxis: AWS, Kubernetes, Linux, GitHub/GitLab CI, Ansible, Source of Truth und AI-gestütztes Engineering.',
      briefing: 'Briefing öffnen',
      decisions: 'Entscheidungen ansehen',
      contact: 'Kontakt',
      portraitAlt: 'Portrait von Tedd Schreiner auf einer Treppe',
      factsLabel: 'Profil auf einen Blick',
      facts: [
        { label: 'Rolle', value: 'DevOps Engineer · Cloud · Platform' },
        { label: 'Kern-Stack', value: 'AWS · Kubernetes · CI/CD' },
        { label: 'Fokus', value: 'Automation · NSoT · AI Engineering' }
      ]
    },
    decisions: {
      title: 'Drei Fälle aus dem Betrieb – und wie ich entschieden habe.',
      lede: 'Anonymisierte Case Studies aus Netzwerkbetrieb und Automatisierung. Jede in drei Schritten: Situation, Entscheidung, Ergebnis.'
    },
    caseLabels: {
      category: 'Kategorie',
      status: 'Status',
      technologies: 'Technologien',
      impact: 'Wirkung:',
      context: 'Kontext',
      role: 'Mein Beitrag',
      problem: 'Ausgangslage',
      constraints: 'Rahmenbedingungen',
      approach: 'Vorgehen',
      solution: 'Lösung',
      result: 'Ergebnis',
      lessons: 'Was ich mitnehme',
      body: 'Einordnung',
      confidential: 'Vertraulichkeit',
      related: 'Stationen mit denselben Technologien',
      relatedNone: 'Keine Station nennt dieselben Technologien ausdrücklich.',
      prev: 'Vorherige Case Study',
      next: 'Nächste Case Study',
      cta: 'Darüber sprechen',
      back: 'Zurück zum Vergleich'
    },
    projects: [
      {
        slug: 'network-source-of-truth-idoit',
        title: 'Network Source of Truth mit i-doit',
        description: 'Strukturierte Netzwerkdaten als belastbare Grundlage für Inventar, Betrieb, Synchronisation und Automatisierung.',
        problem: 'Netzwerkdaten lagen in verschiedenen Systemen, Exporten und Pflegekontexten. Für Betrieb, Dokumentation und Automatisierung fehlte eine zentrale, nachvollziehbare Sicht auf Geräte, Beziehungen, Verantwortlichkeiten und Metadaten.',
        context: 'Ich habe im Spannungsfeld aus klassischer Netzwerkinventarisierung, Betriebsdokumentation und dem Anspruch gearbeitet, die Daten später automatisiert zu nutzen. Es zählte nicht nur, dass Objekte erfasst sind, sondern ob sie sich so pflegen lassen, dass sie technische Entscheidungen und wiederholbare Abläufe unterstützen.',
        role: 'Mein Schwerpunkt war die fachliche Struktur der Netzwerkdaten: Ich habe sinnvolle Objekt- und Beziehungsmodelle abgeleitet, Datenqualität bewertet, Pflegeverantwortung mitgedacht, REST-Schnittstellen eingeordnet und die Brücke zwischen dokumentierter Realität und späterer Automatisierungslogik vorbereitet.',
        constraints: [
          'Vertrauliche Betriebsinformationen bleiben abstrahiert: Ich nenne keine nicht öffentlichen Namen, produktiven Netzstrukturen oder konkreten Systeme.',
          'Das Datenmodell musste im Betrieb pflegbar bleiben – und nicht nur für eine einmalige Migration funktionieren.',
          'Automatisierung durfte nur auf Informationen aufsetzen, deren Bedeutung und Pflegeweg klar genug sind.',
          'Uneinheitliche Datenqualität musste ich sichtbar machen, ohne daraus vorschnell technische Automatismen abzuleiten.'
        ],
        approach: [
          'Ich habe bestehende Datenquellen und Pflegekontexte fachlich sortiert: Was beschreibt ein Gerät, was eine Beziehung, was ist Betriebsnotiz und was ein automatisierungsrelevantes Attribut?',
          'Objekte, Felder und Beziehungen habe ich so modelliert, dass sie für Menschen lesbar und für Schnittstellen nutzbar bleiben.',
          'Pflege- und Validierungsregeln habe ich mitgedacht, damit die Source of Truth nicht zur bloßen Ablage für historische Daten wird.',
          'Automatisierung habe ich bewusst als nachgelagerten Schritt behandelt: erst die Daten verstehen, dann Abläufe darauf aufbauen.'
        ],
        solution: 'Ich habe i-doit als Network Source of Truth mit klaren Datenmodellen, Pflegeprozessen und Schnittstellenlogik zusammengedacht. Mein Schwerpunkt: Modellierung, Pflegbarkeit, Datenverantwortung und die Vorbereitung abstrahierter Automatisierungsabläufe.',
        technologies: ['i-doit', 'NSoT', 'REST APIs', 'Ansible', 'Datenmodellierung', 'Dokumentation'],
        result: 'Entstanden ist eine belastbarere Datenbasis für Dokumentation, Betrieb und spätere Automatisierungsschritte. Die Netzwerkdaten sind nachvollziehbarer, die fachliche Verantwortung ist klarer und technische Annahmen lassen sich besser prüfen – ohne vertrauliche Betriebsdetails offenzulegen.',
        impact: 'Ich habe Netzwerkdaten klarer modelliert und als belastbarere Grundlage für Betrieb, Dokumentation und Automatisierung nutzbar gemacht.',
        category: 'Network Automation',
        status: 'Case Study',
        confidentialNote: 'Sensible Details, nicht öffentliche Namen, konkrete Netzstrukturen und geschützte Betriebsinformationen habe ich bewusst weggelassen.',
        lessons: [
          'Eine Source of Truth ist zuerst ein belastbares Datenmodell und erst danach ein Tool.',
          'Automatisierung verstärkt vorhandene Datenqualität; sie ersetzt keine Ownership für Felder, Beziehungen und Pflegewege.',
          'Pflegeprozesse müssen in den Betrieb passen, sonst veraltet selbst ein fachlich gutes Modell.'
        ],
        body: [
          'Die Arbeit war kein einfacher Import vorhandener Listen. Entscheidend war, welche Informationen sich zuverlässig pflegen lassen, wo die fachliche Verantwortung liegt und wie daraus später nutzbare Automatisierung entsteht.',
          'Der wichtigste Teil lag deshalb in der Struktur: Ich musste Objekte, Beziehungen, Felder, Verantwortlichkeiten und Schnittstellen so schneiden, dass sie operativ helfen – und nicht nur im Datenmodell sauber wirken.'
        ]
      },
      {
        slug: 'network-automation-ansible',
        title: 'Netzwerkautomatisierung mit Ansible',
        description: 'Wiederholbare Netzwerkänderungen und Abfragen mit Ansible, REST-Schnittstellen und strukturierten Inventardaten.',
        problem: 'Manuelle Netzwerkänderungen und wiederkehrende Abfragen sind fehleranfällig, schwer vergleichbar und oft nur begrenzt nachvollziehbar. Gleichzeitig verhalten sich Netzwerkgeräte anders als Server und brauchen vorsichtigere Guardrails.',
        context: 'Das Projekt lag im operativen Netzwerkbetrieb: Wiederkehrende Tätigkeiten sollten reproduzierbarer werden, ohne produktive Änderungen unnötig zu beschleunigen oder Risiken zu verschleiern. Entscheidend war die Verbindung aus Inventardaten, Tooling, Herstellerbesonderheiten und einem realistischen Blick auf Change-Abläufe.',
        role: 'Ich habe die Automatisierungslogik strukturiert: Aufgaben in kleine, prüfbare Schritte zerlegt, Inventardaten als Eingabe nutzbar gemacht, REST- und Ansible-Abläufe lesbar gehalten, Guardrails definiert und die Ergebnisse so dokumentiert, dass sie im Betrieb nachvollziehbar bleiben.',
        constraints: [
          'Produktive Netzwerkänderungen erfordern vorsichtige Ausführung, klare Eingaben und eine nachvollziehbare Trennung von Abfrage, Prüfung und Änderung.',
          'Hersteller- und Plattformunterschiede musste ich im Design berücksichtigen, ohne die Abläufe unnötig zu verkomplizieren.',
          'Inventardaten mussten vor der Nutzung plausibel sein; fehlerhafte Eingaben durften nicht stillschweigend in Änderungen münden.',
          'Die Automatisierung sollte inkrementell wachsen und keine Big-Bang-Umstellung bestehender Betriebsabläufe erzwingen.'
        ],
        approach: [
          'Ich habe wiederkehrende Aufgaben nach Risiko und Wiederholbarkeit sortiert, um zuerst die geeigneten Abläufe zu automatisieren.',
          'Playbooks und Schnittstellenaufrufe habe ich bewusst klein gehalten, damit Eingaben, erwartete Zustände und Ergebnisse prüfbar bleiben.',
          'Validierung und Lesbarkeit habe ich als Teil der Umsetzung behandelt, nicht als nachträgliche Dokumentation.',
          'Die Automatisierung habe ich mit der Betriebsrealität abgeglichen: Was lässt sich sicher standardisieren, was braucht weiterhin bewusste Prüfung?'
        ],
        solution: 'Ich habe die Automatisierungsabläufe mit Ansible, REST-Schnittstellen und validierten Inventardaten aufgebaut. Mein Fokus: kleine Schritte, Lesbarkeit, Vorabprüfung, nachvollziehbare Changes und klare Grenzen zwischen Informationserhebung und Änderung.',
        technologies: ['Ansible', 'REST', 'YAML', 'Git', 'Aruba', 'HPE/H3C'],
        result: 'Die Abläufe sind stärker standardisiert, manuelle Wiederholung ist reduziert. Zugleich ist eine bessere Grundlage für dokumentierte, prüfbare Netzwerkänderungen entstanden – ohne produktive Details oder konkrete Konfigurationen öffentlich zu machen.',
        impact: 'Ich habe wiederkehrende Netzwerkabfragen und Änderungen in kleinere, prüfbare Automatisierungsschritte überführt.',
        category: 'Automation',
        status: 'Case Study',
        confidentialNote: 'Konkrete Gerätedetails, nicht öffentliche Abläufe und produktive Änderungsinhalte habe ich abstrahiert.',
        lessons: [
          'Netzwerkautomation braucht Validierung an den Eingaben und an den erwarteten Zuständen, nicht nur ein ausführbares Playbook.',
          'Vendor-Eigenheiten gehören früh ins Design, damit sie nicht als schwer wartbare Sonderfälle wachsen.',
          'Kleine, klar benannte Playbooks sind im Betrieb oft wertvoller als ein großer Alleskönner.'
        ],
        body: [
          'Netzwerkautomatisierung hilft besonders dann, wenn sie nicht versucht, alles auf einmal zu lösen. Gute Abläufe machen wiederkehrende Aufgaben reproduzierbar und geben dem Betrieb mehr Sicherheit.',
          'Der Unterschied zur Serverautomatisierung liegt weniger im Werkzeug als im Risiko: Eine Änderung kann viele abhängige Systeme treffen. Deshalb waren Guardrails, transparente Ausführung und prüfbare Eingaben für mich die zentralen Designkriterien.'
        ]
      },
      {
        slug: 'virtual-network-lab',
        title: 'Virtuelles Netzwerk-Lab',
        description: 'Virtuelle Netzwerkumgebung zur Abbildung relevanter Szenarien, Tests und reproduzierbarer Automatisierungsabläufe.',
        problem: 'Viele Netzwerkentscheidungen lassen sich schwer risikobewusst vorbereiten, wenn Verhalten, Abhängigkeiten und Automatisierungsannahmen erst in produktionsnahen Umgebungen sichtbar werden.',
        context: 'Das Lab schließt die Lücke zwischen Dokumentation, Betriebserfahrung und Automatisierung. Es bietet einen kontrollierten Raum, um technische Annahmen zu prüfen, Abläufe zu erklären und Änderungen vorzubereiten – ohne produktive Umgebungen oder vertrauliche Details offenzulegen.',
        role: 'Ich habe das Lab aufgebaut und fachlich eingeordnet: geeignete Szenarien ausgewählt, virtuelle Komponenten strukturiert, Dokumentation mit Tests verbunden, Automatisierungsabläufe vorbereitet und die Grenze zwischen realer Umgebung und abstrahierter Lern- oder Testumgebung klar gehalten.',
        constraints: [
          'Das Lab durfte keine nicht öffentlichen Netzpläne, Gerätenamen, produktiven Gerätezustände oder vertraulichen Betriebsdetails enthalten.',
          'Virtuelle Szenarien mussten relevante Fragen beantworten, ohne eine produktive Umgebung vollständig nachzubauen.',
          'Testbarkeit und Dokumentierbarkeit waren wichtiger als maximale technische Komplexität.',
          'Die Umgebung sollte für wiederholbare Experimente nutzbar bleiben und nicht von implizitem Einzelwissen abhängen.'
        ],
        approach: [
          'Ich habe Szenarien nach ihrem fachlichen Nutzen ausgewählt: Welche Betriebsfrage, Designannahme oder Automatisierungsidee soll damit überprüfbar werden?',
          'Virtuelle Netzwerkbausteine habe ich so kombiniert, dass Verhalten und Abhängigkeiten nachvollziehbar bleiben.',
          'Dokumentation, Testschritte und Automatisierungsideen habe ich gemeinsam betrachtet, damit das Lab mehr ist als eine technische Spielwiese.',
          'Produktionsnähe habe ich bewusst abstrahiert: genug Realismus für brauchbare Erkenntnisse, aber keine Offenlegung sensibler Details.'
        ],
        solution: 'Mit EVE-NG und GNS3 habe ich ein virtuelles Lab aufgebaut, das relevante Szenarien abstrahiert nachbildet und Experimente mit Design, Dokumentation, Konfiguration und Automatisierung ermöglicht.',
        technologies: ['EVE-NG', 'GNS3', 'Virtualisierung', 'Ansible', 'Netzwerkdesign', 'Dokumentation'],
        result: 'Änderungen, Dokumentationsannahmen und Automatisierungsideen ließen sich besser vorbereiten. Das Lab hat technische Diskussionen konkreter, Annahmen testbarer und Betriebswissen expliziter gemacht – ohne produktive Details öffentlich zu machen.',
        impact: 'Ich konnte technische Annahmen kontrollierter testen und dokumentierte Abläufe besser vorbereiten.',
        category: 'Infrastructure Lab',
        status: 'Case Study',
        confidentialNote: 'Ich beschreibe das Lab ohne nicht öffentliche Netzpläne, Gerätenamen oder produktive Gerätezustände.',
        lessons: [
          'Ein Lab muss die richtigen Betriebs- und Designfragen beantworten, nicht jede physische Komponente perfekt kopieren.',
          'Dokumentation wird stärker, wenn sie mit testbaren Annahmen und reproduzierbaren Schritten verbunden ist.',
          'Virtuelle Szenarien helfen, implizites Betriebswissen sichtbar und diskutierbar zu machen.'
        ],
        body: [
          'Das Lab ist ein Ort für kontrollierte Experimente: Was passiert, wenn sich ein Ablauf ändert? Wie lässt sich eine Netzstruktur verständlich dokumentieren? Welche Annahmen stimmen erst, wenn man sie testet?',
          'Der Nutzen liegt vor allem in der Wiederholbarkeit. Ein gutes Lab macht technische Diskussionen konkreter und senkt die Schwelle, neue Abläufe zu prüfen.'
        ]
      }
    ],
    capability: {
      title: 'Fünf Arbeitsfelder. Jedes mit Beleg.',
      lede: 'Wählen Sie ein Feld oder eine Technologie – die Stationen und Case Studies, in denen ich damit gearbeitet habe, treten hervor.',
      fieldLabel: 'Arbeitsfeld',
      techLabel: 'Technologie',
      hint: 'Technologien sind nur dort verknüpft, wo eine Station oder Case Study sie ausdrücklich nennt.',
      pillars: 'Arbeitsfelder',
      evidence: 'Nachweis',
      stations: 'Stationen',
      cases: 'Case Studies',
      statusAll: '{st} Stationen · {ct} Case Studies · kein Filter aktiv',
      noneNote: 'Meine Arbeitsweise im Engineering-Alltag – Stationen und Case Studies weisen sie nicht gesondert aus.'
    },
    clusters: [
      {
        title: 'AWS Cloud & Infrastructure',
        description: 'AWS-Infrastruktur, Linux und Container – Plattformgrundlagen, die den laufenden Betrieb tragen.',
        items: ['AWS', 'Linux', 'Docker', 'Kubernetes', 'Cloud Infrastructure', 'Infrastructure Operations']
      },
      {
        title: 'CI/CD & Deployment Automation',
        description: 'Nachvollziehbare Build-, Test- und Release-Pipelines mit klaren Übergängen in den Betrieb.',
        items: ['GitHub Actions', 'GitLab CI', 'Jenkins', 'Git', 'Deployment Automation', 'Release Workflows']
      },
      {
        title: 'Automation & ITSM Workflows',
        description: 'Skript- und API-gestützte Automation zwischen Betrieb, Service Management und Engineering.',
        items: ['Ansible', 'Python', 'PowerShell', 'Jira Service Management', 'REST APIs', 'Workflow Automation']
      },
      {
        title: 'Network Automation & NSoT',
        description: 'Saubere Netzwerkdatenmodelle, REST-Schnittstellen und prüfbare Automation im Netzwerkbetrieb.',
        items: ['Ansible', 'i-doit', 'NetBox', 'NSoT', 'REST APIs', 'Network Automation']
      },
      {
        title: 'AI-assisted Engineering',
        description: 'AI-gestützte Entwicklung, technische Analyse und automatisierte Workflows im Engineering.',
        items: ['AI-assisted Development', 'AI Workflows', 'Code Review', 'Automation', 'Developer Tooling']
      }
    ],
    career: {
      title: 'Vom Softwareentwickler zum DevOps Engineer.',
      lede: 'Fünf Stationen seit 2015 – von der Softwareentwicklung über die Systemadministration zu DevOps. Jede baut auf sauberer Systemstruktur auf.',
      print: 'CV drucken oder als PDF sichern',
      printHint: 'Erzeugt ein eigenes CV-Blatt im Format A4.',
      chartLabel: 'Zeitachse der Stationen',
      chartNote: 'Jede Zeile führt zur Station. Überlappende Balken sind parallele Tätigkeiten.',
      listLabel: 'Berufserfahrung',
      details: 'Schwerpunkte und Technologien',
      expandAll: 'Alle Details öffnen',
      collapseAll: 'Alle Details schließen',
      backgroundKicker: 'Hintergrund',
      backgroundTitle: 'Ein gutes System ist verständlich, wartbar und erklärbar.',
      story: [
        'Mein Weg begann in der Softwareentwicklung und führte über Webprojekte, E-Commerce, Online-Marketing-Automation und Systemadministration immer stärker in Richtung Infrastruktur, DevOps und Automatisierung.',
        'Deshalb sehe ich technische Arbeit nicht nur als Betrieb, sondern auch als Gestaltung von Abläufen: Deployments, Änderungen und Entscheidungen sollen nachvollziehbar sein. Entscheidend ist für mich nicht das einzelne Tool, sondern ob daraus robuste und praktikable Lösungen für den Betrieb entstehen.'
      ],
      drkTitle: 'Ehrenamt beim DRK Dortmund',
      drk: [
        'Neben meiner technischen Arbeit engagiere ich mich seit Juni 2025 beim Deutschen Roten Kreuz in Dortmund. Seit Dezember 2025 bin ich Sanitätshelfer und unterstütze Sanitätsdienste bei Fußballspielen, Festivals und Konzerten.',
        'Dabei geht es um Teamarbeit, ruhige Entscheidungen und praktische Hilfe vor Ort, wenn viele Dinge gleichzeitig passieren.'
      ],
      drkFacts: [
        { label: 'Organisation', value: 'DRK Dortmund' },
        { label: 'Aktiv seit', value: 'Juni 2025' },
        { label: 'Qualifikation', value: 'Sanitätshelfer seit Dezember 2025' }
      ],
      drkAlt: 'Tedd Schreiner in DRK-Einsatzkleidung vor einem Einsatzfahrzeug',
      education: 'Qualifikation',
      languages: 'Sprachen',
      cv: 'Lebenslauf',
      volunteering: 'Ehrenamt',
      volunteeringText: 'Seit Juni 2025 freiwillig beim DRK Dortmund aktiv; seit Dezember 2025 als Sanitätshelfer bei Sanitätsdiensten rund um Fußballspiele, Festivals und Konzerte.',
      focusTitle: 'Technische Schwerpunkte'
    },
    education: [
      { title: 'IHK-zertifizierter Fachinformatiker für Anwendungsentwicklung', institution: 'MyBOOM Internet GmbH', date: '2012 - 2015' },
      { title: 'IHK-zertifizierter Ausbilder für Fachinformatiker Systemintegration', institution: 'IHK Arnsberg', date: '2022' }
    ],
    languages: [
      { name: 'Deutsch', level: 'Muttersprache' },
      { name: 'Englisch', level: 'Verhandlungssicher' }
    ],
    experience: [
      {
        key: 'eos-devops',
        role: 'DevOps Engineer',
        company: 'EOS Technology Solutions GmbH',
        location: 'Hamburg',
        start: '2022-09',
        end: null,
        current: true,
        summary: 'Aktuelle Rolle mit Schwerpunkt auf Netzwerkautomatisierung, Source-of-Truth-Daten, Linux-Automation und technischem Betrieb.',
        highlights: [
          'Netzwerkautomatisierung mit Ansible, REST und herstellerspezifischen Netzwerkplattformen.',
          'Aufbau und Pflege einer Network Source of Truth mit i-doit als Grundlage für Betrieb, Dokumentation und Automatisierung.',
          'Linux-Systemadministration und Automatisierung mit AlmaLinux, Foreman und Ansible.',
          'Virtual Network Lab für Topologieverständnis, Tests und reproduzierbare Szenarien.'
        ],
        technologies: ['Ansible', 'i-doit', 'REST APIs', 'Netzwerkplattformen', 'AlmaLinux', 'Foreman', 'EVE-NG', 'GNS3']
      },
      {
        key: 'wunschgutschein-it',
        role: 'IT-Systemadministrator',
        company: 'Wunschgutschein GmbH',
        location: 'Brilon',
        start: '2020-01',
        end: '2022-08',
        current: false,
        summary: 'Breite Infrastrukturrolle in einem wachsenden Umfeld mit Fokus auf Modernisierung, ITSM, Monitoring und Automatisierung.',
        highlights: [
          'Modernisierung von Netzwerk-, Server-, Datenbank- und Monitoring-Systemen.',
          'Einführung von Microsoft 365 und Endpoint-Management-Prozessen.',
          'Automatisierung von ITSM-Abläufen mit Jira Service Management, PowerShell und CI-Workflows.',
          'Aufbau von IPAM- und Automatisierungsgrundlagen mit NetBox, REST, Ansible und NAPALM.'
        ],
        technologies: ['Microsoft 365', 'PowerShell', 'Ansible', 'NetBox', 'Jira Service Management', 'PRTG', 'Graylog', 'Docker']
      },
      {
        key: 'hammelsprung-automation',
        role: 'Head of Online Marketing',
        company: 'HAMMELSPRUNG GmbH',
        location: 'Brilon',
        start: '2018-09',
        end: '2019-12',
        current: false,
        summary: 'Verbindung aus Kampagnenautomation, Webprojekten und Verantwortung für On-Premise- sowie Cloud-Infrastruktur.',
        highlights: [
          'Automatisierte Auswertung von Kampagnen-KPIs mit Python und APIs.',
          'Deployment-Prozesse für Landing Pages und Nischenseiten mit Ansible und Docker.',
          'Betrieb von Cloud- und On-Premise-Systemen für interne und externe Webprojekte.'
        ],
        technologies: ['Python', 'REST', 'Ansible', 'Docker', 'AWS', 'WordPress']
      },
      {
        key: 'maxconvert-founder',
        role: 'Gründer und Softwareentwickler',
        company: 'maxconvert UG (haftungsbeschränkt)',
        location: 'Brilon',
        start: '2017-08',
        end: '2019-07',
        current: false,
        summary: 'Selbstständige Arbeit an Webprojekten, Linux-Systemen und automatisierten Entwicklungs- und Betriebsumgebungen.',
        highlights: [
          'Administration von Linux-Systemen und AWS-basierten Umgebungen.',
          'Aufbau von Development-, Staging- und Produktionsabläufen mit Vagrant, Docker und Ansible.',
          'Umsetzung eigener Kunden- und Produktprojekte als Gründer.'
        ],
        technologies: ['PHP', 'Symfony', 'Docker', 'Ansible', 'AWS', 'Linux']
      },
      {
        key: 'myboom-developer',
        role: 'Software Developer',
        company: 'MyBOOM Internet GmbH',
        location: 'Bottrop',
        start: '2015-07',
        end: '2018-08',
        current: false,
        summary: 'Entwicklung von Webanwendungen, Shop-Erweiterungen und Integrationen im angestellten E-Commerce-Umfeld.',
        highlights: [
          'Entwicklung von Webanwendungen, Shop-Erweiterungen und Integrationen.',
          'Einsatz von PHP, Symfony und Magento in produktiven Shop-Projekten.',
          'Mitwirkung an Development- und Staging-Umgebungen mit Vagrant und Docker.'
        ],
        technologies: ['PHP', 'Symfony', 'Magento', 'Docker', 'Vagrant']
      }
    ],
    contact: {
      title: 'Schreiben Sie mir direkt.',
      lede: 'Eine kurze Nachricht genügt: worum es geht und was Sie von mir wissen möchten.',
      email: 'E-Mail',
      copyEmail: 'Adresse kopieren',
      linesLabel: 'Direkte Wege',
      composerTitle: 'Nachricht entwerfen',
      note: 'Diese Seite sendet nichts. Der Entwurf öffnet sich in Ihrem E-Mail-Programm – abgeschickt wird erst dort.',
      privacyLink: 'Datenschutzerklärung',
      name: 'Name',
      organization: 'Organisation',
      subject: 'Betreff',
      subjectHint: 'Vorschläge für den Betreff',
      subjects: ['Projektanfrage', 'Technischer Austausch', 'Frage zu einer Case Study'],
      subjectFallback: 'Nachricht über teddschreiner.de',
      message: 'Nachricht',
      previewTitle: 'Vorschau des Entwurfs',
      previewEmpty: 'Ihre Nachricht erscheint hier.',
      to: 'An',
      subjectLabel: 'Betreff',
      open: 'Im E-Mail-Programm öffnen',
      copyText: 'Text kopieren',
      reset: 'Zurücksetzen'
    },
    footer: {
      intro: 'DevOps Engineer für AWS Cloud, CI/CD, Automatisierung, Netzwerkbetrieb und AI-gestütztes Engineering.',
      nav: 'Seite',
      navLabel: 'Footer Navigation',
      legal: 'Kontakt & Rechtliches',
      legalLabel: 'Footer Kontakt und Rechtliches',
      imprint: 'Impressum',
      privacy: 'Datenschutz'
    },
    legal: {
      imprint: {
        eyebrow: 'Legal',
        title: 'Impressum',
        description: 'Angaben gemäß § 5 DDG und Kontaktinformationen.',
        blocks: [
          { h: 'Angaben gemäß § 5 DDG', p: ['{name}<br>{street}<br>{zipcity}<br>{country}'] },
          { h: 'Kontakt', p: ['E-Mail: {emailLink}'] },
          { h: 'Verantwortlich für den Inhalt', p: ['Verantwortlich für journalistisch-redaktionelle Inhalte im Sinne von § 18 Abs. 2 MStV:', '{name}<br>{street}<br>{zipcity}'] },
          { h: 'Verbraucherstreitbeilegung', p: ['Ich bin nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.'] },
          { h: 'Haftung für Inhalte', p: ['Die Inhalte dieser Website wurden mit Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte kann ich jedoch keine Gewähr übernehmen. Gesetzliche Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen bleiben unberührt.'] },
          { h: 'Haftung für Links', p: ['Diese Website enthält Links zu externen Websites Dritter, auf deren Inhalte ich keinen Einfluss habe. Für diese fremden Inhalte ist stets der jeweilige Anbieter oder Betreiber der verlinkten Seiten verantwortlich. Bei Bekanntwerden von Rechtsverletzungen entferne ich entsprechende Links.'] },
          { h: 'Urheberrecht', p: ['Die auf dieser Website erstellten Inhalte und Werke unterliegen dem deutschen Urheberrecht. Beiträge Dritter werden als solche gekennzeichnet. Jede Verwertung außerhalb der Grenzen des Urheberrechts bedarf der vorherigen Zustimmung des jeweiligen Rechteinhabers.'] }
        ]
      },
      privacy: {
        eyebrow: 'Legal',
        title: 'Datenschutzerklärung',
        description: 'Hinweise zur Verarbeitung personenbezogener Daten auf dieser statischen Website.',
        blocks: [
          { h: null, p: ['In dieser Datenschutzerklärung informiere ich darüber, welche personenbezogenen Daten beim Besuch dieser Website und bei einer Kontaktaufnahme verarbeitet werden.'] },
          { h: 'Verantwortlicher', p: ['{name}<br>{street}<br>{zipcity}<br>{country}<br>E-Mail: {emailLink}'] },
          { h: 'Grundsätze', p: ['Diese Website ist eine statische Astro-Seite. Ich binde keine externen Webfonts und keine eingebetteten Inhalte von Drittplattformen ein. Google Analytics wird nur geladen, wenn Sie zuvor über den Cookie-Hinweis in die Statistik-Verarbeitung eingewilligt haben.'] },
          { h: 'Hosting und Serverlogs', p: [
            'Beim Aufruf der Website werden technisch notwendige Daten verarbeitet, damit die Seite an Ihr Endgerät ausgeliefert werden kann. Dazu können insbesondere IP-Adresse, Datum und Uhrzeit des Abrufs, aufgerufene Datei, übertragene Datenmenge, Referrer-URL, Browser- und Betriebssysteminformationen sowie der anfragende Provider gehören.',
            'Die Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Mein berechtigtes Interesse liegt im sicheren, stabilen und effizienten Betrieb der Website. Soweit Hosting-Dienstleister oder Content-Delivery-Netzwerke eingesetzt werden, verarbeiten diese Daten im Rahmen der technischen Bereitstellung der Website.'
          ] },
          { h: 'Kontaktaufnahme', p: [
            'Wenn Sie mich per E-Mail kontaktieren, verarbeite ich die von Ihnen übermittelten Daten, insbesondere Ihre E-Mail-Adresse, den Inhalt der Nachricht und gegebenenfalls weitere von Ihnen angegebene Kontaktdaten. Die Verarbeitung erfolgt zur Bearbeitung der Anfrage auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Wenn die Anfrage auf den Abschluss oder die Durchführung eines Vertrags gerichtet ist, erfolgt die Verarbeitung zusätzlich auf Grundlage von Art. 6 Abs. 1 lit. b DSGVO.',
            'Wenn Sie das Kontaktformular nutzen, werden Name, E-Mail-Adresse, Organisation, Betreff, Nachricht, optional angehängte Dateien und technische Versanddaten verarbeitet, um die Anfrage an meine Kontaktadresse zu übermitteln. Für den technischen E-Mail-Versand wird Resend genutzt. Hochgeladene Dateien werden nicht dauerhaft auf dem Server gespeichert, sondern nur zur Weiterleitung der Anfrage verarbeitet. Bitte senden Sie keine sensiblen oder unnötigen Daten mit. Die Daten werden nicht für Newsletter, Tracking oder Werbung verwendet.'
          ] },
          { h: 'Cookies und lokale Speicherung', p: ['Diese Website speichert technisch notwendige lokale Einstellungen, insbesondere Ihre Cookie-Auswahl. Wenn Sie Statistik-Cookies ablehnen, wird Google Analytics nicht geladen und es werden keine Analytics-Cookies gesetzt. Wenn Sie Statistik-Cookies akzeptieren, kann Google Analytics Cookies wie <code>_ga</code> setzen, um wiederkehrende Besuche und Interaktionen statistisch auszuwerten.'] },
          { h: 'Google Analytics', p: [
            'Diese Website nutzt nach Ihrer Einwilligung Google Analytics 4, einen Webanalysedienst von Google. Anbieter ist Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland. Die Mess-ID lautet <code>G-W6T1TJ8W7N</code>.',
            'Google Analytics wird mit Consent Mode eingesetzt. Vor Ihrer Einwilligung ist die Analytics-Speicherung deaktiviert, das Google-Analytics-Skript wird nicht geladen und es werden keine Analytics-Events gesendet. Nach Ihrer Einwilligung werden insbesondere Seitenaufrufe und ausgewählte Interaktionen erfasst, zum Beispiel Klicks auf Projekt-, Blog-, Kontakt-, Social- und E-Mail-Links sowie erfolgreiche Kontaktformular-Anfragen.',
            'Die Verarbeitung erfolgt auf Grundlage Ihrer Einwilligung nach Art. 6 Abs. 1 lit. a DSGVO. Sie können Ihre Auswahl jederzeit über die Schaltfläche „Cookie-Einstellungen“ am unteren linken Seitenrand ändern oder widerrufen. Beim Widerruf werden lokal erreichbare Google-Analytics-Cookies gelöscht und keine weiteren Analytics-Events gesendet.'
          ] },
          { h: 'Empfänger personenbezogener Daten', p: ['Personenbezogene Daten werden nicht an Dritte verkauft oder zu Werbezwecken weitergegeben. Eine Weitergabe kann erfolgen, wenn sie zur technischen Bereitstellung der Website, zur Bearbeitung einer Anfrage, zur Erfüllung gesetzlicher Pflichten oder zur Wahrung berechtigter Interessen erforderlich ist.'] },
          { h: 'Speicherdauer', p: ['Personenbezogene Daten werden nur so lange gespeichert, wie es für die jeweiligen Zwecke erforderlich ist oder gesetzliche Aufbewahrungspflichten bestehen. E-Mail-Anfragen lösche ich, wenn die Anfrage abschließend bearbeitet ist und keine gesetzlichen oder berechtigten Gründe für eine weitere Speicherung bestehen.'] },
          { h: 'Ihre Rechte', p: [
            'Sie haben im Rahmen der gesetzlichen Voraussetzungen das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit sowie Widerspruch gegen bestimmte Verarbeitungen. Soweit eine Verarbeitung auf Einwilligung beruht, können Sie diese Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen.',
            'Sie haben außerdem das Recht, sich bei einer Datenschutzaufsichtsbehörde zu beschweren, wenn Sie der Ansicht sind, dass die Verarbeitung Ihrer personenbezogenen Daten gegen Datenschutzrecht verstößt.'
          ] },
          { h: 'Änderungen dieser Datenschutzerklärung', p: ['Ich passe diese Datenschutzerklärung an, wenn sich die Website, die eingesetzten Dienste oder die rechtlichen Anforderungen ändern.'] },
          { h: 'Stand', p: ['Juli 2026'] },
          { h: 'Hinweis', p: ['Diese Datenschutzerklärung ist auf die derzeitige Website mit zustimmungsbasiertem Google Analytics, ohne externe Einbettungen und ohne Marketing-Tracking zugeschnitten. Wenn später weitere Dienste wie Terminbuchung, Newsletter, Captcha, Karten, Videos oder Zahlungsfunktionen eingebunden werden, muss diese Erklärung entsprechend ergänzt werden.'] }
        ]
      }
    },
    ui: {
      skip: 'Zum Inhalt springen',
      navLabel: 'Hauptnavigation',
      menu: 'Menü',
      menuTitle: 'Navigation',
      close: 'Schließen',
      briefing: 'Briefing',
      briefingOpen: 'Executive Briefing öffnen',
      langLabel: 'Sprache',
      langDe: 'Deutsch',
      langEn: 'English',
      themeToDark: 'Zum dunklen Farbschema wechseln',
      themeToLight: 'Zum hellen Farbschema wechseln',
      external: 'öffnet extern',
      copied: 'Kopiert',
      copyFailed: 'Kopieren nicht möglich',
      emailCopied: 'E-Mail-Adresse in die Zwischenablage kopiert.',
      current: 'Aktuell',
      present: 'heute',
      prototypeNote: 'Prototyp 4 · statisch, ohne Tracking, ohne externe Webfonts.',
      hits: 'Treffer',

      exShared: 'Nennt:',
      fLabel: 'Filter',
      fDomain: 'Arbeitsfeld',
      fTech: 'Technologie',
      fCounts: '{s} von {st} Stationen · {c} von {ct} Case Studies',
      fClear: 'Filter löschen',
      fToEvidence: 'Zum Nachweis',
      fInCareer: 'Im Werdegang ansehen',
      fAnnounce: 'Filter {label}: {s} von {st} Stationen, {c} von {ct} Case Studies.',
      fCleared: 'Filter gelöscht. Alle Stationen und Case Studies sichtbar.',
      stationOne: '1 Station',
      stationMany: '{n} Stationen',
      caseOne: '1 Case Study',
      caseMany: '{n} Case Studies',

      cmpCaseLabel: 'Case Study auswählen',
      cmpPhaseLabel: 'Phase der Case Study',
      cmpSituation: 'Situation',
      cmpDecision: 'Entscheidung',
      cmpOutcome: 'Ergebnis',
      cmpKeys: 'Pfeiltasten ← → wechseln die Phase.',
      cmpOpen: 'Ganze Case Study lesen',
      cmpViewLabel: 'Ansicht',
      cmpViewSingle: 'Einzeln',
      cmpViewMatrix: 'Nebeneinander',
      figNo: 'Abb.',
      figNote: 'abstrahiert',
      figTitles: { situation: 'Ausgangslage', decision: 'Zielbild', outcome: 'Vorher → Nachher' },
      figKeys: { situation: 'R', outcome: 'E' },
      figLegend: {
        situation: ['vorhanden', 'fehlt / offen', 'Rahmenbedingung'],
        decision: ['Ablauf', 'Kern der Entscheidung', 'Vorgehen'],
        outcome: ['vorher', 'nachher', 'Was ich mitnehme']
      },
      figPair: 'Schema · Problem ↔ Lösung',
      readerCase: 'Case Study {n} von {total}',
      readerLegal: 'Rechtliches',

      brTitle: 'Executive Briefing',
      brSub: 'Das Wesentliche auf einer Seite – zum Lesen, Kopieren und Weitergeben.',
      brProfile: 'Profil',
      brDomains: 'Arbeitsfelder',
      brCareer: 'Werdegang',
      brCases: 'Entscheidungen (anonymisierte Case Studies)',
      brEducation: 'Qualifikation',
      brLanguages: 'Sprachen',
      brLinks: 'Direkte Wege',
      brCopy: 'Briefing kopieren',
      brFormat: 'Format der Kopie',
      brMarkdown: 'Markdown',
      brPlain: 'Nur Text',
      brPrint: 'Briefing drucken',
      brPreview: 'Text ansehen',
      brCopiedStatus: 'In die Zwischenablage kopiert ({format}, {chars} Zeichen).',
      brCopyFailedStatus: 'Der Browser hat das Kopieren blockiert. Der Text ist unten markiert und lässt sich von Hand kopieren.',
      brEmail: 'E-Mail',
      brWeb: 'Web',
      brGenerated: 'Stand',
      brSource: 'Quelle',

      ctRequired: 'Pflichtfeld',
      ctOptional: 'optional',
      ctErrName: 'Bitte nennen Sie Ihren Namen.',
      ctErrMessage: 'Bitte schreiben Sie ein paar Sätze zu Ihrem Anliegen.',
      ctErrSummary: '{n} Angaben fehlen noch.',
      ctErrSummaryOne: 'Eine Angabe fehlt noch.',
      ctChars: '{n} von {max} Zeichen',
      ctTextCopied: 'Nachrichtentext in die Zwischenablage kopiert.',
      ctOrgLine: 'Organisation',
      ctLongNote: 'Der Text ist für einen E-Mail-Link zu lang. Der Entwurf öffnet sich deshalb nur mit Betreff; bitte kopieren Sie den Text und fügen Sie ihn in die E-Mail ein.',
      ctCleared: 'Entwurf zurückgesetzt.',

      legalNote: 'Wortlaut aus dem Repository übernommen. Er beschreibt die veröffentlichte Website; dieser Prototyp lädt keine Statistik-Skripte und versendet keine Formulare.',
      printedFrom: 'Druckansicht · teddschreiner.de'
    }
  };

  /* ------------------------------------------------------------------ EN */
  var en = {
    meta: {
      title: 'Tedd Schreiner | DevOps Engineer for AWS Cloud, Automation & AI-assisted Software Engineering',
      description: 'Tedd Schreiner is a DevOps Engineer focused on AWS Cloud, CI/CD, Kubernetes, infrastructure automation, network automation, ITSM workflows and AI-assisted software engineering.',
      jobTitle: 'DevOps Engineer for AWS Cloud, Automation and AI-assisted Software Engineering'
    },
    nav: { profile: 'Overview', decisions: 'Decisions', capability: 'Capability', career: 'Career', contact: 'Contact' },
    rail: { profile: 'Profile', decisions: 'Decisions', capability: 'Capability & Evidence', career: 'Career & Background', contact: 'Contact' },
    hero: {
      eyebrow: 'Tedd Schreiner · DevOps Engineer',
      title: ['Cloud, delivery, operations.', 'Built as one system.'],
      intro: 'I design and operate AWS infrastructure, CI/CD workflows and automation — so deployments, ITSM processes and networks run reliably.',
      summary: 'My practice: AWS, Kubernetes, Linux, GitHub/GitLab CI, Ansible, Source of Truth and AI-assisted engineering.',
      briefing: 'Open briefing',
      decisions: 'See the decisions',
      contact: 'Contact',
      portraitAlt: 'Portrait of Tedd Schreiner on a staircase',
      factsLabel: 'Profile at a glance',
      facts: [
        { label: 'Role', value: 'DevOps Engineer · Cloud · Platform' },
        { label: 'Core stack', value: 'AWS · Kubernetes · CI/CD' },
        { label: 'Focus', value: 'Automation · NSoT · AI Engineering' }
      ]
    },
    decisions: {
      title: 'Three cases from operations — and how I decided.',
      lede: 'Anonymized case studies from network operations and automation. Each in three steps: situation, decision, outcome.'
    },
    caseLabels: {
      category: 'Category',
      status: 'Status',
      technologies: 'Technologies',
      impact: 'Impact:',
      context: 'Context',
      role: 'My contribution',
      problem: 'Starting point',
      constraints: 'Constraints',
      approach: 'Approach',
      solution: 'Solution',
      result: 'Result',
      lessons: 'What I take away',
      body: 'Perspective',
      confidential: 'Confidentiality',
      related: 'Stations with the same technologies',
      relatedNone: 'No station names the same technologies explicitly.',
      prev: 'Previous case study',
      next: 'Next case study',
      cta: 'Talk about it',
      back: 'Back to the comparison'
    },
    projects: [
      {
        slug: 'network-source-of-truth-idoit',
        title: 'Network Source of Truth with i-doit',
        description: 'Structured network data as a reliable foundation for inventory, operations, synchronization and automation.',
        problem: 'Network data was spread across different systems, exports and maintenance contexts. Operations, documentation and automation lacked a central, traceable view of devices, relationships, responsibilities and metadata.',
        context: 'I worked between classic network inventory, operational documentation and the goal of making the data usable for automation later. What mattered was not only whether objects were captured, but whether they could be maintained in a form that supports technical decisions and repeatable workflows.',
        role: 'My focus was the structure of the network data: I derived useful object and relationship models, assessed data quality, accounted for maintenance ownership, classified REST interfaces and prepared the bridge between documented reality and later automation logic.',
        constraints: [
          'Confidential operational information stays abstracted: I name no non-public names, production network structures or concrete internal systems.',
          'The data model had to stay maintainable in operations — not just work for a one-time migration.',
          'Automation was only allowed to build on information whose meaning and maintenance path were sufficiently clear.',
          'I had to make inconsistent data quality visible without turning it into premature automation assumptions.'
        ],
        approach: [
          'I sorted existing data sources and maintenance contexts conceptually: what describes a device, what describes a relationship, what is an operational note and what is an automation-relevant attribute?',
          'I modeled objects, fields and relationships to stay readable for people and usable for interfaces.',
          'I considered maintenance and validation rules from the start, so the Source of Truth would not become a static archive of historical data.',
          'I deliberately treated automation as a downstream step: first understand the data, then build workflows on top of it.'
        ],
        solution: 'I positioned i-doit as a Network Source of Truth with clear data models, maintenance processes and interface logic. My focus: modeling, maintainability, data ownership and preparing abstracted automation workflows.',
        technologies: ['i-doit', 'NSoT', 'REST APIs', 'Ansible', 'Data Modeling', 'Documentation'],
        result: 'The result is a more reliable data foundation for documentation, operations and later automation steps. Network data became easier to reason about, ownership clearer and technical assumptions easier to validate — without exposing confidential operational details.',
        impact: 'I modeled network data more clearly and made it a more reliable foundation for operations, documentation and automation.',
        category: 'Network Automation',
        status: 'Case Study',
        confidentialNote: 'I intentionally left out sensitive details, non-public names, concrete network structures and protected operational information.',
        lessons: [
          'A Source of Truth is first a reliable data model and only afterwards a tool.',
          'Automation amplifies existing data quality; it does not replace ownership for fields, relationships and maintenance paths.',
          'Maintenance workflows must fit operations, otherwise even a conceptually strong model becomes outdated.'
        ],
        body: [
          'This work was not about simply importing existing lists. The key question was which information can be maintained reliably, where ownership sits and how that later turns into useful automation.',
          'That made structure the most important part: I had to cut objects, relationships, fields, responsibilities and interfaces so they help in real operations instead of only looking clean on paper.'
        ]
      },
      {
        slug: 'network-automation-ansible',
        title: 'Network Automation with Ansible',
        description: 'Repeatable network changes and queries with Ansible, REST interfaces and structured inventory data.',
        problem: 'Manual network changes and recurring queries are error-prone, difficult to compare and often only partly traceable. At the same time, network devices behave differently from servers and require more cautious guardrails.',
        context: 'The project lived inside day-to-day network operations: recurring tasks needed to become more reproducible without hiding risk or accelerating production changes blindly. The crucial part was the connection between inventory data, tooling, vendor specifics and realistic change workflows.',
        role: 'I structured the automation logic: I broke tasks into small, verifiable steps, made inventory data usable as input, kept REST and Ansible flows readable, defined guardrails and documented outcomes so they remain understandable in operations.',
        constraints: [
          'Production network changes require cautious execution, clear inputs and a traceable separation between querying, validation and change.',
          'I had to reflect vendor and platform differences in the design without making the workflows unnecessarily complex.',
          'Inventory data needed to be plausible before use; incorrect inputs should never silently become production changes.',
          'The automation should grow incrementally and not force a big-bang replacement of established operational routines.'
        ],
        approach: [
          'I sorted recurring tasks by risk and repeatability so the right workflows were automated first.',
          'I intentionally kept playbooks and interface calls small so inputs, expected states and outcomes stayed verifiable.',
          'I treated validation and readability as part of the implementation, not as after-the-fact documentation.',
          'I checked the automation against operational reality: what can be standardized safely, and what still needs deliberate review?'
        ],
        solution: 'I built the automation flows with Ansible, REST interfaces and validated inventory data. My focus: small steps, readability, pre-checks, traceable changes and clear boundaries between information gathering and change execution.',
        technologies: ['Ansible', 'REST', 'YAML', 'Git', 'Aruba', 'HPE/H3C'],
        result: 'The workflows are more standardized and manual repetition is reduced. At the same time, there is a stronger foundation for documented, verifiable network changes — without exposing production details or concrete configurations.',
        impact: 'I moved recurring network queries and changes into smaller, verifiable automation steps.',
        category: 'Automation',
        status: 'Case Study',
        confidentialNote: 'I have abstracted specific device details, non-public workflows and production change contents.',
        lessons: [
          'Network automation needs validation at the input layer and at the expected state layer, not just an executable playbook.',
          'Vendor-specific behavior belongs early in the design so it does not grow into hard-to-maintain edge cases.',
          'Small, clearly named playbooks are often more valuable in operations than a single large all-rounder.'
        ],
        body: [
          'Network automation is most useful when it does not try to solve everything at once. Strong workflows make recurring tasks reproducible and give operations more confidence.',
          'The difference from server automation is less about the tool and more about the risk: one change can affect many dependent systems. That is why guardrails, transparent execution and verifiable inputs were my core design criteria.'
        ]
      },
      {
        slug: 'virtual-network-lab',
        title: 'Virtual Network Lab',
        description: 'Virtual network environment for relevant scenarios, tests and reproducible automation workflows.',
        problem: 'Many network decisions are difficult to prepare in a risk-aware way when behavior, dependencies and automation assumptions only become visible in production-like environments.',
        context: 'The lab closes the gap between documentation, operational experience and automation. It creates a controlled environment to test assumptions, explain workflows and prepare changes — without exposing production environments or confidential details.',
        role: 'I built the lab and framed it conceptually: I selected the right scenarios, structured virtual components, connected documentation with tests, prepared automation workflows and kept the boundary clear between real environments and abstracted learning or test environments.',
        constraints: [
          'The lab could not contain non-public network diagrams, device names, production device states or confidential operational details.',
          'Virtual scenarios had to answer relevant questions without recreating a production environment in full.',
          'Testability and documentability mattered more than maximum technical complexity.',
          'The environment should remain usable for repeatable experiments and not depend on implicit individual knowledge.'
        ],
        approach: [
          'I selected scenarios by practical value: which operational question, design assumption or automation idea should become testable?',
          'I combined virtual network building blocks so behavior and dependencies remain understandable.',
          'I considered documentation, test steps and automation ideas together, so the lab would be more than a technical playground.',
          'I kept production likeness intentionally abstracted: enough realism for useful insight, but no disclosure of sensitive details.'
        ],
        solution: 'I built a virtual lab on EVE-NG and GNS3 that models relevant scenarios in abstract form and enables experiments with design, documentation, configuration and automation.',
        technologies: ['EVE-NG', 'GNS3', 'Virtualization', 'Ansible', 'Network Design', 'Documentation'],
        result: 'Changes, documentation assumptions and automation ideas could be prepared much better. The lab made technical discussions more concrete, assumptions more testable and operational knowledge more explicit — without exposing production details.',
        impact: 'I could test technical assumptions in a more controlled way and prepare documented workflows more effectively.',
        category: 'Infrastructure Lab',
        status: 'Case Study',
        confidentialNote: 'I describe the lab without non-public network diagrams, device names or production device states.',
        lessons: [
          'A lab needs to answer the right operational and design questions, not perfectly replicate every physical component.',
          'Documentation becomes stronger when it is tied to testable assumptions and reproducible steps.',
          'Virtual scenarios help turn implicit operational knowledge into something visible and discussable.'
        ],
        body: [
          'The lab is a place for controlled experiments: what happens when a workflow changes, how can a network structure be documented clearly, and which assumptions only become real once you test them?',
          'Its main value is repeatability. A strong lab makes technical discussions more concrete and lowers the threshold for validating new workflows.'
        ]
      }
    ],
    capability: {
      title: 'Five fields of work. Each with evidence.',
      lede: 'Pick a field or a technology — the stations and case studies where I worked with it step forward.',
      fieldLabel: 'Field of work',
      techLabel: 'Technology',
      hint: 'Technologies are linked only where a station or case study names them explicitly.',
      pillars: 'Fields of work',
      evidence: 'Evidence',
      stations: 'Stations',
      cases: 'Case Studies',
      statusAll: '{st} stations · {ct} case studies · no filter active',
      noneNote: 'How I work in day-to-day engineering — the stations and case studies do not list it separately.'
    },
    clusters: [
      {
        title: 'AWS Cloud & Infrastructure',
        description: 'AWS infrastructure, Linux and containers — platform foundations that carry daily operations.',
        items: ['AWS', 'Linux', 'Docker', 'Kubernetes', 'Cloud Infrastructure', 'Infrastructure Operations']
      },
      {
        title: 'CI/CD & Deployment Automation',
        description: 'Traceable build, test and release pipelines with clean handoffs into day-to-day operations.',
        items: ['GitHub Actions', 'GitLab CI', 'Jenkins', 'Git', 'Deployment Automation', 'Release Workflows']
      },
      {
        title: 'Automation & ITSM Workflows',
        description: 'Scripted and API-driven automation across operations, service management and engineering.',
        items: ['Ansible', 'Python', 'PowerShell', 'Jira Service Management', 'REST APIs', 'Workflow Automation']
      },
      {
        title: 'Network Automation & NSoT',
        description: 'Clean network data models, REST interfaces and verifiable automation in network operations.',
        items: ['Ansible', 'i-doit', 'NetBox', 'NSoT', 'REST APIs', 'Network Automation']
      },
      {
        title: 'AI-assisted Engineering',
        description: 'AI-assisted development, technical analysis and automated workflows in everyday engineering.',
        items: ['AI-assisted Development', 'AI Workflows', 'Code Review', 'Automation', 'Developer Tooling']
      }
    ],
    career: {
      title: 'From software developer to DevOps engineer.',
      lede: 'Five stations since 2015 — from software development through systems administration to DevOps. Each builds on clear system design.',
      print: 'Print CV or save as PDF',
      printHint: 'Produces a dedicated A4 CV sheet.',
      chartLabel: 'Timeline of career stations',
      chartNote: 'Each row leads to its station. Overlapping bars are roles held in parallel.',
      listLabel: 'Professional experience',
      details: 'Highlights and technologies',
      expandAll: 'Open all details',
      collapseAll: 'Close all details',
      backgroundKicker: 'Background',
      backgroundTitle: 'A good system is understandable, maintainable and explainable.',
      story: [
        'My path started in software development and moved through web projects, e-commerce, online marketing automation and systems administration increasingly toward infrastructure, DevOps and automation.',
        'That is why I see technical work not as operations alone, but also as the design of workflows: deployments, changes and decisions should be easy to follow. What matters to me is not any single tool, but whether it leads to robust and practical solutions for operations.'
      ],
      drkTitle: 'Volunteering with DRK Dortmund',
      drk: [
        'Alongside my technical work, I have been volunteering with the German Red Cross in Dortmund since June 2025. Since December 2025, I have served as a medical assistant and support medical service teams at football matches, festivals and concerts.',
        'The work is about teamwork, calm decisions and practical help on site when many things are happening at once.'
      ],
      drkFacts: [
        { label: 'Organization', value: 'DRK Dortmund' },
        { label: 'Active since', value: 'June 2025' },
        { label: 'Qualification', value: 'Medical assistant since December 2025' }
      ],
      drkAlt: 'Tedd Schreiner wearing German Red Cross gear in front of an emergency vehicle',
      education: 'Qualifications',
      languages: 'Languages',
      cv: 'Curriculum vitae',
      volunteering: 'Volunteering',
      volunteeringText: 'Volunteering with the German Red Cross in Dortmund since June 2025; supporting medical service teams at football matches, festivals and concerts as a medical assistant since December 2025.',
      focusTitle: 'Technical focus'
    },
    education: [
      { title: 'Certified Specialist in Application Development', institution: 'MyBOOM Internet GmbH', date: '2012 - 2015' },
      { title: 'Certified Trainer for IT Specialists in Systems Integration', institution: 'IHK Arnsberg', date: '2022' }
    ],
    languages: [
      { name: 'German', level: 'Native' },
      { name: 'English', level: 'Professional working proficiency' }
    ],
    experience: [
      {
        key: 'eos-devops',
        role: 'DevOps Engineer',
        company: 'EOS Technology Solutions GmbH',
        location: 'Hamburg',
        start: '2022-09',
        end: null,
        current: true,
        summary: 'Current role focused on network automation, source-of-truth data, Linux automation and operational engineering.',
        highlights: [
          'Network automation with Ansible, REST and vendor-specific network platforms.',
          'Building and maintaining a Network Source of Truth with i-doit as a foundation for operations, documentation and automation.',
          'Linux system administration and automation with AlmaLinux, Foreman and Ansible.',
          'Virtual network lab for topology understanding, testing and reproducible scenarios.'
        ],
        technologies: ['Ansible', 'i-doit', 'REST APIs', 'Network Platforms', 'AlmaLinux', 'Foreman', 'EVE-NG', 'GNS3']
      },
      {
        key: 'wunschgutschein-it',
        role: 'IT Systems Administrator',
        company: 'Wunschgutschein GmbH',
        location: 'Brilon',
        start: '2020-01',
        end: '2022-08',
        current: false,
        summary: 'Broad infrastructure role in a growing environment with focus on modernization, ITSM, monitoring and automation.',
        highlights: [
          'Modernization of network, server, database and monitoring systems.',
          'Introduction of Microsoft 365 and endpoint management processes.',
          'Automation of ITSM workflows with Jira Service Management, PowerShell and CI workflows.',
          'Building IPAM and automation foundations with NetBox, REST, Ansible and NAPALM.'
        ],
        technologies: ['Microsoft 365', 'PowerShell', 'Ansible', 'NetBox', 'Jira Service Management', 'PRTG', 'Graylog', 'Docker']
      },
      {
        key: 'hammelsprung-automation',
        role: 'Head of Online Marketing',
        company: 'HAMMELSPRUNG GmbH',
        location: 'Brilon',
        start: '2018-09',
        end: '2019-12',
        current: false,
        summary: 'Combination of campaign automation, web projects and responsibility for on-premise and cloud infrastructure.',
        highlights: [
          'Automated evaluation of campaign KPIs with Python and APIs.',
          'Deployment workflows for landing pages and niche sites with Ansible and Docker.',
          'Operating cloud and on-premise systems for internal and external web projects.'
        ],
        technologies: ['Python', 'REST', 'Ansible', 'Docker', 'AWS', 'WordPress']
      },
      {
        key: 'maxconvert-founder',
        role: 'Founder and Software Developer',
        company: 'maxconvert UG (haftungsbeschränkt)',
        location: 'Brilon',
        start: '2017-08',
        end: '2019-07',
        current: false,
        summary: 'Independent work on web projects, Linux systems and automated development and operations environments.',
        highlights: [
          'Administration of Linux systems and AWS-based environments.',
          'Building development, staging and production workflows with Vagrant, Docker and Ansible.',
          'Implementing own client and product projects as founder.'
        ],
        technologies: ['PHP', 'Symfony', 'Docker', 'Ansible', 'AWS', 'Linux']
      },
      {
        key: 'myboom-developer',
        role: 'Software Developer',
        company: 'MyBOOM Internet GmbH',
        location: 'Bottrop',
        start: '2015-07',
        end: '2018-08',
        current: false,
        summary: 'Development of web applications, shop extensions and integrations in an employed e-commerce environment.',
        highlights: [
          'Development of web applications, shop extensions and integrations.',
          'Use of PHP, Symfony and Magento in production shop projects.',
          'Contribution to development and staging environments with Vagrant and Docker.'
        ],
        technologies: ['PHP', 'Symfony', 'Magento', 'Docker', 'Vagrant']
      }
    ],
    contact: {
      title: 'Write to me directly.',
      lede: 'A short note is enough: what it is about and what you would like to know from me.',
      email: 'Email',
      copyEmail: 'Copy address',
      linesLabel: 'Direct lines',
      composerTitle: 'Draft a message',
      note: 'This page sends nothing. The draft opens in your email program — it is only sent from there.',
      privacyLink: 'Privacy Policy',
      name: 'Name',
      organization: 'Organization',
      subject: 'Subject',
      subjectHint: 'Subject suggestions',
      subjects: ['Project enquiry', 'Technical exchange', 'Question about a case study'],
      subjectFallback: 'Message via teddschreiner.de',
      message: 'Message',
      previewTitle: 'Draft preview',
      previewEmpty: 'Your message appears here.',
      to: 'To',
      subjectLabel: 'Subject',
      open: 'Open in email program',
      copyText: 'Copy text',
      reset: 'Reset'
    },
    footer: {
      intro: 'DevOps Engineer for AWS Cloud, CI/CD, automation, network operations and AI-assisted engineering.',
      nav: 'Page',
      navLabel: 'Footer navigation',
      legal: 'Contact & Legal',
      legalLabel: 'Footer contact and legal',
      imprint: 'Legal Notice',
      privacy: 'Privacy Policy'
    },
    legal: {
      imprint: {
        eyebrow: 'Legal',
        title: 'Legal Notice',
        description: 'Provider information and contact details.',
        blocks: [
          { h: 'Provider Information', p: ['{name}<br>{street}<br>{zipcity}<br>{country}'] },
          { h: 'Contact', p: ['Email: {emailLink}'] },
          { h: 'Responsible for Content', p: ['{name}'] },
          { h: 'Dispute Resolution', p: ['I am neither obliged nor willing to participate in dispute resolution proceedings before a consumer arbitration board.'] },
          { h: 'Liability for Content', p: ['The contents of this website have been created with care. However, I cannot guarantee the accuracy, completeness or timeliness of the content.'] },
          { h: 'Liability for Links', p: ['This website contains links to external third-party websites over whose contents I have no control. The respective provider or operator is always responsible for the content of the linked pages.'] },
          { h: 'Copyright', p: ['The content and works created on this website are subject to German copyright law. Contributions by third parties are marked as such where applicable.'] }
        ]
      },
      privacy: {
        eyebrow: 'Legal',
        title: 'Privacy Policy',
        description: 'Information about the processing of personal data on this static website.',
        blocks: [
          { h: null, p: ['This privacy policy explains which personal data is processed when you visit this website or get in touch with me.'] },
          { h: 'Controller', p: ['{name}<br>{street}<br>{zipcity}<br>{country}<br>Email: {emailLink}'] },
          { h: 'General Principles', p: ['This website is a static Astro site. It does not load external webfonts or embedded third-party content. Google Analytics is only loaded if you explicitly consent to analytics via the cookie prompt.'] },
          { h: 'Hosting and Server Logs', p: ['When you access the website, technically necessary data may be processed so that the site can be delivered to your device. This may include IP address, date and time of access, requested file, amount of data transferred, referrer URL, browser and operating system information, and the requesting provider.'] },
          { h: 'Contact Requests', p: [
            'If you contact me by email, I process the data you provide, especially your email address, the content of the message and any additional contact details you include.',
            'If you use the contact form, name, email address, organization, subject, message and technical sending data are processed to forward the inquiry to my contact address. Resend is used for technical email delivery.'
          ] },
          { h: 'Cookies and Local Storage', p: ['This website stores technically necessary local settings, especially your cookie preference. If you reject analytics cookies, Google Analytics is not loaded and no analytics cookies are set.'] },
          { h: 'Google Analytics', p: [
            'After your consent, this website uses Google Analytics 4 provided by Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland. The measurement ID is <code>G-W6T1TJ8W7N</code>.',
            'Google Analytics is configured with Consent Mode. Before consent, analytics storage is disabled, the script is not loaded and no analytics events are sent.'
          ] },
          { h: 'Recipients of Personal Data', p: ['Personal data is not sold or shared for advertising purposes. Disclosure may take place where required for the technical provision of the website, handling an inquiry, fulfilling legal obligations or protecting legitimate interests.'] },
          { h: 'Retention Period', p: ['Personal data is stored only for as long as necessary for the respective purpose or as required by law.'] },
          { h: 'Your Rights', p: ['Subject to the applicable legal requirements, you have the right to access, rectification, erasure, restriction of processing, data portability and objection to certain processing activities.'] },
          { h: 'Changes to This Privacy Policy', p: ['This privacy policy will be updated when the website, the services used or the legal requirements change.'] },
          { h: 'Status', p: ['July 2026'] }
        ]
      }
    },
    ui: {
      skip: 'Skip to content',
      navLabel: 'Main navigation',
      menu: 'Menu',
      menuTitle: 'Navigation',
      close: 'Close',
      briefing: 'Briefing',
      briefingOpen: 'Open executive briefing',
      langLabel: 'Language',
      langDe: 'Deutsch',
      langEn: 'English',
      themeToDark: 'Switch to the dark color scheme',
      themeToLight: 'Switch to the light color scheme',
      external: 'opens externally',
      copied: 'Copied',
      copyFailed: 'Copying is not available',
      emailCopied: 'Email address copied to the clipboard.',
      current: 'Current',
      present: 'present',
      prototypeNote: 'Prototype 4 · static, no tracking, no external webfonts.',
      hits: 'matches',

      exShared: 'Names:',
      fLabel: 'Filter',
      fDomain: 'Field of work',
      fTech: 'Technology',
      fCounts: '{s} of {st} stations · {c} of {ct} case studies',
      fClear: 'Clear filter',
      fToEvidence: 'Go to evidence',
      fInCareer: 'View in career',
      fAnnounce: 'Filter {label}: {s} of {st} stations, {c} of {ct} case studies.',
      fCleared: 'Filter cleared. All stations and case studies shown.',
      stationOne: '1 station',
      stationMany: '{n} stations',
      caseOne: '1 case study',
      caseMany: '{n} case studies',

      cmpCaseLabel: 'Select case study',
      cmpPhaseLabel: 'Case study phase',
      cmpSituation: 'Situation',
      cmpDecision: 'Decision',
      cmpOutcome: 'Outcome',
      cmpKeys: 'Arrow keys ← → switch the phase.',
      cmpOpen: 'Read the full case study',
      cmpViewLabel: 'View',
      cmpViewSingle: 'Single',
      cmpViewMatrix: 'Side by side',
      figNo: 'Fig.',
      figNote: 'abstracted',
      figTitles: { situation: 'Situation', decision: 'Target design', outcome: 'Before → after' },
      figKeys: { situation: 'C', outcome: 'L' },
      figLegend: {
        situation: ['in place', 'missing / open', 'Constraint'],
        decision: ['Flow', 'Core of the decision', 'Approach'],
        outcome: ['before', 'after', 'What I take away']
      },
      figPair: 'Schematic · problem ↔ solution',
      readerCase: 'Case study {n} of {total}',
      readerLegal: 'Legal',

      brTitle: 'Executive Briefing',
      brSub: 'The essentials on one page — to read, copy and pass along.',
      brProfile: 'Profile',
      brDomains: 'Fields of work',
      brCareer: 'Career',
      brCases: 'Decisions (anonymized case studies)',
      brEducation: 'Qualifications',
      brLanguages: 'Languages',
      brLinks: 'Direct lines',
      brCopy: 'Copy briefing',
      brFormat: 'Copy format',
      brMarkdown: 'Markdown',
      brPlain: 'Plain text',
      brPrint: 'Print briefing',
      brPreview: 'View text',
      brCopiedStatus: 'Copied to the clipboard ({format}, {chars} characters).',
      brCopyFailedStatus: 'The browser blocked copying. The text is selected below and can be copied by hand.',
      brEmail: 'Email',
      brWeb: 'Web',
      brGenerated: 'As of',
      brSource: 'Source',

      ctRequired: 'required',
      ctOptional: 'optional',
      ctErrName: 'Please enter your name.',
      ctErrMessage: 'Please write a few sentences about your request.',
      ctErrSummary: '{n} details are still missing.',
      ctErrSummaryOne: 'One detail is still missing.',
      ctChars: '{n} of {max} characters',
      ctTextCopied: 'Message text copied to the clipboard.',
      ctOrgLine: 'Organization',
      ctLongNote: 'The text is too long for an email link. The draft therefore opens with the subject only; please copy the text and paste it into the email.',
      ctCleared: 'Draft reset.',

      legalNote: 'Wording taken from the repository. It describes the published website; this prototype loads no analytics scripts and submits no forms.',
      printedFrom: 'Print view · teddschreiner.de'
    }
  };

  window.TS_DATA = {
    site: site,
    images: images,
    logos: logos,
    techAliases: techAliases,
    sections: sections,
    slugs: slugs,
    proof: proof,
    de: de,
    en: en
  };
})();
