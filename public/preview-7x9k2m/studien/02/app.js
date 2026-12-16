/* ==========================================================================
   teddschreiner.de — Standalone Interactive Prototype Script
   Classic JS (file:// & HTTP compatible), zero external dependencies,
   no tracking, no server submission. Storage keys scoped to neon-extra.
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_KEYS = {
    theme: 'ts_neon_extra_theme',
    lang: 'ts_neon_extra_lang',
    consent: 'ts_neon_extra_consent',
  };

  var SITE_EMAIL = 'info@teddschreiner.de';

  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {
      // Ignore storage quota or file:// restrictions gracefully
    }
  }

  /* ------------------------------------------------------------------------
     Verified Bilingual Content Dictionary (DE / EN)
     Strictly derived from repo sources (src/lib/site.ts, src/content/*, src/pages/*)
     ------------------------------------------------------------------------ */
  var COPY = {
    de: {
      page_title_home: 'Tedd Schreiner | DevOps Engineer für AWS Cloud, Automation & AI-assisted Software Engineering',
      page_title_detail: 'Profil & Lebenslauf | Tedd Schreiner — DevOps Engineer',

      skip_content: 'Zum Hauptinhalt springen',
      brand_sub: 'DevOps · AWS Cloud · Automation',
      nav_label: 'Hauptnavigation',
      nav_home: 'Startseite',
      nav_cases: 'Case Studies',
      nav_skills: 'Kompetenzen',
      nav_cv: 'Profil & CV',
      nav_career: 'Werdegang',
      nav_contact: 'Kontakt',
      menu_open: 'Menü öffnen',
      menu_close: 'Menü schließen',
      menu_label: 'Menü',
      lang_group_label: 'Sprache wählen',
      theme_to_dark: 'Dunkel',
      theme_to_light: 'Hell',
      theme_aria_to_dark: 'Auf dunkles Farbschema umschalten',
      theme_aria_to_light: 'Auf helles Farbschema umschalten',

      /* Homepage Hero */
      hero_spec_left: 'DEVOPS ENGINEER · AWS CLOUD · CI/CD · KUBERNETES · NSOT · ITSM · AI ENGINEERING',
      hero_spec_right: 'KARRIERE & BERATUNG · DE / EN',
      hero_eyebrow: 'Tedd Schreiner — Technisches Profil',
      hero_title: 'DevOps Engineer für AWS Cloud, Automatisierung und AI-assisted Software Engineering.',
      hero_lead: 'Ich entwickle und betreibe Cloud-Infrastruktur, CI/CD-Workflows und Automatisierungen, die Software-Deployments, ITSM-Prozesse und Netzwerkbetrieb verlässlicher machen.',
      hero_sub: 'Erfahrung mit AWS, GitHub/GitLab Workflows, Kubernetes, Linux, Netzwerkautomatisierung (NSoT, Ansible, i-doit/NetBox) und AI-gestützten Engineering-Prozessen — für Festanstellungen ebenso wie für fokussierte Projekt- und Beratungsmandate.',
      hero_cta_cv: 'Profil & CV ansehen',
      hero_cta_contact: 'Rolle oder Projekt anfragen',
      hero_cta_cases: 'Case Studies',
      hero_spec_1_k: 'Aktuelle Rolle',
      hero_spec_1_v: 'DevOps Engineer · EOS Technology Solutions GmbH (seit 09/2022)',
      hero_spec_2_k: 'Kernstack',
      hero_spec_2_v: 'AWS · CI/CD · Kubernetes · Ansible · NSoT (i-doit / NetBox) · ITSM',
      hero_spec_3_k: 'Einsatzkontext',
      hero_spec_3_v: 'Festanstellung (DevOps / Cloud / Platform) & Freelance / Beratung',
      hero_img_alt: 'Portrait von Tedd Schreiner auf einer Treppe',
      hero_cap_role: 'DevOps · Cloud · Automation',
      hero_cap_loc: 'Brilon / Hamburg',

      /* Section 01: Dual Entry Paths */
      s1_idx: '01 / Einstiegspfade',
      s1_title: 'Zwei Wege der Zusammenarbeit — ein klares technisches Profil.',
      s1_lead: 'Ob dauerhafte Verstärkung im Engineering-Team oder gezielte Unterstützung bei Infrastruktur, Automatisierung und Betrieb: Beide Einstiege setzen auf sachliche Einordnung, transparente Rahmenbedingungen und wartbare Ergebnisse.',

      career_kicker: 'Pfad A · Karriere & Festanstellung',
      career_audience: 'Für Recruiter, Hiring Manager & Engineering Leads',
      career_title: 'Rollen an der Schnittstelle von Cloud, Automation und Betrieb.',
      career_copy: 'Passend für Positionen, in denen Infrastruktur, Deployments und technische Prozesse zuverlässiger, nachvollziehbarer und stärker automatisiert werden sollen.',
      career_b1: 'Passende Rollen: DevOps Engineer, AWS Cloud Engineer, Platform Engineer, Infrastructure oder Network Automation Engineer, CI/CD Engineer, AI Software Engineer mit Automatisierungsfokus.',
      career_b2: 'Kombination aus Softwareentwicklung, Systemadministration, Cloud-/Linux-Betrieb, NSoT-Datenmodellierung und AI-gestützten Engineering-Workflows.',
      career_b3: 'Dokumentierte Erfahrung mit Produktivbetrieb, ITSM-Automatisierung (Jira Service Management, PowerShell) und IHK-Ausbildereignung (2022).',
      career_meta_label: 'Hilfreich für eine schnelle Einschätzung:',
      career_meta_text: 'Rollenprofil, Tech Stack, Remote-/Hybrid-Regelung, Standort, Startzeitpunkt und Gehaltsrahmen.',
      career_cta_cv: 'Vollständigen CV öffnen',
      career_cta_inquire: 'Rolle anfragen',

      freelance_kicker: 'Pfad B · Freelance & Beratung',
      freelance_audience: 'Für Entscheider & Teams mit konkretem Bedarf',
      freelance_title: 'Pragmatische Automatisierung und robuste Abläufe im Betrieb.',
      freelance_copy: 'Gezielte technische Mitarbeit und Beratung dort, wo gewachsene Abläufe, unklare Inventardaten oder manuelle Deployments den Betrieb ausbremsen.',
      freelance_b1: 'AWS Cloud & Platform Engineering: Linux, Container (Docker, Kubernetes), Betriebsfähigkeit und wiederholbare Plattformgrundlagen.',
      freelance_b2: 'CI/CD & ITSM-Automation: GitHub Actions, GitLab CI, Jenkins, Python, PowerShell, Jira Service Management und REST-APIs.',
      freelance_b3: 'Network Automation & NSoT: Strukturierte Netzwerkdaten mit i-doit oder NetBox, vorsichtige Ansible-Workflows mit Guardrails sowie testbare EVE-NG/GNS3-Labs.',
      freelance_meta_label: 'Hilfreich für die Projekteinordnung:',
      freelance_meta_text: 'Aufgabenstellung, Tech Stack, Vertragsart, Remote-/Hybrid-Anteil, Standort, Startzeitpunkt und Budgetrahmen.',
      freelance_cta_cases: 'Case Studies prüfen',
      freelance_cta_inquire: 'Projekt anfragen',

      /* Section 02: Competencies */
      s2_idx: '02 / Technische Schwerpunkte',
      s2_title: 'Cloud-Infrastruktur, Deployment-Automation und Betrieb zusammen gedacht.',
      s2_lead: 'Der gemeinsame Nenner aller Schwerpunkte: Systeme sollen verständlicher, zuverlässiger und besser automatisierbar werden — ohne unnötige Komplexität.',
      filter_all: 'Alle Bereiche (5)',
      filter_cloud: 'Cloud & CI/CD',
      filter_automation: 'Automation & ITSM',
      filter_network: 'Netzwerk & NSoT',
      filter_ai: 'AI Engineering',

      sk1_code: '02.1 · CLOUD & INFRASTRUKTUR',
      sk1_title: 'AWS Cloud & Infrastructure',
      sk1_desc: 'AWS-nahe Infrastruktur, Linux, Container, Betriebsfähigkeit und technische Plattformgrundlagen.',
      sk2_code: '02.2 · DELIVERY',
      sk2_title: 'CI/CD & Deployment Automation',
      sk2_desc: 'Build-, Test- und Deployment-Abläufe mit nachvollziehbaren Workflows und klaren Übergängen in den Betrieb.',
      sk3_code: '02.3 · BETRIEB & PROZESSE',
      sk3_title: 'Automation & ITSM Workflows',
      sk3_desc: 'Automatisierung technischer Prozesse an der Schnittstelle von Betrieb, Service Management und Engineering.',
      sk4_code: '02.4 · NETZWERKDATEN',
      sk4_title: 'Network Automation & Source of Truth',
      sk4_desc: 'Strukturierte Netzwerkdaten, Schnittstellen und Automatisierung für nachvollziehbare Netzwerkbetriebsabläufe.',
      sk5_code: '02.5 · ENGINEERING WORKFLOWS',
      sk5_title: 'AI-assisted Software Engineering',
      sk5_desc: 'AI-unterstützte Entwicklung, technische Analyse und Automatisierung von Engineering-Prozessen.',
      sk6_code: '02.6 · ARBEITSWEISE',
      sk6_detail_code: '02.6 · PRAXISBEISPIELE',
      sk6_detail_title: 'Ausgewählte Case Studies',
      tag_net_design: 'Netzwerkdesign',

      pr1_title: 'Datenmodell vor Tooling',
      pr1_text: 'Eine Source of Truth entsteht zuerst durch klare Objekte, Beziehungen und Pflegeverantwortung — Automatisierung setzt darauf auf.',
      pr2_title: 'Kleine Schritte mit Guardrails',
      pr2_text: 'Vorabprüfung, lesbare Playbooks und klare Grenzen zwischen Abfrage und Änderung reduzieren Risiko im operativen Betrieb.',
      pr3_title: 'Verständlicher, wartbarer Betrieb',
      pr3_text: 'Entscheidend ist nicht das einzelne Tool, sondern ob daraus robuste, erklärbare und praktikable Lösungen entstehen.',

      /* Section 03: Case Studies */
      s3_idx: '03 / Ausgewählte Case Studies',
      s3_title: 'Projektbeispiele aus Infrastruktur, Automatisierung und Netzwerkbetrieb.',
      s3_lead: 'Die Projektbeispiele sind bewusst anonymisiert. Sie zeigen Problem, Kontext, Rolle, Vorgehen, Lösung, Ergebnis und Lessons Learned, ohne vertrauliche Betriebsdetails offenzulegen.',
      cs_read_btn: 'Dossier vollständig lesen',
      cs_impact_label: 'Wirkung',
      cs_note: 'Hinweis: Konkrete Gerätedetails, nicht öffentliche Namen, produktive Netzstrukturen und geschützte Betriebsinformationen sind bewusst abstrahiert.',

      cs1_cat: 'Network Automation',
      cs1_title: 'Network Source of Truth mit i-doit',
      cs1_desc: 'Strukturierte Netzwerkdaten als belastbare Grundlage für Inventar, Betrieb, Synchronisation und Automatisierung.',
      cs1_impact: 'Netzwerkdaten wurden klarer modelliert und als belastbarere Grundlage für Betrieb, Dokumentation und Automatisierung nutzbar.',

      cs2_cat: 'Automation',
      cs2_title: 'Netzwerkautomatisierung mit Ansible',
      cs2_desc: 'Wiederholbare Netzwerkänderungen und Abfragen mit Ansible, REST-Schnittstellen und strukturierten Inventardaten.',
      cs2_impact: 'Wiederkehrende Netzwerkabfragen und Änderungen wurden in kleinere, prüfbare Automatisierungsschritte überführt.',

      cs3_cat: 'Infrastructure Lab',
      cs3_title: 'Virtuelles Netzwerk-Lab',
      cs3_desc: 'Virtuelle Netzwerkumgebung zur Abbildung relevanter Szenarien, Tests und reproduzierbarer Automatisierungsabläufe.',
      cs3_impact: 'Technische Annahmen konnten kontrollierter getestet und dokumentierte Abläufe besser vorbereitet werden.',

      /* Section 04: Career Snapshot */
      s4_idx: '04 / Werdegang-Auszug',
      s4_title: 'Der rote Faden: Systeme verstehen, ordnen und automatisieren.',
      s4_lead: 'Entwicklung, Infrastruktur, Automatisierung und Betrieb wachsen über die Stationen zu einem konsistenten technischen Profil zusammen.',
      s4_cta_all: 'Vollständigen CV öffnen',
      badge_current: 'Aktuell',
      exp_eos_period: '09/2022 – heute',
      exp_eos_role: 'DevOps Engineer',
      exp_eos_summary: 'Aktuelle Rolle mit Schwerpunkt auf Netzwerkautomatisierung, Source-of-Truth-Daten, Linux-Automation und technischem Betrieb.',
      exp_eos_h1: 'Netzwerkautomatisierung mit Ansible, REST und herstellerspezifischen Netzwerkplattformen.',
      exp_eos_h2: 'Aufbau und Pflege einer Network Source of Truth mit i-doit als Grundlage für Betrieb, Dokumentation und Automatisierung.',
      exp_eos_h3: 'Linux-Systemadministration und Automatisierung mit AlmaLinux, Foreman und Ansible.',
      exp_eos_h4: 'Virtual Network Lab für Topologieverständnis, Tests und reproduzierbare Szenarien.',

      exp_wg_period: '01/2020 – 08/2022',
      exp_wg_role: 'IT-Systemadministrator',
      exp_wg_summary: 'Breite Infrastrukturrolle in einem wachsenden Umfeld mit Fokus auf Modernisierung, ITSM, Monitoring und Automatisierung.',
      exp_wg_h1: 'Modernisierung von Netzwerk-, Server-, Datenbank- und Monitoring-Systemen.',
      exp_wg_h2: 'Einführung von Microsoft 365 und Endpoint-Management-Prozessen.',
      exp_wg_h3: 'Automatisierung von ITSM-Abläufen mit Jira Service Management, PowerShell und CI-Workflows.',
      exp_wg_h4: 'Aufbau von IPAM- und Automatisierungsgrundlagen mit NetBox, REST, Ansible und NAPALM.',

      career_bridge_text: 'Weitere Stationen (HAMMELSPRUNG GmbH, maxconvert UG, MyBOOM Internet GmbH), IHK-Qualifikationen, Sprachen und DRK-Ehrenamt finden sich im vollständigen Profil.',
      career_bridge_btn: 'Zum vollständigen CV & Profil',

      /* Section 05: Contact */
      s5_idx: '05 / Kontakt & Anfrage',
      s5_title: 'Direkter Austausch zu Rollen, Projekten oder technischer Beratung.',
      s5_lead: 'Relevant sind Anfragen zu AWS Cloud, CI/CD, Kubernetes, Infrastrukturautomatisierung, Software Deployments, ITSM-Prozessen, Netzwerkautomatisierung und AI-gestütztem Software Engineering.',
      contact_context_title: 'Hilfreiche Angaben für eine schnelle Einordnung',
      contact_direct_title: 'Direktkontakt & Profile',
      contact_copy_email: 'E-Mail kopieren',
      contact_copied: 'E-Mail-Adresse kopiert: info@teddschreiner.de',
      contact_proto_note: 'Prototyp-Hinweis: Dieses Formular arbeitet rein lokal im Browser. Es erfolgt kein Server-Versand und kein Tracking. Nach der Prüfung können Sie den strukturierten Entwurf direkt in Ihrem Mail-Programm öffnen oder kopieren.',
      track_btn_career: 'Karriere / Festanstellung',
      track_btn_freelance: 'Freelance / Beratung',
      field_name: 'Name',
      field_email: 'E-Mail',
      field_org: 'Organisation / Unternehmen (optional)',
      field_area: 'Themenschwerpunkt',
      field_subject: 'Betreff',
      field_message: 'Nachricht',
      field_privacy_prefix: 'Ich bin einverstanden, dass meine Angaben zur Vorbereitung einer Kontaktaufnahme lokal verarbeitet werden. Hinweise in der ',
      field_privacy_link: 'Datenschutzerklärung',
      field_privacy_suffix: '.',
      ph_name: 'Vor- und Nachname',
      ph_email: 'name@organisation.de',
      ph_org: 'Unternehmen oder Team',
      ph_subject_career: 'z. B. DevOps / AWS Cloud Engineer (Remote/Hybrid)',
      ph_subject_freelance: 'z. B. Projektanfrage: Network Automation / CI/CD',
      ph_message: 'Kurzüberblick zu Rolle oder Aufgabe, Tech Stack, Remote-/Hybrid-Regelung, Standort, Startzeitpunkt und Gehalts- oder Budgetrahmen.',
      area_1: 'DevOps & AWS Cloud',
      area_2: 'CI/CD & Software Deployment',
      area_3: 'Kubernetes & Platform Engineering',
      area_4: 'Automation & AI-assisted Software Engineering',
      area_5: 'Network Automation (NSoT / Ansible)',
      form_submit: 'Anfrage-Entwurf prüfen (lokal)',
      form_reset: 'Zurücksetzen',
      form_err_required: 'Bitte füllen Sie Name, gültige E-Mail-Adresse, Betreff, Nachricht aus und bestätigen Sie den Datenschutzhinweis.',
      form_ok_title: 'Lokaler Anfrage-Entwurf erstellt (kein Server-Versand im Prototyp)',
      form_ok_open_mail: 'Im E-Mail-Programm öffnen',
      form_ok_copy_draft: 'Entwurf kopieren',
      draft_copied: 'Anfrage-Entwurf in die Zwischenablage kopiert.',
      copy_fallback: 'Kopieren nicht verfügbar — Text ist im Entwurf markierbar.',

      /* Detail Page (CV & Technical Profile) */
      bc_home: 'Startseite',
      bc_current: 'Profil & Lebenslauf',
      btn_print_cv: 'CV drucken / PDF',
      detail_eyebrow: 'Lebenslauf & Technisches Profil',
      detail_title: 'Tedd Schreiner — Werdegang, Qualifikationen und technische Tiefe.',
      detail_lead: 'Aktuelle Rolle, vollständige Berufserfahrung, technische Schwerpunkte, IHK-Qualifikationen und ehrenamtliches Engagement — relevant für DevOps-, AWS-Cloud-, Platform-, Automation- und AI-assisted Software Engineering-Kontexte.',
      detail_jump_career: 'Werdegang (5)',
      detail_jump_about: 'Arbeitsweise & Rollen',
      detail_jump_skills: 'Kompetenzen & Ausbildung',
      detail_jump_volunteer: 'Ehrenamt (DRK)',
      detail_jump_contact: 'Kontakt',
      detail_img_alt: 'Portrait von Tedd Schreiner vor dunklen Metalllamellen',
      fact_role_k: 'Aktuell',
      fact_role_v: 'DevOps Engineer · EOS Technology Solutions GmbH',
      fact_focus_k: 'Fokus',
      fact_focus_v: 'AWS Cloud, CI/CD, Kubernetes, NSoT, ITSM, AI Engineering',
      fact_edu_k: 'Qualifikation',
      fact_edu_v: 'Fachinformatiker AE · IHK-Ausbilder (2022)',
      fact_lang_k: 'Sprachen',
      fact_lang_v: 'Deutsch (Muttersprache), Englisch (Verhandlungssicher)',
      fact_vol_k: 'Ehrenamt',
      fact_vol_v: 'DRK Dortmund · Sanitätshelfer (seit 12/2025)',

      d1_idx: '01 / Berufserfahrung',
      d1_title: 'Vollständiger Werdegang (2015 – heute).',
      d1_lead: 'Alle realen beruflichen Stationen in umgekehrt chronologischer Reihenfolge — filterbar nach fachlichem Schwerpunkt.',
      cv_filter_all: 'Alle Stationen (5)',
      cv_filter_devops: 'DevOps & Automation',
      cv_filter_infra: 'Infrastruktur & ITSM',
      cv_filter_software: 'Software & Gründung',

      exp_hs_period: '09/2018 – 12/2019',
      exp_hs_role: 'Head of Online Marketing',
      exp_hs_summary: 'Verbindung aus Kampagnenautomation, Webprojekten und Verantwortung für On-Premise- sowie Cloud-Infrastruktur.',
      exp_hs_h1: 'Automatisierte Auswertung von Kampagnen-KPIs mit Python und APIs.',
      exp_hs_h2: 'Deployment-Prozesse für Landing Pages und Nischenseiten mit Ansible und Docker.',
      exp_hs_h3: 'Betrieb von Cloud- und On-Premise-Systemen für interne und externe Webprojekte.',

      exp_mc_period: '08/2017 – 07/2019',
      exp_mc_role: 'Gründer und Softwareentwickler',
      exp_mc_summary: 'Selbstständige Arbeit an Webprojekten, Linux-Systemen und automatisierten Entwicklungs- und Betriebsumgebungen.',
      exp_mc_h1: 'Administration von Linux-Systemen und AWS-basierten Umgebungen.',
      exp_mc_h2: 'Aufbau von Development-, Staging- und Produktionsabläufen mit Vagrant, Docker und Ansible.',
      exp_mc_h3: 'Umsetzung eigener Kunden- und Produktprojekte als Gründer.',

      exp_mb_period: '07/2015 – 08/2018',
      exp_mb_role: 'Software Developer',
      exp_mb_summary: 'Entwicklung von Webanwendungen, Shop-Erweiterungen und Integrationen im angestellten E-Commerce-Umfeld.',
      exp_mb_h1: 'Entwicklung von Webanwendungen, Shop-Erweiterungen und Integrationen.',
      exp_mb_h2: 'Einsatz von PHP, Symfony und Magento in produktiven Shop-Projekten.',
      exp_mb_h3: 'Mitwirkung an Development- und Staging-Umgebungen mit Vagrant und Docker.',

      d2_idx: '02 / Hintergrund & Einsatzfelder',
      d2_title: 'Vom Code über Infrastruktur zu verlässlicher Automatisierung.',
      about_p1: 'Mein Weg begann in der Softwareentwicklung und führte über Webprojekte, E-Commerce, Online-Marketing-Automation und Systemadministration immer stärker in Richtung Infrastruktur, DevOps und Automatisierung.',
      about_p2: 'Dadurch betrachte ich technische Arbeit nicht nur als Betrieb, sondern auch als Gestaltung von Abläufen: Ein gutes System muss verständlich, wartbar und erklärbar sein. Es soll Deployments, Änderungen und Entscheidungen nachvollziehbarer machen.',
      about_p3: 'Heute liegt mein Fokus auf Cloud- und Infrastrukturthemen, CI/CD-Workflows, Netzwerkautomatisierung, ITSM-Prozessen und AI-gestützten Engineering-Workflows. Entscheidend ist für mich nicht das einzelne Tool, sondern ob daraus robuste und praktikable Lösungen für den Betrieb entstehen.',
      roles_box_title: 'Passende Rollen (Festanstellung)',
      role_7: 'AI Software Engineer mit Automatisierungsfokus',
      areas_box_title: 'Relevante Projekt- & Beratungsfelder',
      areas_box_copy: 'AWS Cloud & Infrastruktur, CI/CD & Software Deployment, Kubernetes & Platform Engineering, ITSM- & Workflow-Automatisierung, Network Automation (NSoT, Ansible, i-doit/NetBox) und AI-assisted Software Engineering.',
      roles_context_note: 'Für eine schnelle Einschätzung helfen Rollenprofil oder Aufgabenstellung, Tech Stack, Vertragsart, Remote-/Hybrid-Regelung, Standort, Startzeitpunkt und Gehalts- oder Budgetrahmen.',

      d3_idx: '03 / Kompetenzen, Ausbildung & Sprachen',
      d3_title: 'Strukturierter Überblick über Stack und Qualifikationen.',
      edu_title: 'Ausbildung & Zertifizierungen',
      edu_1_title: 'IHK-zertifizierter Ausbilder für Fachinformatiker Systemintegration',
      edu_1_meta: 'IHK Arnsberg · 2022',
      edu_2_title: 'IHK-zertifizierter Fachinformatiker für Anwendungsentwicklung',
      edu_2_meta: 'MyBOOM Internet GmbH · 2012 – 2015',
      lang_title: 'Sprachen',
      lang_1_title: 'Deutsch',
      lang_1_meta: 'Muttersprache',
      lang_2_title: 'Englisch',
      lang_2_meta: 'Verhandlungssicher',

      d4_idx: '04 / Ehrenamtliches Engagement',
      d4_title: 'Verlässlichkeit auch außerhalb technischer Systeme.',
      vol_heading: 'Ehrenamt beim DRK Dortmund',
      vol_p1: 'Neben meiner technischen Arbeit engagiere ich mich seit Juni 2025 beim Deutschen Roten Kreuz in Dortmund. Seit Dezember 2025 bin ich Sanitätshelfer und unterstütze Sanitätsdienste bei Fußballspielen, Festivals und Konzerten.',
      vol_p2: 'Dabei geht es um Teamarbeit, ruhige Entscheidungen und praktische Hilfe vor Ort, wenn viele Dinge gleichzeitig passieren.',
      vol_k1: 'Organisation',
      vol_v1: 'DRK Dortmund',
      vol_k2: 'Aktiv seit',
      vol_v2: 'Juni 2025',
      vol_k3: 'Qualifikation',
      vol_v3: 'Sanitätshelfer seit Dezember 2025',
      vol_img_alt: 'Tedd Schreiner in DRK-Einsatzkleidung vor einem Einsatzfahrzeug',

      d5_idx: '05 / Weiter & Kontakt',
      d5_title: 'Nächster Schritt: Case Studies prüfen oder direkt anfragen.',
      d5_lead: 'Auf der Startseite finden Sie die anonymisierten Case Studies im Detail sowie das strukturierte Anfrageformular für Karriere- und Projektkontexte.',
      d5_btn_home: 'Zur Startseite & Case Studies',
      d5_btn_career: 'Rolle anfragen (Startseite)',
      d5_btn_freelance: 'Projekt anfragen (Startseite)',

      /* Footer & Legal */
      footer_intro: 'DevOps Engineer mit Fokus auf AWS Cloud, CI/CD, Kubernetes, Infrastruktur- und Netzwerkautomatisierung, ITSM-Prozesse und AI-assisted Software Engineering.',
      footer_nav_h: 'Navigation',
      footer_contact_h: 'Kontakt & Profile',
      footer_legal_h: 'Rechtliches & Privatsphäre',
      footer_imprint: 'Impressum',
      footer_privacy: 'Datenschutz',
      footer_cookies: 'Cookie-Einstellungen',
      footer_copy: '© 2026 Tedd Schreiner · Statischer Prototyp ohne externes Tracking, ohne externe Webfonts und ohne Versand.',
      consent_status_unset: 'Cookie-Auswahl: noch offen',
      consent_status_essential: 'Cookie-Auswahl: nur erforderlich',
      consent_status_all: 'Cookie-Auswahl: Statistik im Prototyp vorgemerkt (kein Tracking aktiv)',

      /* Cookie Consent Banner */
      cc_title: 'Datenschutz- und Cookie-Einstellungen',
      cc_desc: 'Diese Website nutzt lokal gespeicherte Einstellungen für Sprache, Farbschema und Ihre Auswahl. Statistik-Cookies werden nur nach ausdrücklicher Einwilligung vorgemerkt. In diesem Prototyp werden keinerlei externe Skripte oder Tracking-Dienste geladen.',
      cc_nec_title: 'Technisch erforderlich (immer aktiv)',
      cc_nec_desc: 'Lokale Speicherung von Sprachwahl, Light/Dark Mode und Cookie-Präferenz im Browser.',
      cc_stat_title: 'Statistik (optional, Opt-in)',
      cc_stat_desc: 'Zustimmungsbasierte Nutzungsstatistik (im Prototyp deaktiviert, ohne Datenübertragung).',
      cc_btn_accept: 'Akzeptieren',
      cc_btn_save: 'Auswahl speichern',
      cc_btn_reject: 'Ablehnen',
      cc_privacy_link: 'Datenschutzerklärung lesen',

      /* Modals */
      modal_close: 'Schließen',
      modal_dossier_kicker: 'Anonymisierte Case Study',
      modal_dossier_discuss: 'Über ähnliche Aufgaben sprechen',
      dossier_sec_problem: 'Problem',
      dossier_sec_context: 'Kontext',
      dossier_sec_role: 'Rolle / Beitrag',
      dossier_sec_constraints: 'Rahmenbedingungen',
      dossier_sec_approach: 'Vorgehen',
      dossier_sec_solution: 'Lösung',
      dossier_sec_impact: 'Wirkung',
      dossier_sec_result: 'Ergebnis',
      dossier_sec_lessons: 'Lessons Learned',
      dossier_sec_notes: 'Einordnung',
      dossier_sec_conf: 'Vertraulichkeitshinweis',
      legal_kicker: 'Rechtliche Angaben',
      imprint_title: 'Impressum',
      privacy_title: 'Datenschutzerklärung',
    },

    en: {
      page_title_home: 'Tedd Schreiner | DevOps Engineer for AWS Cloud, Automation & AI-assisted Software Engineering',
      page_title_detail: 'Profile & CV | Tedd Schreiner — DevOps Engineer',

      skip_content: 'Skip to main content',
      brand_sub: 'DevOps · AWS Cloud · Automation',
      nav_label: 'Main navigation',
      nav_home: 'Home',
      nav_cases: 'Case Studies',
      nav_skills: 'Capabilities',
      nav_cv: 'Profile & CV',
      nav_career: 'Experience',
      nav_contact: 'Contact',
      menu_open: 'Open menu',
      menu_close: 'Close menu',
      menu_label: 'Menu',
      lang_group_label: 'Select language',
      theme_to_dark: 'Dark',
      theme_to_light: 'Light',
      theme_aria_to_dark: 'Switch to dark color scheme',
      theme_aria_to_light: 'Switch to light color scheme',

      /* Homepage Hero */
      hero_spec_left: 'DEVOPS ENGINEER · AWS CLOUD · CI/CD · KUBERNETES · NSOT · ITSM · AI ENGINEERING',
      hero_spec_right: 'CAREER & ADVISORY · DE / EN',
      hero_eyebrow: 'Tedd Schreiner — Technical Profile',
      hero_title: 'DevOps Engineer for AWS Cloud, Automation and AI-assisted Software Engineering.',
      hero_lead: 'I design and operate cloud infrastructure, CI/CD workflows and automation that make software deployments, ITSM processes and network operations more reliable.',
      hero_sub: 'Experience across AWS, GitHub/GitLab workflows, Kubernetes, Linux, network automation (NSoT, Ansible, i-doit/NetBox) and AI-assisted engineering workflows — equally relevant for permanent engineering roles and focused project or advisory engagements.',
      hero_cta_cv: 'View Profile & CV',
      hero_cta_contact: 'Discuss a role or project',
      hero_cta_cases: 'Case Studies',
      hero_spec_1_k: 'Current role',
      hero_spec_1_v: 'DevOps Engineer · EOS Technology Solutions GmbH (since 09/2022)',
      hero_spec_2_k: 'Core stack',
      hero_spec_2_v: 'AWS · CI/CD · Kubernetes · Ansible · NSoT (i-doit / NetBox) · ITSM',
      hero_spec_3_k: 'Engagement tracks',
      hero_spec_3_v: 'Permanent roles (DevOps / Cloud / Platform) & Freelance / Advisory',
      hero_img_alt: 'Portrait of Tedd Schreiner on outdoor concrete steps',
      hero_cap_role: 'DevOps · Cloud · Automation',
      hero_cap_loc: 'Brilon / Hamburg',

      /* Section 01: Dual Entry Paths */
      s1_idx: '01 / Entry Paths',
      s1_title: 'Two ways to collaborate — one coherent technical profile.',
      s1_lead: 'Whether strengthening an engineering team long term or supporting concrete infrastructure, automation and operational work: both paths rely on clear technical scoping, transparent context and maintainable outcomes.',

      career_kicker: 'Track A · Career & Permanent Roles',
      career_audience: 'For Recruiters, Hiring Managers & Engineering Leads',
      career_title: 'Roles at the intersection of cloud, automation and operations.',
      career_copy: 'Well suited for roles where infrastructure, deployments and technical workflows should become more reliable, more traceable and more automated.',
      career_b1: 'Target roles: DevOps Engineer, AWS Cloud Engineer, Platform Engineer, Infrastructure or Network Automation Engineer, CI/CD Engineer, AI Software Engineer with an automation focus.',
      career_b2: 'Combines software development roots, systems administration, cloud/Linux operations, NSoT data modeling and AI-assisted engineering workflows.',
      career_b3: 'Hands-on experience with production operations, ITSM automation (Jira Service Management, PowerShell) and certified IT trainer qualification (IHK Arnsberg, 2022).',
      career_meta_label: 'Helpful context for a quick fit check:',
      career_meta_text: 'Role profile, tech stack, remote or hybrid setup, location, start date and salary range.',
      career_cta_cv: 'Open full CV',
      career_cta_inquire: 'Inquire about a role',

      freelance_kicker: 'Track B · Freelance & Technical Advisory',
      freelance_audience: 'For Decision-Makers & Teams with Concrete Needs',
      freelance_title: 'Pragmatic automation and resilient operational workflows.',
      freelance_copy: 'Focused engineering support and advisory where manual deployments, fragmented inventory data or fragile operational routines slow teams down.',
      freelance_b1: 'AWS Cloud & Platform Engineering: Linux, containers (Docker, Kubernetes), operability and repeatable technical platform foundations.',
      freelance_b2: 'CI/CD & ITSM Automation: GitHub Actions, GitLab CI, Jenkins, Python, PowerShell, Jira Service Management and REST APIs.',
      freelance_b3: 'Network Automation & NSoT: Structured network data with i-doit or NetBox, cautious Ansible workflows with guardrails, and testable EVE-NG/GNS3 labs.',
      freelance_meta_label: 'Helpful context for project scoping:',
      freelance_meta_text: 'Scope of work, tech stack, contract type, remote/hybrid setup, location, start date and budget range.',
      freelance_cta_cases: 'Review Case Studies',
      freelance_cta_inquire: 'Inquire about a project',

      /* Section 02: Competencies */
      s2_idx: '02 / Technical Focus',
      s2_title: 'Cloud infrastructure, deployment automation and operations considered as one system.',
      s2_lead: 'The common thread across all areas: systems should become easier to understand, more reliable and easier to automate without unnecessary complexity.',
      filter_all: 'All areas (5)',
      filter_cloud: 'Cloud & CI/CD',
      filter_automation: 'Automation & ITSM',
      filter_network: 'Network & NSoT',
      filter_ai: 'AI Engineering',

      sk1_code: '02.1 · CLOUD & INFRASTRUCTURE',
      sk1_title: 'AWS Cloud & Infrastructure',
      sk1_desc: 'AWS-focused infrastructure, Linux, containers, operability and the core building blocks of technical platforms.',
      sk2_code: '02.2 · DELIVERY',
      sk2_title: 'CI/CD & Deployment Automation',
      sk2_desc: 'Build, test and deployment flows with traceable workflows and clear handoffs into operations.',
      sk3_code: '02.3 · OPERATIONS & PROCESSES',
      sk3_title: 'Automation & ITSM Workflows',
      sk3_desc: 'Automation of technical processes at the intersection of operations, service management and engineering.',
      sk4_code: '02.4 · NETWORK DATA',
      sk4_title: 'Network Automation & Source of Truth',
      sk4_desc: 'Structured network data, interfaces and automation for understandable, reliable network operations.',
      sk5_code: '02.5 · ENGINEERING WORKFLOWS',
      sk5_title: 'AI-assisted Software Engineering',
      sk5_desc: 'AI-assisted development, technical analysis and automation of engineering workflows.',
      sk6_code: '02.6 · APPROACH',
      sk6_detail_code: '02.6 · CASE EXAMPLES',
      sk6_detail_title: 'Selected Case Studies',
      tag_net_design: 'Network Design',

      pr1_title: 'Data model before tooling',
      pr1_text: 'A Source of Truth starts with clear objects, relationships and maintenance ownership — automation builds on top.',
      pr2_title: 'Small steps with guardrails',
      pr2_text: 'Pre-checks, readable playbooks and clear boundaries between querying and changing reduce operational risk.',
      pr3_title: 'Understandable, maintainable operations',
      pr3_text: 'What matters is not any single tool, but whether it yields robust, explainable and practical solutions.',

      /* Section 03: Case Studies */
      s3_idx: '03 / Selected Case Studies',
      s3_title: 'Project examples from infrastructure, automation and network operations.',
      s3_lead: 'These project examples are intentionally anonymized. They show the problem, context, role, approach, solution, outcome and lessons learned without exposing confidential operational details.',
      cs_read_btn: 'Read full dossier',
      cs_impact_label: 'Impact',
      cs_note: 'Note: Specific device details, non-public names, production network structures and protected operational information are intentionally abstracted.',

      cs1_cat: 'Network Automation',
      cs1_title: 'Network Source of Truth with i-doit',
      cs1_desc: 'Structured network data as a reliable foundation for inventory, operations, synchronization and automation.',
      cs1_impact: 'Network data was modeled more clearly and became a more reliable foundation for operations, documentation and automation.',

      cs2_cat: 'Automation',
      cs2_title: 'Network Automation with Ansible',
      cs2_desc: 'Repeatable network changes and queries with Ansible, REST interfaces and structured inventory data.',
      cs2_impact: 'Recurring network queries and changes were moved into smaller, verifiable automation steps.',

      cs3_cat: 'Infrastructure Lab',
      cs3_title: 'Virtual Network Lab',
      cs3_desc: 'Virtual network environment for relevant scenarios, tests and reproducible automation workflows.',
      cs3_impact: 'Technical assumptions could be tested in a more controlled way and documented workflows could be prepared more effectively.',

      /* Section 04: Career Snapshot */
      s4_idx: '04 / Career Excerpt',
      s4_title: 'The through line: understand systems, structure them and automate them.',
      s4_lead: 'Development, infrastructure, automation and operations come together across roles into one clear technical profile.',
      s4_cta_all: 'Open full CV',
      badge_current: 'Current',
      exp_eos_period: '09/2022 – present',
      exp_eos_role: 'DevOps Engineer',
      exp_eos_summary: 'Current role focused on network automation, source-of-truth data, Linux automation and operational engineering.',
      exp_eos_h1: 'Network automation with Ansible, REST and vendor-specific network platforms.',
      exp_eos_h2: 'Building and maintaining a Network Source of Truth with i-doit as a foundation for operations, documentation and automation.',
      exp_eos_h3: 'Linux system administration and automation with AlmaLinux, Foreman and Ansible.',
      exp_eos_h4: 'Virtual network lab for topology understanding, testing and reproducible scenarios.',

      exp_wg_period: '01/2020 – 08/2022',
      exp_wg_role: 'IT Systems Administrator',
      exp_wg_summary: 'Broad infrastructure role in a growing environment with focus on modernization, ITSM, monitoring and automation.',
      exp_wg_h1: 'Modernization of network, server, database and monitoring systems.',
      exp_wg_h2: 'Introduction of Microsoft 365 and endpoint management processes.',
      exp_wg_h3: 'Automation of ITSM workflows with Jira Service Management, PowerShell and CI workflows.',
      exp_wg_h4: 'Building IPAM and automation foundations with NetBox, REST, Ansible and NAPALM.',

      career_bridge_text: 'Earlier roles (HAMMELSPRUNG GmbH, maxconvert UG, MyBOOM Internet GmbH), IHK qualifications, languages and DRK volunteering are detailed in the complete profile.',
      career_bridge_btn: 'Open full CV & Profile',

      /* Section 05: Contact */
      s5_idx: '05 / Contact & Inquiry',
      s5_title: 'Direct conversation on roles, projects or technical advisory.',
      s5_lead: 'Relevant topics include AWS Cloud, CI/CD, Kubernetes, infrastructure automation, software deployments, ITSM workflows, network automation and AI-assisted software engineering.',
      contact_context_title: 'Helpful context for a quick assessment',
      contact_direct_title: 'Direct contact & profiles',
      contact_copy_email: 'Copy email',
      contact_copied: 'Email address copied: info@teddschreiner.de',
      contact_proto_note: 'Prototype notice: This form runs strictly locally in the browser with no server transmission and no tracking. After local validation you can open the structured draft in your email client or copy it.',
      track_btn_career: 'Career / Permanent Role',
      track_btn_freelance: 'Freelance / Advisory',
      field_name: 'Name',
      field_email: 'Email',
      field_org: 'Organization / Company (optional)',
      field_area: 'Topic focus',
      field_subject: 'Subject',
      field_message: 'Message',
      field_privacy_prefix: 'I agree that my details may be processed locally to prepare an inquiry draft. Details in the ',
      field_privacy_link: 'Privacy Policy',
      field_privacy_suffix: '.',
      ph_name: 'Full name',
      ph_email: 'name@organization.com',
      ph_org: 'Company or team',
      ph_subject_career: 'e.g. DevOps / AWS Cloud Engineer (Remote/Hybrid)',
      ph_subject_freelance: 'e.g. Project inquiry: Network Automation / CI/CD',
      ph_message: 'Brief overview of the role or scope, tech stack, remote/hybrid setup, location, start date and salary or budget range.',
      area_1: 'DevOps & AWS Cloud',
      area_2: 'CI/CD & Software Deployment',
      area_3: 'Kubernetes & Platform Engineering',
      area_4: 'Automation & AI-assisted Software Engineering',
      area_5: 'Network Automation (NSoT / Ansible)',
      form_submit: 'Review inquiry draft (local)',
      form_reset: 'Reset',
      form_err_required: 'Please provide your name, a valid email address, subject, message and confirm the privacy notice.',
      form_ok_title: 'Local inquiry draft ready (no server submission in prototype)',
      form_ok_open_mail: 'Open in email client',
      form_ok_copy_draft: 'Copy draft',
      draft_copied: 'Inquiry draft copied to clipboard.',
      copy_fallback: 'Clipboard unavailable — you can select and copy the draft text directly.',

      /* Detail Page (CV & Technical Profile) */
      bc_home: 'Home',
      bc_current: 'Profile & CV',
      btn_print_cv: 'Print CV / PDF',
      detail_eyebrow: 'Curriculum Vitae & Technical Profile',
      detail_title: 'Tedd Schreiner — Experience, qualifications and technical depth.',
      detail_lead: 'Current role, complete work history, technical capabilities, certified training qualifications and volunteering — relevant for DevOps, AWS Cloud, platform, automation and AI-assisted software engineering contexts.',
      detail_jump_career: 'Experience (5)',
      detail_jump_about: 'Approach & Roles',
      detail_jump_skills: 'Skills & Education',
      detail_jump_volunteer: 'Volunteering (DRK)',
      detail_jump_contact: 'Contact',
      detail_img_alt: 'Portrait of Tedd Schreiner in front of dark metal louvers',
      fact_role_k: 'Current',
      fact_role_v: 'DevOps Engineer · EOS Technology Solutions GmbH',
      fact_focus_k: 'Focus',
      fact_focus_v: 'AWS Cloud, CI/CD, Kubernetes, NSoT, ITSM, AI Engineering',
      fact_edu_k: 'Credentials',
      fact_edu_v: 'Application Dev (IHK) · Certified IT Trainer (2022)',
      fact_lang_k: 'Languages',
      fact_lang_v: 'German (Native), English (Professional working proficiency)',
      fact_vol_k: 'Volunteering',
      fact_vol_v: 'DRK Dortmund · Medical assistant (since 12/2025)',

      d1_idx: '01 / Professional Experience',
      d1_title: 'Complete career history (2015 – present).',
      d1_lead: 'All verified career stations in reverse chronological order — filterable by technical domain.',
      cv_filter_all: 'All stations (5)',
      cv_filter_devops: 'DevOps & Automation',
      cv_filter_infra: 'Infrastructure & ITSM',
      cv_filter_software: 'Software & Founding',

      exp_hs_period: '09/2018 – 12/2019',
      exp_hs_role: 'Head of Online Marketing',
      exp_hs_summary: 'Combination of campaign automation, web projects and responsibility for on-premise and cloud infrastructure.',
      exp_hs_h1: 'Automated evaluation of campaign KPIs with Python and APIs.',
      exp_hs_h2: 'Deployment workflows for landing pages and niche sites with Ansible and Docker.',
      exp_hs_h3: 'Operating cloud and on-premise systems for internal and external web projects.',

      exp_mc_period: '08/2017 – 07/2019',
      exp_mc_role: 'Founder and Software Developer',
      exp_mc_summary: 'Independent work on web projects, Linux systems and automated development and operations environments.',
      exp_mc_h1: 'Administration of Linux systems and AWS-based environments.',
      exp_mc_h2: 'Building development, staging and production workflows with Vagrant, Docker and Ansible.',
      exp_mc_h3: 'Implementing own client and product projects as founder.',

      exp_mb_period: '07/2015 – 08/2018',
      exp_mb_role: 'Software Developer',
      exp_mb_summary: 'Development of web applications, shop extensions and integrations in an employed e-commerce environment.',
      exp_mb_h1: 'Development of web applications, shop extensions and integrations.',
      exp_mb_h2: 'Use of PHP, Symfony and Magento in production shop projects.',
      exp_mb_h3: 'Contribution to development and staging environments with Vagrant and Docker.',

      d2_idx: '02 / Background & Target Areas',
      d2_title: 'From software code through infrastructure to reliable automation.',
      about_p1: 'My path started in software development and moved through web projects, e-commerce, online marketing automation and systems administration increasingly toward infrastructure, DevOps and automation.',
      about_p2: 'Because of that, I do not see technical work as operations alone, but also as the design of workflows: a good system needs to be understandable, maintainable and explainable. It should make deployments, changes and decisions easier to follow.',
      about_p3: 'Today my focus is on cloud and infrastructure topics, CI/CD workflows, network automation, ITSM processes and AI-assisted engineering workflows. What matters to me is not any single tool, but whether it leads to robust and practical solutions for operations.',
      roles_box_title: 'Relevant roles (Permanent)',
      role_7: 'AI Software Engineer with an automation focus',
      areas_box_title: 'Relevant project & advisory areas',
      areas_box_copy: 'AWS Cloud & Infrastructure, CI/CD & Software Deployment, Kubernetes & Platform Engineering, ITSM & Workflow Automation, Network Automation (NSoT, Ansible, i-doit/NetBox) and AI-assisted Software Engineering.',
      roles_context_note: 'For a quick assessment, it helps to share the role profile or scope, tech stack, contract type, remote or hybrid setup, location, start date and salary or budget range.',

      d3_idx: '03 / Capabilities, Education & Languages',
      d3_title: 'Structured overview of stack and formal qualifications.',
      edu_title: 'Education & Certifications',
      edu_1_title: 'Certified Trainer for IT Specialists in Systems Integration',
      edu_1_meta: 'IHK Arnsberg · 2022',
      edu_2_title: 'Certified Specialist in Application Development',
      edu_2_meta: 'MyBOOM Internet GmbH · 2012 – 2015',
      lang_title: 'Languages',
      lang_1_title: 'German',
      lang_1_meta: 'Native',
      lang_2_title: 'English',
      lang_2_meta: 'Professional working proficiency',

      d4_idx: '04 / Volunteering',
      d4_title: 'Reliability beyond technical systems.',
      vol_heading: 'Volunteering with DRK Dortmund',
      vol_p1: 'Alongside my technical work, I have been volunteering with the German Red Cross in Dortmund since June 2025. Since December 2025, I have served as a medical assistant and support medical service teams at football matches, festivals and concerts.',
      vol_p2: 'The work is about teamwork, calm decisions and practical help on site when many things are happening at once.',
      vol_k1: 'Organization',
      vol_v1: 'DRK Dortmund',
      vol_k2: 'Active since',
      vol_v2: 'June 2025',
      vol_k3: 'Qualification',
      vol_v3: 'Medical assistant since December 2025',
      vol_img_alt: 'Tedd Schreiner wearing German Red Cross gear in front of an emergency vehicle',

      d5_idx: '05 / Continue & Contact',
      d5_title: 'Next step: review case studies or get in touch directly.',
      d5_lead: 'On the homepage you can inspect all three anonymized case studies in full detail and use the structured inquiry composer for permanent or freelance engagements.',
      d5_btn_home: 'Back to Home & Case Studies',
      d5_btn_career: 'Inquire about a role (Home)',
      d5_btn_freelance: 'Inquire about a project (Home)',

      /* Footer & Legal */
      footer_intro: 'DevOps Engineer focused on AWS Cloud, CI/CD, Kubernetes, infrastructure and network automation, ITSM workflows and AI-assisted software engineering.',
      footer_nav_h: 'Navigation',
      footer_contact_h: 'Contact & Profiles',
      footer_legal_h: 'Legal & Privacy',
      footer_imprint: 'Legal Notice',
      footer_privacy: 'Privacy Policy',
      footer_cookies: 'Cookie Settings',
      footer_copy: '© 2026 Tedd Schreiner · Static prototype without external tracking, external webfonts or server submission.',
      consent_status_unset: 'Cookie preference: not yet set',
      consent_status_essential: 'Cookie preference: essential only',
      consent_status_all: 'Cookie preference: statistics recorded in prototype (no tracking active)',

      /* Cookie Consent Banner */
      cc_title: 'Privacy & Cookie Settings',
      cc_desc: 'This website stores local settings for language, color scheme and your preference. Statistics cookies are only recorded after explicit opt-in consent. In this prototype no external scripts or tracking services are loaded at any time.',
      cc_nec_title: 'Technically necessary (always active)',
      cc_nec_desc: 'Local browser storage for language selection, light/dark mode and cookie preference.',
      cc_stat_title: 'Statistics (optional, opt-in)',
      cc_stat_desc: 'Consent-based usage statistics (inactive in prototype, zero data transmission).',
      cc_btn_accept: 'Accept',
      cc_btn_save: 'Save selection',
      cc_btn_reject: 'Reject',
      cc_privacy_link: 'Read Privacy Policy',

      /* Modals */
      modal_close: 'Close',
      modal_dossier_kicker: 'Anonymized Case Study',
      modal_dossier_discuss: 'Discuss similar work',
      dossier_sec_problem: 'Problem',
      dossier_sec_context: 'Context',
      dossier_sec_role: 'Role / Contribution',
      dossier_sec_constraints: 'Constraints',
      dossier_sec_approach: 'Approach',
      dossier_sec_solution: 'Solution',
      dossier_sec_impact: 'Impact',
      dossier_sec_result: 'Outcome',
      dossier_sec_lessons: 'Lessons Learned',
      dossier_sec_notes: 'Perspective',
      dossier_sec_conf: 'Confidentiality Note',
      legal_kicker: 'Legal Information',
      imprint_title: 'Legal Notice',
      privacy_title: 'Privacy Policy',
    },
  };

  /* ------------------------------------------------------------------------
     Contact Context Checklists by Track & Locale
     ------------------------------------------------------------------------ */
  var TRACK_CHECKLIST = {
    de: {
      career: [
        'Rollenprofil und Teamkontext',
        'Relevanter Tech Stack (z. B. AWS, CI/CD, Kubernetes, Ansible)',
        'Vertragsart sowie Remote-/Hybrid-Regelung',
        'Standort und gewünschter Startzeitpunkt',
        'Gehaltsrahmen für eine realistische Einordnung',
      ],
      freelance: [
        'Konkrete Aufgabenstellung oder technisches Zielbild',
        'Eingesetzter Tech Stack und bestehende Betriebsrealität',
        'Vertragsart sowie Remote-/Hybrid-Zusammenarbeit',
        'Standort (falls relevant) und gewünschter Startzeitpunkt',
        'Budgetrahmen und geschätzter Projektumfang',
      ],
    },
    en: {
      career: [
        'Role description and team context',
        'Relevant tech stack (e.g. AWS, CI/CD, Kubernetes, Ansible)',
        'Contract type and remote or hybrid setup',
        'Location and intended start date',
        'Salary range for a transparent initial check',
      ],
      freelance: [
        'Concrete technical scope or operational problem',
        'Current tech stack and operational context',
        'Contract type and remote or hybrid collaboration',
        'Location (if relevant) and intended start date',
        'Budget range and expected scope',
      ],
    },
  };

  /* ------------------------------------------------------------------------
     Verified Full Case Studies (DE & EN, verbatim from src/content/projects/*)
     ------------------------------------------------------------------------ */
  var CASE_STUDIES = {
    nsot: {
      code: 'CS-01',
      topicValue: 'area_5',
      de: {
        category: 'Network Automation',
        title: 'Network Source of Truth mit i-doit',
        description: 'Strukturierte Netzwerkdaten als belastbare Grundlage für Inventar, Betrieb, Synchronisation und Automatisierung.',
        technologies: ['i-doit', 'NSoT', 'REST APIs', 'Ansible', 'Datenmodellierung', 'Dokumentation'],
        problem: 'Netzwerkdaten lagen in verschiedenen Systemen, Exporten und Pflegekontexten. Für Betrieb, Dokumentation und Automatisierung fehlte eine zentrale, nachvollziehbare Sicht auf Geräte, Beziehungen, Verantwortlichkeiten und Metadaten.',
        context: 'Das Projekt bewegte sich im Spannungsfeld aus klassischer Netzwerkinventarisierung, Betriebsdokumentation und dem Anspruch, Daten später automatisiert nutzen zu können. Relevant war nicht nur, dass Objekte erfasst werden, sondern ob sie in einer Form gepflegt werden können, die technische Entscheidungen und wiederholbare Abläufe unterstützt.',
        role: 'Tedds Beitrag lag vor allem in der fachlichen Strukturierung der Netzwerkdaten: sinnvolle Objekt- und Beziehungsmodelle ableiten, Datenqualität bewerten, Pflegeverantwortung mitdenken, REST-Schnittstellen einordnen und die Brücke zwischen dokumentierter Realität und späterer Automatisierungslogik vorbereiten.',
        constraints: [
          'Vertrauliche Betriebsinformationen mussten abstrahiert bleiben; die Case Study nennt keine nicht öffentlichen Namen, produktiven Netzstrukturen oder konkreten Systeme.',
          'Das Datenmodell musste für den Betrieb pflegbar bleiben und durfte nicht nur für eine einmalige Migration funktionieren.',
          'Automatisierung durfte nur auf Informationen aufsetzen, deren Bedeutung und Pflegeweg klar genug sind.',
          'Uneinheitliche Datenqualität musste sichtbar gemacht werden, ohne daraus vorschnell technische Automatismen abzuleiten.',
        ],
        approach: [
          'Bestehende Datenquellen und Pflegekontexte wurden fachlich sortiert: Was beschreibt ein Gerät, was beschreibt eine Beziehung, was ist Betriebsnotiz und was ist automatisierungsrelevantes Attribut?',
          'Objekte, Felder und Beziehungen wurden so modelliert, dass sie sowohl für Menschen lesbar als auch für Schnittstellen nutzbar bleiben.',
          'Pflege- und Validierungsregeln wurden mitgedacht, damit die Source of Truth nicht zur bloßen Ablage für historische Daten wird.',
          'Automatisierung wurde bewusst als nachgelagerter Schritt betrachtet: erst Daten verstehen, dann Abläufe darauf aufbauen.',
        ],
        solution: 'i-doit wurde als Network Source of Truth mit klaren Datenmodellen, Pflegeprozessen und Schnittstellenlogik zusammengedacht. Der Schwerpunkt lag auf Modellierung, Pflegebarkeit, Datenverantwortung und der Vorbereitung abstrahierter Automatisierungsabläufe.',
        impact: 'Netzwerkdaten wurden klarer modelliert und als belastbarere Grundlage für Betrieb, Dokumentation und Automatisierung nutzbar.',
        result: 'Es entstand eine belastbarere Datenbasis für Dokumentation, Betrieb und spätere Automatisierungsschritte. Netzwerkdaten wurden nachvollziehbarer, fachliche Verantwortung klarer und technische Annahmen besser prüfbar, ohne vertrauliche Betriebsdetails offenzulegen.',
        lessons: [
          'Eine Source of Truth ist zuerst ein belastbares Datenmodell und erst danach ein Tool.',
          'Automatisierung verstärkt vorhandene Datenqualität; sie ersetzt keine Ownership für Felder, Beziehungen und Pflegewege.',
          'Pflegeprozesse müssen in den Betrieb passen, sonst veraltet selbst ein fachlich gutes Modell.',
        ],
        notes: [
          'Die Arbeit bestand nicht aus einem einfachen Import vorhandener Listen. Entscheidend war, welche Informationen zuverlässig gepflegt werden können, wo fachliche Verantwortung liegt und wie daraus später nutzbare Automatisierung entsteht.',
          'Der wichtigste Teil lag deshalb in der Struktur: Objekte, Beziehungen, Felder, Verantwortlichkeiten und Schnittstellen mussten so geschnitten werden, dass sie operativ helfen und nicht nur im Datenmodell sauber wirken.',
        ],
        confidentialNote: 'Sensible Details, nicht öffentliche Namen, konkrete Netzstrukturen und geschützte Betriebsinformationen wurden bewusst weggelassen.',
      },
      en: {
        category: 'Network Automation',
        title: 'Network Source of Truth with i-doit',
        description: 'Structured network data as a reliable foundation for inventory, operations, synchronization and automation.',
        technologies: ['i-doit', 'NSoT', 'REST APIs', 'Ansible', 'Data Modeling', 'Documentation'],
        problem: 'Network data was spread across different systems, exports and maintenance contexts. Operations, documentation and automation lacked a central, traceable view of devices, relationships, responsibilities and metadata.',
        context: 'The project sat between classic network inventory work, operational documentation and the goal of making data usable for later automation. What mattered was not only whether objects were captured, but whether they could be maintained in a form that supports technical decisions and repeatable workflows.',
        role: 'Tedd\'s contribution focused on structuring the network data model: deriving useful object and relationship models, assessing data quality, accounting for maintenance ownership, classifying REST interfaces and preparing the bridge between documented reality and later automation logic.',
        constraints: [
          'Confidential operational information had to remain abstracted; the case study does not mention non-public names, production network structures or concrete internal systems.',
          'The data model had to stay maintainable in operations and could not work only for a one-time migration.',
          'Automation was only allowed to build on information whose meaning and maintenance path were sufficiently clear.',
          'Inconsistent data quality had to be made visible without turning it into premature automation assumptions.',
        ],
        approach: [
          'Existing data sources and maintenance contexts were sorted conceptually: what describes a device, what describes a relationship, what is an operational note and what is an automation-relevant attribute?',
          'Objects, fields and relationships were modeled to remain readable for people and usable for interfaces.',
          'Maintenance and validation rules were considered from the start so the Source of Truth would not become a static archive of historical data.',
          'Automation was treated deliberately as a downstream step: first understand the data, then build workflows on top of it.',
        ],
        solution: 'i-doit was positioned as a Network Source of Truth with clear data models, maintenance processes and interface logic. The focus was on modeling, maintainability, data ownership and preparing abstracted automation workflows.',
        impact: 'Network data was modeled more clearly and became a more reliable foundation for operations, documentation and automation.',
        result: 'The result was a more reliable data foundation for documentation, operations and later automation steps. Network data became easier to reason about, ownership clearer and technical assumptions easier to validate, without exposing confidential operational details.',
        lessons: [
          'A Source of Truth is first a reliable data model and only afterwards a tool.',
          'Automation amplifies existing data quality; it does not replace ownership for fields, relationships and maintenance paths.',
          'Maintenance workflows must fit operations, otherwise even a conceptually strong model becomes outdated.',
        ],
        notes: [
          'This work was not about simply importing existing lists. The key question was which information can be maintained reliably, where ownership sits and how that later turns into useful automation.',
          'That made structure the most important part: objects, relationships, fields, responsibilities and interfaces had to be designed so they help in real operations instead of only looking clean on paper.',
        ],
        confidentialNote: 'Sensitive details, non-public names, concrete network structures and protected operational information were intentionally omitted.',
      },
    },

    ansible: {
      code: 'CS-02',
      topicValue: 'area_5',
      de: {
        category: 'Automation',
        title: 'Netzwerkautomatisierung mit Ansible',
        description: 'Wiederholbare Netzwerkänderungen und Abfragen mit Ansible, REST-Schnittstellen und strukturierten Inventardaten.',
        technologies: ['Ansible', 'REST', 'YAML', 'Git', 'Aruba', 'HPE/H3C'],
        problem: 'Manuelle Netzwerkänderungen und wiederkehrende Abfragen sind fehleranfällig, schwer vergleichbar und oft nur begrenzt nachvollziehbar. Gleichzeitig verhalten sich Netzwerkgeräte anders als Server und benötigen vorsichtigere Guardrails.',
        context: 'Das Projekt lag im operativen Netzwerkbetrieb: wiederkehrende Tätigkeiten sollten reproduzierbarer werden, ohne produktive Änderungen unnötig zu beschleunigen oder Risiken zu verschleiern. Entscheidend war die Verbindung aus Inventardaten, Tooling, Herstellerbesonderheiten und einem realistischen Blick auf Change-Abläufe.',
        role: 'Tedds Beitrag lag in der Strukturierung der Automatisierungslogik: Aufgaben in kleine, prüfbare Schritte zerlegen, Inventardaten als Eingabe nutzbar machen, REST- und Ansible-Abläufe lesbar halten, Guardrails definieren und die Ergebnisse so dokumentieren, dass sie im Betrieb nachvollziehbar bleiben.',
        constraints: [
          'Produktive Netzwerkänderungen erfordern vorsichtige Ausführung, klare Eingaben und eine nachvollziehbare Trennung von Abfrage, Prüfung und Änderung.',
          'Hersteller- und Plattformunterschiede mussten im Design berücksichtigt werden, ohne die Abläufe unnötig zu verkomplizieren.',
          'Inventardaten mussten vor der Nutzung plausibel sein; fehlerhafte Eingaben sollten nicht stillschweigend in Änderungen münden.',
          'Die Automatisierung sollte inkrementell wachsen und keine Big-Bang-Umstellung bestehender Betriebsabläufe erzwingen.',
        ],
        approach: [
          'Wiederkehrende Aufgaben wurden nach Risiko und Wiederholbarkeit sortiert, damit zuerst geeignete Abläufe automatisiert werden.',
          'Playbooks und Schnittstellenaufrufe wurden bewusst klein gehalten, damit Eingaben, erwartete Zustände und Ergebnisse prüfbar bleiben.',
          'Validierung und Lesbarkeit wurden als Teil der Umsetzung behandelt, nicht als nachträgliche Dokumentation.',
          'Die Automatisierung wurde mit vorhandener Betriebsrealität abgeglichen: Was lässt sich sicher standardisieren, was braucht weiterhin bewusste Prüfung?',
        ],
        solution: 'Automatisierungsabläufe wurden mit Ansible, REST-Schnittstellen und validierten Inventardaten aufgebaut. Fokus: kleine Schritte, Lesbarkeit, Vorabprüfung, nachvollziehbare Changes und klare Grenzen zwischen Informationserhebung und Änderung.',
        impact: 'Wiederkehrende Netzwerkabfragen und Änderungen wurden in kleinere, prüfbare Automatisierungsschritte überführt.',
        result: 'Die Abläufe wurden stärker standardisiert und manuelle Wiederholung reduziert. Gleichzeitig entstand eine bessere Grundlage für dokumentierte, prüfbare Netzwerkänderungen, ohne produktive Details oder konkrete Konfigurationen öffentlich zu machen.',
        lessons: [
          'Netzwerkautomation braucht Validierung an den Eingaben und an den erwarteten Zuständen, nicht nur ein ausführbares Playbook.',
          'Vendor-Eigenheiten gehören früh ins Design, damit sie nicht als schwer wartbare Sonderfälle wachsen.',
          'Kleine, klar benannte Playbooks sind im Betrieb oft wertvoller als ein großer Alleskönner.',
        ],
        notes: [
          'Netzwerkautomatisierung ist besonders dann hilfreich, wenn sie nicht versucht, alles auf einmal zu lösen. Gute Abläufe machen wiederkehrende Aufgaben reproduzierbar und geben dem Betrieb mehr Sicherheit.',
          'Der Unterschied zur Serverautomatisierung liegt weniger im Werkzeug als im Risiko: Eine Änderung kann viele abhängige Systeme treffen. Deshalb waren Guardrails, transparente Ausführung und prüfbare Eingaben zentrale Designkriterien.',
        ],
        confidentialNote: 'Konkrete Gerätedetails, nicht öffentliche Abläufe und produktive Änderungsinhalte sind abstrahiert.',
      },
      en: {
        category: 'Automation',
        title: 'Network Automation with Ansible',
        description: 'Repeatable network changes and queries with Ansible, REST interfaces and structured inventory data.',
        technologies: ['Ansible', 'REST', 'YAML', 'Git', 'Aruba', 'HPE/H3C'],
        problem: 'Manual network changes and recurring queries are error-prone, difficult to compare and often only partly traceable. At the same time, network devices behave differently from servers and require more cautious guardrails.',
        context: 'The project lived inside day-to-day network operations: recurring tasks needed to become more reproducible without hiding risk or accelerating production changes blindly. The crucial part was the connection between inventory data, tooling, vendor specifics and realistic change workflows.',
        role: 'Tedd\'s contribution focused on structuring the automation logic: breaking tasks into small, verifiable steps, making inventory data usable as input, keeping REST and Ansible flows readable, defining guardrails and documenting outcomes so they remain understandable in operations.',
        constraints: [
          'Production network changes require cautious execution, clear inputs and a traceable separation between querying, validation and change.',
          'Vendor and platform differences had to be reflected in the design without making the workflows unnecessarily complex.',
          'Inventory data needed to be plausible before use; incorrect inputs should never silently become production changes.',
          'The automation should grow incrementally and not force a big-bang replacement of established operational routines.',
        ],
        approach: [
          'Recurring tasks were sorted by risk and repeatability so the right workflows could be automated first.',
          'Playbooks and interface calls were intentionally kept small so inputs, expected states and outcomes stayed verifiable.',
          'Validation and readability were treated as part of implementation, not as after-the-fact documentation.',
          'The automation was checked against operational reality: what can be standardized safely and what still needs deliberate review?',
        ],
        solution: 'Automation flows were built with Ansible, REST interfaces and validated inventory data. The focus was on small steps, readability, pre-checks, traceable changes and clear boundaries between information gathering and change execution.',
        impact: 'Recurring network queries and changes were moved into smaller, verifiable automation steps.',
        result: 'The workflows became more standardized and manual repetition was reduced. At the same time, the project created a stronger foundation for documented, verifiable network changes without exposing production details or concrete configurations.',
        lessons: [
          'Network automation needs validation at the input layer and at the expected state layer, not just an executable playbook.',
          'Vendor-specific behavior belongs early in the design so it does not grow into hard-to-maintain edge cases.',
          'Small, clearly named playbooks are often more valuable in operations than a single large all-rounder.',
        ],
        notes: [
          'Network automation is most useful when it does not try to solve everything at once. Strong workflows make recurring tasks reproducible and give operations more confidence.',
          'The difference from server automation is less about the tool and more about the risk: one change can affect many dependent systems. That is why guardrails, transparent execution and verifiable inputs were core design criteria.',
        ],
        confidentialNote: 'Specific device details, non-public workflows and production change contents are abstracted.',
      },
    },

    lab: {
      code: 'CS-03',
      topicValue: 'area_5',
      de: {
        category: 'Infrastructure Lab',
        title: 'Virtuelles Netzwerk-Lab',
        description: 'Virtuelle Netzwerkumgebung zur Abbildung relevanter Szenarien, Tests und reproduzierbarer Automatisierungsabläufe.',
        technologies: ['EVE-NG', 'GNS3', 'Virtualisierung', 'Ansible', 'Netzwerkdesign', 'Dokumentation'],
        problem: 'Viele Netzwerkentscheidungen lassen sich schwer risikobewusst vorbereiten, wenn Verhalten, Abhängigkeiten und Automatisierungsannahmen erst in produktionsnahen Umgebungen sichtbar werden.',
        context: 'Das Lab schließt die Lücke zwischen Dokumentation, Betriebserfahrung und Automatisierung. Es bietet einen kontrollierten Raum, um technische Annahmen zu prüfen, Abläufe zu erklären und Änderungen vorzubereiten, ohne produktive Umgebungen oder vertrauliche Details offenzulegen.',
        role: 'Tedds Beitrag lag im Aufbau und in der fachlichen Einordnung des Labs: geeignete Szenarien auswählen, virtuelle Komponenten strukturieren, Dokumentation mit Tests verbinden, Automatisierungsabläufe vorbereiten und die Grenzen zwischen realer Umgebung und abstrahierter Lern- oder Testumgebung klar halten.',
        constraints: [
          'Das Lab durfte keine nicht öffentlichen Netzpläne, Gerätenamen, produktiven Gerätezustände oder vertraulichen Betriebsdetails enthalten.',
          'Virtuelle Szenarien mussten relevante Fragen beantworten, ohne eine produktive Umgebung vollständig nachzubauen.',
          'Testbarkeit und Dokumentierbarkeit waren wichtiger als maximale technische Komplexität.',
          'Die Umgebung sollte für wiederholbare Experimente nutzbar bleiben und nicht von implizitem Einzelwissen abhängen.',
        ],
        approach: [
          'Szenarien wurden nach ihrem fachlichen Nutzen ausgewählt: Welche Betriebsfrage, Designannahme oder Automatisierungsidee soll damit überprüfbar werden?',
          'Virtuelle Netzwerkbausteine wurden so kombiniert, dass Verhalten und Abhängigkeiten nachvollziehbar bleiben.',
          'Dokumentation, Testschritte und Automatisierungsideen wurden gemeinsam betrachtet, damit das Lab nicht nur als technische Spielwiese funktioniert.',
          'Produktionsnähe wurde bewusst abstrahiert: genug Realismus für brauchbare Erkenntnisse, aber keine Offenlegung sensibler Details.',
        ],
        solution: 'Mit EVE-NG und GNS3 wurde ein virtuelles Lab aufgebaut, das relevante Szenarien abstrahiert nachbildet und Experimente mit Design, Dokumentation, Konfiguration und Automatisierung ermöglicht.',
        impact: 'Technische Annahmen konnten kontrollierter getestet und dokumentierte Abläufe besser vorbereitet werden.',
        result: 'Änderungen, Dokumentationsannahmen und Automatisierungsideen konnten besser vorbereitet werden. Das Lab machte technische Diskussionen konkreter, Annahmen testbarer und Betriebswissen expliziter, ohne produktive Details öffentlich zu machen.',
        lessons: [
          'Ein Lab muss die richtigen Betriebs- und Designfragen beantworten, nicht jede physische Komponente perfekt kopieren.',
          'Dokumentation wird stärker, wenn sie mit testbaren Annahmen und reproduzierbaren Schritten verbunden ist.',
          'Virtuelle Szenarien helfen, implizites Betriebswissen sichtbar und diskutierbar zu machen.',
        ],
        notes: [
          'Das Lab ist ein Ort für kontrollierte Experimente: Was passiert, wenn ein Ablauf geändert wird? Wie lässt sich eine Netzstruktur verständlich dokumentieren? Welche Annahmen stimmen erst, wenn man sie testet?',
          'Der Nutzen liegt vor allem in der Wiederholbarkeit. Ein gutes Lab macht technische Diskussionen konkreter und senkt die Schwelle, neue Abläufe zu prüfen.',
        ],
        confidentialNote: 'Das Lab wird ohne nicht öffentliche Netzpläne, Gerätenamen oder produktive Gerätezustände beschrieben.',
      },
      en: {
        category: 'Infrastructure Lab',
        title: 'Virtual Network Lab',
        description: 'Virtual network environment for relevant scenarios, tests and reproducible automation workflows.',
        technologies: ['EVE-NG', 'GNS3', 'Virtualization', 'Ansible', 'Network Design', 'Documentation'],
        problem: 'Many network decisions are difficult to prepare in a risk-aware way when behavior, dependencies and automation assumptions only become visible in production-like environments.',
        context: 'The lab closes the gap between documentation, operational experience and automation. It creates a controlled environment to test assumptions, explain workflows and prepare changes without exposing production environments or confidential details.',
        role: 'Tedd\'s contribution covered both building the lab and framing it conceptually: selecting the right scenarios, structuring virtual components, connecting documentation with tests, preparing automation workflows and keeping the boundary clear between real environments and abstracted learning or test environments.',
        constraints: [
          'The lab could not contain non-public network diagrams, device names, production device states or confidential operational details.',
          'Virtual scenarios had to answer relevant questions without recreating a production environment in full.',
          'Testability and documentability mattered more than maximum technical complexity.',
          'The environment should remain usable for repeatable experiments and not depend on implicit individual knowledge.',
        ],
        approach: [
          'Scenarios were selected by practical value: which operational question, design assumption or automation idea should become testable?',
          'Virtual network building blocks were combined so behavior and dependencies remain understandable.',
          'Documentation, test steps and automation ideas were considered together so the lab would become more than a technical playground.',
          'Production likeness stayed intentionally abstracted: enough realism for useful insight, but no disclosure of sensitive details.',
        ],
        solution: 'A virtual lab based on EVE-NG and GNS3 was built to model relevant scenarios in abstract form and enable experiments with design, documentation, configuration and automation.',
        impact: 'Technical assumptions could be tested in a more controlled way and documented workflows could be prepared more effectively.',
        result: 'Changes, documentation assumptions and automation ideas could be prepared much better. The lab made technical discussions more concrete, assumptions more testable and operational knowledge more explicit without exposing production details publicly.',
        lessons: [
          'A lab needs to answer the right operational and design questions, not perfectly replicate every physical component.',
          'Documentation becomes stronger when it is tied to testable assumptions and reproducible steps.',
          'Virtual scenarios help turn implicit operational knowledge into something visible and discussable.',
        ],
        notes: [
          'The lab is a place for controlled experiments: what happens when a workflow changes, how can a network structure be documented clearly, and which assumptions only become real once you test them?',
          'Its main value is repeatability. A strong lab makes technical discussions more concrete and lowers the threshold for validating new workflows.',
        ],
        confidentialNote: 'The lab is described without non-public network diagrams, device names or production device states.',
      },
    },
  };

  /* ------------------------------------------------------------------------
     Verified Legal Texts (from src/pages/impressum.astro & datenschutz.astro)
     ------------------------------------------------------------------------ */
  var LEGAL_SECTIONS = {
    imprint: {
      de: [
        {
          h: 'Angaben gemäß § 5 DDG',
          lines: ['Tedd Schreiner', 'Nordring 56', '59929 Brilon', 'Deutschland'],
        },
        {
          h: 'Kontakt',
          email: true,
          label: 'E-Mail: ',
        },
        {
          h: 'Verantwortlich für den Inhalt',
          p: 'Verantwortlich für journalistisch-redaktionelle Inhalte im Sinne von § 18 Abs. 2 MStV:',
          lines: ['Tedd Schreiner', 'Nordring 56', '59929 Brilon'],
        },
        {
          h: 'Verbraucherstreitbeilegung',
          p: 'Ich bin nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.',
        },
        {
          h: 'Haftung für Inhalte',
          p: 'Die Inhalte dieser Website wurden mit Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte kann ich jedoch keine Gewähr übernehmen. Gesetzliche Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen bleiben unberührt.',
        },
        {
          h: 'Haftung für Links',
          p: 'Diese Website enthält Links zu externen Websites Dritter, auf deren Inhalte ich keinen Einfluss habe. Für diese fremden Inhalte ist stets der jeweilige Anbieter oder Betreiber der verlinkten Seiten verantwortlich. Bei Bekanntwerden von Rechtsverletzungen entferne ich entsprechende Links.',
        },
        {
          h: 'Urheberrecht',
          p: 'Die auf dieser Website erstellten Inhalte und Werke unterliegen dem deutschen Urheberrecht. Beiträge Dritter werden als solche gekennzeichnet. Jede Verwertung außerhalb der Grenzen des Urheberrechts bedarf der vorherigen Zustimmung des jeweiligen Rechteinhabers.',
        },
      ],
      en: [
        {
          h: 'Provider Information',
          lines: ['Tedd Schreiner', 'Nordring 56', '59929 Brilon', 'Deutschland'],
        },
        {
          h: 'Contact',
          email: true,
          label: 'Email: ',
        },
        {
          h: 'Responsible for Content',
          p: 'Tedd Schreiner',
        },
        {
          h: 'Dispute Resolution',
          p: 'I am neither obliged nor willing to participate in dispute resolution proceedings before a consumer arbitration board.',
        },
        {
          h: 'Liability for Content',
          p: 'The contents of this website have been created with care. However, I cannot guarantee the accuracy, completeness or timeliness of the content.',
        },
        {
          h: 'Liability for Links',
          p: 'This website contains links to external third-party websites over whose contents I have no control. The respective provider or operator is always responsible for the content of the linked pages.',
        },
        {
          h: 'Copyright',
          p: 'The content and works created on this website are subject to German copyright law. Contributions by third parties are marked as such where applicable.',
        },
      ],
    },
    privacy: {
      de: [
        {
          h: 'Hinweis zu diesem Prototyp',
          p: 'In dieser statischen Prototyp-Ansicht werden keine externen Ressourcen, keine Tracking-Skripte und keine Analyse-Dienste geladen. Das Kontaktformular übermittelt keine Daten an einen Server; Einstellungen (Sprache, Farbschema, Cookie-Präferenz) werden ausschließlich lokal im Browser gespeichert.',
        },
        {
          h: 'Verantwortlicher',
          lines: ['Tedd Schreiner', 'Nordring 56', '59929 Brilon', 'Deutschland'],
          email: true,
          label: 'E-Mail: ',
        },
        {
          h: 'Grundsätze',
          p: 'Die produktive Website teddschreiner.de ist eine statische Website ohne externe Webfonts und ohne eingebettete Drittplattform-Inhalte. Eine statistische Auswertung erfolgt ausschließlich nach vorheriger ausdrücklicher Einwilligung über den Cookie-Hinweis.',
        },
        {
          h: 'Hosting und Serverlogs',
          p: 'Beim Aufruf der Website werden technisch notwendige Daten verarbeitet, damit die Seite an Ihr Endgerät ausgeliefert werden kann (insbesondere IP-Adresse, Datum und Uhrzeit, aufgerufene Datei, übertragene Datenmenge, Referrer-URL, Browser- und Betriebssysteminformationen). Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO.',
        },
        {
          h: 'Kontaktaufnahme',
          p: 'Wenn Sie per E-Mail Kontakt aufnehmen, werden die übermittelten Daten (E-Mail-Adresse, Nachrichteninhalt und freiwillige Angaben) zur Bearbeitung der Anfrage auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO (bzw. Art. 6 Abs. 1 lit. b DSGVO bei Vertragsanbahnung) verarbeitet. Die Daten werden nicht für Newsletter, Tracking oder Werbung verwendet.',
        },
        {
          h: 'Cookies und lokale Speicherung',
          p: 'Es werden technisch notwendige lokale Einstellungen gespeichert, insbesondere Ihre Cookie-Auswahl sowie Sprach- und Darstellungseinstellungen. Wenn Sie Statistik-Cookies ablehnen, werden keine Analytics-Skripte geladen und keine Statistik-Cookies gesetzt. Sie können Ihre Auswahl jederzeit über „Cookie-Einstellungen“ im Footer ändern oder widerrufen.',
        },
        {
          h: 'Empfänger und Speicherdauer',
          p: 'Personenbezogene Daten werden nicht an Dritte verkauft oder zu Werbezwecken weitergegeben und nur so lange gespeichert, wie es für die jeweiligen Zwecke erforderlich ist oder gesetzliche Aufbewahrungspflichten bestehen.',
        },
        {
          h: 'Ihre Rechte',
          p: 'Sie haben im Rahmen der gesetzlichen Voraussetzungen das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit, Widerspruch sowie Widerruf erteilter Einwilligungen mit Wirkung für die Zukunft und ein Beschwerderecht bei einer Datenschutzaufsichtsbehörde.',
        },
        {
          h: 'Stand',
          p: 'Juli 2026 (Datenschutztext aus dem Repository teddschreiner.de, ergänzt um den Prototyp-Hinweis).',
        },
      ],
      en: [
        {
          h: 'Prototype Notice',
          p: 'In this standalone prototype view no external resources, tracking scripts or analytics services are loaded. The contact form does not transmit data to any server; settings (language, color scheme, cookie preference) are stored strictly locally in your browser.',
        },
        {
          h: 'Controller',
          lines: ['Tedd Schreiner', 'Nordring 56', '59929 Brilon', 'Deutschland'],
          email: true,
          label: 'Email: ',
        },
        {
          h: 'General Principles',
          p: 'The production website teddschreiner.de is a static website without external webfonts or embedded third-party content. Any usage analytics are loaded only after explicit opt-in consent via the cookie prompt.',
        },
        {
          h: 'Hosting and Server Logs',
          p: 'When accessing the website, technically necessary data may be processed to deliver pages to your device, such as IP address, timestamp, requested file, transferred data volume, referrer URL, browser and operating system information (Art. 6(1)(f) GDPR).',
        },
        {
          h: 'Contact Requests',
          p: 'If you contact me by email, the data you provide (email address, message content and optional contact details) is processed solely to handle your inquiry and is never used for newsletters, tracking or advertising.',
        },
        {
          h: 'Cookies and Local Storage',
          p: 'Technically necessary local settings are stored in your browser, especially your cookie preference, language and theme selection. If you reject statistics cookies, no analytics scripts are loaded and no statistics cookies are set. You can revise your selection anytime via "Cookie Settings" in the footer.',
        },
        {
          h: 'Recipients and Retention Period',
          p: 'Personal data is not sold or shared for advertising purposes and is retained only for as long as required for the respective purpose or statutory obligations.',
        },
        {
          h: 'Your Rights',
          p: 'Subject to applicable legal requirements, you have the right to access, rectification, erasure, restriction of processing, data portability, objection, withdrawal of consent for the future, and lodging a complaint with a supervisory authority.',
        },
        {
          h: 'Status',
          p: 'July 2026 (Privacy text from the teddschreiner.de repository, amended with this prototype notice).',
        },
      ],
    },
  };

  /* ------------------------------------------------------------------------
     State
     ------------------------------------------------------------------------ */
  var state = {
    lang: storageGet(STORAGE_KEYS.lang) === 'en' ? 'en' : 'de',
    theme: storageGet(STORAGE_KEYS.theme), // 'light' | 'dark' | null (system)
    track: 'career',
    activeCaseId: null,
    activeLegalKey: null,
  };

  function getEffectiveTheme() {
    if (state.theme === 'dark' || state.theme === 'light') {
      return state.theme;
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function t(key) {
    var dict = COPY[state.lang] || COPY.de;
    return dict[key] !== undefined ? dict[key] : (COPY.de[key] || '');
  }

  /* ------------------------------------------------------------------------
     Toast Live Region
     ------------------------------------------------------------------------ */
  var toastTimer = null;
  function showToast(message) {
    var el = document.getElementById('live-toast');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.hidden = true;
    }, 3600);
  }

  /* ------------------------------------------------------------------------
     Theme Controller
     ------------------------------------------------------------------------ */
  function applyTheme() {
    var effective = getEffectiveTheme();
    if (state.theme === 'dark' || state.theme === 'light') {
      document.documentElement.setAttribute('data-theme', state.theme);
    } else {
      document.documentElement.removeAttribute('data-theme');
    }

    var btns = document.querySelectorAll('[data-theme-toggle]');
    btns.forEach(function (btn) {
      var isDark = effective === 'dark';
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', isDark ? t('theme_aria_to_light') : t('theme_aria_to_dark'));
      var label = btn.querySelector('.theme-label');
      if (label) {
        label.textContent = isDark ? t('theme_to_light') : t('theme_to_dark');
      }
      var sunIcon = btn.querySelector('[data-icon="sun"]');
      var moonIcon = btn.querySelector('[data-icon="moon"]');
      if (sunIcon) {
        if (isDark) sunIcon.removeAttribute('hidden');
        else sunIcon.setAttribute('hidden', '');
      }
      if (moonIcon) {
        if (isDark) moonIcon.setAttribute('hidden', '');
        else moonIcon.removeAttribute('hidden');
      }
    });
  }

  function toggleTheme() {
    var next = getEffectiveTheme() === 'dark' ? 'light' : 'dark';
    state.theme = next;
    storageSet(STORAGE_KEYS.theme, next);
    applyTheme();
  }

  /* ------------------------------------------------------------------------
     Language Controller
     ------------------------------------------------------------------------ */
  function applyLanguage() {
    document.documentElement.lang = state.lang;
    var pageType = document.body.getAttribute('data-page') || 'home';
    document.title = pageType === 'detail' ? t('page_title_detail') : t('page_title_home');

    var textNodes = document.querySelectorAll('[data-i18n]');
    textNodes.forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (key && COPY[state.lang][key] !== undefined) {
        el.textContent = COPY[state.lang][key];
      }
    });

    var attrNodes = document.querySelectorAll('[data-i18n-attr]');
    attrNodes.forEach(function (el) {
      var pairs = (el.getAttribute('data-i18n-attr') || '').split(';');
      pairs.forEach(function (pair) {
        var parts = pair.split(':');
        if (parts.length === 2) {
          var attrName = parts[0].trim();
          var key = parts[1].trim();
          if (attrName && key && COPY[state.lang][key] !== undefined) {
            el.setAttribute(attrName, COPY[state.lang][key]);
          }
        }
      });
    });

    document.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
      var btnLang = btn.getAttribute('data-lang-btn');
      btn.setAttribute('aria-pressed', String(btnLang === state.lang));
    });

    applyTheme();
    renderContactTrackUI();
    updateConsentStatusUI();

    if (state.activeCaseId) {
      var caseDialog = document.getElementById('case-dialog');
      if (caseDialog && caseDialog.open) {
        renderCaseDossier(state.activeCaseId);
      }
    }

    if (state.activeLegalKey) {
      var legalDialog = document.getElementById('legal-dialog');
      if (legalDialog && legalDialog.open) {
        renderLegalDialog(state.activeLegalKey);
      }
    }
  }

  function setLanguage(lang) {
    if (lang !== 'de' && lang !== 'en') return;
    state.lang = lang;
    storageSet(STORAGE_KEYS.lang, lang);
    applyLanguage();
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    var toggle = document.querySelector('[data-menu-toggle]');
    var drawer = document.getElementById('mobile-nav');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      drawer.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? t('menu_close') : t('menu_open'));
    }

    toggle.addEventListener('click', function () {
      setOpen(drawer.hidden);
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !drawer.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Filter Controls (Competencies on index.html & Career Timeline on detail.html)
     ------------------------------------------------------------------------ */
  function initFilterGroup(groupSelector, itemSelector, containerSelector) {
    var buttons = document.querySelectorAll(groupSelector);
    var items = document.querySelectorAll(itemSelector);
    var container = containerSelector ? document.querySelector(containerSelector) : null;
    if (!buttons.length || !items.length) return;

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var value = btn.getAttribute('data-filter') || 'all';
        buttons.forEach(function (other) {
          other.setAttribute('aria-pressed', String(other === btn));
        });
        if (container) {
          container.setAttribute('data-filtered', value);
        }
        items.forEach(function (item) {
          var groups = (item.getAttribute('data-groups') || '').split(/\s+/);
          var visible = value === 'all' || groups.indexOf(value) !== -1;
          item.hidden = !visible;
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Case Study Dossier Dialog (index.html)
     ------------------------------------------------------------------------ */
  function createEl(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderCaseDossier(caseId) {
    var entry = CASE_STUDIES[caseId];
    var dialog = document.getElementById('case-dialog');
    if (!entry || !dialog) return;

    var data = entry[state.lang] || entry.de;
    var kicker = dialog.querySelector('[data-modal-kicker]');
    var title = dialog.querySelector('[data-modal-title]');
    var body = dialog.querySelector('[data-modal-body]');
    var discussBtn = dialog.querySelector('[data-dossier-discuss]');

    if (kicker) kicker.textContent = entry.code + ' · ' + data.category + ' · ' + t('modal_dossier_kicker');
    if (title) title.textContent = data.title;

    if (body) {
      body.innerHTML = '';

      // Top tech meta bar
      var metaBar = createEl('div', 'dossier-meta-bar');
      var techUl = createEl('ul', 'tag-list');
      data.technologies.forEach(function (tech) {
        techUl.appendChild(createEl('li', 'tag', tech));
      });
      metaBar.appendChild(techUl);
      body.appendChild(metaBar);

      function addParagraphSection(headingKey, text) {
        var sec = createEl('section', 'modal-section');
        sec.appendChild(createEl('h3', '', t(headingKey)));
        sec.appendChild(createEl('p', '', text));
        body.appendChild(sec);
      }

      function addListSection(headingKey, items) {
        var sec = createEl('section', 'modal-section');
        sec.appendChild(createEl('h3', '', t(headingKey)));
        var ul = createEl('ul');
        items.forEach(function (item) {
          ul.appendChild(createEl('li', '', item));
        });
        sec.appendChild(ul);
        body.appendChild(sec);
      }

      addParagraphSection('dossier_sec_problem', data.problem);
      addParagraphSection('dossier_sec_context', data.context);
      addParagraphSection('dossier_sec_role', data.role);
      addListSection('dossier_sec_constraints', data.constraints);
      addListSection('dossier_sec_approach', data.approach);
      addParagraphSection('dossier_sec_solution', data.solution);

      var impactBox = createEl('div', 'case-impact');
      impactBox.appendChild(createEl('strong', '', t('dossier_sec_impact')));
      impactBox.appendChild(document.createTextNode(data.impact));
      body.appendChild(impactBox);

      addParagraphSection('dossier_sec_result', data.result);
      addListSection('dossier_sec_lessons', data.lessons);

      var notesSec = createEl('section', 'modal-section');
      notesSec.appendChild(createEl('h3', '', t('dossier_sec_notes')));
      data.notes.forEach(function (para) {
        notesSec.appendChild(createEl('p', '', para));
      });
      body.appendChild(notesSec);

      var confNote = createEl('p', 'prototype-note', t('dossier_sec_conf') + ': ' + data.confidentialNote);
      body.appendChild(confNote);
    }

    if (discussBtn) {
      discussBtn.textContent = t('modal_dossier_discuss');
      discussBtn.setAttribute('data-prefill-subject', data.title);
      discussBtn.setAttribute('data-prefill-area', entry.topicValue);
    }
  }

  function openDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    var closeBtn = dialog.querySelector('[data-modal-close]');
    if (closeBtn) closeBtn.focus();
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function') {
      if (dialog.open) dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
  }

  function initCaseDialogs() {
    var dialog = document.getElementById('case-dialog');
    if (!dialog) return;

    document.querySelectorAll('[data-open-case]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-open-case');
        state.activeCaseId = id;
        renderCaseDossier(id);
        openDialog(dialog);
      });
    });

    var discussBtn = dialog.querySelector('[data-dossier-discuss]');
    if (discussBtn) {
      discussBtn.addEventListener('click', function () {
        var preSubject = discussBtn.getAttribute('data-prefill-subject') || '';
        var preArea = discussBtn.getAttribute('data-prefill-area') || 'area_5';
        closeDialog(dialog);
        selectContactTrack('freelance', true, preSubject, preArea);
      });
    }

    bindModalDismiss(dialog);
  }

  /* ------------------------------------------------------------------------
     Legal Dialog (Impressum & Datenschutz on both pages)
     ------------------------------------------------------------------------ */
  function renderLegalDialog(key) {
    var dialog = document.getElementById('legal-dialog');
    if (!dialog || !LEGAL_SECTIONS[key]) return;

    var kicker = dialog.querySelector('[data-modal-kicker]');
    var title = dialog.querySelector('[data-modal-title]');
    var body = dialog.querySelector('[data-modal-body]');

    if (kicker) kicker.textContent = t('legal_kicker');
    if (title) title.textContent = key === 'imprint' ? t('imprint_title') : t('privacy_title');

    if (body) {
      body.innerHTML = '';
      var sections = LEGAL_SECTIONS[key][state.lang] || LEGAL_SECTIONS[key].de;
      sections.forEach(function (block) {
        var sec = createEl('section', 'modal-section');
        sec.appendChild(createEl('h3', '', block.h));
        if (block.p) {
          sec.appendChild(createEl('p', '', block.p));
        }
        if (block.lines) {
          var pLines = createEl('p');
          block.lines.forEach(function (line, idx) {
            if (idx > 0) pLines.appendChild(document.createElement('br'));
            pLines.appendChild(document.createTextNode(line));
          });
          if (block.email) {
            pLines.appendChild(document.createElement('br'));
            pLines.appendChild(document.createTextNode(block.label || ''));
            var aInline = createEl('a', '', SITE_EMAIL);
            aInline.href = 'mailto:' + SITE_EMAIL;
            pLines.appendChild(aInline);
          }
          sec.appendChild(pLines);
        } else if (block.email) {
          var pMail = createEl('p');
          pMail.appendChild(document.createTextNode(block.label || ''));
          var a = createEl('a', '', SITE_EMAIL);
          a.href = 'mailto:' + SITE_EMAIL;
          pMail.appendChild(a);
          sec.appendChild(pMail);
        }
        body.appendChild(sec);
      });
    }
  }

  function bindModalDismiss(dialog) {
    dialog.querySelectorAll('[data-modal-close]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeDialog(dialog);
      });
    });

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) {
        closeDialog(dialog);
      }
    });
  }

  function initLegalDialogs() {
    var dialog = document.getElementById('legal-dialog');
    if (!dialog) return;

    document.querySelectorAll('[data-open-legal]').forEach(function (trigger) {
      trigger.addEventListener('click', function (event) {
        event.preventDefault();
        var key = trigger.getAttribute('data-open-legal');
        state.activeLegalKey = key;
        renderLegalDialog(key);
        openDialog(dialog);
      });
    });

    bindModalDismiss(dialog);
  }

  /* ------------------------------------------------------------------------
     Opt-In Cookie Consent Banner (Zero Tracking, Equal Actions)
     ------------------------------------------------------------------------ */
  function readConsent() {
    var raw = storageGet(STORAGE_KEYS.consent);
    if (!raw) return null;
    try {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed.statistics === 'boolean') {
        return parsed;
      }
    } catch (e) {
      return null;
    }
    return null;
  }

  function writeConsent(statistics) {
    var payload = {
      necessary: true,
      statistics: Boolean(statistics),
      updatedAt: new Date().toISOString(),
    };
    storageSet(STORAGE_KEYS.consent, JSON.stringify(payload));
    return payload;
  }

  function updateConsentStatusUI() {
    var el = document.querySelector('[data-consent-status]');
    if (!el) return;
    var current = readConsent();
    if (!current) {
      el.textContent = t('consent_status_unset');
    } else if (current.statistics) {
      el.textContent = t('consent_status_all');
    } else {
      el.textContent = t('consent_status_essential');
    }
  }

  function initCookieConsent() {
    var banner = document.getElementById('consent-banner');
    if (!banner) return;

    var statCheckbox = banner.querySelector('[data-consent-statistics]');
    var btnAccept = banner.querySelector('[data-consent-accept]');
    var btnSave = banner.querySelector('[data-consent-save]');
    var btnReject = banner.querySelector('[data-consent-reject]');

    function showBanner() {
      var saved = readConsent();
      if (statCheckbox) {
        statCheckbox.checked = saved ? Boolean(saved.statistics) : false;
      }
      banner.hidden = false;
    }

    function commit(statistics) {
      writeConsent(statistics);
      banner.hidden = true;
      updateConsentStatusUI();
    }

    if (btnAccept) {
      btnAccept.addEventListener('click', function () {
        commit(true);
      });
    }
    if (btnSave) {
      btnSave.addEventListener('click', function () {
        commit(statCheckbox ? statCheckbox.checked : false);
      });
    }
    if (btnReject) {
      btnReject.addEventListener('click', function () {
        commit(false);
      });
    }

    document.querySelectorAll('[data-open-consent]').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        showBanner();
        if (btnSave) btnSave.focus();
      });
    });

    if (!readConsent()) {
      showBanner();
    } else {
      banner.hidden = true;
    }
    updateConsentStatusUI();
  }

  /* ------------------------------------------------------------------------
     Contact Studio & Track Switcher (index.html) + Copy Email (both pages)
     ------------------------------------------------------------------------ */
  function copyText(text, successMsg) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(
        function () {
          showToast(successMsg);
        },
        function () {
          fallbackCopy(text, successMsg);
        }
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(ok ? successMsg : t('copy_fallback'));
    } catch (e) {
      showToast(t('copy_fallback'));
    }
  }

  function renderContactTrackUI() {
    var checklist = document.getElementById('contact-checklist');
    var subjectInput = document.getElementById('contact-subject');
    var trackButtons = document.querySelectorAll('[data-track-tab]');

    trackButtons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-track-tab') === state.track));
    });

    if (checklist) {
      var items = (TRACK_CHECKLIST[state.lang] || TRACK_CHECKLIST.de)[state.track] || [];
      checklist.innerHTML = '';
      items.forEach(function (text) {
        checklist.appendChild(createEl('li', '', text));
      });
    }

    if (subjectInput) {
      subjectInput.placeholder =
        state.track === 'freelance' ? t('ph_subject_freelance') : t('ph_subject_career');
    }
  }

  function selectContactTrack(track, shouldScroll, prefillSubject, prefillAreaKey) {
    if (track === 'career' || track === 'freelance') {
      state.track = track;
      renderContactTrackUI();
    }

    var areaSelect = document.getElementById('contact-area');
    if (areaSelect && prefillAreaKey) {
      areaSelect.value = prefillAreaKey;
    }

    var subjectInput = document.getElementById('contact-subject');
    if (subjectInput && prefillSubject) {
      var prefix = state.lang === 'en' ? 'Inquiry: ' : 'Anfrage: ';
      subjectInput.value = prefix + prefillSubject;
    }

    if (shouldScroll) {
      var contactSection = document.getElementById('kontakt');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        var nameInput = document.getElementById('contact-name');
        if (nameInput) {
          window.setTimeout(function () {
            nameInput.focus({ preventScroll: true });
          }, 300);
        }
      }
    }
  }

  function initContactStudio() {
    // Email copy triggers on both pages
    document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        copyText(SITE_EMAIL, t('contact_copied'));
      });
    });

    // Track tabs inside form
    document.querySelectorAll('[data-track-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectContactTrack(btn.getAttribute('data-track-tab'), false);
      });
    });

    // Dual-path buttons that select track and scroll to #kontakt
    document.querySelectorAll('[data-select-track]').forEach(function (btn) {
      btn.addEventListener('click', function (event) {
        var targetTrack = btn.getAttribute('data-select-track');
        if (document.getElementById('contact-form')) {
          event.preventDefault();
          selectContactTrack(targetTrack, true);
        }
      });
    });

    // Check URL hash hint (e.g. index.html?track=freelance#kontakt)
    try {
      var params = new URLSearchParams(window.location.search);
      var qTrack = params.get('track');
      if (qTrack === 'career' || qTrack === 'freelance') {
        state.track = qTrack;
      }
    } catch (e) {
      // Ignore
    }

    var form = document.getElementById('contact-form');
    var feedback = document.getElementById('contact-feedback');
    if (!form || !feedback) return;

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var nameVal = (document.getElementById('contact-name').value || '').trim();
      var emailVal = (document.getElementById('contact-email').value || '').trim();
      var orgVal = (document.getElementById('contact-org').value || '').trim();
      var areaEl = document.getElementById('contact-area');
      var areaLabel = areaEl.options[areaEl.selectedIndex]
        ? areaEl.options[areaEl.selectedIndex].textContent
        : '';
      var subjectVal = (document.getElementById('contact-subject').value || '').trim();
      var msgVal = (document.getElementById('contact-message').value || '').trim();
      var privacyChecked = document.getElementById('contact-privacy').checked;

      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);

      feedback.innerHTML = '';
      feedback.hidden = false;

      if (!nameVal || !emailOk || !subjectVal || !msgVal || !privacyChecked) {
        feedback.className = 'form-feedback form-feedback--err';
        feedback.appendChild(createEl('p', '', t('form_err_required')));
        feedback.focus();
        return;
      }

      var trackLabel =
        state.track === 'freelance' ? t('track_btn_freelance') : t('track_btn_career');

      var draftText = [
        (state.lang === 'en' ? 'Track: ' : 'Kontext: ') + trackLabel,
        (state.lang === 'en' ? 'Topic: ' : 'Schwerpunkt: ') + areaLabel,
        (state.lang === 'en' ? 'Name: ' : 'Name: ') + nameVal,
        (state.lang === 'en' ? 'Email: ' : 'E-Mail: ') + emailVal,
        orgVal ? (state.lang === 'en' ? 'Organization: ' : 'Organisation: ') + orgVal : null,
        '',
        msgVal,
      ]
        .filter(function (line) {
          return line !== null;
        })
        .join('\n');

      feedback.className = 'form-feedback form-feedback--ok';
      feedback.appendChild(createEl('strong', '', t('form_ok_title')));
      feedback.appendChild(createEl('pre', '', draftText));

      var actionBar = createEl('div', 'btn-group');
      var mailtoLink = createEl('a', 'btn btn--primary btn--sm', t('form_ok_open_mail'));
      mailtoLink.href =
        'mailto:' +
        SITE_EMAIL +
        '?subject=' +
        encodeURIComponent('[' + trackLabel + '] ' + subjectVal) +
        '&body=' +
        encodeURIComponent(draftText);

      var copyBtn = createEl('button', 'btn btn--secondary btn--sm', t('form_ok_copy_draft'));
      copyBtn.type = 'button';
      copyBtn.addEventListener('click', function () {
        copyText(draftText, t('draft_copied'));
      });

      actionBar.appendChild(mailtoLink);
      actionBar.appendChild(copyBtn);
      feedback.appendChild(actionBar);
      feedback.focus();
    });

    form.addEventListener('reset', function () {
      feedback.hidden = true;
      feedback.innerHTML = '';
    });
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  function init() {
    // Language switcher bindings
    document.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setLanguage(btn.getAttribute('data-lang-btn'));
      });
    });

    // Theme switcher bindings
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', toggleTheme);
    });

    // Listen for OS color scheme change when user has not explicitly chosen
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function () {
        if (!state.theme) applyTheme();
      };
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', onChange);
      }
    }

    // Print button on detail.html
    document.querySelectorAll('[data-print-cv]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.print();
      });
    });

    initMobileNav();
    initFilterGroup('[data-skill-filter]', '[data-skill-card]', '#skill-grid');
    initFilterGroup('[data-cv-filter]', '[data-cv-item]', '#cv-ledger');
    initCaseDialogs();
    initLegalDialogs();
    initCookieConsent();
    initContactStudio();
    applyLanguage();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
