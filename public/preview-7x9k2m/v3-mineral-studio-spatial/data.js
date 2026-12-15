/*
 * Prototype 3 "Mineral Studio" — content model for the single-page bento portfolio.
 *
 * Verified facts (site, images, experience, education, languages, legal) are carried over
 * unchanged from the repository sources:
 *   src/lib/site.ts, src/content/experience/*.json, src/content/projects/{de,en}/*.mdx,
 *   src/components/views/*.astro, src/pages/{impressum,datenschutz}.astro
 * The page copy around them is rewritten in first person. It restates those facts and adds
 * none: no metrics, client names, testimonials or credentials.
 *
 * Classic script (no modules) so the prototype also runs from file://.
 */
(function (global) {
  'use strict';

  var IMG = '/images/';
  var L = function (de, en) {
    return { de: de, en: en };
  };

  /* ------------------------------------------------------------------ site */

  var site = {
    name: 'Tedd Schreiner',
    domain: 'teddschreiner.de',
    url: 'https://teddschreiner.de',
    email: 'info@teddschreiner.de',
    address: { street: 'Nordring 56', postalCode: '59929', city: 'Brilon', country: 'Deutschland' },
    social: [
      { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/teddschreiner/' },
      { id: 'xing', label: 'Xing', href: 'https://www.xing.com/profile/Tedd_Schreiner' },
      { id: 'github', label: 'GitHub', href: 'https://github.com/tschreiner' }
    ],
    title: L(
      'Tedd Schreiner | DevOps Engineer für AWS Cloud, Automation & AI-assisted Software Engineering',
      'Tedd Schreiner | DevOps Engineer for AWS Cloud, Automation & AI-assisted Software Engineering'
    ),
    description: L(
      'Tedd Schreiner ist DevOps Engineer mit Fokus auf AWS Cloud, CI/CD, Kubernetes, Infrastrukturautomatisierung, Netzwerkautomatisierung, ITSM-Prozesse und AI-assisted Software Engineering.',
      'Tedd Schreiner is a DevOps Engineer focused on AWS Cloud, CI/CD, Kubernetes, infrastructure automation, network automation, ITSM workflows and AI-assisted software engineering.'
    ),
    jobTitle: L(
      'DevOps Engineer für AWS Cloud, Automation und AI-assisted Software Engineering',
      'DevOps Engineer for AWS Cloud, Automation and AI-assisted Software Engineering'
    )
  };

  var images = {
    hero: {
      src: IMG + 'tedd-schreiner-hero.jpg',
      width: 1600,
      height: 1600,
      alt: L('Portrait von Tedd Schreiner auf einer Treppe', 'Portrait of Tedd Schreiner on a staircase')
    },
    profile: {
      src: IMG + 'profile.jpg',
      width: 1200,
      height: 1223,
      alt: L('Portrait von Tedd Schreiner', 'Portrait of Tedd Schreiner')
    },
    drk: {
      src: IMG + 'drk-engagement.jpg',
      width: 1122,
      height: 1402,
      alt: L(
        'Tedd Schreiner in DRK-Einsatzkleidung vor einem Einsatzfahrzeug',
        'Tedd Schreiner wearing German Red Cross gear in front of an emergency vehicle'
      )
    }
  };

  /* ------------------------------------------------------------ experience */

  var LOGO = IMG + 'logos/';

  var experience = [
    {
      key: 'eos-devops',
      company: 'EOS Technology Solutions GmbH',
      short: 'EOS Technology Solutions',
      location: 'Hamburg',
      start: '2022-09',
      end: null,
      current: true,
      logo: { src: LOGO + 'eos-technology-solutions.svg', alt: 'EOS Logo', plate: 'light', width: 120, height: 45 },
      role: L('DevOps Engineer', 'DevOps Engineer'),
      summary: L(
        'Aktuelle Rolle mit Schwerpunkt auf Netzwerkautomatisierung, Source-of-Truth-Daten, Linux-Automation und technischem Betrieb.',
        'Current role focused on network automation, source-of-truth data, Linux automation and operational engineering.'
      ),
      highlights: L(
        [
          'Netzwerkautomatisierung mit Ansible, REST und herstellerspezifischen Netzwerkplattformen.',
          'Aufbau und Pflege einer Network Source of Truth mit i-doit als Grundlage für Betrieb, Dokumentation und Automatisierung.',
          'Linux-Systemadministration und Automatisierung mit AlmaLinux, Foreman und Ansible.',
          'Virtual Network Lab für Topologieverständnis, Tests und reproduzierbare Szenarien.'
        ],
        [
          'Network automation with Ansible, REST and vendor-specific network platforms.',
          'Building and maintaining a Network Source of Truth with i-doit as a foundation for operations, documentation and automation.',
          'Linux system administration and automation with AlmaLinux, Foreman and Ansible.',
          'Virtual network lab for topology understanding, testing and reproducible scenarios.'
        ]
      ),
      technologies: L(
        ['Ansible', 'i-doit', 'REST APIs', 'Netzwerkplattformen', 'AlmaLinux', 'Foreman', 'EVE-NG', 'GNS3'],
        ['Ansible', 'i-doit', 'REST APIs', 'Network Platforms', 'AlmaLinux', 'Foreman', 'EVE-NG', 'GNS3']
      )
    },
    {
      key: 'wunschgutschein-it',
      company: 'Wunschgutschein GmbH',
      short: 'Wunschgutschein',
      location: 'Brilon',
      start: '2020-01',
      end: '2022-08',
      current: false,
      logo: { src: LOGO + 'wunschgutschein.png', alt: 'Wunschgutschein Logo', plate: 'light', width: 48, height: 48 },
      role: L('IT-Systemadministrator', 'IT Systems Administrator'),
      summary: L(
        'Breite Infrastrukturrolle in einem wachsenden Umfeld mit Fokus auf Modernisierung, ITSM, Monitoring und Automatisierung.',
        'Broad infrastructure role in a growing environment with focus on modernization, ITSM, monitoring and automation.'
      ),
      highlights: L(
        [
          'Modernisierung von Netzwerk-, Server-, Datenbank- und Monitoring-Systemen.',
          'Einführung von Microsoft 365 und Endpoint-Management-Prozessen.',
          'Automatisierung von ITSM-Abläufen mit Jira Service Management, PowerShell und CI-Workflows.',
          'Aufbau von IPAM- und Automatisierungsgrundlagen mit NetBox, REST, Ansible und NAPALM.'
        ],
        [
          'Modernization of network, server, database and monitoring systems.',
          'Introduction of Microsoft 365 and endpoint management processes.',
          'Automation of ITSM workflows with Jira Service Management, PowerShell and CI workflows.',
          'Building IPAM and automation foundations with NetBox, REST, Ansible and NAPALM.'
        ]
      ),
      technologies: L(
        ['Microsoft 365', 'PowerShell', 'Ansible', 'NetBox', 'Jira Service Management', 'PRTG', 'Graylog', 'Docker'],
        ['Microsoft 365', 'PowerShell', 'Ansible', 'NetBox', 'Jira Service Management', 'PRTG', 'Graylog', 'Docker']
      )
    },
    {
      key: 'hammelsprung-automation',
      company: 'HAMMELSPRUNG GmbH',
      short: 'HAMMELSPRUNG',
      location: 'Brilon',
      start: '2018-09',
      end: '2019-12',
      current: false,
      /* The HAMMELSPRUNG mark is white on transparent, so it always sits on a dark plate. */
      logo: { src: LOGO + 'hammelsprung.png', alt: 'HAMMELSPRUNG Logo', plate: 'dark', width: 760, height: 75 },
      role: L('Head of Online Marketing', 'Head of Online Marketing'),
      summary: L(
        'Verbindung aus Kampagnenautomation, Webprojekten und Verantwortung für On-Premise- sowie Cloud-Infrastruktur.',
        'Combination of campaign automation, web projects and responsibility for on-premise and cloud infrastructure.'
      ),
      highlights: L(
        [
          'Automatisierte Auswertung von Kampagnen-KPIs mit Python und APIs.',
          'Deployment-Prozesse für Landing Pages und Nischenseiten mit Ansible und Docker.',
          'Betrieb von Cloud- und On-Premise-Systemen für interne und externe Webprojekte.'
        ],
        [
          'Automated evaluation of campaign KPIs with Python and APIs.',
          'Deployment workflows for landing pages and niche sites with Ansible and Docker.',
          'Operating cloud and on-premise systems for internal and external web projects.'
        ]
      ),
      technologies: L(
        ['Python', 'REST', 'Ansible', 'Docker', 'AWS', 'WordPress'],
        ['Python', 'REST', 'Ansible', 'Docker', 'AWS', 'WordPress']
      )
    },
    {
      key: 'maxconvert-founder',
      company: 'maxconvert UG (haftungsbeschränkt)',
      short: 'maxconvert',
      location: 'Brilon',
      start: '2017-08',
      end: '2019-07',
      current: false,
      logo: { src: LOGO + 'maxconvert.svg', alt: 'maxconvert Logo', plate: 'light', width: 120, height: 30 },
      role: L('Gründer und Softwareentwickler', 'Founder and Software Developer'),
      summary: L(
        'Selbstständige Arbeit an Webprojekten, Linux-Systemen und automatisierten Entwicklungs- und Betriebsumgebungen.',
        'Independent work on web projects, Linux systems and automated development and operations environments.'
      ),
      highlights: L(
        [
          'Administration von Linux-Systemen und AWS-basierten Umgebungen.',
          'Aufbau von Development-, Staging- und Produktionsabläufen mit Vagrant, Docker und Ansible.',
          'Umsetzung eigener Kunden- und Produktprojekte als Gründer.'
        ],
        [
          'Administration of Linux systems and AWS-based environments.',
          'Building development, staging and production workflows with Vagrant, Docker and Ansible.',
          'Implementing own client and product projects as founder.'
        ]
      ),
      technologies: L(
        ['PHP', 'Symfony', 'Docker', 'Ansible', 'AWS', 'Linux'],
        ['PHP', 'Symfony', 'Docker', 'Ansible', 'AWS', 'Linux']
      )
    },
    {
      key: 'myboom-developer',
      company: 'MyBOOM Internet GmbH',
      short: 'MyBOOM Internet',
      location: 'Bottrop',
      start: '2015-07',
      end: '2018-08',
      current: false,
      logo: { src: LOGO + 'myboom.png', alt: 'MYBOOM Logo', plate: 'light', width: 520, height: 85 },
      role: L('Software Developer', 'Software Developer'),
      summary: L(
        'Entwicklung von Webanwendungen, Shop-Erweiterungen und Integrationen im angestellten E-Commerce-Umfeld.',
        'Development of web applications, shop extensions and integrations in an employed e-commerce environment.'
      ),
      highlights: L(
        [
          'Entwicklung von Webanwendungen, Shop-Erweiterungen und Integrationen.',
          'Einsatz von PHP, Symfony und Magento in produktiven Shop-Projekten.',
          'Mitwirkung an Development- und Staging-Umgebungen mit Vagrant und Docker.'
        ],
        [
          'Development of web applications, shop extensions and integrations.',
          'Use of PHP, Symfony and Magento in production shop projects.',
          'Contribution to development and staging environments with Vagrant and Docker.'
        ]
      ),
      technologies: L(
        ['PHP', 'Symfony', 'Magento', 'Docker', 'Vagrant'],
        ['PHP', 'Symfony', 'Magento', 'Docker', 'Vagrant']
      )
    }
  ];

  var education = L(
    [
      {
        title: 'IHK-zertifizierter Fachinformatiker für Anwendungsentwicklung',
        institution: 'MyBOOM Internet GmbH',
        date: '2012 - 2015'
      },
      {
        title: 'IHK-zertifizierter Ausbilder für Fachinformatiker Systemintegration',
        institution: 'IHK Arnsberg',
        date: '2022'
      }
    ],
    [
      {
        title: 'Certified Specialist in Application Development',
        institution: 'MyBOOM Internet GmbH',
        date: '2012 - 2015'
      },
      {
        title: 'Certified Trainer for IT Specialists in Systems Integration',
        institution: 'IHK Arnsberg',
        date: '2022'
      }
    ]
  );

  var languages = L(
    [
      { name: 'Deutsch', level: 'Muttersprache' },
      { name: 'Englisch', level: 'Verhandlungssicher' }
    ],
    [
      { name: 'German', level: 'Native' },
      { name: 'English', level: 'Professional working proficiency' }
    ]
  );

  /* One first-person line per station; the highlights above stay in the wording of the CV. */
  var stationNotes = {
    'eos-devops': L(
      'Meine aktuelle Rolle: Netzwerkautomatisierung, Source-of-Truth-Daten, Linux-Automation und technischer Betrieb.',
      'My current role: network automation, source-of-truth data, Linux automation and operational engineering.'
    ),
    'wunschgutschein-it': L(
      'Eine breite Infrastrukturrolle in einem wachsenden Umfeld: Modernisierung, ITSM, Monitoring und Automatisierung.',
      'A broad infrastructure role in a growing environment: modernization, ITSM, monitoring and automation.'
    ),
    'hammelsprung-automation': L(
      'Kampagnenautomation, Webprojekte und die Verantwortung für On-Premise- und Cloud-Infrastruktur in einer Rolle.',
      'Campaign automation, web projects and responsibility for on-premise and cloud infrastructure in one role.'
    ),
    'maxconvert-founder': L(
      'Selbstständige Arbeit an Webprojekten, Linux-Systemen und automatisierten Entwicklungs- und Betriebsumgebungen.',
      'Independent work on web projects, Linux systems and automated development and operations environments.'
    ),
    'myboom-developer': L(
      'Webanwendungen, Shop-Erweiterungen und Integrationen im E-Commerce – mein Einstieg als Softwareentwickler.',
      'Web applications, shop extensions and integrations in e-commerce – my start as a software developer.'
    )
  };

  /* ------------------------------------------------------------------ hero */

  var hero = {
    eyebrow: L('Tedd Schreiner · DevOps Engineer', 'Tedd Schreiner · DevOps Engineer'),
    /* Two set lines; 43 and 36 characters. */
    title: L(['Infrastruktur, die im', 'Betrieb ruhig bleibt.'], ['Systems that stay', 'calm in production.']),
    intro: L(
      'Ich bin DevOps Engineer und arbeite an AWS-Infrastruktur, CI/CD-Workflows und Automatisierung – vom Software-Deployment über ITSM-Abläufe bis in den Netzwerkbetrieb. Mich interessieren Systeme, in denen gute Daten, klare Abläufe und ruhiger Betrieb zusammenkommen.',
      'I am a DevOps Engineer working on AWS infrastructure, CI/CD workflows and automation – from software deployments through ITSM workflows to network operations. I care about systems where good data, clear workflows and calm operations come together.'
    ),
    primary: L('Fallstudien ansehen', 'Read the field studies'),
    secondary: L('Kontakt aufnehmen', 'Get in touch'),
    caption: L('Tedd Schreiner, DevOps Engineer', 'Tedd Schreiner, DevOps Engineer'),
    signature: [
      { label: L('Rolle', 'Role'), value: L('DevOps Engineer, seit 2022', 'DevOps Engineer since 2022') },
      { label: L('Kern-Stack', 'Core stack'), value: L('AWS · Linux · Ansible · CI/CD', 'AWS · Linux · Ansible · CI/CD') },
      {
        label: L('Prinzip', 'Principle'),
        value: L('Erst verstehen, dann automatisieren', 'Understand first, then automate')
      }
    ]
  };

  /* --------------------------------------------------------------- systems
   * Five fields of work, each cut from one material.
   * stations: career stations that document the field, with the index of the highlight that is
   *   quoted verbatim as proof. cases: matching case studies by slug.
   * A field without a station or case study says so instead of implying proof.
   */
  var systemsIntro = {
    title: L('Fünf Materialien, ein Fundament.', 'Five materials, one foundation.'),
    text: L(
      'Jede Platte steht für ein Arbeitsfeld. Ein Klick zeigt, welche Stationen und Fallstudien es belegen.',
      'Each slab stands for one field of work. A click shows which stations and field studies back it.'
    )
  };

  var systems = [
    {
      id: 'aws',
      material: 'basalt',
      materialName: L('Basalt', 'Basalt'),
      title: 'AWS & Linux',
      text: L(
        'Linux-Administration und AWS-basierte Umgebungen – reproduzierbar aufgebaut, mit Ansible automatisiert und im Betrieb nachvollziehbar.',
        'Linux administration and AWS-based environments – built reproducibly, automated with Ansible and easy to follow once they are in operation.'
      ),
      stack: ['AWS', 'Linux', 'Docker', 'Kubernetes'],
      stations: [
        { key: 'eos-devops', highlight: 2 },
        { key: 'hammelsprung-automation', highlight: 2 },
        { key: 'maxconvert-founder', highlight: 0 }
      ],
      cases: []
    },
    {
      id: 'cicd',
      material: 'travertine',
      materialName: L('Travertin', 'Travertine'),
      title: 'CI/CD & Delivery',
      text: L(
        'Build- und Release-Abläufe, die sich prüfen lassen: von Development über Staging bis Produktion, mit klaren Übergaben statt Handarbeit.',
        'Build and release flows you can verify: from development through staging to production, with clean handoffs instead of manual steps along the way.'
      ),
      stack: ['GitHub Actions', 'GitLab CI', 'Jenkins', 'Git'],
      stations: [
        { key: 'wunschgutschein-it', highlight: 2 },
        { key: 'hammelsprung-automation', highlight: 1 },
        { key: 'maxconvert-founder', highlight: 1 },
        { key: 'myboom-developer', highlight: 2 }
      ],
      cases: ['network-automation-ansible']
    },
    {
      id: 'itsm',
      material: 'porcelain',
      materialName: L('Porzellan', 'Porcelain'),
      title: 'Automation & ITSM',
      text: L(
        'ITSM- und Betriebsabläufe, die ich mit Skripten und APIs automatisiere.',
        'ITSM and operations workflows that I automate with scripts and APIs.'
      ),
      stack: ['Ansible', 'Python', 'PowerShell', 'Jira Service Management', 'REST APIs'],
      stations: [
        { key: 'eos-devops', highlight: 2 },
        { key: 'wunschgutschein-it', highlight: 2 },
        { key: 'hammelsprung-automation', highlight: 0 }
      ],
      cases: ['network-automation-ansible']
    },
    {
      id: 'network',
      material: 'pine',
      materialName: L('Kiefer', 'Pine'),
      title: 'Network & NSoT',
      text: L(
        'Netzwerkdaten als Source of Truth – und Automation, die darauf aufbaut.',
        'Network data as a source of truth – and automation that builds on it.'
      ),
      stack: ['Ansible', 'i-doit', 'NetBox', 'NSoT', 'REST APIs'],
      stations: [
        { key: 'eos-devops', highlight: 1 },
        { key: 'wunschgutschein-it', highlight: 3 }
      ],
      cases: ['network-source-of-truth-idoit', 'network-automation-ansible', 'virtual-network-lab']
    },
    {
      id: 'ai',
      material: 'bronze',
      materialName: L('Bronze', 'Bronze'),
      title: 'AI Workflows',
      text: L(
        'AI-gestützte Entwicklung, Analyse und Code Review im täglichen Engineering.',
        'AI-assisted development, analysis and code review in day-to-day engineering.'
      ),
      stack: ['AI-assisted Development', 'AI Workflows', 'Code Review', 'Developer Tooling'],
      stations: [],
      cases: [],
      note: L(
        'AI-Workflows gehören zu meinem Engineering-Alltag: beim Entwickeln, bei der Analyse von Systemen und im Code Review. Eine eigene Station oder Fallstudie gibt es dazu auf dieser Seite nicht. Deshalb steht hier bewusst kein Beleg, sondern nur diese Einordnung.',
        'AI workflows are part of my day-to-day engineering: when developing, when analyzing systems and in code review. There is no dedicated station or field study for them on this page. So this strip deliberately shows no proof, only this note.'
      )
    }
  ];

  /* ----------------------------------------------------------------- cases
   * The three anonymized case studies. Facts follow src/content/projects; the wording is first
   * person. question: the engineering decision the case was about, in one sentence.
   * steps: Ausgangslage, Rahmen, Umsetzung, Learnings — each { paragraphs, points }.
   */
  var casesIntro = {
    title: L('Drei Fragen aus dem Betrieb.', 'Three questions from operations.'),
    text: L(
      'Drei bewusst anonymisierte Fallstudien. Jede beginnt mit der Entscheidung, um die es eigentlich ging.',
      'Three deliberately anonymized field studies. Each starts with the decision it was really about.'
    ),
    steps: L(['Ausgangslage', 'Rahmen', 'Umsetzung', 'Learnings'], ['Context', 'Constraints', 'Build', 'Learnings'])
  };

  var cases = [
    {
      slug: 'network-automation-ansible',
      glyph: 'steps',
      material: 'travertine',
      category: 'Automation',
      technologies: L(
        ['Ansible', 'REST', 'YAML', 'Git', 'Aruba', 'HPE/H3C'],
        ['Ansible', 'REST', 'YAML', 'Git', 'Aruba', 'HPE/H3C']
      ),
      title: L('Netzwerkautomatisierung mit Ansible', 'Network Automation with Ansible'),
      question: L(
        'Wie automatisiert man Netzwerkänderungen, ohne das Risiko gleich mitzuautomatisieren?',
        'How do you automate network changes without automating the risk along with them?'
      ),
      description: L(
        'Wiederholbare Netzwerkänderungen und Abfragen mit Ansible, REST-Schnittstellen und strukturierten Inventardaten.',
        'Repeatable network changes and queries with Ansible, REST interfaces and structured inventory data.'
      ),
      confidential: L(
        'Konkrete Gerätedetails, nicht öffentliche Abläufe und produktive Änderungsinhalte sind abstrahiert.',
        'Specific device details, non-public workflows and production change contents are abstracted.'
      ),
      steps: L(
        [
          {
            paragraphs: [
              'Manuelle Netzwerkänderungen und wiederkehrende Abfragen sind fehleranfällig, schwer vergleichbar und oft nur begrenzt nachvollziehbar. Dazu kommt: Netzwerkgeräte verhalten sich anders als Server und brauchen vorsichtigere Guardrails.',
              'Das Projekt lag mitten im operativen Netzwerkbetrieb. Wiederkehrende Tätigkeiten sollten reproduzierbarer werden – ohne produktive Änderungen unnötig zu beschleunigen oder Risiken zu verschleiern.'
            ],
            points: []
          },
          {
            paragraphs: [],
            points: [
              'Produktive Netzwerkänderungen brauchen vorsichtige Ausführung, klare Eingaben und eine nachvollziehbare Trennung von Abfrage, Prüfung und Änderung.',
              'Hersteller- und Plattformunterschiede mussten ins Design, ohne die Abläufe unnötig zu verkomplizieren.',
              'Inventardaten mussten plausibel sein, bevor ich sie nutze; fehlerhafte Eingaben durften nicht stillschweigend in Änderungen münden.',
              'Die Automatisierung sollte schrittweise wachsen und keine Big-Bang-Umstellung bestehender Betriebsabläufe erzwingen.'
            ]
          },
          {
            paragraphs: [
              'Ich habe die Automatisierungslogik strukturiert: Aufgaben in kleine, prüfbare Schritte zerlegt, Inventardaten als Eingabe nutzbar gemacht und die Abläufe mit Ansible und REST-Schnittstellen lesbar gehalten.'
            ],
            points: [
              'Zuerst habe ich wiederkehrende Aufgaben nach Risiko und Wiederholbarkeit sortiert, damit die geeigneten Abläufe zuerst automatisiert werden.',
              'Playbooks und Schnittstellenaufrufe habe ich bewusst klein gehalten, damit Eingaben, erwartete Zustände und Ergebnisse prüfbar bleiben.',
              'Validierung und Lesbarkeit habe ich als Teil der Umsetzung behandelt, nicht als nachträgliche Dokumentation.',
              'Jeden Ablauf habe ich mit der Betriebsrealität abgeglichen: Was lässt sich sicher standardisieren, was braucht weiterhin eine bewusste Prüfung?'
            ]
          },
          {
            paragraphs: [
              'Die Abläufe wurden stärker standardisiert, manuelle Wiederholung ging zurück. Vor allem entstand eine bessere Grundlage für dokumentierte, prüfbare Netzwerkänderungen.'
            ],
            points: [
              'Netzwerkautomation braucht Validierung an den Eingaben und an den erwarteten Zuständen, nicht nur ein ausführbares Playbook.',
              'Vendor-Eigenheiten gehören früh ins Design, damit sie nicht als schwer wartbare Sonderfälle wachsen.',
              'Kleine, klar benannte Playbooks sind im Betrieb oft wertvoller als ein großer Alleskönner.'
            ]
          }
        ],
        [
          {
            paragraphs: [
              'Manual network changes and recurring queries are error-prone, hard to compare and often only partly traceable. On top of that, network devices behave differently from servers and need more cautious guardrails.',
              'The project sat right inside day-to-day network operations. Recurring tasks needed to become more reproducible – without rushing production changes or hiding risk.'
            ],
            points: []
          },
          {
            paragraphs: [],
            points: [
              'Production network changes need cautious execution, clear inputs and a traceable separation between query, validation and change.',
              'Vendor and platform differences had to be part of the design without making the workflows needlessly complex.',
              'Inventory data had to be plausible before I used it; faulty inputs must never silently turn into changes.',
              'The automation was meant to grow step by step, not force a big-bang replacement of established routines.'
            ]
          },
          {
            paragraphs: [
              'I structured the automation logic: broke tasks into small, verifiable steps, made inventory data usable as input and kept the Ansible and REST flows readable.'
            ],
            points: [
              'First I sorted recurring tasks by risk and repeatability, so the right workflows were automated first.',
              'I deliberately kept playbooks and interface calls small, so inputs, expected states and results stay verifiable.',
              'I treated validation and readability as part of the implementation, not as documentation after the fact.',
              'I checked every workflow against operational reality: what can be standardized safely, and what still needs a deliberate review?'
            ]
          },
          {
            paragraphs: [
              'The workflows became more standardized and manual repetition went down. Above all, the work created a better foundation for documented, verifiable network changes.'
            ],
            points: [
              'Network automation needs validation at the input layer and at the expected state layer, not just an executable playbook.',
              'Vendor-specific behavior belongs early in the design so it does not grow into hard-to-maintain edge cases.',
              'Small, clearly named playbooks are often more valuable in operations than a single large all-rounder.'
            ]
          }
        ]
      )
    },
    {
      slug: 'network-source-of-truth-idoit',
      glyph: 'model',
      material: 'pine',
      category: 'Network Automation',
      technologies: L(
        ['i-doit', 'NSoT', 'REST APIs', 'Ansible', 'Datenmodellierung', 'Dokumentation'],
        ['i-doit', 'NSoT', 'REST APIs', 'Ansible', 'Data Modeling', 'Documentation']
      ),
      title: L('Network Source of Truth mit i-doit', 'Network Source of Truth with i-doit'),
      question: L(
        'Welchen Netzwerkdaten darf Automatisierung vertrauen – und wer hält sie aktuell?',
        'Which network data can automation trust – and who keeps that data up to date?'
      ),
      description: L(
        'Strukturierte Netzwerkdaten als belastbare Grundlage für Inventar, Betrieb, Synchronisation und Automatisierung.',
        'Structured network data as a reliable foundation for inventory, operations, synchronization and automation.'
      ),
      confidential: L(
        'Sensible Details, nicht öffentliche Namen, konkrete Netzstrukturen und geschützte Betriebsinformationen wurden bewusst weggelassen.',
        'Sensitive details, non-public names, concrete network structures and protected operational information were intentionally omitted.'
      ),
      steps: L(
        [
          {
            paragraphs: [
              'Netzwerkdaten lagen in verschiedenen Systemen, Exporten und Pflegekontexten. Für Betrieb, Dokumentation und Automatisierung fehlte eine zentrale, nachvollziehbare Sicht auf Geräte, Beziehungen, Verantwortlichkeiten und Metadaten.',
              'Die Aufgabe lag zwischen klassischer Netzwerkinventarisierung, Betriebsdokumentation und dem Anspruch, die Daten später automatisiert zu nutzen. Entscheidend war nicht, dass Objekte erfasst sind, sondern ob sie sich in einer Form pflegen lassen, die technische Entscheidungen und wiederholbare Abläufe trägt.'
            ],
            points: []
          },
          {
            paragraphs: [],
            points: [
              'Das Datenmodell musste im Betrieb pflegbar bleiben und durfte nicht nur für eine einmalige Migration funktionieren.',
              'Automatisierung durfte nur auf Informationen aufsetzen, deren Bedeutung und Pflegeweg klar genug sind.',
              'Uneinheitliche Datenqualität musste sichtbar werden, ohne daraus vorschnell technische Automatismen abzuleiten.',
              'Vertrauliche Betriebsinformationen bleiben abstrahiert: keine nicht öffentlichen Namen, Netzstrukturen oder konkreten Systeme.'
            ]
          },
          {
            paragraphs: [
              'Ich habe die Netzwerkdaten fachlich strukturiert: Objekt- und Beziehungsmodelle abgeleitet, die Datenqualität bewertet, Pflegeverantwortung mitgedacht und die REST-Schnittstellen eingeordnet. i-doit dient dabei als Network Source of Truth.'
            ],
            points: [
              'Bestehende Datenquellen habe ich fachlich sortiert: Was beschreibt ein Gerät, was eine Beziehung, was ist Betriebsnotiz und was ein automatisierungsrelevantes Attribut?',
              'Objekte, Felder und Beziehungen habe ich so modelliert, dass sie für Menschen lesbar und für Schnittstellen nutzbar bleiben.',
              'Pflege- und Validierungsregeln habe ich von Anfang an mitgedacht, damit die Source of Truth keine Ablage für historische Daten wird.',
              'Automatisierung habe ich bewusst als nachgelagerten Schritt behandelt: erst die Daten verstehen, dann Abläufe darauf aufbauen.'
            ]
          },
          {
            paragraphs: [
              'Entstanden ist eine belastbarere Datenbasis für Dokumentation, Betrieb und spätere Automatisierungsschritte. Netzwerkdaten wurden nachvollziehbarer, fachliche Verantwortung klarer und technische Annahmen besser prüfbar.'
            ],
            points: [
              'Eine Source of Truth ist zuerst ein belastbares Datenmodell und erst danach ein Tool.',
              'Automatisierung verstärkt vorhandene Datenqualität; sie ersetzt keine Ownership für Felder, Beziehungen und Pflegewege.',
              'Pflegeprozesse müssen in den Betrieb passen, sonst veraltet selbst ein fachlich gutes Modell.'
            ]
          }
        ],
        [
          {
            paragraphs: [
              'Network data was spread across different systems, exports and maintenance contexts. Operations, documentation and automation lacked a central, traceable view of devices, relationships, responsibilities and metadata.',
              'The work sat between classic network inventory, operational documentation and the goal of using the data for automation later. What mattered was not whether objects were captured, but whether they could be maintained in a form that supports technical decisions and repeatable workflows.'
            ],
            points: []
          },
          {
            paragraphs: [],
            points: [
              'The data model had to stay maintainable in operations and could not work only for a one-time migration.',
              'Automation was only allowed to build on information whose meaning and maintenance path were clear enough.',
              'Inconsistent data quality had to become visible without turning it into premature automation.',
              'Confidential operational information stays abstracted: no non-public names, network structures or concrete systems.'
            ]
          },
          {
            paragraphs: [
              'I structured the network data conceptually: derived object and relationship models, assessed data quality, accounted for maintenance ownership and classified the REST interfaces. i-doit serves as the Network Source of Truth.'
            ],
            points: [
              'I sorted the existing data sources: what describes a device, what describes a relationship, what is an operational note and what is an automation-relevant attribute?',
              'I modeled objects, fields and relationships so they stay readable for people and usable for interfaces.',
              'I considered maintenance and validation rules from the start, so the Source of Truth would not become an archive of historical data.',
              'I deliberately treated automation as a downstream step: understand the data first, then build workflows on top of it.'
            ]
          },
          {
            paragraphs: [
              'The result was a more reliable data foundation for documentation, operations and later automation steps. Network data became easier to follow, ownership clearer and technical assumptions easier to verify.'
            ],
            points: [
              'A Source of Truth is first a reliable data model and only afterwards a tool.',
              'Automation amplifies existing data quality; it does not replace ownership for fields, relationships and maintenance paths.',
              'Maintenance workflows must fit operations, otherwise even a conceptually strong model becomes outdated.'
            ]
          }
        ]
      )
    },
    {
      slug: 'virtual-network-lab',
      glyph: 'lab',
      material: 'basalt',
      category: 'Infrastructure Lab',
      technologies: L(
        ['EVE-NG', 'GNS3', 'Virtualisierung', 'Ansible', 'Netzwerkdesign', 'Dokumentation'],
        ['EVE-NG', 'GNS3', 'Virtualization', 'Ansible', 'Network Design', 'Documentation']
      ),
      title: L('Virtuelles Netzwerk-Lab', 'Virtual Network Lab'),
      question: L(
        'Wie prüft man eine Netzwerkannahme, bevor sie auf die Produktion trifft?',
        'How do you test a network assumption before it ever meets production?'
      ),
      description: L(
        'Virtuelle Netzwerkumgebung zur Abbildung relevanter Szenarien, Tests und reproduzierbarer Automatisierungsabläufe.',
        'Virtual network environment for relevant scenarios, tests and reproducible automation workflows.'
      ),
      confidential: L(
        'Das Lab wird ohne nicht öffentliche Netzpläne, Gerätenamen oder produktive Gerätezustände beschrieben.',
        'The lab is described without non-public network diagrams, device names or production device states.'
      ),
      steps: L(
        [
          {
            paragraphs: [
              'Viele Netzwerkentscheidungen lassen sich schwer risikobewusst vorbereiten, wenn Verhalten, Abhängigkeiten und Automatisierungsannahmen erst in produktionsnahen Umgebungen sichtbar werden.',
              'Das Lab schließt die Lücke zwischen Dokumentation, Betriebserfahrung und Automatisierung: ein kontrollierter Raum, um Annahmen zu prüfen, Abläufe zu erklären und Änderungen vorzubereiten.'
            ],
            points: []
          },
          {
            paragraphs: [],
            points: [
              'Virtuelle Szenarien mussten relevante Fragen beantworten, ohne eine produktive Umgebung vollständig nachzubauen.',
              'Testbarkeit und Dokumentierbarkeit waren wichtiger als maximale technische Komplexität.',
              'Die Umgebung sollte für wiederholbare Experimente nutzbar bleiben und nicht von implizitem Einzelwissen abhängen.',
              'Keine nicht öffentlichen Netzpläne, Gerätenamen, produktiven Gerätezustände oder vertraulichen Betriebsdetails im Lab.'
            ]
          },
          {
            paragraphs: [
              'Ich habe das Lab mit EVE-NG und GNS3 aufgebaut und fachlich eingeordnet: Szenarien ausgewählt, virtuelle Komponenten strukturiert, Dokumentation mit Tests verbunden und Automatisierungsabläufe vorbereitet.'
            ],
            points: [
              'Szenarien habe ich nach ihrem Nutzen ausgewählt: Welche Betriebsfrage, Designannahme oder Automatisierungsidee soll überprüfbar werden?',
              'Virtuelle Netzwerkbausteine habe ich so kombiniert, dass Verhalten und Abhängigkeiten nachvollziehbar bleiben.',
              'Dokumentation, Testschritte und Automatisierungsideen habe ich gemeinsam betrachtet, damit das Lab mehr ist als eine technische Spielwiese.',
              'Produktionsnähe habe ich bewusst abstrahiert: genug Realismus für brauchbare Erkenntnisse, aber keine sensiblen Details.'
            ]
          },
          {
            paragraphs: [
              'Änderungen, Dokumentationsannahmen und Automatisierungsideen ließen sich besser vorbereiten. Das Lab machte technische Diskussionen konkreter, Annahmen testbarer und Betriebswissen expliziter.'
            ],
            points: [
              'Ein Lab muss die richtigen Betriebs- und Designfragen beantworten, nicht jede physische Komponente perfekt kopieren.',
              'Dokumentation wird stärker, wenn sie mit testbaren Annahmen und reproduzierbaren Schritten verbunden ist.',
              'Virtuelle Szenarien helfen, implizites Betriebswissen sichtbar und diskutierbar zu machen.'
            ]
          }
        ],
        [
          {
            paragraphs: [
              'Many network decisions are hard to prepare in a risk-aware way when behavior, dependencies and automation assumptions only become visible in production-like environments.',
              'The lab closes the gap between documentation, operational experience and automation: a controlled space to test assumptions, explain workflows and prepare changes.'
            ],
            points: []
          },
          {
            paragraphs: [],
            points: [
              'Virtual scenarios had to answer relevant questions without recreating a production environment in full.',
              'Testability and documentability mattered more than maximum technical complexity.',
              'The environment had to stay usable for repeatable experiments and not depend on implicit individual knowledge.',
              'No non-public network diagrams, device names, production device states or confidential operational details in the lab.'
            ]
          },
          {
            paragraphs: [
              'I built the lab with EVE-NG and GNS3 and framed what it is for: selected scenarios, structured the virtual components, connected documentation with tests and prepared automation workflows.'
            ],
            points: [
              'I selected scenarios by practical value: which operational question, design assumption or automation idea should become testable?',
              'I combined virtual network building blocks so behavior and dependencies stay understandable.',
              'I looked at documentation, test steps and automation ideas together, so the lab is more than a technical playground.',
              'I deliberately abstracted the closeness to production: enough realism for useful insight, but no sensitive details.'
            ]
          },
          {
            paragraphs: [
              'Changes, documentation assumptions and automation ideas could be prepared better. The lab made technical discussions more concrete, assumptions more testable and operational knowledge more explicit.'
            ],
            points: [
              'A lab needs to answer the right operational and design questions, not perfectly replicate every physical component.',
              'Documentation becomes stronger when it is tied to testable assumptions and reproducible steps.',
              'Virtual scenarios help turn implicit operational knowledge into something visible and discussable.'
            ]
          }
        ]
      )
    }
  ];

  /* ---------------------------------------------------------------- career */

  var career = {
    title: L('Vom Code zur Infrastruktur.', 'From code to infrastructure.'),
    text: L(
      'Fünf Stationen seit 2015 – von der Softwareentwicklung über Systemadministration bis zu DevOps.',
      'Five stations since 2015 – from software development through systems administration to DevOps.'
    ),
    stationsTitle: L('Fünf Stationen', 'Five stations'),
    originTitle: L('Hintergrund & DRK Dortmund', 'Background & DRK Dortmund'),
    origin: L(
      [
        'Angefangen habe ich in der Softwareentwicklung. Über Webprojekte, E-Commerce, Marketing-Automation und Systemadministration bin ich Schritt für Schritt bei Infrastruktur, DevOps und Automatisierung angekommen.',
        'Seit Juni 2025 engagiere ich mich ehrenamtlich beim Deutschen Roten Kreuz in Dortmund, seit Dezember 2025 als Sanitätshelfer bei Fußballspielen, Festivals und Konzerten. Dabei geht es um Teamarbeit, ruhige Entscheidungen und praktische Hilfe vor Ort, wenn vieles gleichzeitig passiert.'
      ],
      [
        'I started out in software development. Through web projects, e-commerce, marketing automation and systems administration I moved step by step toward infrastructure, DevOps and automation.',
        'I have been volunteering with the German Red Cross in Dortmund since June 2025, and since December 2025 as a medical assistant at football matches, festivals and concerts. The work is about teamwork, calm decisions and practical help on site when many things happen at once.'
      ]
    ),
    photoCaption: L('DRK Dortmund · Sanitätshelfer seit Dezember 2025', 'DRK Dortmund · medical assistant since December 2025'),
    qualifications: L('Qualifikationen (IHK)', 'Qualifications (IHK)'),
    languages: L('Sprachen', 'Languages'),
    print: L('Lebenslauf drucken oder als PDF sichern', 'Print the CV or save it as PDF'),
    /* Print CV only. */
    printProfile: L(
      'DevOps Engineer für AWS Cloud, CI/CD, Kubernetes, Netzwerkautomatisierung, ITSM-Workflows und AI-gestütztes Engineering.',
      'DevOps Engineer for AWS Cloud, CI/CD, Kubernetes, network automation, ITSM workflows and AI-assisted engineering.'
    ),
    volunteering: L(
      'Seit Juni 2025 freiwillig beim DRK Dortmund aktiv; seit Dezember 2025 als Sanitätshelfer bei Sanitätsdiensten rund um Fußballspiele, Festivals und Konzerte.',
      'Volunteering with the German Red Cross in Dortmund since June 2025; supporting medical service teams at football matches, festivals and concerts as a medical assistant since December 2025.'
    )
  };

  /* --------------------------------------------------------------- contact */

  var contact = {
    title: L('Schreiben Sie mir einfach.', 'Just write to me.'),
    text: L(
      'Ob Fachfrage, fachlicher Austausch oder ein konkretes Vorhaben: Eine kurze Nachricht genügt.',
      'A technical question, an exchange between engineers or a concrete project: a short message is enough.'
    ),
    composerTitle: L('Nachricht vorformulieren', 'Draft a message'),
    composerText: L(
      'Schreiben Sie hier los und öffnen Sie den Entwurf dann in Ihrem E-Mail-Programm. Diese Seite überträgt nichts.',
      'Start writing here, then open the draft in your email app. This page does not transmit anything.'
    ),
    defaultSubject: L('Nachricht über teddschreiner.de', 'Message via teddschreiner.de'),
    emptyBody: L('Ihre Nachricht erscheint hier.', 'Your message appears here.')
  };

  /* ------------------------------------------------------------------ legal
   * Block types: h (heading), p (paragraph, `code` in backticks), address, email.
   */
  var legal = {
    imprint: {
      title: L('Impressum', 'Legal Notice'),
      description: L(
        'Angaben gemäß § 5 DDG und Kontaktinformationen.',
        'Provider information and contact details.'
      ),
      blocks: L(
        [
          { h: 'Angaben gemäß § 5 DDG' },
          { address: 'full' },
          { h: 'Kontakt' },
          { email: 'E-Mail:' },
          { h: 'Verantwortlich für den Inhalt' },
          { p: 'Verantwortlich für journalistisch-redaktionelle Inhalte im Sinne von § 18 Abs. 2 MStV:' },
          { address: 'short' },
          { h: 'Verbraucherstreitbeilegung' },
          {
            p: 'Ich bin nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.'
          },
          { h: 'Haftung für Inhalte' },
          {
            p: 'Die Inhalte dieser Website wurden mit Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte kann ich jedoch keine Gewähr übernehmen. Gesetzliche Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen bleiben unberührt.'
          },
          { h: 'Haftung für Links' },
          {
            p: 'Diese Website enthält Links zu externen Websites Dritter, auf deren Inhalte ich keinen Einfluss habe. Für diese fremden Inhalte ist stets der jeweilige Anbieter oder Betreiber der verlinkten Seiten verantwortlich. Bei Bekanntwerden von Rechtsverletzungen entferne ich entsprechende Links.'
          },
          { h: 'Urheberrecht' },
          {
            p: 'Die auf dieser Website erstellten Inhalte und Werke unterliegen dem deutschen Urheberrecht. Beiträge Dritter werden als solche gekennzeichnet. Jede Verwertung außerhalb der Grenzen des Urheberrechts bedarf der vorherigen Zustimmung des jeweiligen Rechteinhabers.'
          }
        ],
        [
          { h: 'Provider Information' },
          { address: 'full' },
          { h: 'Contact' },
          { email: 'Email:' },
          { h: 'Responsible for Content' },
          { address: 'name' },
          { h: 'Dispute Resolution' },
          {
            p: 'I am neither obliged nor willing to participate in dispute resolution proceedings before a consumer arbitration board.'
          },
          { h: 'Liability for Content' },
          {
            p: 'The contents of this website have been created with care. However, I cannot guarantee the accuracy, completeness or timeliness of the content.'
          },
          { h: 'Liability for Links' },
          {
            p: 'This website contains links to external third-party websites over whose contents I have no control. The respective provider or operator is always responsible for the content of the linked pages.'
          },
          { h: 'Copyright' },
          {
            p: 'The content and works created on this website are subject to German copyright law. Contributions by third parties are marked as such where applicable.'
          }
        ]
      )
    },
    privacy: {
      title: L('Datenschutzerklärung', 'Privacy Policy'),
      description: L(
        'Hinweise zur Verarbeitung personenbezogener Daten auf dieser statischen Website.',
        'Information about the processing of personal data on this static website.'
      ),
      blocks: L(
        [
          {
            p: 'In dieser Datenschutzerklärung informiere ich darüber, welche personenbezogenen Daten beim Besuch dieser Website und bei einer Kontaktaufnahme verarbeitet werden.'
          },
          { h: 'Verantwortlicher' },
          { address: 'full', email: 'E-Mail:' },
          { h: 'Grundsätze' },
          {
            p: 'Diese Website ist eine statische Astro-Seite. Ich binde keine externen Webfonts und keine eingebetteten Inhalte von Drittplattformen ein. Google Analytics wird nur geladen, wenn Sie zuvor über den Cookie-Hinweis in die Statistik-Verarbeitung eingewilligt haben.'
          },
          { h: 'Hosting und Serverlogs' },
          {
            p: 'Beim Aufruf der Website werden technisch notwendige Daten verarbeitet, damit die Seite an Ihr Endgerät ausgeliefert werden kann. Dazu können insbesondere IP-Adresse, Datum und Uhrzeit des Abrufs, aufgerufene Datei, übertragene Datenmenge, Referrer-URL, Browser- und Betriebssysteminformationen sowie der anfragende Provider gehören.'
          },
          {
            p: 'Die Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Mein berechtigtes Interesse liegt im sicheren, stabilen und effizienten Betrieb der Website. Soweit Hosting-Dienstleister oder Content-Delivery-Netzwerke eingesetzt werden, verarbeiten diese Daten im Rahmen der technischen Bereitstellung der Website.'
          },
          { h: 'Kontaktaufnahme' },
          {
            p: 'Wenn Sie mich per E-Mail kontaktieren, verarbeite ich die von Ihnen übermittelten Daten, insbesondere Ihre E-Mail-Adresse, den Inhalt der Nachricht und gegebenenfalls weitere von Ihnen angegebene Kontaktdaten. Die Verarbeitung erfolgt zur Bearbeitung der Anfrage auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Wenn die Anfrage auf den Abschluss oder die Durchführung eines Vertrags gerichtet ist, erfolgt die Verarbeitung zusätzlich auf Grundlage von Art. 6 Abs. 1 lit. b DSGVO.'
          },
          {
            p: 'Wenn Sie das Kontaktformular nutzen, werden Name, E-Mail-Adresse, Organisation, Betreff, Nachricht, optional angehängte Dateien und technische Versanddaten verarbeitet, um die Anfrage an meine Kontaktadresse zu übermitteln. Für den technischen E-Mail-Versand wird Resend genutzt. Hochgeladene Dateien werden nicht dauerhaft auf dem Server gespeichert, sondern nur zur Weiterleitung der Anfrage verarbeitet. Bitte senden Sie keine sensiblen oder unnötigen Daten mit. Die Daten werden nicht für Newsletter, Tracking oder Werbung verwendet.'
          },
          { h: 'Cookies und lokale Speicherung' },
          {
            p: 'Diese Website speichert technisch notwendige lokale Einstellungen, insbesondere Ihre Cookie-Auswahl. Wenn Sie Statistik-Cookies ablehnen, wird Google Analytics nicht geladen und es werden keine Analytics-Cookies gesetzt. Wenn Sie Statistik-Cookies akzeptieren, kann Google Analytics Cookies wie `_ga` setzen, um wiederkehrende Besuche und Interaktionen statistisch auszuwerten.'
          },
          { h: 'Google Analytics' },
          {
            p: 'Diese Website nutzt nach Ihrer Einwilligung Google Analytics 4, einen Webanalysedienst von Google. Anbieter ist Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland. Die Mess-ID lautet `G-W6T1TJ8W7N`.'
          },
          {
            p: 'Google Analytics wird mit Consent Mode eingesetzt. Vor Ihrer Einwilligung ist die Analytics-Speicherung deaktiviert, das Google-Analytics-Skript wird nicht geladen und es werden keine Analytics-Events gesendet. Nach Ihrer Einwilligung werden insbesondere Seitenaufrufe und ausgewählte Interaktionen erfasst, zum Beispiel Klicks auf Projekt-, Blog-, Kontakt-, Social- und E-Mail-Links sowie erfolgreiche Kontaktformular-Anfragen.'
          },
          {
            p: 'Die Verarbeitung erfolgt auf Grundlage Ihrer Einwilligung nach Art. 6 Abs. 1 lit. a DSGVO. Sie können Ihre Auswahl jederzeit über die Schaltfläche „Cookie-Einstellungen“ am unteren linken Seitenrand ändern oder widerrufen. Beim Widerruf werden lokal erreichbare Google-Analytics-Cookies gelöscht und keine weiteren Analytics-Events gesendet.'
          },
          { h: 'Empfänger personenbezogener Daten' },
          {
            p: 'Personenbezogene Daten werden nicht an Dritte verkauft oder zu Werbezwecken weitergegeben. Eine Weitergabe kann erfolgen, wenn sie zur technischen Bereitstellung der Website, zur Bearbeitung einer Anfrage, zur Erfüllung gesetzlicher Pflichten oder zur Wahrung berechtigter Interessen erforderlich ist.'
          },
          { h: 'Speicherdauer' },
          {
            p: 'Personenbezogene Daten werden nur so lange gespeichert, wie es für die jeweiligen Zwecke erforderlich ist oder gesetzliche Aufbewahrungspflichten bestehen. E-Mail-Anfragen lösche ich, wenn die Anfrage abschließend bearbeitet ist und keine gesetzlichen oder berechtigten Gründe für eine weitere Speicherung bestehen.'
          },
          { h: 'Ihre Rechte' },
          {
            p: 'Sie haben im Rahmen der gesetzlichen Voraussetzungen das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit sowie Widerspruch gegen bestimmte Verarbeitungen. Soweit eine Verarbeitung auf Einwilligung beruht, können Sie diese Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen.'
          },
          {
            p: 'Sie haben außerdem das Recht, sich bei einer Datenschutzaufsichtsbehörde zu beschweren, wenn Sie der Ansicht sind, dass die Verarbeitung Ihrer personenbezogenen Daten gegen Datenschutzrecht verstößt.'
          },
          { h: 'Änderungen dieser Datenschutzerklärung' },
          {
            p: 'Ich passe diese Datenschutzerklärung an, wenn sich die Website, die eingesetzten Dienste oder die rechtlichen Anforderungen ändern.'
          },
          { h: 'Stand' },
          { p: 'Juli 2026' },
          { h: 'Hinweis' },
          {
            p: 'Diese Datenschutzerklärung ist auf die derzeitige Website mit zustimmungsbasiertem Google Analytics, ohne externe Einbettungen und ohne Marketing-Tracking zugeschnitten. Wenn später weitere Dienste wie Terminbuchung, Newsletter, Captcha, Karten, Videos oder Zahlungsfunktionen eingebunden werden, muss diese Erklärung entsprechend ergänzt werden.'
          }
        ],
        [
          {
            p: 'This privacy policy explains which personal data is processed when you visit this website or get in touch with me.'
          },
          { h: 'Controller' },
          { address: 'full', email: 'Email:' },
          { h: 'General Principles' },
          {
            p: 'This website is a static Astro site. It does not load external webfonts or embedded third-party content. Google Analytics is only loaded if you explicitly consent to analytics via the cookie prompt.'
          },
          { h: 'Hosting and Server Logs' },
          {
            p: 'When you access the website, technically necessary data may be processed so that the site can be delivered to your device. This may include IP address, date and time of access, requested file, amount of data transferred, referrer URL, browser and operating system information, and the requesting provider.'
          },
          { h: 'Contact Requests' },
          {
            p: 'If you contact me by email, I process the data you provide, especially your email address, the content of the message and any additional contact details you include.'
          },
          {
            p: 'If you use the contact form, name, email address, organization, subject, message and technical sending data are processed to forward the inquiry to my contact address. Resend is used for technical email delivery.'
          },
          { h: 'Cookies and Local Storage' },
          {
            p: 'This website stores technically necessary local settings, especially your cookie preference. If you reject analytics cookies, Google Analytics is not loaded and no analytics cookies are set.'
          },
          { h: 'Google Analytics' },
          {
            p: 'After your consent, this website uses Google Analytics 4 provided by Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland. The measurement ID is `G-W6T1TJ8W7N`.'
          },
          {
            p: 'Google Analytics is configured with Consent Mode. Before consent, analytics storage is disabled, the script is not loaded and no analytics events are sent.'
          },
          { h: 'Recipients of Personal Data' },
          {
            p: 'Personal data is not sold or shared for advertising purposes. Disclosure may take place where required for the technical provision of the website, handling an inquiry, fulfilling legal obligations or protecting legitimate interests.'
          },
          { h: 'Retention Period' },
          {
            p: 'Personal data is stored only for as long as necessary for the respective purpose or as required by law.'
          },
          { h: 'Your Rights' },
          {
            p: 'Subject to the applicable legal requirements, you have the right to access, rectification, erasure, restriction of processing, data portability and objection to certain processing activities.'
          },
          { h: 'Changes to This Privacy Policy' },
          {
            p: 'This privacy policy will be updated when the website, the services used or the legal requirements change.'
          },
          { h: 'Status' },
          { p: 'July 2026' }
        ]
      )
    }
  };

  /* --------------------------------------------------------- interface copy */

  var ui = {
    de: {
      langAnnounce: 'Sprache: Deutsch',
      themeToDark: 'Dunkles Design einschalten',
      themeToLight: 'Helles Design einschalten',
      themeDarkOn: 'Dunkles Design aktiv',
      themeLightOn: 'Helles Design aktiv',
      today: 'heute',
      current: 'aktuell',

      navProfile: 'Profil',
      navSystems: 'Systeme',
      navPractice: 'Praxis',
      navCareer: 'Werdegang',
      navContact: 'Kontakt',
      navImprint: 'Impressum',
      navPrivacy: 'Datenschutz',

      proofOpen: 'Belege',
      proofTitle: 'Was {title} belegt',
      proofStack: 'Stack',
      proofStations: 'Stationen',
      proofCases: 'Fallstudien',
      proofNoCases: 'Dazu gibt es keine eigene Fallstudie. Die Belege stehen im Werdegang.',
      proofNoteLabel: 'Einordnung',
      proofShown: 'Belege für {title} eingeblendet',
      proofHidden: 'Belege für {title} ausgeblendet',
      countStationsOne: '1 Station',
      countStations: '{n} Stationen',
      countCasesOne: '1 Fallstudie',
      countCases: '{n} Fallstudien',
      countNone: 'Ohne eigene Fallstudie',
      toStation: 'Station im Werdegang öffnen',
      inCv: 'Im Lebenslauf',

      caseLabel: 'Fallstudie',
      caseRead: 'Fallstudie lesen',
      caseSteps: 'Abschnitte der Fallstudie',
      caseConfidential: 'Vertraulichkeit',
      caseTech: 'Technologien',
      casePrev: 'Vorherige Fallstudie',
      caseNext: 'Nächste Fallstudie',
      caseTalk: 'Darüber sprechen',
      sheetClose: 'Schließen',
      sheetOpened: 'Geöffnet: {title}',

      filterLabel: 'Nach Technologie hervorheben',
      filterAll: 'Alle',
      filterStatusAll: 'Alle {total} Stationen',
      filterStatus: '{label}: {count} von {total} Stationen',
      stationOpen: 'Details anzeigen',

      emailLabel: 'E-Mail',
      copyEmail: 'Adresse kopieren',
      copied: 'Kopiert',
      copyFailed: 'Kopieren nicht möglich',
      profiles: 'Profile',
      external: 'öffnet eine externe Seite',
      fieldName: 'Ihr Name',
      fieldSubject: 'Worum geht es?',
      fieldMessage: 'Nachricht',
      optional: 'optional',
      previewLabel: 'Vorschau',
      previewTo: 'An',
      previewSubject: 'Betreff',
      mailOpen: 'Im E-Mail-Programm öffnen',
      copyText: 'Text kopieren',

      printContact: 'Kontakt',
      printExperience: 'Berufserfahrung',
      printEducation: 'Ausbildung',
      printVolunteering: 'Ehrenamt',
      printFocus: 'Schwerpunkte',

      quickNavEmpty: 'Kein Treffer für „{q}“. Suchen Sie nach einem Bereich, einer Technologie oder einem Arbeitgeber.',
      quickNavCount: '{n} Ergebnisse',
      quickNavCountOne: '1 Ergebnis',
      groupSections: 'Bereiche',
      groupSystems: 'Systeme',
      groupCases: 'Fallstudien',
      groupStations: 'Stationen',
      groupLegal: 'Rechtliches',
      groupActions: 'Aktionen',
      actLang: 'Switch to English',
      actPrint: 'Lebenslauf drucken oder als PDF sichern',
      actCopyEmail: 'E-Mail-Adresse kopieren'
    },
    en: {
      langAnnounce: 'Language: English',
      themeToDark: 'Switch to dark theme',
      themeToLight: 'Switch to light theme',
      themeDarkOn: 'Dark theme active',
      themeLightOn: 'Light theme active',
      today: 'present',
      current: 'current',

      navProfile: 'Profile',
      navSystems: 'Systems',
      navPractice: 'Practice',
      navCareer: 'Career',
      navContact: 'Contact',
      navImprint: 'Legal Notice',
      navPrivacy: 'Privacy Policy',

      proofOpen: 'Proof',
      proofTitle: 'What backs {title}',
      proofStack: 'Stack',
      proofStations: 'Stations',
      proofCases: 'Field studies',
      proofNoCases: 'There is no dedicated field study for this. The proof sits in the career stations.',
      proofNoteLabel: 'In context',
      proofShown: 'Proof for {title} shown',
      proofHidden: 'Proof for {title} hidden',
      countStationsOne: '1 station',
      countStations: '{n} stations',
      countCasesOne: '1 field study',
      countCases: '{n} field studies',
      countNone: 'No dedicated field study',
      toStation: 'Open the station in the career section',
      inCv: 'In the CV',

      caseLabel: 'Field study',
      caseRead: 'Read the field study',
      caseSteps: 'Sections of the field study',
      caseConfidential: 'Confidentiality',
      caseTech: 'Technologies',
      casePrev: 'Previous field study',
      caseNext: 'Next field study',
      caseTalk: 'Talk about it',
      sheetClose: 'Close',
      sheetOpened: 'Opened: {title}',

      filterLabel: 'Highlight by technology',
      filterAll: 'All',
      filterStatusAll: 'All {total} stations',
      filterStatus: '{label}: {count} of {total} stations',
      stationOpen: 'Show details',

      emailLabel: 'Email',
      copyEmail: 'Copy address',
      copied: 'Copied',
      copyFailed: 'Copying is not available',
      profiles: 'Profiles',
      external: 'opens an external page',
      fieldName: 'Your name',
      fieldSubject: 'What is it about?',
      fieldMessage: 'Message',
      optional: 'optional',
      previewLabel: 'Preview',
      previewTo: 'To',
      previewSubject: 'Subject',
      mailOpen: 'Open in email app',
      copyText: 'Copy text',

      printContact: 'Contact',
      printExperience: 'Professional experience',
      printEducation: 'Education',
      printVolunteering: 'Volunteering',
      printFocus: 'Focus areas',

      quickNavEmpty: 'No match for “{q}”. Search for a section, a technology or an employer.',
      quickNavCount: '{n} results',
      quickNavCountOne: '1 result',
      groupSections: 'Sections',
      groupSystems: 'Systems',
      groupCases: 'Field studies',
      groupStations: 'Career stations',
      groupLegal: 'Legal',
      groupActions: 'Actions',
      actLang: 'Auf Deutsch wechseln',
      actPrint: 'Print the CV or save it as PDF',
      actCopyEmail: 'Copy email address'
    }
  };

  global.TSV3_DATA = {
    site: site,
    images: images,
    experience: experience,
    stationNotes: stationNotes,
    education: education,
    languages: languages,
    hero: hero,
    systemsIntro: systemsIntro,
    systems: systems,
    casesIntro: casesIntro,
    cases: cases,
    career: career,
    contact: contact,
    legal: legal,
    ui: ui,
    /* "REST" and "REST APIs", "AlmaLinux" and "Linux" count as the same technology (src/lib/content.ts). */
    techAliases: { 'rest apis': 'rest', almalinux: 'linux' }
  };
})(window);
