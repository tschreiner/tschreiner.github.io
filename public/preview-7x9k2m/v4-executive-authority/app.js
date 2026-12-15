/*
 * Prototype 4 — Executive Authority & Architectural Precision
 * View layer of the one-page "Executive Engineering Briefing": five numbered
 * bands, the Situation / Decision / Outcome comparator, the capability filter
 * and the briefing, case-reader and legal slide-overs.
 * Classic deferred script so the prototype also runs from file://.
 */
(function () {
  'use strict';

  var D = window.TS_DATA;
  if (!D) return;
  /* Optional: without schematics.js the comparator and the reader stay text only. */
  var SCH = window.TS_SCHEMATICS;

  var doc = document;
  var root = doc.documentElement;
  var byId = function (id) { return doc.getElementById(id); };
  var $ = function (sel, ctx) { return (ctx || doc).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); };

  var els = {
    header: byId('site-header'),
    main: byId('main'),
    footer: byId('site-footer'),
    dock: byId('filter-dock'),
    briefing: byId('briefing'),
    reader: byId('case-reader'),
    legal: byId('legal'),
    menu: byId('menu'),
    live: byId('live'),
    sheet: byId('print-sheet'),
    scheme: $('meta[name="color-scheme"]'),
    description: $('meta[name="description"]')
  };
  var dialogs = [els.briefing, els.reader, els.legal, els.menu];

  /* Prototype-specific keys: file:// shares one localStorage between all prototypes. */
  var SCHEME_KEY = 'ts_v4_scheme';
  var LOCALE_KEY = 'ts_v4_locale';
  var PHASES = ['situation', 'decision', 'outcome'];
  var LIMITS = { name: 120, organization: 160, subject: 180, message: 4000 };
  var MAILTO_MAX = 1900;
  /* Hashes that open the legal slide-over, so both texts stay linkable. */
  var LEGAL_SLUGS = {
    de: { imprint: 'impressum', privacy: 'datenschutz' },
    en: { imprint: 'legal-notice', privacy: 'privacy-policy' }
  };

  var state = {
    locale: 'de',
    filter: null,
    cmp: { slug: null, phase: 'situation', view: 'single' },
    reader: { slug: null },
    legal: 'imprint',
    briefFormat: 'markdown',
    contact: {
      values: { name: '', organization: '', subject: '', message: '' },
      attempted: false
    }
  };

  /* ---------------------------------------------------------------- helpers */
  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fmt(template, vars) {
    return String(template).replace(/\{(\w+)\}/g, function (match, key) {
      return vars && vars[key] != null ? vars[key] : match;
    });
  }

  function C(locale) { return D[locale || state.locale]; }
  function T() { return C().ui; }
  function pad2(n) { return n < 10 ? '0' + n : String(n); }
  function slug(key, locale) { return D.slugs[locale || state.locale][key]; }

  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function store(key, value) {
    try {
      if (value == null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch (e) { /* storage blocked: the choice still applies to this page view */ }
  }

  var ICONS = {
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
    print: '<path d="M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5a1 1 0 0 1-1 1h-2"/><rect x="7" y="14" width="10" height="6"/>',
    mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
    brief: '<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20z"/><path d="M14 3.5v4h4M9.5 12h5M9.5 15.5h5"/>',
    alert: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v4.5M12 16h.01"/>'
  };

  function icon(name, cls) {
    return '<svg class="icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICONS[name] + '</svg>';
  }

  function ym(value) {
    var parts = value.split('-');
    return { y: Number(parts[0]), m: Number(parts[1]) };
  }

  function period(station, locale) {
    var a = ym(station.start);
    var from = pad2(a.m) + '.' + a.y;
    if (!station.end) return from + ' – ' + C(locale).ui.present;
    var b = ym(station.end);
    return from + ' – ' + pad2(b.m) + '.' + b.y;
  }

  function stamp() {
    var now = new Date();
    return state.locale === 'de'
      ? pad2(now.getDate()) + '.' + pad2(now.getMonth() + 1) + '.' + now.getFullYear()
      : now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate());
  }

  function caseBySlug(value, locale) {
    return C(locale).projects.filter(function (p) { return p.slug === value; })[0] || null;
  }

  /* -------------------------------------------------------- live region */
  var sayTimer = 0;

  function say(message) {
    clearTimeout(sayTimer);
    els.live.textContent = '';
    sayTimer = setTimeout(function () { els.live.textContent = message; }, 80);
  }

  /* ------------------------------------------------ technology matching */
  /* Same rule as techKey in src/lib/content.ts: technologies are never linked by hand. */
  var indexCache = {};

  function techKey(label) {
    var key = String(label).trim().toLowerCase();
    return D.techAliases[key] || key;
  }

  function index(locale) {
    locale = locale || state.locale;
    if (indexCache[locale]) return indexCache[locale];
    var data = D[locale];
    var techs = {};
    function note(label, type, id) {
      var key = techKey(label);
      if (!techs[key]) techs[key] = { key: key, label: label, stations: [], cases: [] };
      if (type && techs[key][type].indexOf(id) < 0) techs[key][type].push(id);
    }
    data.clusters.forEach(function (c) { c.items.forEach(function (item) { note(item); }); });
    data.experience.forEach(function (s) { s.technologies.forEach(function (x) { note(x, 'stations', s.key); }); });
    data.projects.forEach(function (p) { p.technologies.forEach(function (x) { note(x, 'cases', p.slug); }); });
    indexCache[locale] = { techs: techs };
    return indexCache[locale];
  }

  function sharedLabels(labels, keys) {
    return labels.filter(function (label) { return keys.indexOf(techKey(label)) >= 0; });
  }

  function filterLabel(f) {
    if (f.kind === 'domain') return C().clusters[f.index].title;
    var info = index().techs[f.key];
    return info ? info.label : f.key;
  }

  /*
   * A technology filter matches whatever names that technology. A field of work
   * matches the stations and case studies listed in D.proof and carries the
   * station sentences that document it.
   */
  function evaluate(f) {
    var data = C();
    var res = {
      label: filterLabel(f), kind: f.kind, stations: {}, cases: {}, proofs: {},
      s: 0, c: 0, st: data.experience.length, ct: data.projects.length
    };
    if (f.kind === 'domain') {
      var itemKeys = data.clusters[f.index].items.map(techKey);
      var proof = D.proof[f.index];
      data.experience.forEach(function (x) {
        var lines = proof.stations[x.key];
        if (!lines) return;
        res.stations[x.key] = sharedLabels(x.technologies, itemKeys);
        res.proofs[x.key] = lines.map(function (i) { return x.highlights[i]; });
        res.s += 1;
      });
      data.projects.forEach(function (x) {
        if (proof.cases.indexOf(x.slug) < 0) return;
        res.cases[x.slug] = sharedLabels(x.technologies, itemKeys);
        res.c += 1;
      });
      return res;
    }
    data.experience.forEach(function (x) {
      var hit = sharedLabels(x.technologies, [f.key]);
      if (hit.length) { res.stations[x.key] = hit; res.s += 1; }
    });
    data.projects.forEach(function (x) {
      var hit = sharedLabels(x.technologies, [f.key]);
      if (hit.length) { res.cases[x.slug] = hit; res.c += 1; }
    });
    return res;
  }

  function countLabel(res) {
    var t = T();
    var parts = [];
    if (res.s) parts.push(res.s === 1 ? t.stationOne : fmt(t.stationMany, { n: res.s }));
    if (res.c) parts.push(res.c === 1 ? t.caseOne : fmt(t.caseMany, { n: res.c }));
    return parts.join(' · ');
  }

  /* --------------------------------------------------- markup fragments */
  function hitCount(n) {
    return '<span class="chip-n" aria-hidden="true">' + n + '</span><span class="sr-only">, ' + n + ' ' + esc(T().hits) + '</span>';
  }

  function techChip(label, count) {
    return '<button type="button" class="chip" data-filter-tech="' + esc(techKey(label)) + '" aria-pressed="false">' + esc(label) +
      (count != null ? hitCount(count) : '') + '</button>';
  }

  function chipList(labels) {
    return '<ul class="chips" aria-label="' + esc(C().caseLabels.technologies) + '">' +
      labels.map(function (label) { return '<li>' + techChip(label) + '</li>'; }).join('') + '</ul>';
  }

  function tagList(labels, label) {
    return '<ul class="chips"' + (label ? ' aria-label="' + esc(label) + '"' : '') + '>' +
      labels.map(function (x) { return '<li class="tag">' + esc(x) + '</li>'; }).join('') + '</ul>';
  }

  function pts(items, ordered) {
    var tag = ordered ? 'ol' : 'ul';
    return '<' + tag + ' class="pts">' + items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</' + tag + '>';
  }

  function paragraphs(items) {
    return items.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('');
  }

  function ext(url, label, cls) {
    return '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) +
      '<span class="sr-only"> (' + esc(T().external) + ')</span></a>';
  }

  function clearPill() {
    return '<button type="button" class="pill-clear" data-filter-clear hidden>' + esc(T().fClear) + icon('x') + '</button>';
  }

  function profileLinks() {
    var s = D.site.social;
    return '<ul class="linklist">' + [['LinkedIn', s.linkedin], ['XING', s.xing], ['GitHub', s.github]].map(function (p) {
      var shown = p[1].replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');
      return '<li><a href="' + esc(p[1]) + '" target="_blank" rel="noopener noreferrer">' + p[0] +
        '<span aria-hidden="true">' + esc(shown) + '</span><span class="sr-only"> (' + esc(T().external) + ')</span></a></li>';
    }).join('') + '</ul>';
  }

  /* One numbered band: margin rail on the left, content on the right. */
  function band(key, body, mist) {
    var no = D.sections.indexOf(key) + 1;
    return '<section class="band' + (mist ? ' band--mist' : '') + '" id="' + slug(key) + '" data-section="' + key + '" aria-labelledby="h-' + key + '">' +
      '<div class="wrap sec"><div class="rail"><div class="rail-inner"><span class="rail-no">' + pad2(no) + '</span><span>' + esc(C().rail[key]) + '</span></div></div>' +
      '<div class="sec-body">' + body + '</div></div></section>';
  }

  function head(key, title, lede) {
    return '<div class="sec-head"><h2 id="h-' + key + '">' + esc(title) + '</h2>' + (lede ? '<p class="lede">' + esc(lede) + '</p>' : '') + '</div>';
  }

  /* ------------------------------------------------------- 01 · profile */
  function viewProfile() {
    var h = C().hero;
    var img = D.images.hero;
    return '<div class="hero-grid"><div class="hero-copy">' +
      '<p class="eyebrow">' + esc(h.eyebrow) + '</p>' +
      '<h1 id="h-profile"><span class="h1-line">' + esc(h.title[0]) + '</span> <span class="h1-line h1-accent">' + esc(h.title[1]) + '</span></h1>' +
      '<p class="hero-intro">' + esc(h.intro) + '</p>' +
      '<p class="hero-summary">' + esc(h.summary) + '</p>' +
      '<div class="actions">' +
      '<button type="button" class="btn btn--primary" data-open="briefing" aria-haspopup="dialog">' + icon('brief') + esc(h.briefing) + '</button>' +
      '<a class="btn" href="#' + slug('decisions') + '">' + esc(h.decisions) + '</a>' +
      '<a class="btn btn--quiet" href="#' + slug('contact') + '">' + esc(h.contact) + icon('arrowRight', 'icon--sm') + '</a>' +
      '</div></div>' +
      '<figure class="hero-photo"><img src="' + img.src + '" width="' + img.w + '" height="' + img.h + '" alt="' + esc(h.portraitAlt) + '" loading="eager" fetchpriority="high" decoding="async"></figure>' +
      '</div>' +
      '<dl class="ledger" aria-label="' + esc(h.factsLabel) + '">' + h.facts.map(function (f) {
        return '<div><dt>' + esc(f.label) + '</dt><dd>' + esc(f.value) + '</dd></div>';
      }).join('') + '</dl>';
  }

  /* ----------------------------------------------------- 02 · decisions */
  function viewDecisions() {
    var x = C().decisions;
    return head('decisions', x.title, x.lede) + '<div id="cmp-root"></div>';
  }

  function phaseLabel(phase) {
    var t = T();
    return phase === 'situation' ? t.cmpSituation : phase === 'decision' ? t.cmpDecision : t.cmpOutcome;
  }

  /* The list of a phase: its items are the ones the schematic tags. */
  function phaseList(p, phase) {
    return phase === 'situation' ? p.constraints : phase === 'decision' ? p.approach : p.lessons;
  }

  function phaseKeys(p, phase) {
    var prefix = T().figKeys[phase];
    return phaseList(p, phase).map(function (x, i) { return prefix ? prefix + (i + 1) : pad2(i + 1); });
  }

  /* Same list, each item led by the tag it carries in the schematic. */
  function keyedPts(p, phase) {
    var keys = phaseKeys(p, phase);
    var tag = phase === 'decision' ? 'ol' : 'ul';
    return '<' + tag + ' class="pts pts--keyed' + (phase === 'situation' ? '' : ' pts--acc') + '">' + phaseList(p, phase).map(function (x, i) {
      return '<li data-k="' + esc(keys[i]) + '">' + esc(x) + '</li>';
    }).join('') + '</' + tag + '>';
  }

  /* Each phase sets two parts of a case study against each other. */
  function phaseCols(p, phase, keyed) {
    var L = C().caseLabels;
    var list = keyed ? keyedPts(p, phase) : pts(phaseList(p, phase), phase === 'decision');
    if (phase === 'situation') {
      return [[L.problem, '<p>' + esc(p.problem) + '</p>'], [L.constraints, list]];
    }
    if (phase === 'decision') {
      return [[L.approach, list], [L.solution, '<p>' + esc(p.solution) + '</p>']];
    }
    return [
      [L.result, '<p>' + esc(p.result) + '</p><p class="cmp-impact"><strong>' + esc(L.impact) + '</strong> ' + esc(p.impact) + '</p>'],
      [L.lessons, list]
    ];
  }

  function figTitle(phase) {
    var t = T();
    return '<span class="fig-title"><b>' + esc(t.figNo + ' ' + pad2(PHASES.indexOf(phase) + 1)) + '</b> · ' + esc(t.figTitles[phase]) + '</span>';
  }

  /* One line that reads the three marks a schematic of this phase uses. */
  function figLegend(phase) {
    var labels = T().figLegend[phase];
    var key = (T().figKeys[phase] || '0') + '1';
    var marks = phase === 'situation' ? ['lg-line', 'lg-line is-dash', 'lg-key']
      : phase === 'decision' ? ['lg-line', 'lg-box', 'lg-key is-acc']
        : ['lg-line is-dash', 'lg-line is-acc', 'lg-key is-acc'];
    return '<p class="fig-legend" aria-hidden="true">' + labels.map(function (label, i) {
      return '<span class="lg"><span class="' + marks[i] + '">' + (i === 2 ? esc(key) : '') + '</span>' + esc(label) + '</span>';
    }).join('') + '</p>';
  }

  /*
   * The schematic of one phase as a figure, or '' when there is none.
   * `o.mini` leaves caption and legend to the caller (the matrix sets them once).
   */
  function figureHtml(p, phase, o) {
    var svg = SCH ? SCH.svg(p.slug, phase, state.locale, phaseKeys(p, phase)) : '';
    if (!svg) return '';
    var t = T();
    return '<figure class="fig ' + o.cls + '"' +
      (o.mini ? ' aria-label="' + esc(t.figNo + ' ' + pad2(PHASES.indexOf(phase) + 1) + ' · ' + t.figTitles[phase] + ' – ' + p.title) + '"' : '') + '>' +
      (o.mini ? '' : '<figcaption class="fig-cap">' + figTitle(phase) + '<span>' + esc(t.figNote) + '</span></figcaption>') +
      '<div class="fig-plate">' + svg + '</div>' + (o.mini ? '' : figLegend(phase)) + '</figure>';
  }

  /*
   * The two parts of a phase. `o.fig` sets the schematic between them; the
   * stylesheet arranges the three by the room there is, and `data-list` tells it
   * which part is the list the sheet tags. `o.keyed` tags the list for a
   * schematic shown elsewhere; `o.foot` closes the block.
   */
  function splitHtml(p, phase, tag, o) {
    o = o || {};
    var fig = o.fig ? figureHtml(p, phase, { cls: 'cmp-fig' }) : '';
    var cols = phaseCols(p, phase, !!fig || o.keyed).map(function (col) {
      return '<div class="cmp-col"><' + tag + ' class="cmp-col-label">' + esc(col[0]) + '</' + tag + '>' + col[1] + '</div>';
    });
    var foot = o.foot || '';
    return fig
      ? '<div class="cmp-split cmp-split--fig" data-list="' + (phase === 'decision' ? 1 : 2) + '">' + cols[0] + fig + cols[1] + foot + '</div>'
      : '<div class="cmp-split">' + cols.join('') + '</div>' + foot;
  }

  function phaseTabs() {
    return '<div class="tabs--phase" role="tablist" aria-label="' + esc(T().cmpPhaseLabel) + '">' + PHASES.map(function (phase, i) {
      var on = state.cmp.phase === phase;
      return '<button type="button" class="tab" role="tab" id="cmp-phase-' + phase + '" aria-selected="' + on + '" aria-controls="cmp-panel" tabindex="' + (on ? 0 : -1) + '" data-phase="' + phase + '">' +
        '<span class="tab-no" aria-hidden="true">' + pad2(i + 1) + '</span>' + esc(phaseLabel(phase)) + '</button>';
    }).join('') + '</div>';
  }

  /* The phase is shared: switching the case study, or the view, keeps it. */
  function renderCmp() {
    var rootEl = byId('cmp-root');
    if (!rootEl) return;
    var d = C();
    var t = T();
    var phase = state.cmp.phase;
    var cur = caseBySlug(state.cmp.slug) || d.projects[0];
    var matrix = state.cmp.view === 'matrix';
    state.cmp.slug = cur.slug;

    var html = '<div class="cmp-bar"><div class="seg" role="group" aria-label="' + esc(t.cmpViewLabel) + '">' +
      '<button type="button" id="cmp-view-single" data-cmp-view="single" aria-pressed="' + !matrix + '">' + esc(t.cmpViewSingle) + '</button>' +
      '<button type="button" id="cmp-view-matrix" data-cmp-view="matrix" aria-pressed="' + matrix + '">' + esc(t.cmpViewMatrix) + '</button></div>' +
      '<span class="cmp-hint">' + esc(t.cmpKeys) + '</span></div>';

    if (matrix) {
      var figs = d.projects.map(function (item) { return figureHtml(item, phase, { cls: 'matrix-fig', mini: true }); });
      var drawn = figs.every(Boolean);
      html += '<div class="cmp-frame">' + phaseTabs() +
        '<div class="cmp-panel" id="cmp-panel" role="tabpanel" tabindex="0" aria-labelledby="cmp-phase-' + phase + '"><div class="matrix' + (drawn ? ' matrix--fig' : '') + '">' +
        d.projects.map(function (item, i) {
          return '<article class="matrix-col" data-fitem="case:' + item.slug + '"><div><p class="tab-kicker">' + esc(item.category) + '</p>' +
            '<h3><button type="button" class="linklike" data-read-case="' + item.slug + '" aria-haspopup="dialog">' + esc(item.title) + '</button></h3></div>' +
            (drawn ? figs[i] : '') +
            phaseCols(item, phase, drawn).map(function (col) {
              return '<div class="matrix-block"><h4 class="cmp-col-label">' + esc(col[0]) + '</h4>' + col[1] + '</div>';
            }).join('') + '</article>';
        }).join('') + '</div>' +
        (drawn ? '<div class="matrix-legend"><p class="fig-cap">' + figTitle(phase) + '</p>' + figLegend(phase) + '</div>' : '') +
        '</div></div>';
    } else {
      html += '<div class="tabs--case" role="tablist" aria-label="' + esc(t.cmpCaseLabel) + '">' + d.projects.map(function (p) {
        var on = p.slug === cur.slug;
        return '<button type="button" class="tab" role="tab" id="cmp-case-' + p.slug + '" aria-selected="' + on + '" aria-controls="cmp-panel" tabindex="' + (on ? 0 : -1) + '" data-case="' + p.slug + '" data-fitem="case:' + p.slug + '">' +
          '<span class="tab-kicker">' + esc(p.category) + '</span><span class="tab-title">' + esc(p.title) + '</span></button>';
      }).join('') + '</div>' +
        '<div class="cmp-frame">' + phaseTabs() +
        '<div class="cmp-panel" id="cmp-panel" role="tabpanel" tabindex="0" aria-labelledby="cmp-case-' + cur.slug + ' cmp-phase-' + phase + '">' +
        splitHtml(cur, phase, 'h3', {
          fig: true,
          foot: '<div class="cmp-foot">' + chipList(cur.technologies) +
            '<button type="button" class="btn btn--sm" id="cmp-read" data-read-case="' + cur.slug + '" aria-haspopup="dialog">' + esc(t.cmpOpen) + icon('arrowRight', 'icon--sm') + '</button></div>'
        }) + '</div></div>';
    }
    rootEl.innerHTML = html;
  }

  /* The comparator is re-rendered as a whole; focus is put back by element id. */
  function updateCmp(focusId) {
    renderCmp();
    applyFilter(false);
    var el = focusId ? byId(focusId) : null;
    if (el) el.focus();
  }

  function activateTab(tab) {
    if (tab.hasAttribute('data-case')) state.cmp.slug = tab.getAttribute('data-case');
    else state.cmp.phase = tab.getAttribute('data-phase');
    updateCmp(tab.id);
  }

  function stepPhase(delta, focusId) {
    var i = (PHASES.indexOf(state.cmp.phase) + delta + PHASES.length) % PHASES.length;
    state.cmp.phase = PHASES[i];
    updateCmp(focusId);
    say(phaseLabel(state.cmp.phase));
  }

  /* ---------------------------------------------------- 03 · capability */
  function viewCapability() {
    var d = C();
    var cap = d.capability;
    var idx = index();

    var fields = d.clusters.map(function (c, i) {
      var res = evaluate({ kind: 'domain', index: i });
      var n = res.s + res.c;
      /* A field that no station or case study documents is a label, not a filter. */
      return '<li>' + (n
        ? '<button type="button" class="chip" data-filter-domain="' + i + '" aria-pressed="false">' + esc(c.title) + hitCount(n) + '</button>'
        : '<span class="tag">' + esc(c.title) + '</span>') + '</li>';
    }).join('');

    var pillars = d.clusters.map(function (c, i) {
      var res = evaluate({ kind: 'domain', index: i });
      var chips = c.items.map(function (label) {
        var info = idx.techs[techKey(label)];
        var n = info.stations.length + info.cases.length;
        return '<li>' + (n ? techChip(label, n) : '<span class="tag">' + esc(label) + '</span>') + '</li>';
      }).join('');
      return '<li class="pillar" data-domain-row="' + i + '"><span class="pillar-no" aria-hidden="true">' + pad2(i + 1) + '</span>' +
        '<div class="pillar-body"><h4 class="pillar-title">' + esc(c.title) + '</h4>' +
        '<p class="pillar-desc">' + esc(c.description) + '</p>' +
        '<ul class="chips" aria-label="' + esc(cap.techLabel) + '">' + chips + '</ul>' +
        '<p class="pillar-proof">' + esc(res.s + res.c ? cap.evidence + ': ' + countLabel(res) : cap.noneNote) + '</p>' +
        '</div></li>';
    }).join('');

    var evidence = '<div class="evidence" id="evidence" role="group" aria-labelledby="evidence-title">' +
      '<div class="evidence-head"><h3 id="evidence-title">' + esc(cap.evidence) + '</h3>' +
      '<p class="evidence-status" data-filter-status></p></div>' +
      '<h4 class="ev-group">' + esc(cap.stations) + '</h4><ul>' +
      d.experience.map(function (s) {
        return '<li class="ev-item" data-fitem="station:' + s.key + '"><a href="#station-' + s.key + '" data-station-link="' + s.key + '">' +
          '<span class="ev-period">' + esc(period(s)) + '</span><span class="ev-title">' + esc(s.role) + '</span>' +
          '<span class="ev-sub">' + esc(s.company) + '</span></a>' +
          '<p class="ev-shared" data-shared hidden></p><ul class="ev-proof" data-proof hidden></ul></li>';
      }).join('') + '</ul>' +
      '<h4 class="ev-group">' + esc(cap.cases) + '</h4><ul>' +
      d.projects.map(function (p) {
        return '<li class="ev-item" data-fitem="case:' + p.slug + '"><button type="button" data-read-case="' + p.slug + '" aria-haspopup="dialog">' +
          '<span class="ev-period">' + esc(p.category) + '</span><span class="ev-title">' + esc(p.title) + '</span></button>' +
          '<p class="ev-shared" data-shared hidden></p><ul class="ev-proof" data-proof hidden></ul></li>';
      }).join('') + '</ul></div>';

    return head('capability', cap.title, cap.lede) +
      '<div class="filterbar"><p class="filterbar-label" id="field-filter-label">' + esc(cap.fieldLabel) + '</p>' +
      '<div role="group" aria-labelledby="field-filter-label"><ul class="chips">' + fields + '</ul></div>' +
      '<div class="filterbar-row"><p class="filterbar-status" data-filter-status></p>' + clearPill() + '</div></div>' +
      '<div class="explorer"><div><h3 class="col-title">' + esc(cap.pillars) + '</h3><ol class="pillars">' + pillars + '</ol>' +
      '<p class="hint">' + esc(cap.hint) + '</p></div>' + evidence + '</div>';
  }

  /* -------------------------------------------------------- 04 · career */
  /* Timeline: bars are percentages on an axis from the first start year to the next full year. */
  function timelineHtml() {
    var d = C();
    var now = new Date();
    var nowIndex = now.getFullYear() * 12 + now.getMonth() + 1;
    var minYear = Math.min.apply(null, d.experience.map(function (s) { return ym(s.start).y; }));
    var endYear = now.getFullYear() + 1;
    var step = endYear - minYear > 8 ? 2 : 1;
    if ((endYear - minYear) % step) endYear += step - ((endYear - minYear) % step);
    var origin = minYear * 12;
    var total = (endYear - minYear) * 12;
    var pct = function (i) { return Math.max(0, Math.min(100, ((i - origin) / total) * 100)).toFixed(2); };

    var ticks = '';
    for (var y = minYear; y <= endYear; y += step) {
      ticks += '<span class="tl-tick" style="left:' + pct(y * 12) + '%">' + y + '</span>';
    }
    var rows = d.experience.map(function (s) {
      var a = ym(s.start);
      var startIndex = a.y * 12 + a.m - 1;
      var endIndex = s.end ? ym(s.end).y * 12 + ym(s.end).m : nowIndex;
      return '<li><a class="tl-row" data-fitem="station:' + s.key + '" href="#station-' + s.key + '" data-station-link="' + s.key + '" style="--s:' + pct(startIndex) + ';--e:' + pct(endIndex) + '">' +
        '<span class="tl-label"><span class="tl-role">' + esc(s.role) + '</span><span class="tl-company">' + esc(s.company) + '</span>' +
        '<span class="tl-period">' + esc(period(s)) + '</span></span>' +
        '<span class="tl-track" aria-hidden="true"><span class="tl-bar"></span></span></a></li>';
    }).join('');

    return '<div class="tl" role="group" aria-label="' + esc(d.career.chartLabel) + '" style="--segs:' + ((endYear - minYear) / step) + '">' +
      '<div class="tl-axis" aria-hidden="true">' + ticks + '</div><ol>' + rows + '</ol>' +
      '<p class="tl-note">' + esc(d.career.chartNote) + '</p></div>';
  }

  function stationHtml(s, open) {
    var d = C();
    var logo = D.logos[s.key];
    /* White artwork needs the dark plate in both color schemes. */
    var plate = logo
      ? '<div class="logo-plate' + (logo.plate === 'dark' ? ' logo-plate--dark' : '') + '"><img src="' + logo.src + '" width="' + logo.w + '" height="' + logo.h + '" alt="' + esc(logo.alt) + '" loading="lazy" decoding="async"></div>'
      : '';
    return '<li><article class="station" id="station-' + s.key + '" data-fitem="station:' + s.key + '">' +
      '<div class="station-aside">' + plate + '<p class="station-period">' + esc(period(s)) + '</p></div>' +
      '<div><div class="station-head"><h4 class="station-role">' + esc(s.role) + '</h4>' +
      (s.current ? '<span class="badge">' + esc(d.ui.current) + '</span>' : '') + '</div>' +
      '<p class="station-company">' + esc(s.company + ' · ' + s.location) + '</p>' +
      '<p class="station-summary">' + esc(s.summary) + '</p>' +
      '<p class="ev-shared" data-shared hidden></p>' +
      '<details class="station-details"' + (open ? ' open' : '') + '><summary>' + icon('chevron', 'icon--sm') + esc(d.career.details) + '</summary>' +
      pts(s.highlights) + chipList(s.technologies) + '</details></div></article></li>';
  }

  function kvPanel(title, rows) {
    return '<div class="panel"><h3>' + esc(title) + '</h3><ul class="kv">' + rows.map(function (r) {
      return '<li><strong>' + esc(r[0]) + '</strong><span>' + esc(r[1]) + '</span></li>';
    }).join('') + '</ul></div>';
  }

  function viewCareer() {
    var d = C();
    var c = d.career;
    var drk = D.images.drk;

    var aside = '<aside class="career-aside">' +
      kvPanel(c.education, d.education.map(function (e) { return [e.title, e.institution + ' · ' + e.date]; })) +
      kvPanel(c.languages, d.languages.map(function (l) { return [l.name, l.level]; })) +
      '<div class="panel"><h3>' + esc(c.cv) + '</h3><p class="muted">' + esc(c.printHint) + '</p>' +
      '<button type="button" class="btn btn--sm" data-print="cv">' + icon('print', 'icon--sm') + esc(c.print) + '</button></div></aside>';

    var background = '<div class="background" id="background"><div class="stack-lg">' +
      '<div class="stack"><p class="eyebrow">' + esc(c.backgroundKicker) + '</p>' +
      '<h3 class="background-title">' + esc(c.backgroundTitle) + '</h3>' +
      '<div class="prose">' + paragraphs(c.story) + '</div></div>' +
      '<div class="stack"><h3 class="h-sm">' + esc(c.drkTitle) + '</h3>' +
      '<div class="prose">' + paragraphs(c.drk) + '</div>' +
      '<dl class="facts">' + c.drkFacts.map(function (f) { return '<div><dt>' + esc(f.label) + '</dt><dd>' + esc(f.value) + '</dd></div>'; }).join('') + '</dl></div></div>' +
      '<figure class="portrait"><img src="' + drk.src + '" width="' + drk.w + '" height="' + drk.h + '" alt="' + esc(c.drkAlt) + '" loading="lazy" decoding="async"></figure></div>';

    return head('career', c.title, c.lede) +
      '<div class="actions career-actions"><button type="button" class="btn btn--primary" data-print="cv">' + icon('print') + esc(c.print) + '</button></div>' +
      timelineHtml() +
      '<div class="career-grid"><div>' +
      '<div class="career-bar"><h3 class="col-title">' + esc(c.listLabel) + '</h3>' +
      '<button type="button" class="btn btn--sm" data-expand-all>' + esc(c.expandAll) + '</button></div>' +
      '<ol class="stations" id="stations">' + d.experience.map(function (s, i) { return stationHtml(s, i === 0); }).join('') + '</ol></div>' +
      aside + '</div>' + background;
  }

  /* ------------------------------------------------------- 05 · contact */
  function viewContact() {
    var c = C().contact;
    return head('contact', c.title, c.lede) +
      '<div class="contact-grid"><div class="stack-lg">' +
      '<div class="stack"><h3 class="col-title">' + esc(c.email) + '</h3>' +
      '<p class="contact-email"><a href="mailto:' + esc(D.site.email) + '">' + esc(D.site.email) + '</a></p>' +
      '<div><button type="button" class="btn btn--sm" data-copy-email>' + icon('copy', 'icon--sm') + '<span data-label>' + esc(c.copyEmail) + '</span></button></div></div>' +
      '<div class="stack"><h3 class="col-title">' + esc(c.linesLabel) + '</h3>' + profileLinks() + '</div></div>' +
      '<div class="panel composer"><h3 id="composer-title">' + esc(c.composerTitle) + '</h3>' +
      '<p class="composer-note">' + esc(c.note) + ' <a href="#' + LEGAL_SLUGS[state.locale].privacy + '" data-legal="privacy">' + esc(c.privacyLink) + '</a></p>' +
      '<div id="composer"></div></div></div>';
  }

  function draftMail() {
    var c = C().contact;
    var v = state.contact.values;
    var subject = v.subject.trim() || c.subjectFallback;
    var message = v.message.trim();
    var name = v.name.trim();
    var org = v.organization.trim();
    var lines = message ? [message] : [];
    if (name || org) {
      if (lines.length) lines.push('');
      lines.push('-- ');
      if (name) lines.push(name);
      if (org) lines.push(T().ctOrgLine + ': ' + org);
    }
    var body = lines.join('\n');
    var base = 'mailto:' + D.site.email + '?subject=' + encodeURIComponent(subject);
    var full = body ? base + '&body=' + encodeURIComponent(body.replace(/\n/g, '\r\n')) : base;
    var tooLong = full.length > MAILTO_MAX;
    return { subject: subject, body: body, href: tooLong ? base : full, tooLong: tooLong };
  }

  function fieldHtml(name, label, o) {
    var t = T();
    var value = state.contact.values[name];
    var id = 'f-' + name;
    var attrs = ' id="' + id + '" name="' + name + '" maxlength="' + LIMITS[name] + '"' +
      (o.required ? ' required aria-invalid="false" data-error="e-' + name + '"' : '') + (o.attrs || '');
    var control = o.textarea
      ? '<textarea rows="6"' + attrs + ' aria-describedby="h-' + name + '">' + esc(value) + '</textarea>' +
        '<p class="field-hint" id="h-' + name + '"></p>'
      : '<input type="text"' + attrs + ' value="' + esc(value) + '">';
    return '<div class="field"><label class="field-label" for="' + id + '">' + esc(label) +
      (o.required ? ' <span class="field-req" aria-hidden="true">*</span>' : '<small>' + esc(t.ctOptional) + '</small>') + '</label>' +
      control +
      (o.required ? '<p class="error-msg" id="e-' + name + '">' + icon('alert', 'icon--sm') + '<span data-msg></span></p>' : '') +
      (o.after || '') + '</div>';
  }

  /* The form is the draft: every keystroke updates the preview and the mailto link. */
  function renderComposer() {
    var host = byId('composer');
    if (!host) return;
    var c = C().contact;
    var t = T();
    var suggestions = '<ul class="chips" aria-label="' + esc(c.subjectHint) + '">' + c.subjects.map(function (s) {
      return '<li><button type="button" class="chip" data-subject="' + esc(s) + '" aria-pressed="false">' + esc(s) + '</button></li>';
    }).join('') + '</ul>';

    host.innerHTML = '<form class="form" id="contact-form" novalidate aria-labelledby="composer-title">' +
      '<p class="form-legend"><span class="field-req" aria-hidden="true">*</span> ' + esc(t.ctRequired) + '</p>' +
      '<div class="form-grid">' +
      fieldHtml('name', c.name, { required: true, attrs: ' autocomplete="name"' }) +
      fieldHtml('organization', c.organization, { attrs: ' autocomplete="organization"' }) +
      '</div>' +
      fieldHtml('subject', c.subject, { after: suggestions }) +
      fieldHtml('message', c.message, { required: true, textarea: true }) +
      '<div class="draft"><h4 class="col-title" id="draft-title">' + esc(c.previewTitle) + '</h4>' +
      '<div class="draft-sheet" role="group" aria-labelledby="draft-title"><dl class="draft-meta">' +
      '<div><dt>' + esc(c.to) + '</dt><dd>' + esc(D.site.email) + '</dd></div>' +
      '<div><dt>' + esc(c.subjectLabel) + '</dt><dd id="draft-subject"></dd></div></dl>' +
      '<div class="draft-body" id="draft-body"></div></div>' +
      '<p class="note" id="draft-long" hidden>' + esc(t.ctLongNote) + '</p></div>' +
      '<p class="form-summary" id="form-summary" hidden></p>' +
      '<div class="form-actions"><a class="btn btn--primary" id="draft-open" href="mailto:' + esc(D.site.email) + '">' + icon('mail') + esc(c.open) + '</a>' +
      '<button type="button" class="btn" data-copy-draft>' + icon('copy', 'icon--sm') + '<span data-label>' + esc(c.copyText) + '</span></button>' +
      '<button type="button" class="btn btn--quiet" data-contact-reset>' + esc(c.reset) + '</button></div></form>';
    state.contact.attempted = false;
    updateDraft();
  }

  function updateDraft() {
    var body = byId('draft-body');
    if (!body) return;
    var mail = draftMail();
    var v = state.contact.values;
    byId('draft-subject').textContent = mail.subject;
    body.textContent = mail.body || C().contact.previewEmpty;
    body.classList.toggle('is-empty', !mail.body);
    byId('draft-open').setAttribute('href', mail.href);
    byId('draft-long').hidden = !mail.tooLong;
    byId('h-message').textContent = fmt(T().ctChars, { n: v.message.length, max: LIMITS.message });
    $$('[data-subject]', els.main).forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-subject') === v.subject));
    });
  }

  var attempted = new WeakSet();

  /* `required` accepts whitespace-only text; a custom validity closes that gap. */
  function blankCheck(el) {
    if (el.required) el.setCustomValidity(el.value && !el.value.trim() ? 'blank' : '');
  }

  function isUserInvalid(el) {
    var matches = false;
    try { matches = el.matches(':user-invalid'); } catch (e) { matches = false; }
    return matches || (attempted.has(el) && !el.validity.valid);
  }

  /* List the error message in aria-describedby only while it is shown. */
  function linkError(el, shown) {
    var errorId = el.getAttribute('data-error');
    var ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(function (id) { return id && id !== errorId; });
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  }

  /* Keeps aria-invalid in step with the moment the browser treats a field as :user-invalid. */
  function syncField(el) {
    if (!el || !el.matches || !el.matches('#contact-form [required]')) return;
    var invalid = isUserInvalid(el);
    if (invalid) $('[data-msg]', byId(el.getAttribute('data-error'))).textContent = el.name === 'name' ? T().ctErrName : T().ctErrMessage;
    el.setAttribute('aria-invalid', String(invalid));
    linkError(el, invalid);
    var summary = byId('form-summary');
    var n = state.contact.attempted ? $$('#contact-form [aria-invalid="true"]').length : 0;
    summary.hidden = n === 0;
    summary.textContent = n === 0 ? '' : n === 1 ? T().ctErrSummaryOne : fmt(T().ctErrSummary, { n: n });
  }

  /* Opening or copying the draft needs a name and a message; focus goes to the first gap. */
  function draftIsComplete() {
    var fields = $$('#contact-form [required]');
    state.contact.attempted = true;
    fields.forEach(function (el) {
      blankCheck(el);
      attempted.add(el);
      syncField(el);
    });
    var invalid = fields.filter(function (el) { return !el.validity.valid; });
    if (invalid.length) invalid[0].focus();
    return !invalid.length;
  }

  function onFormInput(el) {
    if (!el.matches || !el.matches('#contact-form input, #contact-form textarea')) return;
    state.contact.values[el.name] = el.value;
    blankCheck(el);
    updateDraft();
    if (el.getAttribute('aria-invalid') === 'true') syncField(el);
  }

  /* ----------------------------------------------------------- filter */
  function syncDockSpace() {
    if (els.dock.hidden) root.style.removeProperty('--dock-space');
    else root.style.setProperty('--dock-space', (els.dock.offsetHeight + 24) + 'px');
  }

  function renderDock(res) {
    if (!res) {
      els.dock.hidden = true;
      els.dock.innerHTML = '';
      syncDockSpace();
      return;
    }
    var t = T();
    els.dock.innerHTML = '<div class="dock-inner" role="group" aria-label="' + esc(t.fLabel) + '">' +
      '<div class="dock-main"><span class="dock-label">' + esc(t.fLabel + ' · ' + (res.kind === 'domain' ? t.fDomain : t.fTech)) + '</span>' +
      '<span class="dock-value">' + esc(res.label) + '</span><span class="dock-counts">' + esc(fmt(t.fCounts, res)) + '</span></div>' +
      '<div class="dock-actions"><a href="#evidence">' + esc(t.fToEvidence) + '</a><a href="#stations">' + esc(t.fInCareer) + '</a>' +
      '<button type="button" class="pill-clear" data-filter-clear>' + esc(t.fClear) + icon('x') + '</button></div></div>';
    els.dock.hidden = false;
    syncDockSpace();
  }

  /* Updates every filter target in place, so focus and scroll position stay where they are. */
  function applyFilter(announce) {
    var t = T();
    var d = C();
    var f = state.filter;
    var res = f ? evaluate(f) : null;

    $$('[data-fitem]', els.main).forEach(function (el) {
      var parts = el.getAttribute('data-fitem').split(':');
      var isStation = parts[0] === 'station';
      var hit = res ? (isStation ? res.stations[parts[1]] : res.cases[parts[1]]) : null;
      if (!res) el.removeAttribute('data-state');
      else el.setAttribute('data-state', hit ? 'match' : 'dim');
      var shared = $('[data-shared]', el);
      if (shared) {
        var names = hit && hit.length ? t.exShared + ' ' + hit.join(', ') : '';
        shared.hidden = !names;
        shared.textContent = names;
      }
      var proof = $('[data-proof]', el);
      if (proof) {
        var lines = !hit || res.kind !== 'domain' ? [] : isStation ? res.proofs[parts[1]] : [caseBySlug(parts[1]).impact];
        proof.hidden = !lines.length;
        proof.innerHTML = lines.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
      }
    });

    $$('[data-filter-tech]', els.main).forEach(function (b) {
      b.setAttribute('aria-pressed', String(!!f && f.kind === 'tech' && f.key === b.getAttribute('data-filter-tech')));
    });
    $$('[data-filter-domain]', els.main).forEach(function (b) {
      b.setAttribute('aria-pressed', String(!!f && f.kind === 'domain' && String(f.index) === b.getAttribute('data-filter-domain')));
    });
    $$('[data-domain-row]', els.main).forEach(function (row) {
      var on = !!f && f.kind === 'domain' && String(f.index) === row.getAttribute('data-domain-row');
      if (on) row.setAttribute('data-active', '');
      else row.removeAttribute('data-active');
    });
    $$('[data-filter-status]', els.main).forEach(function (el) {
      el.innerHTML = res
        ? '<strong>' + esc(res.label) + '</strong> · ' + esc(fmt(t.fCounts, res))
        : esc(fmt(d.capability.statusAll, { st: d.experience.length, ct: d.projects.length }));
    });
    $$('[data-filter-clear]', els.main).forEach(function (b) { b.hidden = !res; });

    renderDock(res);
    if (announce) say(res ? fmt(t.fAnnounce, res) : t.fCleared);
  }

  function sameFilter(a, b) {
    return !!a && !!b && a.kind === b.kind && (a.kind === 'tech' ? a.key === b.key : a.index === b.index);
  }

  /* A cleared filter hides its own clear button; focus goes back to the control that set it. */
  function focusFilterOrigin(prev) {
    var sel = prev.kind === 'tech'
      ? '[data-filter-tech="' + prev.key.replace(/["\\]/g, '\\$&') + '"]'
      : '[data-filter-domain="' + prev.index + '"]';
    ($(sel, els.main) || els.main).focus({ preventScroll: true });
  }

  function setFilter(next) {
    var prev = state.filter;
    var active = doc.activeElement;
    var fromClear = !!(active && active.matches && active.matches('[data-filter-clear]'));
    state.filter = next && !sameFilter(next, prev) ? next : null;
    applyFilter(true);
    if (!state.filter && prev && fromClear) focusFilterOrigin(prev);
  }

  /* -------------------------------------------------------- clipboard */
  function legacyCopy(text, host) {
    var ta = doc.createElement('textarea');
    var prev = doc.activeElement;
    var ok = false;
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.setAttribute('aria-hidden', 'true');
    ta.tabIndex = -1;
    ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;';
    /* Inside an open modal dialog only its own content can be focused and selected. */
    (host || doc.body).appendChild(ta);
    ta.select();
    try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    if (prev && prev.focus) prev.focus({ preventScroll: true });
    return ok;
  }

  function copyText(text, host) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text, host); });
    }
    return Promise.resolve(legacyCopy(text, host));
  }

  function flashLabel(button, text) {
    var label = $('[data-label]', button);
    if (!label) return;
    if (!label.hasAttribute('data-original')) label.setAttribute('data-original', label.textContent);
    label.textContent = text;
    clearTimeout(button._flash);
    button._flash = setTimeout(function () { label.textContent = label.getAttribute('data-original'); }, 2200);
  }

  /* --------------------------------------------------- briefing drawer */
  function publicBase() {
    return D.site.url + (state.locale === 'en' ? '/en' : '');
  }

  function briefText(format) {
    var d = C();
    var t = T();
    var md = format === 'markdown';
    var base = publicBase();
    var out = [];
    var bold = function (s) { return md ? '**' + s + '**' : s; };
    var heading = function (s) { out.push(''); out.push(md ? '## ' + s : s.toUpperCase()); };

    out.push((md ? '# ' : '') + D.site.name + ' — ' + t.brTitle);
    out.push(d.meta.jobTitle);
    out.push('');
    out.push(d.hero.intro);
    out.push(d.hero.summary);

    heading(t.brDomains);
    d.clusters.forEach(function (c) { out.push('- ' + bold(c.title) + ': ' + c.items.join(', ')); });

    heading(t.brCareer);
    d.experience.forEach(function (s) { out.push('- ' + period(s) + ' · ' + s.role + ' · ' + s.company + ', ' + s.location); });

    heading(t.brCases);
    d.projects.forEach(function (p) {
      var url = base + '/projects/' + p.slug + '/';
      out.push('- ' + bold(p.title) + ' — ' + p.impact + ' ' + (md ? '(' + url + ')' : url));
    });

    heading(t.brEducation);
    d.education.forEach(function (e) { out.push('- ' + e.title + ' · ' + e.institution + ' · ' + e.date); });

    heading(t.brLanguages);
    d.languages.forEach(function (l) { out.push('- ' + l.name + ': ' + l.level); });

    heading(t.brLinks);
    out.push('- ' + t.brEmail + ': ' + D.site.email);
    out.push('- ' + t.brWeb + ': ' + base + '/');
    out.push('- LinkedIn: ' + D.site.social.linkedin);
    out.push('- XING: ' + D.site.social.xing);
    out.push('- GitHub: ' + D.site.social.github);
    out.push('');
    out.push(t.brGenerated + ': ' + stamp() + ' · ' + t.brSource + ': ' + D.site.domain);
    return out.join('\n');
  }

  function closeButton() {
    return '<form method="dialog" class="dlg-close"><button class="icon-btn" aria-label="' + esc(T().close) + '">' + icon('x') + '</button></form>';
  }

  function renderBriefing() {
    var d = C();
    var t = T();
    var s = D.site.social;
    var radio = function (value, label) {
      return '<label><input type="radio" name="brief-format" value="' + value + '"' + (state.briefFormat === value ? ' checked' : '') + '><span>' + esc(label) + '</span></label>';
    };
    var section = function (title, body) { return '<section class="br-sec"><h3>' + esc(title) + '</h3>' + body + '</section>'; };

    els.briefing.innerHTML = '<div class="drawer-head"><div><p class="eyebrow">' + esc(D.site.name) + '</p>' +
      '<h2 id="briefing-title">' + esc(t.brTitle) + '</h2><p class="drawer-sub">' + esc(t.brSub) + '</p></div>' +
      closeButton() + '</div>' +
      '<div class="drawer-tools"><div class="drawer-tools-row"><fieldset class="seg"><legend class="sr-only">' + esc(t.brFormat) + '</legend>' +
      radio('markdown', t.brMarkdown) + radio('plain', t.brPlain) + '</fieldset></div>' +
      '<div class="drawer-tools-row">' +
      '<button type="button" class="btn btn--primary" data-brief-copy autofocus>' + icon('copy') + '<span data-label>' + esc(t.brCopy) + '</span></button>' +
      '<button type="button" class="btn" data-brief-print>' + icon('print') + esc(t.brPrint) + '</button></div>' +
      '<p class="drawer-status" id="brief-status" role="status"></p></div>' +
      '<div class="drawer-body" tabindex="0" role="group" aria-label="' + esc(t.brTitle) + '">' +
      section(t.brProfile, '<p class="br-role">' + esc(d.meta.jobTitle) + '</p><p>' + esc(d.hero.intro) + '</p><p class="muted">' + esc(d.hero.summary) + '</p>') +
      section(t.brDomains, '<ul class="br-list">' + d.clusters.map(function (c) {
        return '<li><strong>' + esc(c.title) + '</strong><span>' + esc(c.items.join(' · ')) + '</span></li>';
      }).join('') + '</ul>') +
      section(t.brCareer, '<ul class="br-list br-arc">' + d.experience.map(function (x) {
        return '<li><span class="mono">' + esc(period(x)) + '</span><div><strong>' + esc(x.role) + '</strong><span>' + esc(x.company + ' · ' + x.location) + '</span></div></li>';
      }).join('') + '</ul>') +
      section(t.brCases, '<ul class="br-list">' + d.projects.map(function (p) {
        return '<li><button type="button" class="linklike" data-read-case="' + p.slug + '" aria-haspopup="dialog">' + esc(p.title) + '</button><span>' + esc(p.impact) + '</span></li>';
      }).join('') + '</ul>') +
      section(t.brEducation, '<ul class="br-list">' + d.education.map(function (e) {
        return '<li><strong>' + esc(e.title) + '</strong><span>' + esc(e.institution + ' · ' + e.date) + '</span></li>';
      }).join('') + '</ul>') +
      section(t.brLanguages, '<p>' + esc(d.languages.map(function (l) { return l.name + ' (' + l.level + ')'; }).join(' · ')) + '</p>') +
      section(t.brLinks, '<div class="br-links">' +
        '<button type="button" class="btn btn--sm" data-goto="contact">' + esc(d.nav.contact) + '</button>' +
        '<a class="btn btn--sm" href="mailto:' + esc(D.site.email) + '">' + esc(t.brEmail) + '</a>' +
        ext(s.linkedin, 'LinkedIn', 'btn btn--sm') + ext(s.xing, 'XING', 'btn btn--sm') + ext(s.github, 'GitHub', 'btn btn--sm') + '</div>' +
        '<details class="disclosure" id="brief-preview"><summary>' + icon('chevron', 'icon--sm') + esc(t.brPreview) + '</summary>' +
        '<textarea class="br-text" id="brief-text" readonly spellcheck="false" aria-label="' + esc(t.brPreview) + '">' + esc(briefText(state.briefFormat)) + '</textarea></details>') +
      '</div>';
  }

  function copyBriefing(button) {
    var t = T();
    var text = briefText(state.briefFormat);
    var status = byId('brief-status');
    copyText(text, els.briefing).then(function (ok) {
      if (ok) {
        flashLabel(button, t.copied);
        status.setAttribute('data-tone', 'ok');
        status.textContent = fmt(t.brCopiedStatus, { format: state.briefFormat === 'markdown' ? t.brMarkdown : t.brPlain, chars: text.length });
        return;
      }
      /* Nothing was copied: say so and hand over the text for a manual copy. */
      status.setAttribute('data-tone', 'warn');
      status.textContent = t.brCopyFailedStatus;
      var preview = byId('brief-preview');
      var area = byId('brief-text');
      if (preview && area) {
        preview.open = true;
        area.focus();
        area.select();
      }
    });
  }

  /* ------------------------------------------------------- case reader */
  function renderReader() {
    var d = C();
    var t = T();
    var L = d.caseLabels;
    var list = d.projects;
    var p = caseBySlug(state.reader.slug) || list[0];
    var i = list.indexOf(p);
    var prev = list[(i - 1 + list.length) % list.length];
    var next = list[(i + 1) % list.length];
    var keys = p.technologies.map(techKey);
    var related = d.experience
      .map(function (s) { return { station: s, shared: sharedLabels(s.technologies, keys) }; })
      .filter(function (x) { return x.shared.length; });
    var section = function (body, cls) { return '<section class="rd-sec' + (cls ? ' ' + cls : '') + '">' + body + '</section>'; };
    /* Problem and solution as a pair of schematics; their tags recur in the two lists below. */
    var pair = ['situation', 'decision'].map(function (ph) { return figureHtml(p, ph, { cls: 'fig--framed' }); });
    var paired = pair.every(Boolean);
    state.reader.slug = p.slug;

    els.reader.innerHTML = '<div class="drawer-head"><div>' +
      '<p class="eyebrow">' + esc(fmt(t.readerCase, { n: i + 1, total: list.length }) + ' · ' + p.category) + '</p>' +
      '<h2 id="reader-title" tabindex="-1" autofocus>' + esc(p.title) + '</h2>' +
      '<p class="drawer-sub">' + esc(p.description) + '</p></div>' + closeButton() + '</div>' +
      '<div class="drawer-body" tabindex="0" role="group" aria-label="' + esc(p.title) + '">' +
      section('<p class="rd-impact"><strong>' + esc(L.impact.replace(/:$/, '')) + '</strong> ' + esc(p.impact) + '</p>' +
        tagList(p.technologies, L.technologies)) +
      section('<div class="grid-2"><div class="stack"><h3 class="rd-label">' + esc(L.context) + '</h3><p>' + esc(p.context) + '</p></div>' +
        '<div class="stack"><h3 class="rd-label">' + esc(L.role) + '</h3><p>' + esc(p.role) + '</p></div></div>') +
      (paired ? section('<h3 class="rd-label">' + esc(t.figPair) + '</h3><div class="fig-pair">' + pair[0] +
        '<span class="fig-pair-arrow" aria-hidden="true">' + icon('arrowRight') + '</span>' + pair[1] + '</div>') : '') +
      PHASES.map(function (ph, n) {
        return section('<h3 class="rd-phase"><span aria-hidden="true">' + pad2(n + 1) + '</span>' + esc(phaseLabel(ph)) + '</h3>' +
          '<div class="cmp-frame">' + splitHtml(p, ph, 'h4', { keyed: paired && ph !== 'outcome' }) + '</div>', 'rd-sec--phase');
      }).join('') +
      section('<h3 class="rd-label">' + esc(L.body) + '</h3><div class="prose">' + paragraphs(p.body) + '</div>' +
        '<p class="note"><strong>' + esc(L.confidential) + ':</strong> ' + esc(p.confidentialNote) + '</p>') +
      section('<h3 class="rd-label">' + esc(L.related) + '</h3>' + (related.length
        ? '<ul class="linklist">' + related.map(function (x) {
          return '<li><button type="button" data-goto-station="' + x.station.key + '">' + esc(x.station.role + ' — ' + x.station.company) +
            '<span>' + esc(x.shared.join(' · ')) + '</span></button></li>';
        }).join('') + '</ul>'
        : '<p class="muted">' + esc(L.relatedNone) + '</p>')) +
      section('<nav class="pager" aria-label="' + esc(d.capability.cases) + '">' +
        '<button type="button" data-read-case="' + prev.slug + '"><span class="eyebrow">' + esc(L.prev) + '</span><span class="pager-title">' + esc(prev.title) + '</span></button>' +
        '<button type="button" data-read-case="' + next.slug + '"><span class="eyebrow">' + esc(L.next) + '</span><span class="pager-title">' + esc(next.title) + '</span></button></nav>' +
        '<div class="actions"><button type="button" class="btn btn--primary" data-goto="contact">' + esc(L.cta) + '</button>' +
        '<form method="dialog" class="dlg-close"><button class="btn btn--quiet">' + icon('arrowLeft', 'icon--sm') + esc(L.back) + '</button></form></div>') +
      '</div>';
  }

  function openReader(value) {
    state.reader.slug = value;
    if (els.reader.open && !els.reader.hasAttribute('data-closing')) {
      /* Already open: the pager swaps the case study in place. */
      renderReader();
      $('.drawer-body', els.reader).scrollTop = 0;
      byId('reader-title').focus();
      return;
    }
    openDialog('case-reader');
  }

  /* ------------------------------------------------------------- legal */
  function legalKind(value) {
    var found = null;
    ['de', 'en'].forEach(function (loc) {
      Object.keys(LEGAL_SLUGS[loc]).forEach(function (kind) {
        if (LEGAL_SLUGS[loc][kind] === value) found = kind;
      });
    });
    return found;
  }

  function renderLegal() {
    var d = C();
    var t = T();
    var page = d.legal[state.legal];
    var a = D.site.address;
    var vars = {
      name: esc(D.site.name),
      street: esc(a.street),
      zipcity: esc(a.postalCode + ' ' + a.city),
      country: esc(a.country),
      emailLink: '<a href="mailto:' + esc(D.site.email) + '">' + esc(D.site.email) + '</a>'
    };
    var tab = function (kind, label) {
      return '<button type="button" id="legal-tab-' + kind + '" data-legal="' + kind + '" aria-pressed="' + (state.legal === kind) + '">' + esc(label) + '</button>';
    };
    /* Legal wording is authored markup in data.js (line breaks, <code>); only the placeholders are filled in. */
    els.legal.innerHTML = '<div class="drawer-head"><div><p class="eyebrow">' + esc(t.readerLegal) + '</p>' +
      '<h2 id="legal-title" tabindex="-1" autofocus>' + esc(page.title) + '</h2>' +
      '<p class="drawer-sub">' + esc(page.description) + '</p></div>' + closeButton() + '</div>' +
      '<div class="drawer-tools"><div class="drawer-tools-row"><div class="seg" role="group" aria-label="' + esc(d.footer.legal) + '">' +
      tab('imprint', d.footer.imprint) + tab('privacy', d.footer.privacy) + '</div></div></div>' +
      '<div class="drawer-body" tabindex="0" role="group" aria-label="' + esc(page.title) + '">' +
      '<p class="note legal-note">' + esc(t.legalNote) + '</p><div class="prose">' +
      page.blocks.map(function (b) {
        return (b.h ? '<h3>' + esc(b.h) + '</h3>' : '') + b.p.map(function (x) { return '<p>' + fmt(x, vars) + '</p>'; }).join('');
      }).join('') + '</div></div>';
  }

  function openLegal(kind) {
    state.legal = kind;
    if (els.legal.open && !els.legal.hasAttribute('data-closing')) {
      renderLegal();
      $('.drawer-body', els.legal).scrollTop = 0;
      byId('legal-tab-' + kind).focus();
      return;
    }
    openDialog('legal');
  }

  /* ---------------------------------------------------------- printing */
  function sheetHead() {
    var d = C();
    var img = D.images.hero;
    var s = D.site.social;
    return '<header class="ps-head"><div><h1>' + esc(D.site.name) + '</h1><p class="ps-role">' + esc(d.meta.jobTitle) + '</p>' +
      '<p class="ps-contact"><span>' + esc(D.site.email) + '</span><span>' + esc(publicBase().replace('https://', '')) + '</span>' +
      '<span>' + esc(s.linkedin.replace('https://www.', '')) + '</span><span>' + esc(s.github.replace('https://', '')) + '</span></p></div>' +
      '<img class="ps-photo" src="' + img.src + '" width="' + img.w + '" height="' + img.h + '" alt=""></header>';
  }

  function sheetFoot() {
    var t = T();
    return '<footer class="ps-foot"><span>' + esc(t.printedFrom) + '</span><span>' + esc(t.brGenerated + ': ' + stamp()) + '</span></footer>';
  }

  function sheetSection(title, body) {
    return '<section class="ps-sec"><h2>' + esc(title) + '</h2>' + body + '</section>';
  }

  function sheetKv(rows, stacked) {
    return '<ul class="ps-kv' + (stacked ? ' ps-kv--stack' : '') + '">' + rows.map(function (r) { return '<li><strong>' + esc(r[0]) + '</strong> <span>' + esc(r[1]) + '</span></li>'; }).join('') + '</ul>';
  }

  /* Employers are named in text on paper: one of the marks is white artwork for a dark plate. */
  function cvSheet() {
    var d = C();
    var t = T();
    var c = d.career;
    return '<div class="ps">' + sheetHead() +
      sheetSection(t.brProfile, '<p>' + esc(d.hero.intro) + '</p><p>' + esc(d.hero.summary) + '</p>') +
      sheetSection(c.listLabel, d.experience.map(function (s) {
        return '<div class="ps-station"><p class="ps-period">' + esc(period(s)) + '</p><div><h3>' + esc(s.role) + '</h3>' +
          '<p class="ps-company">' + esc(s.company + ' · ' + s.location) + '</p><p>' + esc(s.summary) + '</p>' +
          '<ul class="ps-list">' + s.highlights.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
          '<p class="ps-tech">' + esc(d.caseLabels.technologies + ': ' + s.technologies.join(', ')) + '</p></div></div>';
      }).join('')) +
      sheetSection(c.focusTitle, sheetKv(d.clusters.map(function (x) { return [x.title + ':', x.items.join(', ')]; }))) +
      '<div class="ps-cols">' +
      sheetSection(c.education, sheetKv(d.education.map(function (e) { return [e.title, e.institution + ' · ' + e.date]; }), true)) +
      '<div>' + sheetSection(c.languages, sheetKv(d.languages.map(function (l) { return [l.name + ':', l.level]; }))) +
      sheetSection(c.volunteering, '<p>' + esc(c.volunteeringText) + '</p>') + '</div></div>' +
      sheetFoot() + '</div>';
  }

  function briefSheet() {
    var d = C();
    var t = T();
    return '<div class="ps">' + sheetHead() +
      sheetSection(t.brProfile, '<p>' + esc(d.hero.intro) + '</p><p>' + esc(d.hero.summary) + '</p>') +
      sheetSection(t.brDomains, sheetKv(d.clusters.map(function (c) { return [c.title + ':', c.items.join(', ')]; }))) +
      /* One sheet of paper: the career is listed as in the drawer; the CV carries the detail. */
      sheetSection(t.brCareer, d.experience.map(function (s) {
        return '<div class="ps-station ps-station--brief"><p class="ps-period">' + esc(period(s)) + '</p>' +
          '<p><strong>' + esc(s.role) + '</strong> <span class="ps-company">· ' + esc(s.company + ' · ' + s.location) + '</span></p></div>';
      }).join('')) +
      sheetSection(t.brCases, sheetKv(d.projects.map(function (p) { return [p.title + ':', p.impact]; }))) +
      '<div class="ps-cols">' +
      sheetSection(t.brEducation, sheetKv(d.education.map(function (e) { return [e.title, e.institution + ' · ' + e.date]; }), true)) +
      sheetSection(t.brLanguages, sheetKv(d.languages.map(function (l) { return [l.name + ':', l.level]; }))) + '</div>' +
      sheetFoot() + '</div>';
  }

  /* The CV is the resting print sheet, so the browser's own print command yields it too. */
  function showSheet(kind) {
    els.sheet.innerHTML = kind === 'briefing' ? briefSheet() : cvSheet();
    root.setAttribute('data-print-sheet', kind);
  }

  function printSheet(kind) {
    showSheet(kind);
    var waits = $$('img', els.sheet).map(function (img) {
      return img.decode ? img.decode().catch(function () {}) : Promise.resolve();
    });
    Promise.race([Promise.all(waits), new Promise(function (resolve) { setTimeout(resolve, 1500); })])
      .then(function () { window.print(); });
  }

  /* ------------------------------------------------------- color scheme */
  var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function schemeOverride() {
    var value = els.scheme.content;
    return value === 'light' || value === 'dark' ? value : null;
  }

  function systemScheme() { return darkQuery.matches ? 'dark' : 'light'; }

  /* Target is the opposite of what is on screen. It is stored only when it differs from the
     system; choosing the system's own scheme removes the override again. */
  function toggleScheme() {
    var target = (schemeOverride() || systemScheme()) === 'dark' ? 'light' : 'dark';
    var value = target === systemScheme() ? null : target;
    store(SCHEME_KEY, value);
    els.scheme.content = value || 'light dark';
  }

  /* ---------------------------------------------------------- dialogs */
  var topLayerExit;

  /* Exit transitions need `overlay` and a real discrete `display` transition (Firefox parses the
     value without doing it), so the second part is probed instead of trusted. */
  function supportsTopLayerExit() {
    if (topLayerExit !== undefined) return topLayerExit;
    var ok = false;
    try {
      if (window.CSS && CSS.supports('overlay', 'auto') && CSS.supports('transition-behavior', 'allow-discrete')) {
        var probe = doc.createElement('div');
        probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
        doc.body.appendChild(probe);
        void getComputedStyle(probe).display;
        probe.style.display = 'none';
        ok = getComputedStyle(probe).display === 'block';
        probe.remove();
      }
    } catch (e) { ok = false; }
    topLayerExit = ok;
    return ok;
  }

  function closeNow(dialog) {
    dialog.removeAttribute('data-closing');
    if (dialog.open) dialog.close();
  }

  function closeDialog(dialog) {
    if (!dialog.open) return;
    if (supportsTopLayerExit()) { dialog.close(); return; }
    if (dialog.hasAttribute('data-closing')) return;
    /* Fallback: let the open state transition away while the dialog is still in the top layer. */
    dialog.setAttribute('data-closing', '');
    var animations = dialog.getAnimations ? dialog.getAnimations({ subtree: true }) : [];
    var finish = function () { if (dialog.hasAttribute('data-closing')) closeNow(dialog); };
    if (!animations.length) { finish(); return; }
    Promise.race([
      Promise.all(animations.map(function (a) { return a.finished.catch(function () {}); })),
      new Promise(function (resolve) { setTimeout(resolve, 2000); })
    ]).then(finish);
  }

  function closeAllDialogs(except) {
    dialogs.forEach(function (d) { if (d !== except) closeNow(d); });
  }

  var DIALOG_RENDER = { 'briefing': renderBriefing, 'case-reader': renderReader, 'legal': renderLegal, 'menu': renderMenu };

  function openDialog(id) {
    var dialog = byId(id);
    closeAllDialogs(dialog);
    if (dialog.open && !dialog.hasAttribute('data-closing')) return;
    closeNow(dialog);
    DIALOG_RENDER[id]();
    dialog.showModal();
  }

  /* ------------------------------------------------------------ chrome */
  function navItems() {
    var d = C();
    return D.sections.map(function (key) {
      return '<li><a href="#' + slug(key) + '" data-nav="' + key + '">' + esc(d.nav[key]) + '</a></li>';
    }).join('');
  }

  function langSwitch(extraClass) {
    var t = T();
    return '<div class="lang' + (extraClass ? ' ' + extraClass : '') + '" role="group" aria-label="' + esc(t.langLabel) + '">' +
      ['de', 'en'].map(function (loc) {
        return '<button type="button" data-locale="' + loc + '" lang="' + loc + '" aria-label="' + esc(loc === 'de' ? t.langDe : t.langEn) + '" aria-pressed="' + (loc === state.locale) + '">' + loc.toUpperCase() + '</button>';
      }).join('') + '</div>';
  }

  /* Both theme states are in the markup; CSS shows the one that applies (see .theme-toggle). */
  function themeToggle(cls, withText) {
    var t = T();
    var label = function (text) { return withText ? '<span>' + esc(text) + '</span>' : '<span class="sr-only">' + esc(text) + '</span>'; };
    return '<button type="button" class="' + cls + ' theme-toggle" data-theme-toggle>' +
      '<span class="to-dark">' + icon('moon') + label(t.themeToDark) + '</span>' +
      '<span class="to-light">' + icon('sun') + label(t.themeToLight) + '</span></button>';
  }

  function brand() {
    return '<a class="brand" href="#' + slug('profile') + '"><span class="brand-mark" aria-hidden="true">TS</span><span>' + esc(D.site.name) + '</span></a>';
  }

  function renderHeader() {
    var t = T();
    els.header.innerHTML = '<div class="wrap header-row">' + brand() +
      '<nav class="primary-nav" aria-label="' + esc(t.navLabel) + '"><ul>' + navItems() + '</ul></nav>' +
      '<div class="header-tools">' +
      langSwitch('only-desktop') +
      themeToggle('icon-btn only-desktop', false) +
      '<button type="button" class="btn btn--sm btn--primary header-briefing" data-open="briefing" aria-haspopup="dialog" aria-label="' + esc(t.briefingOpen) + '">' + icon('brief', 'icon--sm') + esc(t.briefing) + '</button>' +
      '<button type="button" class="icon-btn only-mobile" data-open="menu" aria-haspopup="dialog" aria-label="' + esc(t.menu) + '">' + icon('menu') + '</button>' +
      '</div></div>';
  }

  function renderFooter() {
    var d = C();
    var f = d.footer;
    var s = D.site.social;
    var legal = LEGAL_SLUGS[state.locale];
    els.footer.innerHTML = '<div class="wrap"><div class="footer-grid">' +
      '<div class="footer-brand">' + brand() + '<p>' + esc(f.intro) + '</p></div>' +
      '<nav aria-label="' + esc(f.navLabel) + '"><h2>' + esc(f.nav) + '</h2><ul class="footer-list">' +
      D.sections.map(function (key) { return '<li><a href="#' + slug(key) + '">' + esc(d.nav[key]) + '</a></li>'; }).join('') + '</ul></nav>' +
      '<nav aria-label="' + esc(f.legalLabel) + '"><h2>' + esc(f.legal) + '</h2><ul class="footer-list">' +
      '<li><a href="mailto:' + esc(D.site.email) + '">' + esc(D.site.email) + '</a></li>' +
      '<li>' + ext(s.linkedin, 'LinkedIn') + '</li><li>' + ext(s.xing, 'XING') + '</li><li>' + ext(s.github, 'GitHub') + '</li>' +
      '<li><a href="#' + legal.imprint + '" data-legal="imprint" aria-haspopup="dialog">' + esc(f.imprint) + '</a></li>' +
      '<li><a href="#' + legal.privacy + '" data-legal="privacy" aria-haspopup="dialog">' + esc(f.privacy) + '</a></li>' +
      '</ul></nav></div>' +
      '<div class="footer-base"><span>© ' + new Date().getFullYear() + ' ' + esc(D.site.name) + '</span><span>' + esc(d.ui.prototypeNote) + '</span></div></div>';
  }

  function renderMenu() {
    var t = T();
    els.menu.innerHTML = '<div class="sheet-head"><h2 id="menu-title">' + esc(t.menuTitle) + '</h2>' + closeButton() + '</div>' +
      '<nav class="sheet-nav" aria-label="' + esc(t.navLabel) + '"><ul>' + navItems() + '</ul></nav>' +
      '<div class="sheet-tools">' + langSwitch('') + themeToggle('btn btn--sm', true) +
      '<button type="button" class="btn btn--sm btn--primary" data-open="briefing" aria-haspopup="dialog">' + icon('brief', 'icon--sm') + esc(t.briefing) + '</button></div>';
    updateSpy();
  }

  /* ---------------------------------------------------- page and locale */
  function render() {
    var d = C();
    root.lang = state.locale;
    doc.title = d.meta.title;
    if (els.description) els.description.content = d.meta.description;
    byId('skip-link').textContent = d.ui.skip;

    renderHeader();
    els.main.innerHTML = band('profile', viewProfile(), false) +
      band('decisions', viewDecisions(), true) +
      band('capability', viewCapability(), false) +
      band('career', viewCareer(), true) +
      band('contact', viewContact(), false);
    renderFooter();
    renderCmp();
    renderComposer();
    applyFilter(false);
    showSheet('cv');
    updateSpy();
  }

  /* The band whose top edge last passed the reading line below the header. */
  function currentSection() {
    var line = els.header.offsetHeight + Math.min(160, window.innerHeight * 0.3);
    var cur = D.sections[0];
    D.sections.forEach(function (key) {
      var el = byId(slug(key));
      if (el && el.getBoundingClientRect().top <= line) cur = key;
    });
    if (window.innerHeight + window.scrollY >= root.scrollHeight - 2) cur = D.sections[D.sections.length - 1];
    return cur;
  }

  function updateSpy() {
    var cur = currentSection();
    $$('[data-nav]').forEach(function (a) {
      if (a.getAttribute('data-nav') === cur) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }

  function hashValue() {
    try { return decodeURIComponent(location.hash.replace(/^#\/?/, '')); } catch (e) { return ''; }
  }

  function sectionOfSlug(value, locale) {
    return D.sections.filter(function (key) { return D.slugs[locale][key] === value; })[0] || null;
  }

  /* A hash names its language: #werdegang is German, #career English. */
  function localeOfSlug(value) {
    return ['de', 'en'].filter(function (loc) {
      return sectionOfSlug(value, loc) || Object.keys(LEGAL_SLUGS[loc]).some(function (k) { return LEGAL_SLUGS[loc][k] === value; });
    })[0] || null;
  }

  function jumpTo(el) {
    try { el.scrollIntoView({ block: 'start', behavior: 'instant' }); } catch (e) { el.scrollIntoView(true); }
  }

  /* Switching language re-renders the page; the band in view stays where it is on screen. */
  function setLocale(loc, origin) {
    if (loc === state.locale) return;
    var key = currentSection();
    var before = byId(slug(key));
    var top = before ? before.getBoundingClientRect().top : 0;
    var hashKey = sectionOfSlug(hashValue(), state.locale);

    state.locale = loc;
    store(LOCALE_KEY, loc);
    render();
    if (els.menu.open) renderMenu();

    var after = byId(slug(key));
    if (after) {
      var delta = after.getBoundingClientRect().top - top;
      try { window.scrollBy({ top: delta, behavior: 'instant' }); } catch (e) { window.scrollBy(0, delta); }
    }
    if (hashKey) {
      try { history.replaceState(null, '', '#' + slug(hashKey)); } catch (e) { /* file:// may refuse; the hash is cosmetic */ }
    }
    var button = $('[data-locale="' + loc + '"]', origin || els.header);
    if (button) button.focus({ preventScroll: true });
    say(loc === 'de' ? T().langDe : T().langEn);
  }

  /* Scroll target inside the page, reached from a dialog or a card. */
  function goTo(id) {
    closeAllDialogs();
    var el = byId(id);
    if (!el) return;
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.scrollIntoView({ block: 'start' });
    el.focus({ preventScroll: true });
  }

  function openStation(key) {
    var details = $('#station-' + key + ' details');
    if (details) details.open = true;
  }

  function onHash(initial) {
    var value = hashValue();
    if (!value) return;
    var loc = localeOfSlug(value);
    var switched = !!loc && loc !== state.locale;
    if (switched) {
      closeAllDialogs();
      state.locale = loc;
      store(LOCALE_KEY, loc);
      render();
    }
    var kind = legalKind(value);
    if (kind) { openLegal(kind); return; }
    var el = byId(value);
    if (!el) return;
    if (value.indexOf('station-') === 0) openStation(value.slice(8));
    /* The browser's own jump ran before the target existed (first paint, language switch). */
    if (initial || switched) jumpTo(el);
  }

  /* ------------------------------------------------------------- events */
  doc.addEventListener('click', function (e) {
    var target = e.target;
    if (!target.closest) return;
    var el;

    if ((el = target.closest('[data-open]'))) { openDialog(el.getAttribute('data-open')); return; }
    if (target.closest('[data-theme-toggle]')) { toggleScheme(); return; }
    if ((el = target.closest('[data-locale]'))) { setLocale(el.getAttribute('data-locale'), el.closest('dialog') || els.header); return; }
    if ((el = target.closest('[data-filter-tech]'))) { setFilter({ kind: 'tech', key: el.getAttribute('data-filter-tech') }); return; }
    if ((el = target.closest('[data-filter-domain]'))) { setFilter({ kind: 'domain', index: Number(el.getAttribute('data-filter-domain')) }); return; }
    if (target.closest('[data-filter-clear]')) { setFilter(null); return; }
    if ((el = target.closest('[role="tab"]'))) { activateTab(el); return; }
    if ((el = target.closest('[data-cmp-view]'))) {
      state.cmp.view = el.getAttribute('data-cmp-view');
      updateCmp(el.id);
      return;
    }
    if ((el = target.closest('[data-read-case]'))) { openReader(el.getAttribute('data-read-case')); return; }
    if ((el = target.closest('[data-legal]'))) {
      e.preventDefault();
      openLegal(el.getAttribute('data-legal'));
      return;
    }
    if ((el = target.closest('[data-goto]'))) { goTo(slug(el.getAttribute('data-goto'))); return; }
    if ((el = target.closest('[data-goto-station]'))) {
      openStation(el.getAttribute('data-goto-station'));
      goTo('station-' + el.getAttribute('data-goto-station'));
      return;
    }
    if ((el = target.closest('[data-station-link]'))) { openStation(el.getAttribute('data-station-link')); return; }
    if ((el = target.closest('[data-copy-email]'))) {
      var emailButton = el;
      copyText(D.site.email).then(function (ok) {
        flashLabel(emailButton, ok ? T().copied : T().copyFailed);
        say(ok ? T().emailCopied : T().copyFailed);
      });
      return;
    }
    if (target.closest('[data-print="cv"]')) { printSheet('cv'); return; }
    if ((el = target.closest('[data-brief-copy]'))) { copyBriefing(el); return; }
    if (target.closest('[data-brief-print]')) { printSheet('briefing'); return; }
    if ((el = target.closest('[data-expand-all]'))) {
      var all = $$('.station-details', els.main);
      var open = all.some(function (x) { return !x.open; });
      all.forEach(function (x) { x.open = open; });
      el.textContent = open ? C().career.collapseAll : C().career.expandAll;
      return;
    }
    if ((el = target.closest('[data-subject]'))) {
      var subject = byId('f-subject');
      subject.value = el.getAttribute('data-subject');
      state.contact.values.subject = subject.value;
      updateDraft();
      return;
    }
    if (target.closest('#draft-open')) {
      if (!draftIsComplete()) e.preventDefault();
      return;
    }
    if ((el = target.closest('[data-copy-draft]'))) {
      if (!draftIsComplete()) return;
      var draftButton = el;
      copyText(draftMail().body).then(function (ok) {
        flashLabel(draftButton, ok ? T().copied : T().copyFailed);
        say(ok ? T().ctTextCopied : T().copyFailed);
      });
      return;
    }
    if (target.closest('[data-contact-reset]')) {
      state.contact.values = { name: '', organization: '', subject: '', message: '' };
      renderComposer();
      byId('f-name').focus();
      say(T().ctCleared);
      return;
    }
    /* An in-page link inside a dialog: close it and let the browser jump. */
    if (target.closest('dialog a[href^="#"]')) closeAllDialogs();
  });

  doc.addEventListener('keydown', function (e) {
    var target = e.target;
    if (e.altKey || e.ctrlKey || e.metaKey || !target.getAttribute) return;
    var role = target.getAttribute('role');
    if (role === 'tab') {
      var tabs = $$('[role="tab"]', target.closest('[role="tablist"]'));
      var i = tabs.indexOf(target);
      var next = -1;
      if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      if (next < 0) return;
      e.preventDefault();
      activateTab(tabs[next]);
    } else if (role === 'tabpanel' && !e.shiftKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      stepPhase(e.key === 'ArrowRight' ? 1 : -1, target.id);
    }
  });

  doc.addEventListener('input', function (e) { onFormInput(e.target); });

  /* A field shows its error when the user leaves it or commits a change. */
  doc.addEventListener('blur', function (e) { syncField(e.target); }, true);

  doc.addEventListener('change', function (e) {
    var el = e.target;
    if (!el.matches) return;
    if (el.name === 'brief-format') {
      state.briefFormat = el.value;
      var area = byId('brief-text');
      var status = byId('brief-status');
      if (area) area.value = briefText(state.briefFormat);
      if (status) { status.textContent = ''; status.removeAttribute('data-tone'); }
      return;
    }
    onFormInput(el);
    syncField(el);
  }, true);

  /* Enter in a text field must not reload the page; the draft link is the only way out. */
  doc.addEventListener('submit', function (e) {
    if (e.target.id === 'contact-form') e.preventDefault();
  });

  /* The comparator follows the case study that was read last. */
  els.reader.addEventListener('close', function () {
    if (!state.reader.slug || state.reader.slug === state.cmp.slug) return;
    state.cmp.slug = state.reader.slug;
    if (state.cmp.view !== 'single') return;
    var hadFocus = !!doc.activeElement && !!byId('cmp-root') && byId('cmp-root').contains(doc.activeElement);
    updateCmp(hadFocus ? 'cmp-read' : null);
  });

  /* Light dismiss where `closedby` is not supported: close only when both press and release
     land outside the dialog box, judged by pointer position rather than event target. */
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    var isOutside = function (e, dialog) {
      var r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    dialogs.forEach(function (dialog) {
      var pressedOutside = false;
      dialog.addEventListener('pointerdown', function (e) { pressedOutside = isOutside(e, dialog); });
      dialog.addEventListener('pointerup', function (e) {
        if (pressedOutside && isOutside(e, dialog)) closeDialog(dialog);
        pressedOutside = false;
      });
    });
  }

  /* Where exits cannot be transitioned in CSS, route Esc, light dismiss and the close buttons
     through the scripted exit so they animate as well. */
  if (!supportsTopLayerExit()) {
    dialogs.forEach(function (dialog) {
      dialog.addEventListener('cancel', function (e) {
        if (e.target !== dialog) return;
        e.preventDefault();
        closeDialog(dialog);
      });
      dialog.addEventListener('submit', function (e) {
        if (e.target.getAttribute('method') !== 'dialog') return;
        e.preventDefault();
        closeDialog(dialog);
      });
    });
  }

  /* Another tab changed the stored scheme. */
  window.addEventListener('storage', function (e) {
    if (e.key !== null && e.key !== SCHEME_KEY) return;
    var value = read(SCHEME_KEY);
    els.scheme.content = value === 'light' || value === 'dark' ? value : 'light dark';
  });

  var spyQueued = false;
  window.addEventListener('scroll', function () {
    if (spyQueued) return;
    spyQueued = true;
    requestAnimationFrame(function () {
      spyQueued = false;
      updateSpy();
    });
  }, { passive: true });

  window.addEventListener('afterprint', function () { showSheet('cv'); });
  window.addEventListener('resize', function () {
    syncDockSpace();
    updateSpy();
  });
  window.addEventListener('hashchange', function () { onHash(false); });

  state.locale = localeOfSlug(hashValue()) || (read(LOCALE_KEY) === 'en' ? 'en' : 'de');
  render();
  onHash(true);
})();
