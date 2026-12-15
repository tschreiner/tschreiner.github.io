/*
 * data.js — content model of Prototype 6 (Flagship WebGL Studio), 5-act monograph.
 *
 * Facts are unchanged from the Astro project: the five employers with dates, locations, logos,
 * highlights and technologies, the three anonymized case studies, education, languages, the DRK
 * Dortmund dates, contact data and social URLs. Impressum and Datenschutz are verbatim.
 * The copy around those facts is an editorial first-person rewrite (German and English).
 * Nothing here is invented: no metrics, client names, credentials or testimonials.
 * Classic script (no modules) so the prototype also runs from file://.
 */
(function () {
  'use strict';
  window.TS_DATA = {
    "meta": {
      "note": "Facts (employers, dates, locations, logos, technologies, education, languages, DRK dates, contact data) and both legal texts are taken unchanged from the Astro project. The surrounding copy is an editorial first-person rewrite for this prototype; it adds no metrics, client names or credentials.",
      "sources": [
        "src/lib/site.ts",
        "src/lib/content.ts (techAliases)",
        "src/content/projects/{de,en}/*.mdx",
        "src/content/experience/*.json",
        "src/components/views/{Home,About,Cv,Contact}View.astro",
        "src/pages/{impressum,datenschutz}.astro and src/pages/en/{impressum,datenschutz}.astro (verbatim)"
      ]
    },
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
    "techAliases": {
      "rest apis": "rest",
      "almalinux": "linux"
    },
    "images": {
      "hero": {
        "src": "/images/tedd-schreiner-hero.jpg",
        "w": 1600,
        "h": 1600
      },
      "profile": {
        "src": "/images/profile.jpg",
        "w": 1200,
        "h": 1223
      },
      "drk": {
        "src": "/images/drk-engagement.jpg",
        "w": 1122,
        "h": 1402
      },
      "logos": "/images/logos/"
    },
    "skillClusters": {
      "de": [
        {
          "title": "AWS Cloud & Infrastructure",
          "description": "AWS-Infrastruktur, Linux, Container und belastbare Plattformgrundlagen im Betrieb.",
          "note": "Ich betreibe Linux-Systeme und automatisiere sie heute mit AlmaLinux, Foreman und Ansible. AWS-Umgebungen habe ich als Gründer und für Webprojekte administriert; mit Containern arbeite ich seit den Development- und Staging-Umgebungen mit Vagrant und Docker.",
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
          "note": "Ich baue Deployment-Abläufe, in denen jeder Schritt prüfbar bleibt: von Development über Staging bis Produktion, mit Git, Ansible und Docker. Für Pipelines arbeite ich mit GitHub Actions, GitLab CI und Jenkins.",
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
          "note": "Ich automatisiere Abläufe zwischen Betrieb, ITSM und Engineering. Bei Wunschgutschein waren das ITSM-Prozesse mit Jira Service Management, PowerShell und CI-Workflows, bei HAMMELSPRUNG Kampagnenauswertungen mit Python und APIs.",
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
          "note": "Ich automatisiere Netzwerkbetrieb mit Ansible und REST und pflege mit i-doit eine Network Source of Truth als Datenbasis dafür. Annahmen prüfe ich vorab in einem virtuellen Lab mit EVE-NG und GNS3; die Grundlagen mit NetBox und NAPALM habe ich bei Wunschgutschein gelegt.",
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
          "note": "Ich setze AI-Werkzeuge in Entwicklung, technischer Analyse und Code Review ein und baue daraus automatisierte Workflows und Developer Tooling.",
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
          "note": "I run Linux systems and automate them today with AlmaLinux, Foreman and Ansible. I administered AWS environments as a founder and for web projects; I have worked with containers since the development and staging environments built on Vagrant and Docker.",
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
          "note": "I build deployment workflows in which every step stays verifiable: from development through staging to production, with Git, Ansible and Docker. For pipelines I work with GitHub Actions, GitLab CI and Jenkins.",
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
          "note": "I automate the workflows between operations, ITSM and engineering. At Wunschgutschein that meant ITSM processes with Jira Service Management, PowerShell and CI workflows; at HAMMELSPRUNG, campaign evaluation with Python and APIs.",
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
          "note": "I automate network operations with Ansible and REST, and maintain a Network Source of Truth in i-doit as the data foundation for it. I test assumptions first in a virtual lab with EVE-NG and GNS3; I laid the groundwork with NetBox and NAPALM at Wunschgutschein.",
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
          "note": "I use AI tools in development, technical analysis and code review, and turn them into automated workflows and developer tooling.",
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
    "home": {
      "de": {
        "titleLines": [
          "Systeme bauen,",
          "die im Betrieb tragen."
        ],
        "intro": "Ich bin Tedd Schreiner, DevOps Engineer. Ich automatisiere Infrastruktur, Deployments und Netzwerkbetrieb so, dass Änderungen prüfbar bleiben und der Betrieb ruhig läuft.",
        "facts": [
          {
            "label": "Rolle",
            "values": [
              "DevOps Engineer",
              "Cloud & Automation"
            ]
          },
          {
            "label": "Stack",
            "values": [
              "AWS",
              "Linux",
              "Ansible",
              "CI/CD"
            ]
          },
          {
            "label": "Fokus",
            "values": [
              "Netzwerkautomation",
              "NSoT",
              "AI Engineering"
            ]
          }
        ],
        "work": "Zur Praxis",
        "contact": "Kontakt aufnehmen",
        "portraitAlt": "Portrait von Tedd Schreiner auf einer Treppe"
      },
      "en": {
        "titleLines": [
          "Systems built",
          "to hold in operations."
        ],
        "intro": "I’m Tedd Schreiner, a DevOps engineer. I automate infrastructure, deployments and network operations so that changes stay verifiable and operations stay calm.",
        "facts": [
          {
            "label": "Role",
            "values": [
              "DevOps Engineer",
              "Cloud & Automation"
            ]
          },
          {
            "label": "Stack",
            "values": [
              "AWS",
              "Linux",
              "Ansible",
              "CI/CD"
            ]
          },
          {
            "label": "Focus",
            "values": [
              "Network automation",
              "NSoT",
              "AI Engineering"
            ]
          }
        ],
        "work": "See the work",
        "contact": "Get in touch",
        "portraitAlt": "Portrait of Tedd Schreiner on a staircase"
      }
    },
    "system": {
      "de": {
        "title": "Fünf Domänen. Ein System.",
        "lede": "Was ich in jeder Domäne tatsächlich baue und betreibe. Die Belege dahinter sind Stationen und Case Studies mit denselben Technologien.",
        "leverageLabel": "Wofür Teams mich holen",
        "leverageTitle": "Drei Dinge, die ich mitbringe."
      },
      "en": {
        "title": "Five domains. One system.",
        "lede": "What I actually build and operate in each domain. The proof behind it: stations and case studies that share the same technologies.",
        "leverageLabel": "Where I bring leverage",
        "leverageTitle": "Three things I bring."
      }
    },
    "leverage": [
      {
        "proof": {
          "type": "case",
          "key": "network-source-of-truth-idoit"
        },
        "de": {
          "title": "Netzwerkdaten, denen man trauen kann",
          "text": "Ich modelliere Geräte, Beziehungen und Verantwortlichkeiten so, dass Dokumentation und Automatisierung auf derselben Datenbasis arbeiten."
        },
        "en": {
          "title": "Network data you can trust",
          "text": "I model devices, relationships and ownership so that documentation and automation work from the same data."
        }
      },
      {
        "proof": {
          "type": "case",
          "key": "network-automation-ansible"
        },
        "de": {
          "title": "Änderungen in kleinen, prüfbaren Schritten",
          "text": "Ich zerlege wiederkehrende Netzwerk- und Deployment-Aufgaben in kleine Playbooks mit Vorabprüfung und klaren Guardrails."
        },
        "en": {
          "title": "Changes in small, verifiable steps",
          "text": "I break recurring network and deployment tasks into small playbooks with pre-checks and clear guardrails."
        }
      },
      {
        "proof": {
          "type": "station",
          "key": "wunschgutschein-it"
        },
        "de": {
          "title": "Abläufe zwischen Betrieb und ITSM",
          "text": "Ich automatisiere wiederkehrende Betriebs- und ITSM-Aufgaben mit Skripten, APIs und CI-Workflows, statt sie von Hand zu wiederholen."
        },
        "en": {
          "title": "Workflows between operations and ITSM",
          "text": "I automate recurring operations and ITSM tasks with scripts, APIs and CI workflows instead of repeating them by hand."
        }
      }
    ],
    "work": {
      "de": {
        "title": "Drei Fälle aus dem Betrieb.",
        "lede": "Drei anonymisierte Beispiele aus meiner Arbeit im Netzwerk- und Infrastrukturbetrieb: Ausgangslage, mein Beitrag, Vorgehen und was ich daraus gelernt habe."
      },
      "en": {
        "title": "Three cases from operations.",
        "lede": "Three anonymized examples from my work in network and infrastructure operations: the starting point, my contribution, the approach and what I learned."
      }
    },
    "career": {
      "de": {
        "title": "Verstehen. Ordnen. Automatisieren.",
        "lede": "Ich komme aus der Softwareentwicklung und bin über die Systemadministration in den DevOps-Betrieb gewachsen. Fünf Stationen, ein roter Faden."
      },
      "en": {
        "title": "Understand. Structure. Automate.",
        "lede": "I started in software development and grew through systems administration into DevOps. Five stations, one thread."
      }
    },
    "background": {
      "de": {
        "label": "Hintergrund & DRK Dortmund",
        "title": "Vom Code in den Betrieb.",
        "story": [
          "Mein Weg begann in der Softwareentwicklung und führte über Webprojekte, E-Commerce, Online-Marketing-Automation und Systemadministration immer stärker zu Infrastruktur, DevOps und Automatisierung.",
          "Deshalb sehe ich technische Arbeit nicht nur als Betrieb, sondern als Gestaltung von Abläufen: Ein gutes System muss verständlich, wartbar und erklärbar sein. Entscheidend ist für mich nicht das einzelne Tool, sondern ob daraus robuste und praktikable Lösungen für den Betrieb entstehen."
        ],
        "portraitAlt": "Portrait von Tedd Schreiner",
        "portraitCaption": "Portrait",
        "drkLabel": "Ehrenamt",
        "drkTitle": "Ehrenamt beim DRK Dortmund",
        "drk": [
          "Neben meiner technischen Arbeit engagiere ich mich seit Juni 2025 beim Deutschen Roten Kreuz in Dortmund. Seit Dezember 2025 bin ich Sanitätshelfer und unterstütze Sanitätsdienste bei Fußballspielen, Festivals und Konzerten.",
          "Dabei geht es um Teamarbeit, ruhige Entscheidungen und praktische Hilfe vor Ort, wenn viele Dinge gleichzeitig passieren."
        ],
        "drkFacts": [
          {
            "label": "Organisation",
            "value": "DRK Dortmund"
          },
          {
            "label": "Aktiv seit",
            "value": "Juni 2025"
          },
          {
            "label": "Qualifikation",
            "value": "Sanitätshelfer seit Dezember 2025"
          }
        ],
        "drkAlt": "Tedd Schreiner in DRK-Einsatzkleidung vor einem Einsatzfahrzeug",
        "drkCaption": "DRK Dortmund"
      },
      "en": {
        "label": "Background & DRK Dortmund",
        "title": "From code into operations.",
        "story": [
          "My path started in software development and moved through web projects, e-commerce, online marketing automation and systems administration increasingly toward infrastructure, DevOps and automation.",
          "That is why I do not see technical work as operations alone, but as the design of workflows: a good system needs to be understandable, maintainable and explainable. What matters to me is not any single tool, but whether it leads to robust and practical solutions for operations."
        ],
        "portraitAlt": "Portrait of Tedd Schreiner",
        "portraitCaption": "Portrait",
        "drkLabel": "Volunteering",
        "drkTitle": "Volunteering with DRK Dortmund",
        "drk": [
          "Alongside my technical work, I have been volunteering with the German Red Cross in Dortmund since June 2025. Since December 2025, I have served as a medical assistant and support medical service teams at football matches, festivals and concerts.",
          "The work is about teamwork, calm decisions and practical help on site when many things are happening at once."
        ],
        "drkFacts": [
          {
            "label": "Organization",
            "value": "DRK Dortmund"
          },
          {
            "label": "Active since",
            "value": "June 2025"
          },
          {
            "label": "Qualification",
            "value": "Medical assistant since December 2025"
          }
        ],
        "drkAlt": "Tedd Schreiner wearing German Red Cross gear in front of an emergency vehicle",
        "drkCaption": "DRK Dortmund"
      }
    },
    "cv": {
      "de": {
        "profile": "DevOps Engineer für AWS Cloud, CI/CD, Kubernetes, Netzwerkautomatisierung, ITSM-Workflows und AI-gestütztes Engineering.",
        "technicalTitle": "Technisches Profil",
        "experienceTitle": "Berufserfahrung",
        "print": "Lebenslauf drucken oder als PDF sichern",
        "printNote": "Eine A4-Fassung mit Stationen, technischem Profil, Ausbildung und Sprachen.",
        "chartLabel": "Zeitachse der Stationen",
        "chartNote": "Jede Zeile führt zur jeweiligen Station. Überlappende Balken sind parallele Tätigkeiten.",
        "filterLabel": "Eine Technologie durch die Stationen verfolgen",
        "statusAll": "Alle {total} Stationen sichtbar.",
        "statusOne": "{label}: {count} von {total} Stationen.",
        "statusMany": "{label}: {count} von {total} Stationen.",
        "education": "Ausbildung",
        "languages": "Sprachen",
        "volunteering": "Ehrenamt",
        "volunteeringText": "Seit Juni 2025 freiwillig beim DRK Dortmund aktiv; seit Dezember 2025 als Sanitätshelfer bei Sanitätsdiensten rund um Fußballspiele, Festivals und Konzerte."
      },
      "en": {
        "profile": "DevOps Engineer for AWS Cloud, CI/CD, Kubernetes, network automation, ITSM workflows and AI-assisted engineering.",
        "technicalTitle": "Technical profile",
        "experienceTitle": "Professional experience",
        "print": "Print the CV or save it as PDF",
        "printNote": "An A4 version with stations, technical profile, education and languages.",
        "chartLabel": "Timeline of career stations",
        "chartNote": "Each row leads to its station. Overlapping bars are roles held in parallel.",
        "filterLabel": "Trace one technology through the stations",
        "statusAll": "All {total} stations shown.",
        "statusOne": "{label}: {count} of {total} stations.",
        "statusMany": "{label}: {count} of {total} stations.",
        "education": "Education",
        "languages": "Languages",
        "volunteering": "Volunteering",
        "volunteeringText": "Volunteering with the German Red Cross in Dortmund since June 2025; supporting medical service teams at football matches, festivals and concerts as a medical assistant since December 2025."
      }
    },
    "contact": {
      "de": {
        "title": "Sprechen wir über Systeme.",
        "invitation": "Schreiben Sie mir, wenn Sie über Infrastruktur, Automatisierung oder Netzwerkbetrieb sprechen möchten. Ich melde mich zeitnah zurück.",
        "direct": "Direkt per E-Mail",
        "copyEmail": "Adresse kopieren",
        "copied": "Kopiert",
        "copyFailed": "Kopieren nicht möglich",
        "profiles": "Profile",
        "name": "Name",
        "email": "E-Mail",
        "subject": "Betreff",
        "message": "Nachricht",
        "topicsLabel": "Worum geht es?",
        "topics": [
          "Netzwerkautomatisierung",
          "Source of Truth",
          "CI/CD & Deployments",
          "Fachlicher Austausch"
        ],
        "privacyLabel": "Datenschutzerklärung"
      },
      "en": {
        "title": "Let’s talk systems.",
        "invitation": "Write to me if you would like to talk about infrastructure, automation or network operations. I will get back to you shortly.",
        "direct": "Directly by email",
        "copyEmail": "Copy address",
        "copied": "Copied",
        "copyFailed": "Copying is not available",
        "profiles": "Profiles",
        "name": "Name",
        "email": "Email",
        "subject": "Subject",
        "message": "Message",
        "topicsLabel": "What is it about?",
        "topics": [
          "Network automation",
          "Source of truth",
          "CI/CD & deployments",
          "Technical exchange"
        ],
        "privacyLabel": "Privacy Policy"
      }
    },
    "projectLabels": {
      "de": {
        "parent": "Praxis",
        "status": "Status",
        "impact": "Wirkung:",
        "cta": "Über ein ähnliches Vorhaben sprechen",
        "sections": {
          "problem": {
            "id": "problem",
            "nav": "Problem",
            "title": "Problem"
          },
          "context": {
            "id": "kontext",
            "nav": "Kontext",
            "title": "Kontext"
          },
          "role": {
            "id": "beitrag",
            "nav": "Beitrag",
            "title": "Mein Beitrag"
          },
          "constraints": {
            "id": "rahmenbedingungen",
            "nav": "Rahmen",
            "title": "Rahmenbedingungen"
          },
          "approach": {
            "id": "vorgehen",
            "nav": "Vorgehen",
            "title": "Vorgehen"
          },
          "solution": {
            "id": "loesung",
            "nav": "Lösung",
            "title": "Lösung"
          },
          "result": {
            "id": "ergebnis",
            "nav": "Ergebnis",
            "title": "Ergebnis"
          },
          "lessons": {
            "id": "lessons-learned",
            "nav": "Lessons",
            "title": "Lessons Learned"
          }
        }
      },
      "en": {
        "parent": "Practice",
        "status": "Status",
        "impact": "Impact:",
        "cta": "Talk about a similar project",
        "sections": {
          "problem": {
            "id": "problem",
            "nav": "Problem",
            "title": "Problem"
          },
          "context": {
            "id": "context",
            "nav": "Context",
            "title": "Context"
          },
          "role": {
            "id": "contribution",
            "nav": "Contribution",
            "title": "My contribution"
          },
          "constraints": {
            "id": "constraints",
            "nav": "Constraints",
            "title": "Constraints"
          },
          "approach": {
            "id": "approach",
            "nav": "Approach",
            "title": "Approach"
          },
          "solution": {
            "id": "solution",
            "nav": "Solution",
            "title": "Solution"
          },
          "result": {
            "id": "result",
            "nav": "Result",
            "title": "Result"
          },
          "lessons": {
            "id": "lessons-learned",
            "nav": "Lessons",
            "title": "Lessons Learned"
          }
        }
      }
    },
    "projects": [
      {
        "key": "network-source-of-truth-idoit",
        "slug": "network-source-of-truth-idoit",
        "de": {
          "title": "Network Source of Truth mit i-doit",
          "category": "Network Automation",
          "status": "Case Study",
          "technologies": [
            "i-doit",
            "NSoT",
            "REST APIs",
            "Ansible",
            "Datenmodellierung",
            "Dokumentation"
          ],
          "lessons": [
            "Eine Source of Truth ist zuerst ein belastbares Datenmodell und erst danach ein Tool.",
            "Automatisierung verstärkt vorhandene Datenqualität; sie ersetzt keine Ownership für Felder, Beziehungen und Pflegewege.",
            "Pflegeprozesse müssen in den Betrieb passen, sonst veraltet selbst ein fachlich gutes Modell."
          ],
          "description": "Strukturierte Netzwerkdaten als belastbare Grundlage für Inventar, Betrieb, Synchronisation und Automatisierung.",
          "problem": "Die Netzwerkdaten lagen in verschiedenen Systemen, Exporten und Pflegekontexten. Für Betrieb, Dokumentation und Automatisierung fehlte eine zentrale, nachvollziehbare Sicht auf Geräte, Beziehungen, Verantwortlichkeiten und Metadaten.",
          "context": "Ich habe zwischen klassischer Netzwerkinventarisierung, Betriebsdokumentation und dem Anspruch gearbeitet, die Daten später automatisiert zu nutzen. Mir ging es nicht nur darum, Objekte zu erfassen, sondern sie so pflegbar zu halten, dass sie technische Entscheidungen und wiederholbare Abläufe unterstützen.",
          "role": "Ich habe die Netzwerkdaten fachlich strukturiert: sinnvolle Objekt- und Beziehungsmodelle abgeleitet, die Datenqualität bewertet, Pflegeverantwortung mitgedacht, REST-Schnittstellen eingeordnet und die Brücke zwischen dokumentierter Realität und späterer Automatisierungslogik vorbereitet.",
          "constraints": [
            "Vertrauliche Betriebsinformationen bleiben abstrahiert: Ich nenne keine nicht öffentlichen Namen, produktiven Netzstrukturen oder konkreten Systeme.",
            "Das Datenmodell musste im Betrieb pflegbar bleiben und durfte nicht nur für eine einmalige Migration funktionieren.",
            "Automatisieren durfte ich nur auf Informationen, deren Bedeutung und Pflegeweg klar genug sind.",
            "Uneinheitliche Datenqualität musste ich sichtbar machen, ohne daraus vorschnell technische Automatismen abzuleiten."
          ],
          "approach": [
            "Ich habe bestehende Datenquellen und Pflegekontexte fachlich sortiert: Was beschreibt ein Gerät, was eine Beziehung, was ist Betriebsnotiz und was ein automatisierungsrelevantes Attribut?",
            "Objekte, Felder und Beziehungen habe ich so modelliert, dass sie für Menschen lesbar und für Schnittstellen nutzbar bleiben.",
            "Pflege- und Validierungsregeln habe ich von Anfang an mitgedacht, damit die Source of Truth nicht zur bloßen Ablage für historische Daten wird.",
            "Automatisierung habe ich bewusst als nachgelagerten Schritt behandelt: erst die Daten verstehen, dann Abläufe darauf aufbauen."
          ],
          "solution": "Ich habe i-doit als Network Source of Truth mit klaren Datenmodellen, Pflegeprozessen und Schnittstellenlogik zusammengedacht. Mein Schwerpunkt lag auf Modellierung, Pflegbarkeit, Datenverantwortung und der Vorbereitung abstrahierter Automatisierungsabläufe.",
          "result": "Entstanden ist eine belastbarere Datenbasis für Dokumentation, Betrieb und spätere Automatisierungsschritte. Die Netzwerkdaten sind nachvollziehbarer, die fachliche Verantwortung ist klarer und technische Annahmen sind besser prüfbar, ohne vertrauliche Betriebsdetails offenzulegen.",
          "impact": "Ich habe Netzwerkdaten klarer modelliert und als belastbarere Grundlage für Betrieb, Dokumentation und Automatisierung nutzbar gemacht.",
          "confidentialNote": "Sensible Details, nicht öffentliche Namen, konkrete Netzstrukturen und geschützte Betriebsinformationen habe ich bewusst weggelassen.",
          "body": [
            "Meine Arbeit bestand nicht aus einem einfachen Import vorhandener Listen. Entscheidend war für mich, welche Informationen zuverlässig gepflegt werden können, wo fachliche Verantwortung liegt und wie daraus später nutzbare Automatisierung entsteht.",
            "Der wichtigste Teil lag deshalb in der Struktur: Objekte, Beziehungen, Felder, Verantwortlichkeiten und Schnittstellen musste ich so schneiden, dass sie operativ helfen und nicht nur im Datenmodell sauber wirken."
          ]
        },
        "en": {
          "title": "Network Source of Truth with i-doit",
          "category": "Network Automation",
          "status": "Case Study",
          "technologies": [
            "i-doit",
            "NSoT",
            "REST APIs",
            "Ansible",
            "Data Modeling",
            "Documentation"
          ],
          "lessons": [
            "A Source of Truth is first a reliable data model and only afterwards a tool.",
            "Automation amplifies existing data quality; it does not replace ownership for fields, relationships and maintenance paths.",
            "Maintenance workflows must fit operations, otherwise even a conceptually strong model becomes outdated."
          ],
          "description": "Structured network data as a reliable foundation for inventory, operations, synchronization and automation.",
          "problem": "The network data was spread across different systems, exports and maintenance contexts. Operations, documentation and automation lacked a central, traceable view of devices, relationships, responsibilities and metadata.",
          "context": "I worked between classic network inventory, operational documentation and the goal of using the data for automation later. For me it was not only about capturing objects, but about keeping them maintainable in a form that supports technical decisions and repeatable workflows.",
          "role": "I structured the network data model: I derived useful object and relationship models, assessed data quality, accounted for maintenance ownership, classified REST interfaces and prepared the bridge between documented reality and later automation logic.",
          "constraints": [
            "Confidential operational information stays abstracted: I do not mention non-public names, production network structures or concrete internal systems.",
            "The data model had to stay maintainable in operations and could not work only for a one-time migration.",
            "I was only allowed to automate on information whose meaning and maintenance path were sufficiently clear.",
            "I had to make inconsistent data quality visible without turning it into premature automation assumptions."
          ],
          "approach": [
            "I sorted existing data sources and maintenance contexts conceptually: what describes a device, what describes a relationship, what is an operational note and what is an automation-relevant attribute?",
            "I modeled objects, fields and relationships so that they remain readable for people and usable for interfaces.",
            "I considered maintenance and validation rules from the start so the Source of Truth would not become a static archive of historical data.",
            "I deliberately treated automation as a downstream step: first understand the data, then build workflows on top of it."
          ],
          "solution": "I positioned i-doit as a Network Source of Truth with clear data models, maintenance processes and interface logic. My focus was on modeling, maintainability, data ownership and preparing abstracted automation workflows.",
          "result": "The result is a more reliable data foundation for documentation, operations and later automation steps. The network data is easier to reason about, ownership is clearer and technical assumptions are easier to validate, without exposing confidential operational details.",
          "impact": "I modeled network data more clearly and made it a more reliable foundation for operations, documentation and automation.",
          "confidentialNote": "I intentionally left out sensitive details, non-public names, concrete network structures and protected operational information.",
          "body": [
            "My work was not about simply importing existing lists. The key question for me was which information can be maintained reliably, where ownership sits and how that later turns into useful automation.",
            "That made structure the most important part: I had to cut objects, relationships, fields, responsibilities and interfaces so that they help in real operations instead of only looking clean on paper."
          ]
        }
      },
      {
        "key": "network-automation-ansible",
        "slug": "network-automation-ansible",
        "de": {
          "title": "Netzwerkautomatisierung mit Ansible",
          "category": "Automation",
          "status": "Case Study",
          "technologies": [
            "Ansible",
            "REST",
            "YAML",
            "Git",
            "Aruba",
            "HPE/H3C"
          ],
          "lessons": [
            "Netzwerkautomation braucht Validierung an den Eingaben und an den erwarteten Zuständen, nicht nur ein ausführbares Playbook.",
            "Vendor-Eigenheiten gehören früh ins Design, damit sie nicht als schwer wartbare Sonderfälle wachsen.",
            "Kleine, klar benannte Playbooks sind im Betrieb oft wertvoller als ein großer Alleskönner."
          ],
          "description": "Wiederholbare Netzwerkänderungen und Abfragen mit Ansible, REST-Schnittstellen und strukturierten Inventardaten.",
          "problem": "Manuelle Netzwerkänderungen und wiederkehrende Abfragen sind fehleranfällig, schwer vergleichbar und oft nur begrenzt nachvollziehbar. Gleichzeitig verhalten sich Netzwerkgeräte anders als Server und benötigen vorsichtigere Guardrails.",
          "context": "Ich habe im operativen Netzwerkbetrieb gearbeitet: Wiederkehrende Tätigkeiten sollten reproduzierbarer werden, ohne produktive Änderungen unnötig zu beschleunigen oder Risiken zu verschleiern. Entscheidend war für mich die Verbindung aus Inventardaten, Tooling, Herstellerbesonderheiten und einem realistischen Blick auf Change-Abläufe.",
          "role": "Ich habe die Automatisierungslogik strukturiert: Aufgaben in kleine, prüfbare Schritte zerlegt, Inventardaten als Eingabe nutzbar gemacht, REST- und Ansible-Abläufe lesbar gehalten, Guardrails definiert und die Ergebnisse so dokumentiert, dass sie im Betrieb nachvollziehbar bleiben.",
          "constraints": [
            "Produktive Netzwerkänderungen erfordern vorsichtige Ausführung, klare Eingaben und eine nachvollziehbare Trennung von Abfrage, Prüfung und Änderung.",
            "Hersteller- und Plattformunterschiede musste ich im Design berücksichtigen, ohne die Abläufe unnötig zu verkomplizieren.",
            "Inventardaten mussten vor der Nutzung plausibel sein; fehlerhafte Eingaben sollten nicht stillschweigend in Änderungen münden.",
            "Die Automatisierung sollte inkrementell wachsen und keine Big-Bang-Umstellung bestehender Betriebsabläufe erzwingen."
          ],
          "approach": [
            "Ich habe wiederkehrende Aufgaben nach Risiko und Wiederholbarkeit sortiert, damit zuerst die geeigneten Abläufe automatisiert werden.",
            "Playbooks und Schnittstellenaufrufe habe ich bewusst klein gehalten, damit Eingaben, erwartete Zustände und Ergebnisse prüfbar bleiben.",
            "Validierung und Lesbarkeit habe ich als Teil der Umsetzung behandelt, nicht als nachträgliche Dokumentation.",
            "Ich habe die Automatisierung mit der Betriebsrealität abgeglichen: Was lässt sich sicher standardisieren, was braucht weiterhin bewusste Prüfung?"
          ],
          "solution": "Ich habe die Automatisierungsabläufe mit Ansible, REST-Schnittstellen und validierten Inventardaten aufgebaut. Mein Fokus: kleine Schritte, Lesbarkeit, Vorabprüfung, nachvollziehbare Changes und klare Grenzen zwischen Informationserhebung und Änderung.",
          "result": "Die Abläufe sind stärker standardisiert, manuelle Wiederholung ist reduziert. Gleichzeitig ist eine bessere Grundlage für dokumentierte, prüfbare Netzwerkänderungen entstanden, ohne produktive Details oder konkrete Konfigurationen öffentlich zu machen.",
          "impact": "Ich habe wiederkehrende Netzwerkabfragen und Änderungen in kleinere, prüfbare Automatisierungsschritte überführt.",
          "confidentialNote": "Konkrete Gerätedetails, nicht öffentliche Abläufe und produktive Änderungsinhalte habe ich abstrahiert.",
          "body": [
            "Netzwerkautomatisierung hilft aus meiner Sicht besonders dann, wenn sie nicht versucht, alles auf einmal zu lösen. Gute Abläufe machen wiederkehrende Aufgaben reproduzierbar und geben dem Betrieb mehr Sicherheit.",
            "Der Unterschied zur Serverautomatisierung liegt weniger im Werkzeug als im Risiko: Eine Änderung kann viele abhängige Systeme treffen. Deshalb waren Guardrails, transparente Ausführung und prüfbare Eingaben meine zentralen Designkriterien."
          ]
        },
        "en": {
          "title": "Network Automation with Ansible",
          "category": "Automation",
          "status": "Case Study",
          "technologies": [
            "Ansible",
            "REST",
            "YAML",
            "Git",
            "Aruba",
            "HPE/H3C"
          ],
          "lessons": [
            "Network automation needs validation at the input layer and at the expected state layer, not just an executable playbook.",
            "Vendor-specific behavior belongs early in the design so it does not grow into hard-to-maintain edge cases.",
            "Small, clearly named playbooks are often more valuable in operations than a single large all-rounder."
          ],
          "description": "Repeatable network changes and queries with Ansible, REST interfaces and structured inventory data.",
          "problem": "Manual network changes and recurring queries are error-prone, difficult to compare and often only partly traceable. At the same time, network devices behave differently from servers and require more cautious guardrails.",
          "context": "I worked inside day-to-day network operations: recurring tasks needed to become more reproducible without hiding risk or accelerating production changes blindly. What mattered most to me was the connection between inventory data, tooling, vendor specifics and realistic change workflows.",
          "role": "I structured the automation logic: I broke tasks into small, verifiable steps, made inventory data usable as input, kept REST and Ansible flows readable, defined guardrails and documented outcomes so they remain understandable in operations.",
          "constraints": [
            "Production network changes require cautious execution, clear inputs and a traceable separation between querying, validation and change.",
            "I had to reflect vendor and platform differences in the design without making the workflows unnecessarily complex.",
            "Inventory data needed to be plausible before use; incorrect inputs should never silently become production changes.",
            "The automation should grow incrementally and not force a big-bang replacement of established operational routines."
          ],
          "approach": [
            "I sorted recurring tasks by risk and repeatability so the right workflows could be automated first.",
            "I intentionally kept playbooks and interface calls small so inputs, expected states and outcomes stayed verifiable.",
            "I treated validation and readability as part of implementation, not as after-the-fact documentation.",
            "I checked the automation against operational reality: what can be standardized safely and what still needs deliberate review?"
          ],
          "solution": "I built the automation flows with Ansible, REST interfaces and validated inventory data. My focus: small steps, readability, pre-checks, traceable changes and clear boundaries between information gathering and change execution.",
          "result": "The workflows are more standardized and manual repetition is reduced. At the same time, there is now a stronger foundation for documented, verifiable network changes, without exposing production details or concrete configurations.",
          "impact": "I moved recurring network queries and changes into smaller, verifiable automation steps.",
          "confidentialNote": "I abstracted specific device details, non-public workflows and production change contents.",
          "body": [
            "In my view, network automation is most useful when it does not try to solve everything at once. Strong workflows make recurring tasks reproducible and give operations more confidence.",
            "The difference from server automation is less about the tool and more about the risk: one change can affect many dependent systems. That is why guardrails, transparent execution and verifiable inputs were my core design criteria."
          ]
        }
      },
      {
        "key": "virtual-network-lab",
        "slug": "virtual-network-lab",
        "de": {
          "title": "Virtuelles Netzwerk-Lab",
          "category": "Infrastructure Lab",
          "status": "Case Study",
          "technologies": [
            "EVE-NG",
            "GNS3",
            "Virtualisierung",
            "Ansible",
            "Netzwerkdesign",
            "Dokumentation"
          ],
          "lessons": [
            "Ein Lab muss die richtigen Betriebs- und Designfragen beantworten, nicht jede physische Komponente perfekt kopieren.",
            "Dokumentation wird stärker, wenn sie mit testbaren Annahmen und reproduzierbaren Schritten verbunden ist.",
            "Virtuelle Szenarien helfen, implizites Betriebswissen sichtbar und diskutierbar zu machen."
          ],
          "description": "Virtuelle Netzwerkumgebung zur Abbildung relevanter Szenarien, Tests und reproduzierbarer Automatisierungsabläufe.",
          "problem": "Viele Netzwerkentscheidungen lassen sich schwer risikobewusst vorbereiten, wenn Verhalten, Abhängigkeiten und Automatisierungsannahmen erst in produktionsnahen Umgebungen sichtbar werden.",
          "context": "Mit dem Lab schließe ich die Lücke zwischen Dokumentation, Betriebserfahrung und Automatisierung. Es gibt mir einen kontrollierten Raum, um technische Annahmen zu prüfen, Abläufe zu erklären und Änderungen vorzubereiten, ohne produktive Umgebungen oder vertrauliche Details offenzulegen.",
          "role": "Ich habe das Lab aufgebaut und fachlich eingeordnet: geeignete Szenarien ausgewählt, virtuelle Komponenten strukturiert, Dokumentation mit Tests verbunden, Automatisierungsabläufe vorbereitet und die Grenze zwischen realer Umgebung und abstrahierter Lern- oder Testumgebung klar gehalten.",
          "constraints": [
            "Das Lab durfte keine nicht öffentlichen Netzpläne, Gerätenamen, produktiven Gerätezustände oder vertraulichen Betriebsdetails enthalten.",
            "Virtuelle Szenarien mussten relevante Fragen beantworten, ohne eine produktive Umgebung vollständig nachzubauen.",
            "Testbarkeit und Dokumentierbarkeit waren mir wichtiger als maximale technische Komplexität.",
            "Die Umgebung sollte für wiederholbare Experimente nutzbar bleiben und nicht von implizitem Einzelwissen abhängen."
          ],
          "approach": [
            "Ich habe Szenarien nach ihrem fachlichen Nutzen ausgewählt: Welche Betriebsfrage, Designannahme oder Automatisierungsidee soll damit überprüfbar werden?",
            "Virtuelle Netzwerkbausteine habe ich so kombiniert, dass Verhalten und Abhängigkeiten nachvollziehbar bleiben.",
            "Dokumentation, Testschritte und Automatisierungsideen habe ich gemeinsam betrachtet, damit das Lab nicht nur als technische Spielwiese funktioniert.",
            "Produktionsnähe habe ich bewusst abstrahiert: genug Realismus für brauchbare Erkenntnisse, aber keine Offenlegung sensibler Details."
          ],
          "solution": "Mit EVE-NG und GNS3 habe ich ein virtuelles Lab aufgebaut, das relevante Szenarien abstrahiert nachbildet und Experimente mit Design, Dokumentation, Konfiguration und Automatisierung ermöglicht.",
          "result": "Änderungen, Dokumentationsannahmen und Automatisierungsideen konnte ich besser vorbereiten. Das Lab machte technische Diskussionen konkreter, Annahmen testbarer und Betriebswissen expliziter, ohne produktive Details öffentlich zu machen.",
          "impact": "Technische Annahmen konnte ich kontrollierter testen und dokumentierte Abläufe besser vorbereiten.",
          "confidentialNote": "Ich beschreibe das Lab ohne nicht öffentliche Netzpläne, Gerätenamen oder produktive Gerätezustände.",
          "body": [
            "Das Lab ist mein Ort für kontrollierte Experimente: Was passiert, wenn ein Ablauf geändert wird? Wie lässt sich eine Netzstruktur verständlich dokumentieren? Welche Annahmen stimmen erst, wenn man sie testet?",
            "Der Nutzen liegt für mich vor allem in der Wiederholbarkeit. Ein gutes Lab macht technische Diskussionen konkreter und senkt die Schwelle, neue Abläufe zu prüfen."
          ]
        },
        "en": {
          "title": "Virtual Network Lab",
          "category": "Infrastructure Lab",
          "status": "Case Study",
          "technologies": [
            "EVE-NG",
            "GNS3",
            "Virtualization",
            "Ansible",
            "Network Design",
            "Documentation"
          ],
          "lessons": [
            "A lab needs to answer the right operational and design questions, not perfectly replicate every physical component.",
            "Documentation becomes stronger when it is tied to testable assumptions and reproducible steps.",
            "Virtual scenarios help turn implicit operational knowledge into something visible and discussable."
          ],
          "description": "Virtual network environment for relevant scenarios, tests and reproducible automation workflows.",
          "problem": "Many network decisions are difficult to prepare in a risk-aware way when behavior, dependencies and automation assumptions only become visible in production-like environments.",
          "context": "With the lab I close the gap between documentation, operational experience and automation. It gives me a controlled environment to test assumptions, explain workflows and prepare changes without exposing production environments or confidential details.",
          "role": "I built the lab and framed it conceptually: I selected the right scenarios, structured virtual components, connected documentation with tests, prepared automation workflows and kept the boundary clear between real environments and abstracted learning or test environments.",
          "constraints": [
            "The lab could not contain non-public network diagrams, device names, production device states or confidential operational details.",
            "Virtual scenarios had to answer relevant questions without recreating a production environment in full.",
            "Testability and documentability mattered more to me than maximum technical complexity.",
            "The environment should remain usable for repeatable experiments and not depend on implicit individual knowledge."
          ],
          "approach": [
            "I selected scenarios by practical value: which operational question, design assumption or automation idea should become testable?",
            "I combined virtual network building blocks so behavior and dependencies remain understandable.",
            "I considered documentation, test steps and automation ideas together so the lab would become more than a technical playground.",
            "I intentionally kept production likeness abstracted: enough realism for useful insight, but no disclosure of sensitive details."
          ],
          "solution": "I built a virtual lab based on EVE-NG and GNS3 that models relevant scenarios in abstract form and enables experiments with design, documentation, configuration and automation.",
          "result": "I could prepare changes, documentation assumptions and automation ideas much better. The lab made technical discussions more concrete, assumptions more testable and operational knowledge more explicit, without exposing production details publicly.",
          "impact": "I could test technical assumptions in a more controlled way and prepare documented workflows more effectively.",
          "confidentialNote": "I describe the lab without non-public network diagrams, device names or production device states.",
          "body": [
            "The lab is my place for controlled experiments: what happens when a workflow changes, how can a network structure be documented clearly, and which assumptions only hold once you test them?",
            "For me its main value is repeatability. A strong lab makes technical discussions more concrete and lowers the threshold for validating new workflows."
          ]
        }
      }
    ],
    "experience": [
      {
        "key": "eos-devops",
        "startDate": "2022-09",
        "endDate": null,
        "current": true,
        "logo": {
          "src": "eos-technology-solutions.svg",
          "alt": "EOS Logo",
          "plate": "light",
          "w": 120,
          "h": 48
        },
        "en": {
          "role": "DevOps Engineer",
          "company": "EOS Technology Solutions GmbH",
          "location": "Hamburg",
          "summary": "In my current role I automate network operations, maintain source-of-truth data and work on Linux automation and operational engineering.",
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
          "summary": "In meiner aktuellen Rolle automatisiere ich Netzwerkbetrieb, pflege Source-of-Truth-Daten und arbeite an Linux-Automation und technischem Betrieb.",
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
        "logo": {
          "src": "wunschgutschein.png",
          "alt": "Wunschgutschein Logo",
          "plate": "light",
          "w": 48,
          "h": 48
        },
        "en": {
          "role": "IT Systems Administrator",
          "company": "Wunschgutschein GmbH",
          "location": "Brilon",
          "summary": "A broad infrastructure role in a growing environment: I modernized systems and moved ITSM, monitoring and automation forward.",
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
          "summary": "Eine breite Infrastrukturrolle in einem wachsenden Umfeld: Ich habe Systeme modernisiert und ITSM, Monitoring und Automatisierung vorangebracht.",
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
        "logo": {
          "src": "hammelsprung.png",
          "alt": "HAMMELSPRUNG Logo",
          "plate": "dark",
          "w": 120,
          "h": 12
        },
        "en": {
          "role": "Head of Online Marketing",
          "company": "HAMMELSPRUNG GmbH",
          "location": "Brilon",
          "summary": "I combined campaign automation with web projects and was responsible for on-premise and cloud infrastructure.",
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
          "summary": "Ich habe Kampagnenautomation mit Webprojekten verbunden und war für On-Premise- und Cloud-Infrastruktur verantwortlich.",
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
        "logo": {
          "src": "maxconvert.svg",
          "alt": "maxconvert Logo",
          "plate": "light",
          "w": 132,
          "h": 40
        },
        "en": {
          "role": "Founder and Software Developer",
          "company": "maxconvert UG (haftungsbeschränkt)",
          "location": "Brilon",
          "summary": "As founder I worked independently on web projects, Linux systems and automated development and operations environments.",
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
          "summary": "Als Gründer habe ich selbstständig an Webprojekten, Linux-Systemen und automatisierten Entwicklungs- und Betriebsumgebungen gearbeitet.",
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
        "logo": {
          "src": "myboom.png",
          "alt": "MYBOOM Logo",
          "plate": "light",
          "w": 120,
          "h": 20
        },
        "en": {
          "role": "Software Developer",
          "company": "MyBOOM Internet GmbH",
          "location": "Bottrop",
          "summary": "As an employed developer in e-commerce I built web applications, shop extensions and integrations.",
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
          "summary": "Als angestellter Entwickler habe ich im E-Commerce-Umfeld Webanwendungen, Shop-Erweiterungen und Integrationen entwickelt.",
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
      "impressum": {
        "de": {
          "eyebrow": "Legal",
          "title": "Impressum",
          "description": "Angaben gemäß § 5 DDG und Kontaktinformationen.",
          "blocks": [
            {
              "t": "h2",
              "html": "Angaben gemäß § 5 DDG"
            },
            {
              "t": "p",
              "html": "Tedd Schreiner<br>Nordring 56<br>59929 Brilon<br>Deutschland"
            },
            {
              "t": "h2",
              "html": "Kontakt"
            },
            {
              "t": "p",
              "html": "E-Mail: <a href=\"mailto:info@teddschreiner.de\">info@teddschreiner.de</a>"
            },
            {
              "t": "h2",
              "html": "Verantwortlich für den Inhalt"
            },
            {
              "t": "p",
              "html": "Verantwortlich für journalistisch-redaktionelle Inhalte im Sinne von § 18 Abs. 2 MStV:"
            },
            {
              "t": "p",
              "html": "Tedd Schreiner<br>Nordring 56<br>59929 Brilon"
            },
            {
              "t": "h2",
              "html": "Verbraucherstreitbeilegung"
            },
            {
              "t": "p",
              "html": "Ich bin nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen."
            },
            {
              "t": "h2",
              "html": "Haftung für Inhalte"
            },
            {
              "t": "p",
              "html": "Die Inhalte dieser Website wurden mit Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte kann ich jedoch keine Gewähr übernehmen. Gesetzliche Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen bleiben unberührt."
            },
            {
              "t": "h2",
              "html": "Haftung für Links"
            },
            {
              "t": "p",
              "html": "Diese Website enthält Links zu externen Websites Dritter, auf deren Inhalte ich keinen Einfluss habe. Für diese fremden Inhalte ist stets der jeweilige Anbieter oder Betreiber der verlinkten Seiten verantwortlich. Bei Bekanntwerden von Rechtsverletzungen entferne ich entsprechende Links."
            },
            {
              "t": "h2",
              "html": "Urheberrecht"
            },
            {
              "t": "p",
              "html": "Die auf dieser Website erstellten Inhalte und Werke unterliegen dem deutschen Urheberrecht. Beiträge Dritter werden als solche gekennzeichnet. Jede Verwertung außerhalb der Grenzen des Urheberrechts bedarf der vorherigen Zustimmung des jeweiligen Rechteinhabers."
            }
          ]
        },
        "en": {
          "eyebrow": "Legal",
          "title": "Legal Notice",
          "description": "Provider information and contact details.",
          "blocks": [
            {
              "t": "h2",
              "html": "Provider Information"
            },
            {
              "t": "p",
              "html": "Tedd Schreiner<br>Nordring 56<br>59929 Brilon<br>Deutschland"
            },
            {
              "t": "h2",
              "html": "Contact"
            },
            {
              "t": "p",
              "html": "Email: <a href=\"mailto:info@teddschreiner.de\">info@teddschreiner.de</a>"
            },
            {
              "t": "h2",
              "html": "Responsible for Content"
            },
            {
              "t": "p",
              "html": "Tedd Schreiner"
            },
            {
              "t": "h2",
              "html": "Dispute Resolution"
            },
            {
              "t": "p",
              "html": "I am neither obliged nor willing to participate in dispute resolution proceedings before a consumer arbitration board."
            },
            {
              "t": "h2",
              "html": "Liability for Content"
            },
            {
              "t": "p",
              "html": "The contents of this website have been created with care. However, I cannot guarantee the accuracy, completeness or timeliness of the content."
            },
            {
              "t": "h2",
              "html": "Liability for Links"
            },
            {
              "t": "p",
              "html": "This website contains links to external third-party websites over whose contents I have no control. The respective provider or operator is always responsible for the content of the linked pages."
            },
            {
              "t": "h2",
              "html": "Copyright"
            },
            {
              "t": "p",
              "html": "The content and works created on this website are subject to German copyright law. Contributions by third parties are marked as such where applicable."
            }
          ]
        }
      },
      "datenschutz": {
        "de": {
          "eyebrow": "Legal",
          "title": "Datenschutzerklärung",
          "description": "Hinweise zur Verarbeitung personenbezogener Daten auf dieser statischen Website.",
          "blocks": [
            {
              "t": "p",
              "html": "In dieser Datenschutzerklärung informiere ich darüber, welche personenbezogenen Daten beim Besuch dieser Website und bei einer Kontaktaufnahme verarbeitet werden."
            },
            {
              "t": "h2",
              "html": "Verantwortlicher"
            },
            {
              "t": "p",
              "html": "Tedd Schreiner<br>Nordring 56<br>59929 Brilon<br>Deutschland<br>E-Mail: <a href=\"mailto:info@teddschreiner.de\">info@teddschreiner.de</a>"
            },
            {
              "t": "h2",
              "html": "Grundsätze"
            },
            {
              "t": "p",
              "html": "Diese Website ist eine statische Astro-Seite. Ich binde keine externen Webfonts und keine eingebetteten Inhalte von Drittplattformen ein. Google Analytics wird nur geladen, wenn Sie zuvor über den Cookie-Hinweis in die Statistik-Verarbeitung eingewilligt haben."
            },
            {
              "t": "h2",
              "html": "Hosting und Serverlogs"
            },
            {
              "t": "p",
              "html": "Beim Aufruf der Website werden technisch notwendige Daten verarbeitet, damit die Seite an Ihr Endgerät ausgeliefert werden kann. Dazu können insbesondere IP-Adresse, Datum und Uhrzeit des Abrufs, aufgerufene Datei, übertragene Datenmenge, Referrer-URL, Browser- und Betriebssysteminformationen sowie der anfragende Provider gehören."
            },
            {
              "t": "p",
              "html": "Die Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Mein berechtigtes Interesse liegt im sicheren, stabilen und effizienten Betrieb der Website. Soweit Hosting-Dienstleister oder Content-Delivery-Netzwerke eingesetzt werden, verarbeiten diese Daten im Rahmen der technischen Bereitstellung der Website."
            },
            {
              "t": "h2",
              "html": "Kontaktaufnahme"
            },
            {
              "t": "p",
              "html": "Wenn Sie mich per E-Mail kontaktieren, verarbeite ich die von Ihnen übermittelten Daten, insbesondere Ihre E-Mail-Adresse, den Inhalt der Nachricht und gegebenenfalls weitere von Ihnen angegebene Kontaktdaten. Die Verarbeitung erfolgt zur Bearbeitung der Anfrage auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Wenn die Anfrage auf den Abschluss oder die Durchführung eines Vertrags gerichtet ist, erfolgt die Verarbeitung zusätzlich auf Grundlage von Art. 6 Abs. 1 lit. b DSGVO."
            },
            {
              "t": "p",
              "html": "Wenn Sie das Kontaktformular nutzen, werden Name, E-Mail-Adresse, Organisation, Betreff, Nachricht, optional angehängte Dateien und technische Versanddaten verarbeitet, um die Anfrage an meine Kontaktadresse zu übermitteln. Für den technischen E-Mail-Versand wird Resend genutzt. Hochgeladene Dateien werden nicht dauerhaft auf dem Server gespeichert, sondern nur zur Weiterleitung der Anfrage verarbeitet. Bitte senden Sie keine sensiblen oder unnötigen Daten mit. Die Daten werden nicht für Newsletter, Tracking oder Werbung verwendet."
            },
            {
              "t": "h2",
              "html": "Cookies und lokale Speicherung"
            },
            {
              "t": "p",
              "html": "Diese Website speichert technisch notwendige lokale Einstellungen, insbesondere Ihre Cookie-Auswahl. Wenn Sie Statistik-Cookies ablehnen, wird Google Analytics nicht geladen und es werden keine Analytics-Cookies gesetzt. Wenn Sie Statistik-Cookies akzeptieren, kann Google Analytics Cookies wie <code>_ga</code> setzen, um wiederkehrende Besuche und Interaktionen statistisch auszuwerten."
            },
            {
              "t": "h2",
              "html": "Google Analytics"
            },
            {
              "t": "p",
              "html": "Diese Website nutzt nach Ihrer Einwilligung Google Analytics 4, einen Webanalysedienst von Google. Anbieter ist Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland. Die Mess-ID lautet <code>G-W6T1TJ8W7N</code>."
            },
            {
              "t": "p",
              "html": "Google Analytics wird mit Consent Mode eingesetzt. Vor Ihrer Einwilligung ist die Analytics-Speicherung deaktiviert, das Google-Analytics-Skript wird nicht geladen und es werden keine Analytics-Events gesendet. Nach Ihrer Einwilligung werden insbesondere Seitenaufrufe und ausgewählte Interaktionen erfasst, zum Beispiel Klicks auf Projekt-, Blog-, Kontakt-, Social- und E-Mail-Links sowie erfolgreiche Kontaktformular-Anfragen."
            },
            {
              "t": "p",
              "html": "Die Verarbeitung erfolgt auf Grundlage Ihrer Einwilligung nach Art. 6 Abs. 1 lit. a DSGVO. Sie können Ihre Auswahl jederzeit über die Schaltfläche „Cookie-Einstellungen“ am unteren linken Seitenrand ändern oder widerrufen. Beim Widerruf werden lokal erreichbare Google-Analytics-Cookies gelöscht und keine weiteren Analytics-Events gesendet."
            },
            {
              "t": "h2",
              "html": "Empfänger personenbezogener Daten"
            },
            {
              "t": "p",
              "html": "Personenbezogene Daten werden nicht an Dritte verkauft oder zu Werbezwecken weitergegeben. Eine Weitergabe kann erfolgen, wenn sie zur technischen Bereitstellung der Website, zur Bearbeitung einer Anfrage, zur Erfüllung gesetzlicher Pflichten oder zur Wahrung berechtigter Interessen erforderlich ist."
            },
            {
              "t": "h2",
              "html": "Speicherdauer"
            },
            {
              "t": "p",
              "html": "Personenbezogene Daten werden nur so lange gespeichert, wie es für die jeweiligen Zwecke erforderlich ist oder gesetzliche Aufbewahrungspflichten bestehen. E-Mail-Anfragen lösche ich, wenn die Anfrage abschließend bearbeitet ist und keine gesetzlichen oder berechtigten Gründe für eine weitere Speicherung bestehen."
            },
            {
              "t": "h2",
              "html": "Ihre Rechte"
            },
            {
              "t": "p",
              "html": "Sie haben im Rahmen der gesetzlichen Voraussetzungen das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit sowie Widerspruch gegen bestimmte Verarbeitungen. Soweit eine Verarbeitung auf Einwilligung beruht, können Sie diese Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen."
            },
            {
              "t": "p",
              "html": "Sie haben außerdem das Recht, sich bei einer Datenschutzaufsichtsbehörde zu beschweren, wenn Sie der Ansicht sind, dass die Verarbeitung Ihrer personenbezogenen Daten gegen Datenschutzrecht verstößt."
            },
            {
              "t": "h2",
              "html": "Änderungen dieser Datenschutzerklärung"
            },
            {
              "t": "p",
              "html": "Ich passe diese Datenschutzerklärung an, wenn sich die Website, die eingesetzten Dienste oder die rechtlichen Anforderungen ändern."
            },
            {
              "t": "h2",
              "html": "Stand"
            },
            {
              "t": "p",
              "html": "Juli 2026"
            },
            {
              "t": "h2",
              "html": "Hinweis"
            },
            {
              "t": "p",
              "html": "Diese Datenschutzerklärung ist auf die derzeitige Website mit zustimmungsbasiertem Google Analytics, ohne externe Einbettungen und ohne Marketing-Tracking zugeschnitten. Wenn später weitere Dienste wie Terminbuchung, Newsletter, Captcha, Karten, Videos oder Zahlungsfunktionen eingebunden werden, muss diese Erklärung entsprechend ergänzt werden."
            }
          ]
        },
        "en": {
          "eyebrow": "Legal",
          "title": "Privacy Policy",
          "description": "Information about the processing of personal data on this static website.",
          "blocks": [
            {
              "t": "p",
              "html": "This privacy policy explains which personal data is processed when you visit this website or get in touch with me."
            },
            {
              "t": "h2",
              "html": "Controller"
            },
            {
              "t": "p",
              "html": "Tedd Schreiner<br>Nordring 56<br>59929 Brilon<br>Deutschland<br>Email: <a href=\"mailto:info@teddschreiner.de\">info@teddschreiner.de</a>"
            },
            {
              "t": "h2",
              "html": "General Principles"
            },
            {
              "t": "p",
              "html": "This website is a static Astro site. It does not load external webfonts or embedded third-party content. Google Analytics is only loaded if you explicitly consent to analytics via the cookie prompt."
            },
            {
              "t": "h2",
              "html": "Hosting and Server Logs"
            },
            {
              "t": "p",
              "html": "When you access the website, technically necessary data may be processed so that the site can be delivered to your device. This may include IP address, date and time of access, requested file, amount of data transferred, referrer URL, browser and operating system information, and the requesting provider."
            },
            {
              "t": "h2",
              "html": "Contact Requests"
            },
            {
              "t": "p",
              "html": "If you contact me by email, I process the data you provide, especially your email address, the content of the message and any additional contact details you include."
            },
            {
              "t": "p",
              "html": "If you use the contact form, name, email address, organization, subject, message and technical sending data are processed to forward the inquiry to my contact address. Resend is used for technical email delivery."
            },
            {
              "t": "h2",
              "html": "Cookies and Local Storage"
            },
            {
              "t": "p",
              "html": "This website stores technically necessary local settings, especially your cookie preference. If you reject analytics cookies, Google Analytics is not loaded and no analytics cookies are set."
            },
            {
              "t": "h2",
              "html": "Google Analytics"
            },
            {
              "t": "p",
              "html": "After your consent, this website uses Google Analytics 4 provided by Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland. The measurement ID is <code>G-W6T1TJ8W7N</code>."
            },
            {
              "t": "p",
              "html": "Google Analytics is configured with Consent Mode. Before consent, analytics storage is disabled, the script is not loaded and no analytics events are sent."
            },
            {
              "t": "h2",
              "html": "Recipients of Personal Data"
            },
            {
              "t": "p",
              "html": "Personal data is not sold or shared for advertising purposes. Disclosure may take place where required for the technical provision of the website, handling an inquiry, fulfilling legal obligations or protecting legitimate interests."
            },
            {
              "t": "h2",
              "html": "Retention Period"
            },
            {
              "t": "p",
              "html": "Personal data is stored only for as long as necessary for the respective purpose or as required by law."
            },
            {
              "t": "h2",
              "html": "Your Rights"
            },
            {
              "t": "p",
              "html": "Subject to the applicable legal requirements, you have the right to access, rectification, erasure, restriction of processing, data portability and objection to certain processing activities."
            },
            {
              "t": "h2",
              "html": "Changes to This Privacy Policy"
            },
            {
              "t": "p",
              "html": "This privacy policy will be updated when the website, the services used or the legal requirements change."
            },
            {
              "t": "h2",
              "html": "Status"
            },
            {
              "t": "p",
              "html": "July 2026"
            }
          ]
        }
      }
    }
  };
})();
