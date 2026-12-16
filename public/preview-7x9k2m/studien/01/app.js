(function () {
  'use strict';

  var KEYS = {
    theme: 'tedd_neon_extra_theme',
    lang: 'tedd_neon_extra_lang',
    consent: 'tedd_neon_extra_consent',
  };

  var I18N = {
    de: {
      page_title_home: 'Tedd Schreiner — DevOps Engineer für Cloud, Automatisierung & Netzwerkbetrieb',
      page_title_detail: 'Profil & Lebenslauf — Tedd Schreiner | DevOps Engineer',
      skip_content: 'Zum Hauptinhalt springen',
      brand_aria: 'Tedd Schreiner — Startseite',
      brand_role: 'DevOps · Automation',
      nav_aria: 'Hauptnavigation',
      nav_home: 'Überblick',
      nav_arch: 'Systemlogik',
      nav_cases: 'Fallstudien',
      nav_skills: 'Praxis',
      nav_cv: 'Profil & CV',
      nav_contact: 'Kontakt',
      lang_aria: 'Sprache wählen',
      theme_to_dark: 'Dunkel',
      theme_to_light: 'Hell',
      theme_aria_dark: 'Auf dunkles Farbschema umschalten',
      theme_aria_light: 'Auf helles Farbschema umschalten',
      menu_open: 'Menü öffnen',
      menu_close: 'Menü schließen',

      hero_role: 'DevOps Engineer · EOS Technology Solutions',
      hero_title: 'Systeme ordnen, Betrieb automatisieren.',
      hero_thesis: 'Cloud-Infrastruktur, Netzwerkdaten und Deployments, die im Alltag nachvollziehbar bleiben.',
      hero_summary: 'Seit 2015 an der Schnittstelle von Softwareentwicklung, Systemadministration und Betrieb — heute mit Schwerpunkt auf AWS Cloud, CI/CD, Kubernetes, Network Source of Truth, Ansible, ITSM und AI-gestützten Engineering-Workflows.',
      hero_cta_cv: 'Profil & CV öffnen',
      hero_cta_contact: 'Rolle oder Projekt anfragen',
      hero_a1_k: 'Aktuelle Station',
      hero_a1_v: 'DevOps Engineer · seit 09/2022 (Hamburg)',
      hero_a2_k: 'Basis & Qualifikation',
      hero_a2_v: 'IHK Fachinformatiker & IHK-Ausbilder (2022)',
      hero_a3_k: 'Zusammenarbeit',
      hero_a3_v: 'Festanstellung & fokussierte Projektmandate',
      hero_img_alt: 'Tedd Schreiner im Abendlicht auf einer Betontreppe mit Blick nach links',
      hero_cap_l: 'Tedd Schreiner · Brilon / Hamburg',

      dual_kicker: '01 · Zusammenarbeit',
      dual_title: 'Ein technisches Profil. Zwei Wege in den Betrieb.',
      dual_lead: 'Ob dauerhafte Verstärkung im Engineering-Team oder gezielte Unterstützung bei einem konkreten Engpass: Entscheidend sind nachvollziehbare Daten, prüfbare Abläufe und Lösungen, die im Betrieb gepflegt werden können.',
      career_kicker: 'Festanstellung',
      career_audience: 'Für Recruiter, Hiring Manager & Engineering Leads',
      career_title: 'Rollen an der Schnittstelle von Cloud, Plattform und Automatisierung.',
      career_copy: 'Geeignet für Positionen als DevOps, AWS Cloud, Platform, CI/CD, Infrastructure oder Network Automation Engineer — sowie AI-gestütztes Software Engineering mit Automatisierungsfokus.',
      career_p1: 'Verbindet eigenen Software-Hintergrund (PHP/Symfony, Python) mit Linux-, AWS- und Netzwerkbetrieb.',
      career_p2: 'Erfahrung in produktiver Betriebsmodernisierung, ITSM-Automatisierung und Ausbildungsbegleitung (IHK 2022).',
      career_p3: 'Fünf reale berufliche Stationen von 2015 bis heute vollständig im Profil-Dossier dokumentiert.',
      career_hint: 'Hilfreich beim Erstkontakt: Rollenprofil, Stack, Remote-/Hybrid-Regelung, Standort, Startzeitpunkt und Gehaltsrahmen.',
      career_cta_cv: 'Vollständigen CV lesen',
      career_cta_inquire: 'Rolle besprechen →',
      consult_kicker: 'Beratung & Projektmandate',
      consult_audience: 'Für Entscheider & technische Teams',
      consult_title: 'Wiederholbare Abläufe statt manueller Routine und verteilter Listen.',
      consult_copy: 'Pragmatische Mitarbeit dort, wo Datenmodelle, Release-Wege, ITSM-Schnittstellen oder wiederkehrende Betriebsänderungen verlässlicher strukturiert werden sollen.',
      consult_p1: 'Aufbau und Pflegekonzept für eine Network Source of Truth (i-doit oder NetBox) mit klarer Datenverantwortung.',
      consult_p2: 'Schrittweise Automatisierung mit Ansible, REST-APIs, Python/PowerShell und klaren Guardrails statt Big-Bang-Umstellung.',
      consult_p3: 'Testbare Annahmen in abstrahierten Labs sowie AI-gestützte Beschleunigung von Reviews und Developer Tooling.',
      consult_hint: 'Hilfreich beim Erstkontakt: Aufgabenstellung, Systemlandschaft, Vertragsart, Zeitrahmen und grober Budgetkorridor.',
      consult_cta_cases: 'Fallstudien prüfen',
      consult_cta_inquire: 'Projekt anfragen →',

      arch_kicker: '02 · Arbeits- & Systemlogik',
      arch_title: 'Vom Datenmodell zum geprüften Change.',
      arch_lead: 'Automatisierung verstärkt vorhandene Datenqualität — sie ersetzt keine Struktur. Die drei Fallstudien greifen deshalb als vierstufiger Ablauf ineinander: erst Ownership und Datenbasis klären, Annahmen risikofrei prüfen, dann in kleinen Schritten ausführen.',
      arch_hint: 'Stufe wählen für Eingabe, Prüfung & Ergebnis',
      svg_title: 'Vierstufiger Ablauf von Network Source of Truth über Lab und Ansible-Guardrails bis in den Betrieb',
      svg_desc: 'Diagramm mit vier verbundenen Stufen: 01 Strukturierte Datenbasis (i-doit/NetBox), 02 Virtuelles Lab (EVE-NG/GNS3), 03 Vorsichtige Ausführung mit Ansible und REST, 04 Nachvollziehbarer Betrieb mit Rückkopplung ins Datenmodell.',
      svg_feedback: 'RÜCKKOPPLUNG: BETRIEBSERFAHRUNG SCHÄRFT DATENMODELL, PFLEGEWEG & TESTS',
      svg_n1_k: '01 · SOURCE OF TRUTH',
      svg_n1_t: 'Datenmodell & Ownership',
      svg_n1_l1: 'Objekte · Beziehungen · Felder',
      svg_n2_k: '02 · VIRTUELLES LAB',
      svg_n2_t: 'Annahmen vorab prüfen',
      svg_n2_l1: 'Abstrahierte Szenarien & Tests',
      svg_n2_l2: 'EVE-NG · GNS3 · Doku',
      svg_n3_k: '03 · GUARDRAILS',
      svg_n3_t: 'Abfrage → Check → Change',
      svg_n3_l1: 'Kleine Playbooks · Vendor-aware',
      svg_n4_k: '04 · PRODUKTIVBETRIEB',
      svg_n4_t: 'Nachvollziehbarer Betrieb',
      svg_n4_l1: 'Wiederholbare Releases & ITSM',

      st1_num: '01 · Datenbasis (NSoT)',
      st1_title: 'Struktur vor Tooling',
      st1_desc: 'Geräte, Beziehungen, Betriebsnotizen und automatisierungsrelevante Felder sauber trennen und Pflegeverantwortung klären.',
      st1_io: 'i-doit / NetBox · REST-Schnittstelle',
      st2_num: '02 · Prüfraum (Lab)',
      st2_title: 'Annahmen kontrolliert testen',
      st2_desc: 'Designfragen, Abhängigkeiten und Automatisierungsideen abstrahiert nachbilden, bevor ein produktiver Ablauf entsteht.',
      st2_io: 'EVE-NG · GNS3 · Dokumentation',
      st3_num: '03 · Ausführung (Guardrails)',
      st3_title: 'Abfrage, Prüfung, kleiner Change',
      st3_desc: 'Inventareingaben plausibilisieren, Informationserhebung von Änderungen trennen und herstellerspezifisches Verhalten früh berücksichtigen.',
      st3_io: 'Ansible · YAML · Git · Aruba / HPE',
      st4_num: '04 · Betrieb & Rückfluss',
      st4_title: 'Stabiler, erklärbarer Alltag',
      st4_desc: 'Ergebnisse dokumentieren, in CI/CD- und ITSM-Workflows überführen und Erkenntnisse zurück in Datenmodell und Pflegeprozess geben.',
      st4_io: 'AWS · Linux · CI/CD · Jira SM',
      arch_lbl_in: 'Eingang & Ausgangslage',
      arch_lbl_check: 'Prüfschritt & Entscheidung',
      arch_lbl_out: 'Wirkung im Betrieb',

      cases_kicker: '03 · Anonymisierte Fallstudien',
      cases_title: 'Drei Praxisbeispiele aus Datenmodellierung, Automatisierung und Lab.',
      cases_lead: 'Ausgangslage, eigener Beitrag und Ergebnis stehen unmittelbar lesbar im Vordergrund. Sensible Betriebsdetails, produktive Netzstrukturen und interne Namen bleiben konsequent abstrahiert.',
      lbl_problem: 'Problem',
      lbl_role: 'Tedds Beitrag',
      lbl_result: 'Ergebnis',
      lbl_constraints: 'Randbedingungen & Vorgehen',
      lbl_lessons: 'Zentrale Learnings',
      btn_case_more: 'Randbedingungen & Learnings',
      btn_case_less: 'Details schließen',

      c1_cat: 'Network Automation',
      c1_title: 'Network Source of Truth mit i-doit',
      c1_desc: 'Strukturierte Netzwerkdaten als belastbare Grundlage für Inventar, Betrieb, Synchronisation und Automatisierung.',
      c1_problem: 'Netzwerkdaten lagen in verschiedenen Systemen, Exporten und Pflegekontexten. Für Betrieb, Dokumentation und Automatisierung fehlte eine zentrale, nachvollziehbare Sicht auf Geräte, Beziehungen und Verantwortlichkeiten.',
      c1_role: 'Fachliche Strukturierung des Datenmodells: Objekt- und Beziehungsmodelle ableiten, Datenqualität bewerten, Pflegeverantwortung verankern, REST-Schnittstellen einordnen und die Brücke zu späterer Automatisierung vorbereiten.',
      c1_result: 'Eine belastbarere Datenbasis für Dokumentation, Betrieb und nachgelagerte Automatisierungsschritte. Fachliche Zuständigkeiten wurden klarer und technische Annahmen verlässlicher prüfbar.',
      c1_note: 'Hinweis: Nicht öffentliche Namen, produktive Netzstrukturen und geschützte Betriebsinformationen wurden bewusst weggelassen.',
      c1_con1: 'Das Modell musste im laufenden Betrieb pflegbar bleiben — nicht nur für eine einmalige Migration.',
      c1_con2: 'Klare Trennung zwischen Geräteattribut, Beziehung, Betriebsnotiz und automatisierungsrelevantem Feld.',
      c1_con3: 'Automatisierung bewusst als nachgelagerter Schritt: erst Daten verstehen, dann Abläufe darauf aufbauen.',
      c1_les1: 'Eine Source of Truth ist zuerst ein belastbares Datenmodell und erst danach ein Tool.',
      c1_les2: 'Automatisierung verstärkt vorhandene Datenqualität; sie ersetzt keine Ownership für Felder und Pflegewege.',
      c1_les3: 'Pflegeprozesse müssen in den Betrieb passen, sonst veraltet selbst ein fachlich gutes Modell.',

      c2_cat: 'Automation',
      c2_title: 'Netzwerkautomatisierung mit Ansible',
      c2_desc: 'Wiederholbare Netzwerkänderungen und Abfragen mit Ansible, REST-Schnittstellen und validierten Inventardaten.',
      c2_problem: 'Manuelle Netzwerkänderungen und wiederkehrende Abfragen sind fehleranfällig, schwer vergleichbar und nur begrenzt nachvollziehbar — zugleich erfordern Netzwerkgeräte deutlich vorsichtigere Guardrails als Server.',
      c2_role: 'Strukturierung der Automatisierungslogik: Aufgaben in kleine, prüfbare Schritte zerlegen, Inventardaten als validierte Eingabe anbinden, REST- und Ansible-Abläufe lesbar halten und klare Guardrails definieren.',
      c2_result: 'Wiederkehrende Abfragen und Änderungen wurden in kleinere, standardisierte Schritte überführt, manuelle Wiederholung reduziert und die Nachvollziehbarkeit von Changes im Betrieb gestärkt.',
      c2_note: 'Hinweis: Konkrete Gerätedetails, nicht öffentliche Abläufe und produktive Änderungsinhalte sind abstrahiert.',
      c2_con1: 'Nachvollziehbare Trennung zwischen Informationserhebung (Abfrage), Vorabprüfung und eigentlicher Änderung.',
      c2_con2: 'Aufgaben nach Risiko und Wiederholbarkeit priorisiert — inkrementelles Wachstum ohne Big-Bang-Zwang.',
      c2_con3: 'Fehlerhafte Inventareingaben dürfen niemals stillschweigend in produktive Änderungen münden.',
      c2_les1: 'Netzwerkautomation braucht Validierung an Eingaben und erwarteten Zuständen, nicht nur ein ausführbares Playbook.',
      c2_les2: 'Vendor-Eigenheiten gehören früh ins Design, statt als schwer wartbare Sonderfälle zu wachsen.',
      c2_les3: 'Kleine, klar benannte Playbooks helfen dem Betrieb meist mehr als ein großer Alleskönner.',

      c3_cat: 'Infrastructure Lab',
      c3_title: 'Virtuelles Netzwerk-Lab',
      c3_desc: 'Kontrollierte virtuelle Netzwerkumgebung zum Testen relevanter Szenarien und Vorbereiten reproduzierbarer Abläufe.',
      c3_problem: 'Netzwerkentscheidungen lassen sich schwer risikobewusst vorbereiten, wenn Verhalten, Abhängigkeiten und Automatisierungsannahmen erst in produktionsnahen Umgebungen sichtbar werden.',
      c3_role: 'Aufbau und fachliche Einordnung des Labs mit EVE-NG und GNS3: Szenarien nach Betriebsfrage auswählen, virtuelle Bausteine strukturieren, Dokumentation mit Tests verbinden und abstrahierte Grenzen klar halten.',
      c3_result: 'Technische Diskussionen wurden konkreter, Dokumentations- und Automatisierungsannahmen wiederholbar testbar und implizites Betriebswissen expliziter zugänglich.',
      c3_note: 'Hinweis: Das Lab wird ohne nicht öffentliche Netzpläne, Gerätenamen oder produktive Gerätezustände beschrieben.',
      c3_con1: 'Testbarkeit und Dokumentierbarkeit hatten Vorrang vor maximaler technischer Komplexität.',
      c3_con2: 'Szenarien wurden bewusst abstrahiert: genug Realismus für Erkenntnisse, keine Offenlegung sensibler Details.',
      c3_con3: 'Wiederholbare Experimente statt Abhängigkeit von implizitem Einzelwissen.',
      c3_les1: 'Ein Lab muss die richtigen Betriebs- und Designfragen beantworten, nicht jede physische Komponente kopieren.',
      c3_les2: 'Dokumentation wird belastbarer, wenn sie direkt mit prüfbaren Annahmen und Schritten verbunden ist.',
      c3_les3: 'Virtuelle Szenarien machen implizites Betriebswissen sichtbar und im Team diskutierbar.',

      skills_kicker: '04 · Technische Schwerpunkte aus der Praxis',
      skills_title: 'Kompetenzen, die sich im Betrieb beweisen müssen.',
      skills_lead: 'Statt einzelner Werkzeuglisten zählt der Zusammenhang zwischen Plattform, Release-Fluss, Datenmodell und täglicher Wartbarkeit.',
      sk1_t: 'AWS Cloud & Infrastruktur',
      sk1_d: 'Aufbau und Betrieb von AWS-nahen und On-Premise-Systemen, Linux-Administration (AlmaLinux, Foreman) sowie containerisierten Umgebungen mit Fokus auf klare Betriebsfähigkeit.',
      sk2_t: 'CI/CD & Deployment-Workflows',
      sk2_d: 'Build-, Test- und Release-Abläufe von Development über Staging bis in die Produktion — mit nachvollziehbaren Übergängen zwischen Entwicklung und Betrieb.',
      sk3_t: 'ITSM & Prozessautomatisierung',
      sk3_d: 'Verbindung von Service Management, Monitoring und Skripting: wiederkehrende Aufgaben an der Schnittstelle aus ITSM, Endpoint-Management und Infrastruktur verlässlich automatisieren.',
      sk4_t: 'Network Automation & Source of Truth',
      sk4_d: 'Modellierung belastbarer Netzwerkdaten und IPAM-Grundlagen, vorsichtige Playbook-Ausführung mit Vorabprüfung und abstrahierte Testszenarien im virtuellen Lab.',
      sk5_t: 'AI-assisted Software Engineering',
      sk5_d: 'Pragmatischer Einsatz AI-gestützter Entwicklungs-, Analyse- und Review-Workflows zur Beschleunigung von Developer Tooling und Automatisierungsaufgaben — mit klarem Blick auf Prüfbarkeit.',

      exp_kicker: '05 · Werdegang-Auszug',
      exp_title: 'Von Softwareentwicklung über Systemadministration zu DevOps.',
      exp_cta_all: 'Alle 5 Stationen & Profil →',
      st_eos_period: '09/2022 – heute',
      badge_current: 'Aktuell',
      st_eos_sum: 'Aktuelle Rolle mit Schwerpunkt auf Netzwerkautomatisierung, Source-of-Truth-Daten, Linux-Automation und technischem Betrieb.',
      st_eos_h1: 'Netzwerkautomatisierung mit Ansible, REST und herstellerspezifischen Netzwerkplattformen.',
      st_eos_h2: 'Aufbau und Pflege einer Network Source of Truth mit i-doit als Grundlage für Betrieb, Dokumentation und Automatisierung.',
      st_eos_h3: 'Linux-Systemadministration und Automatisierung mit AlmaLinux, Foreman und Ansible sowie Virtual Network Lab (EVE-NG, GNS3).',
      st_eos_h3_a: 'Linux-Systemadministration und Automatisierung mit AlmaLinux, Foreman und Ansible.',
      st_eos_h4: 'Virtual Network Lab für Topologieverständnis, Tests und reproduzierbare Szenarien.',
      st_wg_role: 'IT-Systemadministrator',
      st_wg_sum: 'Breite Infrastrukturrolle in einem wachsenden Umfeld mit Fokus auf Modernisierung, ITSM, Monitoring und Automatisierung.',
      st_wg_h1: 'Modernisierung von Netzwerk-, Server-, Datenbank- und Monitoring-Systemen (PRTG, Graylog) sowie Einführung von Microsoft 365.',
      st_wg_h2: 'Automatisierung von ITSM-Abläufen mit Jira Service Management, PowerShell und CI-Workflows.',
      st_wg_h3: 'Aufbau von IPAM- und Automatisierungsgrundlagen mit NetBox, REST, Ansible und NAPALM.',
      st_wg_h1_full: 'Modernisierung von Netzwerk-, Server-, Datenbank- und Monitoring-Systemen.',
      st_wg_h2_full: 'Einführung von Microsoft 365 und Endpoint-Management-Prozessen.',
      st_wg_h3_full: 'Automatisierung von ITSM-Abläufen mit Jira Service Management, PowerShell und CI-Workflows.',
      st_wg_h4_full: 'Aufbau von IPAM- und Automatisierungsgrundlagen mit NetBox, REST, Ansible und NAPALM.',
      st_hs_sum: 'Verbindung aus Kampagnenautomation, Webprojekten und Verantwortung für On-Premise- sowie Cloud-Infrastruktur.',
      st_hs_h1: 'Automatisierte Auswertung von Kampagnen-KPIs mit Python und APIs.',
      st_hs_h2: 'Deployment-Prozesse für Landing Pages und Nischenseiten mit Ansible und Docker.',
      st_hs_h3: 'Betrieb von Cloud- und On-Premise-Systemen für interne und externe Webprojekte.',
      st_mc_role: 'Gründer und Softwareentwickler',
      st_mc_sum: 'Selbstständige Arbeit an Webprojekten, Linux-Systemen und automatisierten Entwicklungs- und Betriebsumgebungen.',
      st_mc_h1: 'Administration von Linux-Systemen und AWS-basierten Umgebungen.',
      st_mc_h2: 'Aufbau von Development-, Staging- und Produktionsabläufen mit Vagrant, Docker und Ansible.',
      st_mc_h3: 'Umsetzung eigener Kunden- und Produktprojekte als Gründer.',
      st_mb_sum: 'Entwicklung von Webanwendungen, Shop-Erweiterungen und Integrationen im angestellten E-Commerce-Umfeld.',
      st_mb_h1: 'Entwicklung von Webanwendungen, Shop-Erweiterungen und Integrationen.',
      st_mb_h2: 'Einsatz von PHP, Symfony und Magento in produktiven Shop-Projekten.',
      st_mb_h3: 'Mitwirkung an Development- und Staging-Umgebungen mit Vagrant und Docker.',
      exp_bridge_text: 'Frühere Stationen (HAMMELSPRUNG GmbH, Gründung maxconvert UG, MyBOOM Internet GmbH), IHK-Qualifikationen, Sprachen sowie das Ehrenamt beim DRK Dortmund sind vollständig auf der Profil- und CV-Seite dokumentiert.',
      exp_bridge_cta: 'Profil & vollständigen CV öffnen',

      contact_kicker: '06 · Kontakt & Einordnung',
      contact_title: 'Direkter Austausch zu Rollen, Projekten oder technischer Beratung.',
      btn_copy_email: 'E-Mail kopieren',
      copied_email: 'Adresse kopiert.',
      copied_draft: 'Entwurf in die Zwischenablage kopiert.',
      contact_local_note: 'Hinweis zur lokalen Funktion: Dieses Formular prüft Eingaben ausschließlich im Browser und bereitet einen strukturierten E-Mail-Entwurf (mailto / Zwischenablage) vor. Es findet kein Server-Versand und kein Tracking statt.',
      mode_group_aria: 'Anfrageart wählen',
      mode_career: 'Karriere / Festanstellung',
      mode_consulting: 'Beratung / Projekt',
      f_name: 'Name *',
      f_email: 'E-Mail *',
      f_org: 'Organisation (optional)',
      f_topic: 'Themenbereich',
      opt_t1: 'AWS Cloud & DevOps',
      opt_t2: 'CI/CD & Platform Engineering',
      opt_t3: 'Network Automation & NSoT',
      opt_t4: 'ITSM & Prozessautomation',
      opt_t5: 'AI-assisted Software Engineering',
      f_subject: 'Betreff *',
      f_message: 'Kurzbeschreibung *',
      f_privacy: 'Ich verstehe, dass meine Eingaben hier nur lokal zur Vorbereitung einer E-Mail-Anfrage genutzt werden.',
      f_privacy_link: 'Datenschutzhinweis',
      f_submit: 'Anfrage-Entwurf lokal prüfen',
      f_reset: 'Zurücksetzen',
      btn_open_mail: 'Im Mail-Programm öffnen',
      btn_copy_draft: 'Entwurf kopieren',
      err_name: 'Bitte geben Sie Ihren Namen ein.',
      err_email: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
      err_subject: 'Bitte nennen Sie einen kurzen Betreff.',
      err_message: 'Bitte ergänzen Sie eine kurze Beschreibung (mind. 15 Zeichen).',
      err_privacy: 'Bitte bestätigen Sie den Hinweis zur lokalen Verarbeitung.',
      status_err: 'Bitte prüfen Sie die markierten Felder — es wurde nichts übertragen.',
      status_ok: 'Anfrage-Entwurf lokal geprüft. Sie können ihn direkt im Mail-Programm öffnen oder kopieren (kein automatischer Versand).',

      cv_img_alt: 'Frontalportrait von Tedd Schreiner vor dunkler Metallfassade',
      cv_kicker: 'Lebenslauf & Technisches Profil',
      cv_title: 'Tedd Schreiner — Werdegang, Qualifikationen und Praxis.',
      cv_lead: 'Entwicklung, Systemadministration, Cloud-Betrieb und Automatisierung greifen hier ineinander: alle fünf beruflichen Stationen seit 2015, IHK-Zertifikate, Sprachen und das Ehrenamt beim DRK Dortmund im Überblick.',
      cv_cta_contact: 'Rolle oder Projekt anfragen',
      cv_cta_cases: 'Zu den 3 Fallstudien',
      cv_cta_print: 'CV drucken / PDF',
      cv_f1_k: 'Aktuelle Rolle',
      cv_f1_v: 'DevOps Engineer · EOS Technology Solutions',
      cv_f2_k: 'Berufspraxis',
      cv_f2_v: '5 Stationen · seit 07/2015',
      cv_f3_k: 'Ausbildung & Eignung',
      cv_f3_v: 'IHK Fachinformatiker & Ausbilder (2022)',
      cv_f4_k: 'Sprachen',
      cv_f4_v: 'Deutsch (Muttersprache) · Englisch',
      edu_title: 'Ausbildung & IHK-Zertifikate',
      edu_2_t: 'IHK-zertifizierter Ausbilder für Fachinformatiker Systemintegration',
      edu_1_t: 'IHK-zertifizierter Fachinformatiker für Anwendungsentwicklung',
      lang_panel_title: 'Sprachen',
      lang_de_n: 'Deutsch',
      lang_de_l: 'Muttersprache',
      lang_en_n: 'Englisch',
      lang_en_l: 'Verhandlungssicher',
      roles_panel_title: 'Passende Rollen',
      role_ai: 'AI Software Engineer (Automation)',
      quick_contact_title: 'Direktkontakt & Profile',
      cv_s1_kicker: '01 · Berufserfahrung (2015 – heute)',
      cv_s1_title: 'Alle fünf Stationen in umgekehrt chronologischer Folge.',
      cv_s1_lead: 'Vom Einstieg in der Web- und E-Commerce-Entwicklung über eigene Gründung und breite Systemadministration bis zu DevOps, Network Source of Truth und Automatisierung.',
      cv_filter_aria: 'Stationen nach Schwerpunkt filtern',
      flt_all: 'Alle Stationen (5)',
      flt_devops: 'DevOps & Automation',
      flt_infra: 'Infrastruktur & ITSM',
      flt_dev: 'Entwicklung & Gründung',
      pr_kicker: '02 · Arbeitsweise & Hintergrund',
      pr_title: 'Systeme als nachvollziehbare Abläufe gestalten — nicht nur verwalten.',
      pr_lead: 'Der Weg aus der Anwendungsentwicklung in Infrastruktur und DevOps prägt den Blick auf jedes System: Entscheidend ist nicht das einzelne Tool, sondern ob Daten, Änderungen und Entscheidungen im Team erklärbar bleiben.',
      pr_1_t: 'Datenmodell vor Automatisierung',
      pr_1_d: 'Automatisierung verstärkt vorhandene Datenqualität. Deshalb stehen klare Objektmodelle, Pflegewege und fachliche Ownership immer vor dem ersten Playbook.',
      pr_2_t: 'Kleine, prüfbare Schritte',
      pr_2_d: 'Statt unüberschaubarer Alleskönner sorgen kleine Playbooks, klare Trennung von Abfrage und Change sowie Vorabprüfungen für Sicherheit im operativen Alltag.',
      pr_3_t: 'Wartbarkeit im Alltag',
      pr_3_d: 'Ob Cloud-Plattform, CI/CD-Pipeline, ITSM-Prozess oder AI-gestützter Workflow: Gute Lösungen bleiben lesbar, dokumentiert und im laufenden Betrieb pflegbar.',
      drk_kicker: '03 · Ehrenamtliches Engagement',
      drk_title: 'Ehrenamt beim DRK Dortmund',
      drk_p1: 'Neben meiner technischen Arbeit engagiere ich mich seit Juni 2025 freiwillig beim Deutschen Roten Kreuz in Dortmund. Seit Dezember 2025 bin ich als Sanitätshelfer aktiv und unterstütze Sanitätsdienste bei Fußballspielen, Festivals und Konzerten.',
      drk_p2: 'Dabei geht es um Teamarbeit, ruhige Entscheidungen und praktische Hilfe vor Ort, wenn viele Dinge gleichzeitig passieren.',
      drk_f1_k: 'Organisation',
      drk_f2_k: 'Aktiv seit',
      drk_f2_v: 'Juni 2025',
      drk_f3_k: 'Qualifikation',
      drk_f3_v: 'Sanitätshelfer seit Dezember 2025',
      drk_img_alt: 'Tedd Schreiner in DRK-Einsatzkleidung vor einem Einsatzfahrzeug des Deutschen Roten Kreuzes',
      cv_next_kicker: '04 · Nächster Schritt',
      cv_next_title: 'Fallstudien ansehen oder direkt Kontakt aufnehmen.',
      cv_next_copy: 'Für eine schnelle Einschätzung helfen Rollenprofil oder Aufgabenstellung, Tech Stack, Remote-/Hybrid-Regelung, Standort, Startzeitpunkt und Gehalts- oder Budgetrahmen.',
      cv_next_cta1: 'Anfrage vorbereiten',
      cv_next_cta2: 'Zur Startseite & Fallstudien',

      footer_bio: 'DevOps Engineer für AWS Cloud, CI/CD, Kubernetes, Netzwerkautomatisierung (NSoT, Ansible) und AI-assisted Software Engineering.',
      foot_nav: 'Navigation',
      foot_profiles: 'Kontakt & Profile',
      foot_legal: 'Rechtliches & Privatsphäre',
      legal_imprint: 'Impressum',
      legal_privacy: 'Datenschutz',
      legal_privacy_full: 'Datenschutzerklärung',
      legal_cookies: 'Cookie-Einstellungen',
      foot_copy: '© 2026 Tedd Schreiner · Lokale statische Ansicht ohne externes Tracking',
      consent_sum_open: 'Cookie-Status: Auswahl offen',
      consent_sum_declined: 'Cookie-Status: nur erforderlich (Statistik abgelehnt)',
      consent_sum_accepted: 'Cookie-Status: erforderlich + Statistik lokal erlaubt',

      c_title: 'Cookie-Einstellungen',
      c_privacy_link: 'Datenschutz',
      c_copy: 'Notwendige lokale Einstellungen speichern Sprache, Farbschema und Auswahl. Optionale Statistik bleibt ohne Einwilligung deaktiviert (kein externes Tracking).',
      c_nec_t: 'Erforderlich (aktiv)',
      c_opt_t: 'Statistik (optional)',
      c_btn_accept: 'Akzeptieren',
      c_btn_save: 'Auswahl speichern',
      c_btn_decline: 'Ablehnen',
      btn_close: 'Schließen',
      imp_h1: 'Angaben gemäß § 5 DDG',
      imp_country: 'Deutschland',
      imp_h2: 'Kontakt',
      imp_h3: 'Verantwortlich für den Inhalt',
      imp_p3: 'Verantwortlich für journalistisch-redaktionelle Inhalte im Sinne von § 18 Abs. 2 MStV: Tedd Schreiner, Nordring 56, 59929 Brilon.',
      imp_h4: 'Verbraucherstreitbeilegung',
      imp_p4: 'Ich bin nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.',
      imp_h5: 'Haftung für Inhalte & Links',
      imp_p5: 'Die Inhalte dieser Website wurden mit Sorgfalt erstellt; für Richtigkeit, Vollständigkeit und Aktualität kann keine Gewähr übernommen werden. Für Inhalte externer verlinkter Seiten sind ausschließlich deren Betreiber verantwortlich.',
      priv_local_note: 'Lokale Ansicht: Diese statischen Dateien arbeiten vollständig ohne externe Skripte, ohne Webfont-CDNs, ohne Analytics-Übertragung und ohne Server-Formularversand. Einstellungen werden nur lokal im Browser gespeichert (Namensraum tedd_neon_extra_*).',
      priv_h1: 'Verantwortlicher',
      priv_h2: 'Grundsätze & lokale Speicherung',
      priv_p2: 'Gespeichert werden technisch notwendige Präferenzen für Sprachwahl, Hell-/Dunkelmodus sowie Ihre Cookie-Entscheidung. Optionale Statistik-Cookies werden ohne ausdrückliche Einwilligung nicht aktiviert; Ihre Auswahl können Sie jederzeit im Footer unter „Cookie-Einstellungen“ ändern oder widerrufen.',
      priv_h3: 'Kontaktaufnahme',
      priv_p3: 'Bei direktem E-Mail-Kontakt werden die übermittelten Angaben zur Bearbeitung der Anfrage verarbeitet (Art. 6 Abs. 1 lit. f bzw. lit. b DSGVO). Im lokalen Anfrage-Entwurf findet kein automatischer Versand statt.',
      priv_h4: 'Ihre Rechte',
      priv_p4: 'Sie haben im Rahmen der gesetzlichen Vorgaben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit, Widerspruch sowie Widerruf einer Einwilligung mit Wirkung für die Zukunft und Beschwerde bei einer Aufsichtsbehörde.',
    },

    en: {
      page_title_home: 'Tedd Schreiner — DevOps Engineer for Cloud, Automation & Network Operations',
      page_title_detail: 'Profile & CV — Tedd Schreiner | DevOps Engineer',
      skip_content: 'Skip to main content',
      brand_aria: 'Tedd Schreiner — Home',
      brand_role: 'DevOps · Automation',
      nav_aria: 'Primary navigation',
      nav_home: 'Overview',
      nav_arch: 'System logic',
      nav_cases: 'Case studies',
      nav_skills: 'Practice',
      nav_cv: 'Profile & CV',
      nav_contact: 'Contact',
      lang_aria: 'Select language',
      theme_to_dark: 'Dark',
      theme_to_light: 'Light',
      theme_aria_dark: 'Switch to dark color scheme',
      theme_aria_light: 'Switch to light color scheme',
      menu_open: 'Open menu',
      menu_close: 'Close menu',

      hero_role: 'DevOps Engineer · EOS Technology Solutions',
      hero_title: 'Structure systems, automate operations.',
      hero_thesis: 'Cloud infrastructure, network data and deployments built to stay clear in daily operations.',
      hero_summary: 'Working at the intersection of software development, systems administration and operations since 2015 — focused today on AWS Cloud, CI/CD, Kubernetes, Network Source of Truth, Ansible, ITSM and AI-assisted engineering workflows.',
      hero_cta_cv: 'Open Profile & CV',
      hero_cta_contact: 'Discuss a role or project',
      hero_a1_k: 'Current role',
      hero_a1_v: 'DevOps Engineer · since 09/2022 (Hamburg)',
      hero_a2_k: 'Qualifications',
      hero_a2_v: 'Certified IT Specialist & IHK Trainer (2022)',
      hero_a3_k: 'Engagement',
      hero_a3_v: 'Full-time roles & focused consulting',
      hero_img_alt: 'Tedd Schreiner in late afternoon light on concrete steps, looking left',
      hero_cap_l: 'Tedd Schreiner · Brilon / Hamburg',

      dual_kicker: '01 · Collaboration',
      dual_title: 'One engineering profile. Two ways to work together.',
      dual_lead: 'Whether strengthening an engineering team long-term or solving a concrete operational bottleneck, the foundation stays the same: reliable data, verifiable changes and workflows teams can maintain.',
      career_kicker: 'Permanent roles',
      career_audience: 'For recruiters, hiring managers & engineering leads',
      career_title: 'Roles bridging cloud infrastructure, platforms and automation.',
      career_copy: 'Well-matched for DevOps, AWS Cloud, Platform, CI/CD, Infrastructure or Network Automation Engineer roles — as well as AI-assisted software engineering with an automation focus.',
      career_p1: 'Combines a software engineering background (PHP/Symfony, Python) with Linux, AWS and network operations.',
      career_p2: 'Proven track record in infrastructure modernization, ITSM workflow automation and certified IT training (IHK 2022).',
      career_p3: 'All five career stations from 2015 to today documented clearly in the full Profile & CV dossier.',
      career_hint: 'Helpful for quick alignment: role profile, tech stack, remote/hybrid setup, location, start date and salary range.',
      career_cta_cv: 'Read full CV',
      career_cta_inquire: 'Discuss a role →',
      consult_kicker: 'Consulting & project mandates',
      consult_audience: 'For decision-makers & technical teams',
      consult_title: 'Repeatable workflows instead of manual routine and scattered lists.',
      consult_copy: 'Focused hands-on support where inventory data, release pipelines, ITSM interfaces or recurring operational changes need clear structure.',
      consult_p1: 'Design and maintenance ownership for a Network Source of Truth (i-doit or NetBox) that stays accurate in daily use.',
      consult_p2: 'Incremental automation with Ansible, REST APIs, Python/PowerShell and deliberate guardrails instead of risky rewrites.',
      consult_p3: 'Testable assumptions in abstracted virtual labs plus pragmatic AI-assisted code reviews and developer tooling.',
      consult_hint: 'Helpful for quick alignment: scope, current stack, contract model, timeline and rough budget range.',
      consult_cta_cases: 'Inspect case studies',
      consult_cta_inquire: 'Start project inquiry →',

      arch_kicker: '02 · Engineering & System Logic',
      arch_title: 'From structured data to verified change.',
      arch_lead: 'Automation amplifies existing data quality — it cannot replace structure. The three case studies interlock as a four-stage loop: clarify data ownership first, validate assumptions safely in a lab, then execute small guarded changes.',
      arch_hint: 'Select a stage to inspect input, check & outcome',
      svg_title: 'Four-stage workflow from Network Source of Truth through virtual lab and Ansible guardrails into daily operations',
      svg_desc: 'Diagram showing four connected stages: 01 Structured data model (i-doit/NetBox), 02 Virtual lab (EVE-NG/GNS3), 03 Guarded execution with Ansible and REST, 04 Traceable operations feeding insights back to the data model.',
      svg_feedback: 'FEEDBACK LOOP: OPERATIONAL INSIGHT REFINES DATA MODEL, OWNERSHIP & LAB TESTS',
      svg_n1_k: '01 · SOURCE OF TRUTH',
      svg_n1_t: 'Data Model & Ownership',
      svg_n1_l1: 'Objects · Relations · Fields',
      svg_n2_k: '02 · VIRTUAL LAB',
      svg_n2_t: 'Validate Assumptions',
      svg_n2_l1: 'Abstracted Scenarios & Tests',
      svg_n2_l2: 'EVE-NG · GNS3 · Docs',
      svg_n3_k: '03 · GUARDRAILS',
      svg_n3_t: 'Query → Check → Change',
      svg_n3_l1: 'Small Playbooks · Vendor-aware',
      svg_n4_k: '04 · OPERATIONS',
      svg_n4_t: 'Traceable Operations',
      svg_n4_l1: 'Repeatable Releases & ITSM',

      st1_num: '01 · Data Foundation (NSoT)',
      st1_title: 'Structure before tooling',
      st1_desc: 'Separate devices, relationships, operational notes and automation attributes cleanly while assigning clear ownership.',
      st1_io: 'i-doit / NetBox · REST API',
      st2_num: '02 · Validation Space (Lab)',
      st2_title: 'Test assumptions safely',
      st2_desc: 'Model design questions, dependencies and automation flows in abstracted virtual scenarios before touching production.',
      st2_io: 'EVE-NG · GNS3 · Documentation',
      st3_num: '03 · Execution (Guardrails)',
      st3_title: 'Query, pre-check, small change',
      st3_desc: 'Verify inventory inputs, strictly separate read queries from state changes and handle vendor specifics up front.',
      st3_io: 'Ansible · YAML · Git · Aruba / HPE',
      st4_num: '04 · Operations & Feedback',
      st4_title: 'Maintainable day-to-day flow',
      st4_desc: 'Document results, connect CI/CD and ITSM workflows, and feed operational learning back into the data model.',
      st4_io: 'AWS · Linux · CI/CD · Jira SM',
      arch_lbl_in: 'Input & starting point',
      arch_lbl_check: 'Validation & decision',
      arch_lbl_out: 'Operational impact',

      cases_kicker: '03 · Anonymized Case Studies',
      cases_title: 'Three projects across data modeling, automation and virtual labs.',
      cases_lead: 'Problem, Tedd’s own contribution and result are immediately readable upfront. Sensitive operational details, production topologies and internal names remain intentionally abstracted.',
      lbl_problem: 'Problem',
      lbl_role: 'Tedd’s contribution',
      lbl_result: 'Result',
      lbl_constraints: 'Constraints & approach',
      lbl_lessons: 'Key lessons',
      btn_case_more: 'Constraints & lessons',
      btn_case_less: 'Hide details',

      c1_cat: 'Network Automation',
      c1_title: 'Network Source of Truth with i-doit',
      c1_desc: 'Structured network data as a reliable foundation for inventory, operations, synchronization and automation.',
      c1_problem: 'Network data was spread across separate systems, exports and maintenance contexts. Operations, documentation and automation lacked one traceable view of devices, relationships and ownership.',
      c1_role: 'Structured the conceptual network data model: derived object and relationship schemas, assessed data quality, established maintenance ownership, classified REST interfaces and prepared the bridge toward downstream automation.',
      c1_result: 'Created a more dependable data foundation for documentation, operations and later automation steps. Ownership became clearer and technical assumptions far easier to verify.',
      c1_note: 'Note: Non-public names, production network structures and protected operational details were intentionally omitted.',
      c1_con1: 'The model had to stay maintainable in daily operations — not merely work for a one-off import.',
      c1_con2: 'Clear separation between device attributes, relationships, operational notes and automation fields.',
      c1_con3: 'Automation deliberately treated as a downstream step: understand data first, then build flows on top.',
      c1_les1: 'A Source of Truth is first a dependable data model and only secondarily a tool.',
      c1_les2: 'Automation amplifies existing data quality; it never replaces ownership for fields and maintenance paths.',
      c1_les3: 'Maintenance workflows must fit real operations, otherwise even a strong model quickly goes stale.',

      c2_cat: 'Automation',
      c2_title: 'Network Automation with Ansible',
      c2_desc: 'Repeatable network changes and queries using Ansible, REST interfaces and validated inventory data.',
      c2_problem: 'Manual network changes and recurring queries are error-prone, hard to compare and only partly traceable — while network hardware behaves differently from servers and requires stricter guardrails.',
      c2_role: 'Structured the automation logic: split recurring tasks into small verifiable steps, connected validated inventory inputs, kept REST and Ansible flows readable and established explicit guardrails.',
      c2_result: 'Recurring queries and changes were moved into smaller, standardized automation steps, reducing manual repetition and strengthening change traceability in operations.',
      c2_note: 'Note: Specific device details, non-public workflows and production change payloads are abstracted.',
      c2_con1: 'Traceable separation between read-only information gathering, pre-checks and state-changing execution.',
      c2_con2: 'Prioritized tasks by risk and repeatability — incremental adoption without forcing a big-bang rewrite.',
      c2_con3: 'Plausibility checks on inventory data so invalid inputs never silently turn into production changes.',
      c2_les1: 'Network automation requires validation on inputs and expected states, not just an executable playbook.',
      c2_les2: 'Vendor-specific behavior belongs in the design early so it does not turn into brittle edge cases.',
      c2_les3: 'Small, clearly named playbooks deliver more operational safety than a single all-in-one script.',

      c3_cat: 'Infrastructure Lab',
      c3_title: 'Virtual Network Lab',
      c3_desc: 'Controlled virtual network environment for validating relevant scenarios and preparing repeatable workflows.',
      c3_problem: 'Network decisions are difficult to prepare safely when behavior, dependencies and automation assumptions only surface in production-like environments.',
      c3_role: 'Built and framed the virtual lab with EVE-NG and GNS3: selected high-value operational scenarios, structured virtual components, linked documentation with testable steps and kept sensitive production boundaries clear.',
      c3_result: 'Technical discussions became more concrete, documentation and automation assumptions became repeatable to test, and implicit operational knowledge became explicit.',
      c3_note: 'Note: Described without non-public network diagrams, device names or production device states.',
      c3_con1: 'Testability and clear documentation took priority over maximum technical complexity.',
      c3_con2: 'Scenarios stayed intentionally abstracted: realistic enough for insight without disclosing sensitive data.',
      c3_con3: 'Repeatable experiments instead of relying on implicit knowledge held by individuals.',
      c3_les1: 'A lab should answer the right operational and design questions, not copy every physical component.',
      c3_les2: 'Documentation gets stronger when tied directly to verifiable assumptions and reproducible steps.',
      c3_les3: 'Virtual scenarios turn implicit operational experience into something visible and discussable.',

      skills_kicker: '04 · Technical Practice',
      skills_title: 'Capabilities grounded in day-to-day operations.',
      skills_lead: 'Rather than isolated tool checklists, what matters is how platforms, delivery flows, structured data and maintainability fit together.',
      sk1_t: 'AWS Cloud & Infrastructure',
      sk1_d: 'Building and operating AWS-focused and on-premise environments, Linux automation (AlmaLinux, Foreman) and containerized workloads designed for operability.',
      sk2_t: 'CI/CD & Deployment Workflows',
      sk2_d: 'Build, test and release flows from development through staging to production — with traceable handoffs into operations.',
      sk3_t: 'ITSM & Process Automation',
      sk3_d: 'Connecting service management, monitoring and scripting to automate recurring tasks across ITSM, endpoints and infrastructure.',
      sk4_t: 'Network Automation & Source of Truth',
      sk4_d: 'Modeling reliable network data and IPAM foundations, cautious playbook execution with pre-checks and abstracted virtual lab validation.',
      sk5_t: 'AI-assisted Software Engineering',
      sk5_d: 'Pragmatic use of AI-assisted development, technical analysis and code review workflows to accelerate developer tooling while keeping output verifiable.',

      exp_kicker: '05 · Career Snapshot',
      exp_title: 'From software engineering through systems administration to DevOps.',
      exp_cta_all: 'All 5 roles & full profile →',
      st_eos_period: '09/2022 – present',
      badge_current: 'Current',
      st_eos_sum: 'Current role focused on network automation, source-of-truth data, Linux automation and operational engineering.',
      st_eos_h1: 'Network automation with Ansible, REST and vendor-specific network platforms.',
      st_eos_h2: 'Building and maintaining a Network Source of Truth with i-doit as a foundation for operations, documentation and automation.',
      st_eos_h3: 'Linux administration and automation with AlmaLinux, Foreman and Ansible plus virtual network lab (EVE-NG, GNS3).',
      st_eos_h3_a: 'Linux system administration and automation with AlmaLinux, Foreman and Ansible.',
      st_eos_h4: 'Virtual network lab for topology understanding, testing and reproducible scenarios.',
      st_wg_role: 'IT Systems Administrator',
      st_wg_sum: 'Broad infrastructure role in a growing environment focused on modernization, ITSM, monitoring and automation.',
      st_wg_h1: 'Modernization of network, server, database and monitoring systems (PRTG, Graylog) and Microsoft 365 rollout.',
      st_wg_h2: 'Automation of ITSM workflows with Jira Service Management, PowerShell and CI workflows.',
      st_wg_h3: 'Building IPAM and automation foundations with NetBox, REST, Ansible and NAPALM.',
      st_wg_h1_full: 'Modernization of network, server, database and monitoring systems.',
      st_wg_h2_full: 'Introduction of Microsoft 365 and endpoint management processes.',
      st_wg_h3_full: 'Automation of ITSM workflows with Jira Service Management, PowerShell and CI workflows.',
      st_wg_h4_full: 'Building IPAM and automation foundations with NetBox, REST, Ansible and NAPALM.',
      st_hs_sum: 'Combination of campaign automation, web projects and responsibility for on-premise and cloud infrastructure.',
      st_hs_h1: 'Automated evaluation of campaign KPIs with Python and APIs.',
      st_hs_h2: 'Deployment workflows for landing pages and niche sites with Ansible and Docker.',
      st_hs_h3: 'Operating cloud and on-premise systems for internal and external web projects.',
      st_mc_role: 'Founder and Software Developer',
      st_mc_sum: 'Independent work on web projects, Linux systems and automated development and operations environments.',
      st_mc_h1: 'Administration of Linux systems and AWS-based environments.',
      st_mc_h2: 'Building development, staging and production workflows with Vagrant, Docker and Ansible.',
      st_mc_h3: 'Implementing client and product projects as founder.',
      st_mb_sum: 'Development of web applications, shop extensions and integrations in an employed e-commerce environment.',
      st_mb_h1: 'Development of web applications, shop extensions and integrations.',
      st_mb_h2: 'Use of PHP, Symfony and Magento in production shop projects.',
      st_mb_h3: 'Contribution to development and staging environments with Vagrant and Docker.',
      exp_bridge_text: 'Earlier stations (HAMMELSPRUNG GmbH, founder at maxconvert UG, MyBOOM Internet GmbH), IHK certifications, languages and DRK Dortmund volunteering are documented in full on the Profile & CV page.',
      exp_bridge_cta: 'Open Profile & full CV',

      contact_kicker: '06 · Contact & Alignment',
      contact_title: 'Direct conversation about roles, projects or technical consulting.',
      btn_copy_email: 'Copy email',
      copied_email: 'Address copied.',
      copied_draft: 'Draft copied to clipboard.',
      contact_local_note: 'Local prototype notice: This form validates input solely in your browser and prepares a structured email draft (mailto / clipboard). No server transmission or tracking takes place.',
      mode_group_aria: 'Select inquiry type',
      mode_career: 'Career / Permanent Role',
      mode_consulting: 'Consulting / Project',
      f_name: 'Name *',
      f_email: 'Email *',
      f_org: 'Organization (optional)',
      f_topic: 'Focus area',
      opt_t1: 'AWS Cloud & DevOps',
      opt_t2: 'CI/CD & Platform Engineering',
      opt_t3: 'Network Automation & NSoT',
      opt_t4: 'ITSM & Process Automation',
      opt_t5: 'AI-assisted Software Engineering',
      f_subject: 'Subject *',
      f_message: 'Brief context *',
      f_privacy: 'I understand my inputs here are used locally only to prepare an email inquiry draft.',
      f_privacy_link: 'Privacy notice',
      f_submit: 'Validate draft locally',
      f_reset: 'Reset',
      btn_open_mail: 'Open in email client',
      btn_copy_draft: 'Copy draft',
      err_name: 'Please enter your name.',
      err_email: 'Please enter a valid email address.',
      err_subject: 'Please enter a brief subject.',
      err_message: 'Please provide a brief description (at least 15 characters).',
      err_privacy: 'Please confirm the local processing notice.',
      status_err: 'Please check the highlighted fields — nothing has been sent.',
      status_ok: 'Inquiry draft validated locally. Open it directly in your mail app or copy it below (no automatic submission).',

      cv_img_alt: 'Front portrait of Tedd Schreiner in front of dark metallic louvers',
      cv_kicker: 'Curriculum Vitae & Technical Profile',
      cv_title: 'Tedd Schreiner — Career, qualifications and practice.',
      cv_lead: 'Software engineering, systems administration, cloud operations and automation come together here: all five career stations since 2015, IHK certifications, languages and DRK Dortmund volunteering in one view.',
      cv_cta_contact: 'Discuss a role or project',
      cv_cta_cases: 'View the 3 case studies',
      cv_cta_print: 'Print CV / PDF',
      cv_f1_k: 'Current role',
      cv_f1_v: 'DevOps Engineer · EOS Technology Solutions',
      cv_f2_k: 'Experience',
      cv_f2_v: '5 stations · since 07/2015',
      cv_f3_k: 'Certifications',
      cv_f3_v: 'IHK IT Specialist & Trainer (2022)',
      cv_f4_k: 'Languages',
      cv_f4_v: 'German (Native) · English (Fluent)',
      edu_title: 'Education & IHK Certifications',
      edu_2_t: 'Certified Trainer for IT Specialists in Systems Integration (IHK)',
      edu_1_t: 'Certified Specialist in Application Development (IHK)',
      lang_panel_title: 'Languages',
      lang_de_n: 'German',
      lang_de_l: 'Native',
      lang_en_n: 'English',
      lang_en_l: 'Professional working proficiency',
      roles_panel_title: 'Relevant roles',
      role_ai: 'AI Software Engineer (Automation)',
      quick_contact_title: 'Direct contact & profiles',
      cv_s1_kicker: '01 · Professional Experience (2015 – present)',
      cv_s1_title: 'All five stations in reverse chronological order.',
      cv_s1_lead: 'From e-commerce software development through founding a company and broad systems administration to DevOps, Network Source of Truth and automation.',
      cv_filter_aria: 'Filter stations by focus area',
      flt_all: 'All stations (5)',
      flt_devops: 'DevOps & Automation',
      flt_infra: 'Infrastructure & ITSM',
      flt_dev: 'Development & Founding',
      pr_kicker: '02 · Working Style & Background',
      pr_title: 'Designing systems as clear workflows — not merely operating them.',
      pr_lead: 'Moving from application development into infrastructure and DevOps shapes how every system is approached: what counts is not any single tool, but whether data, changes and decisions remain explainable.',
      pr_1_t: 'Data model before automation',
      pr_1_d: 'Automation amplifies existing data quality. Clear object models, maintenance workflows and ownership always come before the first playbook.',
      pr_2_t: 'Small, verifiable steps',
      pr_2_d: 'Rather than opaque monoliths, small readable playbooks, clear boundaries between query and change, and pre-checks provide operational confidence.',
      pr_3_t: 'Maintainable in daily use',
      pr_3_d: 'Whether cloud platform, CI/CD pipeline, ITSM flow or AI-assisted tooling, strong solutions remain readable, documented and sustainable to run.',
      drk_kicker: '03 · Volunteering',
      drk_title: 'Volunteering with DRK Dortmund',
      drk_p1: 'Alongside my engineering work, I have been volunteering with the German Red Cross (DRK) in Dortmund since June 2025. Since December 2025, I have served as a medical assistant supporting medical teams at football matches, festivals and concerts.',
      drk_p2: 'The work centers on teamwork, calm decisions and practical help on site when many things happen at once.',
      drk_f1_k: 'Organization',
      drk_f2_k: 'Active since',
      drk_f2_v: 'June 2025',
      drk_f3_k: 'Qualification',
      drk_f3_v: 'Medical assistant since December 2025',
      drk_img_alt: 'Tedd Schreiner wearing German Red Cross gear in front of an emergency vehicle',
      cv_next_kicker: '04 · Next Step',
      cv_next_title: 'Inspect case studies or start a conversation.',
      cv_next_copy: 'For a quick mutual assessment, it helps to share role profile or scope, tech stack, remote/hybrid setup, location, start date and salary or budget range.',
      cv_next_cta1: 'Prepare inquiry',
      cv_next_cta2: 'Back to overview & case studies',

      footer_bio: 'DevOps Engineer focused on AWS Cloud, CI/CD, Kubernetes, network automation (NSoT, Ansible) and AI-assisted software engineering.',
      foot_nav: 'Navigation',
      foot_profiles: 'Contact & Profiles',
      foot_legal: 'Legal & Privacy',
      legal_imprint: 'Imprint',
      legal_privacy: 'Privacy',
      legal_privacy_full: 'Privacy Policy',
      legal_cookies: 'Cookie settings',
      foot_copy: '© 2026 Tedd Schreiner · Local static view without external tracking',
      consent_sum_open: 'Cookie status: choice pending',
      consent_sum_declined: 'Cookie status: essential only (analytics declined)',
      consent_sum_accepted: 'Cookie status: essential + analytics locally permitted',

      c_title: 'Cookie Settings',
      c_privacy_link: 'Privacy',
      c_copy: 'Essential local settings store language, color theme and consent choice. Optional analytics stay off unless you opt in (no external tracking).',
      c_nec_t: 'Essential (active)',
      c_opt_t: 'Analytics (optional)',
      c_btn_accept: 'Accept',
      c_btn_save: 'Save selection',
      c_btn_decline: 'Decline',
      btn_close: 'Close',
      imp_h1: 'Information pursuant to § 5 DDG',
      imp_country: 'Germany',
      imp_h2: 'Contact',
      imp_h3: 'Editorial responsibility',
      imp_p3: 'Responsible for content pursuant to § 18 (2) MStV: Tedd Schreiner, Nordring 56, 59929 Brilon, Germany.',
      imp_h4: 'Consumer dispute resolution',
      imp_p4: 'I am neither obliged nor willing to participate in dispute resolution proceedings before a consumer arbitration board.',
      imp_h5: 'Liability for content & links',
      imp_p5: 'Contents of this site were created with care, though no guarantee can be given for completeness or currency. Operators of external linked sites remain solely responsible for their content.',
      priv_local_note: 'Local view: These static files operate with zero external scripts, zero webfont CDNs, zero analytics transmission and zero server form submission. Preferences stay locally in your browser (namespace tedd_neon_extra_*).',
      priv_h1: 'Controller',
      priv_h2: 'Principles & local storage',
      priv_p2: 'Only technically necessary preferences for language, light/dark mode and your cookie decision are stored locally. Optional analytics are never activated without explicit opt-in and can be changed or revoked anytime via “Cookie settings” in the footer.',
      priv_h3: 'Contact inquiries',
      priv_p3: 'Direct email messages are processed solely to handle your request (Art. 6 (1) lit. f / lit. b GDPR). The local inquiry composer performs no automatic server transfer.',
      priv_h4: 'Your rights',
      priv_p4: 'Under applicable data protection law you have rights of access, rectification, erasure, restriction, data portability, objection, withdrawal of consent with future effect, and complaint to a supervisory authority.',
    },
  };

  var ARCH_STAGES = {
    de: {
      1: {
        kicker: 'Fokus Stufe 01 · Network Source of Truth (Case Study 01)',
        in: 'Verteilte Datenquellen, Exporte und Pflegekontexte mit uneinheitlicher Qualität und unklarer Feldbedeutung.',
        check: 'Was beschreibt ein Gerät, was eine Beziehung, was bleibt Betriebsnotiz — und wer hält jedes Feld im Alltag aktuell?',
        out: 'Belastbare, maschinen- wie menschenlesbare Grundlage in i-doit/NetBox, auf der Automatisierung erst sinnvoll aufsetzen darf.',
      },
      2: {
        kicker: 'Fokus Stufe 02 · Virtuelles Netzwerk-Lab (Case Study 03)',
        in: 'Konkrete Betriebsfragen, Designannahmen und geplante Änderungen, deren Auswirkungen im Produktivnetz zu riskant wären.',
        check: 'Welche minimalen abstrahierten Szenarien in EVE-NG/GNS3 machen Verhalten und Abhängigkeiten ohne sensible Produktivdaten prüfbar?',
        out: 'Reproduzierbare Experimente, belastbare Dokumentation und explizites Teamwissen vor der operativen Umsetzung.',
      },
      3: {
        kicker: 'Fokus Stufe 03 · Ansible-Automatisierung & Guardrails (Case Study 02)',
        in: 'Validierte Inventardaten aus der Source of Truth sowie priorisierte wiederkehrende Abfragen und Änderungsaufgaben.',
        check: 'Strikte Trennung in 1. Abfrage, 2. Plausibilitätsprüfung, 3. kleinen Change — inklusive Vendor-Besonderheiten (Aruba, HPE/H3C).',
        out: 'Standardisierte, lesbare Playbooks in Git, weniger manuelle Routine und deutlich höhere Nachvollziehbarkeit pro Änderung.',
      },
      4: {
        kicker: 'Fokus Stufe 04 · Nachvollziehbarer Betrieb & Rückkopplung',
        in: 'Dokumentierte Changes, Linux-/Cloud-Infrastruktur (AWS, AlmaLinux, Foreman), Release-Pipelines und ITSM-Anforderungen.',
        check: 'Bleiben Abläufe im Team erklärbar, überwacht und wartbar — und welche Erkenntnisse müssen zurück ins Datenmodell?',
        out: 'Stabile Betriebsprozesse an der Schnittstelle aus Cloud, CI/CD, Jira Service Management und kontinuierlich geschärften Daten.',
      },
    },
    en: {
      1: {
        kicker: 'Focus Stage 01 · Network Source of Truth (Case Study 01)',
        in: 'Fragmented data sources, exports and maintenance contexts with uneven quality and unclear attribute ownership.',
        check: 'What defines a device, what defines a relationship, what stays an operational note — and who maintains each field daily?',
        out: 'A reliable human- and machine-readable foundation in i-doit/NetBox before any downstream automation runs.',
      },
      2: {
        kicker: 'Focus Stage 02 · Virtual Network Lab (Case Study 03)',
        in: 'Concrete operational questions, design assumptions and planned changes too risky to validate directly in production.',
        check: 'Which abstracted EVE-NG/GNS3 scenarios verify behavior and dependencies without exposing sensitive production structures?',
        out: 'Repeatable experiments, stronger documentation tied to testable steps, and shared operational clarity.',
      },
      3: {
        kicker: 'Focus Stage 03 · Ansible Automation & Guardrails (Case Study 02)',
        in: 'Validated inventory data from the Source of Truth alongside recurring queries and changes prioritized by risk.',
        check: 'Strict separation of 1. read-only query, 2. input plausibility check, 3. small readable change — respecting vendor quirks (Aruba, HPE/H3C).',
        out: 'Standardized, readable Git-tracked playbooks, less manual repetition and verifiable change execution.',
      },
      4: {
        kicker: 'Focus Stage 04 · Traceable Operations & Feedback Loop',
        in: 'Documented changes, Linux/Cloud platforms (AWS, AlmaLinux, Foreman), CI/CD pipelines and ITSM workflows.',
        check: 'Do workflows remain understandable, monitored and maintainable — and which findings refine the upstream data model?',
        out: 'Dependable operations connecting Cloud, CI/CD, Jira Service Management and continuously improving inventory data.',
      },
    },
  };

  var CHECKLISTS = {
    de: {
      career: {
        title: 'Für eine schnelle Einordnung bei Festanstellungen',
        items: [
          'Rollenprofil und Schwerpunkt im Team (DevOps, Cloud, Platform, Automation)',
          'Relevanter Tech Stack (z. B. AWS, CI/CD, Kubernetes, Ansible, NSoT)',
          'Remote-/Hybrid-Regelung, Standort und gewünschter Startzeitpunkt',
          'Gehaltsrahmen für eine realistische beiderseitige Einschätzung',
        ],
        subjectPh: 'z. B. Senior DevOps Engineer (Hybrid / Remote)',
        msgPh: 'Rahmen, Tech Stack, Remote-/Hybrid-Regelung, Standort, Startzeitpunkt und Gehaltskorridor.',
      },
      consulting: {
        title: 'Für eine schnelle Einordnung bei Beratungs- oder Projektmandaten',
        items: [
          'Konkrete Aufgabenstellung oder Engpass (z. B. NSoT, Ansible, CI/CD, ITSM)',
          'Vorhandene Systemlandschaft und gewünschtes Zielbild',
          'Vertragsart, zeitlicher Umfang, Remote-Anteil und Startfenster',
          'Grober Budgetrahmen für eine klare Rückmeldung zur Machbarkeit',
        ],
        subjectPh: 'z. B. Projektanfrage: Network Source of Truth & Ansible-Guardrails',
        msgPh: 'Aufgabenstellung, Systemlandschaft, gewünschter Umfang, Zeitrahmen und Budgetkorridor.',
      },
    },
    en: {
      career: {
        title: 'Helpful context for permanent roles',
        items: [
          'Role profile and team focus (DevOps, Cloud, Platform, Automation)',
          'Relevant tech stack (e.g., AWS, CI/CD, Kubernetes, Ansible, NSoT)',
          'Remote/hybrid setup, location and expected start date',
          'Salary range for a transparent mutual fit check',
        ],
        subjectPh: 'e.g., Senior DevOps Engineer (Hybrid / Remote)',
        msgPh: 'Role scope, tech stack, remote/hybrid setup, location, start date and salary range.',
      },
      consulting: {
        title: 'Helpful context for consulting or project mandates',
        items: [
          'Concrete challenge or bottleneck (e.g., NSoT, Ansible, CI/CD, ITSM)',
          'Existing environment and desired operational outcome',
          'Contract model, estimated scope, remote share and target timeline',
          'Rough budget corridor for a quick, realistic response',
        ],
        subjectPh: 'e.g., Project inquiry: Network Source of Truth & Ansible guardrails',
        msgPh: 'Scope, existing stack, expected timeline, contract setup and budget range.',
      },
    },
  };

  var state = {
    lang: 'de',
    theme: 'light',
    activeStage: '1',
    inquiryMode: 'career',
    consent: null,
    lastFocused: null,
  };

  function safeGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function safeSet(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch (e) {}
  }

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.de[key] || '';
  }

  /* ---- Theme ---- */
  function initTheme() {
    var saved = safeGet(KEYS.theme);
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    state.theme = saved === 'dark' || saved === 'light' ? saved : (prefersDark ? 'dark' : 'light');
    applyTheme(false);

    var toggle = document.querySelector('[data-theme-toggle]');
    if (toggle) {
      toggle.addEventListener('click', function () {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        safeSet(KEYS.theme, state.theme);
        applyTheme(true);
      });
    }
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    var toggle = document.querySelector('[data-theme-toggle]');
    if (!toggle) return;
    var isDark = state.theme === 'dark';
    toggle.setAttribute('aria-pressed', String(isDark));
    toggle.setAttribute('aria-label', isDark ? t('theme_aria_light') : t('theme_aria_dark'));
    var moon = toggle.querySelector('[data-icon="moon"]');
    var sun = toggle.querySelector('[data-icon="sun"]');
    var lbl = toggle.querySelector('[data-theme-label]');
    if (moon) {
      if (isDark) moon.setAttribute('hidden', '');
      else moon.removeAttribute('hidden');
    }
    if (sun) {
      if (isDark) sun.removeAttribute('hidden');
      else sun.setAttribute('hidden', '');
    }
    if (lbl) lbl.textContent = isDark ? t('theme_to_light') : t('theme_to_dark');
  }

  /* ---- Language ---- */
  function initLang() {
    var saved = safeGet(KEYS.lang);
    state.lang = saved === 'en' ? 'en' : 'de';
    applyLang();

    document.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = btn.getAttribute('data-lang-btn');
        if (next === 'de' || next === 'en') {
          state.lang = next;
          safeSet(KEYS.lang, next);
          applyLang();
        }
      });
    });
  }

  function applyLang() {
    document.documentElement.lang = state.lang;
    var page = document.body.getAttribute('data-page');
    document.title = page === 'detail' ? t('page_title_detail') : t('page_title_home');

    document.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang-btn') === state.lang));
    });

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var val = t(key);
      if (val) el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      var spec = el.getAttribute('data-i18n-attr') || '';
      spec.split(',').forEach(function (pair) {
        var parts = pair.split(':');
        if (parts.length === 2) {
          var val = t(parts[1].trim());
          if (val) el.setAttribute(parts[0].trim(), val);
        }
      });
    });

    /* Refresh dynamic interactive labels */
    applyTheme();
    updateArchStage(state.activeStage);
    updateInquiryMode(state.inquiryMode);
    updateCaseButtons();
    updateConsentSummary();
    updateMenuAria();
  }

  /* ---- Mobile Navigation Drawer ---- */
  function updateMenuAria() {
    var btn = document.querySelector('[data-menu-toggle]');
    if (!btn) return;
    var expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-label', expanded ? t('menu_close') : t('menu_open'));
  }

  function initMobileNav() {
    var btn = document.querySelector('[data-menu-toggle]');
    var drawer = document.getElementById('mobile-nav');
    if (!btn || !drawer) return;

    function closeMenu() {
      btn.setAttribute('aria-expanded', 'false');
      drawer.hidden = true;
      updateMenuAria();
    }

    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      drawer.hidden = open;
      updateMenuAria();
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !drawer.hidden) {
        closeMenu();
        btn.focus();
      }
    });
  }

  /* ---- Architecture Interactive Walkthrough (HTML + SVG synced) ---- */
  function updateArchStage(stageId) {
    state.activeStage = String(stageId);
    var data = ARCH_STAGES[state.lang] && ARCH_STAGES[state.lang][stageId];
    if (!data) return;

    document.querySelectorAll('.arch-stage-btn').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-stage') === state.activeStage));
    });
    document.querySelectorAll('.arch-svg .svg-node').forEach(function (node) {
      var active = node.getAttribute('data-stage') === state.activeStage;
      node.classList.toggle('is-active', active);
    });

    var kicker = document.querySelector('[data-arch-kicker]');
    var elIn = document.querySelector('[data-arch-in]');
    var elChk = document.querySelector('[data-arch-check]');
    var elOut = document.querySelector('[data-arch-out]');
    if (kicker) kicker.textContent = data.kicker;
    if (elIn) elIn.textContent = data.in;
    if (elChk) elChk.textContent = data.check;
    if (elOut) elOut.textContent = data.out;
  }

  function initArchDiagram() {
    document.querySelectorAll('.arch-stage-btn, .arch-svg .svg-node').forEach(function (el) {
      el.addEventListener('click', function () {
        var stage = el.getAttribute('data-stage');
        if (stage) updateArchStage(stage);
      });
    });
  }

  /* ---- Case Study Expanders ---- */
  function updateCaseButtons() {
    document.querySelectorAll('[data-case-toggle]').forEach(function (btn) {
      var open = btn.getAttribute('aria-expanded') === 'true';
      var span = btn.querySelector('span');
      if (span) span.textContent = open ? t('btn_case_less') : t('btn_case_more');
    });
  }

  function initCaseToggles() {
    document.querySelectorAll('[data-case-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetId = btn.getAttribute('data-case-toggle');
        var panel = document.getElementById(targetId);
        if (!panel) return;
        var next = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(next));
        panel.hidden = !next;
        updateCaseButtons();
      });
    });
  }

  /* ---- CV Station Filter (detail.html) ---- */
  function initStationFilter() {
    var btns = document.querySelectorAll('[data-station-filter]');
    var items = document.querySelectorAll('[data-station-list] .station-item');
    if (!btns.length || !items.length) return;

    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-station-filter');
        btns.forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        items.forEach(function (item) {
          var cats = (item.getAttribute('data-cats') || '').split(' ');
          item.hidden = cat !== 'all' && cats.indexOf(cat) === -1;
        });
      });
    });

    var printBtn = document.querySelector('[data-print-cv]');
    if (printBtn) {
      printBtn.addEventListener('click', function () {
        window.print();
      });
    }
  }

  /* ---- Contact & Local Inquiry Composer ---- */
  function updateInquiryMode(mode) {
    state.inquiryMode = mode === 'consulting' ? 'consulting' : 'career';
    document.querySelectorAll('[data-inquiry-mode]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-inquiry-mode') === state.inquiryMode));
    });

    var cfg = CHECKLISTS[state.lang][state.inquiryMode];
    var title = document.querySelector('[data-checklist-title]');
    var list = document.querySelector('[data-checklist-items]');
    var subj = document.getElementById('inq-subject');
    var msg = document.getElementById('inq-message');

    if (title) title.textContent = cfg.title;
    if (list) {
      list.innerHTML = '';
      cfg.items.forEach(function (text) {
        var li = document.createElement('li');
        li.textContent = text;
        list.appendChild(li);
      });
    }
    if (subj) subj.placeholder = cfg.subjectPh;
    if (msg) msg.placeholder = cfg.msgPh;
  }

  function copyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        fallbackCopy(text, done);
      });
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch (e) {}
    document.body.removeChild(ta);
    if (done) done();
  }

  function initContact() {
    document.querySelectorAll('[data-inquiry-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        updateInquiryMode(btn.getAttribute('data-inquiry-mode'));
      });
    });

    document.querySelectorAll('[data-select-track]').forEach(function (link) {
      link.addEventListener('click', function () {
        updateInquiryMode(link.getAttribute('data-select-track'));
      });
    });

    var copyEmailBtn = document.querySelector('[data-copy-email]');
    var copyFeedback = document.querySelector('[data-copy-feedback]');
    if (copyEmailBtn) {
      copyEmailBtn.addEventListener('click', function () {
        copyText('info@teddschreiner.de', function () {
          if (copyFeedback) {
            copyFeedback.textContent = t('copied_email');
            setTimeout(function () {
              copyFeedback.textContent = '';
            }, 3000);
          }
        });
      });
    }

    var form = document.querySelector('[data-inquiry-form]');
    if (!form) return;

    var statusEl = document.querySelector('[data-form-status]');
    var draftBox = document.querySelector('[data-draft-output]');
    var draftPre = document.querySelector('[data-draft-preview]');
    var draftMailto = document.querySelector('[data-draft-mailto]');
    var copyDraftBtn = document.querySelector('[data-copy-draft]');
    var lastDraftText = '';

    function setError(fieldName, message) {
      var errEl = form.querySelector('[data-error-for="' + fieldName + '"]');
      var input = form.querySelector('[name="' + fieldName + '"]');
      if (errEl) {
        errEl.textContent = message || '';
        errEl.hidden = !message;
      }
      if (input) {
        if (message) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (form.elements.name.value || '').trim();
      var email = (form.elements.email.value || '').trim();
      var org = (form.elements.organization.value || '').trim();
      var topic = form.elements.topic.value || '';
      var subject = (form.elements.subject.value || '').trim();
      var message = (form.elements.message.value || '').trim();
      var privacy = form.elements.privacy.checked;

      var valid = true;
      var firstInvalid = null;

      if (!name) {
        setError('name', t('err_name'));
        valid = false;
        firstInvalid = firstInvalid || form.elements.name;
      } else setError('name', '');

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError('email', t('err_email'));
        valid = false;
        firstInvalid = firstInvalid || form.elements.email;
      } else setError('email', '');

      if (!subject) {
        setError('subject', t('err_subject'));
        valid = false;
        firstInvalid = firstInvalid || form.elements.subject;
      } else setError('subject', '');

      if (message.length < 15) {
        setError('message', t('err_message'));
        valid = false;
        firstInvalid = firstInvalid || form.elements.message;
      } else setError('message', '');

      if (!privacy) {
        setError('privacy', t('err_privacy'));
        valid = false;
        firstInvalid = firstInvalid || form.elements.privacy;
      } else setError('privacy', '');

      if (!valid) {
        if (statusEl) {
          statusEl.textContent = t('status_err');
          statusEl.setAttribute('data-state', 'error');
          statusEl.hidden = false;
        }
        if (draftBox) draftBox.hidden = true;
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var modeLabel = state.inquiryMode === 'consulting' ? t('mode_consulting') : t('mode_career');
      var lines = [
        (state.lang === 'en' ? 'Type: ' : 'Anfrageart: ') + modeLabel,
        (state.lang === 'en' ? 'Topic: ' : 'Themenbereich: ') + topic,
        (state.lang === 'en' ? 'Name: ' : 'Name: ') + name,
        'E-Mail: ' + email,
      ];
      if (org) lines.push((state.lang === 'en' ? 'Organization: ' : 'Organisation: ') + org);
      lines.push('', message);
      lastDraftText = lines.join('\n');

      if (draftPre) draftPre.textContent = lastDraftText;
      if (draftMailto) {
        draftMailto.href =
          'mailto:info@teddschreiner.de?subject=' +
          encodeURIComponent('[' + modeLabel + '] ' + subject) +
          '&body=' +
          encodeURIComponent(lastDraftText);
      }
      if (draftBox) draftBox.hidden = false;
      if (statusEl) {
        statusEl.textContent = t('status_ok');
        statusEl.setAttribute('data-state', 'ok');
        statusEl.hidden = false;
      }
    });

    form.addEventListener('reset', function () {
      ['name', 'email', 'subject', 'message', 'privacy'].forEach(function (f) {
        setError(f, '');
      });
      if (statusEl) statusEl.hidden = true;
      if (draftBox) draftBox.hidden = true;
    });

    if (copyDraftBtn) {
      copyDraftBtn.addEventListener('click', function () {
        if (!lastDraftText) return;
        copyText(lastDraftText, function () {
          if (statusEl) {
            statusEl.textContent = t('copied_draft');
            statusEl.setAttribute('data-state', 'ok');
            statusEl.hidden = false;
          }
        });
      });
    }
  }

  /* ---- Fair Cookie Opt-in & Revocation ---- */
  function loadConsent() {
    var raw = safeGet(KEYS.consent);
    if (!raw) return null;
    try {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed.analytics === 'boolean') return parsed;
    } catch (e) {}
    return null;
  }

  function updateConsentSummary() {
    var el = document.querySelector('[data-consent-summary]');
    if (!el) return;
    if (!state.consent) el.textContent = t('consent_sum_open');
    else if (state.consent.analytics) el.textContent = t('consent_sum_accepted');
    else el.textContent = t('consent_sum_declined');
  }

  function initConsent() {
    var banner = document.querySelector('[data-consent-banner]');
    var analyticsCb = document.querySelector('[data-consent-analytics]');
    if (!banner || !analyticsCb) return;

    state.consent = loadConsent();
    if (!state.consent) {
      analyticsCb.checked = false;
      banner.hidden = false;
    } else {
      analyticsCb.checked = Boolean(state.consent.analytics);
      banner.hidden = true;
    }
    updateConsentSummary();

    function saveChoice(analyticsAllowed) {
      state.consent = {
        necessary: true,
        analytics: Boolean(analyticsAllowed),
        updatedAt: new Date().toISOString(),
      };
      safeSet(KEYS.consent, JSON.stringify(state.consent));
      analyticsCb.checked = state.consent.analytics;
      banner.hidden = true;
      updateConsentSummary();
      if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
        state.lastFocused.focus();
        state.lastFocused = null;
      }
    }

    banner.querySelectorAll('[data-consent-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var act = btn.getAttribute('data-consent-action');
        if (act === 'accept') saveChoice(true);
        else if (act === 'decline') saveChoice(false);
        else saveChoice(analyticsCb.checked);
      });
    });

    document.querySelectorAll('[data-open-consent]').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        state.lastFocused = trigger;
        analyticsCb.checked = Boolean(state.consent && state.consent.analytics);
        banner.hidden = false;
        var firstBtn = banner.querySelector('[data-consent-action="accept"]');
        if (firstBtn) firstBtn.focus();
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !banner.hidden && state.consent) {
        banner.hidden = true;
        if (state.lastFocused) {
          state.lastFocused.focus();
          state.lastFocused = null;
        }
      }
    });
  }

  /* ---- Local Legal Dialogs (Impressum & Datenschutz) ---- */
  function initDialogs() {
    document.querySelectorAll('[data-open-dialog]').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var id = trigger.getAttribute('data-open-dialog');
        var dlg = document.getElementById(id);
        if (!dlg || typeof dlg.showModal !== 'function') return;
        dlg._returnFocus = trigger;
        dlg.showModal();
      });
    });

    document.querySelectorAll('dialog.legal-dialog').forEach(function (dlg) {
      var closeBtn = dlg.querySelector('[data-close-dialog]');
      if (closeBtn) {
        closeBtn.addEventListener('click', function () {
          dlg.close();
        });
      }
      dlg.addEventListener('click', function (e) {
        if (e.target === dlg) dlg.close();
      });
      dlg.addEventListener('close', function () {
        if (dlg._returnFocus && typeof dlg._returnFocus.focus === 'function') {
          dlg._returnFocus.focus();
        }
      });
    });
  }

  /* ---- Boot ---- */
  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initMobileNav();
    initArchDiagram();
    initCaseToggles();
    initStationFilter();
    initContact();
    initConsent();
    initDialogs();
    initLang();
  });
})();
