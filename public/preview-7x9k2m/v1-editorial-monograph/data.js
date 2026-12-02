/*
 * Tedd Schreiner — Monograph in five folios, prototype 1 ("Swiss Editorial Monograph").
 *
 * Content file. Facts (employers, dates, locations, logos, case-study substance,
 * education, languages, volunteering, contact data and the legal texts) come from the
 * repository: src/lib/site.ts, src/content/site/main.json,
 * src/content/projects/{de,en}/*.mdx, src/content/experience/*.json,
 * src/components/views/*.astro and src/pages/{impressum,datenschutz}.astro.
 * The wording of the folios is written for this prototype: first person, no claims
 * beyond those sources. Stations and legal texts are carried over unchanged.
 *
 * Classic script on purpose: it has to run from file:// as well as over HTTP.
 */
(function () {
  'use strict';

  var IMG = '/images/';

  var site = {
    name: 'Tedd Schreiner',
    domain: 'teddschreiner.de',
    url: 'https://teddschreiner.de',
    email: 'info@teddschreiner.de',
    address: {
      street: 'Nordring 56',
      postalCode: '59929',
      city: 'Brilon',
      country: { de: 'Deutschland', en: 'Germany' }
    },
    social: [
      { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/teddschreiner/' },
      { id: 'xing', label: 'Xing', href: 'https://www.xing.com/profile/Tedd_Schreiner' },
      { id: 'github', label: 'GitHub', href: 'https://github.com/tschreiner' }
    ],
    jobTitle: {
      de: 'DevOps Engineer für AWS Cloud, Automation und AI-assisted Software Engineering',
      en: 'DevOps Engineer for AWS Cloud, Automation and AI-assisted Software Engineering'
    }
  };

  var images = {
    hero: {
      src: IMG + 'tedd-schreiner-hero.jpg', width: 1600, height: 1600,
      alt: { de: 'Portrait von Tedd Schreiner auf einer Treppe', en: 'Portrait of Tedd Schreiner on a staircase' },
      caption: { de: 'Tedd Schreiner, Portrait auf einer Treppe', en: 'Tedd Schreiner, portrait on a staircase' }
    },
    profile: {
      src: IMG + 'profile.jpg', width: 1200, height: 1223,
      alt: { de: 'Portrait von Tedd Schreiner', en: 'Portrait of Tedd Schreiner' }
    },
    drk: {
      src: IMG + 'drk-engagement.jpg', width: 1122, height: 1402,
      alt: {
        de: 'Tedd Schreiner in DRK-Einsatzkleidung vor einem Einsatzfahrzeug',
        en: 'Tedd Schreiner wearing German Red Cross gear in front of an emergency vehicle'
      },
      caption: {
        de: 'In DRK-Einsatzkleidung vor einem Einsatzfahrzeug, Dortmund',
        en: 'In German Red Cross gear in front of an emergency vehicle, Dortmund'
      }
    }
  };

  /* ---- The five folios ---------------------------------------------------------- */
  var folios = [
    {
      id: 'thesis', num: '01',
      de: { label: 'These & Profil' },
      en: { label: 'Thesis & profile' }
    },
    {
      id: 'principles', num: '02',
      de: {
        label: 'Wie ich arbeite',
        title: 'Drei Grundsätze, nach denen ich arbeite.',
        lede: 'Keine Methode aus dem Lehrbuch, sondern das, was sich in meiner Arbeit bewährt hat. Jeder Grundsatz führt zu einer Fallstudie und zu den Belegen im Ledger.'
      },
      en: {
        label: 'How I work',
        title: 'Three principles I work by.',
        lede: 'Not textbook method, just what has held up in my own work. Each principle leads to a case study and to the evidence in the ledger.'
      }
    },
    {
      id: 'practice', num: '03',
      de: {
        label: 'Praxis',
        title: 'Drei Fallstudien aus dem Netzwerkbetrieb.',
        lede: 'Anonymisiert, aber nicht geschönt: Ausgangslage, mein Beitrag, die Grenzen und was ich daraus mitnehme.'
      },
      en: {
        label: 'Field work',
        title: 'Three case studies from network operations.',
        lede: 'Anonymized, but not polished: the starting point, my part, the limits and what I took away from it.'
      }
    },
    {
      id: 'record', num: '04',
      de: {
        label: 'Kompetenz & Werdegang',
        title: 'Was ich kann und wo ich es gelernt habe.',
        lede: 'Links die Technologien, rechts die fünf Stationen. Wählen Sie eine Zeile, und Sie sehen, wo sie belegt ist.'
      },
      en: {
        label: 'Skills & career',
        title: 'What I can do, and where I learned it.',
        lede: 'Technologies on the left, five career stations on the right. Select a row to see where it is backed up.'
      }
    },
    {
      id: 'contact', num: '05',
      de: {
        label: 'Gespräch',
        title: 'Schreiben Sie mir einfach direkt.',
        lede: 'Eine gute erste Nachricht braucht keine Formalien: Zwei, drei Sätze dazu, woran Ihr Team gerade arbeitet und wo es hakt, reichen völlig.'
      },
      en: {
        label: 'Conversation',
        title: 'Just write to me directly.',
        lede: 'A good first note needs no formalities: two or three sentences on what your team is working on and where things get stuck are plenty.'
      }
    }
  ];

  /* ---- Folio 01: thesis and profile -------------------------------------------- */
  var cover = {
    de: {
      kicker: 'Tedd Schreiner · DevOps Engineer',
      h1: 'Infrastruktur, die im Betrieb ruhig bleibt.',
      statement: 'Ich bin DevOps Engineer. Ich baue und betreibe AWS-Infrastruktur, CI/CD-Pipelines und Automatisierung für Deployments, ITSM-Abläufe und Netzwerke, auf die sich ein Team verlassen kann.',
      more: 'Aktuell arbeite ich bei EOS Technology Solutions in Hamburg an Netzwerkautomatisierung, einer Network Source of Truth und Linux-Automation. AI-gestützte Entwicklung und Analyse gehören dabei zum Alltag. Entscheidend ist für mich nicht das einzelne Tool, sondern ob am Ende eine Lösung steht, die im Betrieb trägt.',
      colophon: [
        { label: 'Rolle', value: 'DevOps Engineer' },
        { label: 'Kern-Stack', value: 'AWS · Linux · Ansible · CI/CD' },
        { label: 'Arbeitsweise', value: 'Erst Daten, dann Automation' }
      ]
    },
    en: {
      kicker: 'Tedd Schreiner · DevOps Engineer',
      h1: 'Calm infrastructure, built to be operated.',
      statement: 'I am a DevOps engineer. I build and run AWS infrastructure, CI/CD pipelines and automation for deployments, ITSM workflows and networks that a team can rely on.',
      more: 'Right now I work at EOS Technology Solutions in Hamburg on network automation, a network source of truth and Linux automation. AI-assisted development and analysis are part of the daily routine. What matters to me is not any single tool, but whether the result holds up in day-to-day operations.',
      colophon: [
        { label: 'Role', value: 'DevOps Engineer' },
        { label: 'Core stack', value: 'AWS · Linux · Ansible · CI/CD' },
        { label: 'Approach', value: 'Data first, then automation' }
      ]
    }
  };

  /* ---- Folio 02: three working principles --------------------------------------
     Each one names the case study and the ledger group that back it up. */
  var theses = [
    {
      id: 'T1', caseId: 'C1', group: 'G1',
      de: {
        title: 'Erst das Datenmodell, dann das Skript',
        claim: 'Automatisierung ist nur so gut wie die Daten, auf denen sie aufsetzt.',
        practice: 'Bevor ich ein Playbook schreibe, kläre ich, was ein Gerät beschreibt, was eine Beziehung ist und wer ein Feld pflegt. Bei EOS baue und pflege ich dafür eine Network Source of Truth mit i-doit. Davor habe ich bei Wunschgutschein IPAM- und Automatisierungsgrundlagen mit NetBox aufgebaut.'
      },
      en: {
        title: 'Data model first, script second',
        claim: 'Automation is only as good as the data it runs on.',
        practice: 'Before I write a playbook, I work out what describes a device, what counts as a relationship and who maintains each field. At EOS I build and maintain a network source of truth with i-doit for exactly that. Before that, at Wunschgutschein, I set up IPAM and automation foundations with NetBox.'
      }
    },
    {
      id: 'T2', caseId: 'C2', group: 'G2',
      de: {
        title: 'Kleine Schritte mit Guardrails',
        claim: 'Eine Änderung im Netz kann viele abhängige Systeme treffen. Also halte ich sie klein und prüfbar.',
        practice: 'Ich trenne Abfrage, Prüfung und Änderung und validiere Eingaben, bevor etwas ausgeführt wird. Kleine, klar benannte Ansible-Playbooks und nachvollziehbare CI/CD-Strecken sind mir lieber als ein großer Alleskönner, den niemand mehr prüfen mag.'
      },
      en: {
        title: 'Small steps with guardrails',
        claim: 'A single network change can hit many dependent systems. So I keep changes small and verifiable.',
        practice: 'I keep querying, validation and change apart, and I validate inputs before anything runs. I would rather have small, clearly named Ansible playbooks and traceable CI/CD pipelines than one big do-everything playbook nobody wants to review.'
      }
    },
    {
      id: 'T3', caseId: 'C3', group: 'G3',
      de: {
        title: 'Betrieb beginnt im Commit',
        claim: 'Was ich baue, muss sich betreiben lassen: verständlich, wartbar und erklärbar.',
        practice: 'Ob AWS-Umgebung, Linux-Automation mit AlmaLinux und Foreman oder Container-Abläufe von Development bis Produktion: Deployment, Dokumentation und Übergabe denke ich von Anfang an mit. Und was heikel ist, teste ich zuerst im virtuellen Lab.'
      },
      en: {
        title: 'Operations start in the commit',
        claim: 'Whatever I build has to be operable: understandable, maintainable and explainable.',
        practice: 'Whether it is an AWS environment, Linux automation with AlmaLinux and Foreman, or container workflows from development to production, I think about deployment, documentation and handoff from the start. And anything risky gets tested in the virtual lab first.'
      }
    }
  ];

  /* ---- Career stations (src/content/experience) ------------------------------ */
  var stations = [
    {
      id: 'S1', key: 'eos-devops', company: 'EOS Technology Solutions GmbH', location: 'Hamburg',
      start: '2022-09', end: null, current: true,
      logo: { src: IMG + 'logos/eos-technology-solutions.svg', plate: 'light', width: 507, height: 190 },
      tech: ['Ansible', 'i-doit', 'REST APIs', { de: 'Netzwerkplattformen', en: 'Network Platforms' }, 'AlmaLinux', 'Foreman', 'EVE-NG', 'GNS3'],
      de: {
        role: 'DevOps Engineer',
        summary: 'Aktuelle Rolle mit Schwerpunkt auf Netzwerkautomatisierung, Source-of-Truth-Daten, Linux-Automation und technischem Betrieb.',
        highlights: [
          'Netzwerkautomatisierung mit Ansible, REST und herstellerspezifischen Netzwerkplattformen.',
          'Aufbau und Pflege einer Network Source of Truth mit i-doit als Grundlage für Betrieb, Dokumentation und Automatisierung.',
          'Linux-Systemadministration und Automatisierung mit AlmaLinux, Foreman und Ansible.',
          'Virtual Network Lab für Topologieverständnis, Tests und reproduzierbare Szenarien.'
        ]
      },
      en: {
        role: 'DevOps Engineer',
        summary: 'Current role focused on network automation, source-of-truth data, Linux automation and operational engineering.',
        highlights: [
          'Network automation with Ansible, REST and vendor-specific network platforms.',
          'Building and maintaining a Network Source of Truth with i-doit as a foundation for operations, documentation and automation.',
          'Linux system administration and automation with AlmaLinux, Foreman and Ansible.',
          'Virtual network lab for topology understanding, testing and reproducible scenarios.'
        ]
      }
    },
    {
      id: 'S2', key: 'wunschgutschein-it', company: 'Wunschgutschein GmbH', location: 'Brilon',
      start: '2020-01', end: '2022-08', current: false,
      logo: { src: IMG + 'logos/wunschgutschein.png', plate: 'light', width: 360, height: 360 },
      tech: ['Microsoft 365', 'PowerShell', 'Ansible', 'NetBox', 'Jira Service Management', 'PRTG', 'Graylog', 'Docker'],
      de: {
        role: 'IT-Systemadministrator',
        summary: 'Breite Infrastrukturrolle in einem wachsenden Umfeld mit Fokus auf Modernisierung, ITSM, Monitoring und Automatisierung.',
        highlights: [
          'Modernisierung von Netzwerk-, Server-, Datenbank- und Monitoring-Systemen.',
          'Einführung von Microsoft 365 und Endpoint-Management-Prozessen.',
          'Automatisierung von ITSM-Abläufen mit Jira Service Management, PowerShell und CI-Workflows.',
          'Aufbau von IPAM- und Automatisierungsgrundlagen mit NetBox, REST, Ansible und NAPALM.'
        ]
      },
      en: {
        role: 'IT Systems Administrator',
        summary: 'Broad infrastructure role in a growing environment with focus on modernization, ITSM, monitoring and automation.',
        highlights: [
          'Modernization of network, server, database and monitoring systems.',
          'Introduction of Microsoft 365 and endpoint management processes.',
          'Automation of ITSM workflows with Jira Service Management, PowerShell and CI workflows.',
          'Building IPAM and automation foundations with NetBox, REST, Ansible and NAPALM.'
        ]
      }
    },
    {
      id: 'S3', key: 'hammelsprung-automation', company: 'HAMMELSPRUNG GmbH', location: 'Brilon',
      start: '2018-09', end: '2019-12', current: false,
      logo: { src: IMG + 'logos/hammelsprung.png', plate: 'dark', width: 760, height: 75 },
      tech: ['Python', 'REST', 'Ansible', 'Docker', 'AWS', 'WordPress'],
      de: {
        role: 'Head of Online Marketing',
        summary: 'Verbindung aus Kampagnenautomation, Webprojekten und Verantwortung für On-Premise- sowie Cloud-Infrastruktur.',
        highlights: [
          'Automatisierte Auswertung von Kampagnen-KPIs mit Python und APIs.',
          'Deployment-Prozesse für Landing Pages und Nischenseiten mit Ansible und Docker.',
          'Betrieb von Cloud- und On-Premise-Systemen für interne und externe Webprojekte.'
        ]
      },
      en: {
        role: 'Head of Online Marketing',
        summary: 'Combination of campaign automation, web projects and responsibility for on-premise and cloud infrastructure.',
        highlights: [
          'Automated evaluation of campaign KPIs with Python and APIs.',
          'Deployment workflows for landing pages and niche sites with Ansible and Docker.',
          'Operating cloud and on-premise systems for internal and external web projects.'
        ]
      }
    },
    {
      id: 'S4', key: 'maxconvert-founder', company: 'maxconvert UG (haftungsbeschränkt)', location: 'Brilon',
      start: '2017-08', end: '2019-07', current: false,
      logo: { src: IMG + 'logos/maxconvert.svg', plate: 'light', width: 120, height: 30 },
      tech: ['PHP', 'Symfony', 'Docker', 'Ansible', 'AWS', 'Linux'],
      de: {
        role: 'Gründer und Softwareentwickler',
        summary: 'Selbstständige Arbeit an Webprojekten, Linux-Systemen und automatisierten Entwicklungs- und Betriebsumgebungen.',
        highlights: [
          'Administration von Linux-Systemen und AWS-basierten Umgebungen.',
          'Aufbau von Development-, Staging- und Produktionsabläufen mit Vagrant, Docker und Ansible.',
          'Umsetzung eigener Kunden- und Produktprojekte als Gründer.'
        ]
      },
      en: {
        role: 'Founder and Software Developer',
        summary: 'Independent work on web projects, Linux systems and automated development and operations environments.',
        highlights: [
          'Administration of Linux systems and AWS-based environments.',
          'Building development, staging and production workflows with Vagrant, Docker and Ansible.',
          'Implementing own client and product projects as founder.'
        ]
      }
    },
    {
      id: 'S5', key: 'myboom-developer', company: 'MyBOOM Internet GmbH', location: 'Bottrop',
      start: '2015-07', end: '2018-08', current: false,
      logo: { src: IMG + 'logos/myboom.png', plate: 'light', width: 520, height: 85 },
      tech: ['PHP', 'Symfony', 'Magento', 'Docker', 'Vagrant'],
      de: {
        role: 'Software Developer',
        summary: 'Entwicklung von Webanwendungen, Shop-Erweiterungen und Integrationen im angestellten E-Commerce-Umfeld.',
        highlights: [
          'Entwicklung von Webanwendungen, Shop-Erweiterungen und Integrationen.',
          'Einsatz von PHP, Symfony und Magento in produktiven Shop-Projekten.',
          'Mitwirkung an Development- und Staging-Umgebungen mit Vagrant und Docker.'
        ]
      },
      en: {
        role: 'Software Developer',
        summary: 'Development of web applications, shop extensions and integrations in an employed e-commerce environment.',
        highlights: [
          'Development of web applications, shop extensions and integrations.',
          'Use of PHP, Symfony and Magento in production shop projects.',
          'Contribution to development and staging environments with Vagrant and Docker.'
        ]
      }
    }
  ];

  /* ---- Folio 03: anonymized case studies (src/content/projects) -----------------
     Same substance and the same confidentiality abstractions as the project pages,
     told in the first person. */
  var cases = [
    {
      id: 'C1', slug: 'network-source-of-truth-idoit',
      tech: ['i-doit', 'NSoT', 'REST APIs', 'Ansible', { de: 'Datenmodellierung', en: 'Data Modeling' }, { de: 'Dokumentation', en: 'Documentation' }],
      de: {
        title: 'Network Source of Truth mit i-doit',
        description: 'Strukturierte Netzwerkdaten als belastbare Grundlage für Inventar, Betrieb, Synchronisation und Automatisierung.',
        category: 'Network Automation',
        problem: 'Netzwerkdaten lagen in verschiedenen Systemen, Exporten und Pflegekontexten. Für Betrieb, Dokumentation und Automatisierung fehlte eine zentrale, nachvollziehbare Sicht auf Geräte, Beziehungen, Verantwortlichkeiten und Metadaten.',
        context: 'Das Projekt bewegte sich zwischen klassischer Netzwerkinventarisierung, Betriebsdokumentation und dem Anspruch, die Daten später automatisiert zu nutzen. Es ging nicht nur darum, Objekte zu erfassen, sondern darum, sie so zu pflegen, dass sie technische Entscheidungen und wiederholbare Abläufe unterstützen.',
        role: 'Mein Beitrag lag vor allem in der fachlichen Strukturierung der Netzwerkdaten: Ich habe sinnvolle Objekt- und Beziehungsmodelle abgeleitet, die Datenqualität bewertet, die Pflegeverantwortung mitgedacht, REST-Schnittstellen eingeordnet und die Brücke zwischen dokumentierter Realität und späterer Automatisierungslogik vorbereitet.',
        body: [
          'Die Arbeit war kein einfacher Import vorhandener Listen. Entscheidend war für mich, welche Informationen sich zuverlässig pflegen lassen, wo die fachliche Verantwortung liegt und wie daraus später nutzbare Automatisierung entsteht.',
          'Der wichtigste Teil lag deshalb in der Struktur: Ich musste Objekte, Beziehungen, Felder, Verantwortlichkeiten und Schnittstellen so schneiden, dass sie operativ helfen und nicht nur im Datenmodell sauber wirken.'
        ],
        constraints: [
          'Vertrauliche Betriebsinformationen mussten abstrahiert bleiben; diese Fallstudie nennt keine nicht öffentlichen Namen, produktiven Netzstrukturen oder konkreten Systeme.',
          'Das Datenmodell musste für den Betrieb pflegbar bleiben und durfte nicht nur für eine einmalige Migration funktionieren.',
          'Automatisierung durfte nur auf Informationen aufsetzen, deren Bedeutung und Pflegeweg klar genug sind.',
          'Uneinheitliche Datenqualität musste sichtbar werden, ohne daraus vorschnell technische Automatismen abzuleiten.'
        ],
        approach: [
          'Ich habe die bestehenden Datenquellen und Pflegekontexte fachlich sortiert: Was beschreibt ein Gerät, was eine Beziehung, was ist Betriebsnotiz und was ein automatisierungsrelevantes Attribut?',
          'Objekte, Felder und Beziehungen habe ich so modelliert, dass sie für Menschen lesbar und für Schnittstellen nutzbar bleiben.',
          'Pflege- und Validierungsregeln habe ich von Anfang an mitgedacht, damit die Source of Truth nicht zur bloßen Ablage für historische Daten wird.',
          'Automatisierung habe ich bewusst als nachgelagerten Schritt behandelt: erst die Daten verstehen, dann Abläufe darauf aufbauen.'
        ],
        solution: 'Ich habe i-doit als Network Source of Truth mit klaren Datenmodellen, Pflegeprozessen und Schnittstellenlogik zusammengedacht. Der Schwerpunkt lag auf Modellierung, Pflegebarkeit, Datenverantwortung und der Vorbereitung abstrahierter Automatisierungsabläufe.',
        result: 'Entstanden ist eine belastbarere Datenbasis für Dokumentation, Betrieb und spätere Automatisierungsschritte. Die Netzwerkdaten sind nachvollziehbarer geworden, die fachliche Verantwortung klarer und technische Annahmen besser prüfbar, ohne vertrauliche Betriebsdetails offenzulegen.',
        impact: 'Die Netzwerkdaten sind klarer modelliert und taugen als belastbarere Grundlage für Betrieb, Dokumentation und Automatisierung.',
        lessons: [
          'Eine Source of Truth ist zuerst ein belastbares Datenmodell und erst danach ein Tool.',
          'Automatisierung verstärkt vorhandene Datenqualität; sie ersetzt keine Ownership für Felder, Beziehungen und Pflegewege.',
          'Pflegeprozesse müssen in den Betrieb passen, sonst veraltet selbst ein fachlich gutes Modell.'
        ],
        confidentialNote: 'Sensible Details, nicht öffentliche Namen, konkrete Netzstrukturen und geschützte Betriebsinformationen habe ich bewusst weggelassen.'
      },
      en: {
        title: 'Network Source of Truth with i-doit',
        description: 'Structured network data as a reliable foundation for inventory, operations, synchronization and automation.',
        category: 'Network Automation',
        problem: 'Network data was spread across different systems, exports and maintenance contexts. Operations, documentation and automation lacked a central, traceable view of devices, relationships, responsibilities and metadata.',
        context: 'The project sat between classic network inventory work, operational documentation and the aim of using the data for automation later. The point was not just to capture objects, but to maintain them in a form that supports technical decisions and repeatable workflows.',
        role: 'My part was mainly to structure the network data: I derived useful object and relationship models, assessed data quality, factored in who maintains what, classified the REST interfaces and prepared the bridge between documented reality and later automation logic.',
        body: [
          'This was not a matter of simply importing existing lists. The key question for me was which information can be maintained reliably, where ownership sits and how that later turns into useful automation.',
          'That made structure the most important part: I had to cut objects, relationships, fields, responsibilities and interfaces so that they help in real operations instead of only looking clean on paper.'
        ],
        constraints: [
          'Confidential operational information had to remain abstracted; this case study does not mention non-public names, production network structures or concrete internal systems.',
          'The data model had to stay maintainable in operations and could not work only for a one-time migration.',
          'Automation was only allowed to build on information whose meaning and maintenance path were sufficiently clear.',
          'Inconsistent data quality had to become visible without turning it into premature automation assumptions.'
        ],
        approach: [
          'I sorted the existing data sources and maintenance contexts by meaning: what describes a device, what describes a relationship, what is an operational note and what is an automation-relevant attribute?',
          'I modeled objects, fields and relationships so they stay readable for people and usable for interfaces.',
          'I considered maintenance and validation rules from the start so the source of truth would not turn into a static archive of historical data.',
          'I deliberately treated automation as a downstream step: first understand the data, then build workflows on top of it.'
        ],
        solution: 'I positioned i-doit as a Network Source of Truth with clear data models, maintenance processes and interface logic. The focus was on modeling, maintainability, data ownership and preparing abstracted automation workflows.',
        result: 'The outcome is a more reliable data foundation for documentation, operations and later automation steps. The network data is easier to reason about, ownership is clearer and technical assumptions are easier to validate, without exposing confidential operational details.',
        impact: 'The network data is modeled more clearly and serves as a more reliable foundation for operations, documentation and automation.',
        lessons: [
          'A Source of Truth is first a reliable data model and only afterwards a tool.',
          'Automation amplifies existing data quality; it does not replace ownership for fields, relationships and maintenance paths.',
          'Maintenance workflows must fit operations, otherwise even a conceptually strong model becomes outdated.'
        ],
        confidentialNote: 'I have intentionally left out sensitive details, non-public names, concrete network structures and protected operational information.'
      }
    },
    {
      id: 'C2', slug: 'network-automation-ansible',
      tech: ['Ansible', 'REST', 'YAML', 'Git', 'Aruba', 'HPE/H3C'],
      de: {
        title: 'Netzwerkautomatisierung mit Ansible',
        description: 'Wiederholbare Netzwerkänderungen und Abfragen mit Ansible, REST-Schnittstellen und strukturierten Inventardaten.',
        category: 'Automation',
        problem: 'Manuelle Netzwerkänderungen und wiederkehrende Abfragen sind fehleranfällig, schwer vergleichbar und oft nur begrenzt nachvollziehbar. Gleichzeitig verhalten sich Netzwerkgeräte anders als Server und benötigen vorsichtigere Guardrails.',
        context: 'Das Projekt lag mitten im operativen Netzwerkbetrieb: Wiederkehrende Tätigkeiten sollten reproduzierbarer werden, ohne produktive Änderungen unnötig zu beschleunigen oder Risiken zu verschleiern. Entscheidend war das Zusammenspiel aus Inventardaten, Tooling, Herstellerbesonderheiten und einem realistischen Blick auf Change-Abläufe.',
        role: 'Mein Beitrag lag in der Struktur der Automatisierungslogik: Ich habe Aufgaben in kleine, prüfbare Schritte zerlegt, Inventardaten als Eingabe nutzbar gemacht, REST- und Ansible-Abläufe lesbar gehalten, Guardrails definiert und die Ergebnisse so dokumentiert, dass sie im Betrieb nachvollziehbar bleiben.',
        body: [
          'Netzwerkautomatisierung hilft vor allem dann, wenn sie nicht versucht, alles auf einmal zu lösen. Gute Abläufe machen wiederkehrende Aufgaben reproduzierbar und geben dem Betrieb mehr Sicherheit.',
          'Der Unterschied zur Serverautomatisierung liegt weniger im Werkzeug als im Risiko: Eine Änderung kann viele abhängige Systeme treffen. Deshalb waren Guardrails, transparente Ausführung und prüfbare Eingaben für mich die zentralen Designkriterien.'
        ],
        constraints: [
          'Produktive Netzwerkänderungen erfordern vorsichtige Ausführung, klare Eingaben und eine nachvollziehbare Trennung von Abfrage, Prüfung und Änderung.',
          'Hersteller- und Plattformunterschiede mussten im Design berücksichtigt werden, ohne die Abläufe unnötig zu verkomplizieren.',
          'Inventardaten mussten vor der Nutzung plausibel sein; fehlerhafte Eingaben sollten nicht stillschweigend in Änderungen münden.',
          'Die Automatisierung sollte inkrementell wachsen und keine Big-Bang-Umstellung bestehender Betriebsabläufe erzwingen.'
        ],
        approach: [
          'Ich habe wiederkehrende Aufgaben nach Risiko und Wiederholbarkeit sortiert, damit zuerst die geeigneten Abläufe automatisiert werden.',
          'Playbooks und Schnittstellenaufrufe habe ich bewusst klein gehalten, damit Eingaben, erwartete Zustände und Ergebnisse prüfbar bleiben.',
          'Validierung und Lesbarkeit waren für mich Teil der Umsetzung, keine nachträgliche Dokumentation.',
          'Die Automatisierung habe ich mit der Betriebsrealität abgeglichen: Was lässt sich sicher standardisieren, was braucht weiterhin eine bewusste Prüfung?'
        ],
        solution: 'Die Automatisierungsabläufe habe ich mit Ansible, REST-Schnittstellen und validierten Inventardaten aufgebaut. Im Fokus standen kleine Schritte, Lesbarkeit, Vorabprüfung, nachvollziehbare Changes und klare Grenzen zwischen Informationserhebung und Änderung.',
        result: 'Die Abläufe sind stärker standardisiert, die manuelle Wiederholung ist zurückgegangen. Gleichzeitig ist eine bessere Grundlage für dokumentierte, prüfbare Netzwerkänderungen entstanden, ohne produktive Details oder konkrete Konfigurationen öffentlich zu machen.',
        impact: 'Wiederkehrende Netzwerkabfragen und Änderungen habe ich in kleinere, prüfbare Automatisierungsschritte überführt.',
        lessons: [
          'Netzwerkautomation braucht Validierung an den Eingaben und an den erwarteten Zuständen, nicht nur ein ausführbares Playbook.',
          'Vendor-Eigenheiten gehören früh ins Design, damit sie nicht als schwer wartbare Sonderfälle wachsen.',
          'Kleine, klar benannte Playbooks sind im Betrieb oft wertvoller als ein großer Alleskönner.'
        ],
        confidentialNote: 'Konkrete Gerätedetails, nicht öffentliche Abläufe und produktive Änderungsinhalte habe ich abstrahiert.'
      },
      en: {
        title: 'Network Automation with Ansible',
        description: 'Repeatable network changes and queries with Ansible, REST interfaces and structured inventory data.',
        category: 'Automation',
        problem: 'Manual network changes and recurring queries are error-prone, difficult to compare and often only partly traceable. At the same time, network devices behave differently from servers and require more cautious guardrails.',
        context: 'The project lived inside day-to-day network operations: recurring tasks needed to become more reproducible without hiding risk or rushing production changes. What mattered was how inventory data, tooling, vendor specifics and realistic change workflows fit together.',
        role: 'My part was to structure the automation logic: I broke tasks into small, verifiable steps, made inventory data usable as input, kept the REST and Ansible flows readable, defined guardrails and documented outcomes so they stay understandable in operations.',
        body: [
          'Network automation is most useful when it does not try to solve everything at once. Good workflows make recurring tasks reproducible and give operations more confidence.',
          'The difference from server automation is less about the tool and more about the risk: one change can affect many dependent systems. That is why guardrails, transparent execution and verifiable inputs were my core design criteria.'
        ],
        constraints: [
          'Production network changes require cautious execution, clear inputs and a traceable separation between querying, validation and change.',
          'Vendor and platform differences had to be reflected in the design without making the workflows unnecessarily complex.',
          'Inventory data needed to be plausible before use; incorrect inputs should never silently become production changes.',
          'The automation should grow incrementally and not force a big-bang replacement of established operational routines.'
        ],
        approach: [
          'I sorted recurring tasks by risk and repeatability so the right workflows were automated first.',
          'I kept playbooks and interface calls intentionally small so inputs, expected states and outcomes stay verifiable.',
          'I treated validation and readability as part of the implementation, not as after-the-fact documentation.',
          'I checked the automation against operational reality: what can be standardized safely, and what still needs deliberate review?'
        ],
        solution: 'I built the automation flows with Ansible, REST interfaces and validated inventory data. The focus was on small steps, readability, pre-checks, traceable changes and clear boundaries between gathering information and making changes.',
        result: 'The workflows are more standardized and there is less manual repetition. The project also created a stronger foundation for documented, verifiable network changes, without exposing production details or concrete configurations.',
        impact: 'I moved recurring network queries and changes into smaller, verifiable automation steps.',
        lessons: [
          'Network automation needs validation at the input layer and at the expected state layer, not just an executable playbook.',
          'Vendor-specific behavior belongs early in the design so it does not grow into hard-to-maintain edge cases.',
          'Small, clearly named playbooks are often more valuable in operations than a single large all-rounder.'
        ],
        confidentialNote: 'I have abstracted specific device details, non-public workflows and the contents of production changes.'
      }
    },
    {
      id: 'C3', slug: 'virtual-network-lab',
      tech: ['EVE-NG', 'GNS3', { de: 'Virtualisierung', en: 'Virtualization' }, 'Ansible', { de: 'Netzwerkdesign', en: 'Network Design' }, { de: 'Dokumentation', en: 'Documentation' }],
      de: {
        title: 'Virtuelles Netzwerk-Lab',
        description: 'Virtuelle Netzwerkumgebung zur Abbildung relevanter Szenarien, Tests und reproduzierbarer Automatisierungsabläufe.',
        category: 'Infrastructure Lab',
        problem: 'Viele Netzwerkentscheidungen lassen sich schwer risikobewusst vorbereiten, wenn Verhalten, Abhängigkeiten und Automatisierungsannahmen erst in produktionsnahen Umgebungen sichtbar werden.',
        context: 'Das Lab schließt die Lücke zwischen Dokumentation, Betriebserfahrung und Automatisierung. Es ist ein kontrollierter Raum, um technische Annahmen zu prüfen, Abläufe zu erklären und Änderungen vorzubereiten, ohne produktive Umgebungen oder vertrauliche Details offenzulegen.',
        role: 'Ich habe das Lab aufgebaut und fachlich eingeordnet: geeignete Szenarien ausgewählt, virtuelle Komponenten strukturiert, Dokumentation mit Tests verbunden, Automatisierungsabläufe vorbereitet und die Grenze zwischen realer Umgebung und abstrahierter Lern- oder Testumgebung klar gehalten.',
        body: [
          'Das Lab ist ein Ort für kontrollierte Experimente: Was passiert, wenn ein Ablauf geändert wird? Wie lässt sich eine Netzstruktur verständlich dokumentieren? Welche Annahmen stimmen erst, wenn man sie testet?',
          'Der Nutzen liegt für mich vor allem in der Wiederholbarkeit. Ein gutes Lab macht technische Diskussionen konkreter und senkt die Schwelle, neue Abläufe zu prüfen.'
        ],
        constraints: [
          'Das Lab durfte keine nicht öffentlichen Netzpläne, Gerätenamen, produktiven Gerätezustände oder vertraulichen Betriebsdetails enthalten.',
          'Virtuelle Szenarien mussten relevante Fragen beantworten, ohne eine produktive Umgebung vollständig nachzubauen.',
          'Testbarkeit und Dokumentierbarkeit waren wichtiger als maximale technische Komplexität.',
          'Die Umgebung sollte für wiederholbare Experimente nutzbar bleiben und nicht von implizitem Einzelwissen abhängen.'
        ],
        approach: [
          'Szenarien habe ich nach ihrem fachlichen Nutzen ausgewählt: Welche Betriebsfrage, Designannahme oder Automatisierungsidee soll damit überprüfbar werden?',
          'Virtuelle Netzwerkbausteine habe ich so kombiniert, dass Verhalten und Abhängigkeiten nachvollziehbar bleiben.',
          'Dokumentation, Testschritte und Automatisierungsideen habe ich gemeinsam betrachtet, damit das Lab mehr ist als eine technische Spielwiese.',
          'Die Produktionsnähe habe ich bewusst abstrahiert: genug Realismus für brauchbare Erkenntnisse, aber keine Offenlegung sensibler Details.'
        ],
        solution: 'Mit EVE-NG und GNS3 habe ich ein virtuelles Lab aufgebaut, das relevante Szenarien abstrahiert nachbildet und Experimente mit Design, Dokumentation, Konfiguration und Automatisierung ermöglicht.',
        result: 'Änderungen, Dokumentationsannahmen und Automatisierungsideen lassen sich seitdem besser vorbereiten. Das Lab macht technische Diskussionen konkreter, Annahmen testbarer und Betriebswissen expliziter, ohne produktive Details öffentlich zu machen.',
        impact: 'Technische Annahmen lassen sich kontrollierter testen, dokumentierte Abläufe besser vorbereiten.',
        lessons: [
          'Ein Lab muss die richtigen Betriebs- und Designfragen beantworten, nicht jede physische Komponente perfekt kopieren.',
          'Dokumentation wird stärker, wenn sie mit testbaren Annahmen und reproduzierbaren Schritten verbunden ist.',
          'Virtuelle Szenarien helfen, implizites Betriebswissen sichtbar und diskutierbar zu machen.'
        ],
        confidentialNote: 'Ich beschreibe das Lab ohne nicht öffentliche Netzpläne, Gerätenamen oder produktive Gerätezustände.'
      },
      en: {
        title: 'Virtual Network Lab',
        description: 'Virtual network environment for relevant scenarios, tests and reproducible automation workflows.',
        category: 'Infrastructure Lab',
        problem: 'Many network decisions are difficult to prepare in a risk-aware way when behavior, dependencies and automation assumptions only become visible in production-like environments.',
        context: 'The lab closes the gap between documentation, operational experience and automation. It is a controlled environment to test assumptions, explain workflows and prepare changes without exposing production environments or confidential details.',
        role: 'I built the lab and gave it its purpose: I selected the right scenarios, structured the virtual components, connected documentation with tests, prepared automation workflows and kept the boundary clear between real environments and abstracted learning or test environments.',
        body: [
          'The lab is a place for controlled experiments: what happens when a workflow changes, how can a network structure be documented clearly, and which assumptions only hold once you test them?',
          'For me, its main value is repeatability. A good lab makes technical discussions more concrete and lowers the threshold for validating new workflows.'
        ],
        constraints: [
          'The lab could not contain non-public network diagrams, device names, production device states or confidential operational details.',
          'Virtual scenarios had to answer relevant questions without recreating a production environment in full.',
          'Testability and documentability mattered more than maximum technical complexity.',
          'The environment should remain usable for repeatable experiments and not depend on implicit individual knowledge.'
        ],
        approach: [
          'I selected scenarios by practical value: which operational question, design assumption or automation idea should become testable?',
          'I combined virtual network building blocks so behavior and dependencies remain understandable.',
          'I looked at documentation, test steps and automation ideas together so the lab would be more than a technical playground.',
          'I kept production likeness intentionally abstract: enough realism for useful insight, but no disclosure of sensitive details.'
        ],
        solution: 'I built a virtual lab on EVE-NG and GNS3 that models relevant scenarios in abstract form and allows experiments with design, documentation, configuration and automation.',
        result: 'Changes, documentation assumptions and automation ideas can now be prepared much better. The lab makes technical discussions more concrete, assumptions more testable and operational knowledge more explicit, without exposing production details.',
        impact: 'Technical assumptions can be tested in a more controlled way, and documented workflows can be prepared more effectively.',
        lessons: [
          'A lab needs to answer the right operational and design questions, not perfectly replicate every physical component.',
          'Documentation becomes stronger when it is tied to testable assumptions and reproducible steps.',
          'Virtual scenarios help turn implicit operational knowledge into something visible and discussable.'
        ],
        confidentialNote: 'I describe the lab without non-public network diagrams, device names or production device states.'
      }
    }
  ];

  /* ---- Folio 04: evidence ledger ------------------------------------------------
   * Only technologies that a station or a case study actually carries get a row.
   * Technology matching mirrors src/lib/content.ts: "REST" and "REST APIs" are one
   * technology, AlmaLinux counts as Linux.
   */
  var techAliases = { 'rest apis': 'rest', almalinux: 'linux' };

  var terms = {
    'nsot': 'NSoT',
    'i-doit': 'i-doit',
    'netbox': 'NetBox',
    'rest': 'REST APIs',
    'data modeling': { de: 'Datenmodellierung', en: 'Data modeling' },
    'documentation': { de: 'Dokumentation', en: 'Documentation' },
    'ansible': 'Ansible',
    'git': 'Git',
    'yaml': 'YAML',
    'python': 'Python',
    'powershell': 'PowerShell',
    'jira service management': 'Jira Service Management',
    'network platforms': { de: 'Netzwerkplattformen', en: 'Network platforms' },
    'aruba': 'Aruba',
    'hpe/h3c': 'HPE/H3C',
    'aws': 'AWS',
    'linux': 'Linux',
    'docker': 'Docker',
    'vagrant': 'Vagrant',
    'foreman': 'Foreman',
    'prtg': 'PRTG',
    'graylog': 'Graylog',
    'eve-ng': 'EVE-NG',
    'gns3': 'GNS3',
    'virtualization': { de: 'Virtualisierung', en: 'Virtualization' },
    'network design': { de: 'Netzwerkdesign', en: 'Network design' },
    'php': 'PHP',
    'symfony': 'Symfony',
    'magento': 'Magento',
    'wordpress': 'WordPress',
    'microsoft 365': 'Microsoft 365'
  };

  /* The first three groups are the ledger filters behind the three principles. */
  var groups = [
    {
      id: 'G1', thesis: 'T1',
      de: 'Datenmodell & Source of Truth', en: 'Data model & source of truth',
      terms: ['nsot', 'i-doit', 'netbox', 'rest', 'data modeling', 'documentation']
    },
    {
      id: 'G2', thesis: 'T2',
      de: 'Automation mit Guardrails', en: 'Automation with guardrails',
      terms: ['ansible', 'git', 'yaml', 'python', 'powershell', 'jira service management', 'network platforms', 'aruba', 'hpe/h3c']
    },
    {
      id: 'G3', thesis: 'T3',
      de: 'Cloud, Linux & Betrieb', en: 'Cloud, Linux & operations',
      terms: ['aws', 'linux', 'docker', 'vagrant', 'foreman', 'prtg', 'graylog', 'eve-ng', 'gns3', 'virtualization', 'network design']
    },
    {
      id: 'G4', thesis: null,
      de: 'Aus früheren Stationen', en: 'From earlier stations',
      terms: ['php', 'symfony', 'magento', 'wordpress', 'microsoft 365']
    }
  ];

  /*
   * Wordings under which a station or case study names a technology in its own text.
   * Matching is literal and case-sensitive; a term without an entry here is only
   * linked through technology lists. Generic words ("Documentation") are left out on
   * purpose so the ledger cannot over-claim.
   */
  var mentions = {
    'aws': ['AWS'],
    'linux': ['Linux'],
    'docker': ['Docker'],
    'git': ['Git'],
    'ansible': ['Ansible'],
    'python': ['Python'],
    'powershell': ['PowerShell'],
    'jira service management': ['Jira Service Management'],
    'rest': ['REST'],
    'i-doit': ['i-doit'],
    'netbox': ['NetBox'],
    'nsot': { de: ['NSoT', 'Network Source of Truth', 'Source-of-Truth'], en: ['NSoT', 'Network Source of Truth', 'source-of-truth'] },
    'php': ['PHP'],
    'symfony': ['Symfony'],
    'magento': ['Magento'],
    'vagrant': ['Vagrant'],
    'microsoft 365': ['Microsoft 365'],
    'prtg': ['PRTG'],
    'graylog': ['Graylog'],
    'wordpress': ['WordPress'],
    'foreman': ['Foreman'],
    'eve-ng': ['EVE-NG'],
    'gns3': ['GNS3'],
    'yaml': ['YAML'],
    'aruba': ['Aruba'],
    'hpe/h3c': ['HPE/H3C']
  };

  /* ---- Folio 04: background, education, languages ------------------------------- */
  var background = {
    de: {
      text: [
        'Gelernt habe ich Anwendungsentwicklung. Über Webprojekte, E-Commerce, Online-Marketing-Automation, eine eigene Gründung und Systemadministration bin ich Schritt für Schritt in Infrastruktur und Automatisierung hineingewachsen.',
        'Aus dieser Zeit stammt mein Blick auf den Betrieb: Ein gutes System muss verständlich, wartbar und erklärbar sein. Es soll Deployments, Änderungen und Entscheidungen nachvollziehbarer machen.'
      ],
      drkTitle: 'Ehrenamt beim DRK Dortmund',
      drk: [
        'Neben meiner technischen Arbeit engagiere ich mich seit Juni 2025 beim Deutschen Roten Kreuz in Dortmund. Seit Dezember 2025 bin ich Sanitätshelfer und unterstütze Sanitätsdienste bei Fußballspielen, Festivals und Konzerten.',
        'Dabei geht es um Teamarbeit, ruhige Entscheidungen und praktische Hilfe vor Ort, wenn viele Dinge gleichzeitig passieren.'
      ],
      volunteering: 'Seit Juni 2025 freiwillig beim DRK Dortmund aktiv; seit Dezember 2025 als Sanitätshelfer bei Sanitätsdiensten rund um Fußballspiele, Festivals und Konzerte.',
      profile: 'DevOps Engineer für AWS Cloud, CI/CD, Kubernetes, Netzwerkautomatisierung, ITSM-Workflows und AI-gestütztes Engineering.',
      technical: 'Infrastruktur, Automatisierung und Betrieb mit klaren Datenmodellen, stabilen Workflows und wartbaren Systemen.',
      education: [
        { title: 'IHK-zertifizierter Fachinformatiker für Anwendungsentwicklung', institution: 'MyBOOM Internet GmbH', date: '2012 - 2015' },
        { title: 'IHK-zertifizierter Ausbilder für Fachinformatiker Systemintegration', institution: 'IHK Arnsberg', date: '2022' }
      ],
      languages: [
        { name: 'Deutsch', level: 'Muttersprache' },
        { name: 'Englisch', level: 'Verhandlungssicher' }
      ]
    },
    en: {
      text: [
        'I trained as an application developer. Through web projects, e-commerce, online marketing automation, founding my own company and systems administration, I grew into infrastructure and automation step by step.',
        'That path shaped how I look at operations: a good system has to be understandable, maintainable and explainable. It should make deployments, changes and decisions easier to follow.'
      ],
      drkTitle: 'Volunteering with DRK Dortmund',
      drk: [
        'Alongside my technical work, I have been volunteering with the German Red Cross in Dortmund since June 2025. Since December 2025, I have served as a medical assistant and support medical service teams at football matches, festivals and concerts.',
        'The work is about teamwork, calm decisions and practical help on site when many things are happening at once.'
      ],
      volunteering: 'Volunteering with the German Red Cross in Dortmund since June 2025; supporting medical service teams at football matches, festivals and concerts as a medical assistant since December 2025.',
      profile: 'DevOps Engineer for AWS Cloud, CI/CD, Kubernetes, network automation, ITSM workflows and AI-assisted engineering.',
      technical: 'Infrastructure, automation and operations built on traceable data models, stable workflows and maintainable systems.',
      education: [
        { title: 'Certified Specialist in Application Development', institution: 'MyBOOM Internet GmbH', date: '2012 - 2015' },
        { title: 'Certified Trainer for IT Specialists in Systems Integration', institution: 'IHK Arnsberg', date: '2022' }
      ],
      languages: [
        { name: 'German', level: 'Native' },
        { name: 'English', level: 'Professional working proficiency' }
      ]
    }
  };

  /* ---- Legal texts (paragraph blocks; `address` and `email` are rendered) ------ */
  var ADDRESS_FULL = { type: 'address', variant: 'full' };
  var ADDRESS_SHORT = { type: 'address', variant: 'short' };
  var ADDRESS_MAIL = { type: 'address', variant: 'full', email: true };

  var legal = {
    imprint: {
      de: {
        title: 'Impressum',
        lede: 'Angaben gemäß § 5 DDG und Kontaktinformationen.',
        sections: [
          { h: 'Angaben gemäß § 5 DDG', p: [ADDRESS_FULL] },
          { h: 'Kontakt', p: [{ type: 'email', label: 'E-Mail:' }] },
          { h: 'Verantwortlich für den Inhalt', p: ['Verantwortlich für journalistisch-redaktionelle Inhalte im Sinne von § 18 Abs. 2 MStV:', ADDRESS_SHORT] },
          { h: 'Verbraucherstreitbeilegung', p: ['Ich bin nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.'] },
          { h: 'Haftung für Inhalte', p: ['Die Inhalte dieser Website wurden mit Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte kann ich jedoch keine Gewähr übernehmen. Gesetzliche Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen bleiben unberührt.'] },
          { h: 'Haftung für Links', p: ['Diese Website enthält Links zu externen Websites Dritter, auf deren Inhalte ich keinen Einfluss habe. Für diese fremden Inhalte ist stets der jeweilige Anbieter oder Betreiber der verlinkten Seiten verantwortlich. Bei Bekanntwerden von Rechtsverletzungen entferne ich entsprechende Links.'] },
          { h: 'Urheberrecht', p: ['Die auf dieser Website erstellten Inhalte und Werke unterliegen dem deutschen Urheberrecht. Beiträge Dritter werden als solche gekennzeichnet. Jede Verwertung außerhalb der Grenzen des Urheberrechts bedarf der vorherigen Zustimmung des jeweiligen Rechteinhabers.'] }
        ]
      },
      en: {
        title: 'Legal Notice',
        lede: 'Provider information and contact details.',
        sections: [
          { h: 'Provider Information', p: [ADDRESS_FULL] },
          { h: 'Contact', p: [{ type: 'email', label: 'Email:' }] },
          { h: 'Responsible for Content', p: [{ type: 'address', variant: 'name' }] },
          { h: 'Dispute Resolution', p: ['I am neither obliged nor willing to participate in dispute resolution proceedings before a consumer arbitration board.'] },
          { h: 'Liability for Content', p: ['The contents of this website have been created with care. However, I cannot guarantee the accuracy, completeness or timeliness of the content.'] },
          { h: 'Liability for Links', p: ['This website contains links to external third-party websites over whose contents I have no control. The respective provider or operator is always responsible for the content of the linked pages.'] },
          { h: 'Copyright', p: ['The content and works created on this website are subject to German copyright law. Contributions by third parties are marked as such where applicable.'] }
        ]
      }
    },
    privacy: {
      de: {
        title: 'Datenschutzerklärung',
        lede: 'Hinweise zur Verarbeitung personenbezogener Daten auf dieser statischen Website.',
        intro: 'In dieser Datenschutzerklärung informiere ich darüber, welche personenbezogenen Daten beim Besuch dieser Website und bei einer Kontaktaufnahme verarbeitet werden.',
        sections: [
          { h: 'Verantwortlicher', p: [ADDRESS_MAIL] },
          { h: 'Grundsätze', p: ['Diese Website ist eine statische Astro-Seite. Ich binde keine externen Webfonts und keine eingebetteten Inhalte von Drittplattformen ein. Google Analytics wird nur geladen, wenn Sie zuvor über den Cookie-Hinweis in die Statistik-Verarbeitung eingewilligt haben.'] },
          { h: 'Hosting und Serverlogs', p: [
            'Beim Aufruf der Website werden technisch notwendige Daten verarbeitet, damit die Seite an Ihr Endgerät ausgeliefert werden kann. Dazu können insbesondere IP-Adresse, Datum und Uhrzeit des Abrufs, aufgerufene Datei, übertragene Datenmenge, Referrer-URL, Browser- und Betriebssysteminformationen sowie der anfragende Provider gehören.',
            'Die Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Mein berechtigtes Interesse liegt im sicheren, stabilen und effizienten Betrieb der Website. Soweit Hosting-Dienstleister oder Content-Delivery-Netzwerke eingesetzt werden, verarbeiten diese Daten im Rahmen der technischen Bereitstellung der Website.'
          ] },
          { h: 'Kontaktaufnahme', p: [
            'Wenn Sie mich per E-Mail kontaktieren, verarbeite ich die von Ihnen übermittelten Daten, insbesondere Ihre E-Mail-Adresse, den Inhalt der Nachricht und gegebenenfalls weitere von Ihnen angegebene Kontaktdaten. Die Verarbeitung erfolgt zur Bearbeitung der Anfrage auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Wenn die Anfrage auf den Abschluss oder die Durchführung eines Vertrags gerichtet ist, erfolgt die Verarbeitung zusätzlich auf Grundlage von Art. 6 Abs. 1 lit. b DSGVO.',
            'Wenn Sie das Kontaktformular nutzen, werden Name, E-Mail-Adresse, Organisation, Betreff, Nachricht, optional angehängte Dateien und technische Versanddaten verarbeitet, um die Anfrage an meine Kontaktadresse zu übermitteln. Für den technischen E-Mail-Versand wird Resend genutzt. Hochgeladene Dateien werden nicht dauerhaft auf dem Server gespeichert, sondern nur zur Weiterleitung der Anfrage verarbeitet. Bitte senden Sie keine sensiblen oder unnötigen Daten mit. Die Daten werden nicht für Newsletter, Tracking oder Werbung verwendet.'
          ] },
          { h: 'Cookies und lokale Speicherung', p: ['Diese Website speichert technisch notwendige lokale Einstellungen, insbesondere Ihre Cookie-Auswahl. Wenn Sie Statistik-Cookies ablehnen, wird Google Analytics nicht geladen und es werden keine Analytics-Cookies gesetzt. Wenn Sie Statistik-Cookies akzeptieren, kann Google Analytics Cookies wie `_ga` setzen, um wiederkehrende Besuche und Interaktionen statistisch auszuwerten.'] },
          { h: 'Google Analytics', p: [
            'Diese Website nutzt nach Ihrer Einwilligung Google Analytics 4, einen Webanalysedienst von Google. Anbieter ist Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland. Die Mess-ID lautet `G-W6T1TJ8W7N`.',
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
      },
      en: {
        title: 'Privacy Policy',
        lede: 'Information about the processing of personal data on this static website.',
        intro: 'This privacy policy explains which personal data is processed when you visit this website or get in touch with me.',
        sections: [
          { h: 'Controller', p: [ADDRESS_MAIL] },
          { h: 'General Principles', p: ['This website is a static Astro site. It does not load external webfonts or embedded third-party content. Google Analytics is only loaded if you explicitly consent to analytics via the cookie prompt.'] },
          { h: 'Hosting and Server Logs', p: ['When you access the website, technically necessary data may be processed so that the site can be delivered to your device. This may include IP address, date and time of access, requested file, amount of data transferred, referrer URL, browser and operating system information, and the requesting provider.'] },
          { h: 'Contact Requests', p: [
            'If you contact me by email, I process the data you provide, especially your email address, the content of the message and any additional contact details you include.',
            'If you use the contact form, name, email address, organization, subject, message and technical sending data are processed to forward the inquiry to my contact address. Resend is used for technical email delivery.'
          ] },
          { h: 'Cookies and Local Storage', p: ['This website stores technically necessary local settings, especially your cookie preference. If you reject analytics cookies, Google Analytics is not loaded and no analytics cookies are set.'] },
          { h: 'Google Analytics', p: [
            'After your consent, this website uses Google Analytics 4 provided by Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland. The measurement ID is `G-W6T1TJ8W7N`.',
            'Google Analytics is configured with Consent Mode. Before consent, analytics storage is disabled, the script is not loaded and no analytics events are sent.'
          ] },
          { h: 'Recipients of Personal Data', p: ['Personal data is not sold or shared for advertising purposes. Disclosure may take place where required for the technical provision of the website, handling an inquiry, fulfilling legal obligations or protecting legitimate interests.'] },
          { h: 'Retention Period', p: ['Personal data is stored only for as long as necessary for the respective purpose or as required by law.'] },
          { h: 'Your Rights', p: ['Subject to the applicable legal requirements, you have the right to access, rectification, erasure, restriction of processing, data portability and objection to certain processing activities.'] },
          { h: 'Changes to This Privacy Policy', p: ['This privacy policy will be updated when the website, the services used or the legal requirements change.'] },
          { h: 'Status', p: ['July 2026'] }
        ]
      }
    }
  };

  /* ---- Interface labels of this prototype -------------------------------------- */
  var ui = {
    de: {
      docTitle: 'Tedd Schreiner | Monografie',
      brandSub: 'Monografie',
      skip: 'Zum Inhalt springen',
      index: 'Index',
      indexOpen: 'Index der Monografie öffnen',
      indexTitle: 'Index',
      indexFolios: 'Folios',
      indexCases: 'Fallstudien',
      indexSheets: 'Blätter',
      langLabel: 'Sprache',
      langNames: { de: 'Deutsch', en: 'English' },
      themeToDark: 'Zum dunklen Farbschema wechseln',
      themeToLight: 'Zum hellen Farbschema wechseln',
      foliosNav: 'Folios der Monografie',
      folioWord: 'Folio',
      sheetsWord: 'Blätter',
      legalNames: { imprint: 'Impressum', privacy: 'Datenschutz' },
      figure: 'Abb.',
      close: 'Schließen',
      lensLabel: 'Lese-Modus',
      lens: {
        brief: { long: 'Kurzfassung 60s', desc: 'Das Wesentliche in etwa einer Minute: Kernaussagen, Stationen und Ergebnisse.' },
        full: { long: 'Volle Tiefe', desc: 'Alle Folios mit Begründung, Details und sämtlichen Technologien.' }
      },
      lensNote: 'Kurzfassung: Details sind eingeklappt, entfernt wurde nichts.',
      lensShowAll: 'Volle Tiefe anzeigen',
      units: {
        station: ['Station', 'Stationen'],
        caseStudy: ['Fallstudie', 'Fallstudien']
      },
      cover: {
        readCases: 'Fallstudien lesen',
        talk: 'Gespräch beginnen',
        colophon: 'Profil in drei Zeilen'
      },
      theses: {
        word: 'Grundsatz',
        evidence: 'Belege',
        readCase: 'Fallstudie: {title}',
        showLedger: 'Im Ledger: {group}'
      },
      cases: {
        word: 'Fallstudie',
        listLabel: 'Fallstudien',
        outcome: 'Ergebnis',
        read: 'Lesen',
        readAria: 'Fallstudie lesen: {title}',
        count: 'Fallstudie {n} von {total}',
        prev: 'Vorherige', next: 'Nächste',
        prevAria: 'Vorherige Fallstudie', nextAria: 'Nächste Fallstudie',
        keys: 'Pfeil links und rechts wechseln die Fallstudie, Esc schließt.',
        sections: {
          start: 'Ausgangslage',
          role: 'Mein Beitrag',
          constraints: 'Rahmenbedingungen',
          approach: 'Vorgehen',
          solution: 'Lösung',
          result: 'Ergebnis',
          lessons: 'Was ich daraus mitnehme',
          confidential: 'Vertraulichkeit'
        },
        technologies: 'Technologien',
        category: 'Kategorie',
        cta: 'Darüber sprechen'
      },
      ledger: {
        title: 'Technologie-Ledger',
        filterLabel: 'Ledger filtern',
        all: 'Alle',
        caption: 'Technologien, verknüpft mit Stationen und Fallstudien',
        colTech: 'Technologie',
        listed: 'in der Technologieliste',
        text: 'im Text genannt',
        none: 'nicht genannt',
        legendListed: 'In der Technologieliste geführt',
        legendText: 'Im Beschreibungstext genannt',
        briefHint: 'Die Kurzfassung zeigt die vier Felder. Ein Filter oder die volle Tiefe blendet die einzelnen Technologien ein.',
        method: 'Verknüpft ist nur, was die Stationen und Fallstudien selbst nennen. S1 bis S5 sind die Stationen rechts, C1 bis C3 die Fallstudien aus Folio 03.',
        also: 'Kubernetes, GitHub Actions, GitLab CI und Jenkins gehören ebenfalls zu meiner Praxis. Sie haben hier keine Zeile, weil keine Station sie einzeln ausweist.',
        keys: 'Pfeiltasten wechseln die Zeile, Enter wählt aus, Esc hebt die Auswahl auf.',
        select: '{label} im Ledger auswählen',
        evidenceFor: 'Belege für {label}',
        clear: 'Auswahl aufheben',
        barLabel: 'Auswahl im Ledger',
        barShow: 'Im Ledger zeigen',
        filterWord: 'Filter',
        matchListed: 'Technologieliste: {terms}',
        matchNamed: 'Im Text genannt: {terms}',
        matchQuote: 'Im Text: {quote}'
      },
      career: {
        stationsTitle: 'Fünf Stationen',
        timelineLabel: 'Zeitachse der Stationen',
        timelineNote: 'Jede Zeile führt zur Station. Überlappende Balken sind parallele Tätigkeiten.',
        present: 'heute',
        highlights: 'Schwerpunkte der Station',
        technologies: 'Technologien',
        logoOf: 'Logo von {company}',
        background: 'Hintergrund',
        education: 'Ausbildung',
        languages: 'Sprachen',
        educationLanguages: 'Ausbildung & Sprachen',
        cvTitle: 'Lebenslauf',
        cvText: 'Der Lebenslauf ist als A4-Blatt gesetzt. Ein Klick öffnet den Druckdialog; dort lässt er sich auch als PDF sichern.',
        printCv: 'CV drucken oder als PDF sichern',
        viewCv: 'CV-Blatt ansehen'
      },
      cv: {
        sheet: 'CV-Blatt',
        title: 'Lebenslauf',
        profile: 'Profil',
        experience: 'Berufserfahrung',
        cases: 'Fallstudien',
        education: 'Ausbildung',
        languages: 'Sprachen',
        volunteering: 'Ehrenamt',
        more: 'Weitere Angaben',
        print: 'Drucken oder als PDF sichern'
      },
      contact: {
        direct: 'Direkt per E-Mail',
        copyEmail: 'Adresse kopieren',
        copied: 'Kopiert',
        copyFailed: 'Kopieren nicht möglich',
        profiles: 'Profile',
        composerTitle: 'Nachricht vorschreiben',
        composerNote: 'Diese Seite sendet nichts. Die Vorschau entsteht nur in Ihrem Browser; den Versand übernimmt Ihr Mail-Programm.',
        name: 'Ihr Name',
        topic: 'Worum geht es?',
        topicPlaceholder: 'z. B. Netzwerkautomatisierung im Team',
        message: 'Ihre Nachricht',
        optional: 'optional',
        counter: '{n} von {max} Zeichen',
        previewTitle: 'Vorschau',
        to: 'An',
        subject: 'Betreff',
        defaultSubject: 'Gespräch über Infrastruktur und Automatisierung',
        greeting: 'Hallo Herr Schreiner,',
        emptyBody: 'Ihre Nachricht erscheint hier, sobald Sie tippen.',
        closing: 'Viele Grüße',
        openMail: 'Im Mail-Programm öffnen',
        copyText: 'Text kopieren'
      },
      legalNote: 'Dieser Text entspricht der Erklärung der Live-Website teddschreiner.de. Der Prototyp selbst lädt kein Analytics und setzt keine Cookies; er merkt sich nur Sprache, Farbschema und Lese-Modus im lokalen Speicher des Browsers.',
      footer: {
        colophon: 'Kolophon',
        folios: 'Folios',
        legal: 'Rechtliches',
        profiles: 'Profile',
        prototype: 'Prototyp 1, Swiss Editorial Monograph. Alle Inhalte stammen aus dem Repository von teddschreiner.de; diese Seite sendet keine Daten.',
        top: 'Zum Anfang'
      }
    },
    en: {
      docTitle: 'Tedd Schreiner | Monograph',
      brandSub: 'Monograph',
      skip: 'Skip to content',
      index: 'Index',
      indexOpen: 'Open the index of the monograph',
      indexTitle: 'Index',
      indexFolios: 'Folios',
      indexCases: 'Case studies',
      indexSheets: 'Sheets',
      langLabel: 'Language',
      langNames: { de: 'Deutsch', en: 'English' },
      themeToDark: 'Switch to dark colour scheme',
      themeToLight: 'Switch to light colour scheme',
      foliosNav: 'Folios of the monograph',
      folioWord: 'Folio',
      sheetsWord: 'Sheets',
      legalNames: { imprint: 'Legal notice', privacy: 'Privacy' },
      figure: 'Fig.',
      close: 'Close',
      lensLabel: 'Reading lens',
      lens: {
        brief: { long: '60s Brief', desc: 'The essentials in about a minute: key statements, stations and outcomes.' },
        full: { long: 'Full Depth', desc: 'Every folio with reasoning, details and all technologies.' }
      },
      lensNote: 'Brief version: details are folded away, nothing has been removed.',
      lensShowAll: 'Show full depth',
      units: {
        station: ['station', 'stations'],
        caseStudy: ['case study', 'case studies']
      },
      cover: {
        readCases: 'Read the case studies',
        talk: 'Start a conversation',
        colophon: 'Profile in three lines'
      },
      theses: {
        word: 'Principle',
        evidence: 'Evidence',
        readCase: 'Case study: {title}',
        showLedger: 'In the ledger: {group}'
      },
      cases: {
        word: 'Case study',
        listLabel: 'Case studies',
        outcome: 'Outcome',
        read: 'Read',
        readAria: 'Read the case study: {title}',
        count: 'Case study {n} of {total}',
        prev: 'Previous', next: 'Next',
        prevAria: 'Previous case study', nextAria: 'Next case study',
        keys: 'Left and right arrows change the case study, Esc closes.',
        sections: {
          start: 'Starting point',
          role: 'My part',
          constraints: 'Constraints',
          approach: 'Approach',
          solution: 'Solution',
          result: 'Outcome',
          lessons: 'What I took away',
          confidential: 'Confidentiality'
        },
        technologies: 'Technologies',
        category: 'Category',
        cta: 'Talk about this'
      },
      ledger: {
        title: 'Technology ledger',
        filterLabel: 'Filter the ledger',
        all: 'All',
        caption: 'Technologies, linked to stations and case studies',
        colTech: 'Technology',
        listed: 'in the technology list',
        text: 'named in the text',
        none: 'not named',
        legendListed: 'Carried in the technology list',
        legendText: 'Named in the descriptive text',
        briefHint: 'The brief version shows the four fields. A filter or full depth reveals the individual technologies.',
        method: 'Only what the stations and case studies name themselves is linked. S1 to S5 are the stations on the right, C1 to C3 the case studies from folio 03.',
        also: 'Kubernetes, GitHub Actions, GitLab CI and Jenkins are part of my practice as well. They have no row here because no station lists them individually.',
        keys: 'Arrow keys change the row, Enter selects, Esc clears the selection.',
        select: 'Select {label} in the ledger',
        evidenceFor: 'Evidence for {label}',
        clear: 'Clear selection',
        barLabel: 'Ledger selection',
        barShow: 'Show in ledger',
        filterWord: 'Filter',
        matchListed: 'Technology list: {terms}',
        matchNamed: 'Named in the text: {terms}',
        matchQuote: 'In the text: {quote}'
      },
      career: {
        stationsTitle: 'Five stations',
        timelineLabel: 'Timeline of career stations',
        timelineNote: 'Each row leads to its station. Overlapping bars are roles held in parallel.',
        present: 'present',
        highlights: 'Highlights of the station',
        technologies: 'Technologies',
        logoOf: 'Logo of {company}',
        background: 'Background',
        education: 'Education',
        languages: 'Languages',
        educationLanguages: 'Education & languages',
        cvTitle: 'Curriculum vitae',
        cvText: 'The CV is set as an A4 sheet. One click opens the print dialog, where it can also be saved as a PDF.',
        printCv: 'Print the CV or save it as PDF',
        viewCv: 'View the CV sheet'
      },
      cv: {
        sheet: 'CV sheet',
        title: 'Curriculum Vitae',
        profile: 'Profile',
        experience: 'Professional experience',
        cases: 'Case studies',
        education: 'Education',
        languages: 'Languages',
        volunteering: 'Volunteering',
        more: 'Further details',
        print: 'Print or save as PDF'
      },
      contact: {
        direct: 'Directly by email',
        copyEmail: 'Copy address',
        copied: 'Copied',
        copyFailed: 'Copying is not available',
        profiles: 'Profiles',
        composerTitle: 'Draft a message',
        composerNote: 'This page sends nothing. The preview only exists in your browser; your mail client does the sending.',
        name: 'Your name',
        topic: 'What is it about?',
        topicPlaceholder: 'e.g. network automation in our team',
        message: 'Your message',
        optional: 'optional',
        counter: '{n} of {max} characters',
        previewTitle: 'Preview',
        to: 'To',
        subject: 'Subject',
        defaultSubject: 'A conversation about infrastructure and automation',
        greeting: 'Hi Tedd,',
        emptyBody: 'Your message appears here as soon as you type.',
        closing: 'Best regards',
        openMail: 'Open in mail client',
        copyText: 'Copy text'
      },
      legalNote: 'This text matches the statement of the live website teddschreiner.de. The prototype itself loads no analytics and sets no cookies; it only remembers language, colour scheme and reading lens in the local storage of the browser.',
      footer: {
        colophon: 'Colophon',
        folios: 'Folios',
        legal: 'Legal',
        profiles: 'Profiles',
        prototype: 'Prototype 1, Swiss Editorial Monograph. All content comes from the teddschreiner.de repository; this page sends no data.',
        top: 'Back to top'
      }
    }
  };

  window.MONOGRAPH = {
    site: site,
    images: images,
    folios: folios,
    cover: cover,
    theses: theses,
    stations: stations,
    cases: cases,
    techAliases: techAliases,
    terms: terms,
    groups: groups,
    mentions: mentions,
    background: background,
    legal: legal,
    ui: ui
  };
})();
