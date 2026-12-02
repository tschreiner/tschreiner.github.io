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
    atlas: { pinned: null, hover: null, focus: null, trace: '' },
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
    state.lang = lang;
    writeStore(LS.lang, lang);
    doc.documentElement.lang = lang;
    renderChrome();
    renderView();
    updateNav();
    setTitle();
    applyTheme();
    var back = focusKey ? doc.querySelector('[data-fk="' + focusKey + '"]') : null;
    if (back) {
      back.focus();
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
      state.atlas.hover = null;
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
      atlasSyncControls();
      atlasApplyState();
    } else {
      renderView();
    }
    updateNav();
    var title = setTitle();

    var target = main.querySelector(focusTargetFor(route)) || main.querySelector('#page-title');
    if (target) {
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

  function atlasSection(h) {
    var evidenced = D.atlas.nodes.filter(nodeHasEvidence).length;
    var options =
      '<option value="">' + esc(tr('Keine Quelle gewählt', 'No source selected')) + '</option>' +
      '<optgroup label="Case Studies">' +
      D.cases
        .map(function (item) {
          return '<option value="case:' + item.slug + '">' + esc(L(item.title)) + '</option>';
        })
        .join('') +
      '</optgroup><optgroup label="' + esc(tr('CV-Stationen', 'CV stations')) + '">' +
      D.stations
        .map(function (station) {
          return '<option value="station:' + station.key + '">' + esc(station.company) + '</option>';
        })
        .join('') +
      '</optgroup>';

    return (
      '<section class="section atlas" id="atlas" aria-labelledby="atlas-title">' +
      '<div class="section-head">' +
      '<h2 class="h2" id="atlas-title" tabindex="-1">' + esc(h.mapTitle) + '</h2>' +
      '<p class="copy">' + esc(h.mapText) + '</p>' +
      '</div>' +
      '<div class="atlas-tools">' +
      '<div class="field-inline"><label class="label" for="atlas-trace">' +
      esc(tr('Quelle im Atlas nachverfolgen', 'Trace a source in the atlas')) + '</label>' +
      '<select class="select" id="atlas-trace">' + options + '</select></div>' +
      '<ul class="legend" aria-label="' + esc(tr('Legende', 'Legend')) + '">' +
      '<li class="legend-item"><span class="legend-line" data-kind="up"></span>' + esc(tr('vorgelagert', 'upstream')) + '</li>' +
      '<li class="legend-item"><span class="legend-line"></span>' + esc(tr('nachgelagert', 'downstream')) + '</li>' +
      '<li class="legend-item"><span class="legend-dot"></span>' + esc(tr('in CV oder Case Study genannt', 'named in CV or case study')) + '</li>' +
      '<li class="legend-item"><span class="legend-dot" data-kind="hollow"></span>' + esc(tr('nur im Kompetenzprofil', 'skill profile only')) + '</li>' +
      '</ul>' +
      '</div>' +
      '<div class="atlas-grid">' +
      '<div class="atlas-canvas well">' +
      '<svg class="atlas-svg" id="atlas-svg" role="group" aria-labelledby="atlas-title" aria-describedby="atlas-help"></svg>' +
      '<p class="sr-only" id="atlas-help">' +
      esc(
        tr(
          'Interaktives Diagramm mit fünf Ebenen. Pfeiltasten bewegen den Fokus zwischen Knoten und Ebenen, Enter oder Leertaste fixiert die Auswahl, Escape löst sie. Der Inspektor daneben zeigt Details und Links. Alle Verbindungen stehen zusätzlich in der Tabelle unter dem Diagramm.',
          'Interactive diagram with five layers. Arrow keys move focus between nodes and layers, Enter or Space pins the selection, Escape clears it. The inspector next to it shows details and links. All connections are also listed in the table below the diagram.'
        )
      ) +
      '</p>' +
      '</div>' +
      '<aside class="inspector panel" id="atlas-inspector" aria-label="' + esc(tr('Inspektor', 'Inspector')) + '"></aside>' +
      '</div>' +
      '<p class="atlas-hint" aria-hidden="true">' +
      '<span class="keys"><kbd class="kbd">←</kbd><kbd class="kbd">→</kbd><kbd class="kbd">↑</kbd><kbd class="kbd">↓</kbd></span>' +
      '<span>' + esc(tr('bewegen', 'move')) + '</span>' +
      '<kbd class="kbd">Enter</kbd><span>' + esc(tr('fixieren', 'pin')) + '</span>' +
      '<kbd class="kbd">Esc</kbd><span>' + esc(tr('lösen', 'clear')) + '</span>' +
      '<span>' +
      esc(
        tr(
          D.atlas.layers.length + ' Ebenen, ' + D.atlas.nodes.length + ' Knoten, davon ' + evidenced + ' in CV oder Case Studies genannt, ' +
            D.atlas.edges.length + ' belegte Verbindungen',
          D.atlas.layers.length + ' layers, ' + D.atlas.nodes.length + ' nodes, ' + evidenced + ' of them named in CV or case studies, ' +
            D.atlas.edges.length + ' evidenced connections'
        )
      ) +
      '</span></p>' +
      evidenceTable() +
      '<p class="notice mt-4">' +
      esc(
        tr(
          'Der Atlas zeigt Arbeitsfelder und Technologien aus Kompetenzprofil, CV und Case Studies. Eine Verbindung erscheint nur, wenn eine CV-Station oder Case Study beide Technologien in einer Aussage nennt. Er bildet keine reale Produktionsarchitektur ab.',
          'The atlas shows work areas and technologies from the skill profile, CV and case studies. A connection only appears when a CV station or case study names both technologies in one statement. It does not depict a real production architecture.'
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
      .map(function (edge) {
        return (
          '<tr><td>' + esc(nodeLabel(nodeById[edge.from])) + '</td><td>' + esc(nodeLabel(nodeById[edge.to])) +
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

  /* ---------- Atlas: layout ------------------------------------------------------- */

  var atlasRt = null;
  var atlasDrawQueued = false;

  function sameItem(a, b) {
    return !!a && !!b && a.type === b.type && a.id === b.id;
  }

  function atlasCurrent() {
    return state.atlas.hover || state.atlas.focus || state.atlas.pinned;
  }

  function permute(arr, n, visit) {
    if (n >= arr.length - 1) {
      visit(arr);
      return;
    }
    for (var i = n; i < arr.length; i += 1) {
      var a = arr[n];
      arr[n] = arr[i];
      arr[i] = a;
      permute(arr, n + 1, visit);
      arr[i] = arr[n];
      arr[n] = a;
    }
  }

  /* Lane order with the fewest line crossings; exhaustive, because a lane group holds a handful of lines. */
  function bestOrder(list, cost) {
    if (list.length < 2 || list.length > 6) return list.slice();
    var best = list.slice();
    var bestCost = Infinity;
    permute(list.slice(), 0, function (perm) {
      var total = 0;
      for (var i = 0; i < perm.length; i += 1) {
        for (var j = i + 1; j < perm.length; j += 1) total += cost(perm[i], perm[j]);
      }
      if (total < bestCost) {
        bestCost = total;
        best = perm.slice();
      }
    });
    return best;
  }

  /* Horizontal lanes: `p` runs above `q`. A line enters a lane from above at `a` and leaves it downwards at `b`. */
  function channelCost(p, q) {
    return (q.a > p.lo && q.a < p.hi ? 1 : 0) + (p.b > q.lo && p.b < q.hi ? 1 : 0);
  }

  function within(channel, seg) {
    if (channel > seg.top && channel < seg.bot) return 1;
    return channel === seg.top || channel === seg.bot ? 0.5 : 0;
  }

  /* Vertical lanes: `p` runs left of `q`. */
  function corridorCost(p, q) {
    return (
      (p.entry === 'R' ? within(p.top, q) : 0) +
      (p.exit === 'R' ? within(p.bot, q) : 0) +
      (q.entry === 'L' ? within(q.top, p) : 0) +
      (q.exit === 'L' ? within(q.bot, p) : 0)
    );
  }

  function roundedPath(points, radius) {
    var pts = points.filter(function (point, index) {
      return index === 0 || point[0] !== points[index - 1][0] || point[1] !== points[index - 1][1];
    });
    var d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 1; i < pts.length - 1; i += 1) {
      var p0 = pts[i - 1];
      var p1 = pts[i];
      var p2 = pts[i + 1];
      var d1 = Math.abs(p1[0] - p0[0]) + Math.abs(p1[1] - p0[1]);
      var d2 = Math.abs(p2[0] - p1[0]) + Math.abs(p2[1] - p1[1]);
      var r = Math.min(radius, d1 / 2, d2 / 2);
      var ax = p1[0] - Math.sign(p1[0] - p0[0]) * r;
      var ay = p1[1] - Math.sign(p1[1] - p0[1]) * r;
      var bx = p1[0] + Math.sign(p2[0] - p1[0]) * r;
      var by = p1[1] + Math.sign(p2[1] - p1[1]) * r;
      d += 'L' + ax + ' ' + ay + 'Q' + p1[0] + ' ' + p1[1] + ' ' + bx + ' ' + by;
    }
    var last = pts[pts.length - 1];
    return d + 'L' + last[0] + ' ' + last[1];
  }

  /*
   * Geometry for a given pixel width. Five columns keep each technology in its own
   * column; narrower canvases wrap a layer into rows of three or two. Lines are routed
   * at right angles: out of the bottom of a node, along a lane between the rows, down a
   * gutter between the columns and into the top of the target.
   */
  function atlasLayout(W) {
    var A = D.atlas;
    var mx = 24;
    var aw = W - mx * 2;
    var cols = aw / 5 >= 132 ? 5 : aw / 3 >= 132 ? 3 : 2;
    var cp = aw / cols;
    var nw = Math.min(Math.round(cp - (cols === 5 ? 18 : 22)), 158);
    var nh = 42;
    var headH = 30;
    var rowGap = 32;
    var bandGap = 40;
    var bandPad = 12;
    var pos = {};
    var rows = [];
    var bands = [];
    var y = 0.5;

    A.layers.forEach(function (layer, layerPos) {
      var list = nodesByLayer[layer.id];
      var groups = [];
      if (cols === 5) groups.push(list);
      else for (var i = 0; i < list.length; i += cols) groups.push(list.slice(i, i + cols));
      var top = y;
      var rowY = top + headH;
      var firstRow = rows.length;
      groups.forEach(function (group, groupPos) {
        var row = { index: rows.length, band: layerPos, first: groupPos === 0, top: rowY, bottom: rowY + nh, nodes: [] };
        group.forEach(function (node, nodePos) {
          var col = cols === 5 ? node.col : nodePos;
          var x = Math.round(mx + col * cp + (cp - nw) / 2);
          pos[node.id] = { id: node.id, x: x, y: rowY, w: nw, h: nh, cx: x + nw / 2, row: row.index, col: col };
          row.nodes.push(node.id);
        });
        rows.push(row);
        rowY += nh + rowGap;
      });
      var bottom = rowY - rowGap + bandPad;
      bands.push({ id: layer.id, top: top, bottom: bottom, firstRow: firstRow });
      y = bottom + bandGap;
    });

    var corr = [];
    for (var k = 0; k <= cols; k += 1) corr.push(k === 0 ? 9 : k === cols ? W - 9 : mx + k * cp);

    var recs = [];
    var load = corr.map(function () {
      return 0;
    });
    var outgoing = {};
    var incoming = {};

    A.edges.forEach(function (edge, index) {
      var a = pos[edge.from];
      var b = pos[edge.to];
      var rec = { i: index, edge: edge, a: a, b: b, peer: !!edge.peer || b.row <= a.row };
      recs.push(rec);
      if (rec.peer) return;
      rec.span = b.row - a.row;
      if (rec.span > 1) {
        var best = 0;
        var bestCost = Infinity;
        corr.forEach(function (x, corridor) {
          var cost = Math.abs(a.cx - x) + Math.abs(b.cx - x) + load[corridor] * 36;
          if (cost < bestCost - 0.5) {
            bestCost = cost;
            best = corridor;
          }
        });
        rec.k = best;
        load[best] += 1;
      }
      (outgoing[edge.from] = outgoing[edge.from] || []).push(rec);
      (incoming[edge.to] = incoming[edge.to] || []).push(rec);
    });

    corr.forEach(function (x, corridor) {
      var list = recs.filter(function (rec) {
        return rec.k === corridor;
      });
      if (!list.length) return;
      list.forEach(function (rec) {
        rec.top = rec.a.row;
        rec.bot = rec.b.row - 1;
        rec.entry = rec.a.cx < x ? 'L' : 'R';
        rec.exit = rec.b.cx < x ? 'L' : 'R';
      });
      var order = bestOrder(list, corridorCost);
      var room = corridor === 0 || corridor === cols ? 10 : cp - nw - 8;
      var step = order.length > 1 ? Math.min(5, room / (order.length - 1)) : 0;
      order.forEach(function (rec, n) {
        rec.vx = Math.round((x + (n - (order.length - 1) / 2) * step) * 2) / 2;
      });
    });

    function spread(list, node, key) {
      list.sort(function (p, q) {
        return p[key] - q[key] || p.i - q.i;
      });
      var n = list.length;
      var step = n > 1 ? Math.min(16, (node.w - 34) / (n - 1)) : 0;
      return list.map(function (rec, index) {
        return Math.round(node.cx + (index - (n - 1) / 2) * step);
      });
    }

    Object.keys(outgoing).forEach(function (id) {
      var list = outgoing[id];
      list.forEach(function (rec) {
        rec.sortOut = rec.span > 1 ? rec.vx : rec.b.cx;
      });
      var xs = spread(list, pos[id], 'sortOut');
      list.forEach(function (rec, index) {
        rec.x1 = xs[index];
      });
    });

    Object.keys(incoming).forEach(function (id) {
      var list = incoming[id];
      list.forEach(function (rec) {
        rec.sortIn = rec.span > 1 ? rec.vx : rec.a.cx;
      });
      var xs = spread(list, pos[id], 'sortIn');
      list.forEach(function (rec, index) {
        rec.x2 = xs[index];
      });
    });

    /* A line between neighbouring rows that is almost vertical becomes exactly vertical. */
    recs.forEach(function (rec) {
      if (rec.peer || rec.span !== 1) return;
      var gap = Math.abs(rec.x1 - rec.x2);
      if (gap === 0 || gap > 20) return;
      if (incoming[rec.edge.to].length === 1) rec.x2 = rec.x1;
      else if (outgoing[rec.edge.from].length === 1) rec.x1 = rec.x2;
      else if (gap <= 12) rec.x1 = rec.x2 = Math.round((rec.x1 + rec.x2) / 2);
    });

    var chans = rows.map(function () {
      return [];
    });
    recs.forEach(function (rec) {
      if (rec.peer) return;
      if (rec.span === 1) {
        if (Math.abs(rec.x1 - rec.x2) >= 1) {
          rec.s1 = { a: rec.x1, b: rec.x2 };
          chans[rec.a.row].push(rec.s1);
        }
      } else {
        rec.s1 = { a: rec.x1, b: rec.vx };
        rec.s2 = { a: rec.vx, b: rec.x2 };
        chans[rec.a.row].push(rec.s1);
        chans[rec.b.row - 1].push(rec.s2);
      }
    });

    chans.forEach(function (list, g) {
      if (!list.length) return;
      list.forEach(function (seg) {
        seg.lo = Math.min(seg.a, seg.b);
        seg.hi = Math.max(seg.a, seg.b);
      });
      var order = bestOrder(list, channelCost);
      var next = rows[g + 1];
      var zoneTop = next.first ? bands[rows[g].band].bottom + 10 : rows[g].bottom + 9;
      var zoneBottom = next.first ? bands[next.band].top - 8 : next.top - 12;
      var step = order.length > 1 ? Math.min(6, (zoneBottom - zoneTop) / (order.length - 1)) : 0;
      var mid = (zoneTop + zoneBottom) / 2;
      order.forEach(function (seg, n) {
        seg.y = Math.round((mid + (n - (order.length - 1) / 2) * step) * 2) / 2;
      });
    });

    recs.forEach(function (rec) {
      var a = rec.a;
      var b = rec.b;
      if (rec.peer) {
        var left = a.x < b.x ? a : b;
        var right = a.x < b.x ? b : a;
        var py = left.y + left.h / 2;
        if (left.row === right.row) rec.d = 'M' + (left.x + left.w) + ' ' + py + 'H' + right.x;
        else rec.d = 'M' + left.cx + ' ' + (left.y + left.h) + 'L' + right.cx + ' ' + right.y;
        rec.head = '';
        return;
      }
      var pts = [[rec.x1, a.y + a.h]];
      if (rec.span === 1) {
        if (rec.s1) pts.push([rec.x1, rec.s1.y], [rec.x2, rec.s1.y]);
      } else {
        pts.push([rec.x1, rec.s1.y], [rec.vx, rec.s1.y], [rec.vx, rec.s2.y], [rec.x2, rec.s2.y]);
      }
      pts.push([rec.x2, b.y - 6.5]);
      rec.d = roundedPath(pts, 6);
      rec.head = 'M' + (rec.x2 - 4) + ' ' + (b.y - 7.5) + 'h8L' + rec.x2 + ' ' + (b.y - 0.5) + 'z';
    });

    return { W: W, height: Math.ceil(y - bandGap + 1), cols: cols, nw: nw, nh: nh, pos: pos, rows: rows, bands: bands, edges: recs };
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
    text += nodeHasEvidence(node)
      ? tr('In CV oder Case Study genannt.', 'Named in CV or case study.')
      : tr('Nur im Kompetenzprofil geführt.', 'Listed in the skill profile only.');
    return text;
  }

  function atlasMarkup(lay) {
    var A = D.atlas;
    var out = '';

    lay.bands.forEach(function (band, index) {
      out +=
        '<rect class="a-band" data-band="' + band.id + '" x="0.5" y="' + band.top + '" width="' + (lay.W - 1) + '" height="' +
        (band.bottom - band.top) + '" rx="5"/>';
      /* The notch under a band marks the direction of flow into the next layer. */
      if (index < lay.bands.length - 1) out += '<path class="a-flow-head" data-band="' + band.id + '" d="M28 ' + band.bottom + 'h12l-6 6z"/>';
    });

    out += '<g class="a-edges" aria-hidden="true">';
    lay.edges.forEach(function (rec) {
      out +=
        '<g class="a-edge" data-edge="' + rec.i + '"' + (rec.edge.peer ? ' data-peer="true"' : '') + '><path class="a-line" d="' + rec.d + '"/>' +
        (rec.head ? '<path class="a-head" d="' + rec.head + '"/>' : '') + '</g>';
    });
    out += '</g>';

    A.layers.forEach(function (layer, index) {
      var band = lay.bands[index];
      var label = L(layer.label);
      var width = Math.min(Math.round(39 + label.length * 7.4), lay.W - 32);
      out +=
        '<g class="a-layer" role="button" tabindex="-1" data-layer="' + layer.id + '" aria-pressed="false" aria-label="' +
        esc(tr('Ebene', 'Layer') + ' ' + pad2(index + 1) + ': ' + label + ', ' + plural(nodesByLayer[layer.id].length, 'Knoten', 'Knoten', 'node', 'nodes')) + '">' +
        '<rect class="a-focus" x="13" y="' + (band.top + 2.5) + '" width="' + (width + 6) + '" height="26" rx="5"/>' +
        '<rect class="a-layer-plate" x="16" y="' + (band.top + 5.5) + '" width="' + width + '" height="20" rx="3"/>' +
        '<rect class="a-layer-hit" x="16" y="' + (band.top + 5.5) + '" width="' + width + '" height="20" rx="3"/>' +
        '<text class="a-layer-idx" x="23" y="' + (band.top + 19.5) + '">' + pad2(index + 1) + '</text>' +
        '<text class="a-layer-label" x="45" y="' + (band.top + 19.5) + '">' + esc(label) + '</text>' +
        '</g>';
    });

    A.nodes.forEach(function (node) {
      var p = lay.pos[node.id];
      var tx = p.x + 20;
      var text = node.label2
        ? '<text class="a-text" x="' + tx + '" y="' + (p.y + 17.5) + '">' + esc(node.label) + '</text>' +
          '<text class="a-text" x="' + tx + '" y="' + (p.y + 32.5) + '">' + esc(node.label2) + '</text>'
        : '<text class="a-text" x="' + tx + '" y="' + (p.y + p.h / 2 + 4.5) + '">' + esc(node.label) + '</text>';
      out +=
        '<g class="a-node" role="button" tabindex="-1" data-node="' + node.id + '" data-evidence="' + nodeHasEvidence(node) +
        '" aria-pressed="false" aria-label="' + esc(nodeAria(node)) + '">' +
        '<rect class="a-focus" x="' + (p.x - 3) + '" y="' + (p.y - 3) + '" width="' + (p.w + 6) + '" height="' + (p.h + 6) + '" rx="6"/>' +
        '<rect class="a-box" x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" rx="4"/>' +
        '<path class="a-pin" d="M' + (p.x + p.w - 11) + ' ' + p.y + 'h7a4 4 0 0 1 4 4v7z"/>' +
        '<circle class="a-led" cx="' + (p.x + 10.5) + '" cy="' + (p.y + p.h / 2) + '" r="3"/>' +
        text +
        '<text class="a-mark" x="' + (p.x + p.w - 6) + '" y="' + (p.y + 12.5) + '" text-anchor="end"></text>' +
        '</g>';
    });

    return out;
  }

  /* Text widths differ between system fonts, so labels are measured and fitted after drawing. */
  function fitAtlasText() {
    var rt = atlasRt;
    var lay = rt.layout;
    var max = lay.nw - 28;
    each(rt.svg.querySelectorAll('.a-text'), function (text) {
      if (text.getComputedTextLength() > max) {
        text.setAttribute('textLength', max);
        text.setAttribute('lengthAdjust', 'spacingAndGlyphs');
      }
    });
    each(rt.svg.querySelectorAll('.a-layer'), function (group) {
      var length = group.querySelector('.a-layer-label').getComputedTextLength();
      if (!length) return;
      var width = Math.min(Math.ceil(39 + length), lay.W - 32);
      group.querySelector('.a-layer-plate').setAttribute('width', width);
      group.querySelector('.a-layer-hit').setAttribute('width', width);
      group.querySelector('.a-focus').setAttribute('width', width + 6);
    });
  }

  function atlasElement(item) {
    return atlasRt ? atlasRt.svg.querySelector('[data-' + item.type + '="' + item.id + '"]') : null;
  }

  function atlasItemOf(target) {
    var el = target && target.closest ? target.closest('.a-node, .a-layer') : null;
    if (!el) return null;
    return el.hasAttribute('data-node')
      ? { type: 'node', id: el.getAttribute('data-node'), el: el }
      : { type: 'layer', id: el.getAttribute('data-layer'), el: el };
  }

  function drawAtlas() {
    var rt = atlasRt;
    if (!rt) return;
    var W = Math.floor(rt.canvas.clientWidth - 16);
    if (W < 240 || W === rt.width) return;
    rt.width = W;
    var keep = rt.svg.contains(doc.activeElement) ? atlasItemOf(doc.activeElement) : null;
    var lay = atlasLayout(W);
    rt.layout = lay;
    rt.svg.setAttribute('viewBox', '0 0 ' + W + ' ' + lay.height);
    rt.svg.setAttribute('width', W);
    rt.svg.setAttribute('height', lay.height);
    rt.svg.setAttribute('data-compact', String(lay.cols < 5));
    rt.svg.innerHTML = atlasMarkup(lay);
    fitAtlasText();
    atlasApplyState();
    if (keep) {
      var again = atlasElement(keep);
      if (again) again.focus({ preventScroll: true });
    }
  }

  function queueAtlasDraw() {
    if (atlasDrawQueued) return;
    atlasDrawQueued = true;
    window.requestAnimationFrame(function () {
      atlasDrawQueued = false;
      drawAtlas();
    });
  }

  /* ---------- Atlas: state and inspector ------------------------------------------ */

  function traceSet() {
    var parts = state.atlas.trace.split(':');
    var kind = parts[0];
    var id = parts[1];
    var source = kind === 'case' ? caseBySlug[id] : stationByKey[id];
    var keys = source ? techKeys(source) : [];
    var nodes = [];
    D.atlas.nodes.forEach(function (node) {
      if (intersects(nodeKeys(node), keys)) nodes.push(node.id);
    });
    var edges = [];
    D.atlas.edges.forEach(function (edge, index) {
      var named = edge.evidence.some(function (ev) {
        return ev.kind === kind && ev.id === id;
      });
      if (named) edges.push(index);
    });
    return { kind: kind, id: id, source: source, nodes: nodes, edges: edges };
  }

  function atlasApplyState() {
    var rt = atlasRt;
    if (!rt || !rt.layout) return;
    var cur = atlasCurrent();
    var pinned = state.atlas.pinned;
    var edges = D.atlas.edges;
    var nodeState = {};
    var edgeState = {};
    var marks = {};
    var activeLayer = '';

    function dimAll() {
      D.atlas.nodes.forEach(function (node) {
        nodeState[node.id] = 'dim';
      });
      edges.forEach(function (edge, index) {
        edgeState[index] = 'dim';
      });
    }

    if (cur && cur.type === 'node') {
      var links = nodeLinks[cur.id];
      dimAll();
      nodeState[cur.id] = 'active';
      activeLayer = nodeById[cur.id].layer;
      links.up.forEach(function (link) {
        nodeState[link.id] = 'up';
        marks[link.id] = '↑';
        edgeState[link.edge] = 'up';
      });
      links.down.forEach(function (link) {
        nodeState[link.id] = 'down';
        marks[link.id] = '↓';
        edgeState[link.edge] = 'down';
      });
      links.peer.forEach(function (link) {
        nodeState[link.id] = 'peer';
        marks[link.id] = '↔';
        edgeState[link.edge] = 'peer';
      });
    } else if (cur && cur.type === 'layer') {
      dimAll();
      activeLayer = cur.id;
      nodesByLayer[cur.id].forEach(function (node) {
        nodeState[node.id] = 'member';
      });
      edges.forEach(function (edge, index) {
        var fromIn = nodeById[edge.from].layer === cur.id;
        var toIn = nodeById[edge.to].layer === cur.id;
        if (fromIn && toIn) {
          edgeState[index] = edge.peer ? 'peer' : 'down';
        } else if (fromIn) {
          edgeState[index] = 'down';
          nodeState[edge.to] = 'down';
          marks[edge.to] = '↓';
        } else if (toIn) {
          edgeState[index] = 'up';
          nodeState[edge.from] = 'up';
          marks[edge.from] = '↑';
        }
      });
    } else if (state.atlas.trace) {
      var traced = traceSet();
      dimAll();
      traced.nodes.forEach(function (id) {
        nodeState[id] = 'trace';
      });
      traced.edges.forEach(function (index) {
        edgeState[index] = 'trace';
      });
    }

    if (!rt.tab) rt.tab = pinned ? pinned.type + ':' + pinned.id : 'node:' + D.atlas.nodes[0].id;

    each(rt.svg.querySelectorAll('.a-node'), function (el) {
      var id = el.getAttribute('data-node');
      setOrRemove(el, 'data-state', nodeState[id]);
      el.setAttribute('aria-pressed', String(sameItem(pinned, { type: 'node', id: id })));
      el.setAttribute('tabindex', rt.tab === 'node:' + id ? '0' : '-1');
      el.querySelector('.a-mark').textContent = marks[id] || '';
    });

    each(rt.svg.querySelectorAll('.a-layer'), function (el) {
      var id = el.getAttribute('data-layer');
      setOrRemove(el, 'data-state', cur && cur.type === 'layer' && cur.id === id ? 'active' : '');
      el.setAttribute('aria-pressed', String(sameItem(pinned, { type: 'layer', id: id })));
      el.setAttribute('tabindex', rt.tab === 'layer:' + id ? '0' : '-1');
    });

    each(rt.svg.querySelectorAll('.a-band, .a-flow-head'), function (el) {
      setOrRemove(el, 'data-state', el.getAttribute('data-band') === activeLayer ? 'on' : '');
    });

    /* Highlighted lines move to the end of their group so they draw above the neutral ones. */
    var edgeGroup = rt.svg.querySelector('.a-edges');
    each(rt.svg.querySelectorAll('.a-edge'), function (el) {
      var value = edgeState[el.getAttribute('data-edge')];
      setOrRemove(el, 'data-state', value);
      if (value && value !== 'dim') edgeGroup.appendChild(el);
    });

    renderInspector();
  }

  function atlasSyncControls() {
    var select = doc.getElementById('atlas-trace');
    if (select) select.value = state.atlas.trace;
  }

  function inspHead(kicker, title, extra) {
    return '<div class="insp-head"><p class="label">' + esc(kicker) + '</p><h3 class="insp-title">' + esc(title) + '</h3>' + (extra || '') + '</div>';
  }

  function caseLink(item, note) {
    return (
      '<a class="insp-link" href="#/cases/' + item.slug + '"><span class="label">' + esc('Case Study, ' + item.category + (note ? ', ' + note : '')) +
      '</span><strong>' + esc(L(item.title)) + '</strong></a>'
    );
  }

  function stationLink(station, note) {
    return (
      '<a class="insp-link" href="#/record/' + station.key + '"><span class="label">' + esc(period(station) + (note ? ', ' + note : '')) +
      '</span><strong>' + esc(L(station.role) + ', ' + station.company) + '</strong></a>'
    );
  }

  function pinButton(type, id, label) {
    return '<button class="conn-node" type="button" data-act="pin" data-type="' + type + '" data-id="' + id + '">' + esc(label) + '</button>';
  }

  function clusterBlock(ids) {
    return ids
      .map(function (id) {
        var cluster = clusterById[id];
        return '<p><strong>' + esc(cluster.title) + '</strong></p><p>' + esc(L(cluster.description)) + '</p>';
      })
      .join('');
  }

  function inspActions(layer, pinned) {
    return (
      '<div class="insp-block"><div class="btn-row">' +
      '<a class="btn btn-small" href="#/contact/' + topicForLayer(layer).id + '">' + esc(tr('Dazu schreiben', 'Write about this')) + '</a>' +
      (pinned ? '<button class="btn btn-small btn-quiet" type="button" data-act="unpin">' + esc(tr('Auswahl lösen', 'Clear selection')) + '</button>' : '') +
      '</div></div>'
    );
  }

  function inspNode(node) {
    var layer = layerById[node.layer];
    var links = nodeLinks[node.id];
    var stations = nodeStations(node);
    var cases = nodeCases(node);
    var pinned = sameItem(state.atlas.pinned, { type: 'node', id: node.id });
    var named = [];
    if (stations.length) named.push(plural(stations.length, 'CV-Station', 'CV-Stationen', 'CV station', 'CV stations'));
    if (cases.length) named.push(plural(cases.length, 'Case Study', 'Case Studies', 'case study', 'case studies'));

    var html = inspHead(
      (pinned ? tr('Fixiert', 'Pinned') : tr('Vorschau', 'Preview')) + ', ' + tr('Ebene', 'layer') + ' ' + pad2(layerIndex(layer.id) + 1) + ' ' + L(layer.label),
      nodeLabel(node),
      named.length
        ? '<p class="flag">' + esc(tr('Genannt in ', 'Named in ') + named.join(tr(' und ', ' and '))) + '</p>'
        : '<p class="flag" data-tone="hollow">' +
          esc(
            tr(
              'Im Kompetenzprofil geführt; in CV-Stationen und Case Studies nicht namentlich genannt.',
              'Listed in the skill profile; not named in CV stations or case studies.'
            )
          ) +
          '</p>'
    );

    html += '<div class="insp-body">';
    html += '<div class="insp-block"><h4 class="label">' + esc(tr('Kompetenzfeld', 'Skill area')) + '</h4>' + clusterBlock(node.clusters) + '</div>';

    var conns = '';
    [
      ['up', tr('Vorgelagert', 'Upstream')],
      ['down', tr('Nachgelagert', 'Downstream')],
      ['peer', tr('Gleiche Ebene', 'Same layer')]
    ].forEach(function (pair) {
      links[pair[0]].forEach(function (link) {
        conns +=
          '<div class="conn" data-dir="' + pair[0] + '"><span class="label">' + esc(pair[1]) + '</span>' +
          pinButton('node', link.id, nodeLabel(nodeById[link.id])) +
          D.atlas.edges[link.edge].evidence.map(evidenceHtml).join('') +
          '</div>';
      });
    });
    html +=
      '<div class="insp-block"><h4 class="label">' + esc(tr('Belegte Verbindungen', 'Evidenced connections')) + '</h4>' +
      (conns ||
        '<p>' +
          esc(
            tr(
              'Keine. Keine CV-Station oder Case Study nennt diese Technologie zusammen mit einer anderen aus dem Atlas.',
              'None. No CV station or case study names this technology together with another one from the atlas.'
            )
          ) +
          '</p>') +
      '</div>';

    if (cases.length) {
      html +=
        '<div class="insp-block"><h4 class="label">Case Studies</h4><div class="insp-links">' +
        cases
          .map(function (item) {
            return caseLink(item);
          })
          .join('') +
        '</div></div>';
    }
    if (stations.length) {
      html +=
        '<div class="insp-block"><h4 class="label">' + esc(tr('CV-Stationen', 'CV stations')) + '</h4><div class="insp-links">' +
        stations
          .map(function (station) {
            return stationLink(station);
          })
          .join('') +
        '</div></div>';
    }
    return html + inspActions(layer, pinned) + '</div>';
  }

  function inspLayer(layer) {
    var pinned = sameItem(state.atlas.pinned, { type: 'layer', id: layer.id });
    var html = inspHead(
      (pinned ? tr('Fixiert', 'Pinned') : tr('Vorschau', 'Preview')) + ', ' + tr('Ebene', 'layer') + ' ' + pad2(layerIndex(layer.id) + 1),
      L(layer.label)
    );
    var evidence = layerEvidence(layer.id);
    html += '<div class="insp-body">';
    html += '<div class="insp-block"><h4 class="label">' + esc(tr('Kompetenzfeld', 'Skill area')) + '</h4>' + clusterBlock(layer.clusters) + '</div>';
    html +=
      '<div class="insp-block"><h4 class="label">' + esc(tr('Knoten dieser Ebene', 'Nodes in this layer')) + '</h4><div class="btn-row">' +
      nodesByLayer[layer.id]
        .map(function (node) {
          return pinButton('node', node.id, nodeLabel(node));
        })
        .join('') +
      '</div>' +
      '<p class="label">' +
      esc(
        evidence
          ? tr('Genannt in ', 'Named in ') + evidence
          : tr('Im Kompetenzprofil geführt; in Stationen und Case Studies nicht namentlich genannt.', 'Listed in the skill profile; not named in stations or case studies.')
      ) +
      '</p></div>';
    return html + inspActions(layer, pinned) + '</div>';
  }

  function inspTrace() {
    var traced = traceSet();
    var isCase = traced.kind === 'case';
    var source = traced.source;
    var html = inspHead(
      tr('Quelle', 'Source') + ', ' + (isCase ? 'Case Study' : tr('CV-Station', 'CV station')),
      isCase ? L(source.title) : source.company
    );
    html += '<div class="insp-body">';
    html += '<div class="insp-block"><p>' + esc(isCase ? L(source.description) : L(source.summary)) + '</p></div>';
    html +=
      '<div class="insp-block"><h4 class="label">' + esc(tr('Hervorgehobene Knoten', 'Highlighted nodes')) + '</h4>' +
      (traced.nodes.length
        ? '<div class="btn-row">' +
          traced.nodes
            .map(function (id) {
              return pinButton('node', id, nodeLabel(nodeById[id]));
            })
            .join('') +
          '</div>'
        : '<p>' + esc(tr('Diese Quelle nennt keine Technologie aus dem Atlas.', 'This source names no technology from the atlas.')) + '</p>') +
      '</div>';
    html +=
      '<div class="insp-block"><h4 class="label">' + esc(tr('Verbindungen aus dieser Quelle', 'Connections from this source')) + '</h4>' +
      (traced.edges.length
        ? traced.edges
            .map(function (index) {
              var edge = D.atlas.edges[index];
              var evidence = edge.evidence.filter(function (ev) {
                return ev.kind === traced.kind && ev.id === traced.id;
              });
              return (
                '<div class="conn"' + (edge.peer ? ' data-dir="peer"' : '') + '><span><strong>' + esc(nodeLabel(nodeById[edge.from])) + '</strong> ' +
                (edge.peer ? '↔' : '→') + ' <strong>' + esc(nodeLabel(nodeById[edge.to])) + '</strong></span>' +
                evidence.map(evidenceHtml).join('') + '</div>'
              );
            })
            .join('')
        : '<p>' + esc(tr('Keine Verbindung stützt sich auf diese Quelle.', 'No connection relies on this source.')) + '</p>') +
      '</div>';
    html +=
      '<div class="insp-block"><div class="btn-row">' +
      '<a class="btn btn-small" href="' + (isCase ? '#/cases/' + source.slug : '#/record/' + source.key) + '">' +
      esc(isCase ? tr('Case Study öffnen', 'Open case study') : tr('Station öffnen', 'Open station')) + '</a>' +
      '<button class="btn btn-small btn-quiet" type="button" data-act="trace-clear">' + esc(tr('Nachverfolgung beenden', 'Stop tracing')) + '</button>' +
      '</div></div>';
    return html + '</div>';
  }

  function inspDefault() {
    var html = inspHead(tr('Inspektor', 'Inspector'), tr('Knoten oder Ebene wählen', 'Select a node or layer'));
    html += '<div class="insp-body">';
    html +=
      '<div class="insp-block"><p>' +
      esc(
        tr(
          'Zeigen oder Fokussieren blendet eine Vorschau ein. Klick, Enter oder Leertaste fixiert die Auswahl, damit die Links im Inspektor erreichbar bleiben.',
          'Pointing at or focusing an item shows a preview. Click, Enter or Space pins the selection so the links in the inspector stay reachable.'
        )
      ) +
      '</p></div>';
    html +=
      '<div class="insp-block"><h4 class="label">' + esc(tr('Ebenen in Flussrichtung', 'Layers in flow order')) + '</h4><div class="insp-links">' +
      D.atlas.layers
        .map(function (layer, index) {
          return (
            '<button class="insp-link" type="button" data-act="pin" data-type="layer" data-id="' + layer.id + '"><span class="label">' +
            esc(pad2(index + 1) + ', ' + plural(nodesByLayer[layer.id].length, 'Knoten', 'Knoten', 'node', 'nodes')) +
            '</span><strong>' + esc(L(layer.label)) + '</strong></button>'
          );
        })
        .join('') +
      '</div></div>';
    return html + '</div>';
  }

  function renderInspector() {
    var rt = atlasRt;
    var cur = atlasCurrent();
    var pinned = state.atlas.pinned;
    var key = [state.lang, cur ? cur.type + ':' + cur.id : '', pinned ? pinned.type + ':' + pinned.id : '', state.atlas.trace].join('|');
    if (rt.inspKey === key) return;
    rt.inspKey = key;
    rt.inspector.innerHTML = cur
      ? cur.type === 'node'
        ? inspNode(nodeById[cur.id])
        : inspLayer(layerById[cur.id])
      : state.atlas.trace
        ? inspTrace()
        : inspDefault();
  }

  /* ---------- Atlas: interaction -------------------------------------------------- */

  function itemName(item) {
    return item.type === 'node' ? nodeLabel(nodeById[item.id]) : L(layerById[item.id].label);
  }

  /* On stacked layouts the inspector sits below the diagram; bring it into view after pinning. */
  function revealInspector() {
    var rect = atlasRt.inspector.getBoundingClientRect();
    if (rect.top < window.innerHeight - 96 && rect.bottom > 0) return;
    atlasRt.inspector.scrollIntoView({ block: 'nearest', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  }

  function atlasTogglePin(item) {
    var same = sameItem(state.atlas.pinned, item);
    state.atlas.pinned = same ? null : { type: item.type, id: item.id };
    syncHash(same ? '#/atlas' : '#/atlas/' + item.type + '/' + item.id, 'atlas');
    atlasApplyState();
    announce(
      same
        ? tr('Auswahl gelöst.', 'Selection cleared.')
        : tr('Fixiert: ', 'Pinned: ') + itemName(item) + '. ' + tr('Details und Links stehen im Inspektor.', 'Details and links are in the inspector.')
    );
    if (!same) revealInspector();
  }

  function atlasUnpin() {
    var was = state.atlas.pinned;
    if (!was) return;
    state.atlas.pinned = null;
    state.atlas.hover = null;
    syncHash('#/atlas', 'atlas');
    atlasApplyState();
    announce(tr('Auswahl gelöst.', 'Selection cleared.'));
    var el = atlasElement(was);
    if (el && !atlasRt.svg.contains(doc.activeElement)) el.focus({ preventScroll: true });
  }

  function atlasSetTrace(value) {
    state.atlas.trace = value;
    if (value) {
      /* A fresh trace is what was asked for: a pin or a lingering focus or hover
         preview would otherwise keep it hidden. */
      state.atlas.pinned = null;
      state.atlas.hover = null;
      state.atlas.focus = null;
    }
    atlasSyncControls();
    syncHash(value ? '#/atlas/trace/' + value.replace(':', '/') : '#/atlas', 'atlas');
    atlasApplyState();
    if (value) {
      var traced = traceSet();
      announce(
        tr('Nachverfolgung: ', 'Tracing: ') + plural(traced.nodes.length, 'Knoten', 'Knoten', 'node', 'nodes') + ', ' +
          plural(traced.edges.length, 'Verbindung', 'Verbindungen', 'connection', 'connections') + '.'
      );
    } else {
      announce(tr('Nachverfolgung beendet.', 'Tracing stopped.'));
    }
  }

  function pinFromControl(el) {
    var item = { type: el.getAttribute('data-type'), id: el.getAttribute('data-id') };
    if (!atlasRt) {
      go('#/atlas/' + item.type + '/' + item.id);
      return;
    }
    var section = doc.getElementById('atlas');
    var outside = !section.contains(el);
    state.atlas.pinned = item;
    state.atlas.hover = null;
    atlasRt.tab = item.type + ':' + item.id;
    syncHash('#/atlas/' + item.type + '/' + item.id, 'atlas');
    atlasApplyState();
    if (outside) section.scrollIntoView({ block: 'start', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    var target = atlasElement(item);
    if (target) target.focus({ preventScroll: outside });
    announce(tr('Fixiert: ', 'Pinned: ') + itemName(item) + '.');
  }

  function atlasNeighbour(item, key) {
    var lay = atlasRt.layout;
    var layers = D.atlas.layers;
    if (item.type === 'layer') {
      var at = layerIndex(item.id);
      if (key === 'ArrowRight') return { type: 'node', id: lay.rows[lay.bands[at].firstRow].nodes[0] };
      if (key === 'ArrowDown' && at < layers.length - 1) return { type: 'layer', id: layers[at + 1].id };
      if (key === 'ArrowUp' && at > 0) return { type: 'layer', id: layers[at - 1].id };
      return null;
    }
    var p = lay.pos[item.id];
    var row = lay.rows[p.row];
    var index = row.nodes.indexOf(item.id);
    if (key === 'ArrowRight') return index < row.nodes.length - 1 ? { type: 'node', id: row.nodes[index + 1] } : null;
    if (key === 'ArrowLeft') return index > 0 ? { type: 'node', id: row.nodes[index - 1] } : { type: 'layer', id: nodeById[item.id].layer };
    if (key === 'Home') return { type: 'node', id: row.nodes[0] };
    if (key === 'End') return { type: 'node', id: row.nodes[row.nodes.length - 1] };
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      var other = lay.rows[p.row + (key === 'ArrowDown' ? 1 : -1)];
      if (!other) return null;
      var best = other.nodes[0];
      other.nodes.forEach(function (id) {
        if (Math.abs(lay.pos[id].cx - p.cx) < Math.abs(lay.pos[best].cx - p.cx)) best = id;
      });
      return { type: 'node', id: best };
    }
    return null;
  }

  function mountOverview() {
    var svg = doc.getElementById('atlas-svg');
    atlasRt = { svg: svg, canvas: svg.parentNode, inspector: doc.getElementById('atlas-inspector'), width: 0, layout: null, tab: '', inspKey: '' };
    atlasSyncControls();
    drawAtlas();

    svg.addEventListener('click', function (event) {
      var item = atlasItemOf(event.target);
      if (!item) return;
      atlasRt.pointer = { x: event.clientX, y: event.clientY };
      atlasTogglePin(item);
    });

    /* Hover previews are for mice only; a touch already pins with its tap. */
    svg.addEventListener('pointerover', function (event) {
      if (event.pointerType !== 'mouse') return;
      /* Unchanged coordinates mean the page scrolled under a resting pointer, for example when
         a pin brings the inspector into view. That is not a hover and must not replace the pin. */
      var resting = !!atlasRt.pointer && atlasRt.pointer.x === event.clientX && atlasRt.pointer.y === event.clientY;
      atlasRt.pointer = { x: event.clientX, y: event.clientY };
      if (resting) return;
      var item = atlasItemOf(event.target);
      if (!item || sameItem(state.atlas.hover, item)) return;
      state.atlas.hover = { type: item.type, id: item.id };
      atlasApplyState();
    });

    svg.addEventListener('pointerout', function (event) {
      if (event.pointerType !== 'mouse' || !state.atlas.hover) return;
      var item = atlasItemOf(event.target);
      if (item && event.relatedTarget && item.el.contains(event.relatedTarget)) return;
      state.atlas.hover = null;
      atlasApplyState();
    });

    svg.addEventListener('focusin', function (event) {
      var item = atlasItemOf(event.target);
      if (!item) return;
      state.atlas.focus = { type: item.type, id: item.id };
      atlasRt.tab = item.type + ':' + item.id;
      atlasApplyState();
    });

    svg.addEventListener('focusout', function (event) {
      if (!atlasRt || svg.contains(event.relatedTarget)) return;
      var inspector = atlasRt.inspector;
      var intoInspector = !!event.relatedTarget && inspector.contains(event.relatedTarget);
      state.atlas.focus = null;
      atlasApplyState();
      /* Leaving a previewed node rebuilds the inspector. When Tab was heading into it, the
         target is gone by then, so the focus continues on the first control of the new content. */
      if (!intoInspector) return;
      window.setTimeout(function () {
        if (!atlasRt || inspector.contains(doc.activeElement)) return;
        var first = inspector.querySelector('a[href], button:not([disabled])');
        if (first) first.focus();
      }, 0);
    });

    svg.addEventListener('keydown', function (event) {
      var item = atlasItemOf(event.target);
      if (!item) return;
      var key = event.key;
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        atlasTogglePin(item);
        return;
      }
      if (key === 'Escape') {
        if (state.atlas.pinned) atlasUnpin();
        else if (state.atlas.trace) atlasSetTrace('');
        return;
      }
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].indexOf(key) === -1) return;
      event.preventDefault();
      var target = atlasNeighbour(item, key);
      var el = target ? atlasElement(target) : null;
      if (el) el.focus();
    });

    doc.getElementById('atlas-trace').addEventListener('change', function (event) {
      atlasSetTrace(event.target.value);
    });

    var observer = null;
    if ('ResizeObserver' in window) {
      observer = new window.ResizeObserver(queueAtlasDraw);
      observer.observe(atlasRt.canvas);
    } else {
      window.addEventListener('resize', queueAtlasDraw);
    }
    viewCleanup.push(function () {
      if (observer) observer.disconnect();
      else window.removeEventListener('resize', queueAtlasDraw);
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

    function add(label, hint, words, run, searchOnly) {
      list.push({ group: group, label: label, name: norm(label), hint: hint, text: norm(label + ' ' + hint + ' ' + words), run: run, searchOnly: !!searchOnly });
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
    /* Eighteen nodes would bury the default list, so they only appear for a search term. */
    D.atlas.nodes.forEach(function (node) {
      add(
        tr('Knoten: ', 'Node: ') + nodeLabel(node),
        L(layerById[node.layer].label),
        node.match.join(' ') + ' knoten node technologie technology',
        jump('#/atlas/node/' + node.id),
        true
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
        doc.getElementById('atlas-trace').focus();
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
    /* Escape inside the inspector clears the pin, like Escape on the diagram itself. */
    if (key === 'Escape' && atlasRt && state.atlas.pinned && atlasRt.inspector.contains(event.target)) atlasUnpin();
  });

  doc.documentElement.lang = state.lang;
  renderChrome();
  applyTheme();
  applyRoute(true);
  window.addEventListener('hashchange', function () {
    applyRoute(false);
  });
})();
