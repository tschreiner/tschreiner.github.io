/* Prototype 5 — Live DevOps Engineering Studio
 * data.js: facts, copy, model and interface wording. Classic script, no
 * imports, so the prototype runs from file:// as well as over HTTP.
 */
(function () {
  'use strict';
  var V5 = (window.V5 = window.V5 || {});

  /* ------------------------------------------------------------------------
   * 1) FACTS — carried over unchanged from the repository content:
   *    site data, skill clusters, education, languages, inquiry areas,
   *    the five career stations and the legal texts (Impressum, Datenschutz).
   * --------------------------------------------------------------------- */
  V5.content = {
    "site": {
      "name": "Tedd Schreiner",
      "domain": "teddschreiner.de",
      "url": "https://teddschreiner.de",
      "email": "info@teddschreiner.de",
      "address": {
        "street": "Nordring 56",
        "postalCode": "59929",
        "city": "Brilon",
        "country": "Deutschland"
      },
      "social": {
        "github": "https://github.com/tschreiner",
        "linkedin": "https://www.linkedin.com/in/teddschreiner/",
        "xing": "https://www.xing.com/profile/Tedd_Schreiner"
      },
      "de": {
        "title": "Tedd Schreiner | DevOps Engineer für AWS Cloud, Automation & AI-assisted Software Engineering",
        "description": "Tedd Schreiner ist DevOps Engineer mit Fokus auf AWS Cloud, CI/CD, Kubernetes, Infrastrukturautomatisierung, Netzwerkautomatisierung, ITSM-Prozesse und AI-assisted Software Engineering.",
        "jobTitle": "DevOps Engineer für AWS Cloud, Automation und AI-assisted Software Engineering"
      },
      "en": {
        "title": "Tedd Schreiner | DevOps Engineer for AWS Cloud, Automation & AI-assisted Software Engineering",
        "description": "Tedd Schreiner is a DevOps Engineer focused on AWS Cloud, CI/CD, Kubernetes, infrastructure automation, network automation, ITSM workflows and AI-assisted software engineering.",
        "jobTitle": "DevOps Engineer for AWS Cloud, Automation and AI-assisted Software Engineering"
      }
    },
    "skillClusters": {
      "de": [
        {
          "title": "AWS Cloud & Infrastructure",
          "description": "AWS-Infrastruktur, Linux, Container und belastbare Plattformgrundlagen im Betrieb.",
          "items": [
            "AWS",
            "Linux",
            "Docker",
            "Kubernetes",
            "Cloud Infrastructure",
            "Infrastructure Operations"
          ]
        },
        {
          "title": "CI/CD & Deployment Automation",
          "description": "Build-, Test- und Release-Pipelines mit prüfbaren Abläufen und klarer Übergabe.",
          "items": [
            "GitHub Actions",
            "GitLab CI",
            "Jenkins",
            "Git",
            "Deployment Automation",
            "Release Workflows"
          ]
        },
        {
          "title": "Automation & ITSM Workflows",
          "description": "Skript- und API-gestützte Prozessautomation zwischen Betrieb, ITSM und Engineering.",
          "items": [
            "Ansible",
            "Python",
            "PowerShell",
            "Jira Service Management",
            "REST APIs",
            "Workflow Automation"
          ]
        },
        {
          "title": "Network Automation & NSoT",
          "description": "Strukturierte Netzwerkdaten, REST-Schnittstellen und prüfbare Netzautomation.",
          "items": [
            "Ansible",
            "i-doit",
            "NetBox",
            "NSoT",
            "REST APIs",
            "Network Automation"
          ]
        },
        {
          "title": "AI-assisted Engineering",
          "description": "AI-gestützte Entwicklung, technische Analyse und automatisierte Workflows.",
          "items": [
            "AI-assisted Development",
            "AI Workflows",
            "Code Review",
            "Automation",
            "Developer Tooling"
          ]
        }
      ],
      "en": [
        {
          "title": "AWS Cloud & Infrastructure",
          "description": "AWS infrastructure, Linux, containers and dependable platform foundations in operations.",
          "items": [
            "AWS",
            "Linux",
            "Docker",
            "Kubernetes",
            "Cloud Infrastructure",
            "Infrastructure Operations"
          ]
        },
        {
          "title": "CI/CD & Deployment Automation",
          "description": "Build, test and release pipelines with verifiable flows and clean handoffs.",
          "items": [
            "GitHub Actions",
            "GitLab CI",
            "Jenkins",
            "Git",
            "Deployment Automation",
            "Release Workflows"
          ]
        },
        {
          "title": "Automation & ITSM Workflows",
          "description": "Scripted and API-driven workflow automation across operations, ITSM and engineering.",
          "items": [
            "Ansible",
            "Python",
            "PowerShell",
            "Jira Service Management",
            "REST APIs",
            "Workflow Automation"
          ]
        },
        {
          "title": "Network Automation & NSoT",
          "description": "Structured network data, REST interfaces and verifiable network automation.",
          "items": [
            "Ansible",
            "i-doit",
            "NetBox",
            "NSoT",
            "REST APIs",
            "Network Automation"
          ]
        },
        {
          "title": "AI-assisted Engineering",
          "description": "AI-assisted development, technical analysis and automated engineering workflows.",
          "items": [
            "AI-assisted Development",
            "AI Workflows",
            "Code Review",
            "Automation",
            "Developer Tooling"
          ]
        }
      ]
    },
    "education": {
      "de": [
        {
          "title": "IHK-zertifizierter Fachinformatiker für Anwendungsentwicklung",
          "institution": "MyBOOM Internet GmbH",
          "date": "2012 - 2015"
        },
        {
          "title": "IHK-zertifizierter Ausbilder für Fachinformatiker Systemintegration",
          "institution": "IHK Arnsberg",
          "date": "2022"
        }
      ],
      "en": [
        {
          "title": "Certified Specialist in Application Development",
          "institution": "MyBOOM Internet GmbH",
          "date": "2012 - 2015"
        },
        {
          "title": "Certified Trainer for IT Specialists in Systems Integration",
          "institution": "IHK Arnsberg",
          "date": "2022"
        }
      ]
    },
    "languages": {
      "de": [
        {
          "name": "Deutsch",
          "level": "Muttersprache"
        },
        {
          "name": "Englisch",
          "level": "Verhandlungssicher"
        }
      ],
      "en": [
        {
          "name": "German",
          "level": "Native"
        },
        {
          "name": "English",
          "level": "Professional working proficiency"
        }
      ]
    },
    "inquiryAreas": {
      "de": [
        {
          "title": "DevOps & AWS Cloud",
          "text": "AWS-Infrastruktur, Linux, stabiler Betrieb und automatisierte Plattformgrundlagen."
        },
        {
          "title": "CI/CD & Software Delivery",
          "text": "GitHub/GitLab Workflows, Build- und Release-Strecken mit nachvollziehbaren Änderungen."
        },
        {
          "title": "Kubernetes & Platform",
          "text": "Containerisierte Umgebungen, Plattformlogik und wiederholbare Betriebsprozesse."
        },
        {
          "title": "Automation & AI Workflows",
          "text": "ITSM-, Infrastruktur- und Engineering-Prozesse — skriptbasiert und AI-gestützt."
        },
        {
          "title": "Network Automation",
          "text": "Network Source of Truth, Ansible, REST APIs und vorsichtige Automation im Netzbetrieb."
        }
      ],
      "en": [
        {
          "title": "DevOps & AWS Cloud",
          "text": "AWS infrastructure, Linux, dependable operations and automated platform foundations."
        },
        {
          "title": "CI/CD & Software Delivery",
          "text": "GitHub/GitLab workflows, build and release pipelines with traceable changes."
        },
        {
          "title": "Kubernetes & Platform",
          "text": "Containerized environments, platform architecture and repeatable operational workflows."
        },
        {
          "title": "Automation & AI Workflows",
          "text": "ITSM, infrastructure and engineering workflows — scripted and AI-assisted."
        },
        {
          "title": "Network Automation",
          "text": "Network Source of Truth, Ansible, REST APIs and safe automation in network operations."
        }
      ]
    },
    "experience": [
      {
        "key": "eos-devops",
        "startDate": "2022-09",
        "endDate": null,
        "current": true,
        "en": {
          "role": "DevOps Engineer",
          "company": "EOS Technology Solutions GmbH",
          "location": "Hamburg",
          "summary": "Current role focused on network automation, source-of-truth data, Linux automation and operational engineering.",
          "highlights": [
            "Network automation with Ansible, REST and vendor-specific network platforms.",
            "Building and maintaining a Network Source of Truth with i-doit as a foundation for operations, documentation and automation.",
            "Linux system administration and automation with AlmaLinux, Foreman and Ansible.",
            "Virtual network lab for topology understanding, testing and reproducible scenarios."
          ],
          "technologies": [
            "Ansible",
            "i-doit",
            "REST APIs",
            "Network Platforms",
            "AlmaLinux",
            "Foreman",
            "EVE-NG",
            "GNS3"
          ]
        },
        "de": {
          "role": "DevOps Engineer",
          "company": "EOS Technology Solutions GmbH",
          "location": "Hamburg",
          "summary": "Aktuelle Rolle mit Schwerpunkt auf Netzwerkautomatisierung, Source-of-Truth-Daten, Linux-Automation und technischem Betrieb.",
          "highlights": [
            "Netzwerkautomatisierung mit Ansible, REST und herstellerspezifischen Netzwerkplattformen.",
            "Aufbau und Pflege einer Network Source of Truth mit i-doit als Grundlage für Betrieb, Dokumentation und Automatisierung.",
            "Linux-Systemadministration und Automatisierung mit AlmaLinux, Foreman und Ansible.",
            "Virtual Network Lab für Topologieverständnis, Tests und reproduzierbare Szenarien."
          ],
          "technologies": [
            "Ansible",
            "i-doit",
            "REST APIs",
            "Netzwerkplattformen",
            "AlmaLinux",
            "Foreman",
            "EVE-NG",
            "GNS3"
          ]
        }
      },
      {
        "key": "wunschgutschein-it",
        "startDate": "2020-01",
        "endDate": "2022-08",
        "current": false,
        "en": {
          "role": "IT Systems Administrator",
          "company": "Wunschgutschein GmbH",
          "location": "Brilon",
          "summary": "Broad infrastructure role in a growing environment with focus on modernization, ITSM, monitoring and automation.",
          "highlights": [
            "Modernization of network, server, database and monitoring systems.",
            "Introduction of Microsoft 365 and endpoint management processes.",
            "Automation of ITSM workflows with Jira Service Management, PowerShell and CI workflows.",
            "Building IPAM and automation foundations with NetBox, REST, Ansible and NAPALM."
          ],
          "technologies": [
            "Microsoft 365",
            "PowerShell",
            "Ansible",
            "NetBox",
            "Jira Service Management",
            "PRTG",
            "Graylog",
            "Docker"
          ]
        },
        "de": {
          "role": "IT-Systemadministrator",
          "company": "Wunschgutschein GmbH",
          "location": "Brilon",
          "summary": "Breite Infrastrukturrolle in einem wachsenden Umfeld mit Fokus auf Modernisierung, ITSM, Monitoring und Automatisierung.",
          "highlights": [
            "Modernisierung von Netzwerk-, Server-, Datenbank- und Monitoring-Systemen.",
            "Einführung von Microsoft 365 und Endpoint-Management-Prozessen.",
            "Automatisierung von ITSM-Abläufen mit Jira Service Management, PowerShell und CI-Workflows.",
            "Aufbau von IPAM- und Automatisierungsgrundlagen mit NetBox, REST, Ansible und NAPALM."
          ],
          "technologies": [
            "Microsoft 365",
            "PowerShell",
            "Ansible",
            "NetBox",
            "Jira Service Management",
            "PRTG",
            "Graylog",
            "Docker"
          ]
        }
      },
      {
        "key": "hammelsprung-automation",
        "startDate": "2018-09",
        "endDate": "2019-12",
        "current": false,
        "en": {
          "role": "Head of Online Marketing",
          "company": "HAMMELSPRUNG GmbH",
          "location": "Brilon",
          "summary": "Combination of campaign automation, web projects and responsibility for on-premise and cloud infrastructure.",
          "highlights": [
            "Automated evaluation of campaign KPIs with Python and APIs.",
            "Deployment workflows for landing pages and niche sites with Ansible and Docker.",
            "Operating cloud and on-premise systems for internal and external web projects."
          ],
          "technologies": [
            "Python",
            "REST",
            "Ansible",
            "Docker",
            "AWS",
            "WordPress"
          ]
        },
        "de": {
          "role": "Head of Online Marketing",
          "company": "HAMMELSPRUNG GmbH",
          "location": "Brilon",
          "summary": "Verbindung aus Kampagnenautomation, Webprojekten und Verantwortung für On-Premise- sowie Cloud-Infrastruktur.",
          "highlights": [
            "Automatisierte Auswertung von Kampagnen-KPIs mit Python und APIs.",
            "Deployment-Prozesse für Landing Pages und Nischenseiten mit Ansible und Docker.",
            "Betrieb von Cloud- und On-Premise-Systemen für interne und externe Webprojekte."
          ],
          "technologies": [
            "Python",
            "REST",
            "Ansible",
            "Docker",
            "AWS",
            "WordPress"
          ]
        }
      },
      {
        "key": "maxconvert-founder",
        "startDate": "2017-08",
        "endDate": "2019-07",
        "current": false,
        "en": {
          "role": "Founder and Software Developer",
          "company": "maxconvert UG (haftungsbeschränkt)",
          "location": "Brilon",
          "summary": "Independent work on web projects, Linux systems and automated development and operations environments.",
          "highlights": [
            "Administration of Linux systems and AWS-based environments.",
            "Building development, staging and production workflows with Vagrant, Docker and Ansible.",
            "Implementing own client and product projects as founder."
          ],
          "technologies": [
            "PHP",
            "Symfony",
            "Docker",
            "Ansible",
            "AWS",
            "Linux"
          ]
        },
        "de": {
          "role": "Gründer und Softwareentwickler",
          "company": "maxconvert UG (haftungsbeschränkt)",
          "location": "Brilon",
          "summary": "Selbstständige Arbeit an Webprojekten, Linux-Systemen und automatisierten Entwicklungs- und Betriebsumgebungen.",
          "highlights": [
            "Administration von Linux-Systemen und AWS-basierten Umgebungen.",
            "Aufbau von Development-, Staging- und Produktionsabläufen mit Vagrant, Docker und Ansible.",
            "Umsetzung eigener Kunden- und Produktprojekte als Gründer."
          ],
          "technologies": [
            "PHP",
            "Symfony",
            "Docker",
            "Ansible",
            "AWS",
            "Linux"
          ]
        }
      },
      {
        "key": "myboom-developer",
        "startDate": "2015-07",
        "endDate": "2018-08",
        "current": false,
        "en": {
          "role": "Software Developer",
          "company": "MyBOOM Internet GmbH",
          "location": "Bottrop",
          "summary": "Development of web applications, shop extensions and integrations in an employed e-commerce environment.",
          "highlights": [
            "Development of web applications, shop extensions and integrations.",
            "Use of PHP, Symfony and Magento in production shop projects.",
            "Contribution to development and staging environments with Vagrant and Docker."
          ],
          "technologies": [
            "PHP",
            "Symfony",
            "Magento",
            "Docker",
            "Vagrant"
          ]
        },
        "de": {
          "role": "Software Developer",
          "company": "MyBOOM Internet GmbH",
          "location": "Bottrop",
          "summary": "Entwicklung von Webanwendungen, Shop-Erweiterungen und Integrationen im angestellten E-Commerce-Umfeld.",
          "highlights": [
            "Entwicklung von Webanwendungen, Shop-Erweiterungen und Integrationen.",
            "Einsatz von PHP, Symfony und Magento in produktiven Shop-Projekten.",
            "Mitwirkung an Development- und Staging-Umgebungen mit Vagrant und Docker."
          ],
          "technologies": [
            "PHP",
            "Symfony",
            "Magento",
            "Docker",
            "Vagrant"
          ]
        }
      }
    ],
    "legal": {
      "imprint": {
        "de": {
          "title": "Impressum",
          "description": "Angaben gemäß § 5 DDG und Kontaktinformationen.",
          "blocks": [
            {
              "h": "Angaben gemäß § 5 DDG"
            },
            {
              "p": "Tedd Schreiner\nNordring 56\n59929 Brilon\nDeutschland"
            },
            {
              "h": "Kontakt"
            },
            {
              "p": "E-Mail: info@teddschreiner.de"
            },
            {
              "h": "Verantwortlich für den Inhalt"
            },
            {
              "p": "Verantwortlich für journalistisch-redaktionelle Inhalte im Sinne von § 18 Abs. 2 MStV:"
            },
            {
              "p": "Tedd Schreiner\nNordring 56\n59929 Brilon"
            },
            {
              "h": "Verbraucherstreitbeilegung"
            },
            {
              "p": "Ich bin nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen."
            },
            {
              "h": "Haftung für Inhalte"
            },
            {
              "p": "Die Inhalte dieser Website wurden mit Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte kann ich jedoch keine Gewähr übernehmen. Gesetzliche Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen bleiben unberührt."
            },
            {
              "h": "Haftung für Links"
            },
            {
              "p": "Diese Website enthält Links zu externen Websites Dritter, auf deren Inhalte ich keinen Einfluss habe. Für diese fremden Inhalte ist stets der jeweilige Anbieter oder Betreiber der verlinkten Seiten verantwortlich. Bei Bekanntwerden von Rechtsverletzungen entferne ich entsprechende Links."
            },
            {
              "h": "Urheberrecht"
            },
            {
              "p": "Die auf dieser Website erstellten Inhalte und Werke unterliegen dem deutschen Urheberrecht. Beiträge Dritter werden als solche gekennzeichnet. Jede Verwertung außerhalb der Grenzen des Urheberrechts bedarf der vorherigen Zustimmung des jeweiligen Rechteinhabers."
            }
          ]
        },
        "en": {
          "title": "Legal Notice",
          "description": "Provider information and contact details.",
          "blocks": [
            {
              "h": "Provider Information"
            },
            {
              "p": "Tedd Schreiner\nNordring 56\n59929 Brilon\nDeutschland"
            },
            {
              "h": "Contact"
            },
            {
              "p": "Email: info@teddschreiner.de"
            },
            {
              "h": "Responsible for Content"
            },
            {
              "p": "Tedd Schreiner"
            },
            {
              "h": "Dispute Resolution"
            },
            {
              "p": "I am neither obliged nor willing to participate in dispute resolution proceedings before a consumer arbitration board."
            },
            {
              "h": "Liability for Content"
            },
            {
              "p": "The contents of this website have been created with care. However, I cannot guarantee the accuracy, completeness or timeliness of the content."
            },
            {
              "h": "Liability for Links"
            },
            {
              "p": "This website contains links to external third-party websites over whose contents I have no control. The respective provider or operator is always responsible for the content of the linked pages."
            },
            {
              "h": "Copyright"
            },
            {
              "p": "The content and works created on this website are subject to German copyright law. Contributions by third parties are marked as such where applicable."
            }
          ]
        }
      },
      "privacy": {
        "de": {
          "title": "Datenschutzerklärung",
          "description": "Hinweise zur Verarbeitung personenbezogener Daten auf dieser statischen Website.",
          "blocks": [
            {
              "p": "In dieser Datenschutzerklärung informiere ich darüber, welche personenbezogenen Daten beim Besuch dieser Website und bei einer Kontaktaufnahme verarbeitet werden."
            },
            {
              "h": "Verantwortlicher"
            },
            {
              "p": "Tedd Schreiner\nNordring 56\n59929 Brilon\nDeutschland\nE-Mail: info@teddschreiner.de"
            },
            {
              "h": "Grundsätze"
            },
            {
              "p": "Diese Website ist eine statische Astro-Seite. Ich binde keine externen Webfonts und keine eingebetteten Inhalte von Drittplattformen ein. Google Analytics wird nur geladen, wenn Sie zuvor über den Cookie-Hinweis in die Statistik-Verarbeitung eingewilligt haben."
            },
            {
              "h": "Hosting und Serverlogs"
            },
            {
              "p": "Beim Aufruf der Website werden technisch notwendige Daten verarbeitet, damit die Seite an Ihr Endgerät ausgeliefert werden kann. Dazu können insbesondere IP-Adresse, Datum und Uhrzeit des Abrufs, aufgerufene Datei, übertragene Datenmenge, Referrer-URL, Browser- und Betriebssysteminformationen sowie der anfragende Provider gehören."
            },
            {
              "p": "Die Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Mein berechtigtes Interesse liegt im sicheren, stabilen und effizienten Betrieb der Website. Soweit Hosting-Dienstleister oder Content-Delivery-Netzwerke eingesetzt werden, verarbeiten diese Daten im Rahmen der technischen Bereitstellung der Website."
            },
            {
              "h": "Kontaktaufnahme"
            },
            {
              "p": "Wenn Sie mich per E-Mail kontaktieren, verarbeite ich die von Ihnen übermittelten Daten, insbesondere Ihre E-Mail-Adresse, den Inhalt der Nachricht und gegebenenfalls weitere von Ihnen angegebene Kontaktdaten. Die Verarbeitung erfolgt zur Bearbeitung der Anfrage auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Wenn die Anfrage auf den Abschluss oder die Durchführung eines Vertrags gerichtet ist, erfolgt die Verarbeitung zusätzlich auf Grundlage von Art. 6 Abs. 1 lit. b DSGVO."
            },
            {
              "p": "Wenn Sie das Kontaktformular nutzen, werden Name, E-Mail-Adresse, Organisation, Betreff, Nachricht, optional angehängte Dateien und technische Versanddaten verarbeitet, um die Anfrage an meine Kontaktadresse zu übermitteln. Für den technischen E-Mail-Versand wird Resend genutzt. Hochgeladene Dateien werden nicht dauerhaft auf dem Server gespeichert, sondern nur zur Weiterleitung der Anfrage verarbeitet. Bitte senden Sie keine sensiblen oder unnötigen Daten mit. Die Daten werden nicht für Newsletter, Tracking oder Werbung verwendet."
            },
            {
              "h": "Cookies und lokale Speicherung"
            },
            {
              "p": "Diese Website speichert technisch notwendige lokale Einstellungen, insbesondere Ihre Cookie-Auswahl. Wenn Sie Statistik-Cookies ablehnen, wird Google Analytics nicht geladen und es werden keine Analytics-Cookies gesetzt. Wenn Sie Statistik-Cookies akzeptieren, kann Google Analytics Cookies wie <code>_ga</code> setzen, um wiederkehrende Besuche und Interaktionen statistisch auszuwerten."
            },
            {
              "h": "Google Analytics"
            },
            {
              "p": "Diese Website nutzt nach Ihrer Einwilligung Google Analytics 4, einen Webanalysedienst von Google. Anbieter ist Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland. Die Mess-ID lautet <code>G-W6T1TJ8W7N</code>."
            },
            {
              "p": "Google Analytics wird mit Consent Mode eingesetzt. Vor Ihrer Einwilligung ist die Analytics-Speicherung deaktiviert, das Google-Analytics-Skript wird nicht geladen und es werden keine Analytics-Events gesendet. Nach Ihrer Einwilligung werden insbesondere Seitenaufrufe und ausgewählte Interaktionen erfasst, zum Beispiel Klicks auf Projekt-, Blog-, Kontakt-, Social- und E-Mail-Links sowie erfolgreiche Kontaktformular-Anfragen."
            },
            {
              "p": "Die Verarbeitung erfolgt auf Grundlage Ihrer Einwilligung nach Art. 6 Abs. 1 lit. a DSGVO. Sie können Ihre Auswahl jederzeit über die Schaltfläche „Cookie-Einstellungen“ am unteren linken Seitenrand ändern oder widerrufen. Beim Widerruf werden lokal erreichbare Google-Analytics-Cookies gelöscht und keine weiteren Analytics-Events gesendet."
            },
            {
              "h": "Empfänger personenbezogener Daten"
            },
            {
              "p": "Personenbezogene Daten werden nicht an Dritte verkauft oder zu Werbezwecken weitergegeben. Eine Weitergabe kann erfolgen, wenn sie zur technischen Bereitstellung der Website, zur Bearbeitung einer Anfrage, zur Erfüllung gesetzlicher Pflichten oder zur Wahrung berechtigter Interessen erforderlich ist."
            },
            {
              "h": "Speicherdauer"
            },
            {
              "p": "Personenbezogene Daten werden nur so lange gespeichert, wie es für die jeweiligen Zwecke erforderlich ist oder gesetzliche Aufbewahrungspflichten bestehen. E-Mail-Anfragen lösche ich, wenn die Anfrage abschließend bearbeitet ist und keine gesetzlichen oder berechtigten Gründe für eine weitere Speicherung bestehen."
            },
            {
              "h": "Ihre Rechte"
            },
            {
              "p": "Sie haben im Rahmen der gesetzlichen Voraussetzungen das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit sowie Widerspruch gegen bestimmte Verarbeitungen. Soweit eine Verarbeitung auf Einwilligung beruht, können Sie diese Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen."
            },
            {
              "p": "Sie haben außerdem das Recht, sich bei einer Datenschutzaufsichtsbehörde zu beschweren, wenn Sie der Ansicht sind, dass die Verarbeitung Ihrer personenbezogenen Daten gegen Datenschutzrecht verstößt."
            },
            {
              "h": "Änderungen dieser Datenschutzerklärung"
            },
            {
              "p": "Ich passe diese Datenschutzerklärung an, wenn sich die Website, die eingesetzten Dienste oder die rechtlichen Anforderungen ändern."
            },
            {
              "h": "Stand"
            },
            {
              "p": "Juli 2026"
            },
            {
              "h": "Hinweis"
            },
            {
              "p": "Diese Datenschutzerklärung ist auf die derzeitige Website mit zustimmungsbasiertem Google Analytics, ohne externe Einbettungen und ohne Marketing-Tracking zugeschnitten. Wenn später weitere Dienste wie Terminbuchung, Newsletter, Captcha, Karten, Videos oder Zahlungsfunktionen eingebunden werden, muss diese Erklärung entsprechend ergänzt werden."
            }
          ]
        },
        "en": {
          "title": "Privacy Policy",
          "description": "Information about the processing of personal data on this static website.",
          "blocks": [
            {
              "p": "This privacy policy explains which personal data is processed when you visit this website or get in touch with me."
            },
            {
              "h": "Controller"
            },
            {
              "p": "Tedd Schreiner\nNordring 56\n59929 Brilon\nDeutschland\nEmail: info@teddschreiner.de"
            },
            {
              "h": "General Principles"
            },
            {
              "p": "This website is a static Astro site. It does not load external webfonts or embedded third-party content. Google Analytics is only loaded if you explicitly consent to analytics via the cookie prompt."
            },
            {
              "h": "Hosting and Server Logs"
            },
            {
              "p": "When you access the website, technically necessary data may be processed so that the site can be delivered to your device. This may include IP address, date and time of access, requested file, amount of data transferred, referrer URL, browser and operating system information, and the requesting provider."
            },
            {
              "h": "Contact Requests"
            },
            {
              "p": "If you contact me by email, I process the data you provide, especially your email address, the content of the message and any additional contact details you include."
            },
            {
              "p": "If you use the contact form, name, email address, organization, subject, message and technical sending data are processed to forward the inquiry to my contact address. Resend is used for technical email delivery."
            },
            {
              "h": "Cookies and Local Storage"
            },
            {
              "p": "This website stores technically necessary local settings, especially your cookie preference. If you reject analytics cookies, Google Analytics is not loaded and no analytics cookies are set."
            },
            {
              "h": "Google Analytics"
            },
            {
              "p": "After your consent, this website uses Google Analytics 4 provided by Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland. The measurement ID is <code>G-W6T1TJ8W7N</code>."
            },
            {
              "p": "Google Analytics is configured with Consent Mode. Before consent, analytics storage is disabled, the script is not loaded and no analytics events are sent."
            },
            {
              "h": "Recipients of Personal Data"
            },
            {
              "p": "Personal data is not sold or shared for advertising purposes. Disclosure may take place where required for the technical provision of the website, handling an inquiry, fulfilling legal obligations or protecting legitimate interests."
            },
            {
              "h": "Retention Period"
            },
            {
              "p": "Personal data is stored only for as long as necessary for the respective purpose or as required by law."
            },
            {
              "h": "Your Rights"
            },
            {
              "p": "Subject to the applicable legal requirements, you have the right to access, rectification, erasure, restriction of processing, data portability and objection to certain processing activities."
            },
            {
              "h": "Changes to This Privacy Policy"
            },
            {
              "p": "This privacy policy will be updated when the website, the services used or the legal requirements change."
            },
            {
              "h": "Status"
            },
            {
              "p": "July 2026"
            }
          ]
        }
      }
    }
  };

  /* ------------------------------------------------------------------------
   * 2) COPY — the studio's own wording, first person, DE and EN.
   *    Same facts as above and as the three anonymized case studies; no
   *    metrics, no client names, no systems.
   * --------------------------------------------------------------------- */
  var C = V5.content;

  C.nav = {
    de: [
      { key: 'studio', label: 'Studio' },
      { key: 'sandbox', label: 'Sandbox' },
      { key: 'praxis', label: 'Praxis' },
      { key: 'werdegang', label: 'Werdegang' },
      { key: 'kontakt', label: 'Kontakt' }
    ],
    en: [
      { key: 'studio', label: 'Studio' },
      { key: 'sandbox', label: 'Sandbox' },
      { key: 'praxis', label: 'Cases' },
      { key: 'werdegang', label: 'Career' },
      { key: 'kontakt', label: 'Contact' }
    ]
  };

  C.hero = {
    de: {
      eyebrow: 'Live DevOps Engineering Studio',
      title: ['Geprüft automatisiert.', 'Ruhig betrieben.'],
      intro: 'Ich bin Tedd Schreiner, DevOps Engineer. Ich baue AWS-Infrastruktur, CI/CD-Workflows und Automatisierung, die ihre Eingaben prüft, bevor sie etwas ändert. Wie das aussieht, können Sie hier direkt ausprobieren.',
      specs: [
        { label: 'Rolle', value: 'DevOps Engineer' },
        { label: 'Kern-Stack', value: 'AWS · Kubernetes · CI/CD' },
        { label: 'Fokus', value: 'Automation · NSoT · AI Engineering' }
      ],
      ctaSandbox: 'Sandbox starten',
      ctaCases: 'Case Studies',
      ctaContact: 'Kontakt'
    },
    en: {
      eyebrow: 'Live DevOps Engineering Studio',
      title: ['Checked before it ships.', 'Calm when it runs.'],
      intro: 'I\'m Tedd Schreiner, a DevOps engineer. I build AWS infrastructure, CI/CD workflows and automation that validates its inputs before it changes anything. You can try what that looks like right here.',
      specs: [
        { label: 'Role', value: 'DevOps Engineer' },
        { label: 'Core stack', value: 'AWS · Kubernetes · CI/CD' },
        { label: 'Focus', value: 'Automation · NSoT · AI Engineering' }
      ],
      ctaSandbox: 'Start the sandbox',
      ctaCases: 'Case studies',
      ctaContact: 'Contact'
    }
  };

  C.sections = {
    de: {
      sandbox: {
        eyebrow: 'Sandbox',
        title: 'Drei Abläufe, die anhalten, bevor etwas bricht.',
        text: 'Jeder Ablauf stammt aus einer meiner Case Studies, abstrahiert und ohne echte Systeme. Starten Sie einen Lauf, gehen Sie Stufe für Stufe durch oder schalten Sie den Störfall ein und sehen Sie, wo der Guardrail greift.'
      },
      praxis: {
        eyebrow: 'Praxis',
        title: 'Die drei Case Studies hinter der Sandbox.',
        text: 'Anonymisiert, ohne Kundennamen und ohne Kennzahlen: was das Problem war, was ich entschieden habe und was ich daraus mitnehme.'
      },
      track: {
        eyebrow: 'Werdegang',
        title: 'Fragen Sie das Terminal. Oder lesen Sie selbst.',
        text: 'Das Terminal kennt dieselben Fakten wie der Werdegang daneben: Stationen, Stack, Case Studies und Kontakt.'
      },
      contact: {
        eyebrow: 'Kontakt',
        title: 'Schreiben Sie mir direkt.',
        text: 'Eine technische Frage, ein Austausch über einen der Abläufe oben oder ein konkretes Vorhaben: Eine kurze Nachricht genügt.'
      }
    },
    en: {
      sandbox: {
        eyebrow: 'Sandbox',
        title: 'Three flows that stop before anything breaks.',
        text: 'Each flow comes from one of my case studies, abstracted and without real systems. Start a run, step through it stage by stage, or switch on the fault and watch where the guardrail holds.'
      },
      praxis: {
        eyebrow: 'Cases',
        title: 'The three case studies behind the sandbox.',
        text: 'Anonymized, with no client names and no metrics: what the problem was, what I decided and what I took away from it.'
      },
      track: {
        eyebrow: 'Career',
        title: 'Ask the terminal. Or read it yourself.',
        text: 'The terminal knows the same facts as the track record next to it: stations, stack, case studies and contact.'
      },
      contact: {
        eyebrow: 'Contact',
        title: 'Write to me directly.',
        text: 'A technical question, a conversation about one of the flows above or a concrete project: a short message is enough.'
      }
    }
  };

  C.background = {
    de: {
      profile: 'DevOps Engineer für AWS Cloud, CI/CD, Kubernetes, Netzwerkautomatisierung und AI-gestütztes Engineering. Mich interessieren Systeme, in denen gute Daten, klare Abläufe und ruhiger Betrieb zusammenkommen.',
      title: 'Hintergrund',
      story: [
        'Mein Weg begann in der Softwareentwicklung und führte über Webprojekte, E-Commerce, Online-Marketing-Automation und Systemadministration immer stärker in Richtung Infrastruktur, DevOps und Automatisierung.',
        'Entscheidend ist für mich nicht das einzelne Tool, sondern ob daraus robuste und praktikable Lösungen für den Betrieb entstehen.'
      ],
      portraitAlt: 'Portrait von Tedd Schreiner',
      drkTitle: 'Ehrenamt beim DRK Dortmund',
      drk: 'Neben meiner technischen Arbeit engagiere ich mich seit Juni 2025 beim Deutschen Roten Kreuz in Dortmund. Seit Dezember 2025 bin ich Sanitätshelfer und unterstütze Sanitätsdienste bei Fußballspielen, Festivals und Konzerten.',
      drkFacts: [
        { label: 'Aktiv seit', value: 'Juni 2025' },
        { label: 'Qualifikation', value: 'Sanitätshelfer seit Dezember 2025' }
      ],
      drkAlt: 'Tedd Schreiner in DRK-Einsatzkleidung vor einem Einsatzfahrzeug',
      stations: 'Stationen',
      education: 'Qualifikationen',
      languages: 'Sprachen',
      stack: 'Technische Schwerpunkte'
    },
    en: {
      profile: 'DevOps Engineer for AWS Cloud, CI/CD, Kubernetes, network automation and AI-assisted engineering. I focus on systems where clean data, clear workflows and calm operations meet.',
      title: 'Background',
      story: [
        'My path started in software development and moved through web projects, e-commerce, online marketing automation and systems administration increasingly toward infrastructure, DevOps and automation.',
        'What matters to me is not any single tool, but whether it leads to robust and practical solutions for operations.'
      ],
      portraitAlt: 'Portrait of Tedd Schreiner',
      drkTitle: 'Volunteering with DRK Dortmund',
      drk: 'Alongside my technical work, I have been volunteering with the German Red Cross in Dortmund since June 2025. Since December 2025, I have served as a medical assistant and support medical service teams at football matches, festivals and concerts.',
      drkFacts: [
        { label: 'Active since', value: 'June 2025' },
        { label: 'Qualification', value: 'Medical assistant since December 2025' }
      ],
      drkAlt: 'Tedd Schreiner wearing German Red Cross gear in front of an emergency vehicle',
      stations: 'Stations',
      education: 'Qualifications',
      languages: 'Languages',
      stack: 'Technical focus'
    }
  };

  /* Section labels of the case reader; also the "source" labels in the sandbox. */
  C.caseLabels = {
    de: {
      problem: 'Problem', context: 'Kontext', role: 'Mein Beitrag', constraints: 'Rahmenbedingungen',
      approach: 'Vorgehen', solution: 'Lösung', result: 'Ergebnis', lessons: 'Was ich mitnehme',
      impact: 'Wirkung:', confidential: 'Vertraulichkeit'
    },
    en: {
      problem: 'Problem', context: 'Context', role: 'My part', constraints: 'Constraints',
      approach: 'Approach', solution: 'Solution', result: 'Result', lessons: 'What I took away',
      impact: 'Impact:', confidential: 'Confidentiality'
    }
  };

  /* The three anonymized case studies. Array positions matter: the sandbox
   * stages in V5.model.sims point at these sentences by field and index. */
  C.projects = [
    {
      slug: 'network-source-of-truth-idoit',
      de: {
        title: 'Network Source of Truth mit i-doit',
        category: 'Network Automation',
        hook: 'Ich habe Netzwerkdaten so modelliert, dass Betrieb, Dokumentation und Automatisierung auf derselben Grundlage arbeiten.',
        problem: 'Netzwerkdaten lagen in verschiedenen Systemen, Exporten und Pflegekontexten. Für Betrieb, Dokumentation und Automatisierung fehlte eine zentrale, nachvollziehbare Sicht auf Geräte, Beziehungen, Verantwortlichkeiten und Metadaten.',
        context: 'Das Projekt bewegte sich zwischen klassischer Netzwerkinventarisierung, Betriebsdokumentation und dem Anspruch, Daten später automatisiert zu nutzen. Entscheidend war nicht nur, dass Objekte erfasst werden, sondern ob sie sich in einer Form pflegen lassen, die technische Entscheidungen und wiederholbare Abläufe trägt.',
        role: 'Ich habe die Netzwerkdaten fachlich strukturiert: Objekt- und Beziehungsmodelle abgeleitet, Datenqualität bewertet, Pflegeverantwortung mitgedacht und REST-Schnittstellen eingeordnet. So habe ich die Brücke zwischen dokumentierter Realität und späterer Automatisierungslogik vorbereitet.',
        constraints: [
          'Vertrauliche Betriebsinformationen bleiben abstrahiert: Ich nenne keine nicht öffentlichen Namen, produktiven Netzstrukturen oder konkreten Systeme.',
          'Das Datenmodell musste im Betrieb pflegbar bleiben und durfte nicht nur für eine einmalige Migration funktionieren.',
          'Automatisierung durfte nur auf Informationen aufsetzen, deren Bedeutung und Pflegeweg klar genug sind.',
          'Uneinheitliche Datenqualität musste sichtbar werden, ohne daraus vorschnell technische Automatismen abzuleiten.'
        ],
        approach: [
          'Ich habe bestehende Datenquellen und Pflegekontexte fachlich sortiert: Was beschreibt ein Gerät, was eine Beziehung, was ist Betriebsnotiz und was ein automatisierungsrelevantes Attribut?',
          'Ich habe Objekte, Felder und Beziehungen so modelliert, dass sie für Menschen lesbar und für Schnittstellen nutzbar bleiben.',
          'Pflege- und Validierungsregeln habe ich von Anfang an mitgedacht, damit die Source of Truth nicht zur Ablage für historische Daten wird.',
          'Automatisierung habe ich bewusst als nachgelagerten Schritt behandelt: erst die Daten verstehen, dann Abläufe darauf aufbauen.'
        ],
        solution: 'Ich habe i-doit als Network Source of Truth mit klaren Datenmodellen, Pflegeprozessen und Schnittstellenlogik zusammengedacht. Mein Schwerpunkt lag auf Modellierung, Pflegbarkeit, Datenverantwortung und der Vorbereitung abstrahierter Automatisierungsabläufe.',
        technologies: ['i-doit', 'NSoT', 'REST APIs', 'Ansible', 'Datenmodellierung', 'Dokumentation'],
        result: 'Es entstand eine belastbarere Datenbasis für Dokumentation, Betrieb und spätere Automatisierungsschritte. Netzwerkdaten wurden nachvollziehbarer, fachliche Verantwortung klarer und technische Annahmen besser prüfbar.',
        impact: 'Netzwerkdaten wurden klarer modelliert und als belastbarere Grundlage für Betrieb, Dokumentation und Automatisierung nutzbar.',
        lessons: [
          'Eine Source of Truth ist zuerst ein belastbares Datenmodell und erst danach ein Tool.',
          'Automatisierung verstärkt vorhandene Datenqualität; sie ersetzt keine Ownership für Felder, Beziehungen und Pflegewege.',
          'Pflegeprozesse müssen in den Betrieb passen, sonst veraltet selbst ein fachlich gutes Modell.'
        ],
        confidentialNote: 'Sensible Details, nicht öffentliche Namen, konkrete Netzstrukturen und geschützte Betriebsinformationen habe ich bewusst weggelassen.'
      },
      en: {
        title: 'Network Source of Truth with i-doit',
        category: 'Network Automation',
        hook: 'I modeled network data so that operations, documentation and automation work from the same foundation.',
        problem: 'Network data was spread across different systems, exports and maintenance contexts. Operations, documentation and automation lacked a central, traceable view of devices, relationships, responsibilities and metadata.',
        context: 'The project sat between classic network inventory work, operational documentation and the goal of using the data for automation later. What mattered was not only whether objects were captured, but whether they could be maintained in a form that supports technical decisions and repeatable workflows.',
        role: 'I structured the network data model: I derived object and relationship models, assessed data quality, accounted for maintenance ownership and classified the REST interfaces. That prepared the bridge between documented reality and later automation logic.',
        constraints: [
          'Confidential operational information stays abstracted: I name no non-public names, production network structures or concrete internal systems.',
          'The data model had to stay maintainable in operations and could not work only for a one-time migration.',
          'Automation was only allowed to build on information whose meaning and maintenance path were sufficiently clear.',
          'Inconsistent data quality had to be made visible without turning it into premature automation assumptions.'
        ],
        approach: [
          'I sorted the existing data sources and maintenance contexts conceptually: what describes a device, what describes a relationship, what is an operational note and what is an automation-relevant attribute?',
          'I modeled objects, fields and relationships so they stay readable for people and usable for interfaces.',
          'I considered maintenance and validation rules from the start, so the Source of Truth would not become a static archive of historical data.',
          'I deliberately treated automation as a downstream step: first understand the data, then build workflows on top of it.'
        ],
        solution: 'I positioned i-doit as a Network Source of Truth with clear data models, maintenance processes and interface logic. My focus was on modeling, maintainability, data ownership and preparing abstracted automation workflows.',
        technologies: ['i-doit', 'NSoT', 'REST APIs', 'Ansible', 'Data Modeling', 'Documentation'],
        result: 'The result was a more reliable data foundation for documentation, operations and later automation steps. Network data became easier to reason about, ownership clearer and technical assumptions easier to validate.',
        impact: 'Network data was modeled more clearly and became a more reliable foundation for operations, documentation and automation.',
        lessons: [
          'A Source of Truth is first a reliable data model and only afterwards a tool.',
          'Automation amplifies existing data quality; it does not replace ownership for fields, relationships and maintenance paths.',
          'Maintenance workflows must fit operations, otherwise even a conceptually strong model becomes outdated.'
        ],
        confidentialNote: 'I intentionally left out sensitive details, non-public names, concrete network structures and protected operational information.'
      }
    },
    {
      slug: 'network-automation-ansible',
      de: {
        title: 'Netzwerkautomatisierung mit Ansible',
        category: 'Automation',
        hook: 'Ich habe wiederkehrende Netzwerkänderungen in kleine, prüfbare Ansible-Schritte zerlegt, mit einer Prüfung vor jeder Änderung.',
        problem: 'Manuelle Netzwerkänderungen und wiederkehrende Abfragen sind fehleranfällig, schwer vergleichbar und oft nur begrenzt nachvollziehbar. Gleichzeitig verhalten sich Netzwerkgeräte anders als Server und benötigen vorsichtigere Guardrails.',
        context: 'Das Projekt lag im operativen Netzwerkbetrieb: Wiederkehrende Tätigkeiten sollten reproduzierbarer werden, ohne produktive Änderungen unnötig zu beschleunigen oder Risiken zu verschleiern. Entscheidend war die Verbindung aus Inventardaten, Tooling, Herstellerbesonderheiten und einem realistischen Blick auf Change-Abläufe.',
        role: 'Ich habe die Automatisierungslogik strukturiert: Aufgaben in kleine, prüfbare Schritte zerlegt, Inventardaten als Eingabe nutzbar gemacht, REST- und Ansible-Abläufe lesbar gehalten und Guardrails definiert. Die Ergebnisse habe ich so dokumentiert, dass sie im Betrieb nachvollziehbar bleiben.',
        constraints: [
          'Produktive Netzwerkänderungen erfordern vorsichtige Ausführung, klare Eingaben und eine nachvollziehbare Trennung von Abfrage, Prüfung und Änderung.',
          'Hersteller- und Plattformunterschiede mussten ins Design, ohne die Abläufe unnötig zu verkomplizieren.',
          'Inventardaten mussten vor der Nutzung plausibel sein; fehlerhafte Eingaben sollten nicht stillschweigend in Änderungen münden.',
          'Die Automatisierung sollte inkrementell wachsen und keine Big-Bang-Umstellung bestehender Betriebsabläufe erzwingen.'
        ],
        approach: [
          'Ich habe wiederkehrende Aufgaben nach Risiko und Wiederholbarkeit sortiert, damit zuerst die geeigneten Abläufe automatisiert werden.',
          'Playbooks und Schnittstellenaufrufe habe ich bewusst klein gehalten, damit Eingaben, erwartete Zustände und Ergebnisse prüfbar bleiben.',
          'Validierung und Lesbarkeit habe ich als Teil der Umsetzung behandelt, nicht als nachträgliche Dokumentation.',
          'Ich habe die Automatisierung mit der Betriebsrealität abgeglichen: Was lässt sich sicher standardisieren, was braucht weiterhin bewusste Prüfung?'
        ],
        solution: 'Ich habe die Abläufe mit Ansible, REST-Schnittstellen und validierten Inventardaten aufgebaut. Mein Fokus: kleine Schritte, Lesbarkeit, Vorabprüfung, nachvollziehbare Changes und klare Grenzen zwischen Informationserhebung und Änderung.',
        technologies: ['Ansible', 'REST', 'YAML', 'Git', 'Aruba', 'HPE/H3C'],
        result: 'Die Abläufe wurden stärker standardisiert und manuelle Wiederholung reduziert. Gleichzeitig entstand eine bessere Grundlage für dokumentierte, prüfbare Netzwerkänderungen.',
        impact: 'Wiederkehrende Netzwerkabfragen und Änderungen wurden in kleinere, prüfbare Automatisierungsschritte überführt.',
        lessons: [
          'Netzwerkautomation braucht Validierung an den Eingaben und an den erwarteten Zuständen, nicht nur ein ausführbares Playbook.',
          'Vendor-Eigenheiten gehören früh ins Design, damit sie nicht als schwer wartbare Sonderfälle wachsen.',
          'Kleine, klar benannte Playbooks sind im Betrieb oft wertvoller als ein großer Alleskönner.'
        ],
        confidentialNote: 'Konkrete Gerätedetails, nicht öffentliche Abläufe und produktive Änderungsinhalte habe ich abstrahiert.'
      },
      en: {
        title: 'Network Automation with Ansible',
        category: 'Automation',
        hook: 'I broke recurring network changes into small, verifiable Ansible steps, with a check before every change.',
        problem: 'Manual network changes and recurring queries are error-prone, difficult to compare and often only partly traceable. At the same time, network devices behave differently from servers and require more cautious guardrails.',
        context: 'The project lived inside day-to-day network operations: recurring tasks needed to become more reproducible without hiding risk or accelerating production changes blindly. The crucial part was the connection between inventory data, tooling, vendor specifics and realistic change workflows.',
        role: 'I structured the automation logic: I broke tasks into small, verifiable steps, made inventory data usable as input, kept REST and Ansible flows readable and defined guardrails. I documented the outcomes so they remain understandable in operations.',
        constraints: [
          'Production network changes require cautious execution, clear inputs and a traceable separation between querying, validation and change.',
          'Vendor and platform differences had to be reflected in the design without making the workflows unnecessarily complex.',
          'Inventory data needed to be plausible before use; incorrect inputs should never silently become production changes.',
          'The automation should grow incrementally and not force a big-bang replacement of established operational routines.'
        ],
        approach: [
          'I sorted recurring tasks by risk and repeatability so the right workflows were automated first.',
          'I intentionally kept playbooks and interface calls small so inputs, expected states and outcomes stay verifiable.',
          'I treated validation and readability as part of the implementation, not as after-the-fact documentation.',
          'I checked the automation against operational reality: what can be standardized safely and what still needs deliberate review?'
        ],
        solution: 'I built the automation flows with Ansible, REST interfaces and validated inventory data. My focus: small steps, readability, pre-checks, traceable changes and clear boundaries between information gathering and change execution.',
        technologies: ['Ansible', 'REST', 'YAML', 'Git', 'Aruba', 'HPE/H3C'],
        result: 'The workflows became more standardized and manual repetition was reduced. At the same time, this created a stronger foundation for documented, verifiable network changes.',
        impact: 'Recurring network queries and changes were moved into smaller, verifiable automation steps.',
        lessons: [
          'Network automation needs validation at the input layer and at the expected state layer, not just an executable playbook.',
          'Vendor-specific behavior belongs early in the design so it does not grow into hard-to-maintain edge cases.',
          'Small, clearly named playbooks are often more valuable in operations than a single large all-rounder.'
        ],
        confidentialNote: 'I abstracted specific device details, non-public workflows and production change contents.'
      }
    },
    {
      slug: 'virtual-network-lab',
      de: {
        title: 'Virtuelles Netzwerk-Lab',
        category: 'Infrastructure Lab',
        hook: 'Ich habe ein virtuelles Lab aufgebaut, in dem sich Annahmen testen lassen, bevor daraus eine Änderung wird.',
        problem: 'Viele Netzwerkentscheidungen lassen sich schwer risikobewusst vorbereiten, wenn Verhalten, Abhängigkeiten und Automatisierungsannahmen erst in produktionsnahen Umgebungen sichtbar werden.',
        context: 'Das Lab schließt die Lücke zwischen Dokumentation, Betriebserfahrung und Automatisierung. Es ist ein kontrollierter Raum, um technische Annahmen zu prüfen, Abläufe zu erklären und Änderungen vorzubereiten, ohne produktive Umgebungen oder vertrauliche Details offenzulegen.',
        role: 'Ich habe das Lab aufgebaut und fachlich eingeordnet: Szenarien ausgewählt, virtuelle Komponenten strukturiert, Dokumentation mit Tests verbunden und Automatisierungsabläufe vorbereitet. Die Grenze zwischen realer Umgebung und abstrahierter Lern- oder Testumgebung habe ich dabei klar gehalten.',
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
        result: 'Änderungen, Dokumentationsannahmen und Automatisierungsideen ließen sich besser vorbereiten. Das Lab machte technische Diskussionen konkreter, Annahmen testbarer und Betriebswissen expliziter.',
        impact: 'Technische Annahmen konnten kontrollierter getestet und dokumentierte Abläufe besser vorbereitet werden.',
        lessons: [
          'Ein Lab muss die richtigen Betriebs- und Designfragen beantworten, nicht jede physische Komponente perfekt kopieren.',
          'Dokumentation wird stärker, wenn sie mit testbaren Annahmen und reproduzierbaren Schritten verbunden ist.',
          'Virtuelle Szenarien helfen, implizites Betriebswissen sichtbar und diskutierbar zu machen.'
        ],
        confidentialNote: 'Ich beschreibe das Lab ohne nicht öffentliche Netzpläne, Gerätenamen oder produktive Gerätezustände.'
      },
      en: {
        title: 'Virtual Network Lab',
        category: 'Infrastructure Lab',
        hook: 'I built a virtual lab where assumptions can be tested before they turn into a change.',
        problem: 'Many network decisions are difficult to prepare in a risk-aware way when behavior, dependencies and automation assumptions only become visible in production-like environments.',
        context: 'The lab closes the gap between documentation, operational experience and automation. It is a controlled environment to test assumptions, explain workflows and prepare changes without exposing production environments or confidential details.',
        role: 'I built the lab and framed it conceptually: I selected the scenarios, structured the virtual components, connected documentation with tests and prepared automation workflows. Throughout, I kept the boundary clear between real environments and the abstracted learning or test environment.',
        constraints: [
          'The lab could not contain non-public network diagrams, device names, production device states or confidential operational details.',
          'Virtual scenarios had to answer relevant questions without recreating a production environment in full.',
          'Testability and documentability mattered more than maximum technical complexity.',
          'The environment should remain usable for repeatable experiments and not depend on implicit individual knowledge.'
        ],
        approach: [
          'I selected scenarios by practical value: which operational question, design assumption or automation idea should become testable?',
          'I combined virtual network building blocks so behavior and dependencies remain understandable.',
          'I considered documentation, test steps and automation ideas together so the lab would be more than a technical playground.',
          'I kept production likeness intentionally abstracted: enough realism for useful insight, but no disclosure of sensitive details.'
        ],
        solution: 'With EVE-NG and GNS3, I built a virtual lab that models relevant scenarios in abstract form and enables experiments with design, documentation, configuration and automation.',
        technologies: ['EVE-NG', 'GNS3', 'Virtualization', 'Ansible', 'Network Design', 'Documentation'],
        result: 'Changes, documentation assumptions and automation ideas could be prepared much better. The lab made technical discussions more concrete, assumptions more testable and operational knowledge more explicit.',
        impact: 'Technical assumptions could be tested in a more controlled way and documented workflows could be prepared more effectively.',
        lessons: [
          'A lab needs to answer the right operational and design questions, not perfectly replicate every physical component.',
          'Documentation becomes stronger when it is tied to testable assumptions and reproducible steps.',
          'Virtual scenarios help turn implicit operational knowledge into something visible and discussable.'
        ],
        confidentialNote: 'I describe the lab without non-public network diagrams, device names or production device states.'
      }
    }
  ];

  /* ------------------------------------------------------------------------
   * 3) MODEL — how the studio arranges that content.
   *    Nothing here states a fact of its own: pillars point at skill clusters,
   *    links name the station or case they come from, and every sandbox
   *    stage points at a sentence of its case study.
   * --------------------------------------------------------------------- */
  V5.model = {
    logos: {
      'eos-devops': { src: '/images/logos/eos-technology-solutions.svg', alt: 'EOS Logo', plate: 'light', w: 120, h: 45 },
      'wunschgutschein-it': { src: '/images/logos/wunschgutschein.png', alt: 'Wunschgutschein Logo', plate: 'light', square: true, w: 48, h: 48 },
      // White wordmark: always on the dark plate, in both colour schemes.
      'hammelsprung-automation': { src: '/images/logos/hammelsprung.png', alt: 'HAMMELSPRUNG Logo', plate: 'dark', w: 120, h: 12 },
      'maxconvert-founder': { src: '/images/logos/maxconvert.svg', alt: 'maxconvert Logo', plate: 'light', w: 120, h: 30 },
      'myboom-developer': { src: '/images/logos/myboom.png', alt: 'MYBOOM Logo', plate: 'light', w: 120, h: 20 }
    },

    images: {
      profile: { src: '/images/profile.jpg', w: 1200, h: 1223 },
      drk: { src: '/images/drk-engagement.jpg', w: 1122, h: 1402 }
    },

    /* Six work areas. `cluster` is the index of the skill cluster in
     * content.skillClusters whose description is shown; `techs` are drawn as
     * satellites; `match` finds the career stations that name the area. */
    pillars: [
      { id: 'sot', cluster: 3, label: { de: 'Source of Truth', en: 'Source of Truth' }, short: 'SoT', techs: ['i-doit', 'NetBox', 'NSoT'], match: 'i-doit|NetBox|NSoT|Source of Truth|IPAM' },
      { id: 'auto', cluster: 2, label: { de: 'Automation', en: 'Automation' }, short: 'Automation', techs: ['Ansible', 'Python', 'PowerShell', 'REST APIs'], match: 'Ansible|Python|PowerShell|NAPALM' },
      { id: 'cicd', cluster: 1, label: { de: 'CI/CD', en: 'CI/CD' }, short: 'CI/CD', techs: ['GitHub Actions', 'GitLab CI', 'Jenkins', 'Git'], match: 'CI|Deployment|Staging' },
      { id: 'cloud', cluster: 0, label: { de: 'Cloud Runtime', en: 'Cloud Runtime' }, short: 'Cloud', techs: ['AWS', 'Linux', 'Docker', 'Kubernetes'], match: 'AWS|Linux|AlmaLinux|Docker|Kubernetes|Cloud' },
      { id: 'ai', cluster: 4, label: { de: 'AI-assisted Engineering', en: 'AI-assisted Engineering' }, short: 'AI', techs: ['AI Workflows', 'Code Review', 'Developer Tooling'], match: '' },
      { id: 'itsm', cluster: 2, label: { de: 'ITSM', en: 'ITSM' }, short: 'ITSM', techs: ['Jira Service Management', 'Workflow Automation'], match: 'ITSM|Jira Service Management' }
    ],

    /* Directed links. `from` names where the link is documented: a career
     * station, a case study or the profile (skill cluster). */
    links: [
      { from: 'sot', to: 'auto', label: { de: 'Strukturierte Daten als Eingabe für Automatisierung', en: 'Structured data as input for automation' }, basis: { project: 'network-source-of-truth-idoit' } },
      { from: 'itsm', to: 'auto', label: { de: 'ITSM-Abläufe per Skript automatisiert', en: 'ITSM workflows automated with scripts' }, basis: { station: 'wunschgutschein-it' } },
      { from: 'itsm', to: 'cicd', label: { de: 'ITSM-Automatisierung über CI-Workflows', en: 'ITSM automation through CI workflows' }, basis: { station: 'wunschgutschein-it' } },
      { from: 'auto', to: 'cicd', label: { de: 'Development-, Staging- und Produktionsabläufe mit Ansible', en: 'Development, staging and production workflows with Ansible' }, basis: { station: 'maxconvert-founder' } },
      { from: 'auto', to: 'cloud', label: { de: 'Deployment-Abläufe mit Ansible und Docker', en: 'Deployment workflows with Ansible and Docker' }, basis: { station: 'hammelsprung-automation' } },
      { from: 'cicd', to: 'cloud', label: { de: 'Build, Test und Deployment mit Übergang in den Betrieb', en: 'Build, test and deployment with a handoff into operations' }, basis: {} },
      { from: 'ai', to: 'auto', label: { de: 'AI-unterstützte Automatisierung von Engineering-Prozessen', en: 'AI-assisted automation of engineering workflows' }, basis: {} },
      { from: 'ai', to: 'cicd', label: { de: 'AI-unterstützte Entwicklung und Code Review', en: 'AI-assisted development and code review' }, basis: {} }
    ],

    /* Sandbox: one conceptual flow per case study. `src` points at the
     * sentence a stage is taken from; `fault` is the guardrail that halts
     * the run at the gate stage `at` while the fault switch is on.
     * `scene` is the wording of the system schematic that schematic.js
     * draws: `zones` are the short names of the seven stages (a `|` breaks
     * the name into two lines), `parts` name the drawn components in the
     * words of the case study, `flag` is the item the guardrail holds back
     * and `protect` says what stays untouched behind it. */
    sims: [
      {
        slug: 'network-source-of-truth-idoit',
        name: { de: 'NSoT Datenmodell-Prüfung', en: 'NSoT data model check' },
        stages: [
          { id: 'sources', kind: 'input', label: { de: 'Verteilte Quellen', en: 'Scattered sources' }, src: { field: 'problem' } },
          { id: 'sort', kind: 'process', label: { de: 'Fachlich sortieren', en: 'Sort conceptually' }, src: { field: 'approach', index: 0 } },
          { id: 'model', kind: 'process', label: { de: 'Objekte und Beziehungen modellieren', en: 'Model objects and relationships' }, src: { field: 'approach', index: 1 } },
          { id: 'rules', kind: 'gate', label: { de: 'Pflegeweg und Validierung prüfen', en: 'Check ownership and validation' }, src: { field: 'approach', index: 2 } },
          { id: 'store', kind: 'store', label: { de: 'i-doit als Source of Truth', en: 'i-doit as Source of Truth' }, src: { field: 'solution' } },
          { id: 'automation', kind: 'process', label: { de: 'Automatisierung, nachgelagert', en: 'Automation, downstream' }, src: { field: 'approach', index: 3 } },
          { id: 'outcome', kind: 'output', label: { de: 'Belastbare Datenbasis', en: 'Reliable data foundation' }, src: { field: 'result' } }
        ],
        fault: {
          at: 'rules',
          label: { de: 'Pflegeweg eines Feldes ist unklar', en: 'Maintenance path of a field is unclear' },
          message: { de: 'Die Daten werden nicht zur Grundlage für Automatisierung, solange Bedeutung und Pflegeweg offen sind.', en: 'The data does not become a basis for automation while meaning and maintenance path are open.' },
          src: { field: 'constraints', index: 2 }
        },
        scene: {
          kind: 'nsot',
          zones: [
            { de: 'Verteilte Quellen', en: 'Scattered sources' },
            { de: 'Fachlich sortieren', en: 'Sort conceptually' },
            { de: 'Objekte &|Beziehungen', en: 'Objects &|relationships' },
            { de: 'Pflegeweg &|Validierung', en: 'Ownership &|validation' },
            { de: 'i-doit|Source of Truth', en: 'i-doit|Source of Truth' },
            { de: 'Automatisierung,|nachgelagert', en: 'Automation,|downstream' },
            { de: 'Belastbare|Datenbasis', en: 'Reliable data|foundation' }
          ],
          parts: {
            sources: [{ de: 'Systeme', en: 'Systems' }, { de: 'Exporte', en: 'Exports' }, { de: 'Pflegekontexte', en: 'Maintenance contexts' }],
            bins: [{ de: 'Gerät', en: 'Device' }, { de: 'Beziehung', en: 'Relationship' }, { de: 'Betriebsnotiz', en: 'Operations note' }, { de: 'Attribut', en: 'Attribute' }],
            object: { de: 'Objekt', en: 'Object' },
            relation: { de: 'Beziehung', en: 'Relationship' },
            store: [{ de: 'Datenmodell', en: 'Data model' }, { de: 'Pflegeprozess', en: 'Maintenance process' }, { de: 'Schnittstellen', en: 'Interfaces' }],
            tools: ['REST API', 'Ansible'],
            uses: [{ de: 'Betrieb', en: 'Operations' }, { de: 'Dokumentation', en: 'Documentation' }, { de: 'Automatisierung', en: 'Automation' }]
          },
          flag: { de: 'Feld: Pflegeweg unklar', en: 'Field: path unclear' },
          protect: { de: 'i-doit und die Automatisierung bleiben unberührt.', en: 'i-doit and the automation stay untouched.' },
          shield: [4, 5]
        }
      },
      {
        slug: 'network-automation-ansible',
        name: { de: 'Ansible Guardrail-Ablauf', en: 'Ansible guardrail flow' },
        stages: [
          { id: 'tasks', kind: 'input', label: { de: 'Wiederkehrende Aufgabe', en: 'Recurring task' }, src: { field: 'problem' } },
          { id: 'triage', kind: 'process', label: { de: 'Nach Risiko sortieren', en: 'Sort by risk' }, src: { field: 'approach', index: 0 } },
          { id: 'inventory', kind: 'gate', label: { de: 'Inventardaten validieren', en: 'Validate inventory data' }, src: { field: 'constraints', index: 2 } },
          { id: 'query', kind: 'process', label: { de: 'Vorabprüfung, nur lesend', en: 'Pre-check, read-only' }, src: { field: 'constraints', index: 0 } },
          { id: 'playbooks', kind: 'process', label: { de: 'Kleines Playbook ausführen', en: 'Run a small playbook' }, src: { field: 'approach', index: 1 } },
          { id: 'verify', kind: 'process', label: { de: 'Erwarteten Zustand prüfen', en: 'Verify the expected state' }, src: { field: 'lessons', index: 0 } },
          { id: 'outcome', kind: 'output', label: { de: 'Nachvollziehbarer Change', en: 'Traceable change' }, src: { field: 'result' } }
        ],
        fault: {
          at: 'inventory',
          label: { de: 'Inventardaten sind nicht plausibel', en: 'Inventory data is not plausible' },
          message: { de: 'Die Eingabe wird zurückgewiesen; es folgt weder Abfrage noch Änderung.', en: 'The input is rejected; neither query nor change follows.' },
          src: { field: 'constraints', index: 2 }
        },
        scene: {
          kind: 'ansible',
          zones: [
            { de: 'Wiederkehrende|Aufgabe', en: 'Recurring task' },
            { de: 'Nach Risiko|sortieren', en: 'Sort by risk' },
            { de: 'Inventardaten|validieren', en: 'Validate|inventory data' },
            { de: 'Vorabprüfung', en: 'Pre-check' },
            { de: 'Kleines Playbook', en: 'Small playbook' },
            { de: 'Zustand prüfen', en: 'Verify the state' },
            { de: 'Nachvollziehbarer|Change', en: 'Traceable|change' }
          ],
          parts: {
            taskRow: { de: 'Aufgabe', en: 'Task' },
            inputRow: { de: 'Eingabe', en: 'Input' },
            tasks: [{ de: 'Abfragen', en: 'Queries' }, { de: 'Änderungen', en: 'Changes' }],
            inputs: [{ de: 'Inventardaten', en: 'Inventory data' }, 'Git · YAML'],
            lanes: [
              { text: { de: 'sicher standardisierbar', en: 'safe to standardize' }, to: { de: 'automatisieren', en: 'automate' } },
              { text: { de: 'braucht bewusste Prüfung', en: 'needs deliberate review' }, to: { de: 'bleibt manuell', en: 'stays manual' } }
            ],
            subs: [
              { de: 'nur lesend', en: 'read-only' },
              { de: 'klein · prüfbar', en: 'small · verifiable' },
              { de: 'erwarteter Zustand', en: 'expected state' },
              { de: 'dokumentiert · prüfbar', en: 'documented · verifiable' }
            ],
            ops: [{ de: 'lesen', en: 'read' }, { de: 'ändern', en: 'change' }, { de: 'prüfen', en: 'verify' }],
            devices: { de: 'Netzwerkgeräte', en: 'Network devices' },
            vendors: 'Aruba · HPE/H3C'
          },
          flag: { de: 'Inventar: nicht plausibel', en: 'Inventory: not plausible' },
          protect: { de: 'Die Netzwerkgeräte bleiben unberührt: weder Abfrage noch Änderung.', en: 'The network devices stay untouched: neither query nor change.' },
          shield: [3, 4, 5]
        }
      },
      {
        slug: 'virtual-network-lab',
        name: { de: 'Virtual Lab Pre-Check', en: 'Virtual Lab Pre-Check' },
        stages: [
          { id: 'question', kind: 'input', label: { de: 'Betriebsfrage wählen', en: 'Choose the operational question' }, src: { field: 'approach', index: 0 } },
          { id: 'abstract', kind: 'process', label: { de: 'Szenario abstrahieren', en: 'Abstract the scenario' }, src: { field: 'approach', index: 3 } },
          { id: 'build', kind: 'store', label: { de: 'Lab aufbauen', en: 'Build the lab' }, src: { field: 'solution' } },
          { id: 'combine', kind: 'process', label: { de: 'Bausteine kombinieren', en: 'Combine building blocks' }, src: { field: 'approach', index: 1 } },
          { id: 'test', kind: 'gate', label: { de: 'Annahme im Lab testen', en: 'Test the assumption in the lab' }, src: { field: 'approach', index: 2 } },
          { id: 'document', kind: 'process', label: { de: 'Dokumentieren', en: 'Document' }, src: { field: 'lessons', index: 1 } },
          { id: 'outcome', kind: 'output', label: { de: 'Vorbereitete Änderung', en: 'Prepared change' }, src: { field: 'result' } }
        ],
        fault: {
          at: 'test',
          label: { de: 'Annahme hält dem Test nicht stand', en: 'Assumption does not survive the test' },
          message: { de: 'Die Annahme geht zurück in die Vorbereitung, bevor daraus eine Änderung wird.', en: 'The assumption goes back into preparation before it becomes a change.' },
          src: { field: 'problem' }
        },
        scene: {
          kind: 'lab',
          zones: [
            { de: 'Betriebsfrage|wählen', en: 'Choose the|question' },
            { de: 'Szenario|abstrahieren', en: 'Abstract the|scenario' },
            { de: 'Lab aufbauen', en: 'Build the lab' },
            { de: 'Bausteine|kombinieren', en: 'Combine|building blocks' },
            { de: 'Annahme im Lab|testen', en: 'Test the|assumption' },
            { de: 'Dokumentieren', en: 'Document' },
            { de: 'Vorbereitete|Änderung', en: 'Prepared|change' }
          ],
          parts: {
            asks: [{ de: 'Betriebsfrage', en: 'Operational question' }, { de: 'Designannahme', en: 'Design assumption' }, { de: 'Automatisierungsidee', en: 'Automation idea' }],
            production: { de: 'Produktion', en: 'Production' },
            outside: { de: 'bleibt außen vor', en: 'stays outside' },
            locked: [{ de: 'Netzpläne', en: 'Network diagrams' }, { de: 'Gerätenamen', en: 'Device names' }, { de: 'Gerätezustände', en: 'Device states' }],
            boundary: { de: 'Abstraktionsgrenze', en: 'Abstraction boundary' },
            lab: { de: 'Virtuelles Lab', en: 'Virtual lab' },
            tools: ['EVE-NG', 'GNS3'],
            core: 'Core',
            dist: ['Dist A', 'Dist B'],
            segments: { de: 'Segmente', en: 'Segments' },
            docs: { de: 'Doku + Testschritte', en: 'Docs + test steps' },
            prepared: { de: 'im Lab geprüft', en: 'tested in the lab' },
            safe: { de: 'Produktion unberührt', en: 'Production untouched' },
            back: { de: 'zurück in die Vorbereitung', en: 'back into preparation' }
          },
          flag: { de: 'Annahme hält nicht', en: 'Assumption fails' },
          protect: { de: 'Die Annahme bleibt im Lab, die Produktion bleibt unberührt.', en: 'The assumption stays in the lab; production stays untouched.' },
          shield: [1]
        }
      }
    ]
  };

  /* ------------------------------------------------------------------------
   * 4) UI — interface wording.
   * --------------------------------------------------------------------- */
  V5.ui = {
    de: {
      skip: 'Zum Inhalt springen',
      navLabel: 'Hauptnavigation',
      brandHome: 'Tedd Schreiner, zum Seitenanfang',
      search: 'Suchen',
      terminalJump: 'Zum Terminal springen',
      langGroup: 'Sprache',
      langDe: 'Deutsch',
      langEn: 'Englisch',
      langChanged: 'Sprache: Deutsch',
      themeToLight: 'Zum hellen Farbschema wechseln',
      themeToDark: 'Zum dunklen Farbschema wechseln',
      footNote: 'Prototyp 5 für teddschreiner.de. Läuft ohne Server, ohne externe Schriften und ohne Tracking. Im Browser gespeichert werden nur Sprache und Farbschema.',
      footProfiles: 'Profile',
      footLegal: 'Rechtliches',
      imprint: 'Impressum',
      privacy: 'Datenschutz',
      present: 'heute',

      meshRegion: 'Arbeitsfelder als drehbares 3D-Modell',
      meshHint: 'Knoten überfahren zeigt eine Vorschau, ein Klick fixiert sie. Ziehen dreht das Modell.',
      meshPause: 'Bewegung anhalten',
      meshPlay: 'Bewegung fortsetzen',
      meshStatic: 'Statische Ansicht: Ihr System bittet um reduzierte Bewegung. Ein Klick auf einen Knoten zeigt die Details.',
      hudPaused: 'angehalten',
      hudStatic: 'statisch',
      insTitle: 'Systemmodell',
      insHubs: 'Arbeitsfelder',
      insHint: 'So hängen meine Arbeitsfelder zusammen. Wählen Sie einen Knoten, um Werkzeuge und Verbindungen zu sehen.',
      insLegendHub: 'Knoten: ein Arbeitsfeld',
      insLegendSat: 'Satelliten: die Werkzeuge dazu',
      insLegendLink: 'Linien: Verbindungen aus Stationen und Case Studies',
      insPreview: 'Vorschau',
      insTools: 'Werkzeuge',
      insLinks: 'Verbindungen',
      insWhere: 'Belegt in',
      insClear: 'Auswahl aufheben',
      insSelected: '{name} ausgewählt. Details stehen im Inspektor.',
      insCleared: 'Auswahl aufgehoben.',
      linkOut: 'führt zu {name}',
      linkIn: 'kommt von {name}',
      srcProfile: 'Profil',

      simNote: 'Konzeptmodell aus den anonymisierten Case Studies. Keine Messwerte, keine Kundendaten, keine echten Hosts.',
      simBadge: 'Konzeptmodell',
      simCases: 'Ablauf wählen',
      simTrack: 'Stufen des Ablaufs',
      simPlay: 'Abspielen',
      simPause: 'Pause',
      simStep: 'Schritt',
      simReset: 'Zurücksetzen',
      simFault: 'Störfall',
      simIdle: 'Bereit. „Abspielen“ startet den Lauf, „Schritt“ führt genau eine Stufe aus.',
      simRunning: 'Stufe {i} von {n}: {label}',
      simPaused: 'Pausiert bei Stufe {i} von {n}: {label}',
      simDone: 'Lauf abgeschlossen: alle {n} Stufen durchlaufen.',
      simHalted: 'Angehalten an Stufe {i} von {n}: {label}.',
      simGateHint: 'Guardrail: Mit aktivem Störfall hält der Lauf an dieser Stufe an.',
      stPending: 'wartet',
      stActive: 'läuft',
      stDone: 'abgeschlossen',
      stHalted: 'angehalten',
      stSkipped: 'nicht ausgeführt',
      kindInput: 'Eingang',
      kindProcess: 'Schritt',
      kindGate: 'Prüfpunkt',
      kindStore: 'Datenbasis',
      kindOutput: 'Ergebnis',
      simDetail: 'Ausgewählte Stufe',
      simSource: 'Aus der Case Study',
      simLog: 'Ablaufprotokoll',
      simLogEmpty: 'Noch kein Lauf.',
      logStart: 'Lauf gestartet: {name}',
      logStage: '[{i}/{n}] {label}: abgeschlossen',
      logGate: '[{i}/{n}] {label}: Prüfpunkt hält an',
      logSkip: 'Folgende Stufen werden nicht ausgeführt.',
      logDone: 'Lauf abgeschlossen.',
      logReset: 'Zurückgesetzt.',
      logFaultOn: 'Störfall aktiv: {label}',
      logFaultOff: 'Störfall deaktiviert.',
      simOpenCase: 'Case Study lesen',
      simScene: 'Systemschema',
      simSceneAria: 'Systemschema zum Ablauf „{name}“. {state}',
      hudIdle: 'Bereit',
      hudRunning: 'Läuft · {i}/{n}',
      hudPaused: 'Pausiert · {i}/{n}',
      hudHalted: 'Guardrail-Stopp · {i}/{n}',
      hudDone: 'Abgeschlossen · {n}/{n}',
      hudArmed: 'Störfall aktiv',
      capIdle: 'Das Schema läuft mit jeder Stufe mit. Ein Klick auf eine Stufe zeigt ihre Details.',
      capArmed: 'Störfall aktiv: {label}. Der Prüfpunkt an Stufe {i} hält den Lauf an.',
      capArmedLate: 'Störfall aktiv: {label}. Stufe {i} ist in diesem Lauf schon passiert; der Prüfpunkt greift beim nächsten Lauf.',
      capHalted: 'Guardrail greift an Stufe {i}: {label}. {protect}',
      capDone: 'Alle {n} Stufen durchlaufen. Der Prüfpunkt an Stufe {i} hat den Weg freigegeben.',
      scStop: 'Stopp',
      scProtected: 'Geschützt',
      scCleared: 'Freigegeben',
      scUntouched: 'Unberührt',
      scKeyIdle: 'offen',

      caseRead: 'Case lesen',
      caseRun: 'In der Sandbox durchspielen',
      caseRunShort: 'Durchspielen',
      caseGate: 'Guardrail',
      caseFlow: 'Ablauf in sieben Stufen von „{from}“ zu „{to}“, Prüfpunkt an Stufe {i}',
      caseAnon: 'Anonymisiert',
      casePrev: 'Vorherige Case Study',
      caseNext: 'Nächste Case Study',
      sheetCase: 'Case Study',
      sheetClose: 'Schließen',
      legalNote: 'Wortlaut der Live-Seite teddschreiner.de. Dieser Prototyp selbst lädt kein Analyse-Skript, setzt keine Cookies und sendet keine Formulardaten.',

      stationMore: 'Aufgaben und Stack',
      cvPrint: 'CV drucken oder als PDF sichern',

      copyEmail: 'Adresse kopieren',
      copied: 'Kopiert',
      copyFailed: 'Kopieren nicht möglich',
      draftTitle: 'Anfrage-Entwurf',
      draftNote: 'Hier wird nichts gesendet. Aus Ihren Angaben entsteht ein Entwurf, den Sie in Ihrem eigenen Mailprogramm abschicken.',
      draftTopic: 'Thema',
      draftName: 'Ihr Name',
      draftMessage: 'Nachricht',
      draftPreview: 'Vorschau',
      draftTo: 'An',
      draftSubjectLabel: 'Betreff',
      draftSubject: 'Anfrage über teddschreiner.de',
      draftSubjectTopic: 'Anfrage: {topic}',
      draftEmpty: 'Ihre Nachricht erscheint hier.',
      draftOpen: 'E-Mail-Entwurf öffnen',
      draftClear: 'Leeren',

      termTitle: 'Terminal',
      termInput: 'Befehl eingeben',
      termHint: 'Tab vervollständigt, Pfeil hoch und runter blättern im Verlauf.',
      termPresets: 'Befehle per Klick',
      termWelcome: 'Willkommen im Studio. „help“ listet alle Befehle, die Schaltflächen unten führen sie per Klick aus.',
      termUnknown: 'Befehl nicht gefunden: {cmd}',
      termDidYouMean: 'Meinten Sie „{s}“?',
      termTryHelp: '„help“ listet alle Befehle.',
      termUsage: 'Aufruf: {usage}',
      termOpened: 'Geöffnet: {name}',
      termNoMatch: 'Keine Station nennt „{q}“.',
      termThemeSet: 'Farbschema: {v}',
      termLangSet: 'Sprache: {v}',
      termSimStart: 'Sandbox gestartet: {name}',
      termPrint: 'Druckdialog für den CV geöffnet.',
      termCompletions: 'Möglich: {list}',
      termOut: 'Ausgabe',
      termEmail: 'E-Mail',
      hHelp: 'diese Übersicht',
      hWhoami: 'Kurzprofil',
      hStack: 'technische Schwerpunkte',
      hCases: 'die drei Case Studies',
      hOpen: 'Case Study lesen',
      hSim: 'Ablauf in der Sandbox starten',
      hCareer: 'Stationen, optional gefiltert (z. B. career ansible)',
      hContact: 'Kontaktwege',
      hTheme: 'Farbschema wechseln',
      hLang: 'Sprache wechseln',
      hPrint: 'CV drucken oder als PDF sichern',
      hClear: 'Ausgabe leeren',

      palTitle: 'Befehlspalette',
      palPlaceholder: 'Abschnitt, Case Study, Station oder Aktion suchen',
      palEmpty: 'Keine Treffer für „{q}“.',
      palHint: 'Pfeiltasten wählen, Enter öffnet, Esc schließt.',
      palClose: 'Schließen',
      palResults: 'Treffer',
      gPages: 'Abschnitte',
      gCases: 'Case Studies',
      gStations: 'Stationen',
      gActions: 'Aktionen',
      aTheme: 'Farbschema wechseln',
      aLang: 'Sprache wechseln: English',
      aSim: 'Sandbox starten: {name}',
      aPrint: 'CV drucken oder als PDF sichern',
      aCopy: 'E-Mail-Adresse kopieren'
    },
    en: {
      skip: 'Skip to content',
      navLabel: 'Main navigation',
      brandHome: 'Tedd Schreiner, back to the top',
      search: 'Search',
      terminalJump: 'Jump to the terminal',
      langGroup: 'Language',
      langDe: 'German',
      langEn: 'English',
      langChanged: 'Language: English',
      themeToLight: 'Switch to the light colour scheme',
      themeToDark: 'Switch to the dark colour scheme',
      footNote: 'Prototype 5 for teddschreiner.de. Runs without a server, without external fonts and without tracking. Only language and colour scheme are stored in the browser.',
      footProfiles: 'Profiles',
      footLegal: 'Legal',
      imprint: 'Legal notice',
      privacy: 'Privacy policy',
      present: 'today',

      meshRegion: 'Work areas as a rotatable 3D model',
      meshHint: 'Hover a node for a preview, click to pin it. Drag to rotate the model.',
      meshPause: 'Pause motion',
      meshPlay: 'Resume motion',
      meshStatic: 'Static view: your system asks for reduced motion. Click a node to see its details.',
      hudPaused: 'paused',
      hudStatic: 'static',
      insTitle: 'System model',
      insHubs: 'work areas',
      insHint: 'This is how my work areas connect. Pick a node to see its tools and links.',
      insLegendHub: 'Nodes: one work area each',
      insLegendSat: 'Satellites: the tools that go with it',
      insLegendLink: 'Lines: links from stations and case studies',
      insPreview: 'Preview',
      insTools: 'Tools',
      insLinks: 'Links',
      insWhere: 'Documented in',
      insClear: 'Clear selection',
      insSelected: '{name} selected. Details are in the inspector.',
      insCleared: 'Selection cleared.',
      linkOut: 'leads to {name}',
      linkIn: 'comes from {name}',
      srcProfile: 'Profile',

      simNote: 'Conceptual model based on the anonymized case studies. No measurements, no client data, no real hosts.',
      simBadge: 'Conceptual model',
      simCases: 'Choose a flow',
      simTrack: 'Stages of the flow',
      simPlay: 'Play',
      simPause: 'Pause',
      simStep: 'Step',
      simReset: 'Reset',
      simFault: 'Fault',
      simIdle: 'Ready. “Play” starts the run, “Step” executes exactly one stage.',
      simRunning: 'Stage {i} of {n}: {label}',
      simPaused: 'Paused at stage {i} of {n}: {label}',
      simDone: 'Run complete: all {n} stages passed.',
      simHalted: 'Halted at stage {i} of {n}: {label}.',
      simGateHint: 'Guardrail: with the fault switched on, the run halts at this stage.',
      stPending: 'waiting',
      stActive: 'running',
      stDone: 'done',
      stHalted: 'halted',
      stSkipped: 'not executed',
      kindInput: 'Input',
      kindProcess: 'Step',
      kindGate: 'Checkpoint',
      kindStore: 'Data store',
      kindOutput: 'Outcome',
      simDetail: 'Selected stage',
      simSource: 'From the case study',
      simLog: 'Run log',
      simLogEmpty: 'No run yet.',
      logStart: 'Run started: {name}',
      logStage: '[{i}/{n}] {label}: done',
      logGate: '[{i}/{n}] {label}: checkpoint halts the run',
      logSkip: 'The following stages are not executed.',
      logDone: 'Run complete.',
      logReset: 'Reset.',
      logFaultOn: 'Fault active: {label}',
      logFaultOff: 'Fault switched off.',
      simOpenCase: 'Read the case study',
      simScene: 'System schematic',
      simSceneAria: 'System schematic for the flow “{name}”. {state}',
      hudIdle: 'Ready',
      hudRunning: 'Running · {i}/{n}',
      hudPaused: 'Paused · {i}/{n}',
      hudHalted: 'Guardrail stop · {i}/{n}',
      hudDone: 'Complete · {n}/{n}',
      hudArmed: 'Fault active',
      capIdle: 'The schematic follows every stage. Click a stage to see its details.',
      capArmed: 'Fault active: {label}. The checkpoint at stage {i} will halt the run.',
      capArmedLate: 'Fault active: {label}. Stage {i} has already passed in this run; the checkpoint holds on the next run.',
      capHalted: 'Guardrail holds at stage {i}: {label}. {protect}',
      capDone: 'All {n} stages passed. The checkpoint at stage {i} cleared the way.',
      scStop: 'Stop',
      scProtected: 'Protected',
      scCleared: 'Cleared',
      scUntouched: 'Untouched',
      scKeyIdle: 'open',

      caseRead: 'Read the case',
      caseRun: 'Run it in the sandbox',
      caseRunShort: 'Run it',
      caseGate: 'Guardrail',
      caseFlow: 'Flow in seven stages from “{from}” to “{to}”, checkpoint at stage {i}',
      caseAnon: 'Anonymized',
      casePrev: 'Previous case study',
      caseNext: 'Next case study',
      sheetCase: 'Case study',
      sheetClose: 'Close',
      legalNote: 'Wording of the live site teddschreiner.de. This prototype itself loads no analytics script, sets no cookies and sends no form data.',

      stationMore: 'Work and stack',
      cvPrint: 'Print CV or save as PDF',

      copyEmail: 'Copy address',
      copied: 'Copied',
      copyFailed: 'Copying is not available',
      draftTitle: 'Inquiry draft',
      draftNote: 'Nothing is sent from here. Your input becomes a draft that you send from your own mail program.',
      draftTopic: 'Topic',
      draftName: 'Your name',
      draftMessage: 'Message',
      draftPreview: 'Preview',
      draftTo: 'To',
      draftSubjectLabel: 'Subject',
      draftSubject: 'Inquiry via teddschreiner.de',
      draftSubjectTopic: 'Inquiry: {topic}',
      draftEmpty: 'Your message appears here.',
      draftOpen: 'Open email draft',
      draftClear: 'Clear',

      termTitle: 'Terminal',
      termInput: 'Enter a command',
      termHint: 'Tab completes, arrow up and down walk through the history.',
      termPresets: 'Commands by click',
      termWelcome: 'Welcome to the studio. “help” lists all commands, the buttons below run them with a click.',
      termUnknown: 'Command not found: {cmd}',
      termDidYouMean: 'Did you mean “{s}”?',
      termTryHelp: '“help” lists all commands.',
      termUsage: 'Usage: {usage}',
      termOpened: 'Opened: {name}',
      termNoMatch: 'No station mentions “{q}”.',
      termThemeSet: 'Colour scheme: {v}',
      termLangSet: 'Language: {v}',
      termSimStart: 'Sandbox started: {name}',
      termPrint: 'Print dialog for the CV opened.',
      termCompletions: 'Possible: {list}',
      termOut: 'Output',
      termEmail: 'Email',
      hHelp: 'this overview',
      hWhoami: 'short profile',
      hStack: 'technical focus',
      hCases: 'the three case studies',
      hOpen: 'read a case study',
      hSim: 'start a flow in the sandbox',
      hCareer: 'stations, optionally filtered (e.g. career ansible)',
      hContact: 'ways to reach me',
      hTheme: 'switch the colour scheme',
      hLang: 'switch the language',
      hPrint: 'print the CV or save it as PDF',
      hClear: 'clear the output',

      palTitle: 'Command palette',
      palPlaceholder: 'Search a section, case study, station or action',
      palEmpty: 'No matches for “{q}”.',
      palHint: 'Arrow keys select, Enter opens, Esc closes.',
      palClose: 'Close',
      palResults: 'Results',
      gPages: 'Sections',
      gCases: 'Case studies',
      gStations: 'Stations',
      gActions: 'Actions',
      aTheme: 'Switch the colour scheme',
      aLang: 'Switch language: Deutsch',
      aSim: 'Start the sandbox: {name}',
      aPrint: 'Print CV or save as PDF',
      aCopy: 'Copy the email address'
    }
  };
})();
