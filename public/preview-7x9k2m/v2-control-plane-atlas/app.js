/*
 * Prototype 2: Interactive Engineering Control Plane
 *
 * Classic script without modules, so the prototype runs from file:// and over HTTP.
 * All content comes from window.TS_DATA (data.js). This file renders it and routes
 * between four views with the URL hash: Overview (cockpit and systems atlas), Case
 * Studies, Track Record and Contact. The two legal pages hang off the rail foot and
 * the footer; the command console reaches everything from the keyboard.
 */
(function () {
  'use strict';

  var D = window.TS_DATA;
  var doc = document;
  var main = doc.getElementById('main');

  if (!D || !main) {
    if (main) main.textContent = 'data.js konnte nicht geladen werden. / data.js could not be loaded.';
    return;
  }

  /* ---------- Storage and state --------------------------------------------------- */

  var LS = { theme: 'ts-v2-theme', lang: 'ts-v2-lang' };

  /* Storage can be blocked (private mode, file:// policies). A choice then lasts for this page view only. */
  function readStore(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function writeStore(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      /* Same reason as in readStore: the choice simply is not remembered. */
    }
  }

  var storedLang = readStore(LS.lang);
  var storedTheme = readStore(LS.theme);

  var state = {
    lang: storedLang === 'de' || storedLang === 'en' ? storedLang : /^de\b/i.test(navigator.language || 'de') ? 'de' : 'en',
    theme: storedTheme === 'light' || storedTheme === 'system' ? storedTheme : 'dark',
    route: null,
    notice: '',
    printAfterRender: false,
    atlas: { pinned: null, focus: null, trace: '' },
    career: { filter: 'all', station: D.stations[0].key },
    cases: { slug: D.cases[0].slug },
    /* `body` only counts once the visitor has edited the draft by hand. */
    contact: { topic: D.contact.topics[0].id, name: '', context: '', body: '', edited: false }
  };

  /* ---------- Helpers ------------------------------------------------------------- */

  function tr(de, en) {
    return state.lang === 'de' ? de : en;
  }

  function L(value) {
    if (value == null) return '';
    if (typeof value === 'string') return value;
    return value[state.lang] !== undefined ? value[state.lang] : value.de;
  }

  var ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ESCAPES[ch];
    });
  }

  /* Legal texts mark code with backticks. */
  function rich(text) {
    return esc(text).replace(/`([^`]+)`/g, '<code>$1</code>');
  }

  function norm(value) {
    return String(value)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '');
  }

  /* "REST" and "REST APIs" name the same thing in the repository content. */
  function techKey(value) {
    var key = String(value).toLowerCase().trim();
    return key === 'rest apis' ? 'rest' : key;
  }

  function indexBy(list, prop) {
    var map = {};
    list.forEach(function (item) {
      map[item[prop]] = item;
    });
    return map;
  }

  function fmtMonth(ym) {
    var parts = ym.split('-');
    return parts[1] + '/' + parts[0];
  }

  function period(station) {
    return fmtMonth(station.start) + ' – ' + (station.end ? fmtMonth(station.end) : tr('heute', 'present'));
  }

  function quote(text) {
    return tr('„', '“') + text + tr('“', '”');
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  var ICONS = {
    search: '<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/>',
    alert: '<path d="M8 2.5 14.5 13.5h-13z"/><path d="M8 6.5v3.5M8 11.9v.2"/>'
  };

  function icon(name) {
    return '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">' + ICONS[name] + '</svg>';
  }

  var MARK =
    '<svg class="brand-mark" viewBox="0 0 30 30" aria-hidden="true" focusable="false">' +
    '<rect class="bm-frame" x="1" y="1" width="28" height="28" rx="4"/>' +
    '<path class="bm-t" d="M8 9.5h14M15 9.5V22"/>' +
    '<circle class="bm-led" cx="22.5" cy="21.5" r="2.4"/></svg>';

  /* ---------- Lookups ------------------------------------------------------------- */

  var stationByKey = indexBy(D.stations, 'key');
  var caseBySlug = indexBy(D.cases, 'slug');
  var nodeById = indexBy(D.atlas.nodes, 'id');
  var layerById = indexBy(D.atlas.layers, 'id');
  var clusterById = indexBy(D.clusters, 'id');
  var topicById = indexBy(D.contact.topics, 'id');

  var nodesByLayer = {};
  var nodeByTech = {};
  var nodeLinks = {};

  D.atlas.layers.forEach(function (layer) {
    nodesByLayer[layer.id] = [];
  });

  D.atlas.nodes.forEach(function (node) {
    nodesByLayer[node.layer].push(node);
    nodeLinks[node.id] = { up: [], down: [], peer: [] };
    node.match.forEach(function (name) {
      nodeByTech[techKey(name)] = node.id;
    });
  });

  D.atlas.edges.forEach(function (edge, index) {
    if (edge.peer) {
      nodeLinks[edge.from].peer.push({ id: edge.to, edge: index });
      nodeLinks[edge.to].peer.push({ id: edge.from, edge: index });
    } else {
      nodeLinks[edge.from].down.push({ id: edge.to, edge: index });
      nodeLinks[edge.to].up.push({ id: edge.from, edge: index });
    }
  });

  /* Technology names are identical in both languages except two labels, so the English list is the stable key. */
  function techKeys(item) {
    return item.technologies.en.map(techKey);
  }

  function nodeKeys(node) {
    return node.match.map(techKey);
  }

  function intersects(a, b) {
    return a.some(function (key) {
      return b.indexOf(key) !== -1;
    });
  }

  function nodeStations(node) {
    var keys = nodeKeys(node);
    return D.stations.filter(function (station) {
      return intersects(techKeys(station), keys);
    });
  }

  function nodeCases(node) {
    var keys = nodeKeys(node);
    return D.cases.filter(function (item) {
      return intersects(techKeys(item), keys);
    });
  }

  function nodeHasEvidence(node) {
    return nodeStations(node).length + nodeCases(node).length > 0;
  }

  function nodeLabel(node) {
    if (!node.label2) return node.label;
    /* A second line that is a technology of its own gets a slash, a wrapped name a space. */
    return node.label + (node.match.indexOf(node.label2.toLowerCase()) !== -1 ? ' / ' : ' ') + node.label2;
  }

  function layerIndex(id) {
    return D.atlas.layers.indexOf(layerById[id]);
  }

  /* Each atlas layer names the contact topic that covers it. */
  function topicForLayer(layer) {
    return topicById[layer.topic] || D.contact.topics[0];
  }

  /* Technology tag; links into the atlas when the technology is a node there. */
  function techTag(label, key, hit) {
    var nodeId = nodeByTech[key];
    var attr = hit ? ' data-hit="true"' : '';
    if (nodeId) {
      return (
        '<li><a class="tag"' + attr + ' href="#/atlas/node/' + nodeId + '" title="' +
        esc(tr('Im Atlas zeigen', 'Show in the atlas')) + '">' + esc(label) + '</a></li>'
      );
    }
    return '<li><span class="tag"' + attr + '>' + esc(label) + '</span></li>';
  }

  function tagList(labels) {
    return (
      '<ul class="tags">' +
      labels
        .map(function (label) {
          return techTag(label, techKey(label), false);
        })
        .join('') +
      '</ul>'
    );
  }

  /* ---------- Announcements, theme, language -------------------------------------- */

  var announcer = doc.getElementById('announce');
  var announceTimer = 0;

  /* The page has exactly one polite live region; every status message goes through it. */
  function announce(text) {
    if (!announcer) return;
    announcer.textContent = '';
    window.clearTimeout(announceTimer);
    announceTimer = window.setTimeout(function () {
      announcer.textContent = text;
    }, 60);
  }

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  var schemeMeta = doc.querySelector('meta[name="color-scheme"]');

  function isDark() {
    return state.theme === 'dark' || (state.theme === 'system' && darkQuery.matches);
  }

  function applyTheme() {
    if (schemeMeta) {
      schemeMeta.content = state.theme === 'light' ? 'light' : state.theme === 'system' ? 'light dark' : 'dark';
    }
    var control = doc.querySelector('[data-act="theme"]');
    if (control) control.setAttribute('aria-checked', String(isDark()));
  }

  function setTheme(theme) {
    state.theme = theme;
    writeStore(LS.theme, theme);
    applyTheme();
    announce(
      theme === 'system'
        ? tr('Farbschema folgt dem System.', 'Colour scheme follows the system.')
        : theme === 'light'
          ? tr('Helles Farbschema aktiv.', 'Light colour scheme active.')
          : tr('Dunkles Farbschema aktiv.', 'Dark colour scheme active.')
    );
  }

  if (darkQuery.addEventListener) darkQuery.addEventListener('change', applyTheme);

  function setLang(lang) {
    if (lang === state.lang || (lang !== 'de' && lang !== 'en')) return;
    var active = doc.activeElement;
    var focusKey = active && active.getAttribute ? active.getAttribute('data-fk') : null;
    var prevScrollY = window.scrollY;
    var stageBefore = doc.getElementById('atlas-stage');
    var stageTop = stageBefore ? stageBefore.getBoundingClientRect().top : null;
    state.lang = lang;
    writeStore(LS.lang, lang);
    doc.documentElement.lang = lang;
    renderChrome();
    renderView();
    updateNav();
    setTitle();
    applyTheme();
    window.scrollTo({ top: prevScrollY, behavior: 'instant' });
    if (stageTop !== null) {
      var stageAfter = doc.getElementById('atlas-stage');
      if (stageAfter) {
        var diff = stageAfter.getBoundingClientRect().top - stageTop;
        if (Math.abs(diff) > 1) window.scrollBy({ top: diff, behavior: 'instant' });
      }
    }
    var back = focusKey ? doc.querySelector('[data-fk="' + focusKey + '"]') : null;
    if (back) {
      back.focus({ preventScroll: true });
    } else if (!doc.activeElement || doc.activeElement === doc.body) {
      /* The focused element belonged to the rebuilt view; the page title is the closest stable target. */
      var title = main.querySelector('#page-title');
      if (title) title.focus({ preventScroll: true });
    }
    announce(tr('Sprache: Deutsch.', 'Language: English.'));
  }

  /* ---------- Chrome: rail, top bar, strip, footer -------------------------------- */

  /* The four views. `sub` entries are anchors inside the view above them. */
  function navItems() {
    return [
      { id: 'overview', href: '#/', de: 'Übersicht', en: 'Overview', hintDe: 'Cockpit & Systematlas', hintEn: 'Cockpit & systems atlas', kw: 'start home cockpit' },
      { id: 'atlas', href: '#/atlas', de: 'Systematlas', en: 'Systems atlas', sub: true, kw: 'architektur architecture topology map atlas' },
      { id: 'cases', href: '#/cases', de: 'Case Studies', en: 'Case Studies', hintDe: 'Architektur & Guardrails', hintEn: 'Architecture & guardrails', kw: 'projekte projects fallstudien' },
      { id: 'record', href: '#/record', de: 'Werdegang', en: 'Track Record', hintDe: 'Stationen, Profil & CV', hintEn: 'Stations, background & CV', kw: 'lebenslauf timeline stationen resume cv karriere career about profil drk ehrenamt volunteering' },
      { id: 'contact', href: '#/contact', de: 'Kontakt', en: 'Contact', hintDe: 'Direkter Kanal', hintEn: 'Direct channel', kw: 'email mail nachricht message' }
    ];
  }

  function footItems() {
    return [
      { id: 'impressum', href: '#/legal/impressum', de: 'Impressum', en: 'Legal notice', kw: 'imprint anbieter provider' },
      { id: 'datenschutz', href: '#/legal/datenschutz', de: 'Datenschutz', en: 'Privacy', kw: 'privacy policy dsgvo gdpr' }
    ];
  }

  function navLink(item, cls) {
    return '<a class="' + cls + '" href="' + item.href + '" data-nav="' + item.id + '">' + esc(tr(item.de, item.en)) + '</a>';
  }

  function railLink(item, number) {
    return (
      '<a class="rail-link" href="' + item.href + '" data-nav="' + item.id + '"><span class="rail-idx" aria-hidden="true">' + pad2(number) +
      '</span><span class="rail-text"><span class="rail-label">' + esc(tr(item.de, item.en)) + '</span><span class="rail-hint">' +
      esc(tr(item.hintDe, item.hintEn)) + '</span></span></a>'
    );
  }

  function renderChrome() {
    var items = navItems();
    var views = items.filter(function (item) {
      return !item.sub;
    });
    var foot = footItems();
    var isMac = /Mac|iPhone|iPad/.test(navigator.platform || '');
    var keys = '<span class="keys" aria-hidden="true"><kbd class="kbd">' + (isMac ? '⌘' : 'Ctrl') + '</kbd><kbd class="kbd">K</kbd></span>';

    var railNav = '';
    var number = 0;
    items.forEach(function (item, index) {
      if (item.sub) return;
      number += 1;
      railNav += railLink(item, number);
      var subs = [];
      for (var i = index + 1; i < items.length && items[i].sub; i += 1) subs.push(navLink(items[i], 'rail-link rail-link-sub'));
      if (subs.length) railNav += '<div class="rail-sub">' + subs.join('') + '</div>';
    });

    var rail = doc.getElementById('rail');
    rail.setAttribute('aria-label', tr('Seitenleiste', 'Sidebar'));
    rail.innerHTML =
      '<a class="brand" href="#/">' + MARK + '<span class="brand-name">' + esc(D.site.name) +
      '<span class="brand-role">DevOps Engineer</span></span></a>' +
      '<nav class="rail-nav" aria-label="' + esc(tr('Hauptnavigation', 'Main navigation')) + '">' +
      '<p class="rail-cap label" aria-hidden="true">' + esc(tr('Ansichten', 'Views')) + '</p>' + railNav + '</nav>' +
      '<nav class="rail-foot" aria-label="' + esc(tr('Rechtliches', 'Legal')) + '">' +
      '<p class="rail-cap label" aria-hidden="true">' + esc(tr('Rechtliches', 'Legal')) + '</p>' +
      foot
        .map(function (item) {
          return navLink(item, '');
        })
        .join('') +
      '</nav>';

    var strip = doc.getElementById('strip');
    strip.setAttribute('aria-label', tr('Hauptnavigation', 'Main navigation'));
    strip.innerHTML =
      '<ul>' +
      views
        .map(function (item) {
          return '<li>' + navLink(item, '') + '</li>';
        })
        .join('') +
      '</ul>';

    doc.getElementById('topbar').innerHTML =
      '<a class="brand" href="#/" aria-label="' + esc(D.site.name + ', ' + tr('Übersicht', 'Overview')) + '">' + MARK +
      '<span class="brand-name">' + esc(D.site.name) + '</span></a>' +
      '<button class="console-trigger" type="button" data-act="console" data-fk="console" aria-haspopup="dialog" ' +
      'aria-keyshortcuts="Control+K Meta+K" aria-label="' + esc(tr('Befehlskonsole öffnen', 'Open command console')) + '">' +
      icon('search') +
      '<span class="trigger-text">' + esc(tr('Suchen, springen, umschalten', 'Search, jump, switch')) + '</span>' + keys +
      '</button>' +
      '<div class="bar-tools">' +
      '<div class="seg" role="group" aria-label="' + esc(tr('Sprache', 'Language')) + '">' +
      '<button type="button" data-act="lang" data-lang="de" data-fk="lang-de" lang="de" aria-label="Deutsch" aria-pressed="' +
      (state.lang === 'de') + '">DE</button>' +
      '<button type="button" data-act="lang" data-lang="en" data-fk="lang-en" lang="en" aria-label="English" aria-pressed="' +
      (state.lang === 'en') + '">EN</button>' +
      '</div>' +
      '<button class="theme-switch" type="button" role="switch" data-act="theme" data-fk="theme" aria-checked="' + isDark() +
      '" aria-label="' + esc(tr('Dunkles Farbschema', 'Dark colour scheme')) + '">' +
      '<span class="switch-track"></span><span class="switch-text">' + esc(tr('Dunkel', 'Dark')) + '</span></button>' +
      '</div>';

    doc.getElementById('footer').innerHTML =
      '<div class="wrap footer-inner">' +
      '<div class="footer-meta"><p>© ' + new Date().getFullYear() + ' ' + esc(D.site.name) + '</p>' +
      '<p class="label">' +
      esc(
        tr(
          'Designprototyp 2. Inhalte aus dem Repository von teddschreiner.de; der Prototyp überträgt keine Daten.',
          'Design prototype 2. Content from the teddschreiner.de repository; the prototype transmits no data.'
        )
      ) +
      '</p></div>' +
      '<nav class="footer-links" aria-label="' + esc(tr('Rechtliches', 'Legal')) + '">' +
      foot
        .map(function (item) {
          return navLink(item, '');
        })
        .join('') +
      '</nav>' +
      '<nav class="footer-links" aria-label="' + esc(tr('Profile', 'Profiles')) + '">' +
      D.site.social
        .map(function (profile) {
          return '<a href="' + esc(profile.href) + '" rel="noopener noreferrer">' + esc(profile.label) + '</a>';
        })
        .join('') +
      '</nav></div>';

    var skip = doc.querySelector('[data-skip]');
    if (skip) skip.textContent = tr('Zum Inhalt springen', 'Skip to content');
  }

  function updateNav() {
    var route = state.route;
    Array.prototype.forEach.call(doc.querySelectorAll('[data-nav]'), function (link) {
      var id = link.getAttribute('data-nav');
      if (id === route.nav) link.setAttribute('aria-current', 'page');
      else if (route.view === 'overview' && route.anchor === id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  /* ---------- Router -------------------------------------------------------------- */

  /* Addresses of the earlier nine-route prototype that still have a home in the four views. */
  var VIEW_ALIASES = { career: 'record', cv: 'record', about: 'record' };
  var TOPIC_ALIASES = { devops: 'cloud', platform: 'cicd', automation: 'network', general: 'exchange' };

  function parseRoute() {
    var raw = (window.location.hash || '').replace(/^#\/?/, '');
    var parts = raw
      .split('/')
      .filter(Boolean)
      .map(function (part) {
        try {
          return decodeURIComponent(part);
        } catch (error) {
          return part;
        }
      });
    var route = { view: 'overview', nav: 'overview', anchor: '' };
    var head = parts[0] || '';
    if (VIEW_ALIASES[head]) {
      head = VIEW_ALIASES[head];
      route.alias = true;
    }

    switch (head) {
      case '':
      case 'main':
        /* "#main" is the skip link's in-page target, not a route. */
        break;
      case 'atlas':
        route.anchor = 'atlas';
        if (parts[1] === 'node' && nodeById[parts[2]]) route.atlas = { type: 'node', id: parts[2] };
        else if (parts[1] === 'layer' && layerById[parts[2]]) route.atlas = { type: 'layer', id: parts[2] };
        else if (parts[1] === 'trace' && parts[2] === 'case' && caseBySlug[parts[3]]) route.trace = 'case:' + parts[3];
        else if (parts[1] === 'trace' && parts[2] === 'station' && stationByKey[parts[3]]) route.trace = 'station:' + parts[3];
        else if (parts.length > 1) route.unknown = true;
        break;
      case 'cases':
        route.view = route.nav = 'cases';
        if (parts[1] && caseBySlug[parts[1]]) route.slug = parts[1];
        else if (parts[1]) route.unknown = true;
        break;
      case 'record':
        route.view = route.nav = 'record';
        if (parts[1] && stationByKey[parts[1]]) route.station = parts[1];
        else if (parts[1]) route.unknown = true;
        break;
      case 'contact':
        route.view = route.nav = 'contact';
        if (parts[1] && TOPIC_ALIASES[parts[1]]) {
          route.topic = TOPIC_ALIASES[parts[1]];
          route.alias = true;
        } else if (parts[1] && topicById[parts[1]]) route.topic = parts[1];
        else if (parts[1]) route.unknown = true;
        break;
      case 'legal':
        if (parts[1] === 'impressum' || parts[1] === 'datenschutz') {
          route.view = 'legal';
          route.page = route.nav = parts[1];
        } else {
          route.unknown = true;
        }
        break;
      default:
        route.unknown = true;
    }
    return route;
  }

  /*
   * In-view selections (a pinned node, a station, a contact topic) update the address
   * without a hashchange, so the view is not rebuilt underneath the visitor.
   */
  function syncHash(hash, anchor) {
    try {
      window.history.replaceState(null, '', hash);
    } catch (error) {
      /* Some browsers refuse replaceState on file://. The view still works; only the address stays behind. */
    }
    if (anchor !== undefined && state.route) {
      state.route.anchor = anchor;
      updateNav();
    }
  }

  function go(hash) {
    var before = window.location.hash;
    window.location.hash = hash;
    /* Setting the same hash fires no event; re-apply so focus still moves to the target. */
    if (window.location.hash === before) applyRoute(false);
  }

  function setTitle() {
    var route = state.route;
    var name = '';
    if (route.view === 'overview') name = route.anchor === 'atlas' ? tr('Systematlas', 'Systems atlas') : '';
    else if (route.view === 'cases') name = L(caseBySlug[state.cases.slug].title);
    else if (route.view === 'record') name = tr('Werdegang', 'Track Record');
    else if (route.view === 'contact') name = tr('Kontakt', 'Contact');
    else if (route.view === 'legal') name = D.legal[route.page][state.lang].title;
    doc.title = name ? name + ' | ' + D.site.name : L(D.site.title);
    return name || tr('Übersicht', 'Overview');
  }

  var viewCleanup = [];
  var VIEWS = {};

  function renderView() {
    viewCleanup.forEach(function (fn) {
      fn();
    });
    viewCleanup = [];
    var view = VIEWS[state.route.view];
    main.innerHTML = view.render();
    if (view.mount) view.mount();
  }

  function noticeHtml() {
    return state.notice ? '<p class="notice" data-tone="signal">' + esc(state.notice) + '</p>' : '';
  }

  function focusTargetFor(route) {
    if (route.view === 'overview') return route.anchor === 'atlas' ? '#atlas-title' : '#page-title';
    if (route.view === 'cases' && route.slug) return '#case-title';
    if (route.view === 'record' && route.station) return '#station-title';
    return '#page-title';
  }

  function applyRoute(initial) {
    var prev = state.route;
    var route = parseRoute();
    state.route = route;
    state.notice = route.unknown
      ? tr(
          'Diese Adresse gibt es im Prototyp nicht. Angezeigt wird die nächstliegende Ansicht.',
          'This address does not exist in the prototype. Showing the closest view instead.'
        )
      : '';

    if (route.view === 'overview') {
      if (route.atlas) state.atlas.pinned = route.atlas;
      if (route.trace) {
        state.atlas.trace = route.trace;
        state.atlas.pinned = null;
      }
      state.atlas.focus = null;
    }
    if (route.view === 'cases' && route.slug) state.cases.slug = route.slug;
    if (route.view === 'record' && route.station) {
      state.career.station = route.station;
      if (!stationMatches(stationByKey[route.station], state.career.filter)) state.career.filter = 'all';
    }
    if (route.view === 'contact' && route.topic) state.contact.topic = route.topic;

    /* An address of the earlier prototype is rewritten to the one it now stands for. */
    if (route.alias) {
      syncHash(route.view === 'record' ? '#/record' + (route.station ? '/' + route.station : '') : '#/contact/' + route.topic);
    }

    /* Staying on the overview keeps the drawn atlas and only moves its selection. An unknown
       address on either side renders again, so its notice appears and disappears with it. */
    if (prev && prev.view === 'overview' && route.view === 'overview' && atlasRt && !route.unknown && !prev.unknown) {
      if (route.atlas) atlasRt.tab = itemKey(route.atlas);
      atlasSyncControls();
      atlasApplyState();
    } else {
      renderView();
    }
    updateNav();
    var title = setTitle();

    /* An address that names a technology, layer or source lands where the atlas answers it. */
    var spot = route.view === 'overview' && atlasRt && !route.unknown ? atlasRouteSpot(route) : null;
    var target = main.querySelector(focusTargetFor(route)) || main.querySelector('#page-title');
    if (spot) {
      window.scrollTo(0, spot.y);
      if (!initial) spot.focus.focus({ preventScroll: true });
    } else if (target) {
      if (target.id === 'page-title') {
        if (!initial) window.scrollTo(0, 0);
      } else {
        target.scrollIntoView({ block: 'start' });
      }
      if (!initial) target.focus({ preventScroll: true });
    }
    if (!initial) announce(state.notice || title);

    if (state.printAfterRender && route.view === 'record') {
      state.printAfterRender = false;
      window.setTimeout(function () {
        window.print();
      }, 80);
    }
  }

  function each(list, fn) {
    Array.prototype.forEach.call(list, fn);
  }

  function setOrRemove(el, name, value) {
    if (value) el.setAttribute(name, value);
    else el.removeAttribute(name);
  }

  function plural(count, deOne, deMany, enOne, enMany) {
    return count + ' ' + (count === 1 ? tr(deOne, enOne) : tr(deMany, enMany));
  }

  /* ---------- Overview ------------------------------------------------------------ */

  function specHtml(label, value, note) {
    return '<div><dt>' + esc(label) + '</dt><dd><strong>' + esc(value) + '</strong><span>' + esc(note) + '</span></dd></div>';
  }

  function renderOverview() {
    var h = D.home[state.lang];
    var current = D.stations[0];
    var img = D.images.hero;
    var specs =
      specHtml(h.roleLabel, L(current.role), current.company + ', ' + current.location + ' · ' + tr('seit', 'since') + ' ' + fmtMonth(current.start)) +
      h.specs
        .map(function (spec) {
          return specHtml(spec.label, spec.value, spec.note);
        })
        .join('');

    return (
      '<div class="wrap view view-overview">' +
      noticeHtml() +
      '<section class="cockpit" aria-labelledby="page-title">' +
      '<div class="cockpit-main">' +
      '<p class="kicker">' + esc(D.site.name) + '</p>' +
      '<h1 class="display" id="page-title" tabindex="-1">' +
      h.title
        .map(function (line) {
          return '<span class="line">' + esc(line) + '</span>';
        })
        .join(' ') +
      '</h1>' +
      '<p class="lede">' + esc(h.intro) + '</p>' +
      '<div class="btn-row">' +
      '<a class="btn btn-primary" href="#/atlas">' + esc(tr('Atlas erkunden', 'Explore the atlas')) + '</a>' +
      '<a class="btn" href="#/cases">' + esc(tr('Case Studies lesen', 'Read the case studies')) + '</a>' +
      '<a class="btn btn-quiet" href="#/contact">' + esc(tr('Direkt schreiben', 'Write to me')) + '</a>' +
      '</div>' +
      '</div>' +
      '<figure class="frame cockpit-photo">' +
      '<img src="' + esc(img.src) + '" alt="' + esc(h.portraitAlt) + '" width="' + img.width + '" height="' + img.height +
      '" loading="eager" fetchpriority="high" decoding="async" />' +
      '</figure>' +
      '<dl class="readout specs">' + specs + '</dl>' +
      '</section>' +
      atlasSection(h) +
      pillarsSection(h) +
      '</div>'
    );
  }

  /* Pills carry the company without its legal form. */
  function sourceShort(station) {
    return station.company.replace(/\s+(GmbH|UG \(haftungsbeschränkt\))$/, '');
  }

  function sourcePill(value, label, kind) {
    var count = value ? traceSet(value).nodes.length : D.atlas.nodes.length;
    return (
      '<label class="chip"><input type="radio" name="atlas-source" value="' + esc(value) + '"' +
      (state.atlas.trace === value ? ' checked' : '') + ' /><span>' +
      (kind ? '<span class="sr-only">' + esc(kind) + ': </span>' : '') + esc(label) +
      ' <b>' + count + '<span class="sr-only"> ' + esc(tr('Technologien im Atlas', 'technologies in the atlas')) + '</span></b></span></label>'
    );
  }

  /* The proof marker in words: which kind of source names a technology, and how often. */
  function proofText(node) {
    var stations = nodeStations(node).length;
    var cases = nodeCases(node).length;
    var named = [];
    if (stations) named.push(plural(stations, 'CV-Station', 'CV-Stationen', 'CV station', 'CV stations'));
    if (cases) named.push(plural(cases, 'Case Study', 'Case Studies', 'case study', 'case studies'));
    return named.length
      ? tr('Genannt in ', 'Named in ') + named.join(tr(' und ', ' and '))
      : tr(
          'Im Kompetenzprofil geführt; in CV-Stationen und Case Studies nicht namentlich genannt',
          'Listed in the skill profile; not named in CV stations or case studies'
        );
  }

  function nodeAria(node) {
    var links = nodeLinks[node.id];
    function names(list) {
      return list
        .map(function (link) {
          return nodeLabel(nodeById[link.id]);
        })
        .join(', ');
    }
    var text = nodeLabel(node) + ', ' + tr('Ebene', 'layer') + ' ' + L(layerById[node.layer].label) + '. ';
    if (links.up.length) text += tr('Vorgelagert: ', 'Upstream: ') + names(links.up) + '. ';
    if (links.down.length) text += tr('Nachgelagert: ', 'Downstream: ') + names(links.down) + '. ';
    if (links.peer.length) text += tr('Gleiche Ebene: ', 'Same layer: ') + names(links.peer) + '. ';
    if (!links.up.length && !links.down.length && !links.peer.length) text += tr('Keine belegte Verbindung. ', 'No evidenced connection. ');
    return text + proofText(node) + '.';
  }

  function techChip(node) {
    var count = sourceCount(node);
    return (
      '<li><button class="tech" type="button" tabindex="-1" data-node="' + node.id + '" data-evidence="' + (count > 0) +
      '" aria-pressed="false" aria-label="' + esc(nodeAria(node)) + '" title="' + esc(proofText(node)) + '">' +
      '<span class="tech-led"></span><span class="tech-name">' + esc(nodeLabel(node)) + '</span>' +
      (count ? '<span class="tech-count">' + count + '</span>' : '') +
      '<span class="tech-mark" aria-hidden="true"></span></button></li>'
    );
  }

  function atlasSection(h) {
    var filter =
      '<fieldset class="atlas-filter" id="atlas-filter">' +
      '<legend class="label">' +
      esc(tr('Quelle wählen: Der Atlas hebt ihren Technologie-Fußabdruck hervor', 'Select a source: the atlas highlights its technology footprint')) +
      '</legend>' +
      '<div class="filter-grid">' +
      '<div class="filter-all">' + sourcePill('', tr('Alle', 'All'), '') + '</div>' +
      '<span class="filter-cap label" aria-hidden="true">Case Studies</span>' +
      '<div class="filter-pills">' +
      D.cases
        .map(function (item) {
          return sourcePill('case:' + item.slug, L(item.title), 'Case Study');
        })
        .join('') +
      '</div>' +
      '<span class="filter-cap label" aria-hidden="true">' + esc(tr('Stationen', 'Stations')) + '</span>' +
      '<div class="filter-pills">' +
      D.stations
        .map(function (station) {
          return sourcePill('station:' + station.key, sourceShort(station), tr('CV-Station', 'CV station'));
        })
        .join('') +
      '</div>' +
      '</div>' +
      '</fieldset>';

    var lanes = D.atlas.layers
      .map(function (layer, index) {
        var nodes = nodesByLayer[layer.id];
        return (
          '<div class="lane" data-lane="' + layer.id + '">' +
          '<button class="lane-head" type="button" tabindex="-1" data-layer="' + layer.id + '" aria-pressed="false" aria-label="' +
          esc(
            tr('Ebene', 'Layer') + ' ' + pad2(index + 1) + ': ' + L(layer.label) + ', ' +
              plural(nodes.length, 'Technologie', 'Technologien', 'technology', 'technologies')
          ) +
          '"><span class="lane-idx">' + pad2(index + 1) + '</span><span class="lane-name">' + esc(L(layer.label)) + '</span>' +
          '<span class="lane-count">' + nodes.length + '</span></button>' +
          '<ul class="lane-chips">' + nodes.map(techChip).join('') + '</ul>' +
          '</div>'
        );
      })
      .join('');

    return (
      '<section class="section atlas" id="atlas" aria-labelledby="atlas-title">' +
      '<div class="section-head">' +
      '<h2 class="h2" id="atlas-title" tabindex="-1">' + esc(h.mapTitle) + '</h2>' +
      '<p class="copy">' + esc(h.mapText) + '</p>' +
      '</div>' +
      filter +
      '<div class="deck panel" id="atlas-deck" role="group" aria-label="' + esc(tr('Technologien nach Ebene', 'Technologies by layer')) +
      '" aria-describedby="atlas-help">' +
      lanes +
      '<div class="deck-foot">' +
      '<ul class="legend" aria-label="' + esc(tr('Legende', 'Legend')) + '">' +
      '<li class="legend-item"><span class="legend-dot"></span>' +
      esc(tr('in CV oder Case Study genannt, Zahl = Quellen', 'named in CV or case study, number = sources')) + '</li>' +
      '<li class="legend-item"><span class="legend-dot" data-kind="hollow"></span>' + esc(tr('nur im Kompetenzprofil', 'skill profile only')) + '</li>' +
      '</ul>' +
      '<p class="deck-keys label" aria-hidden="true">' +
      esc(tr('Pfeiltasten bewegen · Enter fixiert · Esc löst', 'Arrow keys move · Enter pins · Esc clears')) + '</p>' +
      '</div>' +
      '</div>' +
      '<p class="sr-only" id="atlas-help">' +
      esc(
        tr(
          'Fünf Ebenen mit ihren Technologien. Pfeiltasten bewegen den Fokus zwischen Technologien und Ebenen, Enter oder Leertaste fixiert die Auswahl, Escape löst sie. Der Fokus-Fluss darunter zeigt nur die direkten, belegten Verbindungen der Auswahl, der Inspektor Kompetenzfeld, Sprungziele und Quellen. Alle Verbindungen stehen zusätzlich in der Tabelle am Ende des Abschnitts.',
          'Five layers with their technologies. Arrow keys move focus between technologies and layers, Enter or Space pins the selection, Escape clears it. The focus flow below shows only the direct, evidenced connections of the selection; the inspector shows the skill area, jump targets and sources. All connections are also listed in the table at the end of the section.'
        )
      ) +
      '</p>' +
      '<div class="atlas-work" id="atlas-work">' +
      '<div class="flow-stage panel" id="atlas-stage" role="group" aria-labelledby="atlas-stage-title">' +
      '<div class="flow-head"><div class="flow-heading"><p class="label" id="atlas-stage-kicker"></p>' +
      '<h3 class="flow-title" id="atlas-stage-title" tabindex="-1"></h3></div>' +
      '<ul class="legend" id="atlas-stage-legend" aria-label="' + esc(tr('Linien', 'Lines')) + '"></ul></div>' +
      '<div class="flow-canvas"><div class="flow-fit" id="atlas-canvas"><svg class="flow" id="atlas-flow" role="group"></svg></div></div>' +
      '<div class="flow-foot" id="atlas-stage-foot"></div>' +
      '</div>' +
      '<aside class="inspector panel" id="atlas-inspector" aria-label="' + esc(tr('Inspektor', 'Inspector')) + '"></aside>' +
      '</div>' +
      evidenceTable() +
      '<p class="notice mt-4">' +
      esc(
        tr(
          'Der Atlas zeigt Arbeitsfelder und Technologien aus Kompetenzprofil, CV und Case Studies. Eine Verbindung erscheint nur, wenn eine CV-Station oder Case Study beide Felder gemeinsam nennt. Er bildet keine reale Produktionsarchitektur ab.',
          'The atlas shows work areas and technologies from the skill profile, CV and case studies. A connection only appears when a CV station or case study mentions both together. It does not depict a real production architecture.'
        )
      ) +
      '</p>' +
      '</section>'
    );
  }

  function evidenceHtml(ev) {
    var text;
    var source;
    var href;
    if (ev.kind === 'station') {
      var station = stationByKey[ev.id];
      text = quote(station.highlights[state.lang][ev.highlight]);
      source = tr('CV-Station', 'CV station') + ': ' + station.company;
      href = '#/record/' + station.key;
    } else {
      var item = caseBySlug[ev.id];
      text =
        ev.field === 'solution'
          ? quote(L(item.solution))
          : tr('Technologien: ', 'Technologies: ') + item.technologies[state.lang].join(', ');
      source = 'Case Study: ' + L(item.title);
      href = '#/cases/' + item.slug;
    }
    return '<p class="quote">' + esc(text) + '<cite class="label"><a class="link" href="' + href + '">' + esc(source) + '</a></cite></p>';
  }

  function evidenceTable() {
    var rows = D.atlas.edges
      .map(function (edge, index) {
        return (
          '<tr data-edge="' + index + '" tabindex="-1"><td>' + esc(nodeLabel(nodeById[edge.from])) + '</td><td>' + esc(nodeLabel(nodeById[edge.to])) +
          (edge.peer ? ' <span class="label">(' + esc(tr('gleiche Ebene', 'same layer')) + ')</span>' : '') +
          '</td><td>' + edge.evidence.map(evidenceHtml).join('') + '</td></tr>'
        );
      })
      .join('');
    return (
      '<details class="evidence"><summary>' +
      esc(
        tr(
          'Alle ' + D.atlas.edges.length + ' belegten Verbindungen als Tabelle',
          'All ' + D.atlas.edges.length + ' evidenced connections as a table'
        )
      ) +
      '</summary><div class="table-wrap"><table class="table"><thead><tr>' +
      '<th scope="col">' + esc(tr('Von', 'From')) + '</th><th scope="col">' + esc(tr('Nach', 'To')) + '</th><th scope="col">' +
      esc(tr('Beleg', 'Evidence')) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></details>'
    );
  }

  /* Stations and case studies that name at least one technology of an atlas layer. */
  function layerEvidence(layerId) {
    var keys = [];
    nodesByLayer[layerId].forEach(function (node) {
      keys = keys.concat(nodeKeys(node));
    });
    function count(list) {
      return list.filter(function (item) {
        return intersects(techKeys(item), keys);
      }).length;
    }
    var parts = [];
    var stations = count(D.stations);
    var cases = count(D.cases);
    if (stations) parts.push(plural(stations, 'Station', 'Stationen', 'station', 'stations'));
    if (cases) parts.push(plural(cases, 'Case Study', 'Case Studies', 'case study', 'case studies'));
    return parts.join(' · ');
  }

  function pillarsSection(h) {
    var cards = D.pillars
      .map(function (pillar, index) {
        var layer = layerById[pillar.layer];
        var title = L(pillar.title);
        return (
          '<article class="panel pillar">' +
          '<p class="label">' + pad2(index + 1) + ' · ' + esc(tr('Ebene', 'Layer') + ' ' + pad2(layerIndex(layer.id) + 1)) + '</p>' +
          '<h3 class="pillar-title">' + esc(title) + '</h3>' +
          '<p class="copy">' + esc(L(pillar.text)) + '</p>' +
          tagList(pillar.tags) +
          '<div class="pillar-foot"><span class="label">' + esc(layerEvidence(layer.id)) + '</span>' +
          '<button class="btn btn-small" type="button" data-act="pin" data-type="layer" data-id="' + layer.id + '" aria-label="' +
          esc(tr('Im Atlas zeigen', 'Show in the atlas') + ': ' + title) + '">' + esc(tr('Im Atlas zeigen', 'Show in the atlas')) + '</button></div>' +
          '</article>'
        );
      })
      .join('');
    return (
      '<section class="section" aria-labelledby="pillars-title">' +
      '<div class="section-head"><h2 class="h2" id="pillars-title">' + esc(h.pillarsTitle) + '</h2>' +
      '<p class="copy">' + esc(h.pillarsText) + '</p></div>' +
      '<div class="pillars">' + cards + '</div>' +
      '</section>'
    );
  }

  /* ---------- Atlas: model -------------------------------------------------------- */

  var atlasRt = null;
  var atlasDrawQueued = false;

  function sameItem(a, b) {
    return !!a && !!b && a.type === b.type && a.id === b.id;
  }

  function itemKey(item) {
    return item ? item.type + ':' + item.id : '';
  }

  /* A keyboard preview wins over the pin; without either, the stage shows the source or the overview. */
  function atlasCurrent() {
    return state.atlas.focus || state.atlas.pinned;
  }

  function itemName(item) {
    return item.type === 'node' ? nodeLabel(nodeById[item.id]) : L(layerById[item.id].label);
  }

  function sourceCount(node) {
    return nodeStations(node).length + nodeCases(node).length;
  }

  function nodeOrder(a, b) {
    return D.atlas.nodes.indexOf(nodeById[a.id]) - D.atlas.nodes.indexOf(nodeById[b.id]);
  }

  /*
   * Footprint of one source. A technology belongs to it when the source lists it or when
   * one of its statements evidences a connection that ends there.
   */
  function traceSet(value) {
    var parts = (value === undefined ? state.atlas.trace : value).split(':');
    var kind = parts[0];
    var id = parts[1];
    var source = kind === 'case' ? caseBySlug[id] : stationByKey[id];
    var keys = source ? techKeys(source) : [];
    var edges = [];
    var ends = {};
    D.atlas.edges.forEach(function (edge, index) {
      var named = edge.evidence.some(function (ev) {
        return ev.kind === kind && ev.id === id;
      });
      if (!named) return;
      edges.push(index);
      ends[edge.from] = true;
      ends[edge.to] = true;
    });
    var nodes = [];
    D.atlas.nodes.forEach(function (node) {
      if (ends[node.id] || intersects(nodeKeys(node), keys)) nodes.push(node.id);
    });
    return { kind: kind, id: id, source: source, nodes: nodes, edges: edges };
  }

  function atlasHash() {
    var pinned = state.atlas.pinned;
    if (pinned) return '#/atlas/' + pinned.type + '/' + pinned.id;
    return state.atlas.trace ? '#/atlas/trace/' + state.atlas.trace.replace(':', '/') : '#/atlas';
  }

  /* Evidenced connections grouped by the pair of layers they join, in flow direction. */
  function layerFlows() {
    var flows = [];
    var byKey = {};
    D.atlas.edges.forEach(function (edge, index) {
      var from = nodeById[edge.from].layer;
      var to = nodeById[edge.to].layer;
      var key = from + '>' + to;
      if (!byKey[key]) {
        byKey[key] = { from: from, to: to, edges: [] };
        flows.push(byKey[key]);
      }
      byKey[key].edges.push(index);
    });
    return flows;
  }

  /* ---------- Atlas: scenes ------------------------------------------------------- */

  /*
   * A scene is what the focus flow draws for the current selection: cards in ranks (the
   * flow direction) and slots (the position across it), plus the evidenced links between
   * them. Every scene is a star or a small forest, so its links cannot cross.
   */

  /* A same-layer partner sits a little further away, so the dashed line between the two stays readable. */
  var PEER_GAP = 1.4;

  function flowCard(key, rank, slot, tone, full) {
    return { key: key, rank: rank, slot: slot, tone: tone, full: full, lines: null, meta: [], metaV: null, act: null, aria: '' };
  }

  function nodeFlowCard(node, rank, slot, tone, role) {
    var card = flowCard('node:' + node.id, rank, slot, tone, nodeLabel(node));
    if (node.label2) card.lines = [node.label, node.label2];
    if (tone !== 'active') {
      card.act = { type: 'node', id: node.id };
      card.aria = nodeLabel(node) + (role ? ', ' + role : '') + '. ' + tr('Im Fokus-Fluss zeigen', 'Show in the focus flow');
    }
    return card;
  }

  function jumpChip(type, id, label, dir, count, countLabel) {
    return (
      '<button class="jump" type="button" data-act="pin" data-type="' + type + '" data-id="' + id + '"' + (dir ? ' data-dir="' + dir + '"' : '') + '>' +
      esc(label) + (count ? ' <b>' + count + '<span class="sr-only"> ' + esc(countLabel) + '</span></b>' : '') + '</button>'
    );
  }

  function nodeJumps(ids, dir) {
    return ids
      .map(function (id) {
        return jumpChip('node', id, nodeLabel(nodeById[id]), dir);
      })
      .join('');
  }

  function evidenceButton(count) {
    if (!count) return '';
    return (
      '<div class="btn-row"><button class="btn btn-small" type="button" data-act="evidence">' +
      esc(tr('Belege in der Tabelle zeigen', 'Show evidence in the table') + ' (' + count + ')') + '</button></div>'
    );
  }

  function flowNote(text) {
    return '<p class="flow-note">' + esc(text) + '</p>';
  }

  function flowAlso(label, chips) {
    return chips ? '<div class="flow-also"><span class="label">' + esc(label) + '</span><div class="jumps">' + chips + '</div></div>' : '';
  }

  function headsFor(middle) {
    return [tr('Vorgelagert · Input', 'Upstream · Input'), middle, tr('Nachgelagert · Wirkung', 'Downstream · Effect')];
  }

  function sceneNode(node) {
    var links = nodeLinks[node.id];
    var layer = layerById[node.layer];
    var layerNo = tr('Ebene', 'Layer') + ' ' + pad2(layerIndex(layer.id) + 1);
    var self = 'node:' + node.id;
    var cards = [];
    var flows = [];
    var hits = [];
    var total = links.up.length + links.down.length + links.peer.length;

    var active = nodeFlowCard(node, 1, 0, 'active');
    active.meta = [layerNo + ' · ' + L(layer.label), L(layer.label), layerNo];
    cards.push(active);

    function side(list, tone, rank, role, short, ghost) {
      var sorted = list.slice().sort(nodeOrder);
      if (!sorted.length) {
        cards.push(flowCard(tone + ':none', rank, 0, 'ghost', ghost));
        return;
      }
      sorted.forEach(function (link, index) {
        var other = nodeById[link.id];
        var card = nodeFlowCard(other, rank, index - (sorted.length - 1) / 2, tone, role);
        card.meta = [L(layerById[other.layer].label)];
        card.metaV = [role, short];
        cards.push(card);
        flows.push(tone === 'up' ? { from: card.key, to: self, tone: 'up' } : { from: self, to: card.key, tone: 'down' });
        hits.push(link.edge);
      });
    }

    side(links.up, 'up', 0, tr('Vorgelagert', 'Upstream'), 'Input', tr('Kein belegter Input', 'No evidenced input'));
    side(links.down, 'down', 2, tr('Nachgelagert', 'Downstream'), tr('Wirkung', 'Effect'), tr('Keine belegte Wirkung', 'No evidenced effect'));

    links.peer
      .slice()
      .sort(nodeOrder)
      .forEach(function (link, index) {
        var card = nodeFlowCard(nodeById[link.id], 1, PEER_GAP + index, 'peer', tr('gleiche Ebene', 'same layer'));
        card.meta = [tr('Gleiche Ebene', 'Same layer')];
        cards.push(card);
        flows.push({ from: self, to: card.key, tone: 'peer' });
        hits.push(link.edge);
      });

    var legend = [];
    if (links.up.length) legend.push(['up', tr('vorgelagert', 'upstream')]);
    if (links.down.length) legend.push(['down', tr('nachgelagert', 'downstream')]);
    if (links.peer.length) legend.push(['peer', tr('gleiche Ebene', 'same layer')]);

    var foot;
    if (total) {
      var parts = [];
      if (links.up.length) parts.push(links.up.length + ' ' + tr('vorgelagert', 'upstream'));
      if (links.down.length) parts.push(links.down.length + ' ' + tr('nachgelagert', 'downstream'));
      if (links.peer.length) parts.push(links.peer.length + ' ' + tr('auf gleicher Ebene', 'in the same layer'));
      foot =
        flowNote(
          tr(
            'Gezeigt sind nur die direkten Verbindungen, die eine CV-Station oder Case Study belegt: ',
            'Shown are only the direct connections that a CV station or case study evidences: '
          ) + parts.join(', ') + '.'
        ) + evidenceButton(hits.length);
    } else {
      var fields = node.clusters
        .map(function (id) {
          return quote(clusterById[id].title);
        })
        .join(tr(' und ', ' and '));
      var siblings = nodesByLayer[layer.id]
        .filter(function (other) {
          return other.id !== node.id;
        })
        .map(function (other) {
          return other.id;
        });
      foot =
        flowNote(
          tr(
            'Keine belegte Verbindung: Keine CV-Station oder Case Study nennt diese Technologie zusammen mit einer anderen aus dem Atlas. Deshalb zeichne ich hier keine Linie. Im Kompetenzprofil steht sie unter ',
            'No evidenced connection: no CV station or case study names this technology together with another one from the atlas. That is why I draw no line here. In the skill profile it is listed under '
          ) + fields + '.'
        ) + flowAlso(tr('In derselben Ebene', 'In the same layer'), nodeJumps(siblings, ''));
    }

    return {
      kicker: tr('Fokus-Fluss', 'Focus flow') + ' · ' + layerNo + ' · ' + L(layer.label),
      title: nodeLabel(node),
      heads: headsFor(tr('Aktiver Knoten', 'Active node')),
      legend: legend,
      cards: cards,
      flows: flows,
      foot: foot,
      hits: hits,
      aria: tr('Fokus-Fluss: ', 'Focus flow: ') + nodeAria(node)
    };
  }

  function sceneLayer(layer) {
    var layerNo = tr('Ebene', 'Layer') + ' ' + pad2(layerIndex(layer.id) + 1);
    var self = 'layer:' + layer.id;
    var cards = [];
    var flows = [];
    var hits = [];
    var ups = [];
    var downs = [];
    var counts = { up: 0, down: 0, inner: 0 };

    layerFlows().forEach(function (flow) {
      if (flow.from !== layer.id && flow.to !== layer.id) return;
      hits = hits.concat(flow.edges);
      if (flow.from === flow.to) counts.inner += flow.edges.length;
      else if (flow.to === layer.id) {
        ups.push(flow);
        counts.up += flow.edges.length;
      } else {
        downs.push(flow);
        counts.down += flow.edges.length;
      }
    });

    var active = flowCard(self, 1, 0, 'active', L(layer.label));
    active.meta = [plural(nodesByLayer[layer.id].length, 'Technologie', 'Technologien', 'technology', 'technologies')];
    cards.push(active);

    function side(list, tone, rank, prop, role, short, ghost) {
      list.sort(function (a, b) {
        return layerIndex(a[prop]) - layerIndex(b[prop]);
      });
      if (!list.length) {
        cards.push(flowCard(tone + ':none', rank, 0, 'ghost', ghost));
        return;
      }
      list.forEach(function (flow, index) {
        var other = layerById[flow[prop]];
        var card = flowCard('layer:' + other.id, rank, index - (list.length - 1) / 2, tone, L(other.label));
        card.meta = [tr('Ebene', 'Layer') + ' ' + pad2(layerIndex(other.id) + 1)];
        card.metaV = [role, short];
        card.act = { type: 'layer', id: other.id };
        card.aria =
          L(other.label) + ', ' + role + ', ' + plural(flow.edges.length, 'belegte Verbindung', 'belegte Verbindungen', 'evidenced connection', 'evidenced connections') +
          '. ' + tr('Im Fokus-Fluss zeigen', 'Show in the focus flow');
        cards.push(card);
        flows.push(
          tone === 'up'
            ? { from: card.key, to: self, tone: 'up', count: flow.edges.length }
            : { from: self, to: card.key, tone: 'down', count: flow.edges.length }
        );
      });
    }

    side(ups, 'up', 0, 'from', tr('Vorgelagert', 'Upstream'), 'Input', tr('Kein belegter Input', 'No evidenced input'));
    side(downs, 'down', 2, 'to', tr('Nachgelagert', 'Downstream'), tr('Wirkung', 'Effect'), tr('Keine belegte Wirkung', 'No evidenced effect'));

    var legend = [];
    if (ups.length) legend.push(['up', tr('vorgelagert', 'upstream')]);
    if (downs.length) legend.push(['down', tr('nachgelagert', 'downstream')]);

    var foot;
    if (hits.length) {
      var parts = [];
      if (counts.up) parts.push(counts.up + ' ' + tr('eingehend', 'incoming'));
      if (counts.down) parts.push(counts.down + ' ' + tr('ausgehend', 'outgoing'));
      if (counts.inner) parts.push(counts.inner + ' ' + tr('innerhalb der Ebene', 'within the layer'));
      foot =
        flowNote(
          tr(
            'Die Zahl an einer Linie nennt die belegten Verbindungen zwischen den Technologien zweier Ebenen. Diese Ebene: ',
            'The number on a line counts the evidenced connections between the technologies of two layers. This layer: '
          ) + parts.join(', ') + '.'
        ) + evidenceButton(hits.length);
    } else {
      foot = flowNote(
        tr(
          'Keine belegte Verbindung: Keine CV-Station oder Case Study nennt eine Technologie dieser Ebene zusammen mit einer anderen aus dem Atlas. Deshalb zeichne ich hier keine Linie.',
          'No evidenced connection: no CV station or case study names a technology of this layer together with another one from the atlas. That is why I draw no line here.'
        )
      );
    }

    var names = function (list, prop) {
      return list
        .map(function (flow) {
          return L(layerById[flow[prop]].label);
        })
        .join(', ');
    };

    return {
      kicker: tr('Fokus-Fluss', 'Focus flow') + ' · ' + layerNo,
      title: L(layer.label),
      heads: headsFor(tr('Aktive Ebene', 'Active layer')),
      legend: legend,
      cards: cards,
      flows: flows,
      foot: foot,
      hits: hits,
      aria:
        tr('Fokus-Fluss: Ebene ', 'Focus flow: layer ') + L(layer.label) + '. ' +
        (ups.length ? tr('Vorgelagert: ', 'Upstream: ') + names(ups, 'from') + '. ' : '') +
        (downs.length ? tr('Nachgelagert: ', 'Downstream: ') + names(downs, 'to') + '. ' : '') +
        (hits.length ? '' : tr('Keine belegte Verbindung.', 'No evidenced connection.'))
    };
  }

  function sceneTrace(traced) {
    var isCase = traced.kind === 'case';
    var source = traced.source;
    var edges = traced.edges.map(function (index) {
      return D.atlas.edges[index];
    });
    var linked = {};
    var children = {};
    var hasParent = {};
    var peers = {};
    var hasPeer = false;

    function push(map, key, value) {
      (map[key] = map[key] || []).push(value);
    }

    edges.forEach(function (edge) {
      linked[edge.from] = true;
      linked[edge.to] = true;
      if (edge.peer) {
        hasPeer = true;
        push(peers, edge.from, edge.to);
        push(peers, edge.to, edge.from);
      } else {
        push(children, edge.from, edge.to);
        hasParent[edge.to] = true;
      }
    });

    var ids = traced.nodes.filter(function (id) {
      return linked[id];
    });
    var loose = traced.nodes.filter(function (id) {
      return !linked[id];
    });

    /* Rank: the longest evidenced path that leads to a technology; partners of one layer share theirs. */
    var depth = {};
    function setDepth(id, value) {
      if (depth[id] !== undefined && depth[id] >= value) return;
      depth[id] = value;
      (children[id] || []).forEach(function (child) {
        setDepth(child, value + 1);
      });
    }
    ids.forEach(function (id) {
      if (!hasParent[id]) setDepth(id, 0);
    });
    ids.forEach(function (id) {
      (peers[id] || []).forEach(function (peer) {
        var level = Math.max(depth[id] || 0, depth[peer] || 0);
        depth[id] = level;
        depth[peer] = level;
      });
    });

    /* Slot: leaves take the next free position, a parent sits at the centre of its children. */
    var slot = {};
    var next = 0;
    function place(id) {
      if (slot[id] !== undefined) return slot[id];
      slot[id] = next;
      var kids = (children[id] || []).filter(function (child) {
        return slot[child] === undefined;
      });
      kids.sort(function (a, b) {
        return depth[b] - depth[a];
      });
      if (kids.length) {
        var sum = 0;
        var lane;
        kids.forEach(function (child) {
          var at = place(child);
          sum += at;
          if (lane === undefined && depth[child] > depth[id] + 1) lane = at;
        });
        slot[id] = lane === undefined ? sum / kids.length : lane;
      } else {
        next += 1;
      }
      (peers[id] || []).forEach(function (peer) {
        if (slot[peer] !== undefined) return;
        slot[peer] = next - 1 + PEER_GAP;
        next = slot[peer] + 1;
      });
      return slot[id];
    }
    ids.forEach(function (id) {
      if (!hasParent[id]) place(id);
    });

    var cards = [];
    var flows = [];
    function addCard(id, rank, position) {
      var node = nodeById[id];
      var card = nodeFlowCard(node, rank, position, 'flow', '');
      card.meta = [L(layerById[node.layer].label)];
      card.metaV = [L(layerById[node.layer].label), tr('Ebene', 'Layer') + ' ' + pad2(layerIndex(node.layer) + 1)];
      cards.push(card);
    }

    if (ids.length) {
      ids.forEach(function (id) {
        addCard(id, depth[id] || 0, slot[id] || 0);
      });
      edges.forEach(function (edge) {
        flows.push({ from: 'node:' + edge.from, to: 'node:' + edge.to, tone: edge.peer ? 'peer' : 'flow' });
      });
    } else if (loose.length) {
      loose.forEach(function (id, index) {
        addCard(id, 0, index);
      });
    } else {
      cards.push(flowCard('none', 0, 0, 'ghost', tr('Keine Atlas-Technologie genannt', 'No atlas technology named')));
    }

    var foot;
    if (edges.length) {
      foot =
        flowNote(
          tr('Diese Quelle belegt ', 'This source evidences ') +
            plural(edges.length, 'Verbindung', 'Verbindungen', 'connection', 'connections') + tr(' zwischen ', ' between ') +
            plural(ids.length, 'Technologie', 'Technologien', 'technology', 'technologies') + '.'
        ) +
        flowAlso(tr('Ebenfalls genannt', 'Also named'), nodeJumps(loose, '')) +
        evidenceButton(edges.length);
    } else if (loose.length > 1) {
      foot = flowNote(
        tr('Diese Quelle nennt ', 'This source names ') + loose.length +
          tr(
            ' Technologien aus dem Atlas, belegt aber keine Verbindung zwischen ihnen. Deshalb zeichne ich hier keine Linie.',
            ' technologies from the atlas but evidences no connection between them. That is why I draw no line here.'
          )
      );
    } else if (loose.length === 1) {
      foot = flowNote(
        tr(
          'Diese Quelle nennt eine Technologie aus dem Atlas. Eine Verbindung belegt sie damit nicht, deshalb zeichne ich hier keine Linie.',
          'This source names one technology from the atlas. That evidences no connection, which is why I draw no line here.'
        )
      );
    } else {
      foot = flowNote(tr('Diese Quelle nennt keine Technologie aus dem Atlas.', 'This source names no technology from the atlas.'));
    }

    var legend = [];
    if (edges.length > (hasPeer ? 1 : 0)) legend.push(['flow', tr('durch diese Quelle belegt', 'evidenced by this source')]);
    if (hasPeer) legend.push(['peer', tr('gleiche Ebene', 'same layer')]);

    var name = isCase ? L(source.title) : source.company;
    return {
      kicker: tr('Fokus-Fluss', 'Focus flow') + ' · ' + tr('Quelle', 'Source') + ' · ' + (isCase ? 'Case Study' : tr('CV-Station', 'CV station')),
      title: name,
      heads: null,
      legend: legend,
      cards: cards,
      flows: flows,
      foot: foot,
      hits: traced.edges.slice(),
      aria:
        tr('Fokus-Fluss der Quelle ', 'Focus flow of the source ') + name + ': ' +
        (edges.length
          ? edges
              .map(function (edge) {
                return nodeLabel(nodeById[edge.from]) + (edge.peer ? ' ↔ ' : ' → ') + nodeLabel(nodeById[edge.to]);
              })
              .join(', ')
          : tr('keine belegte Verbindung', 'no evidenced connection')) + '.'
    };
  }

  /*
   * Rest state: the layers and how many evidenced connections join them. The first rank is
   * centred and the later ones start at the top, which lets the one link that skips a rank
   * (Source of Truth to ITSM) pass below the rank in between instead of through it.
   */
  function sceneOverview() {
    var layers = D.atlas.layers;
    var all = layerFlows();
    var cross = all.filter(function (flow) {
      return flow.from !== flow.to;
    });
    var touched = {};
    all.forEach(function (flow) {
      touched[flow.from] = true;
      touched[flow.to] = true;
    });

    var depth = {};
    layers.forEach(function (layer) {
      depth[layer.id] = 0;
    });
    for (var pass = 0; pass < layers.length; pass += 1) {
      cross.forEach(function (flow) {
        if (depth[flow.to] < depth[flow.from] + 1) depth[flow.to] = depth[flow.from] + 1;
      });
    }

    var ranks = [];
    layers.forEach(function (layer) {
      if (!touched[layer.id]) return;
      (ranks[depth[layer.id]] = ranks[depth[layer.id]] || []).push(layer);
    });
    var tallest = 1;
    ranks.forEach(function (list) {
      tallest = Math.max(tallest, list.length);
    });

    var cards = [];
    function layerCard(layer, rank, position, tone) {
      var count = nodesByLayer[layer.id].length;
      var card = flowCard('layer:' + layer.id, rank, position, tone, L(layer.label));
      card.meta = [plural(count, 'Technologie', 'Technologien', 'technology', 'technologies'), String(count)];
      card.act = { type: 'layer', id: layer.id };
      card.aria = L(layer.label) + ', ' + card.meta[0] + '. ' + tr('Im Fokus-Fluss zeigen', 'Show in the focus flow');
      return card;
    }
    ranks.forEach(function (list, rank) {
      list.forEach(function (layer, index) {
        cards.push(layerCard(layer, rank, rank === 0 ? index + (tallest - list.length) / 2 : index, 'flow'));
      });
    });

    var bands = layers
      .filter(function (layer) {
        return !touched[layer.id];
      })
      .map(function (layer) {
        var card = layerCard(layer, 0, 0, 'band');
        card.meta = [tr('im Kompetenzprofil, ohne belegte Verbindung', 'in the skill profile, no evidenced connection'), tr('ohne belegte Verbindung', 'no evidenced connection')];
        card.aria = L(layer.label) + ', ' + card.meta[0] + '. ' + tr('Im Fokus-Fluss zeigen', 'Show in the focus flow');
        return card;
      });

    return {
      kicker: tr('Fokus-Fluss', 'Focus flow') + ' · ' + tr('Überblick', 'Overview'),
      title: tr('Wie die Ebenen zusammenspielen', 'How the layers work together'),
      heads: null,
      legend: [['flow', tr('belegte Verbindungen zwischen zwei Ebenen', 'evidenced connections between two layers')]],
      cards: cards,
      bands: bands,
      gapC: 34,
      flows: cross.map(function (flow) {
        return { from: 'layer:' + flow.from, to: 'layer:' + flow.to, tone: 'flow', count: flow.edges.length };
      }),
      foot: flowNote(
        tr(
          'Die Zahl an einer Linie nennt die belegten Verbindungen zwischen den Technologien zweier Ebenen. Wählen Sie oben eine Technologie oder Ebene: Der Fokus-Fluss zeigt dann nur deren direkte Verbindungen.',
          'The number on a line counts the evidenced connections between the technologies of two layers. Select a technology or layer above: the focus flow then shows only its direct connections.'
        )
      ),
      hits: [],
      aria:
        tr('Überblick über die Ebenen. Belegte Verbindungen: ', 'Overview of the layers. Evidenced connections: ') +
        cross
          .map(function (flow) {
            return L(layerById[flow.from].label) + ' → ' + L(layerById[flow.to].label) + ' (' + flow.edges.length + ')';
          })
          .join(', ') + '.'
    };
  }

  function buildScene(cur) {
    if (cur) return cur.type === 'node' ? sceneNode(nodeById[cur.id]) : sceneLayer(layerById[cur.id]);
    return state.atlas.trace ? sceneTrace(traceSet()) : sceneOverview();
  }

  /* ---------- Atlas: focus flow --------------------------------------------------- */

  function r1(value) {
    return Math.round(value * 10) / 10;
  }

  /* One line when it fits, otherwise the two lines the data names or a split at the space nearest the middle. */
  function wrapLines(card, maxChars) {
    var full = card.full;
    if (full.length <= maxChars) return [full];
    if (card.lines) return card.lines;
    var best = -1;
    for (var i = 0; i < full.length; i += 1) {
      if (full.charAt(i) === ' ' && (best === -1 || Math.abs(i - full.length / 2) < Math.abs(best - full.length / 2))) best = i;
    }
    return best === -1 ? [full] : [full.slice(0, best), full.slice(best + 1)];
  }

  /*
   * Geometry for a given pixel width. Wide canvases run the flow from left to right with
   * ranks as columns; narrow ones run it from top to bottom with ranks as rows. Links are
   * cubic curves that leave and enter a card at right angles, with the ports of a card
   * ordered like the cards they lead to.
   */
  function flowLayout(scene, W) {
    var cards = scene.cards;
    var horizontal = W >= 540;
    var rankCount = 1;
    var minSlot = Infinity;
    var maxSlot = -Infinity;
    var perRank = {};
    var rankOf = {};
    cards.forEach(function (card) {
      rankCount = Math.max(rankCount, card.rank + 1);
      minSlot = Math.min(minSlot, card.slot);
      maxSlot = Math.max(maxSlot, card.slot);
      perRank[card.rank] = (perRank[card.rank] || 0) + 1;
      rankOf[card.key] = card.rank;
    });
    /* Ranks that a link passes without stopping. Their cards keep the column width, so a lane beside them stays free. */
    var passed = {};
    scene.flows.forEach(function (flow) {
      var low = Math.min(rankOf[flow.from], rankOf[flow.to]);
      var high = Math.max(rankOf[flow.from], rankOf[flow.to]);
      for (var rank = low + 1; rank < high; rank += 1) passed[rank] = true;
    });
    var ext = maxSlot - minSlot;
    var cols = Math.max(3, rankCount);
    var gapX = !horizontal && W < 340 ? 6 : 8;
    var gapR = horizontal ? Math.max(44, Math.min(84, Math.round(W * 0.1))) : 40;
    var cw = horizontal
      ? Math.min(212, Math.floor((W - (cols - 1) * gapR - 2) / cols))
      : Math.min(204, Math.floor((W - 2 - ext * gapX) / (ext + 1)));
    var wide = Math.min(204, W - 2);
    var compact = cw < 124;
    /* Narrow multi-card rows on 320px screens tighten padding and let fitFlowText step down font-size first. */
    var tight = cw < 84;
    var pad = tight ? 5 : compact ? 8 : 14;
    var titleSize = tight ? 11 : compact ? 12.5 : 13.5;

    function textFor(card, w) {
      var ghost = card.tone === 'ghost';
      var inner = w - pad * 2 - (ghost ? 0 : 4);
      var lines = wrapLines(card, Math.floor(inner / (ghost ? 6.3 : titleSize * 0.56)));
      var options = (!horizontal && card.metaV) || card.meta;
      var meta = '';
      for (var i = 0; i < options.length && !meta; i += 1) {
        if (options[i] && options[i].length * 6.7 <= inner) meta = options[i];
      }
      return { lines: lines, meta: meta, inner: inner };
    }

    var twoLines = false;
    var anyMeta = false;
    var boxes = cards.map(function (card) {
      /* A card that has its row to itself may use the room, so its name stays on one line. */
      var w = !horizontal && perRank[card.rank] === 1 && !passed[card.rank] ? Math.max(cw, wide) : cw;
      var text = textFor(card, w);
      if (text.lines.length > 1) twoLines = true;
      if (text.meta) anyMeta = true;
      return { card: card, w: w, lines: text.lines, meta: text.meta, inner: text.inner };
    });

    var ch = Math.max(42, 22 + (twoLines ? 34 : 17) + (anyMeta ? 17 : 0));
    var headH = horizontal && scene.heads ? 30 : 0;
    var byKey = {};
    var pitch;
    var total;
    var x0;
    var H;

    if (horizontal) {
      pitch = ch + (scene.gapC || 16);
      total = rankCount * cw + (rankCount - 1) * gapR;
      x0 = Math.round((W - total) / 2);
      boxes.forEach(function (box) {
        box.x = x0 + box.card.rank * (cw + gapR);
        box.y = headH + 1 + Math.round((box.card.slot - minSlot) * pitch);
      });
      H = headH + 1 + Math.round(ext * pitch) + ch + 1;
    } else {
      pitch = cw + gapX;
      total = Math.round(ext * pitch) + cw;
      x0 = Math.round((W - total) / 2);
      boxes.forEach(function (box) {
        var centre = x0 + (box.card.slot - minSlot) * pitch + cw / 2;
        box.x = Math.round(Math.max(1, Math.min(W - 1 - box.w, centre - box.w / 2)));
        box.y = 1 + box.card.rank * (ch + gapR);
      });
      H = 1 + rankCount * ch + (rankCount - 1) * gapR + 1;
    }

    boxes.forEach(function (box) {
      box.h = ch;
      box.cx = box.x + box.w / 2;
      box.cy = box.y + ch / 2;
      byKey[box.card.key] = box;
    });

    var lay = { W: W, compact: compact, tight: tight, pad: pad, heads: [], links: [], boxes: boxes };

    if (headH) {
      scene.heads.forEach(function (text, rank) {
        lay.heads.push({ x: x0 + rank * (cw + gapR) + cw / 2, y: 12, text: text });
      });
    }

    /* Links */
    var outs = {};
    var ins = {};
    var recs = [];
    scene.flows.forEach(function (flow) {
      var a = byKey[flow.from];
      var b = byKey[flow.to];
      if (!a || !b) return;
      var rec = { flow: flow, a: a, b: b, same: a.card.rank === b.card.rank, o1: 0, o2: 0 };
      recs.push(rec);
      if (rec.same) return;
      (outs[flow.from] = outs[flow.from] || []).push(rec);
      (ins[flow.to] = ins[flow.to] || []).push(rec);
    });

    function spread(list, box, far, prop) {
      var along = horizontal ? 'cy' : 'cx';
      list.sort(function (p, q) {
        return p[far][along] - q[far][along];
      });
      var edge = horizontal ? box.h : box.w;
      var step = list.length > 1 ? Math.min(14, (edge - 24) / (list.length - 1)) : 0;
      list.forEach(function (rec, index) {
        rec[prop] = (index - (list.length - 1) / 2) * step;
      });
    }
    Object.keys(outs).forEach(function (key) {
      spread(outs[key], byKey[key], 'b', 'o1');
    });
    Object.keys(ins).forEach(function (key) {
      spread(ins[key], byKey[key], 'a', 'o2');
    });

    /* True when a straight run at this position keeps clear of every card in the ranks between two cards. */
    function laneFree(a, b, pos) {
      return boxes.every(function (box) {
        if (box.card.rank <= a.card.rank || box.card.rank >= b.card.rank) return true;
        var low = horizontal ? box.y : box.x;
        return pos < low - 10 || pos > low + (horizontal ? box.h : box.w) + 10;
      });
    }

    recs.forEach(function (rec) {
      var a = rec.a;
      var b = rec.b;
      var x1;
      var y1;
      var x2;
      var y2;
      var d;
      var arrow = '';
      var bx;
      var by;
      var knee;
      /* A link across several ranks bends once in a gap and runs straight past the ranks between. */
      var far = !rec.same && b.card.rank - a.card.rank > 1;
      if (rec.same) {
        var first = (horizontal ? a.y <= b.y : a.x <= b.x) ? a : b;
        var second = first === a ? b : a;
        if (horizontal) {
          x1 = x2 = r1(first.cx);
          y1 = first.y + first.h;
          y2 = second.y;
        } else {
          y1 = y2 = r1(first.cy);
          x1 = first.x + first.w;
          x2 = second.x;
        }
        d = 'M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2;
      } else if (horizontal) {
        x1 = a.x + a.w;
        y1 = r1(a.cy + rec.o1);
        x2 = b.x;
        y2 = r1(b.cy + rec.o2);
        var mx = r1((x1 + x2) / 2);
        if (far && laneFree(a, b, y2)) {
          knee = x1 + gapR;
          mx = r1((x1 + knee) / 2);
          d = 'M' + x1 + ' ' + y1 + 'C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' ' + knee + ' ' + y2 + 'L' + (x2 - 7) + ' ' + y2;
          bx = r1((knee + x2) / 2);
          by = y2;
        } else if (far && laneFree(a, b, y1)) {
          knee = x2 - gapR;
          mx = r1((knee + x2) / 2);
          d = 'M' + x1 + ' ' + y1 + 'L' + knee + ' ' + y1 + 'C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' ' + (x2 - 7) + ' ' + y2;
          bx = r1((x1 + knee) / 2);
          by = y1;
        } else {
          d = 'M' + x1 + ' ' + y1 + 'C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' ' + (x2 - 7) + ' ' + y2;
        }
        arrow = 'M' + x2 + ' ' + y2 + 'l-8 -4v8z';
      } else {
        x1 = r1(a.cx + rec.o1);
        y1 = a.y + a.h;
        x2 = r1(b.cx + rec.o2);
        y2 = b.y;
        var my = r1((y1 + y2) / 2);
        if (far && laneFree(a, b, x2)) {
          knee = y1 + gapR;
          my = r1((y1 + knee) / 2);
          d = 'M' + x1 + ' ' + y1 + 'C' + x1 + ' ' + my + ' ' + x2 + ' ' + my + ' ' + x2 + ' ' + knee + 'L' + x2 + ' ' + (y2 - 7);
          bx = x2;
          by = r1((knee + y2) / 2);
        } else if (far && laneFree(a, b, x1)) {
          knee = y2 - gapR;
          my = r1((knee + y2) / 2);
          d = 'M' + x1 + ' ' + y1 + 'L' + x1 + ' ' + knee + 'C' + x1 + ' ' + my + ' ' + x2 + ' ' + my + ' ' + x2 + ' ' + (y2 - 7);
          bx = x1;
          by = r1((y1 + knee) / 2);
        } else {
          d = 'M' + x1 + ' ' + y1 + 'C' + x1 + ' ' + my + ' ' + x2 + ' ' + my + ' ' + x2 + ' ' + (y2 - 7);
        }
        arrow = 'M' + x2 + ' ' + y2 + 'l-4 -8h8z';
      }
      if (bx === undefined) {
        bx = r1((x1 + x2) / 2);
        by = r1((y1 + y2) / 2);
      }
      lay.links.push({ d: d, arrow: arrow, tone: rec.flow.tone, count: rec.flow.count || 0, bx: bx, by: by });
    });

    /* Layers without any evidenced connection sit below the flow as a band of their own. */
    (scene.bands || []).forEach(function (card) {
      var w = Math.min(W - 2, Math.max(total, wide));
      var text = textFor(card, w);
      var box = { card: card, w: w, lines: text.lines, meta: text.meta, inner: text.inner };
      box.h = 22 + text.lines.length * 17 + (text.meta ? 17 : 0);
      box.x = Math.round((W - w) / 2);
      box.y = H + 20;
      box.cx = box.x + w / 2;
      box.cy = box.y + box.h / 2;
      boxes.push(box);
      H = box.y + box.h + 1;
    });

    lay.H = H;
    return lay;
  }

  function flowMarkup(lay) {
    var html = '';
    lay.heads.forEach(function (head) {
      html += '<text class="f-head" x="' + r1(head.x) + '" y="' + head.y + '" text-anchor="middle">' + esc(head.text) + '</text>';
    });

    lay.links.forEach(function (link) {
      html +=
        '<g class="f-link" data-tone="' + link.tone + '"><path class="f-line"' + (link.tone === 'peer' ? '' : ' pathLength="1"') + ' d="' + link.d + '"/>' +
        (link.arrow ? '<path class="f-arrow" d="' + link.arrow + '"/>' : '') + '</g>';
    });
    /* Counts come after every line, so no line runs across a number. */
    lay.links.forEach(function (link) {
      if (!link.count) return;
      html +=
        '<g class="f-badge" data-tone="' + link.tone + '"><circle cx="' + link.bx + '" cy="' + link.by + '" r="10"/>' +
        '<text x="' + link.bx + '" y="' + r1(link.by + 4) + '" text-anchor="middle">' + link.count + '</text></g>';
    });

    lay.boxes.forEach(function (box) {
      var card = box.card;
      var ghost = card.tone === 'ghost';
      var block = box.lines.length * 17 + (box.meta ? 17 : 0);
      var top = box.y + (box.h - block) / 2;
      var tx = ghost ? r1(box.cx) : box.x + lay.pad + 4;
      var anchor = ghost ? ' text-anchor="middle"' : '';
      var inner = '<rect class="f-box" x="' + box.x + '" y="' + box.y + '" width="' + box.w + '" height="' + box.h + '" rx="5"/>';
      if (!ghost && card.tone !== 'peer' && card.tone !== 'band') {
        inner += '<rect class="f-stripe" x="' + (box.x + 4) + '" y="' + (box.y + 7) + '" width="3" height="' + (box.h - 14) + '" rx="1.5"/>';
      }
      box.lines.forEach(function (line, index) {
        inner +=
          '<text class="f-title"' + anchor + ' x="' + tx + '" y="' + r1(top + 13 + index * 17) + '" data-max="' + box.inner + '">' + esc(line) + '</text>';
      });
      if (box.meta) {
        inner +=
          '<text class="f-meta"' + anchor + ' x="' + tx + '" y="' + r1(top + box.lines.length * 17 + 12.5) + '" data-max="' + box.inner + '">' +
          esc(box.meta) + '</text>';
      }
      if (card.act) {
        inner += '<rect class="f-ring" x="' + (box.x - 3) + '" y="' + (box.y - 3) + '" width="' + (box.w + 6) + '" height="' + (box.h + 6) + '" rx="7"/>';
      }
      html +=
        '<g class="f-card" data-tone="' + card.tone + '"' +
        (card.act
          ? ' role="button" tabindex="0" data-act="pin" data-type="' + card.act.type + '" data-id="' + card.act.id + '" aria-label="' + esc(card.aria) + '"'
          : '') +
        '>' + inner + '</g>';
    });
    return html;
  }

  /* Step down font-size cleanly (down to 9.5px) before ever falling back to horizontal squeezing. */
  function fitFlowText() {
    each(atlasRt.svg.querySelectorAll('text[data-max]'), function (el) {
      var max = Number(el.getAttribute('data-max'));
      var len = el.getComputedTextLength();
      if (len <= max) return;
      var base = parseFloat(window.getComputedStyle(el).fontSize) || 12;
      var scaled = Math.max(9.5, Math.floor((base * (max / len)) * 2) / 2);
      el.style.fontSize = scaled + 'px';
      len = el.getComputedTextLength();
      if (len <= max) return;
      el.setAttribute('textLength', max);
      el.setAttribute('lengthAdjust', 'spacingAndGlyphs');
    });
  }

  function renderStage() {
    var rt = atlasRt;
    var W = Math.floor(rt.canvas.clientWidth);
    if (W < 80) return;
    var cur = atlasCurrent();
    var sceneKey = [state.lang, itemKey(cur), cur ? '' : state.atlas.trace].join('|');
    var fresh = rt.sceneKey !== sceneKey;
    if (!fresh && rt.stageW === W) return;
    if (fresh) rt.scene = buildScene(cur);
    rt.sceneKey = sceneKey;
    rt.stageW = W;

    var scene = rt.scene;
    var lay = flowLayout(scene, W);
    var active = doc.activeElement;
    var keep = !fresh && active && rt.svg.contains(active) ? '[data-type="' + active.getAttribute('data-type') + '"][data-id="' + active.getAttribute('data-id') + '"]' : '';
    rt.svg.setAttribute('viewBox', '0 0 ' + W + ' ' + lay.H);
    rt.svg.setAttribute('width', W);
    rt.svg.setAttribute('height', lay.H);
    rt.svg.setAttribute('data-compact', lay.tight ? 'tight' : String(lay.compact));
    /* Lines draw in when the selection changes, not when the window is resized. */
    rt.svg.setAttribute('data-anim', fresh ? 'on' : 'off');
    rt.svg.setAttribute('aria-label', scene.aria);
    rt.svg.innerHTML = flowMarkup(lay);
    fitFlowText();
    if (keep) {
      var again = rt.svg.querySelector(keep);
      if (again) again.focus({ preventScroll: true });
    }
    if (!fresh) return;

    rt.kicker.textContent = scene.kicker;
    rt.stageTitle.textContent = scene.title;
    rt.legend.hidden = !scene.legend.length;
    rt.legend.innerHTML = scene.legend
      .map(function (pair) {
        return '<li class="legend-item"><span class="legend-line" data-kind="' + pair[0] + '"></span>' + esc(pair[1]) + '</li>';
      })
      .join('');
    rt.foot.innerHTML = scene.foot;
    each(rt.table.querySelectorAll('tr[data-edge]'), function (row) {
      setOrRemove(row, 'data-hit', scene.hits.indexOf(Number(row.getAttribute('data-edge'))) !== -1 ? 'true' : '');
    });
  }

  function queueStageDraw() {
    if (atlasDrawQueued) return;
    atlasDrawQueued = true;
    window.requestAnimationFrame(function () {
      atlasDrawQueued = false;
      if (atlasRt) renderStage();
    });
  }

  /* ---------- Atlas: state and inspector ------------------------------------------ */

  function atlasApplyState() {
    var rt = atlasRt;
    if (!rt) return;
    var cur = atlasCurrent();
    var pinned = state.atlas.pinned;
    var traced = state.atlas.trace ? traceSet() : null;
    var nodeState = {};
    var marks = {};
    var activeLayer = '';

    if (cur && cur.type === 'node') {
      var links = nodeLinks[cur.id];
      nodeState[cur.id] = 'active';
      activeLayer = nodeById[cur.id].layer;
      links.up.forEach(function (link) {
        nodeState[link.id] = 'up';
        marks[link.id] = '↑';
      });
      links.down.forEach(function (link) {
        nodeState[link.id] = 'down';
        marks[link.id] = '↓';
      });
      links.peer.forEach(function (link) {
        nodeState[link.id] = 'peer';
        marks[link.id] = '↔';
      });
    } else if (cur && cur.type === 'layer') {
      activeLayer = cur.id;
      nodesByLayer[cur.id].forEach(function (node) {
        nodeState[node.id] = 'member';
      });
      D.atlas.edges.forEach(function (edge) {
        var fromIn = nodeById[edge.from].layer === cur.id;
        var toIn = nodeById[edge.to].layer === cur.id;
        if (fromIn && !toIn) {
          nodeState[edge.to] = 'down';
          marks[edge.to] = '↓';
        } else if (toIn && !fromIn) {
          nodeState[edge.from] = 'up';
          marks[edge.from] = '↑';
        }
      });
    }

    if (!rt.tab) rt.tab = pinned ? itemKey(pinned) : 'node:' + D.atlas.nodes[0].id;

    each(rt.deck.querySelectorAll('.tech'), function (el) {
      var id = el.getAttribute('data-node');
      var value = cur ? nodeState[id] || 'dim' : '';
      /* A selected source colours its footprint; the selection then only marks itself and its direction arrows. */
      if (traced && value !== 'active') value = '';
      setOrRemove(el, 'data-state', value);
      setOrRemove(el, 'data-src', traced ? (traced.nodes.indexOf(id) !== -1 ? 'in' : 'out') : '');
      el.setAttribute('aria-pressed', String(sameItem(pinned, { type: 'node', id: id })));
      el.setAttribute('tabindex', rt.tab === 'node:' + id ? '0' : '-1');
      el.querySelector('.tech-mark').textContent = marks[id] || '';
    });

    each(rt.deck.querySelectorAll('.lane-head'), function (el) {
      var id = el.getAttribute('data-layer');
      el.setAttribute('aria-pressed', String(sameItem(pinned, { type: 'layer', id: id })));
      el.setAttribute('tabindex', rt.tab === 'layer:' + id ? '0' : '-1');
      setOrRemove(el.parentNode, 'data-state', id === activeLayer ? 'on' : '');
    });

    renderStage();
    renderInspector();
  }

  function atlasSyncControls() {
    each(doc.querySelectorAll('input[name="atlas-source"]'), function (input) {
      input.checked = input.value === state.atlas.trace;
      if (input.checked && input.value) {
        var scroller = input.closest ? input.closest('.filter-pills') : null;
        var pill = input.parentElement;
        if (scroller && pill && scroller.scrollWidth > scroller.clientWidth) {
          var box = scroller.getBoundingClientRect();
          var pr = pill.getBoundingClientRect();
          if (pr.left < box.left || pr.right > box.right) {
            scroller.scrollLeft += pr.left - box.left - 16;
          }
        }
      }
    });
  }

  function inspHead(kickerHtml, title, extra) {
    return '<div class="insp-head"><p class="label">' + kickerHtml + '</p><h3 class="insp-title">' + esc(title) + '</h3>' + (extra || '') + '</div>';
  }

  function caseLink(item, note) {
    return (
      '<a class="insp-link" href="#/cases/' + item.slug + '"><span class="label">' + esc('Case Study, ' + item.category + (note ? ', ' + note : '')) +
      '</span><strong>' + esc(L(item.title)) + '</strong></a>'
    );
  }

  /* One aligned line of the inspector: a short label on the left, its content on the right. */
  function inspRow(label, content) {
    return '<div class="insp-row"><span class="label">' + esc(label) + '</span>' + content + '</div>';
  }

  function inspGroup(heading, rows) {
    return '<div class="insp-block"><h4 class="sr-only">' + esc(heading) + '</h4>' + rows + '</div>';
  }

  function sourceLinks(items, href, name) {
    return (
      '<ul class="src-list">' +
      items
        .map(function (item) {
          return '<li><a class="src" href="' + href(item) + '">' + esc(name(item)) + '</a></li>';
        })
        .join('') +
      '</ul>'
    );
  }

  function clusterRow(ids) {
    return inspRow(
      tr('Kompetenzfeld', 'Skill area'),
      '<ul class="insp-fields">' +
        ids
          .map(function (id) {
            return '<li>' + esc(clusterById[id].title) + '</li>';
          })
          .join('') +
        '</ul>'
    );
  }

  /* The pin word and the release button follow the pin without the panel being rebuilt. */
  function pinWord() {
    return '<span data-pinword></span> · ';
  }

  function inspActions(layer) {
    return (
      '<div class="insp-block"><div class="btn-row">' +
      '<a class="btn btn-small" href="#/contact/' + topicForLayer(layer).id + '">' + esc(tr('Dazu schreiben', 'Write about this')) + '</a>' +
      '<button class="btn btn-small btn-quiet" type="button" data-act="unpin" hidden>' + esc(tr('Auswahl lösen', 'Clear selection')) + '</button>' +
      '</div></div>'
    );
  }

  function inspNode(node) {
    var layer = layerById[node.layer];
    var links = nodeLinks[node.id];
    var stations = nodeStations(node);
    var cases = nodeCases(node);

    var html = inspHead(
      pinWord() + esc(tr('Ebene', 'Layer') + ' ' + pad2(layerIndex(layer.id) + 1) + ' · ' + L(layer.label)),
      nodeLabel(node),
      '<p class="flag"' + (stations.length + cases.length ? '' : ' data-tone="hollow"') + '>' + esc(proofText(node) + '.') + '</p>'
    );
    html += '<div class="insp-body">' + '<div class="insp-block">' + clusterRow(node.clusters) + '</div>';

    var rows = '';
    [
      ['up', tr('Vorgelagert', 'Upstream')],
      ['down', tr('Nachgelagert', 'Downstream')],
      ['peer', tr('Gleiche Ebene', 'Same layer')]
    ].forEach(function (pair) {
      var ids = links[pair[0]]
        .slice()
        .sort(nodeOrder)
        .map(function (link) {
          return link.id;
        });
      if (ids.length) rows += inspRow(pair[1], '<div class="jumps">' + nodeJumps(ids, pair[0]) + '</div>');
    });
    html += inspGroup(
      tr('Belegte Verbindungen', 'Evidenced connections'),
      rows ||
        inspRow(
          tr('Verbindungen', 'Connections'),
          '<p>' + esc(tr('Keine belegt. Der Fokus-Fluss zeichnet deshalb keine Linie.', 'None evidenced. That is why the focus flow draws no line.')) + '</p>'
        )
    );

    if (stations.length + cases.length) {
      html += inspGroup(
        tr('Genannt in', 'Named in'),
        (cases.length
          ? inspRow(
              'Case Studies',
              sourceLinks(
                cases,
                function (item) {
                  return '#/cases/' + item.slug;
                },
                function (item) {
                  return L(item.title);
                }
              )
            )
          : '') +
          (stations.length
            ? inspRow(
                tr('CV-Stationen', 'CV stations'),
                sourceLinks(
                  stations,
                  function (station) {
                    return '#/record/' + station.key;
                  },
                  sourceShort
                )
              )
            : '')
      );
    }
    return html + inspActions(layer) + '</div>';
  }

  function inspLayer(layer) {
    var evidence = layerEvidence(layer.id);
    var html = inspHead(
      pinWord() + esc(tr('Ebene', 'Layer') + ' ' + pad2(layerIndex(layer.id) + 1)),
      L(layer.label),
      '<p class="flag"' + (evidence ? '' : ' data-tone="hollow"') + '>' +
        esc(
          evidence
            ? tr('Genannt in ', 'Named in ') + evidence + '.'
            : tr(
                'Im Kompetenzprofil geführt; in Stationen und Case Studies nicht namentlich genannt.',
                'Listed in the skill profile; not named in stations or case studies.'
              )
        ) +
        '</p>'
    );
    html += '<div class="insp-body"><div class="insp-block">' + clusterRow(layer.clusters) + '</div>';
    html +=
      '<div class="insp-block">' +
      inspRow(
        tr('Technologien', 'Technologies'),
        '<div class="jumps">' +
          nodesByLayer[layer.id]
            .map(function (node) {
              return jumpChip('node', node.id, nodeLabel(node), '', sourceCount(node), tr('Quellen', 'sources'));
            })
            .join('') +
          '</div>'
      ) +
      '</div>';
    return html + inspActions(layer) + '</div>';
  }

  function inspTrace() {
    var traced = traceSet();
    var isCase = traced.kind === 'case';
    var source = traced.source;
    var html = inspHead(
      esc(tr('Quelle', 'Source') + ' · ' + (isCase ? 'Case Study' : tr('CV-Station', 'CV station'))),
      isCase ? L(source.title) : source.company,
      isCase ? '' : '<p class="label">' + esc(L(source.role) + ' · ' + period(source)) + '</p>'
    );
    html += '<div class="insp-body">';
    html += '<div class="insp-block"><p>' + esc(isCase ? L(source.description) : L(source.summary)) + '</p></div>';
    html +=
      '<div class="insp-block">' +
      inspRow(
        tr('Fußabdruck', 'Footprint'),
        traced.nodes.length
          ? '<div class="jumps">' + nodeJumps(traced.nodes, '') + '</div>'
          : '<p>' + esc(tr('Diese Quelle nennt keine Technologie aus dem Atlas.', 'This source names no technology from the atlas.')) + '</p>'
      ) +
      inspRow(
        tr('Verbindungen', 'Connections'),
        traced.edges.length
          ? '<ul class="pairs">' +
              traced.edges
                .map(function (index) {
                  var edge = D.atlas.edges[index];
                  return (
                    '<li>' + esc(nodeLabel(nodeById[edge.from])) + ' <span aria-hidden="true">' + (edge.peer ? '↔' : '→') + '</span>' +
                    '<span class="sr-only">' + esc(edge.peer ? tr(' und ', ' and ') : tr(' nach ', ' to ')) + '</span> ' +
                    esc(nodeLabel(nodeById[edge.to])) + '</li>'
                  );
                })
                .join('') +
              '</ul>'
          : '<p>' + esc(tr('Keine belegt. Der Fokus-Fluss zeichnet deshalb keine Linie.', 'None evidenced. That is why the focus flow draws no line.')) + '</p>'
      ) +
      '</div>';
    html +=
      '<div class="insp-block"><div class="btn-row">' +
      '<a class="btn btn-small" href="' + (isCase ? '#/cases/' + source.slug : '#/record/' + source.key) + '">' +
      esc(isCase ? tr('Case Study öffnen', 'Open case study') : tr('Station öffnen', 'Open station')) + '</a>' +
      '<button class="btn btn-small btn-quiet" type="button" data-act="trace-clear">' + esc(tr('Alle Quellen zeigen', 'Show all sources')) + '</button>' +
      '</div></div>';
    return html + '</div>';
  }

  function inspDefault() {
    var nodes = D.atlas.nodes;
    function degree(node) {
      var links = nodeLinks[node.id];
      return links.up.length + links.down.length + links.peer.length;
    }
    var hubs = nodes
      .filter(function (node) {
        return degree(node) > 1;
      })
      .sort(function (a, b) {
        return degree(b) - degree(a) || nodes.indexOf(a) - nodes.indexOf(b);
      });
    function figure(value, label) {
      return '<div class="figure-cell"><dt class="label">' + esc(label) + '</dt><dd>' + value + '</dd></div>';
    }

    var html = inspHead(esc(tr('Inspektor', 'Inspector')), tr('Technologie oder Ebene wählen', 'Select a technology or layer'));
    html += '<div class="insp-body">';
    html +=
      '<div class="insp-block"><p>' +
      esc(
        tr(
          'Ein Klick auf eine Technologie fixiert sie: Der Fokus-Fluss zeigt ihre direkten, belegten Verbindungen, hier stehen Kompetenzfeld, Sprungziele und Quellen. Mit der Tastatur genügt der Fokus für eine Vorschau.',
          'Clicking a technology pins it: the focus flow shows its direct, evidenced connections, and this panel lists skill area, jump targets and sources. With the keyboard, focus alone gives a preview.'
        )
      ) +
      '</p></div>';
    html +=
      '<div class="insp-block"><h4 class="label">' + esc(tr('Atlas in Zahlen', 'The atlas in numbers')) + '</h4><dl class="figures">' +
      figure(D.atlas.layers.length, tr('Ebenen', 'Layers')) +
      figure(nodes.length, tr('Technologien', 'Technologies')) +
      figure(nodes.filter(nodeHasEvidence).length, tr('in CV oder Case Study genannt', 'named in CV or case study')) +
      figure(D.atlas.edges.length, tr('belegte Verbindungen', 'evidenced connections')) +
      '</dl></div>';
    if (hubs.length) {
      html +=
        '<div class="insp-block"><h4 class="label">' + esc(tr('Am stärksten vernetzt', 'Most connected')) + '</h4><div class="jumps">' +
        hubs
          .map(function (node) {
            return jumpChip('node', node.id, nodeLabel(node), '', degree(node), tr('belegte Verbindungen', 'evidenced connections'));
          })
          .join('') +
        '</div></div>';
    }
    return html + '</div>';
  }

  function renderInspector() {
    var rt = atlasRt;
    var cur = atlasCurrent();
    var key = [state.lang, itemKey(cur), cur ? '' : state.atlas.trace].join('|');
    if (rt.inspKey !== key) {
      rt.inspKey = key;
      rt.inspector.innerHTML = cur
        ? cur.type === 'node'
          ? inspNode(nodeById[cur.id])
          : inspLayer(layerById[cur.id])
        : state.atlas.trace
          ? inspTrace()
          : inspDefault();
    }
    var pinned = !!cur && sameItem(state.atlas.pinned, cur);
    var word = rt.inspector.querySelector('[data-pinword]');
    if (word) word.textContent = pinned ? tr('Fixiert', 'Pinned') : tr('Vorschau', 'Preview');
    var release = rt.inspector.querySelector('[data-act="unpin"]');
    if (release) release.hidden = !pinned;
  }

  /* ---------- Atlas: interaction -------------------------------------------------- */

  function atlasElement(item) {
    return atlasRt ? atlasRt.deck.querySelector('[data-' + item.type + '="' + item.id + '"]') : null;
  }

  function atlasItemOf(target) {
    var el = target && target.closest ? target.closest('.tech, .lane-head') : null;
    if (!el) return null;
    return el.hasAttribute('data-node')
      ? { type: 'node', id: el.getAttribute('data-node'), el: el }
      : { type: 'layer', id: el.getAttribute('data-layer'), el: el };
  }

  /* Moves the DOM focus without turning it into a preview: the pin, or its absence, stays in charge. */
  function atlasFocusQuiet(el, preventScroll) {
    atlasRt.quiet = true;
    el.focus({ preventScroll: !!preventScroll });
    atlasRt.quiet = false;
  }

  function scrollPad() {
    return parseFloat(window.getComputedStyle(doc.documentElement).scrollPaddingTop) || 112;
  }

  /*
   * The stage sits below the deck. After a pin it has to be readable, so the page moves
   * just far enough to show all of it and no further: as much of the deck as the window
   * allows stays in view for the next choice.
   */
  function stageShift() {
    var stage = atlasRt.stage.getBoundingClientRect();
    var top = scrollPad();
    if (stage.top < top) return stage.top - top;
    return Math.max(0, Math.min(stage.bottom - window.innerHeight + 16, stage.top - top));
  }

  function revealStage() {
    var delta = stageShift();
    if (Math.abs(delta) < 4) return;
    window.scrollBy({ top: delta, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  }

  /*
   * Where an atlas address lands. A technology or layer puts the whole stage in view, with
   * the section's own heading at the top when the window is tall enough for both, and moves
   * the focus to the stage title. A source lands on the filter that names it.
   */
  function atlasRouteSpot(route) {
    var rt = atlasRt;
    var top = scrollPad();
    var y = window.pageYOffset;
    if (route.atlas) {
      var section = doc.getElementById('atlas').getBoundingClientRect();
      var stage = rt.stage.getBoundingClientRect();
      var needed = Math.min(stage.bottom - window.innerHeight + 16, stage.top - top);
      return { y: Math.max(0, y + Math.max(needed, section.top - top)), focus: rt.stageTitle };
    }
    if (route.trace) {
      var filter = doc.getElementById('atlas-filter');
      var input = filter.querySelector('input:checked');
      return input ? { y: Math.max(0, y + filter.getBoundingClientRect().top - top), focus: input } : null;
    }
    return null;
  }

  function atlasTogglePin(item) {
    var same = sameItem(state.atlas.pinned, item);
    state.atlas.pinned = same ? null : { type: item.type, id: item.id };
    /* Releasing a pin also ends the preview of the same item, so the stage returns to the source or the overview. */
    if (same) state.atlas.focus = null;
    syncHash(atlasHash(), 'atlas');
    atlasApplyState();
    announce(
      same
        ? tr('Auswahl gelöst.', 'Selection cleared.')
        : tr('Fixiert: ', 'Pinned: ') + itemName(item) + '. ' +
            tr('Fokus-Fluss und Inspektor zeigen die Details.', 'Focus flow and inspector show the details.')
    );
    if (!same) revealStage();
  }

  /* A keyboard preview becomes the pin once the reader moves on into the stage or the inspector. */
  function atlasPromote() {
    var held = state.atlas.focus;
    if (!held || sameItem(held, state.atlas.pinned)) return;
    state.atlas.pinned = { type: held.type, id: held.id };
    syncHash(atlasHash(), 'atlas');
    atlasApplyState();
  }

  function atlasUnpin() {
    var was = state.atlas.pinned;
    if (!was) return;
    state.atlas.pinned = null;
    state.atlas.focus = null;
    syncHash(atlasHash(), 'atlas');
    atlasApplyState();
    announce(tr('Auswahl gelöst.', 'Selection cleared.'));
    var el = atlasElement(was);
    if (el && atlasRt.work.contains(doc.activeElement)) atlasFocusQuiet(el, false);
  }

  function atlasSetTrace(value) {
    state.atlas.trace = value;
    /* Switching to a source or back to "All" clears any pinned node so the requested scope is shown at once. */
    state.atlas.pinned = null;
    state.atlas.focus = null;
    atlasSyncControls();
    syncHash(atlasHash(), 'atlas');
    atlasApplyState();
    if (value) {
      revealStage();
      var traced = traceSet();
      announce(
        tr('Quelle: ', 'Source: ') + (traced.kind === 'case' ? L(traced.source.title) : traced.source.company) + ', ' +
          plural(traced.nodes.length, 'Technologie', 'Technologien', 'technology', 'technologies') + ', ' +
          plural(traced.edges.length, 'belegte Verbindung', 'belegte Verbindungen', 'evidenced connection', 'evidenced connections') + '.'
      );
    } else {
      announce(tr('Alle Quellen.', 'All sources.'));
    }
  }

  function pinFromControl(el) {
    var item = { type: el.getAttribute('data-type'), id: el.getAttribute('data-id') };
    if (!atlasRt) {
      go('#/atlas/' + item.type + '/' + item.id);
      return;
    }
    state.atlas.pinned = item;
    state.atlas.focus = null;
    atlasRt.tab = itemKey(item);
    syncHash(atlasHash(), 'atlas');
    atlasApplyState();
    /* The control that was used is redrawn or far away; reading continues at the stage title. */
    atlasRt.stageTitle.focus({ preventScroll: true });
    revealStage();
    announce(tr('Fixiert: ', 'Pinned: ') + itemName(item) + '.');
  }

  /* Opens the evidence table at the rows that back the current selection. */
  function showEvidence() {
    if (!atlasRt) return;
    var details = atlasRt.table;
    details.open = true;
    var row = details.querySelector('tr[data-hit="true"]') || details.querySelector('summary');
    row.scrollIntoView({ block: 'center', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    row.focus({ preventScroll: true });
    announce(
      plural(details.querySelectorAll('tr[data-hit="true"]').length, 'Beleg', 'Belege', 'evidence row', 'evidence rows') +
        tr(' in der Tabelle markiert.', ' highlighted in the table.')
    );
  }

  /* Each lane is one row: its head first, then its technologies. Up and Down keep the position in the row. */
  function atlasNeighbour(item, key) {
    var layers = D.atlas.layers;
    var layerId = item.type === 'layer' ? item.id : nodeById[item.id].layer;
    var at = layerIndex(layerId);
    var list = nodesByLayer[layerId];
    var index = item.type === 'layer' ? 0 : list.indexOf(nodeById[item.id]) + 1;
    function inRow(rowLayer, position) {
      return position === 0 ? { type: 'layer', id: rowLayer } : { type: 'node', id: nodesByLayer[rowLayer][position - 1].id };
    }
    if (key === 'ArrowRight') return index < list.length ? inRow(layerId, index + 1) : null;
    if (key === 'ArrowLeft') return index > 0 ? inRow(layerId, index - 1) : null;
    if (key === 'Home') return inRow(layerId, 0);
    if (key === 'End') return inRow(layerId, list.length);
    var other = layers[at + (key === 'ArrowDown' ? 1 : -1)];
    return other ? inRow(other.id, Math.min(index, nodesByLayer[other.id].length)) : null;
  }

  function mountOverview() {
    var deck = doc.getElementById('atlas-deck');
    var work = doc.getElementById('atlas-work');
    var stage = doc.getElementById('atlas-stage');
    var filter = doc.getElementById('atlas-filter');
    atlasRt = {
      deck: deck,
      work: work,
      stage: stage,
      canvas: doc.getElementById('atlas-canvas'),
      svg: doc.getElementById('atlas-flow'),
      kicker: doc.getElementById('atlas-stage-kicker'),
      stageTitle: doc.getElementById('atlas-stage-title'),
      legend: doc.getElementById('atlas-stage-legend'),
      foot: doc.getElementById('atlas-stage-foot'),
      inspector: doc.getElementById('atlas-inspector'),
      table: doc.querySelector('#atlas .evidence'),
      tab: '',
      quiet: false,
      scene: null,
      sceneKey: '',
      stageW: 0,
      inspKey: ''
    };
    atlasSyncControls();
    atlasApplyState();

    deck.addEventListener('click', function (event) {
      var item = atlasItemOf(event.target);
      if (!item) return;
      state.atlas.focus = null;
      atlasTogglePin(item);
    });

    /* Keyboard focus previews; pointer clicks never trigger a pre-click preview that could shift the deck. */
    deck.addEventListener('focusin', function (event) {
      var item = atlasItemOf(event.target);
      if (!item) return;
      atlasRt.tab = itemKey(item);
      var isKeyboard = event.target.matches && event.target.matches(':focus-visible');
      if (!atlasRt.quiet && isKeyboard) {
        state.atlas.focus = { type: item.type, id: item.id };
        atlasApplyState();
      }
    });

    deck.addEventListener('focusout', function (event) {
      if (!atlasRt || deck.contains(event.relatedTarget) || !state.atlas.focus) return;
      if (event.relatedTarget && work.contains(event.relatedTarget)) atlasPromote();
      state.atlas.focus = null;
      atlasApplyState();
    });

    /* A pointer that goes for the stage or the inspector means the previewed item, too. */
    work.addEventListener('pointerdown', atlasPromote);

    deck.addEventListener('keydown', function (event) {
      var item = atlasItemOf(event.target);
      if (!item) return;
      var key = event.key;
      if (key === 'Escape') {
        if (state.atlas.pinned) atlasUnpin();
        else if (state.atlas.focus) {
          state.atlas.focus = null;
          atlasApplyState();
        } else if (state.atlas.trace) atlasSetTrace('');
        event.stopPropagation();
        return;
      }
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].indexOf(key) === -1) return;
      event.preventDefault();
      var target = atlasNeighbour(item, key);
      var el = target ? atlasElement(target) : null;
      if (el) el.focus();
    });

    /* The cards of the flow are SVG groups with a button role; Enter and Space act like a click. */
    stage.addEventListener('keydown', function (event) {
      var card = event.target.closest ? event.target.closest('.f-card[role="button"]') : null;
      if (!card || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      pinFromControl(card);
    });

    filter.addEventListener('change', function (event) {
      if (event.target.name === 'atlas-source') atlasSetTrace(event.target.value);
    });
    filter.addEventListener('click', function (event) {
      var input = event.target.closest ? event.target.closest('input[name="atlas-source"]') : null;
      if (input && input.value === '' && !state.atlas.trace && state.atlas.pinned) atlasSetTrace('');
    });

    var observer = null;
    if ('ResizeObserver' in window) {
      observer = new window.ResizeObserver(queueStageDraw);
      observer.observe(atlasRt.canvas);
    } else {
      window.addEventListener('resize', queueStageDraw);
    }
    viewCleanup.push(function () {
      if (observer) observer.disconnect();
      else window.removeEventListener('resize', queueStageDraw);
      atlasRt = null;
    });
  }

  VIEWS.overview = { render: renderOverview, mount: mountOverview };

  /* ---------- Shared view parts --------------------------------------------------- */

  function viewHead(title, lede, before, after) {
    return (
      '<header class="view-head">' + (before || '') + '<h1 class="h1" id="page-title" tabindex="-1">' + esc(title) + '</h1>' +
      (lede ? '<p class="lede">' + esc(lede) + '</p>' : '') + (after || '') + '</header>'
    );
  }

  function paras(list, cls) {
    return list
      .map(function (text) {
        return '<p' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(text) + '</p>';
      })
      .join('');
  }

  function bulletList(list) {
    return (
      '<ul class="bullets">' +
      list
        .map(function (text) {
          return '<li>' + esc(text) + '</li>';
        })
        .join('') +
      '</ul>'
    );
  }

  /* Technologies that both items name, in the wording of the first one. */
  function sharedTech(a, b) {
    var other = techKeys(b);
    var labels = [];
    techKeys(a).forEach(function (key, index) {
      if (other.indexOf(key) !== -1) labels.push(a.technologies[state.lang][index]);
    });
    return labels;
  }

  function framed(image, alt, cls) {
    return (
      '<figure class="frame ' + cls + '"><img src="' + esc(image.src) + '" alt="' + esc(alt) + '" width="' + image.width + '" height="' +
      image.height + '" loading="lazy" decoding="async" /></figure>'
    );
  }

  function mailto(subject, body) {
    var query = [];
    if (subject) query.push('subject=' + encodeURIComponent(subject));
    if (body) query.push('body=' + encodeURIComponent(body));
    return 'mailto:' + D.site.email + (query.length ? '?' + query.join('&') : '');
  }

  function pct(value) {
    return Math.round(value * 100) / 100 + '%';
  }

  /* ---------- Case studies -------------------------------------------------------- */

  /* Every case study is told in the same four parts, in this order. */
  var CASE_STEPS = [
    { id: 'situation', de: 'Ausgangslage', en: 'Starting point' },
    { id: 'guardrails', de: 'Guardrails & Grenzen', en: 'Guardrails & limits' },
    { id: 'build', de: 'Umsetzung', en: 'Implementation' },
    { id: 'outcome', de: 'Ergebnis & Learnings', en: 'Outcome & lessons' }
  ];

  function casePart(label, html) {
    return '<div class="case-part"><h4 class="label">' + esc(label) + '</h4>' + html + '</div>';
  }

  function caseStepBody(item, id) {
    var lang = state.lang;
    if (id === 'situation') return paras(item.situation[lang], 'copy');
    if (id === 'guardrails') return bulletList(item.guardrails[lang]);
    if (id === 'build') {
      return (
        casePart(tr('Mein Part', 'My part'), '<p class="copy">' + esc(L(item.role)) + '</p>') +
        casePart(tr('Vorgehen', 'Approach'), bulletList(item.approach[lang])) +
        casePart(tr('Lösung', 'Solution'), '<p class="copy">' + esc(L(item.solution)) + '</p>')
      );
    }
    return (
      casePart(tr('Ergebnis', 'Outcome'), '<p class="copy">' + esc(L(item.result)) + '</p>') +
      casePart(tr('Learnings', 'Lessons'), bulletList(item.lessons[lang]))
    );
  }

  function caseArticle(item) {
    var number = D.cases.indexOf(item) + 1;
    var steps = CASE_STEPS.map(function (step, index) {
      return (
        '<li class="case-step"><div class="case-step-head"><span class="step-no" aria-hidden="true">' + pad2(index + 1) + '</span>' +
        '<h3 class="h3">' + esc(tr(step.de, step.en)) + '</h3></div>' +
        '<div class="case-step-body">' + caseStepBody(item, step.id) + '</div></li>'
      );
    }).join('');

    var stations = D.stations
      .map(function (station) {
        return { station: station, shared: sharedTech(station, item) };
      })
      .filter(function (entry) {
        return entry.shared.length;
      });

    return (
      '<header class="case-head">' +
      '<p class="label">Case ' + pad2(number) + ' · ' + esc(item.category) + '</p>' +
      '<h2 class="h2" id="case-title" tabindex="-1">' + esc(L(item.title)) + '</h2>' +
      '<p class="copy">' + esc(L(item.description)) + '</p>' +
      '<p class="impact"><span class="label">' + esc(tr('In einem Satz', 'In one sentence')) + '</span>' + esc(L(item.impact)) + '</p>' +
      '<div class="case-tech">' + tagList(item.technologies[state.lang]) +
      '<p class="label">' + esc(tr('Tags mit Atlas-Knoten springen direkt in den Systematlas.', 'Tags with an atlas node jump straight into the systems atlas.')) + '</p></div>' +
      '</header>' +
      '<ol class="case-flow">' + steps + '</ol>' +
      '<footer class="case-meta">' +
      '<p class="notice"><strong>' + esc(tr('Vertraulichkeit', 'Confidentiality')) + ':</strong> ' + esc(L(item.confidentialNote)) + '</p>' +
      (stations.length
        ? '<div><h3 class="label">' + esc(tr('Stationen mit denselben Technologien', 'Stations with the same technologies')) + '</h3>' +
          '<ul class="overlap mt-2">' +
          stations
            .map(function (entry) {
              return (
                '<li><a class="link" href="#/record/' + entry.station.key + '">' + esc(entry.station.company) + '</a><span class="overlap-links">' +
                esc(entry.shared.join(', ')) + '</span></li>'
              );
            })
            .join('') +
          '</ul><p class="label mt-3">' +
          esc(
            tr(
              'Technologie-Überschneidung, keine Zuordnung der Case Study zu einem Arbeitgeber.',
              'Technology overlap only; it does not assign the case study to an employer.'
            )
          ) +
          '</p></div>'
        : '') +
      '<div class="btn-row no-print">' +
      '<a class="btn btn-small" href="#/atlas/trace/case/' + item.slug + '">' + esc(tr('Im Atlas nachverfolgen', 'Trace in the atlas')) + '</a>' +
      '<a class="btn btn-small" href="#/contact/' + item.topic + '">' + esc(tr('Dazu schreiben', 'Write about this')) + '</a>' +
      '<button class="btn btn-small btn-quiet" type="button" data-act="print">' + esc(tr('Case Study drucken', 'Print case study')) + '</button>' +
      '</div>' +
      '</footer>'
    );
  }

  function renderCases() {
    var copy = D.casesCopy[state.lang];
    var item = caseBySlug[state.cases.slug];
    var list = D.cases
      .map(function (entry, index) {
        return (
          '<a class="case-item" href="#/cases/' + entry.slug + '"' + (entry.slug === item.slug ? ' aria-current="true"' : '') + '><span class="label">' +
          pad2(index + 1) + ' · ' + esc(entry.category) + '</span><strong>' + esc(L(entry.title)) + '</strong><span class="case-item-text">' +
          esc(L(entry.description)) + '</span></a>'
        );
      })
      .join('');
    return (
      '<div class="wrap view view-cases">' + noticeHtml() + viewHead(copy.title, copy.lede) +
      '<div class="cases-grid">' +
      '<div class="case-rail no-print"><nav class="case-list" aria-label="Case Studies">' + list + '</nav>' +
      '<p class="label case-note">' + esc(copy.note) + '</p></div>' +
      '<article class="panel case-doc" id="case-article" aria-labelledby="case-title">' + caseArticle(item) + '</article>' +
      '</div></div>'
    );
  }

  VIEWS.cases = { render: renderCases };

  /* ---------- Track record -------------------------------------------------------- */

  function domainById(id) {
    return D.careerDomains.filter(function (domain) {
      return domain.id === id;
    })[0];
  }

  function domainKeys(domain) {
    return domain.techs.map(techKey);
  }

  function stationMatches(station, filterId) {
    if (filterId === 'all') return true;
    var domain = domainById(filterId);
    return !!domain && intersects(techKeys(station), domainKeys(domain));
  }

  /* Shared month axis: from the first station's start year to the end of next year. */
  function careerAxis() {
    var startYear = D.stations.reduce(function (min, station) {
      return Math.min(min, Number(station.start.slice(0, 4)));
    }, 9999);
    var today = new Date();
    var endYear = today.getFullYear() + 1;
    var months = (endYear - startYear) * 12;
    function at(ym) {
      var parts = ym.split('-');
      return (((Number(parts[0]) - startYear) * 12 + Number(parts[1]) - 1) / months) * 100;
    }
    return {
      startYear: startYear,
      endYear: endYear,
      years: endYear - startYear,
      month: 100 / months,
      at: at,
      now: at(today.getFullYear() + '-' + pad2(today.getMonth() + 1)) + (100 / months) * (today.getDate() / 31)
    };
  }

  function careerStatus() {
    var shown = D.stations.filter(function (station) {
      return stationMatches(station, state.career.filter);
    }).length;
    var text = tr(shown + ' von ' + D.stations.length + ' Stationen', shown + ' of ' + D.stations.length + ' stations');
    if (state.career.filter !== 'all') text += ': ' + L(domainById(state.career.filter).label);
    return text;
  }

  function chipsHtml() {
    var options = [{ id: 'all', label: tr('Alle', 'All'), count: D.stations.length }].concat(
      D.careerDomains.map(function (domain) {
        return {
          id: domain.id,
          label: L(domain.label),
          count: D.stations.filter(function (station) {
            return stationMatches(station, domain.id);
          }).length
        };
      })
    );
    return (
      '<fieldset class="chips no-print"><legend class="label">' + esc(tr('Stationen nach Arbeitsfeld filtern', 'Filter stations by work area')) + '</legend>' +
      options
        .map(function (option) {
          return (
            '<label class="chip"><input type="radio" name="career-filter" value="' + option.id + '"' + (option.id === state.career.filter ? ' checked' : '') +
            ' /><span>' + esc(option.label) + ' <b>' + option.count + '<span class="sr-only"> ' + esc(tr('Stationen', 'stations')) + '</span></b></span></label>'
          );
        })
        .join('') +
      '</fieldset>'
    );
  }

  function logoPlate(station) {
    return (
      '<span class="logo-plate"' + (station.logoPlate === 'dark' ? ' data-plate="dark"' : '') + '><img src="' + esc(station.logo) +
      '" alt="" loading="lazy" decoding="async" /></span>'
    );
  }

  function timelineHtml() {
    var axis = careerAxis();
    var years = '';
    /* Every second year is labelled; the grid lines in the track mark each year. */
    for (var year = axis.startYear; year <= axis.endYear; year += 2) {
      years += '<span class="tl-year" style="left:' + pct(((year - axis.startYear) / axis.years) * 100) + '">' + year + '</span>';
    }
    var rows = D.stations
      .map(function (station) {
        var selected = station.key === state.career.station;
        var left = axis.at(station.start);
        var right = station.end ? axis.at(station.end) + axis.month : axis.now;
        return (
          '<button class="tl-row" type="button" role="tab" id="tl-tab-' + station.key + '" data-station="' + station.key +
          '" aria-controls="station-panel" aria-selected="' + selected + '" tabindex="' + (selected ? '0' : '-1') + '" aria-label="' +
          esc(L(station.role) + ', ' + station.company + ', ' + period(station)) + '"' + (stationMatches(station, state.career.filter) ? '' : ' hidden') + '>' +
          '<span class="tl-info">' + logoPlate(station) + '<span><span class="tl-role">' + esc(L(station.role)) + '</span><span class="tl-company">' +
          esc(station.company) + '</span><span class="label">' + esc(period(station)) + '</span></span></span>' +
          '<span class="tl-track"><span class="tl-bar" style="left:' + pct(left) + ';width:' + pct(right - left) + '"' +
          (station.current ? ' data-current="true"' : '') + '></span><span class="tl-now" style="left:' + pct(axis.now) + '"></span></span>' +
          '</button>'
        );
      })
      .join('');
    return (
      '<div class="tl panel" style="--years:' + axis.years + '">' +
      '<div class="tl-axis" aria-hidden="true"><span class="tl-axis-spacer label">' + esc(tr('Station', 'Station')) + '</span><div class="tl-years">' + years + '</div></div>' +
      '<div class="tl-list" role="tablist" aria-orientation="vertical" aria-label="' + esc(tr('CV-Stationen', 'CV stations')) + '">' + rows + '</div>' +
      '<div class="tl-foot label"><span id="tl-status">' + esc(careerStatus()) + '</span><span>' +
      esc(tr('Gestrichelte Linie: heute', 'Dashed line: today')) + '</span></div>' +
      '</div>'
    );
  }

  function stationPanelInner() {
    var station = stationByKey[state.career.station];
    var lang = state.lang;
    var domain = state.career.filter === 'all' ? null : domainById(state.career.filter);
    var hits = domain ? domainKeys(domain) : [];
    var tags = station.technologies[lang]
      .map(function (label, index) {
        var key = techKey(station.technologies.en[index]);
        return techTag(label, key, hits.indexOf(key) !== -1);
      })
      .join('');
    var overlap = D.stations
      .filter(function (other) {
        return other.key !== station.key;
      })
      .map(function (other) {
        return { other: other, shared: sharedTech(station, other) };
      })
      .filter(function (entry) {
        return entry.shared.length;
      });
    var cases = D.cases.filter(function (item) {
      return sharedTech(item, station).length;
    });

    var html =
      '<header class="station-head">' + logoPlate(station) + '<div>' +
      '<p class="label">' + esc(period(station) + ', ' + station.location) + '</p>' +
      '<h3 class="insp-title" id="station-title" tabindex="-1">' + esc(L(station.role)) + '</h3>' +
      '<p class="copy">' + esc(station.company) + '</p>' +
      (station.current ? '<p class="flag" data-tone="signal">' + esc(tr('Aktuelle Station', 'Current position')) + '</p>' : '') +
      '</div></header>' +
      '<div class="station-body">' +
      '<div class="insp-block"><p>' + esc(L(station.summary)) + '</p></div>' +
      '<div class="insp-block"><h4 class="label">' + esc(tr('Schwerpunkte', 'Highlights')) + '</h4>' + bulletList(station.highlights[lang]) + '</div>' +
      '<div class="insp-block"><h4 class="label">' + esc(tr('Technologien', 'Technologies')) + '</h4><ul class="tags">' + tags + '</ul>' +
      (domain
        ? '<p class="label">' + esc(tr('Markiert: Technologien aus dem Feld ', 'Marked: technologies from the area ') + L(domain.label)) + '</p>'
        : '') +
      '</div>';

    if (overlap.length) {
      html +=
        '<div class="insp-block"><h4 class="label">' + esc(tr('Gemeinsame Technologien mit anderen Stationen', 'Technologies shared with other stations')) + '</h4><ul class="overlap">' +
        overlap
          .map(function (entry) {
            return (
              '<li><button class="text-btn" type="button" data-act="station" data-id="' + entry.other.key + '">' + esc(entry.other.company) +
              '</button><span class="overlap-links">' + esc(entry.shared.join(', ')) + '</span></li>'
            );
          })
          .join('') +
        '</ul></div>';
    }
    if (cases.length) {
      html +=
        '<div class="insp-block"><h4 class="label">' + esc(tr('Case Studies mit denselben Technologien', 'Case studies with the same technologies')) + '</h4><div class="insp-links">' +
        cases
          .map(function (item) {
            return caseLink(item, sharedTech(item, station).join(', '));
          })
          .join('') +
        '</div></div>';
    }
    return (
      html +
      '<div class="insp-block no-print"><div class="btn-row"><a class="btn btn-small" href="#/atlas/trace/station/' + station.key + '">' +
      esc(tr('Im Atlas nachverfolgen', 'Trace in the atlas')) + '</a></div></div></div>'
    );
  }

  function cvPrintHtml() {
    var lang = state.lang;
    var r = D.record[lang];
    var linkedin = D.site.social.filter(function (profile) {
      return profile.id === 'linkedin';
    })[0];
    return (
      '<div class="cv-print">' +
      '<h1>' + esc(D.site.name) + '</h1>' +
      '<p>' + esc(L(D.site.jobTitle)) + '</p>' +
      '<p class="cv-contact"><span>' + esc(D.site.email) + '</span><span>' + esc(D.site.domain) + '</span>' +
      (linkedin ? '<span>' + esc(linkedin.href.replace(/^https:\/\/(www\.)?/, '')) + '</span>' : '') + '</p>' +
      '<h2>' + esc(tr('Profil', 'Profile')) + '</h2><p>' + esc(r.profile) + '</p><p>' + esc(r.technical) + '</p>' +
      '<h2>' + esc(tr('Berufserfahrung', 'Experience')) + '</h2>' +
      D.stations
        .map(function (station) {
          return (
            '<div class="cv-station"><p class="cv-period">' + esc(period(station)) + '<br />' + esc(station.location) + '</p><div>' +
            '<h3>' + esc(L(station.role) + ', ' + station.company) + '</h3><p>' + esc(L(station.summary)) + '</p><ul>' +
            station.highlights[lang]
              .map(function (text) {
                return '<li>' + esc(text) + '</li>';
              })
              .join('') +
            '</ul><p class="cv-tech">' + esc(station.technologies[lang].join(', ')) + '</p></div></div>'
          );
        })
        .join('') +
      '<h2>' + esc(tr('Kompetenzfelder', 'Skill areas')) + '</h2>' +
      D.clusters
        .map(function (cluster) {
          return '<p><strong>' + esc(cluster.title) + ':</strong> ' + esc(cluster.items.join(', ')) + '</p>';
        })
        .join('') +
      '<div class="cv-cols"><div><h2>' + esc(tr('Ausbildung & Qualifikationen', 'Education & qualifications')) + '</h2>' +
      D.education[lang]
        .map(function (entry) {
          return '<p><strong>' + esc(entry.title) + '</strong><br />' + esc(entry.institution + ', ' + entry.date) + '</p>';
        })
        .join('') +
      '</div><div><h2>' + esc(tr('Sprachen', 'Languages')) + '</h2>' +
      D.languages[lang]
        .map(function (entry) {
          return '<p>' + esc(entry.name + ': ' + entry.level) + '</p>';
        })
        .join('') +
      '<h2>' + esc(tr('Ehrenamt', 'Volunteering')) + '</h2><p>' + esc(r.volunteering) + '</p></div></div>' +
      '</div>'
    );
  }

  function renderRecord() {
    var lang = state.lang;
    var r = D.record[lang];
    var drk = D.images.drk;
    return (
      '<div class="wrap view view-record">' +
      '<div class="screen-only">' +
      noticeHtml() +
      viewHead(
        r.title,
        r.lede,
        '',
        '<div class="btn-row"><button class="btn btn-primary" type="button" data-act="print">' + esc(tr('CV drucken oder als PDF sichern', 'Print CV or save as PDF')) +
          '</button><a class="btn" href="#/contact">' + esc(tr('Direkt schreiben', 'Write to me')) + '</a></div>'
      ) +
      '<div class="record-intro">' +
      '<section class="story" aria-labelledby="story-title"><h2 class="label" id="story-title">' + esc(r.storyTitle) + '</h2>' + paras(r.story) + '</section>' +
      '<aside class="panel drk" aria-labelledby="drk-title">' +
      '<figure class="drk-photo"><img src="' + esc(drk.src) + '" alt="' + esc(r.drkAlt) + '" width="' + drk.width + '" height="' + drk.height +
      '" loading="lazy" decoding="async" /></figure>' +
      '<div class="drk-body"><p class="label">' + esc(r.drkLabel) + '</p><h2 class="h3" id="drk-title">' + esc(r.drkTitle) + '</h2>' +
      paras(r.drk, 'copy') +
      '<dl class="drk-facts">' +
      r.drkFacts
        .map(function (fact) {
          return '<div><dt>' + esc(fact.label) + '</dt><dd>' + esc(fact.value) + '</dd></div>';
        })
        .join('') +
      '</dl></div>' +
      '</aside>' +
      '</div>' +
      '<section class="section career" aria-labelledby="stations-title">' +
      '<div class="section-head"><h2 class="h2" id="stations-title">' + esc(r.stationsTitle) + '</h2>' +
      '<p class="copy">' + esc(r.stationsText) + '</p></div>' +
      chipsHtml() +
      '<div class="career-grid mt-4">' + timelineHtml() +
      '<section class="station panel" role="tabpanel" id="station-panel" aria-labelledby="tl-tab-' + state.career.station + '">' + stationPanelInner() + '</section>' +
      '</div></section>' +
      '<section class="section caps" aria-labelledby="skills-title">' +
      '<div class="section-head"><h2 class="h2" id="skills-title">' + esc(r.skillsTitle) + '</h2>' +
      '<p class="copy">' + esc(r.skillsText) + '</p></div>' +
      '<div class="cap-grid">' +
      D.clusters
        .map(function (cluster, index) {
          return (
            '<article class="panel cap"><p class="label">' + pad2(index + 1) + '</p><h3 class="h3">' + esc(cluster.title) + '</h3>' +
            '<p class="copy">' + esc(L(cluster.description)) + '</p>' + tagList(cluster.items) + '</article>'
          );
        })
        .join('') +
      '</div></section>' +
      '<section class="section" aria-labelledby="quals-title">' +
      '<div class="section-head"><h2 class="h2" id="quals-title">' + esc(r.qualsTitle) + '</h2></div>' +
      '<div class="qual-grid">' +
      '<div class="panel qual"><h3 class="label">' + esc(tr('Ausbildung & Qualifikationen', 'Education & qualifications')) + '</h3><ul class="rows">' +
      D.education[lang]
        .map(function (entry) {
          return '<li><p><strong>' + esc(entry.title) + '</strong></p><p class="copy">' + esc(entry.institution) + ' · ' + esc(entry.date) + '</p></li>';
        })
        .join('') +
      '</ul></div>' +
      '<div class="panel qual"><h3 class="label">' + esc(tr('Sprachen', 'Languages')) + '</h3><ul class="rows">' +
      D.languages[lang]
        .map(function (entry) {
          return '<li><p><strong>' + esc(entry.name) + '</strong></p><p class="copy">' + esc(entry.level) + '</p></li>';
        })
        .join('') +
      '</ul></div>' +
      '<div class="panel qual qual-print"><h3 class="label">' + esc(r.printTitle) + '</h3><p class="copy">' + esc(r.printText) + '</p>' +
      '<div class="btn-row"><button class="btn btn-primary" type="button" data-act="print">' + esc(tr('CV-Blatt öffnen', 'Open the CV sheet')) + '</button></div></div>' +
      '</div></section>' +
      '</div>' +
      cvPrintHtml() +
      '</div>'
    );
  }

  function updateCareer() {
    each(main.querySelectorAll('.tl-row'), function (row) {
      var key = row.getAttribute('data-station');
      var selected = key === state.career.station;
      row.hidden = !stationMatches(stationByKey[key], state.career.filter);
      row.setAttribute('aria-selected', String(selected));
      row.tabIndex = selected ? 0 : -1;
    });
    var panel = doc.getElementById('station-panel');
    panel.setAttribute('aria-labelledby', 'tl-tab-' + state.career.station);
    panel.innerHTML = stationPanelInner();
    doc.getElementById('tl-status').textContent = careerStatus();
  }

  function setCareerFilter(value) {
    if (value !== 'all' && !domainById(value)) return;
    state.career.filter = value;
    var visible = D.stations.filter(function (station) {
      return stationMatches(station, value);
    });
    var keep = visible.some(function (station) {
      return station.key === state.career.station;
    });
    if (!keep && visible.length) {
      state.career.station = visible[0].key;
      syncHash('#/record/' + state.career.station);
    }
    updateCareer();
    announce(careerStatus() + '.');
  }

  function selectStation(key, focus) {
    if (!stationByKey[key]) return;
    if (!stationMatches(stationByKey[key], state.career.filter)) {
      state.career.filter = 'all';
      var allChip = main.querySelector('input[name="career-filter"][value="all"]');
      if (allChip) allChip.checked = true;
    }
    state.career.station = key;
    syncHash('#/record/' + key);
    updateCareer();
    var target = focus === 'tab' ? doc.getElementById('tl-tab-' + key) : focus === 'title' ? doc.getElementById('station-title') : null;
    if (target) target.focus();
  }

  VIEWS.record = { render: renderRecord };

  /* ---------- Legal --------------------------------------------------------------- */

  function addressHtml(kind) {
    var address = D.site.address;
    var lines = [D.site.name, address.street, address.postalCode + ' ' + address.city];
    if (kind === 'full') lines.push(address.country);
    return '<address>' + lines.map(esc).join('<br />') + '</address>';
  }

  function renderLegal() {
    var page = D.legal[state.route.page][state.lang];
    var body = page.sections
      .map(function (section) {
        return (
          '<h2>' + esc(section.h) + '</h2>' +
          (section.p || [])
            .map(function (text) {
              return '<p>' + rich(text) + '</p>';
            })
            .join('') +
          (section.name ? '<p>' + esc(D.site.name) + '</p>' : '') +
          (section.address ? addressHtml(section.address) : '') +
          (section.contact
            ? '<p>' + esc(section.contact) + ': <a class="link" href="mailto:' + esc(D.site.email) + '">' + esc(D.site.email) + '</a></p>'
            : '')
        );
      })
      .join('');
    return (
      '<div class="wrap view">' + noticeHtml() +
      '<p class="notice no-print">' +
      esc(
        tr(
          'Diese Texte geben Impressum und Datenschutzerklärung der Website teddschreiner.de wieder. Der Prototyp selbst lädt keine Analyse-Skripte, sendet keine Formulardaten und speichert nur Farbschema und Sprache lokal im Browser.',
          'These texts reproduce the legal notice and privacy policy of the website teddschreiner.de. The prototype itself loads no analytics scripts, sends no form data and stores only colour scheme and language locally in the browser.'
        )
      ) +
      '</p>' +
      viewHead(page.title, page.description) +
      '<div class="prose">' + (page.lead ? '<p>' + rich(page.lead) + '</p>' : '') + body + '</div>' +
      '<div class="btn-row mt-10 no-print"><a class="btn" href="#/legal/' + (state.route.page === 'impressum' ? 'datenschutz' : 'impressum') + '">' +
      esc(state.route.page === 'impressum' ? tr('Datenschutzerklärung lesen', 'Read the privacy policy') : tr('Impressum lesen', 'Read the legal notice')) +
      '</a></div></div>'
    );
  }

  VIEWS.legal = { render: renderLegal };

  /* ---------- Visible confirmation and clipboard ---------------------------------- */

  var toast = null;
  var toastTimer = 0;

  /* The toast mirrors the live region for sighted visitors, so it stays out of the accessibility tree. */
  function notify(text) {
    announce(text);
    if (!toast) {
      toast = doc.createElement('div');
      toast.className = 'toast';
      toast.setAttribute('aria-hidden', 'true');
      doc.body.appendChild(toast);
    }
    toast.textContent = text;
    toast.setAttribute('data-shown', 'true');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.setAttribute('data-shown', 'false');
    }, 2800);
  }

  function copyText(text, done, failed) {
    function legacy() {
      var before = doc.activeElement;
      var area = doc.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.className = 'sr-only';
      doc.body.appendChild(area);
      area.select();
      var ok = false;
      try {
        ok = doc.execCommand('copy');
      } catch (error) {
        ok = false;
      }
      doc.body.removeChild(area);
      if (before && before.focus) before.focus({ preventScroll: true });
      if (ok) done();
      else failed();
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, legacy);
    else legacy();
  }

  function copyEmail() {
    copyText(
      D.site.email,
      function () {
        notify(tr('E-Mail-Adresse kopiert.', 'Email address copied.'));
      },
      function () {
        notify(tr('Kopieren ist in diesem Browser gesperrt. Adresse: ', 'Copying is blocked in this browser. Address: ') + D.site.email);
      }
    );
  }

  /* ---------- Contact ------------------------------------------------------------- */

  /* The draft as the topic and the two optional fields produce it. */
  function generatedDraft() {
    var c = state.contact;
    var topic = topicById[c.topic];
    var copy = D.contact.copy[state.lang];
    var context = c.context.trim();
    var name = c.name.trim();
    return {
      subject: L(topic.subject),
      body: copy.greeting + '\n\n' + L(topic.body).replace('{context}', context || L(topic.placeholder)) + '\n\n' + copy.closing + '\n' + (name || copy.namePlaceholder)
    };
  }

  /* A text the visitor edited by hand wins over the generated one until it is reset. */
  function currentDraft() {
    var draft = generatedDraft();
    if (state.contact.edited) draft.body = state.contact.body;
    return draft;
  }

  function draftStateText() {
    return state.contact.edited
      ? tr(
          'Von Hand bearbeitet: Thema und Felder ändern den Text nicht mehr.',
          'Edited by hand: topic and fields no longer change the text.'
        )
      : tr('Der Entwurf folgt Thema und Feldern.', 'The draft follows the topic and the fields.');
  }

  function renderContact() {
    var copy = D.contact.copy[state.lang];
    var c = state.contact;
    var draft = currentDraft();
    var topics = D.contact.topics
      .map(function (topic) {
        return (
          '<label class="topic"><input type="radio" name="contact-topic" value="' + topic.id + '"' + (topic.id === c.topic ? ' checked' : '') + ' />' +
          '<span class="topic-card"><span class="topic-title">' + esc(L(topic.label)) + '</span><span class="topic-hint">' + esc(L(topic.hint)) + '</span></span></label>'
        );
      })
      .join('');

    return (
      '<div class="wrap view view-contact">' + noticeHtml() + viewHead(copy.title, copy.lede) +
      '<div class="contact-grid">' +
      '<div class="composer-col">' +
      '<fieldset class="topics"><legend><span class="step-no" aria-hidden="true">01</span>' + esc(tr('Thema wählen', 'Pick a topic')) + '</legend>' +
      '<div class="topic-grid">' + topics + '</div></fieldset>' +
      '<section class="panel composer" aria-labelledby="draft-title">' +
      '<div class="composer-head"><h2 class="composer-title" id="draft-title"><span class="step-no" aria-hidden="true">02</span>' +
      esc(tr('Entwurf anpassen', 'Adjust the draft')) + '</h2>' +
      '<p class="composer-subject"><span class="label">' + esc(tr('Betreff', 'Subject')) + '</span><span id="draft-subject">' + esc(draft.subject) + '</span></p></div>' +
      '<div class="composer-fields">' +
      '<label class="field"><span class="label">' + esc(tr('Ihr Name (optional)', 'Your name (optional)')) + '</span>' +
      '<input class="input" type="text" id="c-name" data-contact="name" data-fk="c-name" autocomplete="name" value="' + esc(c.name) + '" /></label>' +
      '<label class="field"><span class="label">' + esc(tr('Worum geht es? (optional, ein Satz)', 'What is it about? (optional, one sentence)')) + '</span>' +
      '<input class="input" type="text" id="c-context" data-contact="context" data-fk="c-context" autocomplete="off" value="' + esc(c.context) + '" /></label>' +
      '</div>' +
      '<label class="field"><span class="label">' + esc(tr('Nachricht', 'Message')) + '</span>' +
      '<textarea class="input draft-area" id="c-body" data-contact="body" data-fk="c-body" rows="12" aria-describedby="draft-state">' + esc(draft.body) + '</textarea></label>' +
      '<p class="label" id="draft-state">' + esc(draftStateText()) + '</p>' +
      '<div class="btn-row">' +
      '<a class="btn btn-primary" id="draft-mail" href="' + esc(mailto(draft.subject, draft.body)) + '">' + esc(tr('Im Mailprogramm öffnen', 'Open in mail app')) + '</a>' +
      '<button class="btn" type="button" data-act="copy-draft" data-fk="copy-draft">' + esc(tr('Entwurf kopieren', 'Copy draft')) + '</button>' +
      '<button class="btn btn-quiet" type="button" data-act="reset-draft" id="draft-reset"' + (c.edited ? '' : ' hidden') + '>' +
      esc(tr('Entwurf zurücksetzen', 'Reset draft')) + '</button>' +
      '</div>' +
      '<p class="label">' +
      esc(
        tr(
          'Diese Seite sendet nichts. Die Nachricht geht erst raus, wenn Sie sie in Ihrem Mailprogramm abschicken.',
          'This page sends nothing. The message only goes out once you send it from your mail app.'
        )
      ) +
      '</p>' +
      '</section>' +
      '</div>' +
      '<aside class="panel channel" aria-labelledby="channel-title">' +
      '<div class="channel-block"><h2 class="h3" id="channel-title">' + esc(copy.directTitle) + '</h2><p class="copy">' + esc(copy.directText) + '</p>' +
      '<a class="channel-mail" href="mailto:' + esc(D.site.email) + '">' + esc(D.site.email) + '</a>' +
      '<div class="btn-row"><button class="btn btn-small" type="button" data-act="copy-email" data-fk="copy-email">' +
      esc(tr('Adresse kopieren', 'Copy address')) + '</button></div></div>' +
      '<div class="channel-block"><h3 class="label">' + esc(tr('Profile', 'Profiles')) + '</h3><ul class="profile-links">' +
      D.site.social
        .map(function (profile) {
          return (
            '<li><a href="' + esc(profile.href) + '" rel="noopener noreferrer"><span>' + esc(profile.label) + '</span><span class="label">' +
            esc(profile.href.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')) + '</span></a></li>'
          );
        })
        .join('') +
      '</ul></div>' +
      '<div class="channel-block"><p class="label"><a class="link" href="#/legal/datenschutz">' + esc(tr('Datenschutz', 'Privacy')) + '</a> · ' +
      '<a class="link" href="#/legal/impressum">' + esc(tr('Impressum', 'Legal notice')) + '</a></p></div>' +
      '</aside>' +
      '</div></div>'
    );
  }

  /* Writes the current draft into the composer; `keepArea` leaves the textarea the visitor is typing in alone. */
  function syncDraft(keepArea) {
    var draft = currentDraft();
    var area = doc.getElementById('c-body');
    if (!area) return;
    if (!keepArea && area.value !== draft.body) area.value = draft.body;
    doc.getElementById('draft-subject').textContent = draft.subject;
    doc.getElementById('draft-mail').href = mailto(draft.subject, draft.body);
    doc.getElementById('draft-state').textContent = draftStateText();
    doc.getElementById('draft-reset').hidden = !state.contact.edited;
  }

  function contactInput(el) {
    var key = el.getAttribute('data-contact');
    if (key === 'body') {
      state.contact.body = el.value;
      state.contact.edited = el.value !== generatedDraft().body;
      syncDraft(true);
    } else if (key === 'name' || key === 'context') {
      state.contact[key] = el.value;
      syncDraft(false);
    }
  }

  function setContactTopic(id) {
    if (!topicById[id]) return;
    state.contact.topic = id;
    syncHash('#/contact/' + id);
    syncDraft(false);
    announce(tr('Thema: ', 'Topic: ') + L(topicById[id].label) + '. ' + draftStateText());
  }

  function resetDraft() {
    state.contact.edited = false;
    state.contact.body = '';
    syncDraft(false);
    var area = doc.getElementById('c-body');
    if (area) area.focus();
    notify(tr('Entwurf zurückgesetzt.', 'Draft reset.'));
  }

  function copyDraft() {
    var draft = currentDraft();
    copyText(
      tr('Betreff: ', 'Subject: ') + draft.subject + '\n\n' + draft.body,
      function () {
        notify(tr('Entwurf kopiert.', 'Draft copied.'));
      },
      function () {
        var area = doc.getElementById('c-body');
        if (area) area.select();
        notify(
          tr(
            'Kopieren ist in diesem Browser gesperrt. Der Text ist markiert und lässt sich mit Strg+C kopieren.',
            'Copying is blocked in this browser. The text is selected and can be copied with Ctrl+C.'
          )
        );
      }
    );
  }

  VIEWS.contact = { render: renderContact };

  /* ---------- Command console ----------------------------------------------------- */

  var consoleEl = doc.getElementById('console');
  var consoleRt = { commands: [], items: [], active: 0 };

  function printCv() {
    if (state.route.view === 'record') {
      window.print();
      return;
    }
    state.printAfterRender = true;
    go('#/record');
  }

  function buildCommands() {
    var list = [];
    var active = tr('aktiv', 'active');
    var group = '';

    /* `name` is what the ranking compares with the query; it defaults to the visible label. */
    function add(label, hint, words, run, searchOnly, name) {
      list.push({ group: group, label: label, name: norm(name || label), hint: hint, text: norm(label + ' ' + hint + ' ' + words), run: run, searchOnly: !!searchOnly });
    }

    function jump(hash) {
      return function () {
        go(hash);
      };
    }

    group = tr('Ansichten', 'Views');
    navItems()
      .concat(footItems())
      .forEach(function (item) {
        add(tr(item.de, item.en), item.hintDe ? tr(item.hintDe, item.hintEn) : '', item.de + ' ' + item.en + ' ' + item.kw, jump(item.href));
      });

    group = tr('Aktionen', 'Actions');
    add(tr('Dunkles Farbschema', 'Dark colour scheme'), state.theme === 'dark' ? active : '', 'dark dunkel theme farbe nacht night', function () {
      setTheme('dark');
    });
    add(tr('Helles Farbschema', 'Light colour scheme'), state.theme === 'light' ? active : '', 'light hell theme farbe tag day', function () {
      setTheme('light');
    });
    add(tr('Farbschema dem System überlassen', 'Follow the system colour scheme'), state.theme === 'system' ? active : '', 'system auto theme farbe', function () {
      setTheme('system');
    });
    add('Deutsch', state.lang === 'de' ? active : '', 'sprache language german de', function () {
      setLang('de');
    });
    add('English', state.lang === 'en' ? active : '', 'sprache language englisch en', function () {
      setLang('en');
    });
    add(tr('CV drucken oder als PDF sichern', 'Print CV or save as PDF'), '', 'print drucken pdf lebenslauf resume', printCv);
    add(tr('E-Mail-Adresse kopieren', 'Copy email address'), D.site.email, 'mail kontakt contact copy kopieren', copyEmail);
    D.site.social.forEach(function (profile) {
      add(tr(profile.label + ' öffnen', 'Open ' + profile.label), tr('neuer Tab', 'new tab'), 'profil profile social', function () {
        window.open(profile.href, '_blank', 'noopener,noreferrer');
      });
    });

    group = 'Case Studies';
    D.cases.forEach(function (item) {
      add(L(item.title), item.category, item.title.de + ' ' + item.title.en + ' ' + item.technologies.en.join(' ') + ' projekt project', jump('#/cases/' + item.slug));
    });

    group = tr('Stationen', 'Stations');
    D.stations.forEach(function (station) {
      add(
        L(station.role) + ', ' + station.company,
        period(station),
        station.role.de + ' ' + station.role.en + ' ' + station.technologies.en.join(' ') + ' station cv werdegang record',
        jump('#/record/' + station.key)
      );
    });

    group = tr('Systematlas', 'Systems atlas');
    D.atlas.layers.forEach(function (layer, index) {
      add(tr('Ebene ', 'Layer ') + pad2(index + 1) + ': ' + L(layer.label), '', layer.label.de + ' ' + layer.label.en + ' ebene layer atlas', jump('#/atlas/layer/' + layer.id));
    });
    /* Eighteen nodes would bury the default list, so they only appear for a search term.
       They rank by the technology name alone, so typing "Ansible" puts that node first. */
    D.atlas.nodes.forEach(function (node) {
      add(
        tr('Knoten: ', 'Node: ') + nodeLabel(node),
        L(layerById[node.layer].label),
        node.match.join(' ') + ' knoten node technologie technology',
        jump('#/atlas/node/' + node.id),
        true,
        nodeLabel(node)
      );
    });

    group = tr('Kontakt nach Thema', 'Contact by topic');
    D.contact.topics.forEach(function (topic) {
      add(tr('Schreiben: ', 'Write: ') + L(topic.label), '', topic.label.de + ' ' + topic.label.en + ' kontakt contact mail thema topic', jump('#/contact/' + topic.id));
    });
    return list;
  }

  function consoleInput() {
    return doc.getElementById('console-input');
  }

  function setConsoleActive(index, fromPointer) {
    var input = consoleInput();
    var before = doc.getElementById('console-opt-' + consoleRt.active);
    var next = doc.getElementById('console-opt-' + index);
    if (before) before.setAttribute('aria-selected', 'false');
    consoleRt.active = index;
    if (!next) return;
    next.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', next.id);
    if (!fromPointer) next.scrollIntoView({ block: 'nearest' });
  }

  /* A name that matches the query outranks a match in the keywords only. Groups stay
     contiguous and move as a whole, so the first option is the most literal hit. */
  function rankCommands(items, tokens) {
    var phrase = tokens.join(' ');
    var groups = [];
    var byName = {};
    items.forEach(function (cmd) {
      var inName = tokens.every(function (token) {
        return cmd.name.indexOf(token) !== -1;
      });
      var rank = cmd.name.indexOf(phrase) === 0 ? 0 : inName ? 1 : 2;
      var bucket = byName[cmd.group];
      if (!bucket) {
        bucket = byName[cmd.group] = { best: rank, order: groups.length, entries: [] };
        groups.push(bucket);
      }
      bucket.best = Math.min(bucket.best, rank);
      bucket.entries.push({ cmd: cmd, rank: rank, order: bucket.entries.length });
    });
    groups.sort(function (a, b) {
      return a.best - b.best || a.order - b.order;
    });
    var ranked = [];
    groups.forEach(function (bucket) {
      bucket.entries.sort(function (a, b) {
        return a.rank - b.rank || a.order - b.order;
      });
      bucket.entries.forEach(function (entry) {
        ranked.push(entry.cmd);
      });
    });
    return ranked;
  }

  function renderConsoleList(typed) {
    var input = consoleInput();
    var list = doc.getElementById('console-list');
    var tokens = norm(input.value).split(/\s+/).filter(Boolean);
    var items = consoleRt.commands.filter(function (cmd) {
      if (!tokens.length) return !cmd.searchOnly;
      return tokens.every(function (token) {
        return cmd.text.indexOf(token) !== -1;
      });
    });
    if (tokens.length) items = rankCommands(items, tokens);
    consoleRt.items = items;
    consoleRt.active = 0;

    var html = '';
    var group = null;
    items.forEach(function (cmd, index) {
      if (cmd.group !== group) {
        if (group !== null) html += '</div>';
        group = cmd.group;
        html += '<div role="group" aria-labelledby="console-g-' + index + '"><p class="console-group label" id="console-g-' + index + '">' + esc(group) + '</p>';
      }
      html +=
        '<div class="console-opt" role="option" id="console-opt-' + index + '" data-index="' + index + '" aria-selected="' + (index === 0) + '"><span>' +
        esc(cmd.label) + '</span>' + (cmd.hint ? '<span class="label">' + esc(cmd.hint) + '</span>' : '') + '</div>';
    });
    if (group !== null) html += '</div>';

    list.innerHTML = items.length
      ? html
      : '<p class="console-empty">' +
        esc(
          tr(
            'Kein Treffer für ' + quote(input.value.trim()) + '. Begriffe wie Atlas, Ansible, CV oder Kontakt führen weiter.',
            'No match for ' + quote(input.value.trim()) + '. Terms like atlas, Ansible, CV or contact lead somewhere.'
          )
        ) +
        '</p>';
    list.scrollTop = 0;
    setOrRemove(input, 'aria-activedescendant', items.length ? 'console-opt-0' : '');
    if (typed) announce(items.length ? plural(items.length, 'Treffer', 'Treffer', 'result', 'results') + '.' : tr('Kein Treffer.', 'No match.'));
  }

  function openConsole() {
    if (consoleEl.open) return;
    if (typeof consoleEl.showModal !== 'function') {
      notify(tr('Dieser Browser unterstützt die Befehlskonsole nicht.', 'This browser does not support the command console.'));
      return;
    }
    consoleRt.commands = buildCommands();
    consoleEl.innerHTML =
      '<h1 class="sr-only" id="console-title">' + esc(tr('Befehlskonsole', 'Command console')) + '</h1>' +
      '<div class="console-head">' + icon('search') +
      '<input class="console-input" id="console-input" type="text" role="combobox" aria-expanded="true" aria-controls="console-list" aria-autocomplete="list" ' +
      'aria-labelledby="console-title" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' +
      esc(tr('Ansicht, Technologie oder Befehl eingeben', 'Type a view, technology or command')) + '" autofocus />' +
      '<form method="dialog"><button class="btn btn-small btn-quiet" type="submit">' + esc(tr('Schließen', 'Close')) + '</button></form>' +
      '</div>' +
      '<div class="console-list" id="console-list" role="listbox" aria-labelledby="console-title"></div>' +
      '<div class="console-foot" aria-hidden="true">' +
      '<span><kbd class="kbd">↑</kbd><kbd class="kbd">↓</kbd>' + esc(tr('wählen', 'select')) + '</span>' +
      '<span><kbd class="kbd">Enter</kbd>' + esc(tr('ausführen', 'run')) + '</span>' +
      '<span><kbd class="kbd">Esc</kbd>' + esc(tr('schließen', 'close')) + '</span>' +
      '<span>' + esc(tr('Suchbegriffe finden auch Atlas-Knoten', 'Search terms also find atlas nodes')) + '</span>' +
      '</div>';
    renderConsoleList(false);
    consoleEl.showModal();
  }

  /* The dialog closes first, so the browser hands focus back before the command moves it on. */
  function runCommand(cmd) {
    if (!cmd) return;
    consoleEl.close();
    cmd.run();
  }

  consoleEl.addEventListener('input', function (event) {
    if (event.target.id === 'console-input') renderConsoleList(true);
  });

  consoleEl.addEventListener('keydown', function (event) {
    if (event.target.id !== 'console-input' || event.isComposing) return;
    var count = consoleRt.items.length;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (count) setConsoleActive((consoleRt.active + (event.key === 'ArrowDown' ? 1 : count - 1)) % count, false);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      runCommand(consoleRt.items[consoleRt.active]);
    }
  });

  consoleEl.addEventListener('pointermove', function (event) {
    var option = event.target.closest ? event.target.closest('.console-opt') : null;
    if (!option) return;
    var index = Number(option.getAttribute('data-index'));
    if (index !== consoleRt.active) setConsoleActive(index, true);
  });

  /* closedby="any" closes on a click outside where supported; elsewhere the same behaviour is rebuilt by hand. */
  if (window.HTMLDialogElement && !('closedBy' in window.HTMLDialogElement.prototype)) {
    var pressedOutside = false;
    var isOutside = function (event) {
      var rect = consoleEl.getBoundingClientRect();
      return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    };
    consoleEl.addEventListener('pointerdown', function (event) {
      pressedOutside = event.target === consoleEl && isOutside(event);
    });
    consoleEl.addEventListener('pointerup', function (event) {
      if (pressedOutside && event.target === consoleEl && isOutside(event)) consoleEl.close();
      pressedOutside = false;
    });
  }

  /* ---------- Events and start ---------------------------------------------------- */

  function activateTab(tab, focus) {
    if (tab.hasAttribute('data-station')) selectStation(tab.getAttribute('data-station'), focus ? 'tab' : '');
  }

  function isEditable(el) {
    return !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  }

  doc.addEventListener('click', function (event) {
    var target = event.target;
    if (!target.closest) return;

    /* The skip link targets #main, which is not a route; it moves focus without touching the address. */
    if (target.closest('[data-skip]')) {
      event.preventDefault();
      main.focus();
      return;
    }

    var option = target.closest('.console-opt');
    if (option) {
      runCommand(consoleRt.items[Number(option.getAttribute('data-index'))]);
      return;
    }

    var tab = target.closest('[role="tab"]');
    if (tab && main.contains(tab)) {
      activateTab(tab, true);
      return;
    }

    var el = target.closest('[data-act]');
    if (!el) return;
    switch (el.getAttribute('data-act')) {
      case 'console':
        openConsole();
        break;
      case 'lang':
        setLang(el.getAttribute('data-lang'));
        break;
      case 'theme':
        setTheme(isDark() ? 'light' : 'dark');
        break;
      case 'print':
        window.print();
        break;
      case 'pin':
        pinFromControl(el);
        break;
      case 'unpin':
        atlasUnpin();
        break;
      case 'trace-clear':
        atlasSetTrace('');
        doc.querySelector('#atlas-filter input[value=""]').focus();
        break;
      case 'evidence':
        showEvidence();
        break;
      case 'station':
        selectStation(el.getAttribute('data-id'), 'title');
        break;
      case 'copy-draft':
        copyDraft();
        break;
      case 'reset-draft':
        resetDraft();
        break;
      case 'copy-email':
        copyEmail();
        break;
      default:
        break;
    }
  });

  main.addEventListener('change', function (event) {
    var target = event.target;
    if (target.name === 'career-filter') setCareerFilter(target.value);
    else if (target.name === 'contact-topic') setContactTopic(target.value);
  });

  main.addEventListener('input', function (event) {
    if (event.target.hasAttribute && event.target.hasAttribute('data-contact')) contactInput(event.target);
  });

  /* Tab lists: arrow keys move and select in one step, Home and End jump to the ends. */
  main.addEventListener('keydown', function (event) {
    var tab = event.target.closest ? event.target.closest('[role="tab"]') : null;
    if (!tab) return;
    var list = tab.closest('[role="tablist"]');
    var vertical = list.getAttribute('aria-orientation') === 'vertical';
    var tabs = Array.prototype.filter.call(list.querySelectorAll('[role="tab"]'), function (el) {
      return !el.hidden;
    });
    var index = tabs.indexOf(tab);
    var next = -1;
    if (event.key === (vertical ? 'ArrowDown' : 'ArrowRight')) next = (index + 1) % tabs.length;
    else if (event.key === (vertical ? 'ArrowUp' : 'ArrowLeft')) next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    if (next === -1) return;
    event.preventDefault();
    activateTab(tabs[next], true);
  });

  doc.addEventListener('keydown', function (event) {
    /* Autofill can dispatch keydown without a key. */
    var key = event.key || '';
    if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && key.toLowerCase() === 'k') {
      event.preventDefault();
      if (consoleEl.open) consoleEl.close();
      else openConsole();
      return;
    }
    if (key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !consoleEl.open && !isEditable(event.target)) {
      event.preventDefault();
      openConsole();
      return;
    }
    /* Escape anywhere inside the atlas clears a pin or active source filter. */
    if (key === 'Escape' && atlasRt) {
      var atlasSec = doc.getElementById('atlas');
      if (atlasSec && atlasSec.contains(event.target)) {
        if (state.atlas.pinned) atlasUnpin();
        else if (state.atlas.trace) atlasSetTrace('');
      }
    }
  });

  doc.documentElement.lang = state.lang;
  renderChrome();
  applyTheme();
  applyRoute(true);
  window.addEventListener('hashchange', function () {
    applyRoute(false);
  });
})();
