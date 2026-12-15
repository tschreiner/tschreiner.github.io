/*
 * Content for prototype 2, "Interactive Engineering Control Plane".
 *
 * Four views share this file: Overview (cockpit and systems atlas), Case Studies,
 * Track Record and Contact, plus the two legal pages.
 *
 * Every fact below comes from the repository content (src/lib/site.ts, src/content/**,
 * src/components/views/*, src/pages/impressum.astro, src/pages/datenschutz.astro and
 * their /en counterparts). The prose is rewritten in the first person; it adds no
 * employers, dates, metrics, customer names or project details that the repository
 * does not state.
 *
 * Classic script, no modules: the file has to run from file:// as well as over HTTP.
 */
(function (root) {
  'use strict';

  var IMG = '/images/';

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
    title: {
      de: 'Tedd Schreiner | DevOps Engineer für AWS Cloud, Automation & AI-assisted Software Engineering',
      en: 'Tedd Schreiner | DevOps Engineer for AWS Cloud, Automation & AI-assisted Software Engineering'
    },
    description: {
      de: 'Tedd Schreiner ist DevOps Engineer mit Fokus auf AWS Cloud, CI/CD, Kubernetes, Infrastrukturautomatisierung, Netzwerkautomatisierung, ITSM-Prozesse und AI-assisted Software Engineering.',
      en: 'Tedd Schreiner is a DevOps Engineer focused on AWS Cloud, CI/CD, Kubernetes, infrastructure automation, network automation, ITSM workflows and AI-assisted software engineering.'
    },
    jobTitle: {
      de: 'DevOps Engineer für AWS Cloud, Automation und AI-assisted Software Engineering',
      en: 'DevOps Engineer for AWS Cloud, Automation and AI-assisted Software Engineering'
    }
  };

  var images = {
    hero: { src: IMG + 'tedd-schreiner-hero.jpg', width: 1600, height: 1600 },
    profile: { src: IMG + 'profile.jpg', width: 1200, height: 1223 },
    drk: { src: IMG + 'drk-engagement.jpg', width: 1122, height: 1402 }
  };

  /* Overview. `title` is the two-line display headline, one entry per line. */
  var home = {
    de: {
      title: ['Betrieb automatisieren.', 'Änderungen prüfbar halten.'],
      intro: 'Ich entwickle und betreibe AWS-Infrastruktur, CI/CD-Workflows und Automatisierungen – damit Deployments, ITSM-Prozesse und Netzwerkänderungen reproduzierbar ablaufen und nachvollziehbar bleiben.',
      portraitAlt: 'Portrait von Tedd Schreiner auf einer Treppe',
      roleLabel: 'Rolle',
      specs: [
        { label: 'Kern-Stack', value: 'AWS · Kubernetes · Linux', note: 'GitHub Actions, GitLab CI, Ansible' },
        { label: 'Fokus', value: 'Automation & Source of Truth', note: 'CI/CD, Netzwerkdaten, AI-gestütztes Engineering' }
      ],
      mapTitle: 'Systematlas: fünf Ebenen, belegte Verbindungen.',
      mapText: 'Jede Technologie aus meinem Profil hat hier ihren Platz in einer von fünf Ebenen. Wählen Sie eine aus: Der Fokus-Fluss zeigt nur ihre direkten, belegten Verbindungen, der Inspektor die Stationen und Case Studies dahinter.',
      pillarsTitle: 'Drei Arbeitsfelder im Überblick.',
      pillarsText: 'Was ich baue und betreibe, in Kurzform. Jedes Feld öffnet die passende Ebene im Atlas.'
    },
    en: {
      title: ['Automate operations.', 'Keep every change verifiable.'],
      intro: 'I build and operate AWS infrastructure, CI/CD workflows and automation – so that deployments, ITSM processes and network changes run reproducibly and stay traceable.',
      portraitAlt: 'Portrait of Tedd Schreiner on a staircase',
      roleLabel: 'Role',
      specs: [
        { label: 'Core stack', value: 'AWS · Kubernetes · Linux', note: 'GitHub Actions, GitLab CI, Ansible' },
        { label: 'Focus', value: 'Automation & Source of Truth', note: 'CI/CD, network data, AI-assisted engineering' }
      ],
      mapTitle: 'Systems atlas: five layers, evidenced connections.',
      mapText: 'Every technology from my profile sits in one of five layers. Select one: the focus flow shows only its direct, evidenced connections, and the inspector lists the stations and case studies behind it.',
      pillarsTitle: 'Three work areas at a glance.',
      pillarsText: 'What I build and operate, in short. Each area opens the matching layer in the atlas.'
    }
  };

  /* The three summary cards below the atlas. `layer` is the atlas layer a card opens. */
  var pillars = [
    {
      id: 'cloud',
      layer: 'platform',
      title: { de: 'Cloud & Plattform', en: 'Cloud & Platform' },
      text: {
        de: 'AWS-Infrastruktur, Linux und Container als Plattformgrundlage – reproduzierbar aufgebaut, im Betrieb belastbar.',
        en: 'AWS infrastructure, Linux and containers as the platform foundation – built reproducibly, dependable in operations.'
      },
      tags: ['AWS', 'Linux', 'Docker', 'Kubernetes']
    },
    {
      id: 'cicd',
      layer: 'auto',
      title: { de: 'CI/CD & Automation', en: 'CI/CD & Automation' },
      text: {
        de: 'Build-, Test- und Release-Pipelines mit prüfbaren Schritten – dazu Ansible, Python und PowerShell für alles Wiederkehrende.',
        en: 'Build, test and release pipelines with verifiable steps – plus Ansible, Python and PowerShell for everything that repeats.'
      },
      tags: ['GitHub Actions', 'GitLab CI', 'Ansible', 'Python']
    },
    {
      id: 'network',
      layer: 'sot',
      title: { de: 'Netzwerk & Source of Truth', en: 'Network & Source of Truth' },
      text: {
        de: 'Strukturierte Netzwerkdaten in i-doit und NetBox: erst ein belastbares Datenmodell, dann die Automatisierung darauf.',
        en: 'Structured network data in i-doit and NetBox: a reliable data model first, then the automation that builds on it.'
      },
      tags: ['i-doit', 'NetBox', 'REST APIs', 'Ansible']
    }
  ];

  /* src/lib/site.ts, localizedSkillClusters. Titles and items are identical in both languages. */
  var clusters = [
    {
      id: 'c-aws',
      title: 'AWS Cloud & Infrastructure',
      description: {
        de: 'AWS-Infrastruktur, Linux, Container und belastbare Plattformgrundlagen im Betrieb.',
        en: 'AWS infrastructure, Linux, containers and dependable platform foundations in operations.'
      },
      items: ['AWS', 'Linux', 'Docker', 'Kubernetes', 'Cloud Infrastructure', 'Infrastructure Operations']
    },
    {
      id: 'c-cicd',
      title: 'CI/CD & Deployment Automation',
      description: {
        de: 'Build-, Test- und Release-Pipelines mit prüfbaren Abläufen und sauberer Übergabe.',
        en: 'Build, test and release pipelines with verifiable flows and clean operational handoffs.'
      },
      items: ['GitHub Actions', 'GitLab CI', 'Jenkins', 'Git', 'Deployment Automation', 'Release Workflows']
    },
    {
      id: 'c-itsm',
      title: 'Automation & ITSM Workflows',
      description: {
        de: 'API- und skriptgestützte Prozessautomation zwischen Betrieb, ITSM und Engineering.',
        en: 'API and script-driven workflow automation across operations, ITSM and engineering.'
      },
      items: ['Ansible', 'Python', 'PowerShell', 'Jira Service Management', 'REST APIs', 'Workflow Automation']
    },
    {
      id: 'c-net',
      title: 'Network Automation & NSoT',
      description: {
        de: 'Strukturierte Netzwerkdatenmodelle, REST APIs und reproduzierbare Netzwerk-Automation.',
        en: 'Structured network data models, REST APIs and reproducible network automation.'
      },
      items: ['Ansible', 'i-doit', 'NetBox', 'NSoT', 'REST APIs', 'Network Automation']
    },
    {
      id: 'c-ai',
      title: 'AI-assisted Engineering',
      description: {
        de: 'AI-gestützte Entwicklung, Systemanalyse und automatisierte Engineering-Workflows.',
        en: 'AI-assisted development, technical analysis and automated engineering workflows.'
      },
      items: ['AI-assisted Development', 'AI Workflows', 'Code Review', 'Automation', 'Developer Tooling']
    }
  ];

  var education = {
    de: [
      { title: 'IHK-zertifizierter Fachinformatiker für Anwendungsentwicklung', institution: 'MyBOOM Internet GmbH', date: '2012 – 2015' },
      { title: 'IHK-zertifizierter Ausbilder für Fachinformatiker Systemintegration', institution: 'IHK Arnsberg', date: '2022' }
    ],
    en: [
      { title: 'Certified Specialist in Application Development', institution: 'MyBOOM Internet GmbH', date: '2012 – 2015' },
      { title: 'Certified Trainer for IT Specialists in Systems Integration', institution: 'IHK Arnsberg', date: '2022' }
    ]
  };

  var languages = {
    de: [
      { name: 'Deutsch', level: 'Muttersprache' },
      { name: 'Englisch', level: 'Verhandlungssicher' }
    ],
    en: [
      { name: 'German', level: 'Native' },
      { name: 'English', level: 'Professional working proficiency' }
    ]
  };

  /* src/content/experience/*.json, newest first. */
  var stations = [
    {
      key: 'eos-devops',
      company: 'EOS Technology Solutions GmbH',
      location: 'Hamburg',
      start: '2022-09',
      end: null,
      current: true,
      logo: IMG + 'logos/eos-technology-solutions.svg',
      role: { de: 'DevOps Engineer', en: 'DevOps Engineer' },
      summary: {
        de: 'Aktuelle Rolle mit Schwerpunkt auf Netzwerkautomatisierung, Source-of-Truth-Daten, Linux-Automation und technischem Betrieb.',
        en: 'Current role focused on network automation, source-of-truth data, Linux automation and operational engineering.'
      },
      highlights: {
        de: [
          'Netzwerkautomatisierung mit Ansible, REST und herstellerspezifischen Netzwerkplattformen.',
          'Aufbau und Pflege einer Network Source of Truth mit i-doit als Grundlage für Betrieb, Dokumentation und Automatisierung.',
          'Linux-Systemadministration und Automatisierung mit AlmaLinux, Foreman und Ansible.',
          'Virtual Network Lab für Topologieverständnis, Tests und reproduzierbare Szenarien.'
        ],
        en: [
          'Network automation with Ansible, REST and vendor-specific network platforms.',
          'Building and maintaining a Network Source of Truth with i-doit as a foundation for operations, documentation and automation.',
          'Linux system administration and automation with AlmaLinux, Foreman and Ansible.',
          'Virtual network lab for topology understanding, testing and reproducible scenarios.'
        ]
      },
      technologies: {
        de: ['Ansible', 'i-doit', 'REST APIs', 'Netzwerkplattformen', 'AlmaLinux', 'Foreman', 'EVE-NG', 'GNS3'],
        en: ['Ansible', 'i-doit', 'REST APIs', 'Network Platforms', 'AlmaLinux', 'Foreman', 'EVE-NG', 'GNS3']
      }
    },
    {
      key: 'wunschgutschein-it',
      company: 'Wunschgutschein GmbH',
      location: 'Brilon',
      start: '2020-01',
      end: '2022-08',
      current: false,
      logo: IMG + 'logos/wunschgutschein.png',
      role: { de: 'IT-Systemadministrator', en: 'IT Systems Administrator' },
      summary: {
        de: 'Breite Infrastrukturrolle in einem wachsenden Umfeld mit Fokus auf Modernisierung, ITSM, Monitoring und Automatisierung.',
        en: 'Broad infrastructure role in a growing environment with focus on modernization, ITSM, monitoring and automation.'
      },
      highlights: {
        de: [
          'Modernisierung von Netzwerk-, Server-, Datenbank- und Monitoring-Systemen.',
          'Einführung von Microsoft 365 und Endpoint-Management-Prozessen.',
          'Automatisierung von ITSM-Abläufen mit Jira Service Management, PowerShell und CI-Workflows.',
          'Aufbau von IPAM- und Automatisierungsgrundlagen mit NetBox, REST, Ansible und NAPALM.'
        ],
        en: [
          'Modernization of network, server, database and monitoring systems.',
          'Introduction of Microsoft 365 and endpoint management processes.',
          'Automation of ITSM workflows with Jira Service Management, PowerShell and CI workflows.',
          'Building IPAM and automation foundations with NetBox, REST, Ansible and NAPALM.'
        ]
      },
      technologies: {
        de: ['Microsoft 365', 'PowerShell', 'Ansible', 'NetBox', 'Jira Service Management', 'PRTG', 'Graylog', 'Docker'],
        en: ['Microsoft 365', 'PowerShell', 'Ansible', 'NetBox', 'Jira Service Management', 'PRTG', 'Graylog', 'Docker']
      }
    },
    {
      key: 'hammelsprung-automation',
      company: 'HAMMELSPRUNG GmbH',
      location: 'Brilon',
      start: '2018-09',
      end: '2019-12',
      current: false,
      logo: IMG + 'logos/hammelsprung.png',
      /* White wordmark: it needs the dark plate in both colour schemes. */
      logoPlate: 'dark',
      role: { de: 'Head of Online Marketing', en: 'Head of Online Marketing' },
      summary: {
        de: 'Verbindung aus Kampagnenautomation, Webprojekten und Verantwortung für On-Premise- sowie Cloud-Infrastruktur.',
        en: 'Combination of campaign automation, web projects and responsibility for on-premise and cloud infrastructure.'
      },
      highlights: {
        de: [
          'Automatisierte Auswertung von Kampagnen-KPIs mit Python und APIs.',
          'Deployment-Prozesse für Landing Pages und Nischenseiten mit Ansible und Docker.',
          'Betrieb von Cloud- und On-Premise-Systemen für interne und externe Webprojekte.'
        ],
        en: [
          'Automated evaluation of campaign KPIs with Python and APIs.',
          'Deployment workflows for landing pages and niche sites with Ansible and Docker.',
          'Operating cloud and on-premise systems for internal and external web projects.'
        ]
      },
      technologies: {
        de: ['Python', 'REST', 'Ansible', 'Docker', 'AWS', 'WordPress'],
        en: ['Python', 'REST', 'Ansible', 'Docker', 'AWS', 'WordPress']
      }
    },
    {
      key: 'maxconvert-founder',
      company: 'maxconvert UG (haftungsbeschränkt)',
      location: 'Brilon',
      start: '2017-08',
      end: '2019-07',
      current: false,
      logo: IMG + 'logos/maxconvert.svg',
      role: { de: 'Gründer und Softwareentwickler', en: 'Founder and Software Developer' },
      summary: {
        de: 'Selbstständige Arbeit an Webprojekten, Linux-Systemen und automatisierten Entwicklungs- und Betriebsumgebungen.',
        en: 'Independent work on web projects, Linux systems and automated development and operations environments.'
      },
      highlights: {
        de: [
          'Administration von Linux-Systemen und AWS-basierten Umgebungen.',
          'Aufbau von Development-, Staging- und Produktionsabläufen mit Vagrant, Docker und Ansible.',
          'Umsetzung eigener Kunden- und Produktprojekte als Gründer.'
        ],
        en: [
          'Administration of Linux systems and AWS-based environments.',
          'Building development, staging and production workflows with Vagrant, Docker and Ansible.',
          'Implementing own client and product projects as founder.'
        ]
      },
      technologies: {
        de: ['PHP', 'Symfony', 'Docker', 'Ansible', 'AWS', 'Linux'],
        en: ['PHP', 'Symfony', 'Docker', 'Ansible', 'AWS', 'Linux']
      }
    },
    {
      key: 'myboom-developer',
      company: 'MyBOOM Internet GmbH',
      location: 'Bottrop',
      start: '2015-07',
      end: '2018-08',
      current: false,
      logo: IMG + 'logos/myboom.png',
      role: { de: 'Software Developer', en: 'Software Developer' },
      summary: {
        de: 'Entwicklung von Webanwendungen, Shop-Erweiterungen und Integrationen im angestellten E-Commerce-Umfeld.',
        en: 'Development of web applications, shop extensions and integrations in an employed e-commerce environment.'
      },
      highlights: {
        de: [
          'Entwicklung von Webanwendungen, Shop-Erweiterungen und Integrationen.',
          'Einsatz von PHP, Symfony und Magento in produktiven Shop-Projekten.',
          'Mitwirkung an Development- und Staging-Umgebungen mit Vagrant und Docker.'
        ],
        en: [
          'Development of web applications, shop extensions and integrations.',
          'Use of PHP, Symfony and Magento in production shop projects.',
          'Contribution to development and staging environments with Vagrant and Docker.'
        ]
      },
      technologies: {
        de: ['PHP', 'Symfony', 'Magento', 'Docker', 'Vagrant'],
        en: ['PHP', 'Symfony', 'Magento', 'Docker', 'Vagrant']
      }
    }
  ];

  /*
   * Career filter. A station belongs to a domain when it names at least one of the
   * domain's technologies; the rule is shown to the visitor next to the filter.
   */
  var careerDomains = [
    { id: 'platform', label: { de: 'AWS & Platform', en: 'AWS & Platform' }, techs: ['aws', 'linux', 'almalinux', 'docker', 'kubernetes'] },
    { id: 'automation', label: { de: 'CI/CD & Automation', en: 'CI/CD & Automation' }, techs: ['ansible', 'python', 'powershell', 'jira service management', 'rest', 'rest apis', 'foreman'] },
    { id: 'network', label: { de: 'Network & NSoT', en: 'Network & NSoT' }, techs: ['i-doit', 'netbox', 'netzwerkplattformen', 'network platforms', 'eve-ng', 'gns3'] },
    { id: 'development', label: { de: 'Development', en: 'Development' }, techs: ['php', 'symfony', 'magento', 'wordpress', 'vagrant'] }
  ];

  /* Track Record: background narrative, volunteering and the texts of the printable CV sheet. */
  var record = {
    de: {
      title: 'Vom Anwendungsentwickler zum DevOps Engineer.',
      lede: 'Fünf Stationen seit 2015: von Webanwendungen über Systemadministration zu Infrastruktur, Automatisierung und Netzwerkdaten.',
      storyTitle: 'Hintergrund',
      story: [
        'Gelernt habe ich Anwendungsentwicklung: Webanwendungen, Shop-Erweiterungen und Integrationen im E-Commerce. Über eigene Webprojekte, Marketing-Automation und Systemadministration bin ich Schritt für Schritt in Infrastruktur, DevOps und Automatisierung hineingewachsen.',
        'Deshalb sehe ich technische Arbeit nicht nur als Betrieb, sondern als Gestaltung von Abläufen: Ein gutes System ist verständlich, wartbar und erklärbar – und macht Deployments, Änderungen und Entscheidungen nachvollziehbar.',
        'Heute arbeite ich an Cloud- und Infrastrukturthemen, CI/CD-Workflows, Netzwerkautomatisierung, ITSM-Prozessen und AI-gestützten Engineering-Workflows. Entscheidend ist für mich nicht das einzelne Tool, sondern ob daraus robuste, praktikable Lösungen für den Betrieb entstehen.'
      ],
      drkLabel: 'Neben der Technik',
      drkTitle: 'Ehrenamt beim DRK Dortmund',
      drk: [
        'Seit Juni 2025 engagiere ich mich beim Deutschen Roten Kreuz in Dortmund. Seit Dezember 2025 bin ich Sanitätshelfer und unterstütze Sanitätsdienste bei Fußballspielen, Festivals und Konzerten.',
        'Dort zählen Teamarbeit, ruhige Entscheidungen und praktische Hilfe vor Ort, wenn vieles gleichzeitig passiert.'
      ],
      drkFacts: [
        { label: 'Organisation', value: 'DRK Dortmund' },
        { label: 'Aktiv seit', value: 'Juni 2025' },
        { label: 'Qualifikation', value: 'Sanitätshelfer seit Dezember 2025' }
      ],
      drkAlt: 'Tedd Schreiner in DRK-Einsatzkleidung vor einem Einsatzfahrzeug',
      stationsTitle: 'Fünf Stationen auf einer Zeitachse.',
      stationsText: 'Eine Zeile öffnet die Station daneben. Der Filter blendet Stationen nach Arbeitsfeld ein und markiert die passenden Technologien.',
      skillsTitle: 'Kompetenzen in fünf Feldern.',
      skillsText: 'Jedes Tag mit Atlas-Knoten springt direkt dorthin.',
      qualsTitle: 'Qualifikationen, Sprachen und CV.',
      printTitle: 'CV als PDF',
      printText: 'Öffnet den Druckdialog mit einem kompakten CV-Blatt: Profil, Stationen, Kompetenzen und Qualifikationen.',
      profile: 'DevOps Engineer für AWS Cloud, CI/CD, Kubernetes, Netzwerkautomatisierung, ITSM-Workflows und AI-gestütztes Engineering.',
      technical: 'Infrastruktur, Automatisierung und Betrieb mit Fokus auf saubere Datenmodelle, stabile Pipelines und wartbare Systeme.',
      volunteering: 'Seit Juni 2025 freiwillig beim DRK Dortmund aktiv; seit Dezember 2025 als Sanitätshelfer bei Sanitätsdiensten rund um Fußballspiele, Festivals und Konzerte.'
    },
    en: {
      title: 'From application developer to DevOps engineer.',
      lede: 'Five stations since 2015: from web applications through systems administration to infrastructure, automation and network data.',
      storyTitle: 'Background',
      story: [
        'I trained as an application developer and started with web applications, shop extensions and integrations in e-commerce. Through my own web projects, marketing automation and systems administration I moved step by step into infrastructure, DevOps and automation.',
        'That is why I do not see technical work as operations alone but as the design of workflows: a good system is understandable, maintainable and explainable – and makes deployments, changes and decisions easy to follow.',
        'Today I work on cloud and infrastructure topics, CI/CD workflows, network automation, ITSM processes and AI-assisted engineering workflows. What matters to me is not the single tool but whether it leads to robust, practical solutions for operations.'
      ],
      drkLabel: 'Outside of tech',
      drkTitle: 'Volunteering with DRK Dortmund',
      drk: [
        'I have been volunteering with the German Red Cross in Dortmund since June 2025. Since December 2025 I have served as a medical assistant and support medical service teams at football matches, festivals and concerts.',
        'What counts there is teamwork, calm decisions and practical help on site when many things happen at once.'
      ],
      drkFacts: [
        { label: 'Organization', value: 'DRK Dortmund' },
        { label: 'Active since', value: 'June 2025' },
        { label: 'Qualification', value: 'Medical assistant since December 2025' }
      ],
      drkAlt: 'Tedd Schreiner wearing German Red Cross gear in front of an emergency vehicle',
      stationsTitle: 'Five stations on one time axis.',
      stationsText: 'A row opens the station next to it. The filter shows stations by work area and marks the matching technologies.',
      skillsTitle: 'Capabilities in five areas.',
      skillsText: 'Every tag that has an atlas node jumps straight to it.',
      qualsTitle: 'Qualifications, languages and CV.',
      printTitle: 'CV as PDF',
      printText: 'Opens the print dialog with a compact CV sheet: profile, stations, capabilities and qualifications.',
      profile: 'DevOps Engineer for AWS Cloud, CI/CD, Kubernetes, network automation, ITSM workflows and AI-assisted engineering.',
      technical: 'Infrastructure, automation and operations focused on clean data models, stable pipelines and maintainable systems.',
      volunteering: 'Volunteering with the German Red Cross in Dortmund since June 2025; supporting medical service teams at football matches, festivals and concerts as a medical assistant since December 2025.'
    }
  };

  /*
   * src/content/projects/{de,en}/*.mdx, retold in the first person and in four parts:
   * situation, guardrails, implementation (role, approach, solution) and outcome
   * (result, lessons). `solution` and `technologies` are quoted by the atlas inspector.
   */
  var casesCopy = {
    de: {
      title: 'Drei Case Studies aus dem Netzwerkbetrieb.',
      lede: 'Anonymisiert, aber konkret: Ausgangslage, Guardrails, Umsetzung – und was ich daraus mitgenommen habe.',
      note: 'Alle drei Case Studies sind anonymisiert: keine nicht öffentlichen Namen, keine produktiven Netzstrukturen.'
    },
    en: {
      title: 'Three case studies from network operations.',
      lede: 'Anonymised but concrete: the starting point, the guardrails, the implementation – and what I took away from it.',
      note: 'All three case studies are anonymised: no non-public names, no production network structures.'
    }
  };

  var cases = [
    {
      slug: 'network-source-of-truth-idoit',
      category: 'Network Automation',
      topic: 'network',
      title: { de: 'Network Source of Truth mit i-doit', en: 'Network Source of Truth with i-doit' },
      description: {
        de: 'Strukturierte Netzwerkdaten als belastbare Grundlage für Inventar, Betrieb und Automatisierung.',
        en: 'Structured network data as a reliable foundation for inventory, operations and automation.'
      },
      situation: {
        de: [
          'Netzwerkdaten lagen in verschiedenen Systemen, Exporten und Pflegekontexten. Für Betrieb, Dokumentation und Automatisierung fehlte eine zentrale, nachvollziehbare Sicht auf Geräte, Beziehungen, Verantwortlichkeiten und Metadaten.',
          'Die eigentliche Frage war deshalb nicht, ob Objekte erfasst sind, sondern ob sie sich so pflegen lassen, dass sie technische Entscheidungen und wiederholbare Abläufe tragen.'
        ],
        en: [
          'Network data was spread across different systems, exports and maintenance contexts. Operations, documentation and automation lacked a central, traceable view of devices, relationships, responsibilities and metadata.',
          'So the real question was not whether objects were captured, but whether they could be maintained in a form that supports technical decisions and repeatable workflows.'
        ]
      },
      guardrails: {
        de: [
          'Das Datenmodell muss im Betrieb pflegbar bleiben – nicht nur für eine einmalige Migration funktionieren.',
          'Automatisierung setzt nur auf Informationen auf, deren Bedeutung und Pflegeweg klar genug sind.',
          'Uneinheitliche Datenqualität wird sichtbar gemacht, statt vorschnell Automatismen daraus abzuleiten.',
          'Vertrauliches bleibt abstrahiert: keine nicht öffentlichen Namen, produktiven Netzstrukturen oder konkreten Systeme.'
        ],
        en: [
          'The data model has to stay maintainable in day-to-day operations – not just work for a one-time migration.',
          'Automation only builds on information whose meaning and maintenance path are clear enough.',
          'Inconsistent data quality is made visible instead of being turned into premature automation.',
          'Confidential details stay abstracted: no non-public names, production network structures or concrete internal systems.'
        ]
      },
      role: {
        de: 'Ich habe die Netzwerkdaten fachlich strukturiert: Objekt- und Beziehungsmodelle abgeleitet, Datenqualität bewertet, Pflegeverantwortung mitgedacht und REST-Schnittstellen eingeordnet.',
        en: 'I structured the network data model: derived object and relationship models, assessed data quality, accounted for maintenance ownership and classified the REST interfaces.'
      },
      approach: {
        de: [
          'Ich habe bestehende Datenquellen und Pflegekontexte sortiert: Was beschreibt ein Gerät, was eine Beziehung, was ist Betriebsnotiz und was ein automatisierungsrelevantes Attribut?',
          'Objekte, Felder und Beziehungen habe ich so modelliert, dass sie für Menschen lesbar und für Schnittstellen nutzbar bleiben.',
          'Pflege- und Validierungsregeln habe ich von Anfang an mitgedacht, damit die Source of Truth nicht zur Ablage für historische Daten wird.',
          'Automatisierung habe ich bewusst nachgelagert: erst die Daten verstehen, dann Abläufe darauf aufbauen.'
        ],
        en: [
          'I sorted the existing data sources and maintenance contexts: what describes a device, what a relationship, what is an operational note and what is an attribute automation can rely on?',
          'I modelled objects, fields and relationships so they stay readable for people and usable for interfaces.',
          'I built in maintenance and validation rules from the start so the Source of Truth would not turn into an archive of historical data.',
          'I deliberately kept automation downstream: understand the data first, then build workflows on top of it.'
        ]
      },
      solution: {
        de: 'Ich habe i-doit als Network Source of Truth mit klaren Datenmodellen, Pflegeprozessen und REST-Schnittstellenlogik zusammengedacht. Mein Schwerpunkt lag auf Modellierung, Pflegebarkeit, Datenverantwortung und der Vorbereitung abstrahierter Automatisierungsabläufe.',
        en: 'I positioned i-doit as a Network Source of Truth with clear data models, maintenance processes and REST interface logic. My focus was on modelling, maintainability, data ownership and preparing abstracted automation workflows.'
      },
      technologies: {
        de: ['i-doit', 'NSoT', 'REST APIs', 'Ansible', 'Datenmodellierung', 'Dokumentation'],
        en: ['i-doit', 'NSoT', 'REST APIs', 'Ansible', 'Data Modeling', 'Documentation']
      },
      result: {
        de: 'Entstanden ist eine belastbarere Datenbasis für Dokumentation, Betrieb und spätere Automatisierungsschritte. Netzwerkdaten sind nachvollziehbarer, fachliche Verantwortung ist klarer und technische Annahmen lassen sich besser prüfen.',
        en: 'The outcome is a more reliable data foundation for documentation, operations and later automation steps. Network data is easier to reason about, ownership is clearer and technical assumptions are easier to validate.'
      },
      impact: {
        de: 'Netzwerkdaten sind klarer modelliert und als belastbarere Grundlage für Betrieb, Dokumentation und Automatisierung nutzbar.',
        en: 'Network data is modelled more clearly and usable as a more reliable foundation for operations, documentation and automation.'
      },
      confidentialNote: {
        de: 'Sensible Details, nicht öffentliche Namen, konkrete Netzstrukturen und geschützte Betriebsinformationen habe ich bewusst weggelassen.',
        en: 'I intentionally left out sensitive details, non-public names, concrete network structures and protected operational information.'
      },
      lessons: {
        de: [
          'Eine Source of Truth ist zuerst ein belastbares Datenmodell und erst danach ein Tool.',
          'Automatisierung verstärkt vorhandene Datenqualität; sie ersetzt keine Ownership für Felder, Beziehungen und Pflegewege.',
          'Pflegeprozesse müssen in den Betrieb passen, sonst veraltet selbst ein fachlich gutes Modell.'
        ],
        en: [
          'A Source of Truth is first a reliable data model and only afterwards a tool.',
          'Automation amplifies existing data quality; it does not replace ownership for fields, relationships and maintenance paths.',
          'Maintenance workflows must fit operations, otherwise even a conceptually strong model becomes outdated.'
        ]
      }
    },
    {
      slug: 'network-automation-ansible',
      category: 'Automation',
      topic: 'network',
      title: { de: 'Netzwerkautomatisierung mit Ansible', en: 'Network Automation with Ansible' },
      description: {
        de: 'Wiederholbare Netzwerkänderungen und Abfragen mit Ansible, REST-Schnittstellen und strukturierten Inventardaten.',
        en: 'Repeatable network changes and queries with Ansible, REST interfaces and structured inventory data.'
      },
      situation: {
        de: [
          'Manuelle Netzwerkänderungen und wiederkehrende Abfragen sind fehleranfällig, schwer vergleichbar und oft nur begrenzt nachvollziehbar. Gleichzeitig verhalten sich Netzwerkgeräte anders als Server und brauchen vorsichtigere Guardrails.',
          'Im operativen Netzwerkbetrieb sollten wiederkehrende Tätigkeiten reproduzierbarer werden – ohne produktive Änderungen unnötig zu beschleunigen oder Risiken zu verschleiern.'
        ],
        en: [
          'Manual network changes and recurring queries are error-prone, hard to compare and often only partly traceable. At the same time, network devices behave differently from servers and need more cautious guardrails.',
          'In day-to-day network operations, recurring tasks needed to become more reproducible – without accelerating production changes blindly or hiding risk.'
        ]
      },
      guardrails: {
        de: [
          'Abfrage, Prüfung und Änderung bleiben nachvollziehbar getrennt; produktive Änderungen brauchen klare Eingaben und vorsichtige Ausführung.',
          'Hersteller- und Plattformunterschiede gehören ins Design, ohne die Abläufe unnötig zu verkomplizieren.',
          'Inventardaten müssen vor der Nutzung plausibel sein; fehlerhafte Eingaben dürfen nie stillschweigend in Änderungen münden.',
          'Die Automatisierung wächst inkrementell und erzwingt keine Big-Bang-Umstellung bestehender Betriebsabläufe.'
        ],
        en: [
          'Querying, validation and change stay traceably separate; production changes need clear inputs and cautious execution.',
          'Vendor and platform differences belong in the design without making the workflows unnecessarily complex.',
          'Inventory data has to be plausible before use; incorrect inputs must never silently become production changes.',
          'The automation grows incrementally and does not force a big-bang replacement of established routines.'
        ]
      },
      role: {
        de: 'Ich habe die Automatisierungslogik strukturiert: Aufgaben in kleine, prüfbare Schritte zerlegt, Inventardaten als Eingabe nutzbar gemacht und Guardrails definiert.',
        en: 'I structured the automation logic: broke tasks into small, verifiable steps, made inventory data usable as input and defined the guardrails.'
      },
      approach: {
        de: [
          'Ich habe wiederkehrende Aufgaben nach Risiko und Wiederholbarkeit sortiert, damit zuerst die geeigneten Abläufe automatisiert werden.',
          'Playbooks und Schnittstellenaufrufe habe ich bewusst klein gehalten, damit Eingaben, erwartete Zustände und Ergebnisse prüfbar bleiben.',
          'Validierung und Lesbarkeit habe ich als Teil der Umsetzung behandelt, nicht als nachträgliche Dokumentation.',
          'Jeden Ablauf habe ich mit der Betriebsrealität abgeglichen: Was lässt sich sicher standardisieren, was braucht weiterhin bewusste Prüfung?'
        ],
        en: [
          'I sorted recurring tasks by risk and repeatability so the right workflows were automated first.',
          'I kept playbooks and interface calls deliberately small so inputs, expected states and outcomes stay verifiable.',
          'I treated validation and readability as part of the implementation, not as after-the-fact documentation.',
          'I checked every workflow against operational reality: what can be standardised safely, and what still needs deliberate review?'
        ]
      },
      solution: {
        de: 'Ich habe die Automatisierungsabläufe mit Ansible, REST-Schnittstellen und validierten Inventardaten aufgebaut. Im Fokus: kleine Schritte, Lesbarkeit, Vorabprüfung, nachvollziehbare Changes und klare Grenzen zwischen Informationserhebung und Änderung.',
        en: 'I built the automation flows with Ansible, REST interfaces and validated inventory data. The focus: small steps, readability, pre-checks, traceable changes and clear boundaries between information gathering and change execution.'
      },
      technologies: {
        de: ['Ansible', 'REST', 'YAML', 'Git', 'Aruba', 'HPE/H3C'],
        en: ['Ansible', 'REST', 'YAML', 'Git', 'Aruba', 'HPE/H3C']
      },
      result: {
        de: 'Die Abläufe sind stärker standardisiert, manuelle Wiederholung ist reduziert. Zugleich gibt es eine bessere Grundlage für dokumentierte, prüfbare Netzwerkänderungen.',
        en: 'The workflows are more standardised and manual repetition is reduced. They also provide a stronger foundation for documented, verifiable network changes.'
      },
      impact: {
        de: 'Wiederkehrende Netzwerkabfragen und Änderungen laufen in kleineren, prüfbaren Automatisierungsschritten.',
        en: 'Recurring network queries and changes run as smaller, verifiable automation steps.'
      },
      confidentialNote: {
        de: 'Konkrete Gerätedetails, nicht öffentliche Abläufe und produktive Änderungsinhalte habe ich abstrahiert.',
        en: 'I abstracted specific device details, non-public workflows and production change contents.'
      },
      lessons: {
        de: [
          'Netzwerkautomation braucht Validierung an den Eingaben und an den erwarteten Zuständen, nicht nur ein ausführbares Playbook.',
          'Vendor-Eigenheiten gehören früh ins Design, damit sie nicht als schwer wartbare Sonderfälle wachsen.',
          'Kleine, klar benannte Playbooks sind im Betrieb oft wertvoller als ein großer Alleskönner.'
        ],
        en: [
          'Network automation needs validation at the input layer and at the expected state layer, not just an executable playbook.',
          'Vendor-specific behavior belongs early in the design so it does not grow into hard-to-maintain edge cases.',
          'Small, clearly named playbooks are often more valuable in operations than a single large all-rounder.'
        ]
      }
    },
    {
      slug: 'virtual-network-lab',
      category: 'Infrastructure Lab',
      topic: 'network',
      title: { de: 'Virtuelles Netzwerk-Lab', en: 'Virtual Network Lab' },
      description: {
        de: 'Virtuelle Netzwerkumgebung für relevante Szenarien, Tests und reproduzierbare Automatisierungsabläufe.',
        en: 'Virtual network environment for relevant scenarios, tests and reproducible automation workflows.'
      },
      situation: {
        de: [
          'Netzwerkentscheidungen lassen sich schwer risikobewusst vorbereiten, wenn Verhalten, Abhängigkeiten und Automatisierungsannahmen erst in produktionsnahen Umgebungen sichtbar werden.',
          'Das Lab schließt die Lücke zwischen Dokumentation, Betriebserfahrung und Automatisierung: ein kontrollierter Raum, um Annahmen zu prüfen, Abläufe zu erklären und Änderungen vorzubereiten.'
        ],
        en: [
          'Network decisions are hard to prepare in a risk-aware way when behaviour, dependencies and automation assumptions only become visible in production-like environments.',
          'The lab closes the gap between documentation, operational experience and automation: a controlled space to test assumptions, explain workflows and prepare changes.'
        ]
      },
      guardrails: {
        de: [
          'Keine nicht öffentlichen Netzpläne, Gerätenamen, produktiven Gerätezustände oder vertraulichen Betriebsdetails im Lab.',
          'Virtuelle Szenarien beantworten relevante Fragen, ohne eine produktive Umgebung vollständig nachzubauen.',
          'Testbarkeit und Dokumentierbarkeit zählen mehr als maximale technische Komplexität.',
          'Die Umgebung bleibt für wiederholbare Experimente nutzbar und hängt nicht an implizitem Einzelwissen.'
        ],
        en: [
          'No non-public network diagrams, device names, production device states or confidential operational details in the lab.',
          'Virtual scenarios answer relevant questions without recreating a production environment in full.',
          'Testability and documentability matter more than maximum technical complexity.',
          'The environment stays usable for repeatable experiments and does not depend on implicit individual knowledge.'
        ]
      },
      role: {
        de: 'Ich habe das Lab aufgebaut und fachlich eingeordnet: Szenarien ausgewählt, virtuelle Komponenten strukturiert und Dokumentation mit Tests verbunden.',
        en: 'I built the lab and framed what it is for: selected the scenarios, structured the virtual components and tied documentation to tests.'
      },
      approach: {
        de: [
          'Ich habe Szenarien nach ihrem Nutzen ausgewählt: Welche Betriebsfrage, Designannahme oder Automatisierungsidee soll überprüfbar werden?',
          'Virtuelle Netzwerkbausteine habe ich so kombiniert, dass Verhalten und Abhängigkeiten nachvollziehbar bleiben.',
          'Dokumentation, Testschritte und Automatisierungsideen habe ich zusammen betrachtet, damit das Lab mehr ist als eine technische Spielwiese.',
          'Produktionsnähe habe ich bewusst abstrahiert: genug Realismus für brauchbare Erkenntnisse, keine Offenlegung sensibler Details.'
        ],
        en: [
          'I selected scenarios by practical value: which operational question, design assumption or automation idea should become testable?',
          'I combined virtual network building blocks so behaviour and dependencies stay understandable.',
          'I looked at documentation, test steps and automation ideas together so the lab is more than a technical playground.',
          'I kept production likeness deliberately abstract: enough realism for useful insight, no disclosure of sensitive details.'
        ]
      },
      solution: {
        de: 'Mit EVE-NG und GNS3 habe ich ein virtuelles Lab aufgebaut, das relevante Szenarien abstrahiert nachbildet und Experimente mit Design, Dokumentation, Konfiguration und Automatisierung ermöglicht.',
        en: 'With EVE-NG and GNS3 I built a virtual lab that models relevant scenarios in abstract form and enables experiments with design, documentation, configuration and automation.'
      },
      technologies: {
        de: ['EVE-NG', 'GNS3', 'Virtualisierung', 'Ansible', 'Netzwerkdesign', 'Dokumentation'],
        en: ['EVE-NG', 'GNS3', 'Virtualization', 'Ansible', 'Network Design', 'Documentation']
      },
      result: {
        de: 'Änderungen, Dokumentationsannahmen und Automatisierungsideen lassen sich besser vorbereiten. Das Lab macht technische Diskussionen konkreter, Annahmen testbarer und Betriebswissen expliziter.',
        en: 'Changes, documentation assumptions and automation ideas can be prepared better. The lab makes technical discussions more concrete, assumptions more testable and operational knowledge more explicit.'
      },
      impact: {
        de: 'Technische Annahmen lassen sich kontrolliert testen, dokumentierte Abläufe besser vorbereiten.',
        en: 'Technical assumptions can be tested in a controlled way and documented workflows prepared more effectively.'
      },
      confidentialNote: {
        de: 'Ich beschreibe das Lab ohne nicht öffentliche Netzpläne, Gerätenamen oder produktive Gerätezustände.',
        en: 'I describe the lab without non-public network diagrams, device names or production device states.'
      },
      lessons: {
        de: [
          'Ein Lab muss die richtigen Betriebs- und Designfragen beantworten, nicht jede physische Komponente perfekt kopieren.',
          'Dokumentation wird stärker, wenn sie mit testbaren Annahmen und reproduzierbaren Schritten verbunden ist.',
          'Virtuelle Szenarien helfen, implizites Betriebswissen sichtbar und diskutierbar zu machen.'
        ],
        en: [
          'A lab needs to answer the right operational and design questions, not perfectly replicate every physical component.',
          'Documentation becomes stronger when it is tied to testable assumptions and reproducible steps.',
          'Virtual scenarios help turn implicit operational knowledge into something visible and discussable.'
        ]
      }
    }
  ];

  /*
   * Atlas. The five layers and their order follow the engineering domains of the brief.
   * A connection between two technologies is only listed when a CV station or a case
   * study names both in the same statement; `evidence` points at that statement so the
   * inspector can quote it. Nodes without evidence stay unconnected on purpose.
   */
  var atlas = {
    layers: [
      { id: 'sot', label: { de: 'Source of Truth', en: 'Source of Truth' }, clusters: ['c-net'], topic: 'network' },
      { id: 'auto', label: { de: 'CI/CD & Automation', en: 'CI/CD & Automation' }, clusters: ['c-cicd', 'c-itsm'], topic: 'cicd' },
      { id: 'platform', label: { de: 'Cloud & Platform', en: 'Cloud & Platform' }, clusters: ['c-aws'], topic: 'cloud' },
      { id: 'itsm', label: { de: 'ITSM & Operations', en: 'ITSM & Operations' }, clusters: ['c-itsm'], topic: 'cicd' },
      { id: 'ai', label: { de: 'AI-assisted Software Engineering', en: 'AI-assisted Software Engineering' }, clusters: ['c-ai'], topic: 'exchange' }
    ],
    nodes: [
      { id: 'git', layer: 'sot', col: 0, label: 'Git', match: ['git'], clusters: ['c-cicd'] },
      { id: 'idoit', layer: 'sot', col: 1, label: 'i-doit', match: ['i-doit'], clusters: ['c-net'] },
      { id: 'netbox', layer: 'sot', col: 2, label: 'NetBox', match: ['netbox'], clusters: ['c-net'] },

      { id: 'cicd', layer: 'auto', col: 0, label: 'GitHub Actions', label2: 'GitLab CI', match: ['github actions', 'gitlab ci'], clusters: ['c-cicd'] },
      { id: 'ansible', layer: 'auto', col: 1, label: 'Ansible', match: ['ansible'], clusters: ['c-itsm', 'c-net'] },
      { id: 'python', layer: 'auto', col: 2, label: 'Python', match: ['python'], clusters: ['c-itsm'] },
      { id: 'powershell', layer: 'auto', col: 3, label: 'PowerShell', match: ['powershell'], clusters: ['c-itsm'] },
      { id: 'jenkins', layer: 'auto', col: 4, label: 'Jenkins', match: ['jenkins'], clusters: ['c-cicd'] },

      { id: 'aws', layer: 'platform', col: 0, label: 'AWS', match: ['aws'], clusters: ['c-aws'] },
      { id: 'linux', layer: 'platform', col: 1, label: 'Linux', match: ['linux', 'almalinux'], clusters: ['c-aws'] },
      { id: 'docker', layer: 'platform', col: 2, label: 'Docker', match: ['docker'], clusters: ['c-aws'] },
      { id: 'kubernetes', layer: 'platform', col: 3, label: 'Kubernetes', match: ['kubernetes'], clusters: ['c-aws'] },

      { id: 'rest', layer: 'itsm', col: 2, label: 'REST APIs', match: ['rest', 'rest apis'], clusters: ['c-itsm', 'c-net'] },
      { id: 'jsm', layer: 'itsm', col: 3, label: 'Jira Service', label2: 'Management', match: ['jira service management'], clusters: ['c-itsm'] },

      { id: 'ai-dev', layer: 'ai', col: 0, label: 'AI-assisted', label2: 'Development', match: [], clusters: ['c-ai'] },
      { id: 'ai-flows', layer: 'ai', col: 1, label: 'AI Workflows', match: [], clusters: ['c-ai'] },
      { id: 'code-review', layer: 'ai', col: 2, label: 'Code Review', match: [], clusters: ['c-ai'] },
      { id: 'dev-tooling', layer: 'ai', col: 3, label: 'Developer', label2: 'Tooling', match: [], clusters: ['c-ai'] }
    ],
    edges: [
      { from: 'git', to: 'ansible', evidence: [{ kind: 'case', id: 'network-automation-ansible', field: 'technologies' }] },
      { from: 'idoit', to: 'ansible', evidence: [{ kind: 'case', id: 'network-source-of-truth-idoit', field: 'technologies' }] },
      { from: 'idoit', to: 'rest', evidence: [{ kind: 'case', id: 'network-source-of-truth-idoit', field: 'solution' }] },
      { from: 'netbox', to: 'ansible', evidence: [{ kind: 'station', id: 'wunschgutschein-it', highlight: 3 }] },
      { from: 'netbox', to: 'rest', evidence: [{ kind: 'station', id: 'wunschgutschein-it', highlight: 3 }] },
      { from: 'ansible', to: 'rest', evidence: [{ kind: 'station', id: 'eos-devops', highlight: 0 }, { kind: 'station', id: 'wunschgutschein-it', highlight: 3 }, { kind: 'case', id: 'network-automation-ansible', field: 'solution' }] },
      { from: 'ansible', to: 'linux', evidence: [{ kind: 'station', id: 'eos-devops', highlight: 2 }] },
      { from: 'ansible', to: 'docker', evidence: [{ kind: 'station', id: 'hammelsprung-automation', highlight: 1 }, { kind: 'station', id: 'maxconvert-founder', highlight: 1 }] },
      { from: 'python', to: 'rest', evidence: [{ kind: 'station', id: 'hammelsprung-automation', highlight: 0 }] },
      { from: 'powershell', to: 'jsm', evidence: [{ kind: 'station', id: 'wunschgutschein-it', highlight: 2 }] },
      { from: 'linux', to: 'aws', peer: true, evidence: [{ kind: 'station', id: 'maxconvert-founder', highlight: 0 }] }
    ]
  };

  /*
   * Contact. A topic selects subject and body of an email draft; `{context}` is replaced
   * by the visitor's one-line description or, while that is empty, by `placeholder`.
   * The draft is written from the visitor's point of view and leaves the page only
   * through the visitor's own mail app.
   */
  var contact = {
    copy: {
      de: {
        title: 'Schreiben Sie mir direkt.',
        lede: 'Thema wählen, Entwurf anpassen, aus dem eigenen Mailprogramm senden. Kein Formular, keine Pflichtfelder.',
        greeting: 'Hallo Herr Schreiner,',
        closing: 'Viele Grüße',
        namePlaceholder: '[Ihr Name]',
        directTitle: 'Direkter Kanal',
        directText: 'Lieber ohne Entwurf? Die Adresse genügt.'
      },
      en: {
        title: 'Write to me directly.',
        lede: 'Pick a topic, adjust the draft, send it from your own mail app. No form, no required fields.',
        greeting: 'Hi Tedd,',
        closing: 'Best regards',
        namePlaceholder: '[Your name]',
        directTitle: 'Direct channel',
        directText: 'Rather skip the draft? The address is all you need.'
      }
    },
    topics: [
      {
        id: 'cloud',
        label: { de: 'Cloud & Platform', en: 'Cloud & Platform' },
        hint: {
          de: 'AWS-Infrastruktur, Linux, Container und Kubernetes-Betrieb.',
          en: 'AWS infrastructure, Linux, containers and Kubernetes operations.'
        },
        subject: { de: 'Cloud & Platform: kurzer Austausch', en: 'Cloud & platform: a short conversation' },
        placeholder: {
          de: '[kurz beschreiben, z. B. AWS-Setup, Kubernetes-Betrieb oder Linux-Automatisierung]',
          en: '[describe briefly, e.g. an AWS setup, Kubernetes operations or Linux automation]'
        },
        body: {
          de: 'ich habe mir Ihre Arbeit an AWS-Infrastruktur und Plattformgrundlagen angesehen. Bei uns geht es gerade um Folgendes: {context}\n\nMich interessiert, wie Sie so etwas angehen. Haben Sie Zeit für einen kurzen Austausch?',
          en: 'I had a look at your work on AWS infrastructure and platform foundations. This is what we are currently dealing with: {context}\n\nI would like to hear how you approach something like this. Do you have time for a short conversation?'
        }
      },
      {
        id: 'cicd',
        label: { de: 'CI/CD & Automation', en: 'CI/CD & Automation' },
        hint: {
          de: 'Build- und Release-Pipelines, Deployment-Automation, ITSM-Workflows.',
          en: 'Build and release pipelines, deployment automation, ITSM workflows.'
        },
        subject: { de: 'CI/CD & Automation: kurzer Austausch', en: 'CI/CD & automation: a short conversation' },
        placeholder: {
          de: '[kurz beschreiben, z. B. Release-Workflows, Deployment-Automation oder ITSM-Abläufe]',
          en: '[describe briefly, e.g. release workflows, deployment automation or ITSM processes]'
        },
        body: {
          de: 'Ihre Arbeit an CI/CD-Pipelines und Automatisierung hat mich neugierig gemacht. Wir beschäftigen uns gerade mit Folgendem: {context}\n\nWie würden Sie das angehen? Ich freue mich über einen kurzen Austausch.',
          en: 'Your work on CI/CD pipelines and automation caught my attention. This is what we are working on right now: {context}\n\nHow would you approach it? I would appreciate a short conversation.'
        }
      },
      {
        id: 'network',
        label: { de: 'Network & NSoT', en: 'Network & NSoT' },
        hint: {
          de: 'Network Source of Truth, Ansible, REST APIs und sichere Netzwerkänderungen.',
          en: 'Network Source of Truth, Ansible, REST APIs and safe network changes.'
        },
        subject: { de: 'Network & NSoT: kurzer Austausch', en: 'Network & NSoT: a short conversation' },
        placeholder: {
          de: '[kurz beschreiben, z. B. Datenmodell, Ansible-Abläufe oder ein Netzwerk-Lab]',
          en: '[describe briefly, e.g. a data model, Ansible workflows or a network lab]'
        },
        body: {
          de: 'Ihre Case Studies zu Network Source of Truth und Netzwerkautomatisierung treffen ziemlich genau, woran wir arbeiten: {context}\n\nDazu würde ich mich gern mit Ihnen austauschen. Wann passt es Ihnen?',
          en: 'Your case studies on Network Source of Truth and network automation are close to what we are working on: {context}\n\nI would like to compare notes with you. When would suit you?'
        }
      },
      {
        id: 'exchange',
        label: { de: 'Austausch', en: 'Open exchange' },
        hint: {
          de: 'Fachlicher Austausch, Feedback zu einer Case Study oder eine offene Frage.',
          en: 'Talking shop, feedback on a case study or an open question.'
        },
        subject: { de: 'Fachlicher Austausch', en: 'Talking shop' },
        placeholder: {
          de: '[zwei, drei Sätze zum Thema]',
          en: '[two or three sentences on the topic]'
        },
        body: {
          de: 'ich bin auf Ihre Seite gestoßen und würde mich gern fachlich austauschen. Konkret geht es um: {context}\n\nMelden Sie sich gern, wenn es passt.',
          en: 'I came across your site and would like to talk shop. Specifically: {context}\n\nFeel free to get back to me whenever it suits you.'
        }
      }
    ]
  };

  /*
   * Legal texts, copied from src/pages/impressum.astro, src/pages/datenschutz.astro and
   * the /en versions. They describe the production website; text in `backticks` is code.
   * `address` and `contact` are slots that the renderer fills from `site`.
   */
  var legal = {
    impressum: {
      de: {
        title: 'Impressum',
        description: 'Angaben gemäß § 5 DDG und Kontaktinformationen.',
        sections: [
          { h: 'Angaben gemäß § 5 DDG', address: 'full' },
          { h: 'Kontakt', contact: 'E-Mail' },
          { h: 'Verantwortlich für den Inhalt', p: ['Verantwortlich für journalistisch-redaktionelle Inhalte im Sinne von § 18 Abs. 2 MStV:'], address: 'short' },
          { h: 'Verbraucherstreitbeilegung', p: ['Ich bin nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.'] },
          { h: 'Haftung für Inhalte', p: ['Die Inhalte dieser Website wurden mit Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte kann ich jedoch keine Gewähr übernehmen. Gesetzliche Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen bleiben unberührt.'] },
          { h: 'Haftung für Links', p: ['Diese Website enthält Links zu externen Websites Dritter, auf deren Inhalte ich keinen Einfluss habe. Für diese fremden Inhalte ist stets der jeweilige Anbieter oder Betreiber der verlinkten Seiten verantwortlich. Bei Bekanntwerden von Rechtsverletzungen entferne ich entsprechende Links.'] },
          { h: 'Urheberrecht', p: ['Die auf dieser Website erstellten Inhalte und Werke unterliegen dem deutschen Urheberrecht. Beiträge Dritter werden als solche gekennzeichnet. Jede Verwertung außerhalb der Grenzen des Urheberrechts bedarf der vorherigen Zustimmung des jeweiligen Rechteinhabers.'] }
        ]
      },
      en: {
        title: 'Legal Notice',
        description: 'Provider information and contact details.',
        sections: [
          { h: 'Provider Information', address: 'full' },
          { h: 'Contact', contact: 'Email' },
          { h: 'Responsible for Content', name: true },
          { h: 'Dispute Resolution', p: ['I am neither obliged nor willing to participate in dispute resolution proceedings before a consumer arbitration board.'] },
          { h: 'Liability for Content', p: ['The contents of this website have been created with care. However, I cannot guarantee the accuracy, completeness or timeliness of the content.'] },
          { h: 'Liability for Links', p: ['This website contains links to external third-party websites over whose contents I have no control. The respective provider or operator is always responsible for the content of the linked pages.'] },
          { h: 'Copyright', p: ['The content and works created on this website are subject to German copyright law. Contributions by third parties are marked as such where applicable.'] }
        ]
      }
    },
    datenschutz: {
      de: {
        title: 'Datenschutzerklärung',
        description: 'Hinweise zur Verarbeitung personenbezogener Daten auf dieser statischen Website.',
        lead: 'In dieser Datenschutzerklärung informiere ich darüber, welche personenbezogenen Daten beim Besuch dieser Website und bei einer Kontaktaufnahme verarbeitet werden.',
        sections: [
          { h: 'Verantwortlicher', address: 'full', contact: 'E-Mail' },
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
        description: 'Information about the processing of personal data on this static website.',
        lead: 'This privacy policy explains which personal data is processed when you visit this website or get in touch with me.',
        sections: [
          { h: 'Controller', address: 'full', contact: 'Email' },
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

  root.TS_DATA = {
    site: site,
    images: images,
    home: home,
    pillars: pillars,
    clusters: clusters,
    education: education,
    languages: languages,
    stations: stations,
    careerDomains: careerDomains,
    record: record,
    casesCopy: casesCopy,
    cases: cases,
    atlas: atlas,
    contact: contact,
    legal: legal
  };
})(typeof window !== 'undefined' ? window : globalThis);
