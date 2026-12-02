/*
 * Prototype 3 "Mineral Studio" — behaviour of the single-page bento portfolio.
 *
 * Classic script in an IIFE (no modules), so the prototype runs from file:// and over HTTP.
 * It reads window.TSV3_DATA (data.js) and renders five sections into #view:
 *   #profil  #systeme  #praxis  #werdegang  #kontakt
 * Deep links that are not sections:
 *   #case/<slug>      opens a case study in the slide-over sheet
 *   #legal/<page>     opens Impressum or Datenschutz in the same sheet
 *   #station/<key>    scrolls to a career station and expands it
 *   #system/<id>      scrolls to a mineral tile and shows its proof strip
 */
(function () {
  'use strict';

  var D = window.TSV3_DATA;
  var view = document.getElementById('view');
  if (!D || !view) return;

  var root = document.documentElement;
  var schemeMeta = document.querySelector('meta[name="color-scheme"]');
  var live = document.getElementById('live');
  var STORE_THEME = 'tsv3_color_scheme';
  var STORE_LANG = 'tsv3_lang';
  var SECTIONS = ['profil', 'systeme', 'praxis', 'werdegang', 'kontakt'];
  var NAV_KEYS = ['navProfile', 'navSystems', 'navPractice', 'navCareer', 'navContact'];
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------------------------------------------------------------- helpers */

  var $ = function (selector, scope) {
    return (scope || document).querySelector(selector);
  };
  var $$ = function (selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  };
  var ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  var esc = function (value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return ESCAPES[char];
    });
  };
  var fill = function (template, values) {
    return template.replace(/\{(\w+)\}/g, function (match, key) {
      return key in values ? values[key] : match;
    });
  };
  var pad2 = function (number) {
    return (number < 10 ? '0' : '') + number;
  };

  var state = {
    lang: root.lang === 'en' ? 'en' : 'de',
    system: null, // id of the mineral tile whose proof strip is shown
    tech: null, // technology key highlighted in the career timeline
    open: {}, // expanded career stations by key
    sheet: null, // { kind: 'case' | 'legal', id }
    returnHash: '',
    form: { name: '', subject: '', message: '' }
  };
  state.open[D.experience[0].key] = true;

  var L = function (pair) {
    return pair[state.lang];
  };
  var t = function (key, values) {
    return fill(D.ui[state.lang][key], values || {});
  };

  function store(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch (error) {
      /* Storage is blocked: the choice still applies for this visit, it is just not remembered. */
    }
  }

  function announce(message) {
    live.textContent = '';
    window.setTimeout(function () {
      live.textContent = message;
    }, 60);
  }

  var techKey = function (label) {
    var key = label.trim().toLowerCase();
    return D.techAliases[key] || key;
  };

  /* Technologies that at least two stations share; two spellings of one technology share a key. */
  function techOptions() {
    var use = new Map();
    D.experience.forEach(function (entry) {
      var seen = new Map();
      L(entry.technologies).forEach(function (label) {
        if (!seen.has(techKey(label))) seen.set(techKey(label), label);
      });
      seen.forEach(function (label, key) {
        var known = use.get(key);
        use.set(key, {
          key: key,
          label: known && known.label.length <= label.length ? known.label : label,
          count: (known ? known.count : 0) + 1
        });
      });
    });
    return Array.from(use.values())
      .filter(function (option) {
        return option.count > 1;
      })
      .sort(function (a, b) {
        return b.count - a.count || a.label.localeCompare(b.label, state.lang);
      });
  }

  var month = function (value) {
    return value.slice(5) + '.' + value.slice(0, 4);
  };
  var periodFor = function (entry, lang) {
    return month(entry.start) + ' – ' + (entry.end ? month(entry.end) : D.ui[lang].today);
  };
  var period = function (entry) {
    return periodFor(entry, state.lang);
  };
  var stationByKey = function (key) {
    return D.experience.find(function (entry) {
      return entry.key === key;
    });
  };
  var caseBySlug = function (slug) {
    return D.cases.find(function (item) {
      return item.slug === slug;
    });
  };
  var systemById = function (id) {
    return D.systems.find(function (item) {
      return item.id === id;
    });
  };

  /* -------------------------------------------------------- markup helpers */

  var stroke = ' fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  var ICON = {
    plus: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 2.5v11M2.5 8h11"' + stroke + '/></svg>',
    arrow: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"' + stroke + '/></svg>',
    chevron: '<svg class="station-chev" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="m5 7.5 5 5 5-5"' + stroke + '/></svg>',
    out: '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5"' + stroke + '/></svg>',
    copy:
      '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><rect x="7.5" y="7.5" width="9" height="9" rx="2"' + stroke +
      '/><path d="M12.5 7.5v-2a2 2 0 0 0-2-2h-5a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h2"' + stroke + '/></svg>'
  };

  /* One line drawing per case study: verifiable steps, a data model, a sandboxed topology. */
  var GLYPH = {
    steps:
      '<rect x="26" y="40" width="72" height="40" rx="9"/><path d="M44 54h36M44 66h22"/><path d="M98 60h26"/>' +
      '<rect x="124" y="40" width="72" height="40" rx="9"/><path d="m147 60 9 9 17-18"/><path d="M196 60h26"/>' +
      '<rect x="222" y="40" width="72" height="40" rx="9" fill="currentColor" fill-opacity="0.12"/><path d="M243 60h30M264 51l9 9-9 9"/>',
    model:
      '<path d="M94 35 146 54M94 85 146 66M226 35 174 54M226 85 174 66"/>' +
      '<rect x="38" y="22" width="56" height="26" rx="7"/><rect x="38" y="72" width="56" height="26" rx="7"/>' +
      '<rect x="226" y="22" width="56" height="26" rx="7"/><rect x="226" y="72" width="56" height="26" rx="7"/>' +
      '<circle cx="160" cy="60" r="18"/><circle cx="160" cy="60" r="5" fill="currentColor" stroke="none"/>',
    lab:
      '<rect x="44" y="12" width="232" height="96" rx="12" stroke-dasharray="5 7"/>' +
      '<path d="M160 40 110 82h100Z"/>' +
      '<circle cx="160" cy="40" r="10" style="fill:var(--m-bg)"/><circle cx="110" cy="82" r="10" style="fill:var(--m-bg)"/>' +
      '<circle cx="210" cy="82" r="10" style="fill:var(--m-bg)"/><circle cx="160" cy="40" r="3.5" fill="currentColor" stroke="none"/>'
  };
  function glyph(name) {
    return '<svg viewBox="0 0 320 120" width="320" height="120"' + stroke + ' focusable="false">' + GLYPH[name] + '</svg>';
  }

  function tags(labels, withKeys) {
    return (
      '<ul class="tags">' +
      labels
        .map(function (label) {
          return '<li class="tag"' + (withKeys ? ' data-key="' + esc(techKey(label)) + '"' : '') + '>' + esc(label) + '</li>';
        })
        .join('') +
      '</ul>'
    );
  }

  function paragraphs(list) {
    return list
      .map(function (text) {
        return '<p>' + esc(text) + '</p>';
      })
      .join('');
  }

  function points(list) {
    if (!list.length) return '';
    return (
      '<ul class="points">' +
      list
        .map(function (text) {
          return '<li>' + esc(text) + '</li>';
        })
        .join('') +
      '</ul>'
    );
  }

  /* The logo sits next to the written company name, so it carries no alternative text. */
  function plate(logo, small) {
    return (
      '<span class="plate plate--' + logo.plate + (small ? ' plate--sm' : '') + '">' +
      '<img src="' + esc(logo.src) + '" width="' + logo.width + '" height="' + logo.height + '" alt="" loading="lazy" decoding="async">' +
      '</span>'
    );
  }

  function photo(image, eager) {
    return (
      '<span class="photo"><img src="' + esc(image.src) + '" width="' + image.width + '" height="' + image.height + '" alt="' + esc(L(image.alt)) + '"' +
      (eager ? ' fetchpriority="high" decoding="async"' : ' loading="lazy" decoding="async"') +
      '></span>'
    );
  }

  function sectionHead(index, id, title, text) {
    return (
      '<div class="section-head"><div>' +
      '<p class="index">' + pad2(index + 1) + ' · ' + esc(t(NAV_KEYS[index])) + '</p>' +
      '<h2 id="' + id + '">' + esc(title) + '</h2>' +
      '</div><p>' + esc(text) + '</p></div>'
    );
  }

  function quote(text) {
    return (state.lang === 'de' ? '„' : '“') + esc(text) + (state.lang === 'de' ? '“' : '”');
  }

  function count(n, one, many) {
    return n === 1 ? t(one) : t(many, { n: n });
  }

  /* ---------------------------------------------------------- 1 hero bento */

  function viewHero() {
    var hero = D.hero;
    return (
      '<section class="bento hero" id="profil" aria-labelledby="hero-title">' +
      '<div class="tile hero-lead span-8">' +
      '<div class="hero-copy">' +
      '<p class="hero-eyebrow">' + esc(L(hero.eyebrow)) + '</p>' +
      '<h1 id="hero-title">' +
      L(hero.title)
        .map(function (line) {
          return '<span class="h1-line">' + esc(line) + '</span>';
        })
        .join(' ') +
      '</h1>' +
      '<p class="hero-intro">' + esc(L(hero.intro)) + '</p>' +
      '</div>' +
      '<div class="actions">' +
      '<a class="btn" href="#praxis" data-go>' + esc(L(hero.primary)) + '</a>' +
      '<a class="btn btn-quiet" href="#kontakt" data-go>' + esc(L(hero.secondary)) + '</a>' +
      '</div>' +
      '</div>' +
      '<figure class="frame hero-portrait span-4">' + photo(D.images.hero, true) +
      '<figcaption>' + esc(L(hero.caption)) + '</figcaption></figure>' +
      hero.signature
        .map(function (item) {
          return (
            '<div class="tile sig span-4"><p class="label">' + esc(L(item.label)) + '</p>' +
            '<p class="sig-value">' + esc(L(item.value)) + '</p></div>'
          );
        })
        .join('') +
      '</section>'
    );
  }

  /* ------------------------------------------------------ 2 mineral bento */

  function systemCount(system) {
    var parts = [];
    if (system.stations.length) parts.push(count(system.stations.length, 'countStationsOne', 'countStations'));
    if (system.cases.length) parts.push(count(system.cases.length, 'countCasesOne', 'countCases'));
    return parts.length ? parts.join(' · ') : t('countNone');
  }

  function proofStrip(system) {
    var id = system.id;
    var body;
    if (system.note) {
      body =
        '<div class="proof-col proof-wide"><p class="label">' + esc(t('proofNoteLabel')) + '</p>' +
        '<p class="proof-note">' + esc(L(system.note)) + '</p></div>';
    } else {
      var stations = system.stations
        .map(function (ref) {
          var entry = stationByKey(ref.key);
          return (
            '<li><a class="proof-item" href="#station/' + entry.key + '" data-go>' + plate(entry.logo, true) +
            '<span class="proof-body"><strong>' + esc(L(entry.role) + ', ' + entry.short) + '</strong>' +
            '<span class="proof-meta">' + esc(period(entry)) + ' · ' + esc(t('inCv')) + '</span>' +
            '<span class="proof-quote">' + quote(L(entry.highlights)[ref.highlight]) + '</span></span></a></li>'
          );
        })
        .join('');
      var cases = system.cases
        .map(function (slug) {
          var item = caseBySlug(slug);
          return (
            '<li><a class="proof-item" href="#case/' + item.slug + '" data-go>' +
            '<span class="proof-mark" data-material="' + item.material + '" aria-hidden="true">' + pad2(D.cases.indexOf(item) + 1) + '</span>' +
            '<span class="proof-body"><strong>' + esc(L(item.title)) + '</strong>' +
            '<span class="proof-meta">' + esc(t('caseLabel') + ' · ' + item.category) + '</span></span></a></li>'
          );
        })
        .join('');
      body =
        '<div class="proof-col"><p class="label">' + esc(t('proofStations')) + '</p><ul class="proof-list">' + stations + '</ul></div>' +
        '<div class="proof-col"><p class="label">' + esc(t('proofCases')) + '</p>' +
        (cases ? '<ul class="proof-list">' + cases + '</ul>' : '<p class="proof-none">' + esc(t('proofNoCases')) + '</p>') +
        '</div>';
    }
    return (
      '<div class="proof" id="proof-' + id + '" role="region" aria-labelledby="proof-title-' + id + '"' +
      (state.system === id ? '' : ' hidden') + '>' +
      '<div class="proof-head">' +
      '<h4 id="proof-title-' + id + '"><span class="swatch" data-material="' + system.material + '" aria-hidden="true"></span>' +
      esc(t('proofTitle', { title: system.title })) + '</h4>' +
      '<div><p class="label">' + esc(t('proofStack')) + '</p>' + tags(system.stack) + '</div>' +
      '</div>' + body + '</div>'
    );
  }

  function viewSystems() {
    return (
      '<section class="section" id="systeme" aria-labelledby="systems-title">' +
      sectionHead(1, 'systems-title', L(D.systemsIntro.title), L(D.systemsIntro.text)) +
      '<div class="bento minerals">' +
      D.systems
        .map(function (system, index) {
          return (
            '<article class="mineral sheen' + (index < 2 ? ' mineral--wide' : '') + '" id="system-' + system.id + '" data-material="' + system.material + '">' +
            '<p class="mineral-kicker"><span>' + esc(L(system.materialName)) + '</span><span aria-hidden="true">' + pad2(index + 1) + '</span></p>' +
            '<h3><button type="button" class="mineral-toggle" data-system="' + system.id + '" aria-controls="proof-' + system.id + '" aria-expanded="' +
            String(state.system === system.id) + '">' + esc(system.title) + '</button></h3>' +
            '<p class="mineral-text">' + esc(L(system.text)) + '</p>' +
            '<p class="mineral-foot"><span>' + esc(systemCount(system)) + '</span>' +
            '<span class="mineral-cue" aria-hidden="true">' + esc(t('proofOpen')) + ICON.plus + '</span></p>' +
            '</article>' + proofStrip(system)
          );
        })
        .join('') +
      '</div></section>'
    );
  }

  function setSystem(id, quiet) {
    var previous = state.system;
    state.system = id;
    D.systems.forEach(function (system) {
      var open = system.id === id;
      var toggle = $('[data-system="' + system.id + '"]');
      var strip = document.getElementById('proof-' + system.id);
      if (toggle) toggle.setAttribute('aria-expanded', String(open));
      if (strip) strip.hidden = !open;
    });
    if (quiet) return;
    var changed = systemById(id || previous);
    if (changed) announce(t(id ? 'proofShown' : 'proofHidden', { title: changed.title }));
  }

  /* ------------------------------------------------------- 3 field studies */

  function viewPractice() {
    return (
      '<section class="section" id="praxis" aria-labelledby="practice-title">' +
      sectionHead(2, 'practice-title', L(D.casesIntro.title), L(D.casesIntro.text)) +
      '<div class="bento">' +
      D.cases
        .map(function (item, index) {
          return (
            '<article class="case sheen span-4">' +
            '<div class="case-plate" data-material="' + item.material + '" aria-hidden="true">' + glyph(item.glyph) + '</div>' +
            '<p class="index">' + pad2(index + 1) + ' · ' + esc(item.category) + '</p>' +
            '<h3><a class="case-open" href="#case/' + item.slug + '" data-go>' + esc(L(item.question)) +
            '<span class="sr-only"> – ' + esc(t('caseRead')) + '</span></a></h3>' +
            '<p class="case-title">' + esc(L(item.title)) + '</p>' +
            tags(L(item.technologies).slice(0, 4)) +
            '<p class="case-cue" aria-hidden="true"><span>' + esc(t('caseRead')) + '</span>' + ICON.arrow + '</p>' +
            '</article>'
          );
        })
        .join('') +
      '</div></section>'
    );
  }

  /* ------------------------------------------------- 4 person and career */

  function stationItem(entry) {
    var open = !!state.open[entry.key];
    return (
      '<li class="station" id="station-' + entry.key + '">' +
      '<h4 class="station-head"><button type="button" class="station-toggle" data-station="' + entry.key + '" aria-controls="station-panel-' + entry.key +
      '" aria-expanded="' + String(open) + '">' +
      plate(entry.logo) +
      '<span class="station-main"><span class="station-role">' + esc(L(entry.role)) + '</span>' +
      '<span class="station-company">' + esc(entry.company + ' · ' + entry.location) + '</span></span>' +
      '<span class="station-period"><span>' + esc(period(entry)) + '</span>' +
      (entry.current ? '<span class="badge">' + esc(t('current')) + '</span>' : '') +
      '<span class="station-hit" hidden></span></span>' +
      ICON.chevron +
      '</button></h4>' +
      '<div class="station-panel" id="station-panel-' + entry.key + '"' + (open ? '' : ' hidden') + '>' +
      '<p>' + esc(L(D.stationNotes[entry.key])) + '</p>' +
      points(L(entry.highlights)) +
      tags(L(entry.technologies), true) +
      '</div></li>'
    );
  }

  function viewCareer() {
    var career = D.career;
    var options = techOptions();
    var chips =
      '<button type="button" class="chip" data-tech="" aria-pressed="' + String(!state.tech) + '">' + esc(t('filterAll')) + '</button>' +
      options
        .map(function (option) {
          return (
            '<button type="button" class="chip" data-tech="' + esc(option.key) + '" aria-pressed="' + String(state.tech === option.key) + '">' +
            esc(option.label) + '<span class="chip-count" aria-hidden="true">' + option.count + '</span></button>'
          );
        })
        .join('');
    var facts =
      '<dl class="facts">' +
      '<div><dt>' + esc(L(career.qualifications)) + '</dt><dd><ul>' +
      L(D.education)
        .map(function (item) {
          return '<li>' + esc(item.title) + '<span>' + esc(item.institution + ' · ' + item.date) + '</span></li>';
        })
        .join('') +
      '</ul></dd></div>' +
      '<div><dt>' + esc(L(career.languages)) + '</dt><dd>' +
      esc(
        L(D.languages)
          .map(function (item) {
            return item.name + ' (' + item.level + ')';
          })
          .join(' · ')
      ) +
      '</dd></div></dl>';
    return (
      '<section class="section" id="werdegang" aria-labelledby="career-title">' +
      sectionHead(3, 'career-title', L(career.title), L(career.text)) +
      '<div class="bento">' +
      '<div class="tile career span-7">' +
      '<div class="tile-head"><h3 id="stations-title">' + esc(L(career.stationsTitle)) + '</h3>' +
      '<p class="filter-status" id="filter-status" role="status"></p></div>' +
      '<div class="filter"><p class="label" id="filter-label">' + esc(t('filterLabel')) + '</p>' +
      '<div class="chips" role="group" aria-labelledby="filter-label">' + chips + '</div></div>' +
      '<ol class="stations" aria-labelledby="stations-title">' + D.experience.map(stationItem).join('') + '</ol>' +
      '</div>' +
      '<div class="tile origin span-5">' +
      '<figure class="frame origin-photo">' + photo(D.images.drk, false) +
      '<figcaption>' + esc(L(career.photoCaption)) + '</figcaption></figure>' +
      '<div class="origin-text"><h3>' + esc(L(career.originTitle)) + '</h3>' + paragraphs(L(career.origin)) + '</div>' +
      facts +
      '<button type="button" class="btn btn-quiet" data-action="print">' + esc(L(career.print)) + '</button>' +
      '</div>' +
      '</div></section>'
    );
  }

  function setStation(key, open) {
    state.open[key] = open;
    var toggle = $('[data-station="' + key + '"]');
    var panel = document.getElementById('station-panel-' + key);
    if (toggle) toggle.setAttribute('aria-expanded', String(open));
    if (panel) panel.hidden = !open;
  }

  /* Highlights the stations that name a technology; the others step back but stay readable. */
  function applyFilter() {
    var key = state.tech;
    var hits = 0;
    var label = '';
    $$('.chip[data-tech]').forEach(function (chip) {
      var pressed = (chip.dataset.tech || null) === key;
      chip.setAttribute('aria-pressed', String(pressed));
      if (pressed && key) label = chip.firstChild.textContent;
    });
    D.experience.forEach(function (entry) {
      var item = document.getElementById('station-' + entry.key);
      if (!item) return;
      var hit = key
        ? L(entry.technologies).find(function (name) {
            return techKey(name) === key;
          })
        : null;
      if (key) item.dataset.match = String(!!hit);
      else item.removeAttribute('data-match');
      var badge = $('.station-hit', item);
      badge.hidden = !hit;
      badge.textContent = hit || '';
      $$('.tag', item).forEach(function (tag) {
        tag.classList.toggle('is-match', !!key && tag.dataset.key === key);
      });
      if (hit) hits += 1;
    });
    var status = $('#filter-status');
    if (status) {
      status.textContent = key
        ? t('filterStatus', { label: label, count: hits, total: D.experience.length })
        : t('filterStatusAll', { total: D.experience.length });
    }
  }

  /* ----------------------------------------------------- 5 contact bento */

  function field(name, labelKey, control, optional) {
    return (
      '<div class="field"><label for="msg-' + name + '">' + esc(t(labelKey)) +
      (optional ? ' <span class="optional">(' + esc(t('optional')) + ')</span>' : '') + '</label>' + control + '</div>'
    );
  }

  function viewContact() {
    var contact = D.contact;
    var external = '<span class="sr-only"> (' + esc(t('external')) + ')</span>';
    return (
      '<section class="section" id="kontakt" aria-labelledby="contact-title"><div class="bento">' +
      '<div class="contact-lead span-5" data-material="pine">' +
      '<div class="contact-copy"><p class="index">05 · ' + esc(t('navContact')) + '</p>' +
      '<h2 id="contact-title">' + esc(L(contact.title)) + '</h2><p>' + esc(L(contact.text)) + '</p></div>' +
      '<div class="contact-ways">' +
      '<div class="contact-mail"><a href="mailto:' + D.site.email + '">' + D.site.email + '</a>' +
      '<button type="button" class="btn btn-on" data-action="copy-email">' + ICON.copy + '<span>' + esc(t('copyEmail')) + '</span></button></div>' +
      '<ul class="profiles" aria-label="' + esc(t('profiles')) + '">' +
      D.site.social
        .map(function (link) {
          return '<li><a href="' + esc(link.href) + '" rel="noopener noreferrer">' + esc(link.label) + ICON.out + external + '</a></li>';
        })
        .join('') +
      '</ul></div></div>' +
      '<div class="tile composer span-7">' +
      '<div class="composer-head"><h3>' + esc(L(contact.composerTitle)) + '</h3><p>' + esc(L(contact.composerText)) + '</p></div>' +
      '<div class="composer-grid">' +
      '<form class="composer-form" id="composer" novalidate>' +
      field('subject', 'fieldSubject', '<input class="input" id="msg-subject" data-field="subject" type="text" autocomplete="off" maxlength="140">', true) +
      field('message', 'fieldMessage', '<textarea class="input" id="msg-message" data-field="message" rows="5" maxlength="4000"></textarea>', false) +
      field('name', 'fieldName', '<input class="input" id="msg-name" data-field="name" type="text" autocomplete="name" maxlength="120">', true) +
      '</form>' +
      '<div class="composer-preview"><p class="label" id="mail-label">' + esc(t('previewLabel')) + '</p>' +
      '<div class="mail" role="group" aria-labelledby="mail-label">' +
      '<dl class="mail-head"><dt>' + esc(t('previewTo')) + '</dt><dd>' + D.site.email + '</dd>' +
      '<dt>' + esc(t('previewSubject')) + '</dt><dd id="mail-subject"></dd></dl>' +
      '<p class="mail-body" id="mail-body"></p></div>' +
      '<div class="actions"><a class="btn" id="mail-open" href="mailto:' + D.site.email + '">' + esc(t('mailOpen')) + '</a>' +
      '<button type="button" class="btn btn-quiet" data-action="copy-message"><span>' + esc(t('copyText')) + '</span></button></div>' +
      '</div></div></div>' +
      '</div></section>'
    );
  }

  function messageText() {
    var message = state.form.message.trim();
    var name = state.form.name.trim();
    return message + (message && name ? '\n\n' : '') + name;
  }

  function messageSubject() {
    return state.form.subject.trim() || L(D.contact.defaultSubject);
  }

  /* The draft never leaves the page: it only becomes a mailto link for the visitor's own mail app. */
  function updatePreview() {
    var body = messageText();
    var bodyElement = $('#mail-body');
    if (!bodyElement) return;
    $('#mail-subject').textContent = messageSubject();
    bodyElement.textContent = body || L(D.contact.emptyBody);
    bodyElement.classList.toggle('is-empty', !body);
    $('#mail-open').href =
      'mailto:' + D.site.email + '?subject=' + encodeURIComponent(messageSubject()) + (body ? '&body=' + encodeURIComponent(body) : '');
  }

  function copy(text, button, labelKey) {
    var label = button ? $('span', button) : null;
    var done = function (ok) {
      if (label) {
        label.textContent = t(ok ? 'copied' : 'copyFailed');
        window.setTimeout(function () {
          if (label.isConnected) label.textContent = t(labelKey);
        }, 2400);
      }
      announce(t(ok ? 'copied' : 'copyFailed'));
    };
    var legacy = function () {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.className = 'sr-only';
      (button ? button.parentNode : document.body).appendChild(area);
      area.select();
      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (error) {
        ok = false;
      }
      area.remove();
      if (button) button.focus();
      done(ok);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () {
        done(true);
      }, legacy);
    } else {
      legacy();
    }
  }

  /* --------------------------------------------------------------- print CV */

  function renderPrint() {
    var career = D.career;
    var links = D.site.social
      .map(function (link) {
        return esc(link.href.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, ''));
      })
      .join('<br>');
    $('#print-cv').innerHTML =
      '<div class="pcv-head"><div><h1>' + esc(D.site.name) + '</h1><p>' + esc(L(D.site.jobTitle)) + '</p></div>' +
      '<p class="pcv-contact">' + D.site.email + '<br>' + D.site.domain + '<br>' + links + '</p></div>' +
      '<h2>' + esc(t('navProfile')) + '</h2><p>' + esc(L(career.printProfile)) + '</p>' +
      '<h2>' + esc(t('printExperience')) + '</h2>' +
      D.experience
        .map(function (entry) {
          return (
            '<div class="pcv-entry"><div class="pcv-row"><h3>' + esc(L(entry.role)) + '</h3><span>' + esc(period(entry)) + '</span></div>' +
            '<p class="pcv-meta">' + esc(entry.company + ' · ' + entry.location) + '</p>' +
            '<p>' + esc(L(entry.summary)) + '</p>' +
            '<ul>' +
            L(entry.highlights)
              .map(function (text) {
                return '<li>' + esc(text) + '</li>';
              })
              .join('') +
            '</ul><p class="pcv-tech">' + esc(L(entry.technologies).join(' · ')) + '</p></div>'
          );
        })
        .join('') +
      '<div class="pcv-cols"><div><h2>' + esc(t('printEducation')) + '</h2><ul>' +
      L(D.education)
        .map(function (item) {
          return '<li><strong>' + esc(item.title) + '</strong><br>' + esc(item.institution + ' · ' + item.date) + '</li>';
        })
        .join('') +
      '</ul></div><div><h2>' + esc(L(career.languages)) + '</h2><ul>' +
      L(D.languages)
        .map(function (item) {
          return '<li>' + esc(item.name + ': ' + item.level) + '</li>';
        })
        .join('') +
      '</ul><h2>' + esc(t('printVolunteering')) + '</h2><p>' + esc(L(career.volunteering)) + '</p></div></div>';
  }

  function printCv() {
    renderPrint();
    window.print();
  }

  /* ------------------------------------------------------------------- view */

  var spy = null;

  /* Marks the section that crosses the middle band of the viewport in the anchor navigation. */
  function watchSections() {
    if (spy) spy.disconnect();
    if (!('IntersectionObserver' in window)) return;
    var visible = {};
    spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible[entry.target.id] = entry.isIntersecting;
        });
        var current = SECTIONS.filter(function (id) {
          return visible[id];
        }).pop();
        if (!current) return;
        $$('[data-nav]').forEach(function (link) {
          if (link.dataset.nav === current) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      },
      { rootMargin: '-35% 0px -60% 0px' }
    );
    SECTIONS.forEach(function (id) {
      var section = document.getElementById(id);
      if (section) spy.observe(section);
    });
  }

  function renderView() {
    view.innerHTML = '<div class="wrap">' + viewHero() + viewSystems() + viewPractice() + viewCareer() + viewContact() + '</div>';
    Object.keys(state.form).forEach(function (name) {
      $('[data-field="' + name + '"]').value = state.form[name];
    });
    applyFilter();
    updatePreview();
    renderPrint();
    watchSections();
    document.title = L(D.site.title);
  }

  /* ------------------------------------------------------------------ sheet */

  var sheet = {
    dialog: $('#sheet'),
    scroll: $('#sheet-scroll'),
    body: $('#sheet-body'),
    kicker: $('#sheet-kicker'),
    observer: null
  };

  function caseSheet(item) {
    var names = L(D.casesIntro.steps);
    var steps = L(item.steps);
    var index = D.cases.indexOf(item);
    var previous = D.cases[(index + D.cases.length - 1) % D.cases.length];
    var next = D.cases[(index + 1) % D.cases.length];
    return (
      '<header class="sheet-head">' +
      '<h2 id="sheet-title" tabindex="-1">' + esc(L(item.title)) + '</h2>' +
      '<p class="sheet-lede">' + esc(L(item.description)) + '</p>' +
      '<p class="sheet-question">' + esc(L(item.question)) + '</p>' +
      tags(L(item.technologies)) +
      '</header>' +
      '<nav class="arc-nav" aria-label="' + esc(t('caseSteps')) + '"><ol>' +
      names
        .map(function (name, step) {
          return (
            '<li><button type="button" data-step="' + step + '"' + (step === 0 ? ' aria-current="step"' : '') + '>' +
            '<span class="arc-no" aria-hidden="true">' + pad2(step + 1) + '</span>' + esc(name) + '</button></li>'
          );
        })
        .join('') +
      '</ol></nav>' +
      steps
        .map(function (step, number) {
          return (
            '<section class="arc-step" id="arc-step-' + number + '" data-step-section="' + number + '" aria-labelledby="arc-title-' + number + '">' +
            '<h3 id="arc-title-' + number + '" tabindex="-1"><span aria-hidden="true">' + pad2(number + 1) + '</span>' + esc(names[number]) + '</h3>' +
            paragraphs(step.paragraphs) + points(step.points) +
            '</section>'
          );
        })
        .join('') +
      '<aside class="sheet-note"><p class="label">' + esc(t('caseConfidential')) + '</p><p>' + esc(L(item.confidential)) + '</p></aside>' +
      '<footer class="sheet-foot"><div class="sheet-pager">' +
      '<a class="pager-link" href="#case/' + previous.slug + '" data-go><span>' + esc(t('casePrev')) + '</span>' + esc(L(previous.title)) + '</a>' +
      '<a class="pager-link pager-link--next" href="#case/' + next.slug + '" data-go><span>' + esc(t('caseNext')) + '</span>' + esc(L(next.title)) + '</a>' +
      '</div><div class="actions"><a class="btn" href="#kontakt" data-go>' + esc(t('caseTalk')) + '</a></div></footer>'
    );
  }

  /* Legal blocks: h (heading), p (paragraph, `code` in backticks), address, email. */
  function legalBlocks(blocks) {
    var address = D.site.address;
    var mail = '<a href="mailto:' + D.site.email + '">' + D.site.email + '</a>';
    return blocks
      .map(function (block) {
        if (block.h) return '<h3>' + esc(block.h) + '</h3>';
        if (block.p) return '<p>' + esc(block.p).replace(/`([^`]+)`/g, '<code>$1</code>') + '</p>';
        if (block.address) {
          var lines = [esc(D.site.name)];
          if (block.address !== 'name') lines.push(esc(address.street), esc(address.postalCode + ' ' + address.city));
          if (block.address === 'full') lines.push(esc(address.country));
          if (block.email) lines.push(esc(block.email) + ' ' + mail);
          return '<p>' + lines.join('<br>') + '</p>';
        }
        if (block.email) return '<p>' + esc(block.email) + ' ' + mail + '</p>';
        return '';
      })
      .join('');
  }

  function legalSheet(page) {
    return (
      '<header class="sheet-head"><h2 id="sheet-title" tabindex="-1">' + esc(L(page.title)) + '</h2>' +
      '<p class="sheet-lede">' + esc(L(page.description)) + '</p></header>' +
      '<div class="legal">' + legalBlocks(L(page.blocks)) + '</div>'
    );
  }

  function watchSteps() {
    if (sheet.observer) sheet.observer.disconnect();
    sheet.observer = null;
    var sections = $$('[data-step-section]', sheet.body);
    if (!sections.length || !('IntersectionObserver' in window)) return;
    var visible = {};
    sheet.observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible[entry.target.dataset.stepSection] = entry.isIntersecting;
        });
        var current = Object.keys(visible)
          .filter(function (key) {
            return visible[key];
          })
          .sort()[0];
        if (current === undefined) return;
        $$('[data-step]', sheet.body).forEach(function (button) {
          if (button.dataset.step === current) button.setAttribute('aria-current', 'step');
          else button.removeAttribute('aria-current');
        });
      },
      { root: sheet.scroll, rootMargin: '-80px 0px -55% 0px' }
    );
    sections.forEach(function (section) {
      sheet.observer.observe(section);
    });
  }

  function renderSheet() {
    if (!state.sheet) return '';
    var title;
    if (state.sheet.kind === 'case') {
      var item = caseBySlug(state.sheet.id);
      title = L(item.title);
      sheet.kicker.innerHTML =
        '<span class="swatch" data-material="' + item.material + '" aria-hidden="true"></span>' +
        esc(t('caseLabel') + ' ' + pad2(D.cases.indexOf(item) + 1) + ' · ' + item.category);
      sheet.body.innerHTML = caseSheet(item);
    } else {
      var page = D.legal[state.sheet.id];
      title = L(page.title);
      sheet.kicker.textContent = t('groupLegal');
      sheet.body.innerHTML = legalSheet(page);
    }
    watchSteps();
    return title;
  }

  function openSheet(kind, id) {
    var wasOpen = sheet.dialog.open;
    state.sheet = { kind: kind, id: id };
    var title = renderSheet();
    if (!wasOpen) sheet.dialog.showModal();
    sheet.scroll.scrollTop = 0;
    $('#sheet-title').focus({ preventScroll: true });
    announce(t('sheetOpened', { title: title }));
  }

  function closeSheet() {
    if (sheet.dialog.open) sheet.dialog.close();
  }

  /* Leaves the sheet URL without scrolling or adding a history entry. */
  function replaceHash(hash) {
    try {
      history.replaceState(null, '', hash || location.pathname + location.search);
    } catch (error) {
      try {
        history.replaceState(null, '', hash || '#');
      } catch (ignored) {
        /* Some browsers refuse history changes on file://; the sheet URL then simply stays. */
      }
    }
  }

  sheet.dialog.addEventListener('close', function () {
    state.sheet = null;
    if (sheet.observer) sheet.observer.disconnect();
    sheet.observer = null;
    if (/^#\/?(case|legal)\//.test(location.hash)) replaceHash(state.returnHash);
  });

  /* ----------------------------------------------------------------- router */

  function parseHash() {
    var raw = location.hash.replace(/^#\/?/, '');
    try {
      raw = decodeURIComponent(raw);
    } catch (error) {
      /* A malformed escape is treated as an unknown link. */
    }
    var parts = raw.split('/');
    if (parts[0] === 'case' && caseBySlug(parts[1])) return { type: 'case', id: parts[1] };
    if (parts[0] === 'legal' && Object.prototype.hasOwnProperty.call(D.legal, parts[1])) return { type: 'legal', id: parts[1] };
    if (parts[0] === 'station' && stationByKey(parts[1])) return { type: 'station', id: parts[1] };
    if (parts[0] === 'system' && systemById(parts[1])) return { type: 'system', id: parts[1] };
    if (parts.length === 1 && SECTIONS.indexOf(parts[0]) !== -1) return { type: 'section', id: parts[0] };
    return { type: 'none' };
  }

  var jump = false; // true while a deep link is resolved on load: arrive at once, without a long animated scroll

  function scrollBehavior() {
    return jump || reducedMotion.matches ? 'instant' : 'smooth';
  }

  function scrollTo(element, block) {
    element.scrollIntoView({ block: block || 'start', behavior: scrollBehavior() });
  }

  function revealStation(key) {
    setStation(key, true);
    var item = document.getElementById('station-' + key);
    scrollTo(item, 'center');
    $('.station-toggle', item).focus({ preventScroll: true });
  }

  function revealSystem(id) {
    setSystem(id, true);
    var tile = document.getElementById('system-' + id);
    scrollTo(tile, 'start');
    $('.mineral-toggle', tile).focus({ preventScroll: true });
  }

  function handleHash() {
    var route = parseHash();
    if (route.type === 'case' || route.type === 'legal') {
      openSheet(route.type, route.id);
      return;
    }
    state.returnHash = route.type === 'none' ? '' : location.hash;
    closeSheet();
    if (route.type === 'section') {
      if (route.id === SECTIONS[0]) window.scrollTo({ top: 0, behavior: scrollBehavior() });
      else scrollTo(document.getElementById(route.id));
    } else if (route.type === 'station') {
      revealStation(route.id);
    } else if (route.type === 'system') {
      revealSystem(route.id);
    }
  }

  /* A link to the current hash still has to act (reopen a sheet, scroll back to a section). */
  function go(hash) {
    if (location.hash === hash) handleHash();
    else location.hash = hash;
  }

  window.addEventListener('hashchange', handleHash);

  /* -------------------------------------------------------- theme, language */

  function setTheme(scheme, persist) {
    schemeMeta.content = scheme === 'dark' ? 'dark' : 'light';
    if (persist) store(STORE_THEME, scheme === 'dark' ? 'dark' : null);
  }

  function toggleTheme() {
    var next = schemeMeta.content === 'dark' ? 'light' : 'dark';
    setTheme(next, true);
    announce(t(next === 'dark' ? 'themeDarkOn' : 'themeLightOn'));
  }

  function applyShell() {
    var suffix = state.lang === 'en' ? 'En' : 'De';
    $$('[data-label-de]').forEach(function (element) {
      element.setAttribute('aria-label', element.dataset['label' + suffix]);
    });
    $$('[data-placeholder-de]').forEach(function (element) {
      element.setAttribute('placeholder', element.dataset['placeholder' + suffix]);
    });
    $$('.lang button').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.lang === state.lang));
    });
  }

  function setLang(lang) {
    if (lang === state.lang || !D.ui[lang]) return;
    state.lang = lang;
    root.lang = lang;
    store(STORE_LANG, lang);
    applyShell();
    var y = window.scrollY;
    renderView();
    if (state.sheet) renderSheet();
    window.scrollTo({ top: y, behavior: 'instant' });
    announce(t('langAnnounce'));
  }

  /* ------------------------------------------------------------ mobile menu */

  var menuButton = $('#menu-btn');
  var siteNav = $('#site-nav');

  function setMenu(open) {
    siteNav.dataset.open = String(open);
    menuButton.setAttribute('aria-expanded', String(open));
  }

  /* -------------------------------------------------------- quick navigator */

  var qn = {
    dialog: $('#qn'),
    input: $('#qn-input'),
    list: $('#qn-list'),
    empty: $('#qn-empty'),
    count: $('#qn-count'),
    items: [],
    visible: [],
    active: 0
  };
  var QN_GROUPS = ['groupSections', 'groupSystems', 'groupCases', 'groupStations', 'groupLegal', 'groupActions'];

  function buildNavIndex() {
    var items = [];
    var both = function (key) {
      return { de: D.ui.de[key], en: D.ui.en[key] };
    };
    var same = function (text) {
      return { de: text, en: text };
    };
    var add = function (group, label, hint, keywords, run) {
      var fixed = typeof label === 'function' ? { de: '', en: '' } : label;
      var hay = [fixed.de, fixed.en, hint ? hint.de : '', hint ? hint.en : '', keywords || ''].join(' ').toLowerCase();
      items.push({
        group: group,
        label: label,
        hint: hint,
        // Hyphenated names are also searchable without the hyphen ("idoit" finds "i-doit").
        hay: hay + ' ' + hay.replace(/-/g, ''),
        run: run
      });
    };
    var route = function (hash) {
      return function () {
        go(hash);
      };
    };

    SECTIONS.forEach(function (id, index) {
      add('groupSections', both(NAV_KEYS[index]), null, id, route('#' + id));
    });
    D.systems.forEach(function (system) {
      add('groupSystems', same(system.title), system.materialName, system.stack.join(' '), route('#system/' + system.id));
    });
    D.cases.forEach(function (item) {
      add(
        'groupCases',
        item.title,
        same(item.category),
        item.technologies.de.concat(item.technologies.en, [item.question.de, item.question.en]).join(' '),
        route('#case/' + item.slug)
      );
    });
    D.experience.forEach(function (entry) {
      add(
        'groupStations',
        { de: entry.role.de + ', ' + entry.short, en: entry.role.en + ', ' + entry.short },
        { de: periodFor(entry, 'de'), en: periodFor(entry, 'en') },
        [entry.company, entry.location].concat(entry.technologies.de, entry.technologies.en).join(' '),
        route('#station/' + entry.key)
      );
    });
    add('groupLegal', both('navImprint'), null, 'impressum imprint legal notice', route('#legal/imprint'));
    add('groupLegal', both('navPrivacy'), null, 'datenschutz privacy dsgvo gdpr', route('#legal/privacy'));

    add(
      'groupActions',
      function () {
        return both(schemeMeta.content === 'dark' ? 'themeToLight' : 'themeToDark');
      },
      null,
      'theme design farbschema color scheme dunkel hell dark light',
      toggleTheme
    );
    add('groupActions', both('actLang'), null, 'sprache language deutsch english german englisch', function () {
      setLang(state.lang === 'de' ? 'en' : 'de');
    });
    add('groupActions', both('actPrint'), null, 'pdf cv lebenslauf drucken print', printCv);
    add('groupActions', both('actCopyEmail'), same(D.site.email), 'mail kontakt contact kopieren copy', function () {
      copy(D.site.email, null, 'copyEmail');
    });
    return items;
  }

  var qnLabel = function (item) {
    return (typeof item.label === 'function' ? item.label() : item.label)[state.lang];
  };

  function setActiveOption(index) {
    var options = $$('.qn-option', qn.list);
    if (!options.length) {
      qn.input.removeAttribute('aria-activedescendant');
      return;
    }
    qn.active = (index + options.length) % options.length;
    options.forEach(function (option, i) {
      option.setAttribute('aria-selected', String(i === qn.active));
    });
    qn.input.setAttribute('aria-activedescendant', options[qn.active].id);
    options[qn.active].scrollIntoView({ block: 'nearest' });
  }

  function renderNav() {
    var raw = qn.input.value.trim();
    var query = raw.toLowerCase();
    var tokens = query.split(/\s+/).filter(Boolean);
    var rank = function (item) {
      var label = qnLabel(item).toLowerCase();
      if (label.indexOf(query) === 0) return 0;
      if (label.indexOf(' ' + query) !== -1) return 1;
      return label.indexOf(query) !== -1 ? 2 : 3;
    };
    var matches = qn.items.filter(function (item) {
      var hay = item.hay + ' ' + qnLabel(item).toLowerCase();
      return tokens.every(function (token) {
        return hay.indexOf(token) !== -1;
      });
    });
    var html = '';
    var index = 0;
    qn.visible = [];
    QN_GROUPS.forEach(function (group) {
      var rows = matches.filter(function (item) {
        return item.group === group;
      });
      if (!rows.length) return;
      if (query) {
        rows.sort(function (a, b) {
          return rank(a) - rank(b);
        });
      }
      html += '<div role="group" aria-labelledby="qn-' + group + '"><p class="qn-group" id="qn-' + group + '" role="presentation">' + esc(t(group)) + '</p>';
      rows.forEach(function (item) {
        var hint = item.hint ? item.hint[state.lang] : '';
        html +=
          '<div class="qn-option" role="option" id="qn-option-' + index + '" data-index="' + index + '" aria-selected="false">' +
          '<span class="qn-label">' + esc(qnLabel(item)) + '</span>' +
          (hint ? '<span class="qn-meta">' + esc(hint) + '</span>' : '') +
          '</div>';
        qn.visible.push(item);
        index += 1;
      });
      html += '</div>';
    });
    qn.list.innerHTML = html;
    qn.list.hidden = !qn.visible.length;
    qn.empty.hidden = !!qn.visible.length;
    qn.empty.textContent = qn.visible.length ? '' : t('quickNavEmpty', { q: raw });
    qn.input.setAttribute('aria-expanded', String(!!qn.visible.length));
    qn.count.textContent = qn.visible.length === 1 ? t('quickNavCountOne') : t('quickNavCount', { n: qn.visible.length });
    setActiveOption(0);
  }

  function openNav() {
    if (qn.dialog.open) return;
    qn.input.value = '';
    renderNav();
    qn.dialog.showModal();
    qn.list.scrollTop = 0;
  }

  function runOption(index) {
    var item = qn.visible[index];
    if (!item) return;
    qn.dialog.close();
    item.run();
  }

  qn.input.addEventListener('input', renderNav);
  qn.input.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveOption(qn.active + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveOption(qn.active - 1);
    } else if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      runOption(qn.active);
    }
  });
  qn.list.addEventListener('click', function (event) {
    var option = event.target instanceof Element ? event.target.closest('.qn-option') : null;
    if (option) runOption(Number(option.dataset.index));
  });
  qn.list.addEventListener('pointermove', function (event) {
    var option = event.target instanceof Element ? event.target.closest('.qn-option') : null;
    if (option && Number(option.dataset.index) !== qn.active) {
      qn.active = Number(option.dataset.index);
      $$('.qn-option', qn.list).forEach(function (item, i) {
        item.setAttribute('aria-selected', String(i === qn.active));
      });
      qn.input.setAttribute('aria-activedescendant', option.id);
    }
  });

  /* closedby="any" gives click-outside dismissal; where it is missing, compare the pointer position
     with the dialog box so clicks on the dialog's own padding do not close it. */
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    [qn.dialog, sheet.dialog].forEach(function (dialog) {
      var outside = function (event) {
        var box = dialog.getBoundingClientRect();
        return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
      };
      var pressedOutside = false;
      dialog.addEventListener('pointerdown', function (event) {
        pressedOutside = event.target === dialog && outside(event);
      });
      dialog.addEventListener('pointerup', function (event) {
        if (pressedOutside && event.target === dialog && outside(event)) dialog.close();
      });
    });
  }

  /* ------------------------------------------------------------------ events */

  document.addEventListener('click', function (event) {
    var target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    var link = target.closest('a[data-go]');
    if (link) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      setMenu(false);
      go(link.getAttribute('href'));
      return;
    }

    var control = target.closest('button');
    if (!control) return;

    if (control.dataset.system) {
      setSystem(state.system === control.dataset.system ? null : control.dataset.system);
    } else if (control.dataset.station) {
      setStation(control.dataset.station, control.getAttribute('aria-expanded') !== 'true');
    } else if (control.hasAttribute('data-tech')) {
      state.tech = control.dataset.tech || null;
      applyFilter();
    } else if (control.dataset.step) {
      var section = document.getElementById('arc-step-' + control.dataset.step);
      section.scrollIntoView({ block: 'start', behavior: scrollBehavior() });
      $('h3', section).focus({ preventScroll: true });
    } else if (control.dataset.action === 'print') {
      printCv();
    } else if (control.dataset.action === 'copy-email') {
      copy(D.site.email, control, 'copyEmail');
    } else if (control.dataset.action === 'copy-message') {
      copy(messageText(), control, 'copyText');
    } else if (control.dataset.lang) {
      setLang(control.dataset.lang);
    } else if (control.id === 'theme-toggle') {
      toggleTheme();
    } else if (control.id === 'menu-btn') {
      setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
    } else if (control.id === 'qn-trigger') {
      openNav();
    } else if (control.id === 'sheet-close') {
      closeSheet();
    }
  });

  document.addEventListener('input', function (event) {
    var control = event.target instanceof Element ? event.target.closest('[data-field]') : null;
    if (!control) return;
    state.form[control.dataset.field] = control.value;
    updatePreview();
  });

  /* Enter in a single-line field opens the draft in the mail app instead of reloading the page. */
  document.addEventListener('submit', function (event) {
    if (!(event.target instanceof Element) || event.target.id !== 'composer') return;
    event.preventDefault();
    window.location.href = $('#mail-open').href;
  });

  document.addEventListener('keydown', function (event) {
    if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openNav();
    } else if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true' && !qn.dialog.open && !sheet.dialog.open) {
      setMenu(false);
      menuButton.focus();
    }
  });

  /* ----------------------------------------------------------- micro-craft */

  /* Edge sheen: a glint that follows the pointer along the border of a surface. Fine pointers only. */
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  var lit = null;
  var sheenFrame = 0;
  var sheenEvent = null;

  function dropSheen() {
    if (lit) lit.classList.remove('is-lit');
    lit = null;
  }

  document.addEventListener(
    'pointermove',
    function (event) {
      if (!finePointer.matches || reducedMotion.matches) return;
      sheenEvent = event;
      if (sheenFrame) return;
      sheenFrame = window.requestAnimationFrame(function () {
        sheenFrame = 0;
        var surface = sheenEvent.target instanceof Element ? sheenEvent.target.closest('.sheen') : null;
        if (lit !== surface) dropSheen();
        if (!surface) return;
        var box = surface.getBoundingClientRect();
        surface.style.setProperty('--mx', sheenEvent.clientX - box.left + 'px');
        surface.style.setProperty('--my', sheenEvent.clientY - box.top + 'px');
        surface.classList.add('is-lit');
        lit = surface;
      });
    },
    { passive: true }
  );
  root.addEventListener('pointerleave', dropSheen);

  /* Reading progress is a CSS scroll-driven animation; this listener only serves browsers without it. */
  if (!(window.CSS && CSS.supports && CSS.supports('animation-timeline', 'scroll()'))) {
    var progress = $('#progress');
    var progressFrame = 0;
    var paintProgress = function () {
      progressFrame = 0;
      if (reducedMotion.matches) return;
      var scrollable = root.scrollHeight - window.innerHeight;
      progress.style.transform = 'scaleX(' + (scrollable > 0 ? Math.min(1, window.scrollY / scrollable) : 0) + ')';
    };
    window.addEventListener(
      'scroll',
      function () {
        if (!progressFrame) progressFrame = window.requestAnimationFrame(paintProgress);
      },
      { passive: true }
    );
  }

  /* -------------------------------------------------------------------- init */

  $('#header-tools').hidden = false;
  $('#qn-kbd').textContent = /Mac|iPhone|iPad/.test(navigator.platform || '') ? '⌘K' : 'Ctrl K';
  setMenu(false);
  applyShell();
  renderView();
  qn.items = buildNavIndex();
  if (location.hash.length > 1) {
    jump = true;
    handleHash();
    jump = false;
  }
})();
