/*
 * Texts and formatting for both languages.
 *
 * German is the source language and lives in index.html; app.js harvests it
 * from the DOM at startup. This file holds the English counterparts of those
 * static strings plus everything the lab writes at runtime (verdicts, event
 * log, phases), in German and English. The English career and legal texts
 * come from content.js; app.js merges them in.
 *
 * Classic script: exposes globalThis.V8I18n.
 */
(function (root) {
  'use strict';

  var NBSP = ' ';

  /* ---------------------------------------------------------------- */
  /* English for the static [data-i18n] keys of index.html             */
  /* ---------------------------------------------------------------- */

  var STATIC_EN = {
    'skip': 'Skip to content',
    'brand.label': 'Tedd Schreiner, back to top',
    'nav.label': 'Main navigation',
    'nav.services': 'Services',
    'nav.lab': 'Lab',
    'nav.cases': 'Practice',
    'nav.career': 'Career',
    'nav.contact': 'Contact',
    'palette.open': 'Commands',
    'lang.label': 'Language',
    'theme.label': 'Dark color scheme',
    'close': 'Close',

    'hero.lead': 'I focus on systems where clean data, clear workflows and calm operations meet.',
    'hero.intro': 'I build and run cloud infrastructure, CI/CD workflows and automation for software deployments, ITSM processes and network operations.',
    'hero.cta.career': 'View career',
    'hero.cta.contact': 'Get in touch',
    'fact.profile': 'Profile',
    'fact.focus': 'Focus',

    'services.title': 'Services and competencies',
    'services.intro': 'Five areas in which I support teams, from the platform foundation to network operations. Next to each are the tools and topics I work with there.',
    'tags.label': 'Tools and topics',
    'svc.f1': 'I run AWS infrastructure, Linux systems and containers, creating dependable platform foundations for daily operations.',
    'svc.f2': 'I build traceable build, test and release pipelines with clean handoffs into operations.',
    'svc.f2.ref': 'Try it in the Release Trace Lab',
    'svc.f3': 'I automate processes across operations, service management and engineering with scripts and APIs.',
    'svc.f4': 'I take care of clean network data models, REST interfaces and verifiable automation in network operations.',
    'svc.f4.ref': 'Three case studies from practice',
    'svc.f5': 'I use AI-assisted development, technical analysis and automated workflows in everyday engineering.',

    'lab.title': 'How I think about delivery: Release Trace Lab',
    'lab.kind': 'A hands-on demo: an interactive reference model. All figures are simulated; none of them come from real systems.',
    'lab.intro': 'The lab shows in a few steps what happens when a new version (v42) replaces the running one (v41) and something goes wrong.',
    'lab.more': 'Show manifest and model assumptions',
    'lab.presets': 'Pick a scenario',
    'lab.model': 'Reference model · all figures simulated',
    'brief.label': 'The question',
    'params.toggle': 'Customize parameters',
    'ctl.label': 'Configure the run',
    'ctl.scenario': 'Fault in v42',
    'scenario.healthy': 'None',
    'scenario.errors': '5xx regression',
    'scenario.readiness': 'Never ready',
    'scenario.latency': 'Slow under load',
    'scenario.schema': 'Schema migration',
    'ctl.strategy': 'Strategy',
    'ctl.traffic': 'Traffic',
    'ctl.drain': 'Graceful drain',
    'ctl.on': 'on',
    'ctl.off': 'off',

    'verdict.label': 'Outcome',
    'story.label': 'How it got there',
    'moments.label': 'Key moments',
    'step.prev': 'Back',
    'card.label': 'What is happening',
    'split.title': 'Traffic split',
    'tabs.label': 'View',
    'tab.errors': 'Error rate',
    'tab.latency': 'Latency',
    'tab.traffic': 'Traffic',
    'tab.pods': 'Pods & log',
    'tab.compare': 'Strategy comparison',
    'chart.focus': 'Focus metric',
    'pods.title': 'Pods over time',
    'log.title': 'Event log',
    'transport.label': 'Playback',
    'transport.scrub': 'Position in the run',

    'score.title': 'Same fault, three strategies',
    'score.sub': 'For every selection all three strategies run with identical traffic and seed. The figures come out of those runs; none is typed in.',
    'manifest.title': 'Manifest for this run',
    'manifest.sub': 'Illustrative: field names come from Kubernetes and Argo Rollouts, the values from the simulation. Marked lines are set by the strategy and the drain switch.',
    'assume.title': 'Assumptions',
    'assume.sub': 'The model is small enough to read in full. Every number below drives the simulation directly.',
    'assume.summary': 'Show all parameters',
    'assume.n1': 'Three separate layers: fault profile, world, controllers. Controllers only see replica counts and request metrics, never the fault profile.',
    'assume.n2': 'The human in the model reacts 120 seconds after an alert or a pause and decides by what the metrics of the last 180 seconds show.',
    'assume.n3': 'Simplified: steady traffic, no autoscaling, no dependencies, one cluster. The figures explain mechanics; they do not predict production.',

    'cases.title': 'Practice: three case studies',
    'cases.intro': 'Three projects from network operations and automation, deliberately anonymized. I have left out sensitive details, non-public names, concrete network structures and protected operational information.',
    'case.h.situation': 'Starting point',
    'case.h.guardrails': 'Guardrails',
    'case.h.work': 'What I did',
    'case.h.learnings': 'Learnings',
    'tag.datamodel': 'Data Modeling',
    'tag.docs': 'Documentation',
    'tag.virt': 'Virtualization',
    'tag.netdesign': 'Network Design',

    'c1.title': 'Network Source of Truth with i-doit',
    'c1.lede': 'Structured network data as a reliable foundation for inventory, operations, synchronization and automation.',
    'c1.situation': 'Network data was spread across different systems, exports and maintenance contexts. Operations, documentation and automation lacked a central, traceable view of devices, relationships, responsibilities and metadata.',
    'c1.g1': 'The data model had to stay maintainable in operations and could not work only for a one-time migration.',
    'c1.g2': 'Automation was only allowed to build on information whose meaning and maintenance path were sufficiently clear.',
    'c1.g3': 'Inconsistent data quality had to be made visible without turning it into premature automation assumptions.',
    'c1.work': 'I sorted the existing data sources conceptually and modeled objects, fields and relationships so they stay readable for people and usable for interfaces. I considered maintenance and validation rules from the start. Automation deliberately came afterwards: first understand the data, then build workflows on top of it. The result was a more reliable data foundation for documentation, operations and later automation steps.',
    'c1.l1': 'A Source of Truth is first a reliable data model and only afterwards a tool.',
    'c1.l2': 'Automation amplifies existing data quality; it does not replace ownership for fields, relationships and maintenance paths.',
    'c1.l3': 'Maintenance workflows must fit operations, otherwise even a conceptually strong model becomes outdated.',

    'c2.title': 'Network Automation with Ansible',
    'c2.lede': 'Repeatable network changes and queries with Ansible, REST interfaces and structured inventory data.',
    'c2.situation': 'Manual network changes and recurring queries are error-prone, difficult to compare and often only partly traceable. At the same time, network devices behave differently from servers and require more cautious guardrails.',
    'c2.g1': 'Querying, validation and change had to stay traceably separated.',
    'c2.g2': 'Inventory data needed to be plausible before use; incorrect inputs should never silently become production changes.',
    'c2.g3': 'The automation should grow incrementally and not force a big-bang replacement of established operational routines.',
    'c2.work': 'I sorted recurring tasks by risk and repeatability and automated the suitable ones first. I deliberately kept playbooks and interface calls small so inputs, expected states and outcomes stay verifiable. The workflows became more standardized and manual repetition was reduced.',
    'c2.l1': 'Network automation needs validation at the input layer and at the expected state layer, not just an executable playbook.',
    'c2.l2': 'Vendor-specific behavior belongs early in the design so it does not grow into hard-to-maintain edge cases.',
    'c2.l3': 'Small, clearly named playbooks are often more valuable in operations than a single large all-rounder.',

    'c3.title': 'Virtual Network Lab',
    'c3.lede': 'Virtual network environment for relevant scenarios, tests and reproducible automation workflows.',
    'c3.situation': 'Many network decisions are difficult to prepare in a risk-aware way when behavior, dependencies and automation assumptions only become visible in production-like environments.',
    'c3.g1': 'The lab could not contain non-public network diagrams, device names or production device states.',
    'c3.g2': 'Virtual scenarios had to answer relevant questions without recreating a production environment in full.',
    'c3.g3': 'Testability and documentability mattered more than maximum technical complexity.',
    'c3.work': 'Using EVE-NG and GNS3, I built a virtual lab that models relevant scenarios in abstract form. I selected the scenarios by practical value and considered documentation, test steps and automation ideas together. That made it possible to prepare and test changes and assumptions in a more controlled way.',
    'c3.l1': 'A lab needs to answer the right operational and design questions, not perfectly replicate every physical component.',
    'c3.l2': 'Documentation becomes stronger when it is tied to testable assumptions and reproducible steps.',
    'c3.l3': 'Virtual scenarios help turn implicit operational knowledge into something visible and discussable.',

    'career.title': 'Career and background',
    'career.print': 'Print the CV or save it as PDF',
    'edu.title': 'Education and qualification',
    'langs.title': 'Languages',

    'contact.title': 'Contact',
    'contact.lead': 'For a technical exchange on cloud infrastructure, delivery, network automation or AI-assisted engineering, email is the most direct way to reach me.',
    'contact.copy': 'Copy address',
    'contact.draft': 'Draft a message',
    'contact.draft.note': 'Opens a draft with a preview. This page sends nothing; the message only leaves from your email program.',

    'legal.title': 'Legal',
    'legal.note': 'Both texts are taken unchanged from the live website teddschreiner.de and describe how that site operates. This prototype itself loads no analytics, sets no cookies and submits no form data; it only stores language and color scheme locally in the browser.',

    'footer.colophon': 'Static prototype without trackers, cookies or requests to third-party servers. Typefaces: Schibsted Grotesk and Martian Mono. Charts: uPlot.',
    'footer.imprint': 'Legal notice',
    'footer.privacy': 'Privacy policy',
    'footer.credits': 'Licenses and sources',

    'palette.title': 'Commands',
    'palette.placeholder': 'Search a command or destination',
    'palette.empty': 'No command matches this input.',

    'drawer.title': 'Email draft',
    'drawer.note': 'This page sends nothing. The draft opens in your email program and only leaves from there.',
    'drawer.topic': 'Topic',
    'topic.delivery': 'CI/CD and release strategies',
    'topic.platform': 'Cloud infrastructure and operations',
    'topic.network': 'Network automation and source of truth',
    'topic.ai': 'AI-assisted engineering',
    'drawer.name': 'Your name',
    'drawer.message': 'What is it about?',
    'drawer.hint': 'A few sentences are enough, at least 20 characters.',
    'drawer.preview': 'Preview',
    'drawer.to': 'To',
    'drawer.subject': 'Subject',
    'drawer.open': 'Open in email program'
  };

  /* ---------------------------------------------------------------- */
  /* Formatting                                                        */
  /* ---------------------------------------------------------------- */

  var LOCALE = { de: 'de-DE', en: 'en-US' };
  var formatters = {};

  function nf(lang, digits) {
    var key = lang + digits;
    if (!formatters[key]) {
      formatters[key] = new Intl.NumberFormat(LOCALE[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits });
    }
    return formatters[key];
  }

  function makeFormat(lang) {
    var F = {};
    /* Integer with grouping. */
    F.n = function (v) { return nf(lang, 0).format(Math.round(v)); };
    /* Fixed decimals. */
    F.d = function (v, digits) { return nf(lang, digits == null ? 1 : digits).format(v); };
    /* Percent from a value that already is a percentage (8.3 -> "8,3 %"). */
    F.pct = function (v, digits) {
      if (v == null) { return '–'; }
      var d = digits == null ? (Math.abs(v) < 10 && v !== 0 && Math.round(v) !== v ? 1 : 0) : digits;
      return nf(lang, d).format(v) + (lang === 'de' ? NBSP + '%' : '%');
    };
    /* Percent from a ratio (0.083 -> "8,3 %"). */
    F.ratio = function (v, digits) { return v == null ? '–' : F.pct(v * 100, digits); };
    /* Small shares need more digits to stay honest (0.04 %). */
    F.share = function (ratio) {
      var p = ratio * 100;
      if (p === 0) { return F.pct(0, 0); }
      if (p < 0.1) { return F.pct(p, 2); }
      if (p < 10) { return F.pct(p, 1); }
      return F.pct(p, 0);
    };
    F.ms = function (v) { return v == null ? '–' : F.n(v) + NBSP + 'ms'; };
    F.rps = function (v, digits) { return F.d(v, digits == null ? 0 : digits) + NBSP + 'rps'; };
    /* Position on the timeline, m:ss. */
    F.clock = function (sec) {
      var s = Math.max(0, Math.round(sec));
      var r = s % 60;
      return Math.floor(s / 60) + ':' + (r < 10 ? '0' : '') + r;
    };
    /* A length of time in a sentence. */
    F.dur = function (sec) {
      var s = Math.round(sec);
      if (s < 120) { return s + NBSP + 's'; }
      if (s % 60 === 0) { return (s / 60) + NBSP + 'min'; }
      return F.clock(s) + NBSP + 'min';
    };
    F.secs = function (sec) { return Math.round(sec) + NBSP + 's'; };
    return F;
  }

  var FORMAT = { de: makeFormat('de'), en: makeFormat('en') };

  /* ---------------------------------------------------------------- */
  /* Runtime texts: German                                             */
  /* ---------------------------------------------------------------- */

  var STRATEGY = { rolling: 'Rolling Update', bluegreen: 'Blue/Green', canary: 'Canary' };

  function deWhich(v, F) {
    return v.metric === 'latency'
      ? 'p95 ' + F.ms(v.observed) + ' statt höchstens ' + F.ms(v.threshold)
      : F.ratio(v.observed) + ' Fehler statt höchstens ' + F.ratio(v.threshold);
  }

  function enWhich(v, F) {
    return v.metric === 'latency'
      ? 'p95 ' + F.ms(v.observed) + ' against a limit of ' + F.ms(v.threshold)
      : F.ratio(v.observed) + ' errors against a limit of ' + F.ratio(v.threshold);
  }

  function deChanges(e) {
    return e.changes.filter(function (c) { return c.from !== c.to; }).map(function (c) {
      return c.version + ' von ' + c.from + ' auf ' + c.to;
    }).join(', ');
  }

  function enChanges(e) {
    return e.changes.filter(function (c) { return c.from !== c.to; }).map(function (c) {
      return c.version + ' from ' + c.from + ' to ' + c.to;
    }).join(', ');
  }

  function deWindow(e, F, A) {
    return F.ratio(e.errorRatio) + ' Fehler (Grenze ' + F.ratio(A.analysis.maxErrorRatio) + '), p95 ' + F.ms(e.p95Ms) +
      ' (Grenze ' + F.ms(A.analysis.maxP95Ms) + '), ' + F.n(e.requests) + ' Requests';
  }

  function enWindow(e, F, A) {
    return F.ratio(e.errorRatio) + ' errors (limit ' + F.ratio(A.analysis.maxErrorRatio) + '), p95 ' + F.ms(e.p95Ms) +
      ' (limit ' + F.ms(A.analysis.maxP95Ms) + '), ' + F.n(e.requests) + ' requests';
  }

  var DE = {
    'doc.title': 'Tedd Schreiner · DevOps Engineer',
    'doc.description': 'Persönliche Website von Tedd Schreiner, DevOps Engineer: Leistungen, Kompetenzen, Fallstudien und Werdegang, dazu ein interaktives Release-Trace-Lab als Referenzmodell.',

    'play': 'Abspielen',
    'pause': 'Pausieren',
    'replay': 'Von vorn abspielen',
    'clock.of': function (end) { return 'von ' + end; },

    'copied': 'Adresse kopiert',
    'copyFailed': 'Kopieren nicht möglich. Die Adresse lautet info@teddschreiner.de',
    'err.name': 'Bitte geben Sie Ihren Namen ein, mindestens 2 Zeichen.',
    'err.message': function (n) { return 'Bitte beschreiben Sie Ihr Anliegen in mindestens 20 Zeichen. Bisher sind es ' + n + '.'; },
    'mail.subject': function (topic) { return 'Zum Thema: ' + topic; },
    'mail.body': function (message, name) { return 'Guten Tag Herr Schreiner,\n\n' + message + '\n\nMit freundlichen Grüßen\n' + name; },
    'mail.ph.message': '[Ihre Nachricht]',
    'mail.ph.name': '[Ihr Name]',

    'pal.group.nav': 'Gehe zu',
    'pal.group.preset': 'Szenario',
    'pal.group.strategy': 'Strategie',
    'pal.group.action': 'Aktion',
    'pal.theme': 'Farbschema wechseln',
    'pal.lang': 'Sprache auf Englisch umstellen',
    'pal.contact': 'E-Mail-Entwurf öffnen',
    'pal.copy': 'E-Mail-Adresse kopieren',
    'pal.count': function (n) { return n === 1 ? '1 Befehl' : n + ' Befehle'; },

    'presets': {
      abort10: {
        title: 'Abbruch bei 10 %', meta: 'Canary · 5xx-Regression',
        question: 'Stoppt ein Canary einen fehlerhaften Release, bevor er alle Nutzer trifft?'
      },
      lowtraffic: {
        title: 'Zu wenig Traffic für ein Urteil', meta: 'Canary · 5xx bei 20 rps',
        question: 'Was passiert, wenn der Canary zu wenige Requests sieht, um zu urteilen?'
      },
      smoke: {
        title: 'Smoke grün, Produktion langsam', meta: 'Blue/Green · Latenz unter Last',
        question: 'Reicht ein grüner Smoke-Test, um den gesamten Traffic freizugeben?'
      },
      cautious: {
        title: 'Die vorsichtigste Strategie verliert', meta: 'Canary · Schema-Migration',
        question: 'Kann ausgerechnet die vorsichtigste Strategie den größten Schaden anrichten?'
      },
      drain: {
        title: '502 trotz gesundem Release', meta: 'Rolling Update · ohne Drain',
        question: 'Warum scheitern Requests, obwohl am neuen Release nichts falsch ist?'
      },
      stalled: {
        title: 'Stalled ist kein Rollback', meta: 'Rolling Update · v42 nie Ready',
        question: 'Rollt ein hängendes Deployment von selbst zurück?'
      }
    },

    'brief.custom': function (strategy, scenario, fault) {
      return scenario === 'healthy'
        ? 'Eigener Lauf: Wie verläuft ' + strategy + ', wenn an v42 nichts falsch ist?'
        : 'Eigener Lauf: Wie reagiert ' + strategy + ' auf die Störung „' + fault + '“?';
    },
    'brief.fault': function (scenario, fault) { return scenario === 'healthy' ? 'keine Störung' : 'Störung: ' + fault; },

    'step.next': 'Weiter',
    'step.restart': 'Von vorn',
    'step.count': function (i, n, label) { return label ? (i + '/' + n + ' · ' + label) : ('Moment ' + i + NBSP + '/' + NBSP + n); },
    'step.of': function (i, n) { return 'Moment ' + i + ' von ' + n; },
    'card.at': function (clock) { return 'bei ' + clock; },
    'speed.label': function (x) { return 'Wiedergabetempo ' + x + ', ändern'; },
    'tab.focus': '(Fokus-Metrik)',

    'phase': function (id, w) {
      switch (id) {
        case 'baseline': return 'Ausgangslage';
        case 'rollout': return 'Rollout';
        case 'stalled': return 'Stalled';
        case 'undo': return 'Undo';
        case 'promoted': return 'v42 live';
        case 'rolledForward': return 'v42 live';
        case 'rolledBack': return 'v41 live';
        case 'preview': return 'Preview';
        case 'smoke': return 'Smoke';
        case 'postAnalysis': return 'Analyse bei 100 %';
        case 'warm': return 'v41 warm';
        case 'aborted': return 'Abgebrochen';
        case 'switchedBack': return 'Zurückgeschaltet';
        case 'scaling': return 'Skalieren für ' + w + ' %';
        case 'analysis': return 'Analyse bei ' + w + ' %';
        case 'paused': return 'Pausiert bei ' + w + ' %';
        case 'rollForward': return 'Vorwärts';
        default: return id;
      }
    },

    'podState': {
      starting: 'startet',
      unready: 'nicht Ready',
      idle: 'Ready, ohne Traffic',
      serving: 'bedient Traffic',
      terminating: 'wird beendet'
    },
    'pods.row': function (version, role) { return version + ' ' + role; },
    'role.v41': 'stabil',
    'role.v42': 'Kandidat',
    'pods.aria': function (version, ready, total) { return version + ': ' + ready + ' von ' + total + ' Pods Ready'; },

    'now.ready': function (ready, total) { return ready + ' von ' + total + ' Ready'; },
    'now.none': 'keine Pods',
    'now.load': function (v, F) { return F.d(v, 1) + NBSP + 'rps je Pod'; },
    'now.noTraffic': 'kein Traffic',
    'now.loadSyn': function (v, F) { return F.d(v, 1) + NBSP + 'rps je Pod, nur synthetisch'; },

    'read.syn': 'synthetisch',
    'read.sat': 'Sättigung',
    'read.pods': 'Pods Ready',
    'legend.total': 'alle Nutzer',
    'legend.limit': 'Grenzwert',
    'limit.slo': function (v) { return 'SLO ' + v; },
    'chart': {
      errors: { name: 'Fehlerrate', unit: '% der Requests' },
      latency: { name: 'Latenz p95', unit: 'ms nach Version' },
      traffic: { name: 'Traffic', unit: 'rps nach Version' }
    },
    'chart.aria': function (name) { return 'Diagramm ' + name + '. Die Werte am Playhead stehen in der Zeile darüber.'; },

    'actor': { controller: 'Controller', analysis: 'Analyse', alert: 'Alerting', human: 'Mensch', world: 'Welt' },
    'actor.world.title': 'Was im Modell tatsächlich passiert. Controller sehen das nicht.',
    'log.jump': function (clock) { return 'Zu ' + clock + ' springen'; },

    'event': {
      deploy: function (e) { return { title: e.version + ' wird ausgerollt', detail: 'Image registry.example.com/demo-api:' + e.version }; },
      scale: function (e, F) {
        if (e.retired) { return { title: e.changes[0].version + ' abgebaut', detail: deChanges(e) + ' Pods' }; }
        if (e.preview) { return { title: 'Preview-Umgebung startet', detail: deChanges(e) + ' Pods, ohne Nutzer-Traffic' }; }
        if (e.forWeight != null) { return { title: 'Pods für ' + e.forWeight + ' % Traffic', detail: deChanges(e) + ' Pods' }; }
        return { title: 'Pods ersetzt', detail: deChanges(e) + (e.ready != null ? '; ' + e.ready + ' Ready' : '') };
      },
      weight: function (e) {
        return { title: e.weight + ' % Traffic auf v42', detail: e.pods + ' Pods' + (e.forced ? ', von Hand ausgelöst' : '') };
      },
      smokeStart: function (e, F) {
        return { title: 'Smoke-Test startet', detail: e.rpsPerPod + ' rps je Pod auf ' + e.pods + ' Pods für ' + F.secs(e.seconds) + ', nur synthetisch' };
      },
      measure: function (e, F, A) {
        var res = { successful: 'bestanden', failed: 'über dem Grenzwert', inconclusive: 'ohne Urteil' }[e.result];
        var name = e.stage === 'smoke' ? 'Smoke-Messung' : 'Messung ' + e.index + ' von ' + e.of + (e.stage === 'post' ? ' nach der Umschaltung' : ' bei ' + e.weight + ' %');
        var detail = e.result === 'inconclusive'
          ? F.n(e.requests) + ' Requests im Fenster, nötig sind ' + A.analysis.minRequests
          : deWindow(e, F, A);
        return { title: name + ': ' + res, detail: detail };
      },
      analysisDone: function (e) {
        if (e.result === 'failed') { return { title: 'Analyse fehlgeschlagen', detail: e.failed + ' von ' + e.measured + ' Fenstern über dem Grenzwert, erlaubt ist 1' }; }
        if (e.result === 'inconclusive') { return { title: 'Analyse ohne Urteil', detail: e.inconclusive + ' Fenster mit zu wenig Requests, erlaubt ist 1' }; }
        return { title: 'Analyse bestanden', detail: e.measured + ' von ' + e.measured + ' Fenstern im Rahmen' };
      },
      promote: function (e) {
        return { title: 'Umschaltung: 100 % Traffic auf v42', detail: 'Der aktive Service zeigt auf v42' + (e.forced ? ', von Hand ausgelöst' : '') };
      },
      switchBack: function (e, F, A) {
        return { title: 'Zurück auf v41', detail: F.secs(e.after) + ' nach der Umschaltung; ' + deWindow(e, F, A) };
      },
      abort: function (e, F, A) {
        if (e.reason === 'smokeFailed') { return { title: 'Abbruch vor der Umschaltung', detail: 'Smoke-Test: ' + deWindow(e, F, A) }; }
        if (e.reason === 'deadline') { return { title: 'Abbruch: Deadline überschritten', detail: 'Nach ' + F.secs(e.seconds) + ' sind ' + e.ready + ' von ' + e.desired + ' v42-Pods Ready' }; }
        if (e.reason === 'human') { return { title: 'Abbruch von Hand', detail: 'Traffic geht vollständig zurück auf v41' }; }
        return { title: 'Abbruch bei ' + e.weight + ' %', detail: 'Traffic geht vollständig zurück auf v41' };
      },
      paused: function (e, F, A) {
        return { title: 'Pausiert bei ' + e.weight + ' %', detail: F.n(e.requests) + ' Requests je Fenster, nötig sind ' + A.analysis.minRequests + '. Der Controller wartet auf einen Menschen.' };
      },
      complete: function (e, F) {
        if (e.result === 'rolledBack') { return { title: 'v41 läuft wieder auf allen Replikas', detail: 'Undo abgeschlossen' }; }
        if (e.result === 'rolledForward') { return { title: 'v42 trägt den gesamten Traffic', detail: 'Vorwärts ausgerollt' }; }
        return { title: 'Rollout abgeschlossen', detail: e.warmUntil != null ? 'v42 ist live; v41 bleibt bis ' + F.clock(e.warmUntil) + ' warm' : 'v42 läuft auf allen Replikas' };
      },
      stalled: function (e, F) {
        return { title: 'Rollout hängt', detail: 'Seit ' + F.secs(e.seconds) + ' kein Fortschritt: ' + e.ready + ' von ' + e.desired + ' Ready, ' + e.unavailable + ' v42-Pods nicht Ready. Ein Deployment rollt nicht selbst zurück.' };
      },
      alert: function (e, F) {
        if (e.rule === 'RolloutStalled') { return { title: 'Alert RolloutStalled', detail: 'Fortschritts-Deadline von ' + F.secs(e.threshold) + ' überschritten' }; }
        if (e.rule === 'HighLatencyP95') { return { title: 'Alert HighLatencyP95', detail: 'p95 ' + F.ms(e.observed) + ' seit ' + F.secs(e.forSeconds) + ' über ' + F.ms(e.threshold) }; }
        return { title: 'Alert ' + e.rule, detail: F.ratio(e.observed) + ' Fehler seit ' + F.secs(e.forSeconds) + ' über ' + F.ratio(e.threshold) };
      },
      alertResolved: function (e) { return { title: 'Alert ' + e.rule + ' beendet', detail: 'Die Bedingung trifft nicht mehr zu' }; },
      human: function (e, F) {
        var c = e.candidate || {};
        var s = e.stable || {};
        if (e.forced) { return { title: 'Erzwungener Befehl: ' + e.decision, detail: 'Was-wäre-wenn-Lauf' }; }
        if (e.decision === 'rollForward') {
          return { title: 'Mensch rollt vorwärts aus', detail: 'v41 liefert ' + F.ratio(s.errorRatio) + ' Fehler, v42 ' + F.ratio(c.errorRatio) + ' bei ' + F.n(c.requests) + ' Requests. Zurück zu v41 würde nichts heilen.' };
        }
        if (e.decision === 'resume') {
          return { title: 'Mensch gibt den Rollout frei', detail: 'v42 über längere Zeit geprüft: ' + F.ratio(c.errorRatio) + ' Fehler, p95 ' + F.ms(c.p95Ms) + ' bei ' + F.n(c.requests) + ' Requests' };
        }
        if (e.decision === 'rollback') {
          if (!c.requests) { return { title: 'Mensch rollt zurück', detail: 'v42 hat keinen Traffic bekommen, der Rollout kommt nicht voran' }; }
          return { title: 'Mensch rollt zurück', detail: 'v42 über längere Zeit geprüft: ' + F.ratio(c.errorRatio) + ' Fehler, p95 ' + F.ms(c.p95Ms) + ' bei ' + F.n(c.requests) + ' Requests' };
        }
        return { title: 'Mensch greift nicht ein', detail: 'Die Metriken geben keinen Anlass' };
      },
      blip: function (e, F) {
        return { title: F.n(e.errors) + ' Requests enden mit 502', detail: e.pods + ' Pods wurden entfernt, während der Load Balancer sie noch im Verkehr hatte' };
      },
      fault: function (e, F) {
        if (e.effect === 'migration') { return { title: 'Migration von v42 ändert das Schema', detail: e.version + ' scheitert ab jetzt bei ' + F.ratio(e.value) + ' der Requests' }; }
        if (e.effect === 'neverReady') { return { title: e.pods + ' v42-Pods werden nicht Ready', detail: 'Die Readiness-Probe schlägt dauerhaft fehl' }; }
        if (e.effect === 'slow') { return { title: 'v42 wird unter Last langsam', detail: 'p95 ' + F.ms(e.value) + ' bei ' + F.d(e.load, 1) + ' rps je Pod' }; }
        return { title: 'v42 beantwortet Requests mit 5xx', detail: F.ratio(e.value) + ' der Requests an v42 scheitern' };
      }
    },

    /*
     * Key moments: one chapter of a run in plain language. Each entry gets the
     * leading event, the formatters, the model assumptions and a small context
     * (configuration, events at the same time). Returning null falls back to the
     * event text above.
     */
    'moment': {
      baseline: function (e, F, A, c) {
        var plan = {
          rolling: 'Geplant ist ein Rolling Update: Die Pods werden schrittweise getauscht, geprüft wird dabei nur, ob neue Pods Ready melden.',
          bluegreen: 'Geplant ist Blue/Green: v42 startet vollständig daneben, wird synthetisch getestet und übernimmt dann den gesamten Traffic in einem Schritt.',
          canary: 'Geplant ist ein Canary: v42 bekommt zuerst ' + A.canary.steps[0] + ' % des Traffics und nur dann mehr, wenn die Messwerte im Rahmen bleiben.'
        }[c.cfg.strategy];
        return {
          label: 'Ausgangslage',
          title: 'v41 läuft stabil',
          text: c.replicas + ' Pods der stabilen Version v41 bedienen den gesamten Traffic von ' + F.rps(c.rps) + '. ' + plan
        };
      },
      deploy: function (e, F, A, c) {
        var s = c.find('scale');
        var text = 'Der Controller beginnt, ' + e.version + ' auszurollen.';
        if (s && s.preview) {
          text = 'Der Controller startet die Preview-Umgebung: ' + deChanges(s) + ' Pods. Nutzer-Traffic bekommt v42 noch nicht.';
        } else if (s && s.forWeight != null) {
          text = 'Der Controller startet die Pods für ' + s.forWeight + ' % Traffic: ' + deChanges(s) + '. Bis sie Ready sind, bleibt der gesamte Traffic auf v41.';
        } else if (s) {
          text = 'Der Controller tauscht die ersten Pods: ' + deChanges(s) + '. Neue Pods bekommen Traffic, sobald sie Ready sind.';
        }
        return { label: 'Rollout startet', title: e.version + ' wird ausgerollt', text: text };
      },
      weight: function (e, F, A, c) {
        if (e.weight >= 100) {
          return {
            label: '100 % auf v42',
            title: 'v42 bekommt den gesamten Traffic',
            text: e.pods + ' v42-Pods bedienen jetzt alle Requests' + (e.forced ? ', von Hand ausgelöst.' : '.')
          };
        }
        return {
          label: c.strategy + ' ' + e.weight + ' %',
          title: e.weight + ' % des Traffics gehen auf v42',
          text: e.pods + ' v42-Pods sind Ready und bekommen ' + e.weight + ' % der Requests, der Rest bleibt auf v41. Ab jetzt misst die Analyse alle ' +
            F.secs(A.analysis.intervalSeconds) + ' Fehlerrate und p95-Latenz von v42, bis zu ' + A.analysis.count + ' Mal.'
        };
      },
      smokeStart: function (e, F, A, c) {
        var real = c.rps / c.replicas;
        return {
          label: 'Smoke-Test',
          title: 'v42 wird synthetisch getestet',
          text: e.pods + ' v42-Pods laufen in der Preview und bekommen ' + F.secs(e.seconds) + ' lang ' + e.rpsPerPod + ' rps je Pod, rein synthetisch. ' +
            'Unter Nutzer-Traffic wären es rund ' + F.d(real, real % 1 === 0 ? 0 : 1) + ' rps je Pod.'
        };
      },
      measure: function (e, F, A, c) {
        var where = e.stage === 'smoke' ? 'im Smoke-Test' : e.stage === 'post' ? 'nach der Umschaltung' : 'bei ' + e.weight + ' % Traffic';
        if (e.result === 'failed') {
          return {
            label: 'Grenzwert überschritten',
            title: 'Eine Messung liegt über dem Grenzwert',
            text: 'Messfenster ' + e.index + ' von ' + e.of + ' ' + where + ': ' + deWhich(c.which(e), F) + ' bei ' + F.n(e.requests) + ' Requests an v42. ' +
              'Erlaubt ist ' + A.analysis.failureLimit + ' Fenster über dem Grenzwert; das nächste stoppt den Rollout.'
          };
        }
        if (e.result === 'inconclusive') {
          return {
            label: 'Messung ohne Urteil',
            title: 'Zu wenige Requests für ein Urteil',
            text: 'Messfenster ' + e.index + ' von ' + e.of + ' ' + where + ': v42 hat ' + F.n(e.requests) + ' Requests bekommen, für ein Urteil sind ' +
              A.analysis.minRequests + ' nötig. ' + (e.errorRatio > 0 ? 'Die gemessene Fehlerrate von ' + F.ratio(e.errorRatio) + ' zählt deshalb nicht.' : 'Die gemessenen Werte zählen deshalb nicht.')
          };
        }
        return null;
      },
      analysisDone: function (e, F, A) {
        if (e.result !== 'successful') { return null; }
        var good = e.measured - (e.failed || 0) - (e.inconclusive || 0);
        var where = e.stage === 'post' ? 'nach der Umschaltung' : e.stage === 'smoke' ? 'im Smoke-Test' : 'bei ' + e.weight + ' % Traffic';
        return {
          label: 'Analyse bestanden',
          title: 'Die Analyse ist bestanden',
          text: good + ' von ' + e.measured + ' Messfenstern ' + where + ' blieben im Rahmen: höchstens ' + F.ratio(A.analysis.maxErrorRatio) +
            ' Fehler und p95 bis ' + F.ms(A.analysis.maxP95Ms) + '.'
        };
      },
      promote: function (e, F, A, c) {
        var smoke = c.find('measure', function (m) { return m.stage === 'smoke' && m.result === 'successful'; });
        return {
          label: 'Umschaltung',
          title: '100 % des Traffics gehen auf v42',
          text: (smoke ? 'Der Smoke-Test war grün: ' + F.ratio(smoke.errorRatio) + ' Fehler und p95 ' + F.ms(smoke.p95Ms) + ' bei ' + F.n(smoke.requests) + ' synthetischen Requests. ' : '') +
            c.strategy + ' schaltet den gesamten Traffic in einem Schritt auf v42' + (e.forced ? ', von Hand ausgelöst' : '') +
            '. v41 bleibt warm, und die Analyse misst ab jetzt unter echtem Traffic.'
        };
      },
      switchBack: function (e, F, A, c) {
        var done = c.find('analysisDone');
        return {
          label: 'Zurück auf v41',
          title: c.strategy + ' schaltet zurück auf v41',
          text: (done ? done.failed + ' von ' + done.measured + ' Messfenstern nach der Umschaltung lagen über dem Grenzwert, zuletzt ' : 'Die Analyse maß ') +
            deWhich(c.which(e), F) + '. ' + F.secs(e.after) + ' nach der Umschaltung leitet der Controller den gesamten Traffic zurück auf v41, das noch warm bereitstand.'
        };
      },
      abort: function (e, F, A, c) {
        if (e.reason === 'smokeFailed') {
          return {
            label: 'Abbruch vor der Umschaltung',
            title: 'Der Smoke-Test stoppt v42',
            text: 'Der Smoke-Test zeigt ' + deWhich(c.which(e), F) + ' bei ' + F.n(e.requests) + ' synthetischen Requests. ' + c.strategy +
              ' bricht ab, bevor v42 Nutzer-Traffic bekommt.'
          };
        }
        if (e.reason === 'deadline') {
          return {
            label: 'Abbruch: Deadline',
            title: 'Der Controller bricht nach ' + F.secs(e.seconds) + ' ab',
            text: 'Nach ' + F.secs(e.seconds) + ' ' + (e.ready === 0 ? 'ist kein v42-Pod' : 'sind nur ' + e.ready + ' von ' + e.desired + ' v42-Pods') +
              ' Ready. Die Fortschritts-Deadline ist damit überschritten, und der Controller bricht von selbst ab. Der gesamte Traffic liegt auf v41.'
          };
        }
        if (e.reason === 'human') {
          var h = c.find('human');
          var hc = h && h.candidate && h.candidate.requests ? h.candidate : null;
          return {
            label: 'Abbruch von Hand',
            title: 'Ein Mensch bricht den Rollout ab',
            text: (hc ? 'Über die letzten ' + F.secs(A.human.reviewWindowSeconds) + ' zeigt v42 ' + F.ratio(hc.errorRatio) + ' Fehler und p95 ' + F.ms(hc.p95Ms) + ' bei ' +
              F.n(hc.requests) + ' Requests. Auf dieser Grundlage bricht ein Mensch ab. ' : '') + 'Der gesamte Traffic geht zurück auf v41.'
          };
        }
        var done = c.find('analysisDone');
        return {
          label: 'Auto-Abbruch',
          title: 'Der Controller bricht bei ' + e.weight + ' % ab',
          text: (done ? done.failed + ' von ' + done.measured + ' Messfenstern lagen über dem Grenzwert, zuletzt ' : 'Die Analyse maß ') + deWhich(c.which(e), F) +
            '. Der Controller bricht ohne menschliches Zutun ab und leitet den gesamten Traffic zurück auf v41.'
        };
      },
      paused: function (e, F, A) {
        return {
          label: 'Pause: kein Urteil',
          title: 'Der Controller pausiert bei ' + e.weight + ' %',
          text: 'Mit ' + F.n(e.requests) + ' Requests je Messfenster bleibt die Analyse ohne Urteil, nötig wären ' + A.analysis.minRequests +
            '. Der Controller rollt weder weiter aus noch zurück: v42 behält ' + e.weight + ' % des Traffics, bis ein Mensch entscheidet.'
        };
      },
      stalled: function (e, F) {
        return {
          label: 'Rollout hängt',
          title: 'Der Rollout bleibt stehen',
          text: 'Seit ' + F.secs(e.seconds) + ' gibt es keinen Fortschritt: ' + e.unavailable + ' v42-Pods sind nicht Ready, nur ' + e.ready + ' von ' + e.desired +
            ' gewünschten Pods sind Ready. Ein Deployment meldet das nur. Es rollt nicht von selbst zurück.'
        };
      },
      alert: function (e, F, A) {
        var human = ' Im Modell sieht sich das ein Mensch ' + F.secs(A.human.responseSeconds) + ' später an.';
        if (e.rule === 'RolloutStalled') {
          return {
            label: 'Alert: Rollout hängt',
            title: 'Der Alert ' + e.rule + ' löst aus',
            text: 'Die Fortschritts-Deadline von ' + F.secs(e.threshold) + ' ist überschritten.' + human
          };
        }
        if (e.rule === 'HighLatencyP95') {
          return {
            label: 'Alert: Latenz',
            title: 'Der Alert ' + e.rule + ' löst aus',
            text: 'Die p95-Latenz aller Requests liegt seit ' + F.secs(e.forSeconds) + ' über ' + F.ms(e.threshold) + ', zuletzt bei ' + F.ms(e.observed) + '.' + human
          };
        }
        return {
          label: 'Alert: Fehlerrate',
          title: 'Der Alert ' + e.rule + ' löst aus',
          text: 'Die Fehlerrate aller Requests liegt seit ' + F.secs(e.forSeconds) + ' über ' + F.ratio(e.threshold) + ', zuletzt bei ' + F.ratio(e.observed) + '.' + human
        };
      },
      human: function (e, F, A) {
        var k = e.candidate || {};
        var s = e.stable || {};
        var span = F.secs(A.human.reviewWindowSeconds);
        if (e.forced) { return null; }
        if (e.decision === 'rollForward') {
          return {
            label: 'Mensch rollt vorwärts',
            title: 'Ein Mensch entscheidet: vorwärts',
            text: 'Über die letzten ' + span + ' liefert v41 ' + F.ratio(s.errorRatio) + ' Fehler, v42 dagegen ' + F.ratio(k.errorRatio) + ' bei ' + F.n(k.requests) +
              ' Requests. Die Fehler kommen also von der alten Version, ein Rollback würde nichts heilen. Der Mensch lässt v42 auf alle Replikas ausrollen.'
          };
        }
        if (e.decision === 'resume') {
          return {
            label: 'Freigabe von Hand',
            title: 'Ein Mensch gibt den Rollout frei',
            text: 'Über die letzten ' + span + ' zeigt v42 ' + F.ratio(k.errorRatio) + ' Fehler und p95 ' + F.ms(k.p95Ms) + ' bei ' + F.n(k.requests) +
              ' Requests. Das genügt für die Freigabe, und der Controller setzt den Rollout fort.'
          };
        }
        if (e.decision === 'rollback') {
          return {
            label: 'Mensch rollt zurück',
            title: 'Ein Mensch rollt zurück',
            text: (k.requests
              ? 'Über die letzten ' + span + ' zeigt v42 ' + F.ratio(k.errorRatio) + ' Fehler und p95 ' + F.ms(k.p95Ms) + ' bei ' + F.n(k.requests) + ' Requests.'
              : 'v42 hat keinen einzigen Request bekommen, und der Rollout kommt nicht voran.') +
              ' Ein Mensch löst das Undo aus: v41 kommt zurück auf alle Replikas.'
          };
        }
        return null;
      },
      complete: function (e, F, A, c) {
        if (e.result === 'rolledBack') {
          return { label: 'v41 wieder überall', title: 'v41 läuft wieder auf allen Replikas', text: 'Das Undo ist abgeschlossen: Alle ' + c.replicas + ' Replikas laufen wieder mit v41.' };
        }
        if (e.result === 'rolledForward') {
          return { label: 'v42 trägt alles', title: 'v42 trägt den gesamten Traffic', text: 'v42 läuft auf allen ' + c.replicas + ' Replikas und bedient den gesamten Traffic.' };
        }
        return {
          label: 'v42 ist live',
          title: 'Der Rollout ist abgeschlossen',
          text: e.warmUntil != null
            ? 'v42 bedient den gesamten Traffic. v41 bleibt noch bis ' + F.clock(e.warmUntil) + ' warm.'
            : (c.find('blip')
              ? 'v42 läuft auf allen ' + c.replicas + ' Replikas; der Load Balancer schickt aber noch ' + F.secs(A.drain.blipSeconds) + ' lang einen Rest an die gerade beendeten v41-Pods.'
              : 'v42 läuft auf allen ' + c.replicas + ' Replikas und bedient den gesamten Traffic.')
        };
      },
      blip: function (e, F, A, c) {
        return {
          label: c.nth === 0 ? '502 beim Pod-Tausch' : 'Wieder 502',
          title: F.n(e.errors) + ' Requests enden mit 502',
          text: e.pods + ' Pods werden beendet, während der Load Balancer ihnen noch ' + F.secs(A.drain.blipSeconds) + ' lang Requests schickt. ' +
            'Es fehlt der Graceful Drain: Ein preStop-Hook nähme die Pods erst aus dem Verkehr und würde sie danach stoppen.'
        };
      },
      fault: function (e, F) {
        var blind = ' Die Controller kennen die Ursache nicht. Sie sehen nur die Folgen in ihren Messwerten.';
        if (e.effect === 'migration') {
          return {
            label: 'Migration bricht v41',
            title: 'Die Migration von v42 bricht v41',
            text: 'Beim Start ändert v42 das Datenbankschema. Die alte Version kommt damit nicht zurecht: ' + F.ratio(e.value) + ' der Requests an ' + e.version + ' scheitern ab jetzt.' + blind
          };
        }
        if (e.effect === 'neverReady') {
          return {
            label: 'v42 wird nicht Ready',
            title: e.pods + ' v42-Pods werden nicht Ready',
            text: 'Die Readiness-Probe der neuen Pods schlägt dauerhaft fehl. Sie bekommen deshalb keinen Traffic, und der Rollout wartet auf sie.'
          };
        }
        if (e.effect === 'slow') {
          return {
            label: 'v42 wird langsam',
            title: 'v42 wird unter Last langsam',
            text: 'Bei ' + F.d(e.load, 1) + ' rps je Pod steigt die p95-Latenz von v42 auf ' + F.ms(e.value) + '.' + blind
          };
        }
        return {
          label: 'v42 liefert 5xx',
          title: 'v42 beantwortet Requests mit 5xx',
          text: F.ratio(e.value) + ' der Requests an v42 scheitern.' + blind
        };
      }
    },
    'moment.hidden': function (title, detail) { return 'Was kein Controller weiß: ' + title + (detail ? ' (' + detail + ')' : '') + '.'; },
    'moment.also': function (title, detail) { return 'Gleichzeitig: ' + title + (detail ? ' (' + detail + ')' : '') + '.'; },

    'verdict': {
      state: {
        cleanPromoted: 'Ausgerollt ohne Auswirkung',
        cleanStopped: 'Gestoppt ohne Auswirkung',
        latent: 'Ausgerollt, Defekt unentdeckt',
        signOff: 'Ausgerollt nach Freigabe von Hand',
        blips: 'Ausgerollt mit 502-Fehlern',
        promotedImpact: 'Ausgerollt mit Auswirkung',
        stoppedPartial: function (w) { return 'Gestoppt bei ' + w + ' % Traffic'; },
        stoppedByHand: 'Von Hand gestoppt',
        stoppedLate: 'Gestoppt nach vollem Traffic',
        compromised: 'Ausgerollt, v41 dabei gebrochen',
        rolledForward: 'Von Hand vorwärts ausgerollt',
        incomplete: 'Nicht abgeschlossen'
      },
      headline: {
        'rolling.promoted': function (v, F) {
          return 'Rolling Update hat v42 in ' + F.dur(v.settle) + ' auf alle ' + v.replicas + ' Replikas gebracht.';
        },
        'rolling.rolledBack': function (v, F) {
          return 'Rolling Update hat v42 vollständig ausgerollt, denn es prüft nur Readiness. Der Alert ' + v.alertRule + ' kam bei ' + F.clock(v.alertAt) + ', ein Mensch hat bei ' + F.clock(v.humanAt) + ' zurückgerollt.';
        },
        'rolling.stalled': function (v, F) {
          return 'Rolling Update blieb stehen: Nach ' + F.secs(v.stall.seconds) + ' ohne Fortschritt waren ' + v.stall.ready + ' von ' + v.stall.desired + ' Pods Ready. Ein Deployment rollt nicht selbst zurück. Das hat bei ' + F.clock(v.humanAt) + ' ein Mensch getan.';
        },
        'bluegreen.promoted': function (v) {
          return 'Blue/Green hat nach grünem Smoke-Test auf v42 umgeschaltet und die Umschaltung mit ' + v.windows + ' sauberen Messfenstern bestätigt.';
        },
        'bluegreen.smokeFailed': function (v, F) {
          return 'Blue/Green hat v42 vor der Umschaltung gestoppt: Der Smoke-Test zeigte ' + deWhich(v, F) + ' bei ' + F.n(v.requests) + ' synthetischen Requests.';
        },
        'deadline': function (v, F) {
          return v.strategyName + ' hat nach ' + F.secs(v.deadline.seconds) + ' abgebrochen, weil ' + (v.deadline.ready === 0 ? 'kein v42-Pod' : 'nur ' + v.deadline.ready + ' von ' + v.deadline.desired + ' v42-Pods') + ' Ready wurde.';
        },
        'bluegreen.switchedBack': function (v, F) {
          return 'Blue/Green hat ' + F.secs(v.switchAfter) + ' nach der Umschaltung auf v41 zurückgeschaltet. Der Smoke-Test war grün; unter vollem Traffic maß die Analyse ' + deWhich(v, F) + '.';
        },
        'canary.promoted': function (v) {
          return 'Canary hat v42 in ' + v.steps + ' Stufen auf 100 % gebracht. Jede Analyse blieb im Rahmen.';
        },
        'canary.signOff': function (v, F) {
          return 'Canary pausierte bei ' + v.pauseWeight + ' %, weil ' + F.n(v.pauseRequests) + ' Requests je Fenster kein Urteil erlauben. Nach der Freigabe von Hand lief der Rollout bis 100 % durch.';
        },
        'canary.analysisFailed': function (v, F) {
          return 'Canary hat bei ' + v.abortWeight + ' % Traffic abgebrochen: ' + v.failedWindows + ' von ' + v.measuredWindows + ' Messfenstern lagen über dem Grenzwert, zuletzt ' + deWhich(v, F) + '.';
        },
        'canary.humanAbort': function (v, F) {
          return 'Canary konnte bei ' + v.pauseWeight + ' % nicht urteilen: ' + F.n(v.pauseRequests) + ' Requests je Fenster, nötig sind ' + v.minRequests + '. Nach der Pause hat ein Mensch bei ' + F.clock(v.humanAt) + ' abgebrochen.';
        },
        'canary.rolledForward': function (v, F) {
          return 'Canary hat v42 als gesund gemessen, während v41 ' + F.ratio(v.stableErrorRatio) + ' Fehler lieferte. Ein Mensch hat bei ' + F.clock(v.humanAt) + ' entschieden, vorwärts auszurollen.';
        },
        'canary.rolledForwardPaused': function (v, F) {
          return 'Canary pausierte bei ' + v.pauseWeight + ' %, weil ' + F.n(v.pauseRequests) + ' Requests je Fenster kein Urteil erlauben. Währenddessen lieferte v41 ' + F.ratio(v.stableErrorRatio) + ' Fehler; ein Mensch hat bei ' + F.clock(v.humanAt) + ' entschieden, vorwärts auszurollen.';
        },
        'generic': function (v) { return v.strategyName + ': ' + v.result + '.'; }
      },
      detail: {
        none: 'Kein Nutzer-Request ist fehlgeschlagen oder langsam geworden.',
        neverSeen: 'v42 hat nie Nutzer-Traffic bekommen.',
        latent: 'v42 läuft jetzt mit einem Defekt, den bei diesem Traffic keine Messung auslösen konnte.',
        blips: function (n, total, share, horizon, F) { return F.n(n) + ' von ' + F.n(total) + ' Requests in ' + horizon + ' endeten mit 502 (' + share + '), weil Pods ohne Drain verschwanden, während der Load Balancer sie noch kannte.'; },
        blipsOf: function (n, included, F) { return (included ? 'Davon endeten ' + F.n(n) + ' mit 502' : 'Dazu kamen ' + F.n(n) + ' Requests mit 502') + ', weil Pods ohne Drain verschwanden.'; },
        blipsHealthy: 'Am Release selbst war nichts falsch.',
        failed: function (n, total, share, horizon, F) { return F.n(n) + ' von ' + F.n(total) + ' Requests in ' + horizon + ' sind fehlgeschlagen (' + share + ').'; },
        slow: function (n, total, share, limit, horizon, F) { return F.n(n) + ' von ' + F.n(total) + ' Requests in ' + horizon + ' fielen in Fenster mit p95 über ' + F.ms(limit) + ' (' + share + ').'; },
        both: function (failed, slow, total, share, horizon, F) { return F.n(failed) + ' Requests sind fehlgeschlagen, ' + F.n(slow) + ' fielen in zu langsame Fenster: zusammen ' + share + ' von ' + F.n(total) + ' Requests in ' + horizon + '.'; },
        maxShare: function (p) { return 'v42 hat höchstens ' + p + ' % des Traffics bekommen.'; },
        compromised: 'Die Fehler stammen von v41: Die Schema-Migration von v42 hat die alten Pods gebrochen, solange sie noch Traffic bekamen.',
        whatIf: function (n, base, F) { return 'Ein Rollback hätte es verschlimmert. Im selben Modell scheitern dann ' + F.n(n) + ' statt ' + F.n(base) + ' Requests, weil v41 mit dem neuen Schema dauerhaft Fehler liefert.'; },
        signOff: 'Der Preis war ein Mensch, der die Pause auflösen musste.'
      },
      figure: {
        impact: 'Betroffene Requests',
        impactNone: 'kein Nutzer-Request betroffen',
        impactNote: {
          failed: function (share, horizon) { return 'fehlgeschlagen, ' + share + ' aller Requests in ' + horizon; },
          slow: function (share, horizon, limit, F) { return 'in Fenstern mit p95 über ' + F.ms(limit) + ', ' + share + ' aller Requests in ' + horizon; },
          both: function (share, horizon) { return 'fehlgeschlagen oder zu langsam, ' + share + ' aller Requests in ' + horizon; },
          blips: function (share, horizon) { return 'mit 502 beendet, ' + share + ' aller Requests in ' + horizon; }
        },
        maxShare: 'Max. Traffic auf v42',
        maxShareNote: 'höchster Anteil des Kandidaten',
        settle: 'Zeit bis zum Ergebnis',
        settleAuto: 'ab Rollout-Start, ohne Eingriff',
        settleHuman: function (n) { return 'ab Rollout-Start, ' + (n === 1 ? '1 Eingriff' : n + ' Eingriffe') + ' von Hand'; },
        settleNone: 'im Modellzeitraum nicht abgeschlossen'
      }
    },

    'score': {
      shown: 'angezeigt',
      show: function (name) { return name + ' anzeigen'; },
      lowest: 'geringste Auswirkung',
      highest: 'größte Auswirkung',
      tie: 'Alle drei Strategien kommen hier ohne betroffene Requests durch.',
      tieSome: function (n, F) { return 'Alle drei Strategien landen hier bei ' + F.n(n) + ' betroffenen Requests.'; },
      summary: function (best, bestN, worst, worstN, F) {
        return 'Geringste Auswirkung: ' + best + ' mit ' + F.n(bestN) + ' betroffenen Requests. Größte: ' + worst + ' mit ' + F.n(worstN) + '.';
      },
      impact: 'Betroffene Requests',
      maxShare: 'Max. Traffic auf v42',
      settle: 'Zeit bis zum Ergebnis',
      human: 'Eingriffe von Hand',
      peakPods: 'Pods in der Spitze',
      barAria: function (n, max, F) { return F.n(n) + ' von höchstens ' + F.n(max) + ' in diesem Vergleich'; }
    },

    'manifest': {
      file: { rolling: 'deployment.yaml', bluegreen: 'rollout-bluegreen.yaml', canary: 'rollout-canary.yaml' },
      legendStrategy: 'S: von der Strategie bestimmt',
      legendDrain: 'D: vom Drain-Schalter bestimmt',
      markStrategy: 'Strategie',
      markDrain: 'Drain'
    },

    'assume': {
      group: {
        base: 'Grundgerüst', pod: 'Pod', traffic: 'Traffic (rps)', drain: 'Drain', rolling: 'Rolling Update', blueGreen: 'Blue/Green',
        canary: 'Canary', analysis: 'Analyse', alerts: 'Alerting', human: 'Mensch', slo: 'SLO', faults: 'Fehlerprofile'
      }
    }
  };

  /* ---------------------------------------------------------------- */
  /* Runtime texts: English                                            */
  /* ---------------------------------------------------------------- */

  var EN = {
    'doc.title': 'Tedd Schreiner · DevOps Engineer',
    'doc.description': 'Personal website of Tedd Schreiner, DevOps Engineer: services, competencies, case studies and career, plus an interactive Release Trace Lab as a reference model.',

    'play': 'Play',
    'pause': 'Pause',
    'replay': 'Play from the start',
    'clock.of': function (end) { return 'of ' + end; },

    'copied': 'Address copied',
    'copyFailed': 'Copying is not possible. The address is info@teddschreiner.de',
    'err.name': 'Enter your name, at least 2 characters.',
    'err.message': function (n) { return 'Describe your topic in at least 20 characters. So far there are ' + n + '.'; },
    'mail.subject': function (topic) { return 'About: ' + topic; },
    'mail.body': function (message, name) { return 'Hello Tedd,\n\n' + message + '\n\nBest regards\n' + name; },
    'mail.ph.message': '[Your message]',
    'mail.ph.name': '[Your name]',

    'pal.group.nav': 'Go to',
    'pal.group.preset': 'Scenario',
    'pal.group.strategy': 'Strategy',
    'pal.group.action': 'Action',
    'pal.theme': 'Toggle color scheme',
    'pal.lang': 'Switch language to German',
    'pal.contact': 'Open email draft',
    'pal.copy': 'Copy email address',
    'pal.count': function (n) { return n === 1 ? '1 command' : n + ' commands'; },

    'presets': {
      abort10: {
        title: 'Abort at 10%', meta: 'Canary · 5xx regression',
        question: 'Does a canary stop a faulty release before it reaches every user?'
      },
      lowtraffic: {
        title: 'Too little traffic for a verdict', meta: 'Canary · 5xx at 20 rps',
        question: 'What happens when the canary sees too few requests to judge?'
      },
      smoke: {
        title: 'Smoke green, production slow', meta: 'Blue/green · latency under load',
        question: 'Is a green smoke test enough to release all traffic?'
      },
      cautious: {
        title: 'The most cautious strategy loses', meta: 'Canary · schema migration',
        question: 'Can the most cautious strategy, of all things, cause the most damage?'
      },
      drain: {
        title: '502s despite a healthy release', meta: 'Rolling update · no drain',
        question: 'Why do requests fail when nothing is wrong with the new release?'
      },
      stalled: {
        title: 'Stalled is not a rollback', meta: 'Rolling update · v42 never ready',
        question: 'Does a stuck deployment roll back by itself?'
      }
    },

    'brief.custom': function (strategy, scenario, fault) {
      return scenario === 'healthy'
        ? 'Custom run: how does ' + strategy + ' go when nothing is wrong with v42?'
        : 'Custom run: how does ' + strategy + ' react to the fault “' + fault + '”?';
    },
    'brief.fault': function (scenario, fault) { return scenario === 'healthy' ? 'no fault' : 'Fault: ' + fault; },

    'step.next': 'Next',
    'step.restart': 'Start over',
    'step.count': function (i, n, label) { return label ? (i + '/' + n + ' · ' + label) : ('Moment ' + i + NBSP + '/' + NBSP + n); },
    'step.of': function (i, n) { return 'Moment ' + i + ' of ' + n; },
    'card.at': function (clock) { return 'at ' + clock; },
    'speed.label': function (x) { return 'Playback speed ' + x + ', change'; },
    'tab.focus': '(focus metric)',

    'phase': function (id, w) {
      switch (id) {
        case 'baseline': return 'Baseline';
        case 'rollout': return 'Rollout';
        case 'stalled': return 'Stalled';
        case 'undo': return 'Undo';
        case 'promoted': return 'v42 live';
        case 'rolledForward': return 'v42 live';
        case 'rolledBack': return 'v41 live';
        case 'preview': return 'Preview';
        case 'smoke': return 'Smoke';
        case 'postAnalysis': return 'Analysis at 100%';
        case 'warm': return 'v41 warm';
        case 'aborted': return 'Aborted';
        case 'switchedBack': return 'Switched back';
        case 'scaling': return 'Scaling for ' + w + '%';
        case 'analysis': return 'Analysis at ' + w + '%';
        case 'paused': return 'Paused at ' + w + '%';
        case 'rollForward': return 'Forward';
        default: return id;
      }
    },

    'podState': {
      starting: 'starting',
      unready: 'not ready',
      idle: 'ready, no traffic',
      serving: 'serving traffic',
      terminating: 'terminating'
    },
    'pods.row': function (version, role) { return version + ' ' + role; },
    'role.v41': 'stable',
    'role.v42': 'candidate',
    'pods.aria': function (version, ready, total) { return version + ': ' + ready + ' of ' + total + ' pods ready'; },

    'now.ready': function (ready, total) { return ready + ' of ' + total + ' ready'; },
    'now.none': 'no pods',
    'now.load': function (v, F) { return F.d(v, 1) + NBSP + 'rps per pod'; },
    'now.noTraffic': 'no traffic',
    'now.loadSyn': function (v, F) { return F.d(v, 1) + NBSP + 'rps per pod, synthetic only'; },

    'read.syn': 'synthetic',
    'read.sat': 'Saturation',
    'read.pods': 'Pods ready',
    'legend.total': 'all users',
    'legend.limit': 'limit',
    'limit.slo': function (v) { return 'SLO ' + v; },
    'chart': {
      errors: { name: 'Error rate', unit: '% of requests' },
      latency: { name: 'Latency p95', unit: 'ms by version' },
      traffic: { name: 'Traffic', unit: 'rps by version' }
    },
    'chart.aria': function (name) { return name + ' chart. The values at the playhead are in the line above.'; },

    'actor': { controller: 'Controller', analysis: 'Analysis', alert: 'Alerting', human: 'Human', world: 'World' },
    'actor.world.title': 'What really happens in the model. Controllers cannot see this.',
    'log.jump': function (clock) { return 'Jump to ' + clock; },

    'event': {
      deploy: function (e) { return { title: 'Rollout of ' + e.version + ' starts', detail: 'Image registry.example.com/demo-api:' + e.version }; },
      scale: function (e, F) {
        if (e.retired) { return { title: e.changes[0].version + ' scaled down', detail: enChanges(e) + ' pods' }; }
        if (e.preview) { return { title: 'Preview environment starts', detail: enChanges(e) + ' pods, no user traffic' }; }
        if (e.forWeight != null) { return { title: 'Pods for ' + e.forWeight + '% traffic', detail: enChanges(e) + ' pods' }; }
        return { title: 'Pods replaced', detail: enChanges(e) + (e.ready != null ? '; ' + e.ready + ' ready' : '') };
      },
      weight: function (e) {
        return { title: e.weight + '% of traffic on v42', detail: e.pods + ' pods' + (e.forced ? ', triggered by hand' : '') };
      },
      smokeStart: function (e, F) {
        return { title: 'Smoke test starts', detail: e.rpsPerPod + ' rps per pod on ' + e.pods + ' pods for ' + F.secs(e.seconds) + ', synthetic only' };
      },
      measure: function (e, F, A) {
        var res = { successful: 'passed', failed: 'over the limit', inconclusive: 'inconclusive' }[e.result];
        var name = e.stage === 'smoke' ? 'Smoke measurement' : 'Measurement ' + e.index + ' of ' + e.of + (e.stage === 'post' ? ' after the switch' : ' at ' + e.weight + '%');
        var detail = e.result === 'inconclusive'
          ? F.n(e.requests) + ' requests in the window, ' + A.analysis.minRequests + ' are needed'
          : enWindow(e, F, A);
        return { title: name + ': ' + res, detail: detail };
      },
      analysisDone: function (e) {
        if (e.result === 'failed') { return { title: 'Analysis failed', detail: e.failed + ' of ' + e.measured + ' windows over the limit, 1 is allowed' }; }
        if (e.result === 'inconclusive') { return { title: 'Analysis inconclusive', detail: e.inconclusive + ' windows with too few requests, 1 is allowed' }; }
        return { title: 'Analysis passed', detail: e.measured + ' of ' + e.measured + ' windows within limits' };
      },
      promote: function (e) {
        return { title: 'Switch: 100% of traffic on v42', detail: 'The active service points to v42' + (e.forced ? ', triggered by hand' : '') };
      },
      switchBack: function (e, F, A) {
        return { title: 'Back to v41', detail: F.secs(e.after) + ' after the switch; ' + enWindow(e, F, A) };
      },
      abort: function (e, F, A) {
        if (e.reason === 'smokeFailed') { return { title: 'Abort before the switch', detail: 'Smoke test: ' + enWindow(e, F, A) }; }
        if (e.reason === 'deadline') { return { title: 'Abort: deadline exceeded', detail: 'After ' + F.secs(e.seconds) + ', ' + e.ready + ' of ' + e.desired + ' v42 pods are ready' }; }
        if (e.reason === 'human') { return { title: 'Abort by hand', detail: 'All traffic returns to v41' }; }
        return { title: 'Abort at ' + e.weight + '%', detail: 'All traffic returns to v41' };
      },
      paused: function (e, F, A) {
        return { title: 'Paused at ' + e.weight + '%', detail: F.n(e.requests) + ' requests per window, ' + A.analysis.minRequests + ' are needed. The controller waits for a human.' };
      },
      complete: function (e, F) {
        if (e.result === 'rolledBack') { return { title: 'v41 runs on all replicas again', detail: 'Undo finished' }; }
        if (e.result === 'rolledForward') { return { title: 'v42 carries all traffic', detail: 'Rolled forward' }; }
        return { title: 'Rollout finished', detail: e.warmUntil != null ? 'v42 is live; v41 stays warm until ' + F.clock(e.warmUntil) : 'v42 runs on all replicas' };
      },
      stalled: function (e, F) {
        return { title: 'Rollout is stuck', detail: 'No progress for ' + F.secs(e.seconds) + ': ' + e.ready + ' of ' + e.desired + ' ready, ' + e.unavailable + ' v42 pods not ready. A Deployment does not roll back by itself.' };
      },
      alert: function (e, F) {
        if (e.rule === 'RolloutStalled') { return { title: 'Alert RolloutStalled', detail: 'Progress deadline of ' + F.secs(e.threshold) + ' exceeded' }; }
        if (e.rule === 'HighLatencyP95') { return { title: 'Alert HighLatencyP95', detail: 'p95 ' + F.ms(e.observed) + ' above ' + F.ms(e.threshold) + ' for ' + F.secs(e.forSeconds) }; }
        return { title: 'Alert ' + e.rule, detail: F.ratio(e.observed) + ' errors, above ' + F.ratio(e.threshold) + ' for ' + F.secs(e.forSeconds) };
      },
      alertResolved: function (e) { return { title: 'Alert ' + e.rule + ' resolved', detail: 'The condition no longer holds' }; },
      human: function (e, F) {
        var c = e.candidate || {};
        var s = e.stable || {};
        if (e.forced) { return { title: 'Forced command: ' + e.decision, detail: 'What-if run' }; }
        if (e.decision === 'rollForward') {
          return { title: 'Human rolls forward', detail: 'v41 returns ' + F.ratio(s.errorRatio) + ' errors, v42 ' + F.ratio(c.errorRatio) + ' over ' + F.n(c.requests) + ' requests. Going back to v41 would heal nothing.' };
        }
        if (e.decision === 'resume') {
          return { title: 'Human approves the rollout', detail: 'v42 checked over a longer period: ' + F.ratio(c.errorRatio) + ' errors, p95 ' + F.ms(c.p95Ms) + ' over ' + F.n(c.requests) + ' requests' };
        }
        if (e.decision === 'rollback') {
          if (!c.requests) { return { title: 'Human rolls back', detail: 'v42 received no traffic and the rollout makes no progress' }; }
          return { title: 'Human rolls back', detail: 'v42 checked over a longer period: ' + F.ratio(c.errorRatio) + ' errors, p95 ' + F.ms(c.p95Ms) + ' over ' + F.n(c.requests) + ' requests' };
        }
        return { title: 'Human does not step in', detail: 'The metrics give no reason to' };
      },
      blip: function (e, F) {
        return { title: F.n(e.errors) + ' requests end with 502', detail: e.pods + ' pods were removed while the load balancer still routed to them' };
      },
      fault: function (e, F) {
        if (e.effect === 'migration') { return { title: 'Migration of v42 changes the schema', detail: e.version + ' now fails ' + F.ratio(e.value) + ' of its requests' }; }
        if (e.effect === 'neverReady') { return { title: e.pods + ' v42 pods never become ready', detail: 'The readiness probe keeps failing' }; }
        if (e.effect === 'slow') { return { title: 'v42 turns slow under load', detail: 'p95 ' + F.ms(e.value) + ' at ' + F.d(e.load, 1) + ' rps per pod' }; }
        return { title: 'v42 answers requests with 5xx', detail: F.ratio(e.value) + ' of the requests to v42 fail' };
      }
    },

    'moment': {
      baseline: function (e, F, A, c) {
        var plan = {
          rolling: 'The plan is a rolling update: pods are swapped step by step, and the only check is whether new pods report ready.',
          bluegreen: 'The plan is blue/green: v42 starts in full next to v41, is tested synthetically and then takes all traffic in one step.',
          canary: 'The plan is a canary: v42 first receives ' + A.canary.steps[0] + '% of the traffic and only gets more while the measurements stay within limits.'
        }[c.cfg.strategy];
        return {
          label: 'Baseline',
          title: 'v41 runs stable',
          text: c.replicas + ' pods of the stable version v41 serve all traffic of ' + F.rps(c.rps) + '. ' + plan
        };
      },
      deploy: function (e, F, A, c) {
        var s = c.find('scale');
        var text = 'The controller starts rolling out ' + e.version + '.';
        if (s && s.preview) {
          text = 'The controller starts the preview environment: ' + enChanges(s) + ' pods. v42 receives no user traffic yet.';
        } else if (s && s.forWeight != null) {
          text = 'The controller starts the pods for ' + s.forWeight + '% of traffic: ' + enChanges(s) + '. Until they are ready, all traffic stays on v41.';
        } else if (s) {
          text = 'The controller swaps the first pods: ' + enChanges(s) + '. New pods receive traffic as soon as they are ready.';
        }
        return { label: 'Rollout starts', title: 'Rollout of ' + e.version + ' starts', text: text };
      },
      weight: function (e, F, A, c) {
        if (e.weight >= 100) {
          return {
            label: '100% on v42',
            title: 'v42 receives all traffic',
            text: e.pods + ' v42 pods now serve every request' + (e.forced ? ', triggered by hand.' : '.')
          };
        }
        return {
          label: c.strategy + ' ' + e.weight + '%',
          title: e.weight + '% of traffic goes to v42',
          text: e.pods + ' v42 pods are ready and receive ' + e.weight + '% of the requests; the rest stays on v41. From now on the analysis measures the error rate and p95 latency of v42 every ' +
            F.secs(A.analysis.intervalSeconds) + ', up to ' + A.analysis.count + ' times.'
        };
      },
      smokeStart: function (e, F, A, c) {
        var real = c.rps / c.replicas;
        return {
          label: 'Smoke test',
          title: 'v42 is tested synthetically',
          text: e.pods + ' v42 pods run in the preview and receive ' + e.rpsPerPod + ' rps per pod for ' + F.secs(e.seconds) + ', synthetic only. ' +
            'Under user traffic it would be about ' + F.d(real, real % 1 === 0 ? 0 : 1) + ' rps per pod.'
        };
      },
      measure: function (e, F, A, c) {
        var where = e.stage === 'smoke' ? 'in the smoke test' : e.stage === 'post' ? 'after the switch' : 'at ' + e.weight + '% of traffic';
        if (e.result === 'failed') {
          return {
            label: 'Limit exceeded',
            title: 'A measurement is over the limit',
            text: 'Measurement window ' + e.index + ' of ' + e.of + ' ' + where + ': ' + enWhich(c.which(e), F) + ' over ' + F.n(e.requests) + ' requests to v42. ' +
              A.analysis.failureLimit + ' window over the limit is allowed; the next one stops the rollout.'
          };
        }
        if (e.result === 'inconclusive') {
          return {
            label: 'Inconclusive measurement',
            title: 'Too few requests for a verdict',
            text: 'Measurement window ' + e.index + ' of ' + e.of + ' ' + where + ': v42 received ' + F.n(e.requests) + ' requests, and a verdict needs ' +
              A.analysis.minRequests + '. ' + (e.errorRatio > 0 ? 'The measured error rate of ' + F.ratio(e.errorRatio) + ' therefore does not count.' : 'The measured values therefore do not count.')
          };
        }
        return null;
      },
      analysisDone: function (e, F, A) {
        if (e.result !== 'successful') { return null; }
        var good = e.measured - (e.failed || 0) - (e.inconclusive || 0);
        var where = e.stage === 'post' ? 'after the switch' : e.stage === 'smoke' ? 'in the smoke test' : 'at ' + e.weight + '% of traffic';
        return {
          label: 'Analysis passed',
          title: 'The analysis has passed',
          text: good + ' of ' + e.measured + ' measurement windows ' + where + ' stayed within limits: at most ' + F.ratio(A.analysis.maxErrorRatio) +
            ' errors and p95 up to ' + F.ms(A.analysis.maxP95Ms) + '.'
        };
      },
      promote: function (e, F, A, c) {
        var smoke = c.find('measure', function (m) { return m.stage === 'smoke' && m.result === 'successful'; });
        return {
          label: 'Switch',
          title: '100% of traffic goes to v42',
          text: (smoke ? 'The smoke test was green: ' + F.ratio(smoke.errorRatio) + ' errors and p95 ' + F.ms(smoke.p95Ms) + ' over ' + F.n(smoke.requests) + ' synthetic requests. ' : '') +
            c.strategy + ' switches all traffic to v42 in one step' + (e.forced ? ', triggered by hand' : '') +
            '. v41 stays warm, and from now on the analysis measures under real traffic.'
        };
      },
      switchBack: function (e, F, A, c) {
        var done = c.find('analysisDone');
        return {
          label: 'Back to v41',
          title: c.strategy + ' switches back to v41',
          text: (done ? done.failed + ' of ' + done.measured + ' measurement windows after the switch were over the limit, most recently ' : 'The analysis measured ') +
            enWhich(c.which(e), F) + '. ' + F.secs(e.after) + ' after the switch the controller routes all traffic back to v41, which was still standing by warm.'
        };
      },
      abort: function (e, F, A, c) {
        if (e.reason === 'smokeFailed') {
          return {
            label: 'Abort before the switch',
            title: 'The smoke test stops v42',
            text: 'The smoke test shows ' + enWhich(c.which(e), F) + ' over ' + F.n(e.requests) + ' synthetic requests. ' + c.strategy +
              ' aborts before v42 receives user traffic.'
          };
        }
        if (e.reason === 'deadline') {
          return {
            label: 'Abort: deadline',
            title: 'The controller aborts after ' + F.secs(e.seconds),
            text: 'After ' + F.secs(e.seconds) + ', ' + (e.ready === 0 ? 'no v42 pod is' : 'only ' + e.ready + ' of ' + e.desired + ' v42 pods are') +
              ' ready. That exceeds the progress deadline, and the controller aborts by itself. All traffic is on v41.'
          };
        }
        if (e.reason === 'human') {
          var h = c.find('human');
          var hc = h && h.candidate && h.candidate.requests ? h.candidate : null;
          return {
            label: 'Abort by hand',
            title: 'A human aborts the rollout',
            text: (hc ? 'Over the last ' + F.secs(A.human.reviewWindowSeconds) + ' v42 shows ' + F.ratio(hc.errorRatio) + ' errors and p95 ' + F.ms(hc.p95Ms) + ' over ' +
              F.n(hc.requests) + ' requests. On that basis a human aborts. ' : '') + 'All traffic returns to v41.'
          };
        }
        var done = c.find('analysisDone');
        return {
          label: 'Automatic abort',
          title: 'The controller aborts at ' + e.weight + '%',
          text: (done ? done.failed + ' of ' + done.measured + ' measurement windows were over the limit, most recently ' : 'The analysis measured ') + enWhich(c.which(e), F) +
            '. The controller aborts without any human action and routes all traffic back to v41.'
        };
      },
      paused: function (e, F, A) {
        return {
          label: 'Pause: no verdict',
          title: 'The controller pauses at ' + e.weight + '%',
          text: 'With ' + F.n(e.requests) + ' requests per measurement window the analysis stays inconclusive; ' + A.analysis.minRequests +
            ' would be needed. The controller neither rolls on nor back: v42 keeps ' + e.weight + '% of the traffic until a human decides.'
        };
      },
      stalled: function (e, F) {
        return {
          label: 'Rollout is stuck',
          title: 'The rollout stops moving',
          text: 'There has been no progress for ' + F.secs(e.seconds) + ': ' + e.unavailable + ' v42 pods are not ready, and only ' + e.ready + ' of ' + e.desired +
            ' desired pods are ready. A Deployment merely reports that. It does not roll back by itself.'
        };
      },
      alert: function (e, F, A) {
        var human = ' In the model a human looks at it ' + F.secs(A.human.responseSeconds) + ' later.';
        if (e.rule === 'RolloutStalled') {
          return {
            label: 'Alert: rollout stuck',
            title: 'The ' + e.rule + ' alert fires',
            text: 'The progress deadline of ' + F.secs(e.threshold) + ' is exceeded.' + human
          };
        }
        if (e.rule === 'HighLatencyP95') {
          return {
            label: 'Alert: latency',
            title: 'The ' + e.rule + ' alert fires',
            text: 'The p95 latency of all requests has been above ' + F.ms(e.threshold) + ' for ' + F.secs(e.forSeconds) + ', most recently at ' + F.ms(e.observed) + '.' + human
          };
        }
        return {
          label: 'Alert: error rate',
          title: 'The ' + e.rule + ' alert fires',
          text: 'The error rate of all requests has been above ' + F.ratio(e.threshold) + ' for ' + F.secs(e.forSeconds) + ', most recently at ' + F.ratio(e.observed) + '.' + human
        };
      },
      human: function (e, F, A) {
        var k = e.candidate || {};
        var s = e.stable || {};
        var span = F.secs(A.human.reviewWindowSeconds);
        if (e.forced) { return null; }
        if (e.decision === 'rollForward') {
          return {
            label: 'Human rolls forward',
            title: 'A human decides: forward',
            text: 'Over the last ' + span + ' v41 returns ' + F.ratio(s.errorRatio) + ' errors, while v42 returns ' + F.ratio(k.errorRatio) + ' over ' + F.n(k.requests) +
              ' requests. So the errors come from the old version, and a rollback would heal nothing. The human has v42 rolled out to all replicas.'
          };
        }
        if (e.decision === 'resume') {
          return {
            label: 'Manual approval',
            title: 'A human approves the rollout',
            text: 'Over the last ' + span + ' v42 shows ' + F.ratio(k.errorRatio) + ' errors and p95 ' + F.ms(k.p95Ms) + ' over ' + F.n(k.requests) +
              ' requests. That is enough for approval, and the controller continues the rollout.'
          };
        }
        if (e.decision === 'rollback') {
          return {
            label: 'Human rolls back',
            title: 'A human rolls back',
            text: (k.requests
              ? 'Over the last ' + span + ' v42 shows ' + F.ratio(k.errorRatio) + ' errors and p95 ' + F.ms(k.p95Ms) + ' over ' + F.n(k.requests) + ' requests.'
              : 'v42 has not received a single request, and the rollout makes no progress.') +
              ' A human triggers the undo: v41 returns to all replicas.'
          };
        }
        return null;
      },
      complete: function (e, F, A, c) {
        if (e.result === 'rolledBack') {
          return { label: 'v41 everywhere again', title: 'v41 runs on all replicas again', text: 'The undo is finished: all ' + c.replicas + ' replicas run v41 again.' };
        }
        if (e.result === 'rolledForward') {
          return { label: 'v42 carries everything', title: 'v42 carries all traffic', text: 'v42 runs on all ' + c.replicas + ' replicas and serves all traffic.' };
        }
        return {
          label: 'v42 is live',
          title: 'The rollout is finished',
          text: e.warmUntil != null
            ? 'v42 serves all traffic. v41 stays warm until ' + F.clock(e.warmUntil) + '.'
            : (c.find('blip')
              ? 'v42 runs on all ' + c.replicas + ' replicas; for another ' + F.secs(A.drain.blipSeconds) + ' the load balancer still sends a sliver to the v41 pods it just terminated.'
              : 'v42 runs on all ' + c.replicas + ' replicas and serves all traffic.')
        };
      },
      blip: function (e, F, A, c) {
        return {
          label: c.nth === 0 ? '502s during the pod swap' : '502s again',
          title: F.n(e.errors) + ' requests end with 502',
          text: e.pods + ' pods are terminated while the load balancer keeps sending them requests for another ' + F.secs(A.drain.blipSeconds) + '. ' +
            'The graceful drain is missing: a preStop hook would first take the pods out of rotation and stop them afterwards.'
        };
      },
      fault: function (e, F) {
        var blind = ' The controllers do not know the cause. They only see its effects in their measurements.';
        if (e.effect === 'migration') {
          return {
            label: 'Migration breaks v41',
            title: 'The migration of v42 breaks v41',
            text: 'On startup v42 changes the database schema. The old version cannot cope with it: from now on ' + F.ratio(e.value) + ' of the requests to ' + e.version + ' fail.' + blind
          };
        }
        if (e.effect === 'neverReady') {
          return {
            label: 'v42 never gets ready',
            title: e.pods + ' v42 pods never become ready',
            text: 'The readiness probe of the new pods keeps failing. They therefore receive no traffic, and the rollout waits for them.'
          };
        }
        if (e.effect === 'slow') {
          return {
            label: 'v42 turns slow',
            title: 'v42 turns slow under load',
            text: 'At ' + F.d(e.load, 1) + ' rps per pod the p95 latency of v42 rises to ' + F.ms(e.value) + '.' + blind
          };
        }
        return {
          label: 'v42 returns 5xx',
          title: 'v42 answers requests with 5xx',
          text: F.ratio(e.value) + ' of the requests to v42 fail.' + blind
        };
      }
    },
    'moment.hidden': function (title, detail) { return 'What no controller knows: ' + title + (detail ? ' (' + detail + ')' : '') + '.'; },
    'moment.also': function (title, detail) { return 'At the same time: ' + title + (detail ? ' (' + detail + ')' : '') + '.'; },

    'verdict': {
      state: {
        cleanPromoted: 'Rolled out, no impact',
        cleanStopped: 'Stopped, no impact',
        latent: 'Rolled out, defect undetected',
        signOff: 'Rolled out after manual approval',
        blips: 'Rolled out with 502s',
        promotedImpact: 'Rolled out with impact',
        stoppedPartial: function (w) { return 'Stopped at ' + w + '% traffic'; },
        stoppedByHand: 'Stopped by hand',
        stoppedLate: 'Stopped after full traffic',
        compromised: 'Rolled out, v41 broken on the way',
        rolledForward: 'Rolled forward by hand',
        incomplete: 'Not finished'
      },
      headline: {
        'rolling.promoted': function (v, F) {
          return 'Rolling update brought v42 onto all ' + v.replicas + ' replicas in ' + F.dur(v.settle) + '.';
        },
        'rolling.rolledBack': function (v, F) {
          return 'Rolling update rolled v42 out completely, because it only checks readiness. The ' + v.alertRule + ' alert fired at ' + F.clock(v.alertAt) + ', and a human rolled back at ' + F.clock(v.humanAt) + '.';
        },
        'rolling.stalled': function (v, F) {
          return 'Rolling update got stuck: after ' + F.secs(v.stall.seconds) + ' without progress, ' + v.stall.ready + ' of ' + v.stall.desired + ' pods were ready. A Deployment does not roll back by itself. A human did that at ' + F.clock(v.humanAt) + '.';
        },
        'bluegreen.promoted': function (v) {
          return 'Blue/green switched to v42 after a green smoke test and confirmed the switch with ' + v.windows + ' clean measurement windows.';
        },
        'bluegreen.smokeFailed': function (v, F) {
          return 'Blue/green stopped v42 before the switch: the smoke test showed ' + enWhich(v, F) + ' over ' + F.n(v.requests) + ' synthetic requests.';
        },
        'deadline': function (v, F) {
          return v.strategyName + ' aborted after ' + F.secs(v.deadline.seconds) + ' because ' + (v.deadline.ready === 0 ? 'no v42 pod' : 'only ' + v.deadline.ready + ' of ' + v.deadline.desired + ' v42 pods') + ' became ready.';
        },
        'bluegreen.switchedBack': function (v, F) {
          return 'Blue/green switched back to v41 ' + F.secs(v.switchAfter) + ' after the switch. The smoke test was green; under full traffic the analysis measured ' + enWhich(v, F) + '.';
        },
        'canary.promoted': function (v) {
          return 'Canary took v42 to 100% in ' + v.steps + ' steps. Every analysis stayed within limits.';
        },
        'canary.signOff': function (v, F) {
          return 'Canary paused at ' + v.pauseWeight + '% because ' + F.n(v.pauseRequests) + ' requests per window do not allow a verdict. After manual approval the rollout ran through to 100%.';
        },
        'canary.analysisFailed': function (v, F) {
          return 'Canary aborted at ' + v.abortWeight + '% of traffic: ' + v.failedWindows + ' of ' + v.measuredWindows + ' measurement windows were over the limit, most recently ' + enWhich(v, F) + '.';
        },
        'canary.humanAbort': function (v, F) {
          return 'Canary could not judge at ' + v.pauseWeight + '%: ' + F.n(v.pauseRequests) + ' requests per window, ' + v.minRequests + ' are needed. After the pause a human aborted at ' + F.clock(v.humanAt) + '.';
        },
        'canary.rolledForward': function (v, F) {
          return 'Canary measured v42 as healthy while v41 returned ' + F.ratio(v.stableErrorRatio) + ' errors. At ' + F.clock(v.humanAt) + ' a human decided to roll forward.';
        },
        'canary.rolledForwardPaused': function (v, F) {
          return 'Canary paused at ' + v.pauseWeight + '% because ' + F.n(v.pauseRequests) + ' requests per window do not allow a verdict. Meanwhile v41 returned ' + F.ratio(v.stableErrorRatio) + ' errors; at ' + F.clock(v.humanAt) + ' a human decided to roll forward.';
        },
        'generic': function (v) { return v.strategyName + ': ' + v.result + '.'; }
      },
      detail: {
        none: 'No user request failed or turned slow.',
        blipsOf: function (n, included, F) { return (included ? F.n(n) + ' of them ended with 502' : 'On top of that, ' + F.n(n) + ' requests ended with 502') + ' because pods disappeared without draining.'; },
        blipsHealthy: 'Nothing was wrong with the release itself.',
        neverSeen: 'v42 never received user traffic.',
        latent: 'v42 now runs with a defect that no measurement could trigger at this traffic level.',
        blips: function (n, total, share, horizon, F) { return F.n(n) + ' of ' + F.n(total) + ' requests in ' + horizon + ' ended with 502 (' + share + ') because pods disappeared without draining while the load balancer still knew them.'; },
        failed: function (n, total, share, horizon, F) { return F.n(n) + ' of ' + F.n(total) + ' requests in ' + horizon + ' failed (' + share + ').'; },
        slow: function (n, total, share, limit, horizon, F) { return F.n(n) + ' of ' + F.n(total) + ' requests in ' + horizon + ' fell into windows with p95 above ' + F.ms(limit) + ' (' + share + ').'; },
        both: function (failed, slow, total, share, horizon, F) { return F.n(failed) + ' requests failed and ' + F.n(slow) + ' fell into windows that were too slow: together ' + share + ' of ' + F.n(total) + ' requests in ' + horizon + '.'; },
        maxShare: function (p) { return 'v42 received at most ' + p + '% of the traffic.'; },
        compromised: 'The errors come from v41: the schema migration of v42 broke the old pods for as long as they still received traffic.',
        whatIf: function (n, base, F) { return 'A rollback would have made it worse. In the same model ' + F.n(n) + ' requests fail instead of ' + F.n(base) + ', because v41 keeps failing against the new schema.'; },
        signOff: 'The price was a human who had to resolve the pause.'
      },
      figure: {
        impact: 'Affected requests',
        impactNone: 'no user request affected',
        impactNote: {
          failed: function (share, horizon) { return 'failed, ' + share + ' of all requests in ' + horizon; },
          slow: function (share, horizon, limit, F) { return 'in windows with p95 above ' + F.ms(limit) + ', ' + share + ' of all requests in ' + horizon; },
          both: function (share, horizon) { return 'failed or too slow, ' + share + ' of all requests in ' + horizon; },
          blips: function (share, horizon) { return 'ended with 502, ' + share + ' of all requests in ' + horizon; }
        },
        maxShare: 'Max. traffic on v42',
        maxShareNote: 'highest share of the candidate',
        settle: 'Time to outcome',
        settleAuto: 'from rollout start, no intervention',
        settleHuman: function (n) { return 'from rollout start, ' + (n === 1 ? '1 manual intervention' : n + ' manual interventions'); },
        settleNone: 'not finished within the model period'
      }
    },

    'score': {
      shown: 'shown',
      show: function (name) { return 'Show ' + name; },
      lowest: 'lowest impact',
      highest: 'highest impact',
      tie: 'All three strategies get through this one without affected requests.',
      tieSome: function (n, F) { return 'All three strategies end up at ' + F.n(n) + ' affected requests here.'; },
      summary: function (best, bestN, worst, worstN, F) {
        return 'Lowest impact: ' + best + ' with ' + F.n(bestN) + ' affected requests. Highest: ' + worst + ' with ' + F.n(worstN) + '.';
      },
      impact: 'Affected requests',
      maxShare: 'Max. traffic on v42',
      settle: 'Time to outcome',
      human: 'Manual interventions',
      peakPods: 'Peak pod count',
      barAria: function (n, max, F) { return F.n(n) + ' of at most ' + F.n(max) + ' in this comparison'; }
    },

    'manifest': {
      file: { rolling: 'deployment.yaml', bluegreen: 'rollout-bluegreen.yaml', canary: 'rollout-canary.yaml' },
      legendStrategy: 'S: set by the strategy',
      legendDrain: 'D: set by the drain switch',
      markStrategy: 'strategy',
      markDrain: 'drain'
    },

    'assume': {
      group: {
        base: 'Frame', pod: 'Pod', traffic: 'Traffic (rps)', drain: 'Drain', rolling: 'Rolling update', blueGreen: 'Blue/green',
        canary: 'Canary', analysis: 'Analysis', alerts: 'Alerting', human: 'Human', slo: 'SLO', faults: 'Fault profiles'
      }
    }
  };

  var TABLE = { de: DE, en: EN };

  /* ---------------------------------------------------------------- */
  /* Public API                                                        */
  /* ---------------------------------------------------------------- */

  var api = {
    lang: 'de',
    languages: ['de', 'en'],
    staticEn: STATIC_EN,
    /* Filled by app.js from the German markup. */
    staticDe: {},
    strategyName: function (id) { return STRATEGY[id] || id; },

    setLang: function (lang) {
      api.lang = lang === 'en' ? 'en' : 'de';
      return api.lang;
    },

    /* Static page text for a [data-i18n] key. */
    s: function (key) {
      var table = api.lang === 'en' ? api.staticEn : api.staticDe;
      var v = table[key];
      return v == null ? (api.staticDe[key] == null ? key : api.staticDe[key]) : v;
    },

    /* Runtime entry: a string, a function or a sub-table. */
    get: function (key) {
      var v = TABLE[api.lang][key];
      return v == null ? TABLE.de[key] : v;
    },

    /* Runtime text; functions are called with the given arguments. */
    t: function (key) {
      var v = api.get(key);
      if (typeof v === 'function') {
        return v.apply(null, Array.prototype.slice.call(arguments, 1));
      }
      return v == null ? key : v;
    },

    /* Formatter set of the current language. */
    f: function () { return FORMAT[api.lang]; }
  };

  root.V8I18n = api;
}(typeof globalThis !== 'undefined' ? globalThis : this));
