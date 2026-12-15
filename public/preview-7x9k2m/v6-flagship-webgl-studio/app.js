/*
 * app.js — rendering, routing and interaction of Prototype 6.
 *
 * The home view is a monograph in five acts (Auftakt, System, Praxis, Werdegang, Kontakt). Content
 * comes from data.js, interface wording from i18n.js, icons from vendor/lucide-icons.js. The WebGL
 * sculpture lives in webgl-scene.js, which also owns the camera stop of every act; this file tells
 * it which act is on screen, where its DOM anchor sits, which domain is selected and which theme
 * and motion mode apply.
 *
 * Relations between domains, CV stations and case studies are derived from identical technology
 * tags (same alias rule as src/lib/content.ts). Nothing is hand-assigned and nothing is invented.
 * Classic script (no modules) so the prototype also runs from file://.
 */
(function () {
  'use strict';

  const D = window.TS_DATA;
  const UI = window.TS_UI;
  const ICONS = window.TS_ICONS || {};
  if (!D || !UI) return;

  const root = document.documentElement;
  const gsap = window.gsap || null;
  const ScrollTrigger = window.ScrollTrigger || null;
  const query = new URLSearchParams(window.location.search);

  const STORE = { theme: 'ts_v6_theme', locale: 'ts_v6_locale', motion: 'ts_v6_motion' };
  const VIEWS = ['home', 'impressum', 'datenschutz'];
  const VIEW_ICONS = { impressum: 'scale', datenschutz: 'shield-check' };
  const FIELD_LIMITS = { name: 120, email: 180, subject: 180, message: 4000 };
  const IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || '');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const wideQuery = window.matchMedia('(min-width: 980px)');

  // Orthographic node layout for the 2D fallback; mirrors webgl-scene.js when that script is present.
  const NODE_LAYOUT =
    window.TSScene && window.TSScene.layout
      ? window.TSScene.layout()
      : [
          { x: -0.69, y: -0.39 },
          { x: 0.63, y: -0.45 },
          { x: 0.78, y: 0.24 },
          { x: 0.04, y: 0.63 },
          { x: -0.78, y: 0.27 },
        ];

  const state = {
    locale: root.lang === 'en' ? 'en' : 'de',
    theme: root.dataset.theme === 'light' ? 'light' : 'dark',
    motion: root.dataset.motion === 'eco' ? 'eco' : 'full',
    view: 'home',
    chapter: 'intro',
    domain: -1,
    hoverNode: -1,
    caseIndex: 0,
    stepIndex: 0,
    caseTech: '',
    dialogCase: 0,
    careerDomain: -1,
    careerTech: '',
    careerTechLabel: '',
    hoverTech: '',
    expanded: {},
    form: { name: '', email: '', subject: '', message: '' },
    formErrors: {},
    formTried: false,
    paletteQuery: '',
    paletteActive: 0,
    webgl: false,
    stats: null,
  };

  const dom = {
    header: document.querySelector('[data-header]'),
    rail: document.querySelector('[data-chapter-rail]'),
    footer: document.querySelector('[data-footer]'),
    print: document.querySelector('[data-print-sheet]'),
    progress: document.querySelector('[data-progress]'),
    live: document.getElementById('live'),
    main: document.getElementById('main'),
    canvas: document.getElementById('gl'),
    menu: document.getElementById('menu-dialog'),
    palette: document.getElementById('palette-dialog'),
    caseDialog: document.getElementById('case-dialog'),
    views: {},
    stage: null,
    labels: [],
    labelWidths: [],
    labelTop: 56,
    labelBottom: 70,
  };
  VIEWS.forEach((name) => {
    // Scoped to <main>: the root element carries data-view as well (current view, used by CSS).
    dom.views[name] = dom.main.querySelector('[data-view="' + name + '"]');
  });

  let scene = null;
  let lenis = null;
  let lenisTick = null;
  let ctx = null;
  let entranceDone = false;
  let paletteItems = [];
  let pickFrame = 0;
  let copyTimer = 0;

  // ------------------------------------------------------------------ helpers

  const $ = (selector, scope) => (scope || document).querySelector(selector);
  const $$ = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));
  const byId = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, '0');
  const t = () => UI[state.locale];
  const L = (entry) => entry[state.locale];
  const canAnimate = () => !!gsap && state.motion === 'full';

  const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ESCAPES[char]);
  const fmt = (template, vars) =>
    template.replace(/\{(\w+)\}/g, (match, key) => (vars && vars[key] != null ? String(vars[key]) : match));

  function icon(name, className) {
    const body = ICONS[name];
    if (!body) return '';
    return (
      '<svg class="icon' +
      (className ? ' ' + className : '') +
      '" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.75" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      body +
      '</svg>'
    );
  }

  function save(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      // Private mode or blocked storage: the choice simply lasts for this visit.
    }
  }

  function announce(message) {
    dom.live.textContent = '';
    window.requestAnimationFrame(() => {
      dom.live.textContent = message;
    });
  }

  // Same normalisation as src/lib/content.ts: lower case plus the two repository aliases.
  function techKey(label) {
    const key = String(label).trim().toLowerCase();
    return D.techAliases[key] || key;
  }

  function monthYear(value) {
    const parts = value.split('-');
    return parts[1] + '.' + parts[0];
  }

  function periodOf(station) {
    return monthYear(station.startDate) + ' – ' + (station.endDate ? monthYear(station.endDate) : t().career.present);
  }

  const monthIndex = (value) => {
    const parts = value.split('-');
    return Number(parts[0]) * 12 + Number(parts[1]) - 1;
  };

  // ------------------------------------------------------------------ derived model (per locale)

  const models = {};

  function model() {
    if (models[state.locale]) return models[state.locale];
    const locale = state.locale;

    const clusters = D.skillClusters[locale].map((cluster, index) => ({
      index,
      id: UI.domains[index].id,
      icon: UI.domains[index].icon,
      short: UI.domains[index].short,
      title: cluster.title,
      description: cluster.description,
      note: cluster.note,
      items: cluster.items,
      keys: cluster.items.map(techKey),
    }));

    const stations = D.experience.map((entry, index) => {
      const copy = entry[locale];
      return {
        index,
        key: entry.key,
        logo: entry.logo,
        current: entry.current,
        startDate: entry.startDate,
        endDate: entry.endDate,
        role: copy.role,
        company: copy.company,
        location: copy.location,
        summary: copy.summary,
        highlights: copy.highlights,
        technologies: copy.technologies,
        keys: copy.technologies.map(techKey),
      };
    });

    const projects = D.projects.map((entry, index) =>
      Object.assign({ index, key: entry.key, slug: entry.slug, keys: entry[locale].technologies.map(techKey) }, entry[locale]),
    );

    const sharedLabels = (cluster, entry) =>
      entry.technologies.filter((label, position) => cluster.keys.indexOf(entry.keys[position]) >= 0);

    clusters.forEach((cluster) => {
      cluster.stations = stations
        .map((entry) => ({ entry, shared: sharedLabels(cluster, entry) }))
        .filter((link) => link.shared.length);
      cluster.projects = projects
        .map((entry) => ({ entry, shared: sharedLabels(cluster, entry) }))
        .filter((link) => link.shared.length);
      const hit = {};
      cluster.stations.forEach((link) => link.entry.keys.forEach((key) => (hit[key] = true)));
      cluster.sharedItems = cluster.items.filter((item, position) => hit[cluster.keys[position]]);
    });

    const tally = (entries) => {
      const map = new Map();
      entries.forEach((entry) => {
        const seen = {};
        entry.technologies.forEach((label, position) => {
          const key = entry.keys[position];
          const row = map.get(key) || { key, label, count: 0 };
          if (label.toLowerCase() === key) row.label = label;
          if (!seen[key]) row.count += 1;
          seen[key] = true;
          map.set(key, row);
        });
      });
      return Array.from(map.values());
    };

    const start = Math.min.apply(
      null,
      stations.map((entry) => monthIndex(entry.startDate)),
    );
    const today = new Date();
    const end = today.getFullYear() * 12 + today.getMonth() + 1;
    const total = Math.max(end - start, 1);
    stations.forEach((entry) => {
      const from = monthIndex(entry.startDate);
      const to = entry.endDate ? monthIndex(entry.endDate) + 1 : end;
      entry.from = ((from - start) / total) * 100;
      entry.span = ((to - from) / total) * 100;
    });
    const ticks = [{ at: 0, label: String(Math.floor(start / 12)) }];
    for (let year = Math.floor(start / 12) + 1; year * 12 < end; year += 1) {
      const at = ((year * 12 - start) / total) * 100;
      if ((year - Math.floor(start / 12)) % 3 === 0 && at > 9 && at < 88) ticks.push({ at, label: String(year) });
    }
    ticks.push({ at: 100, label: String(today.getFullYear()) });

    models[locale] = {
      clusters,
      stations,
      projects,
      stationTech: tally(stations).filter((row) => row.count >= 2),
      projectTech: tally(projects).sort((a, b) => b.count - a.count),
      ticks,
    };
    return models[locale];
  }

  // ------------------------------------------------------------------ rendering: chrome

  function localeSeg(scope, extra) {
    const u = t();
    return `
      <div class="seg${extra || ''}" role="group" aria-label="${esc(u.controls.locale)}">
        <button type="button" data-locale="de" data-focus-key="${scope}-de" lang="de"><span aria-hidden="true">DE</span><span class="sr-only">${esc(u.controls.localeDe)}</span></button>
        <button type="button" data-locale="en" data-focus-key="${scope}-en" lang="en"><span aria-hidden="true">EN</span><span class="sr-only">${esc(u.controls.localeEn)}</span></button>
      </div>`;
  }

  const themeButton = (scope, extra, verbose) =>
    `<button type="button" class="tool${verbose ? '' : ' tool-icon'}${extra || ''}" data-action="theme" data-focus-key="${scope}-theme"${verbose ? ' data-verbose="true"' : ''}></button>`;

  const motionButton = (scope, extra) =>
    `<button type="button" class="tool${extra || ''}" data-action="motion" data-focus-key="${scope}-motion"></button>`;

  function renderHeader() {
    const u = t();
    const nav = UI.chapters
      .slice(1)
      .map(
        (id, index) =>
          `<li><a href="#/${id}" data-chapter-link="${id}"><span class="num" aria-hidden="true">${pad(index + 2)}</span>${esc(u.chapters[id])}</a></li>`,
      )
      .join('');
    return `
      <div class="header-inner">
        <a class="brand" href="#/">
          <span class="brand-mark" aria-hidden="true">TS</span>
          <span class="brand-text"><span class="brand-name">${esc(D.site.name)}</span><span class="brand-role">DevOps Engineer</span></span>
        </a>
        <nav class="chapter-nav" aria-label="${esc(u.nav.main)}"><ul>${nav}</ul></nav>
        <div class="header-tools">
          <button type="button" class="tool tool-palette" data-action="palette" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" aria-label="${esc(u.controls.palette)}">
            ${icon('search')}<span class="tool-label">${esc(u.controls.paletteShort)}</span><kbd class="kbd" aria-hidden="true">${IS_MAC ? '⌘ K' : 'Ctrl K'}</kbd>
          </button>
          ${localeSeg('hdr', ' only-wide')}
          ${themeButton('hdr', ' only-wide', false)}
          ${motionButton('hdr', ' only-wide')}
          <button type="button" class="tool tool-icon menu-btn" data-action="menu" aria-haspopup="dialog" aria-label="${esc(u.nav.menu)}">${icon('menu')}</button>
        </div>
      </div>`;
  }

  function renderRail() {
    return (
      UI.chapters
        .map((id, index) => `<div class="rail-item" data-rail="${id}"><span>${pad(index + 1)}</span><span class="rail-tick"></span></div>`)
        .join('') + '<div class="rail-progress" data-rail-progress>00 %</div>'
    );
  }

  function profileLinks() {
    const u = t();
    return [
      ['GitHub', D.site.social.github],
      ['LinkedIn', D.site.social.linkedin],
      ['Xing', D.site.social.xing],
    ]
      .map(
        ([label, href]) =>
          `<li><a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}${icon('arrow-up-right')}<span class="sr-only">(${esc(u.palette.external)})</span></a></li>`,
      )
      .join('');
  }

  function renderFooter() {
    const u = t();
    const pages = VIEWS.slice(1)
      .map((name) => `<li><a href="#/${name}">${icon(VIEW_ICONS[name])}${esc(u.views[name])}</a></li>`)
      .join('');
    return `
      <div class="wrap">
        <div class="footer-grid">
          <div class="footer-brand">
            <p class="footer-name">${esc(D.site.name)}</p>
            <p>${esc(L(D.site).jobTitle)}</p>
            <p><a href="mailto:${esc(D.site.email)}">${esc(D.site.email)}</a></p>
          </div>
          <nav class="footer-nav" aria-label="${esc(u.nav.footer)}">
            <p class="label">${esc(u.nav.footer)}</p>
            <ul>${pages}</ul>
          </nav>
          <div class="footer-nav">
            <p class="label">${esc(L(D.contact).profiles)}</p>
            <ul>${profileLinks()}</ul>
            <button type="button" data-action="top">${icon('arrow-down', 'flip')}${esc(u.footer.top)}</button>
          </div>
        </div>
        <div class="footer-note">
          <p>${esc(u.footer.note)}</p>
          <p>${esc(u.footer.credits)}</p>
        </div>
      </div>`;
  }

  function renderMenu() {
    const u = t();
    const chapters = UI.chapters
      .map(
        (id, index) =>
          `<li><a href="#/${id === 'intro' ? '' : id}"><span class="num" aria-hidden="true">${pad(index + 1)}</span>${esc(u.chapters[id])}</a></li>`,
      )
      .join('');
    const pages = VIEWS.slice(1)
      .map((name) => `<li><a href="#/${name}">${esc(u.views[name])}</a></li>`)
      .join('');
    return `
      <div class="menu-inner">
        <div class="dialog-head">
          <h2 class="label" id="menu-title">${esc(u.nav.menu)}</h2>
          <button type="button" class="tool tool-icon dialog-close" data-close-dialog aria-label="${esc(u.nav.close)}">${icon('x')}</button>
        </div>
        <div class="menu-body">
          <nav aria-label="${esc(u.nav.main)}"><ul class="menu-list">${chapters}</ul></nav>
          <nav aria-label="${esc(u.nav.footer)}"><ul class="menu-list is-small">${pages}</ul></nav>
          <div class="menu-settings">
            <p class="label">${esc(u.controls.settings)}</p>
            <div class="setting"><span>${esc(u.controls.locale)}</span>${localeSeg('menu', '')}</div>
            <div class="setting">${themeButton('menu', '', true)}</div>
            <div class="setting">${motionButton('menu', '')}</div>
          </div>
        </div>
      </div>`;
  }

  // ------------------------------------------------------------------ rendering: home chapters

  function plate(image, alt, number, caption, mask, eager) {
    return `
      <div class="plate-frame"><img class="plate-img" data-parallax src="${esc(image.src)}" alt="${esc(alt)}" width="${image.w}" height="${image.h}" decoding="async" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} /></div>
      <figcaption class="plate-cap" data-mask-cap="${mask}"><span>${number}</span><span>${esc(caption)}</span></figcaption>`;
  }

  function latticeSvg(interactive) {
    const points = NODE_LAYOUT.map((node) => [50 + node.x * 42, 50 + node.y * 42]);
    const polygon = (count, radius, rotation) =>
      Array.from({ length: count }, (unused, index) => {
        const angle = rotation + (index / count) * Math.PI * 2;
        return (50 + Math.cos(angle) * radius).toFixed(2) + ',' + (50 + Math.sin(angle) * radius).toFixed(2);
      }).join(' ');
    let arcs = '';
    for (let a = 0; a < points.length; a += 1) {
      for (let b = a + 1; b < points.length; b += 1) {
        const mx = (points[a][0] + points[b][0]) / 2;
        const my = (points[a][1] + points[b][1]) / 2;
        const length = Math.hypot(mx - 50, my - 50) || 1;
        const cx = mx + ((mx - 50) / length) * 9;
        const cy = my + ((my - 50) / length) * 9;
        arcs += `<path class="l-arc" data-arc="${a}-${b}" d="M${points[a][0].toFixed(2)} ${points[a][1].toFixed(2)} Q${cx.toFixed(2)} ${cy.toFixed(2)} ${points[b][0].toFixed(2)} ${points[b][1].toFixed(2)}"/>`;
      }
    }
    const nodes = points
      .map(
        (point, index) =>
          `<rect class="l-node" data-fnode="${index}" x="${(point[0] - 1.6).toFixed(2)}" y="${(point[1] - 1.6).toFixed(2)}" width="3.2" height="3.2" transform="rotate(45 ${point[0].toFixed(2)} ${point[1].toFixed(2)})"/>`,
      )
      .join('');
    return `
      <svg class="lattice-svg" viewBox="0 0 100 100" preserveAspectRatio="${interactive ? 'none' : 'xMidYMid meet'}" aria-hidden="true" focusable="false">
        <ellipse class="l-hair" cx="50" cy="50" rx="45" ry="15" transform="rotate(-18 50 50)"/>
        <ellipse class="l-hair" cx="50" cy="50" rx="46" ry="11" transform="rotate(34 50 50)"/>
        <ellipse class="l-hair" cx="50" cy="50" rx="43" ry="30" transform="rotate(72 50 50)"/>
        <polygon class="l-hair" points="${polygon(5, 31, -Math.PI / 2)}"/>
        <polygon class="l-hair" points="${polygon(10, 21, 0.2)}"/>
        ${arcs}
        <polygon class="l-core" points="${polygon(6, 12, Math.PI / 6)}"/>
        <polygon class="l-hair" points="${polygon(3, 12, Math.PI / 6)}"/>
        <polygon class="l-hair" points="${polygon(3, 12, Math.PI / 6 + Math.PI)}"/>
        ${nodes}
      </svg>`;
  }

  // Act 01 — Auftakt: a two-line headline, one calm sentence, the portrait plate and the spec bar.
  function renderIntro() {
    const u = t();
    const home = L(D.home);
    // Two fixed lines; every word sits in its own mask for the entrance.
    const lines = home.titleLines
      .map(
        (line) =>
          `<span class="line">${line
            .split(/\s+/)
            .map((word) => `<span class="w"><span class="wi">${esc(word)}</span></span>`)
            .join(' ')}</span>`,
      )
      .join(' ');
    const facts = home.facts
      .map((fact) => `<div class="fact"><dt class="label">${esc(fact.label)}</dt><dd>${esc(fact.values.join(' · '))}</dd></div>`)
      .join('');
    return `
      <section class="chapter chapter-intro" id="intro" data-chapter="intro" aria-labelledby="intro-title">
        <div class="wrap">
          <div class="hero">
            <div class="hero-copy">
              <p class="eyebrow"><span class="eyebrow-num">01</span><span>${esc(D.site.name)}</span></p>
              <h1 class="hero-title" id="intro-title" data-chapter-title tabindex="-1">${lines}</h1>
              <p class="hero-intro">${esc(home.intro)}</p>
              <div class="hero-actions">
                <a class="btn btn-primary" data-magnetic href="#/work">${esc(home.work)}${icon('arrow-right')}</a>
                <a class="btn" data-magnetic href="#/contact">${esc(home.contact)}</a>
              </div>
            </div>
            <div class="hero-visual">
              <div class="hero-gl" data-gl-anchor="intro" aria-hidden="true"></div>
              <div class="hero-fallback" aria-hidden="true">${latticeSvg(false)}</div>
              <figure class="hero-plate">${plate(D.images.hero, home.portraitAlt, '01', u.hero.plate, 'hero', true)}</figure>
            </div>
          </div>
          <dl class="hero-facts">${facts}</dl>
          <a class="scroll-cue" href="#/system">${icon('arrow-down')}${esc(u.hero.scroll)}</a>
        </div>
      </section>`;
  }

  // Act 02 — System: the interactive sculpture, first-person notes per domain, the leverage strip.
  function renderSystem() {
    const u = t();
    const system = L(D.system);
    const m = model();
    const labels = m.clusters
      .map((cluster, index) => {
        const node = NODE_LAYOUT[index];
        const length = Math.hypot(node.x, node.y) || 1;
        const sx = 50 + node.x * 42 + (node.x / length) * 8;
        const sy = 50 + node.y * 42 + (node.y / length) * 8;
        return `<button type="button" class="node-label" tabindex="-1" data-node="${index}" style="--fx:${(4 + sx * 0.92).toFixed(2)}%;--fy:${(6 + sy * 0.84).toFixed(2)}%">${icon(cluster.icon)}${esc(cluster.short)}</button>`;
      })
      .join('');
    const tabs = m.clusters
      .map(
        (cluster, index) =>
          `<button type="button" role="tab" class="domain-tab" id="domain-tab-${index}" data-domain="${index}" aria-controls="domain-panel"><span class="tab-num" aria-hidden="true">${pad(index + 1)}</span>${icon(cluster.icon)}<span class="tab-full">${esc(cluster.title)}</span><span class="tab-short">${esc(cluster.short)}</span></button>`,
      )
      .join('');
    // Every leverage card points at its proof: a case study or a career station.
    const leverage = D.leverage
      .map((entry, index) => {
        const copy = entry[state.locale];
        let proof = '';
        if (entry.proof.type === 'case') {
          const project = m.projects.find((item) => item.key === entry.proof.key);
          if (project) proof = `<button type="button" class="proof-link" data-open-case="${project.index}">${icon('file-text')}<span><span class="proof-kind">${esc(u.system.proofCase)}</span>${esc(project.title)}</span>${icon('arrow-right')}</button>`;
        } else {
          const station = m.stations.find((item) => item.key === entry.proof.key);
          if (station) proof = `<button type="button" class="proof-link" data-goto-station="${station.key}">${icon('briefcase')}<span><span class="proof-kind">${esc(u.system.proofStation)}</span>${esc(station.company)}</span>${icon('arrow-right')}</button>`;
        }
        return `<li class="leverage-card"><span class="label" aria-hidden="true">${pad(index + 1)}</span><h4>${esc(copy.title)}</h4><p>${esc(copy.text)}</p>${proof}</li>`;
      })
      .join('');
    const metric = (key, label, wide) => `<div${wide ? ' class="tm-wide"' : ''}><dt>${esc(label)}</dt><dd data-tm="${key}">–</dd></div>`;
    return `
      <section class="chapter chapter-system" id="system" data-chapter="system" aria-labelledby="system-title">
        <div class="wrap">
          <header class="chapter-head">
            <p class="eyebrow"><span class="eyebrow-num">02</span><span>${esc(u.chapters.system)}</span></p>
            <h2 class="chapter-title" id="system-title" data-chapter-title tabindex="-1">${esc(system.title)}</h2>
            <p class="lede">${esc(system.lede)}</p>
          </header>
          <div class="stage">
            <div class="stage-left">
              <div class="stage-window" data-stage>
                <div class="stage-gl" data-gl-anchor="system" aria-hidden="true"></div>
                <div class="stage-fallback" aria-hidden="true" data-fallback>${latticeSvg(true)}</div>
                <div class="stage-labels" aria-hidden="true">${labels}</div>
                <p class="stage-hint">${icon('mouse-pointer-click')}<span data-stage-hint>${esc(u.system.hint)}</span></p>
                <div class="stage-hud">
                  <dl class="telemetry" aria-hidden="true">
                    ${metric('act', u.telemetry.chapter, true)}${metric('api', u.telemetry.renderer)}${metric('calls', u.telemetry.calls, true)}${metric('points', u.telemetry.points, true)}${metric('fps', u.telemetry.fps)}${metric('mode', u.telemetry.mode)}
                  </dl>
                  ${motionButton('stage', '')}
                </div>
              </div>
              <p class="stage-note" data-stage-note hidden>${esc(u.system.webglOff)}</p>
            </div>
            <div class="stage-panel">
              <div class="domain-rail" role="tablist" aria-label="${esc(u.system.rail)}">
                <button type="button" role="tab" class="domain-tab" id="domain-tab-all" data-domain="-1" aria-controls="domain-panel">${icon('layers')}<span>${esc(u.system.overview)}</span></button>
                ${tabs}
              </div>
              <div class="domain-panel" id="domain-panel" role="tabpanel" tabindex="0" data-domain-panel></div>
            </div>
          </div>
          <div class="leverage">
            <div class="leverage-head" data-reveal>
              <p class="label">${esc(system.leverageLabel)}</p>
              <h3 class="leverage-title">${esc(system.leverageTitle)}</h3>
            </div>
            <ol class="leverage-list">${leverage}</ol>
          </div>
        </div>
      </section>`;
  }

  function domainPanelHtml() {
    const u = t();
    const m = model();
    if (state.domain < 0) {
      const list = m.clusters
        .map(
          (cluster) =>
            `<li><button type="button" data-pick-domain="${cluster.index}">${icon(cluster.icon)}<span class="ov-text"><span class="ov-title">${esc(cluster.title)}</span><span class="ov-desc">${esc(cluster.description)}</span></span>${icon('chevron-right')}</button></li>`,
        )
        .join('');
      return `
        <p class="label">${esc(u.system.overview)}</p>
        <h3 class="domain-title">${esc(u.system.overviewTitle)}</h3>
        <ul class="overview-list">${list}</ul>`;
    }
    const cluster = m.clusters[state.domain];
    const chips = cluster.items.map((item) => `<li class="chip">${esc(item)}</li>`).join('');
    const stations = cluster.stations
      .map(
        (link) =>
          `<li><button type="button" data-goto-station="${link.entry.key}">${esc(link.entry.company)} · ${esc(link.entry.role)}</button><span class="meta">${esc(link.shared.join(' · '))}</span></li>`,
      )
      .join('');
    const cases = cluster.projects
      .map(
        (link) =>
          `<li><button type="button" data-open-case="${link.entry.index}">${esc(link.entry.title)}</button><span class="meta">${esc(link.shared.join(' · '))}</span></li>`,
      )
      .join('');
    const links =
      stations || cases
        ? `${stations ? `<div class="domain-block"><h4 class="label">${esc(u.system.stations)}</h4><ul class="link-list">${stations}</ul></div>` : ''}
           ${cases ? `<div class="domain-block"><h4 class="label">${esc(u.system.cases)}</h4><ul class="link-list">${cases}</ul></div>` : ''}
           <p class="muted-note">${esc(u.system.derived)}</p>`
        : `<div class="domain-block"><p class="muted-note">${esc(u.system.none)}</p></div>`;
    return `
      <p class="label"><span class="eyebrow-num">${pad(state.domain + 1)}</span>${pad(m.clusters.length)}</p>
      <h3 class="domain-title">${esc(cluster.title)}</h3>
      <div class="domain-note"><h4 class="label">${esc(u.system.note)}</h4><p>${esc(cluster.note)}</p></div>
      <div class="domain-block"><h4 class="label">${esc(u.system.topics)}</h4><ul class="chips">${chips}</ul></div>
      ${links}
      ${stations ? `<button type="button" class="btn" data-trace-domain="${state.domain}">${icon('waypoints')}${esc(u.system.trace)}</button>` : ''}`;
  }

  // Act 03 — Praxis: three anonymised cases as a stepped showcase; the full text opens in the reader.
  function renderWork() {
    const u = t();
    const work = L(D.work);
    const m = model();
    const pills = m.projectTech
      .map((row) => `<button type="button" class="pill" data-case-tech="${esc(row.key)}" data-label="${esc(row.label)}">${esc(row.label)}</button>`)
      .join('');
    const tabs = m.projects
      .map(
        (project, index) =>
          `<button type="button" role="tab" class="case-tab" id="case-tab-${index}" data-case="${index}" aria-controls="case-stage"><span class="case-num" aria-hidden="true">${pad(index + 1)}</span><span class="case-title">${esc(project.title)}</span><span class="case-cat">${esc(project.category)}</span></button>`,
      )
      .join('');
    const labels = L(D.projectLabels).sections;
    const steps = UI.steps
      .map(
        (key, index) =>
          `<button type="button" role="tab" class="step-tab" id="step-tab-${index}" data-step="${index}" aria-controls="step-panel"><span class="step-n">${icon(UI.stepIcons[key])}${pad(index + 1)}</span><span class="step-l">${esc(labels[key].nav)}</span></button>`,
      )
      .join('');
    return `
      <section class="chapter chapter-work" id="work" data-chapter="work" aria-labelledby="work-title">
        <div class="wrap">
          <header class="chapter-head">
            <p class="eyebrow"><span class="eyebrow-num">03</span><span>${esc(u.chapters.work)}</span></p>
            <h2 class="chapter-title" id="work-title" data-chapter-title tabindex="-1">${esc(work.title)}</h2>
            <p class="lede">${esc(work.lede)}</p>
          </header>
          <div class="filter" role="group" aria-labelledby="work-filter-label" data-reveal>
            <span class="label filter-label" id="work-filter-label">${icon('filter')}${esc(u.work.filter)}</span>
            <button type="button" class="pill" data-case-tech="">${esc(u.work.all)}</button>
            ${pills}
          </div>
          <p class="filter-status" role="status" data-work-status></p>
          <div class="cinema">
            <div class="case-tabs" role="tablist" aria-label="${esc(u.work.choose)}">${tabs}</div>
            <div class="case-stage" id="case-stage" role="tabpanel" data-case-stage>
              <div class="case-head" data-case-head></div>
              <div class="steps" role="tablist" aria-label="${esc(u.work.sections)}">${steps}</div>
              <div class="step-panel" id="step-panel" role="tabpanel" tabindex="0" data-step-panel>
                <header class="step-head" data-step-head></header>
                <figure class="plan" data-step-plan hidden>
                  <div class="plan-head">
                    <p class="label plan-sheet" data-plan-sheet></p>
                    <div class="seg plan-flip" role="group" aria-label="${esc(u.work.flip)}">
                      <button type="button" data-flip="problem">${esc(labels.problem.nav)}</button>
                      <button type="button" data-flip="solution">${esc(labels.solution.nav)}</button>
                    </div>
                  </div>
                  <div class="plan-canvas" data-plan-canvas></div>
                  <figcaption class="plan-foot">
                    <p class="plan-title" data-plan-title></p>
                    <ul class="plan-legend">
                      <li><span class="plan-swatch" aria-hidden="true"></span>${esc(u.work.legendSolid)}</li>
                      <li><span class="plan-swatch is-dashed" aria-hidden="true"></span>${esc(u.work.legendDashed)}</li>
                      <li>${icon('lock')}${esc(u.work.abstract)}</li>
                    </ul>
                  </figcaption>
                </figure>
                <div class="step-body" data-step-body></div>
              </div>
              <div class="step-controls">
                <button type="button" class="tool tool-icon" data-step-dir="-1" aria-label="${esc(u.work.prev)}">${icon('arrow-left')}</button>
                <button type="button" class="tool tool-icon" data-step-dir="1" aria-label="${esc(u.work.next)}">${icon('arrow-right')}</button>
                <span class="step-count" data-step-count aria-hidden="true"></span>
                <div class="step-progress" aria-hidden="true"><span data-step-progress></span></div>
                <span class="keys-hint">${icon('keyboard')}${esc(u.work.keys)}</span>
              </div>
              <div class="case-foot" data-case-foot></div>
            </div>
          </div>
        </div>
      </section>`;
  }

  const paragraphs = (items) => items.map((text) => `<p>${esc(text)}</p>`).join('');
  const checkList = (items) => `<ul class="check-list">${items.map((text) => `<li>${icon('check')}<span>${esc(text)}</span></li>`).join('')}</ul>`;
  const numList = (items) => `<ol class="num-list">${items.map((text) => `<li><span>${esc(text)}</span></li>`).join('')}</ol>`;

  function stepBody(project, key) {
    const labels = L(D.projectLabels);
    if (key === 'constraints') return checkList(project.constraints);
    if (key === 'approach') return numList(project.approach);
    if (key === 'lessons') return checkList(project.lessons);
    if (key === 'result') {
      return `<p>${esc(project.result)}</p><p class="impact"><strong>${esc(labels.impact)}</strong> ${esc(project.impact)}</p>`;
    }
    return `<p>${esc(project[key])}</p>`;
  }

  // ------------------------------------------------------------------ case drawings (case-visuals.js)

  const CV = window.TSCaseVisuals || null;
  const caseFigure = (project, phase) => (CV ? CV.figure(project.key, phase, state.locale) : null);

  // Numbered list beside a drawing. The numbers repeat the markers in the SVG; hovering links both.
  function planKey(items, linked, short) {
    const rows = items
      .map((text, index) => {
        const n = index + 1;
        return `<li${n <= linked ? ` data-part-ref="${n}"` : ''}><span class="plan-key-n" aria-hidden="true">${n}</span><span>${esc(text)}</span></li>`;
      })
      .join('');
    return `<ol class="plan-key${short ? ' is-short' : ''}">${rows}</ol>`;
  }

  // Stage narrative of one phase. Without a drawing the phase falls back to the plain text lists.
  function phaseBody(project, phase, fig) {
    const u = t();
    const labels = L(D.projectLabels);
    const parts = fig ? fig.parts : [];
    const legend = parts.length
      ? `<div class="step-sub"><h5 class="label">${esc(u.work.inPlan)}</h5>${planKey(parts.map((part) => part.label), parts.length, true)}</div>`
      : '';
    if (phase === 'approach') {
      const list = fig ? planKey(project.approach, parts.length, false) : numList(project.approach);
      return `<div class="step-sub"><h5 class="label">${esc(labels.sections.role.title)}</h5><p>${esc(project.role)}</p></div><div class="step-sub"><h5 class="label">${esc(labels.sections.approach.title)}</h5>${list}</div>`;
    }
    if (phase === 'result') {
      const list = fig ? planKey(project.lessons, parts.length, false) : checkList(project.lessons);
      return `${stepBody(project, 'result')}<div class="step-sub"><h5 class="label">${esc(labels.sections.lessons.title)}</h5>${list}</div>`;
    }
    return `<p>${esc(project[phase])}</p>${legend}`;
  }

  // Static figure for the reader: one drawing with its caption.
  function readerFigure(project, phase, label) {
    const fig = caseFigure(project, phase);
    if (!fig) return '';
    return `<figure class="plan reader-plan"><div class="plan-head"><p class="label plan-sheet">${icon(UI.stepIcons[phase])}<span>${esc(label)}</span></p></div><div class="plan-canvas">${fig.svg}</div><figcaption class="plan-foot"><p class="plan-title">${esc(fig.title)}</p></figcaption></figure>`;
  }

  // Legend rows and the numbered parts of the drawing light each other up.
  function lightPart(scope, n) {
    if (!scope) return;
    $$('.is-lit', scope).forEach((node) => node.classList.remove('is-lit'));
    if (!n) return;
    $$('[data-part="' + n + '"], [data-part-ref="' + n + '"]', scope).forEach((node) => node.classList.add('is-lit'));
  }

  // Act 04 — Werdegang & Hintergrund: the filtered timeline flows into the background and DRK spread.
  function renderCareer() {
    const u = t();
    const career = L(D.career);
    const bg = L(D.background);
    const cv = L(D.cv);
    const m = model();
    const domainPills = m.clusters
      .map((cluster, index) => `<button type="button" class="pill" data-career-domain="${index}">${icon(cluster.icon)}${esc(cluster.short)}</button>`)
      .join('');
    const techPills = m.stationTech
      .map((row) => `<button type="button" class="pill" data-career-tech="${esc(row.key)}" data-label="${esc(row.label)}">${esc(row.label)}</button>`)
      .join('');
    const rows = m.stations
      .map(
        (station) =>
          `<button type="button" class="chart-row${station.current ? ' is-current' : ''}" data-goto-station="${station.key}" data-chart-row="${station.key}"><span>${esc(station.company)}<span class="sr-only">, ${esc(periodOf(station))}</span></span><span class="chart-track" aria-hidden="true"><span class="chart-bar" style="--from:${station.from.toFixed(2)}%;--span:${station.span.toFixed(2)}%"></span></span></button>`,
      )
      .join('');
    const ticks = m.ticks.map((tick) => `<span style="--at:${tick.at.toFixed(2)}%">${tick.label}</span>`).join('');
    const techChips = (labels) =>
      labels
        .map((label) => `<li><button type="button" class="chip" data-tech="${esc(techKey(label))}" data-label="${esc(label)}" aria-pressed="false">${esc(label)}</button></li>`)
        .join('');
    const stations = m.stations
      .map((station) => {
        const open = !!state.expanded[station.key];
        // The plate colour comes from the logo data: a white mark always sits on the dark plate.
        return `
          <li class="station${station.current ? ' is-current' : ''}" id="station-${station.key}" data-station="${station.key}" tabindex="-1">
            <div class="station-side">
              <p class="station-period">${icon('calendar')}<span>${esc(periodOf(station))}</span>${station.current ? `<span class="now">${esc(u.career.current)}</span>` : ''}</p>
              <div class="station-logo${station.logo.plate === 'dark' ? ' plate-dark' : ''}"><img src="${esc(D.images.logos + station.logo.src)}" alt="${esc(station.logo.alt)}" width="${station.logo.w}" height="${station.logo.h}" loading="lazy" decoding="async" /></div>
            </div>
            <div class="station-main">
              <div>
                <h4 class="station-role">${esc(station.role)}</h4>
                <p class="station-company">${esc(station.company)} · ${esc(station.location)}</p>
              </div>
              <p class="station-summary">${esc(station.summary)}</p>
              <ul class="chips">${techChips(station.technologies)}</ul>
              <button type="button" class="disclosure" data-toggle-station="${station.key}" aria-expanded="${open}" aria-controls="hl-${station.key}">${icon(open ? 'minus' : 'plus')}<span>${esc(open ? u.career.collapse : u.career.expand)}</span></button>
              <ul class="highlights" id="hl-${station.key}"${open ? '' : ' hidden'}>${station.highlights.map((text) => `<li><span>${esc(text)}</span></li>`).join('')}</ul>
            </div>
          </li>`;
      })
      .join('');
    const education = D.education[state.locale]
      .map((entry) => `<li><strong>${esc(entry.title)}</strong>${esc(entry.institution)} · ${esc(entry.date)}</li>`)
      .join('');
    const languages = D.languages[state.locale].map((entry) => `<li><strong>${esc(entry.name)}</strong>${esc(entry.level)}</li>`).join('');
    const story = bg.story.map((text, index) => `<p${index === 0 ? ' class="prose-lead"' : ''}>${esc(text)}</p>`).join('');
    const facts = bg.drkFacts.map((fact) => `<div><dt class="label">${esc(fact.label)}</dt><dd>${esc(fact.value)}</dd></div>`).join('');
    return `
      <section class="chapter chapter-career" id="career" data-chapter="career" aria-labelledby="career-title">
        <div class="wrap">
          <header class="chapter-head">
            <p class="eyebrow"><span class="eyebrow-num">04</span><span>${esc(u.chapters.career)}</span></p>
            <h2 class="chapter-title" id="career-title" data-chapter-title tabindex="-1">${esc(career.title)}</h2>
            <p class="lede">${esc(career.lede)}</p>
          </header>
          <div class="career-tools" data-reveal>
            <div class="filter" role="group" aria-labelledby="career-domain-label">
              <span class="label filter-label" id="career-domain-label">${icon('filter')}${esc(u.career.domainFilter)}</span>
              <button type="button" class="pill" data-career-domain="-1">${esc(u.career.all)}</button>
              ${domainPills}
            </div>
            <div class="filter" role="group" aria-labelledby="career-tech-label">
              <span class="label filter-label" id="career-tech-label">${icon('waypoints')}${esc(cv.filterLabel)}</span>
              ${techPills}
            </div>
            <div class="tools-foot">
              <p class="filter-status" role="status" data-career-status></p>
              <button type="button" class="tool" data-career-clear hidden>${icon('rotate-ccw')}${esc(u.career.clear)}</button>
            </div>
          </div>
          <div class="chart" role="group" aria-labelledby="chart-label" data-reveal>
            <p class="label" id="chart-label">${esc(cv.chartLabel)}</p>
            <div class="chart-rows">${rows}</div>
            <div class="chart-axis" aria-hidden="true">${ticks}</div>
            <p class="chart-note">${esc(cv.chartNote)}</p>
          </div>
          <div class="timeline">
            <h3 class="col-title">${esc(cv.experienceTitle)}</h3>
            <ol class="station-list">${stations}</ol>
          </div>
          <div class="background" id="background" tabindex="-1">
            <header class="background-head" data-reveal>
              <p class="label">${esc(bg.label)}</p>
              <h3 class="background-title">${esc(bg.title)}</h3>
            </header>
            <div class="background-grid">
              <figure class="portrait" data-mask>${plate(D.images.profile, bg.portraitAlt, '02', bg.portraitCaption, 'scroll', false)}</figure>
              <div class="prose" data-reveal>${story}</div>
            </div>
            <div class="drk">
              <div class="prose" data-reveal>
                <p class="label">${esc(bg.drkLabel)}</p>
                <h3>${esc(bg.drkTitle)}</h3>
                ${paragraphs(bg.drk)}
                <dl class="drk-facts">${facts}</dl>
              </div>
              <figure class="drk-figure" data-mask>${plate(D.images.drk, bg.drkAlt, '03', bg.drkCaption, 'scroll', false)}</figure>
            </div>
            <div class="more-grid">
              <div class="more-block"><h4 class="label">${esc(cv.education)}</h4><ul>${education}</ul></div>
              <div class="more-block"><h4 class="label">${esc(cv.languages)}</h4><ul>${languages}</ul></div>
              <div class="more-block more-print">
                <h4 class="label">${esc(u.print.page)}</h4>
                <p>${esc(cv.printNote)}</p>
                <button type="button" class="btn btn-primary" data-action="print" data-magnetic>${icon('printer')}${esc(cv.print)}</button>
              </div>
            </div>
          </div>
        </div>
      </section>`;
  }

  // Act 05 — Kontakt: the address first, then a composer whose draft updates while typing.
  function renderContact() {
    const u = t();
    const contact = L(D.contact);
    return `
      <section class="chapter chapter-contact" id="contact" data-chapter="contact" aria-labelledby="contact-title">
        <div class="wrap">
          <header class="chapter-head">
            <p class="eyebrow"><span class="eyebrow-num">05</span><span>${esc(u.chapters.contact)}</span></p>
            <h2 class="chapter-title" id="contact-title" data-chapter-title tabindex="-1">${esc(contact.title)}</h2>
            <p class="lede">${esc(contact.invitation)}</p>
          </header>
          <div class="direct" data-reveal>
            <div class="direct-block">
              <p class="label">${esc(contact.direct)}</p>
              <div class="direct-mail">
                <a href="mailto:${esc(D.site.email)}">${esc(D.site.email)}</a>
                <button type="button" class="tool" data-action="copy-email">${icon('copy')}<span data-copy-label>${esc(contact.copyEmail)}</span></button>
              </div>
            </div>
            <div class="direct-block">
              <p class="label">${esc(contact.profiles)}</p>
              <ul class="profile-links">${profileLinks()}</ul>
            </div>
          </div>
          <div class="composer" data-reveal>
            <div data-contact-main></div>
            <aside class="draft" aria-labelledby="draft-title">
              <div class="draft-head">
                <h3 class="label" id="draft-title">${esc(u.contact.draft)}</h3>
                <span class="draft-count" data-draft-count aria-hidden="true"></span>
              </div>
              <dl class="preview-meta">
                <div><dt class="label">${esc(u.contact.to)}</dt><dd>${esc(D.site.email)}</dd></div>
                <div><dt class="label">${esc(u.contact.from)}</dt><dd data-draft-from></dd></div>
                <div><dt class="label">${esc(contact.subject)}</dt><dd data-draft-subject></dd></div>
              </dl>
              <pre class="preview-body" tabindex="0" role="region" aria-label="${esc(u.contact.draft)}" data-draft-body></pre>
              <p class="form-note" data-draft-long hidden>${icon('info')}<span>${esc(u.contact.long)}</span></p>
            </aside>
          </div>
        </div>
      </section>`;
  }

  function fieldHtml(name, label, options) {
    const u = t();
    const error = state.formErrors[name];
    const value = state.form[name];
    const attrs =
      `id="f-${name}" name="${name}" maxlength="${FIELD_LIMITS[name]}" required aria-required="true"` +
      (options.autocomplete ? ` autocomplete="${options.autocomplete}"` : '') +
      (error ? ` aria-invalid="true" aria-describedby="err-${name}"` : options.hint ? ` aria-describedby="hint-${name}"` : '');
    const control = options.area
      ? `<textarea ${attrs} rows="7">${esc(value)}</textarea>`
      : `<input ${attrs} type="${options.type || 'text'}"${options.inputmode ? ` inputmode="${options.inputmode}"` : ''} value="${esc(value)}" />`;
    return `
      <div class="field" data-field="${name}">
        <label for="f-${name}"><span>${esc(label)}</span><span class="req">${esc(u.contact.required)}</span></label>
        ${control}
        ${options.hint ? `<p class="field-hint" id="hint-${name}" data-counter>${esc(fmt(u.contact.count, { n: value.length, max: FIELD_LIMITS[name] }))}</p>` : ''}
        <p class="field-error" id="err-${name}"${error ? '' : ' hidden'}>${error ? icon('circle-alert') + '<span>' + esc(error) + '</span>' : ''}</p>
      </div>`;
  }

  function mailDraft() {
    const form = state.form;
    const lines = [form.message.trim(), '', '—', form.name.trim(), form.email.trim()];
    const body = lines.join('\n');
    const href = 'mailto:' + D.site.email + '?subject=' + encodeURIComponent(form.subject.trim()) + '&body=' + encodeURIComponent(body);
    return { body, href };
  }

  function contactMainHtml() {
    const u = t();
    const contact = L(D.contact);
    const count = Object.keys(state.formErrors).length;
    const topics = contact.topics
      .map((topic) => `<button type="button" class="pill" data-topic="${esc(topic)}" aria-pressed="${state.form.subject === topic}">${esc(topic)}</button>`)
      .join('');
    return `
      <form class="form" novalidate data-contact-form aria-labelledby="compose-title">
        <h3 class="form-title" id="compose-title">${esc(u.contact.compose)}</h3>
        <div class="error-summary" role="alert" tabindex="-1" data-error-summary${count ? '' : ' hidden'}>${count ? icon('circle-alert') + '<span>' + esc(count === 1 ? u.contact.summaryOne : fmt(u.contact.summaryMany, { count })) + '</span>' : ''}</div>
        <div class="filter topics" role="group" aria-labelledby="topics-label">
          <span class="label filter-label" id="topics-label">${esc(contact.topicsLabel)}</span>
          ${topics}
        </div>
        <div class="form-row">
          ${fieldHtml('name', contact.name, { autocomplete: 'name' })}
          ${fieldHtml('email', contact.email, { autocomplete: 'email', type: 'email', inputmode: 'email' })}
        </div>
        ${fieldHtml('subject', contact.subject, {})}
        ${fieldHtml('message', contact.message, { area: true, hint: true })}
        <div class="form-actions">
          <button type="submit" class="btn btn-primary" data-magnetic>${icon('send')}${esc(u.contact.submit)}</button>
          <button type="button" class="btn" data-action="copy-draft">${icon('copy')}<span data-copy-label>${esc(u.contact.copyText)}</span></button>
        </div>
        <p class="form-note">${icon('lock')}<span>${esc(u.contact.proto)} <a href="#/datenschutz">${esc(contact.privacyLabel)}</a></span></p>
      </form>`;
  }

  // ------------------------------------------------------------------ rendering: secondary views

  const backLink = () => `<a class="back-link" href="#/">${icon('arrow-left')}${esc(t().nav.back)}</a>`;

  function pageHead(eyebrow, title, description, tags) {
    return `
      <header class="page-head">
        <p class="eyebrow"><span>${esc(eyebrow)}</span></p>
        <h1 class="page-title" data-page-title tabindex="-1">${esc(title)}</h1>
        <p class="lede">${esc(description)}</p>
        ${tags && tags.length ? `<ul class="tags">${tags.map((tag) => `<li class="chip">${esc(tag)}</li>`).join('')}</ul>` : ''}
      </header>`;
  }

  function renderLegal(kind) {
    const u = t();
    const copy = L(D.legal[kind]);
    // Blocks are generated from the repository's own Astro templates (see data.js), not from user input.
    const blocks = copy.blocks.map((block) => `<${block.t}>${block.html}</${block.t}>`).join('');
    return `
      <div class="page"><div class="page-wrap">
        ${backLink()}
        ${pageHead(copy.eyebrow, copy.title, copy.description)}
        <div class="page-body">
          <p class="legal-note">${icon('info')}<span>${esc(u.legal.proto)}</span></p>
          <div class="prose-legal">${blocks}</div>
        </div>
      </div></div>`;
  }

  function renderPrint() {
    const u = t();
    const cv = L(D.cv);
    const m = model();
    const today = new Date();
    const entries = m.stations
      .map(
        (station) => `
          <div class="ps-entry">
            <p class="ps-period">${esc(periodOf(station))}</p>
            <div>
              <h3>${esc(station.role)}</h3>
              <p class="ps-company">${esc(station.company)} · ${esc(station.location)}</p>
              <p>${esc(station.summary)}</p>
              <ul>${station.highlights.map((text) => `<li>${esc(text)}</li>`).join('')}</ul>
              <p class="ps-tech">${esc(station.technologies.join(' · '))}</p>
            </div>
          </div>`,
      )
      .join('');
    const clusters = m.clusters.map((cluster) => `<div><h3>${esc(cluster.title)}</h3><p>${esc(cluster.items.join(' · '))}</p></div>`).join('');
    const education = D.education[state.locale].map((entry) => `<div><h3>${esc(entry.title)}</h3><p>${esc(entry.institution)} · ${esc(entry.date)}</p></div>`).join('');
    const languages = D.languages[state.locale].map((entry) => `<div><h3>${esc(entry.name)}</h3><p>${esc(entry.level)}</p></div>`).join('');
    return `
      <div class="ps-head">
        <div><p class="ps-name">${esc(D.site.name)}</p><p class="ps-role">${esc(L(D.site).jobTitle)}</p></div>
        <p class="ps-contact">${esc(D.site.email)}<br />${esc(D.site.domain)}<br />${esc(D.site.social.linkedin.replace(/^https:\/\/(www\.)?/, ''))}</p>
      </div>
      <div class="ps-section"><h2>${esc(u.print.profile)}</h2><p>${esc(cv.profile)}</p></div>
      <div class="ps-section"><h2>${esc(cv.experienceTitle)}</h2>${entries}</div>
      <div class="ps-section"><h2>${esc(cv.technicalTitle)}</h2><div class="ps-cols">${clusters}</div></div>
      <div class="ps-section"><h2>${esc(cv.education)}</h2><div class="ps-cols">${education}</div></div>
      <div class="ps-section"><h2>${esc(cv.languages)}</h2><div class="ps-cols">${languages}</div></div>
      <div class="ps-section"><h2>${esc(cv.volunteering)}</h2><p>${esc(cv.volunteeringText)}</p></div>
      <p class="ps-foot">${esc(u.print.asOf)} ${pad(today.getMonth() + 1)}.${today.getFullYear()} · ${esc(D.site.domain)}</p>`;
  }

  // ------------------------------------------------------------------ painters (state → DOM)

  function syncControls() {
    const u = t();
    const dark = state.theme === 'dark';
    const live = state.motion === 'full';
    $$('[data-locale]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.locale === state.locale)));
    $$('[data-action="theme"]').forEach((button) => {
      const action = dark ? u.controls.toLight : u.controls.toDark;
      if (button.dataset.verbose) {
        button.innerHTML = icon(dark ? 'sun' : 'moon') + '<span>' + esc(action) + '</span>';
        button.removeAttribute('aria-label');
      } else {
        button.innerHTML = icon(dark ? 'sun' : 'moon');
        button.setAttribute('aria-label', action);
        button.title = action;
      }
    });
    $$('[data-action="motion"]').forEach((button) => {
      button.setAttribute('aria-pressed', String(live));
      button.title = live ? u.controls.motionHelpOn : u.controls.motionHelpEco;
      button.innerHTML =
        icon(live ? 'orbit' : 'leaf') +
        '<span class="tool-label">' +
        esc(u.controls.motion) +
        '</span><span class="tool-state">' +
        esc(live ? u.controls.motionOn : u.controls.motionEco) +
        '</span>';
    });
    const themeMeta = $('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute('content', dark ? '#06070a' : '#f7f5f0');
    const schemeMeta = $('meta[name="color-scheme"]');
    if (schemeMeta) schemeMeta.setAttribute('content', dark ? 'dark' : 'light');
    paintTelemetry();
  }

  function paintTelemetry() {
    const u = t();
    const stats = state.stats;
    const number = new Intl.NumberFormat(state.locale === 'de' ? 'de-DE' : 'en-US');
    const act = state.view === 'home' ? pad(UI.chapters.indexOf(state.chapter) + 1) + ' / ' + pad(UI.chapters.length) : '–';
    const values = state.webgl
      ? {
          act,
          api: stats ? stats.api : '–',
          calls: stats ? number.format(stats.calls) : '–',
          points: stats ? number.format(stats.points) : '–',
          fps: stats && stats.live ? String(stats.fps) : '–',
          mode: state.motion === 'full' ? u.telemetry.modeLive : u.telemetry.modeEco,
        }
      : { act, api: u.telemetry.none, calls: '–', points: '–', fps: '–', mode: u.telemetry.modeFallback };
    Object.keys(values).forEach((key) => {
      const cell = $('[data-tm="' + key + '"]');
      if (cell && cell.textContent !== values[key]) cell.textContent = values[key];
    });
  }

  function syncChapterUi() {
    const home = state.view === 'home';
    $$('[data-chapter-link]').forEach((link) => {
      if (home && link.dataset.chapterLink === state.chapter) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    $$('[data-rail]').forEach((item) => item.classList.toggle('is-active', item.dataset.rail === state.chapter));
    if (dom.stage) dom.stage.classList.toggle('is-live', home && state.chapter === 'system' && state.webgl);
  }

  function paintDomain(animate) {
    const selected = state.domain;
    $$('[data-domain]').forEach((tab) => {
      const on = Number(tab.dataset.domain) === selected;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    const panel = $('[data-domain-panel]');
    if (!panel) return;
    panel.setAttribute('aria-labelledby', selected < 0 ? 'domain-tab-all' : 'domain-tab-' + selected);
    panel.innerHTML = domainPanelHtml();
    dom.labels.forEach((label, index) => label.classList.toggle('is-selected', index === selected));
    $$('[data-fallback] [data-arc]').forEach((arc) =>
      arc.classList.toggle('is-active', selected >= 0 && arc.dataset.arc.split('-').indexOf(String(selected)) >= 0),
    );
    $$('[data-fallback] [data-fnode]').forEach((node) => node.classList.toggle('is-selected', Number(node.dataset.fnode) === selected));
    if (animate && canAnimate()) {
      gsap.fromTo(
        panel.children,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.05, overwrite: true, clearProps: 'opacity,transform' },
      );
    }
  }

  function selectDomain(index, options) {
    const opts = options || {};
    state.domain = index;
    paintDomain(true);
    if (scene) scene.select(index);
    announce(index < 0 ? t().system.cleared : fmt(t().system.selected, { label: model().clusters[index].title }));
    if (opts.focusTab) {
      const tab = $('[data-domain="' + index + '"]');
      if (tab) tab.focus({ preventScroll: true });
    }
  }

  const caseMatches = (project) => !state.caseTech || project.keys.indexOf(state.caseTech) >= 0;

  function paintCaseTabs() {
    const u = t();
    const m = model();
    $$('[data-case]').forEach((tab) => {
      const index = Number(tab.dataset.case);
      const on = index === state.caseIndex;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      tab.disabled = !caseMatches(m.projects[index]);
    });
    $$('[data-case-tech]').forEach((pill) => pill.setAttribute('aria-pressed', String(pill.dataset.caseTech === state.caseTech)));
    const status = $('[data-work-status]');
    if (status) {
      const total = m.projects.length;
      const count = m.projects.filter(caseMatches).length;
      const active = $('[data-case-tech="' + state.caseTech + '"]');
      const text = state.caseTech
        ? fmt(u.work.statusSome, { label: active ? active.dataset.label : state.caseTech, count, total })
        : fmt(u.work.statusAll, { total });
      if (status.textContent !== text) status.textContent = text;
    }
  }

  function paintCaseShell() {
    const u = t();
    const project = model().projects[state.caseIndex];
    const labels = L(D.projectLabels);
    const stage = $('[data-case-stage]');
    if (!stage) return;
    stage.setAttribute('aria-labelledby', 'case-tab-' + state.caseIndex);
    $('[data-case-head]').innerHTML = `
      <p class="case-meta"><span class="label">${esc(project.category)}</span><span class="label">${esc(labels.status)}: ${esc(project.status)}</span></p>
      <h3 class="case-name">${esc(project.title)}</h3>
      <p class="case-desc">${esc(project.description)}</p>`;
    const chips = project.technologies
      .map((label, position) => `<li class="chip${state.caseTech && project.keys[position] === state.caseTech ? ' is-match' : ''}">${esc(label)}</li>`)
      .join('');
    $('[data-case-foot]').innerHTML = `
      <div><h4 class="label">${esc(u.work.technologies)}</h4><ul class="chips">${chips}</ul></div>
      <div><h4 class="label">${esc(u.work.confidential)}</h4><p class="case-conf">${icon('lock')}<span>${esc(project.confidentialNote)}</span></p></div>
      <button type="button" class="btn" data-open-case="${project.index}">${icon('maximize-2')}${esc(u.work.deepRead)}</button>`;
  }

  function paintStepTabs() {
    const total = UI.steps.length;
    $$('[data-step]').forEach((tab) => {
      const on = Number(tab.dataset.step) === state.stepIndex;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    const count = $('[data-step-count]');
    if (count) count.textContent = pad(state.stepIndex + 1) + ' / ' + pad(total);
    const bar = $('[data-step-progress]');
    if (bar) bar.style.setProperty('--p', ((state.stepIndex + 1) / total).toFixed(4));
    const phase = UI.steps[state.stepIndex];
    $$('[data-flip]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.flip === phase)));
  }

  // The drawing of the phase on stage. Painters always read the current state, so a swap that
  // finishes late can never paint an outdated phase.
  let stageMemo = { id: '', fig: null };
  function stageFigure() {
    const project = model().projects[state.caseIndex];
    const phase = UI.steps[state.stepIndex];
    const id = project.key + ':' + phase + ':' + state.locale;
    if (stageMemo.id !== id) stageMemo = { id, fig: caseFigure(project, phase) };
    return stageMemo.fig;
  }

  // Heading and narrative of the current phase.
  function paintStepText() {
    const fig = stageFigure();
    const project = model().projects[state.caseIndex];
    const phase = UI.steps[state.stepIndex];
    const labels = L(D.projectLabels).sections;
    const panel = $('[data-step-panel]');
    if (!panel) return;
    panel.setAttribute('aria-labelledby', 'step-tab-' + state.stepIndex);
    $('[data-step-head]', panel).innerHTML = `
      <p class="label step-kicker">${pad(state.stepIndex + 1)} / ${pad(UI.steps.length)}</p>
      <h4 class="step-title">${esc(labels[phase].title)}</h4>`;
    $('[data-step-body]', panel).innerHTML = phaseBody(project, phase, fig);
  }

  // The drawing of the current phase. `previous` is a snapshot of the drawing it replaces: boxes
  // both drawings share then glide to their new place instead of being cut.
  function paintPlan(previous) {
    const fig = stageFigure();
    const u = t();
    const phase = UI.steps[state.stepIndex];
    const plan = $('[data-step-plan]');
    if (!plan) return;
    litPart = '';
    plan.hidden = !fig;
    if (!fig) return;
    const canvas = $('[data-plan-canvas]', plan);
    canvas.innerHTML = fig.svg;
    $('[data-plan-sheet]', plan).innerHTML =
      `${icon(UI.stepIcons[phase])}<span>${esc(fmt(u.work.sheet, { n: pad(state.stepIndex + 1), total: pad(UI.steps.length) }))}</span>`;
    $('[data-plan-title]', plan).textContent = fig.title;
    if (previous !== undefined && canMove()) CV.enter(canvas, previous, gsap);
  }

  function paintStepPanel() {
    paintStepText();
    paintPlan();
  }

  // Same, with the drawing building up; used after a swap.
  function enterStepPanel() {
    paintStepText();
    paintPlan(null);
  }

  // Motion inside the drawings needs full motion and no system-level reduce-motion request.
  const canMove = () => canAnimate() && !reducedMotion.matches;
  const MORPH_PHASES = ['problem', 'solution'];

  // Direction-aware swap: content leaves towards one side and the new content enters from the other.
  function swap(targets, paint, direction) {
    const list = targets.filter(Boolean);
    if (!canAnimate() || !list.length) {
      paint();
      return;
    }
    gsap.killTweensOf(list);
    gsap.to(list, {
      opacity: 0,
      x: -20 * direction,
      duration: 0.18,
      ease: 'power2.in',
      onComplete: () => {
        paint();
        gsap.fromTo(
          list,
          { opacity: 0, x: 28 * direction },
          { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out', stagger: 0.04, clearProps: 'opacity,transform' },
        );
        const items = $$('[data-step-body] li');
        if (items.length) {
          gsap.from(items, { opacity: 0, y: 10, duration: 0.5, ease: 'power3.out', stagger: 0.05, delay: 0.12, clearProps: 'opacity,transform' });
        }
      },
    });
  }

  function setStep(index, options) {
    const opts = options || {};
    const total = UI.steps.length;
    const next = ((index % total) + total) % total;
    if (next === state.stepIndex) return;
    const direction = opts.direction || (next > state.stepIndex ? 1 : -1);
    const from = UI.steps[state.stepIndex];
    state.stepIndex = next;
    paintStepTabs();
    const canvas = $('[data-plan-canvas]');
    if (stageFigure() && canvas && canMove() && MORPH_PHASES.indexOf(from) >= 0 && MORPH_PHASES.indexOf(UI.steps[next]) >= 0) {
      // Problem <-> solution: the sheet stays, the drawing morphs with a ghost cross-fade, and text updates immediately with a crisp fade-in.
      paintPlan(CV.snapshot(canvas));
      paintStepText();
      const textTargets = [$('[data-step-head]'), $('[data-step-body]')].filter(Boolean);
      gsap.killTweensOf(textTargets);
      gsap.fromTo(
        textTargets,
        { opacity: 0, x: 14 * direction },
        { opacity: 1, x: 0, duration: 0.32, ease: 'power3.out', clearProps: 'opacity,transform' },
      );
    } else {
      swap([$('[data-step-panel]')], enterStepPanel, direction);
    }
    if (opts.focusTab) {
      const tab = $('[data-step="' + next + '"]');
      if (tab) tab.focus({ preventScroll: true });
    }
    if (opts.announce) {
      const key = UI.steps[next];
      announce(fmt(t().work.step, { n: next + 1, total, label: L(D.projectLabels).sections[key].title }));
    }
  }

  function setCase(index, options) {
    const opts = options || {};
    if (index === state.caseIndex && !opts.force) return;
    const direction = index >= state.caseIndex ? 1 : -1;
    state.caseIndex = index;
    state.stepIndex = 0;
    paintCaseTabs();
    paintStepTabs();
    swap(
      [$('[data-case-head]'), $('[data-step-panel]'), $('[data-case-foot]')],
      () => {
        paintCaseShell();
        enterStepPanel();
      },
      direction,
    );
  }

  function setCaseTech(key) {
    state.caseTech = key === state.caseTech ? '' : key;
    const m = model();
    if (!caseMatches(m.projects[state.caseIndex])) {
      const first = m.projects.find(caseMatches);
      if (first) {
        setCase(first.index);
        return;
      }
    }
    paintCaseTabs();
    paintCaseShell();
  }

  function paintCareer() {
    const u = t();
    const cv = L(D.cv);
    const m = model();
    const cluster = state.careerDomain >= 0 ? m.clusters[state.careerDomain] : null;
    const tech = state.careerTech;
    const active = !!cluster || !!tech;
    const keyOn = (key) => (cluster ? cluster.keys.indexOf(key) >= 0 : tech ? key === tech : false);
    const mark = (element, match) => {
      if (!element) return;
      element.classList.toggle('is-match', match);
      element.classList.toggle('is-dim', active && !match);
    };
    let count = 0;
    m.stations.forEach((station) => {
      const match = active && station.keys.some(keyOn);
      if (match) count += 1;
      mark(byId('station-' + station.key), match);
      mark($('[data-chart-row="' + station.key + '"]'), match);
    });
    $$('#career [data-tech]').forEach((chip) => {
      chip.classList.toggle('is-match', active && keyOn(chip.dataset.tech));
      chip.setAttribute('aria-pressed', String(!!tech && chip.dataset.tech === tech));
    });
    $$('[data-career-domain]').forEach((pill) => pill.setAttribute('aria-pressed', String(Number(pill.dataset.careerDomain) === state.careerDomain && !tech)));
    $$('[data-career-tech]').forEach((pill) => pill.setAttribute('aria-pressed', String(pill.dataset.careerTech === tech)));
    const total = m.stations.length;
    let text = fmt(cv.statusAll, { total });
    if (cluster) {
      text = count
        ? fmt(u.career.statusDomain, { label: cluster.title, count, total, tags: cluster.sharedItems.join(', ') })
        : fmt(u.career.statusDomainNone, { label: cluster.title });
    } else if (tech) {
      text = fmt(count === 1 ? cv.statusOne : cv.statusMany, { label: state.careerTechLabel || tech, count, total });
    }
    const status = $('[data-career-status]');
    if (status && status.textContent !== text) status.textContent = text;
    const clear = $('[data-career-clear]');
    if (clear) clear.hidden = !active;
    paintCareerLinks();
  }

  // Transient cross-highlight while a technology chip is hovered or focused.
  function paintCareerLinks() {
    const key = state.hoverTech;
    $$('#career [data-tech]').forEach((chip) => chip.classList.toggle('is-linked', !!key && chip.dataset.tech === key));
    $$('#career .station').forEach((card) => {
      card.classList.toggle('is-linked', !!key && !!card.querySelector('[data-tech="' + (window.CSS && CSS.escape ? CSS.escape(key) : key) + '"]'));
    });
  }

  function setCareerDomain(index) {
    state.careerDomain = index === state.careerDomain ? -1 : index;
    state.careerTech = '';
    state.careerTechLabel = '';
    paintCareer();
  }

  function setCareerTech(key, label) {
    const same = key === state.careerTech;
    state.careerTech = same ? '' : key;
    state.careerTechLabel = same ? '' : label;
    state.careerDomain = -1;
    paintCareer();
  }

  function toggleStation(key) {
    state.expanded[key] = !state.expanded[key];
    const open = state.expanded[key];
    const button = $('[data-toggle-station="' + key + '"]');
    const list = byId('hl-' + key);
    if (!button || !list) return;
    button.setAttribute('aria-expanded', String(open));
    button.innerHTML = icon(open ? 'minus' : 'plus') + '<span>' + esc(open ? t().career.collapse : t().career.expand) + '</span>';
    list.hidden = !open;
    if (open && canAnimate()) {
      gsap.from(list.children, { opacity: 0, y: 8, duration: 0.45, ease: 'power3.out', stagger: 0.05, clearProps: 'opacity,transform' });
    }
    if (ScrollTrigger) ScrollTrigger.refresh();
  }

  function gotoStation(key) {
    const target = byId('station-' + key);
    if (!target) return;
    const finish = () => {
      scrollToElement(target, { offset: 24 });
      target.focus({ preventScroll: true });
    };
    if (state.view !== 'home') {
      go('#/career');
      window.setTimeout(finish, 60);
    } else {
      finish();
    }
  }

  function gotoBackground() {
    const finish = () => {
      const target = byId('background');
      if (!target) return;
      scrollToElement(target, { offset: 24 });
      target.focus({ preventScroll: true });
    };
    if (state.view !== 'home') {
      go('#/career');
      window.setTimeout(finish, 60);
    } else {
      finish();
    }
  }

  function paintContact() {
    const main = $('[data-contact-main]');
    if (main) main.innerHTML = contactMainHtml();
    paintDraft();
  }

  // The draft sheet mirrors the composer on every keystroke. Empty parts show a muted placeholder.
  function paintDraft() {
    const u = t().contact;
    const form = state.form;
    const fill = (selector, value, placeholder) => {
      const cell = $(selector);
      if (!cell) return;
      const text = value || placeholder;
      if (cell.textContent !== text) cell.textContent = text;
      cell.classList.toggle('is-empty', !value);
    };
    const sender = [form.name.trim(), form.email.trim() ? '<' + form.email.trim() + '>' : ''].filter(Boolean).join(' ');
    fill('[data-draft-from]', sender, u.draftSender);
    fill('[data-draft-subject]', form.subject.trim(), u.draftSubject);
    fill('[data-draft-body]', form.message.trim() ? mailDraft().body : '', u.draftEmpty);
    const count = $('[data-draft-count]');
    if (count) count.textContent = fmt(u.count, { n: form.message.length, max: FIELD_LIMITS.message });
    const long = $('[data-draft-long]');
    if (long) long.hidden = mailDraft().href.length <= 1900;
    $$('[data-topic]').forEach((pill) => pill.setAttribute('aria-pressed', String(pill.dataset.topic === form.subject)));
  }

  // ------------------------------------------------------------------ contact composer

  const FORM_FIELDS = ['name', 'email', 'subject', 'message'];

  function validateField(name) {
    const u = t().contact.errors;
    const value = state.form[name].trim();
    if (!value) return u[name];
    if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return u.emailFormat;
    return '';
  }

  function showFieldError(name) {
    const field = $('[data-field="' + name + '"]');
    if (!field) return;
    const error = state.formErrors[name];
    const control = field.querySelector('input, textarea');
    const slot = field.querySelector('.field-error');
    if (error) {
      control.setAttribute('aria-invalid', 'true');
      control.setAttribute('aria-describedby', 'err-' + name);
      slot.innerHTML = icon('circle-alert') + '<span>' + esc(error) + '</span>';
      slot.hidden = false;
    } else {
      control.removeAttribute('aria-invalid');
      if (field.querySelector('[data-counter]')) control.setAttribute('aria-describedby', 'hint-' + name);
      else control.removeAttribute('aria-describedby');
      slot.hidden = true;
      slot.textContent = '';
    }
  }

  function showErrorSummary() {
    const u = t().contact;
    const summary = $('[data-error-summary]');
    if (!summary) return;
    const count = Object.keys(state.formErrors).length;
    summary.hidden = !count;
    summary.innerHTML = count ? icon('circle-alert') + '<span>' + esc(count === 1 ? u.summaryOne : fmt(u.summaryMany, { count })) + '</span>' : '';
  }

  // Validates the given fields, paints their errors and focuses the first invalid control.
  function checkFields(names) {
    state.formTried = true;
    names.forEach((name) => {
      const error = validateField(name);
      if (error) state.formErrors[name] = error;
      else delete state.formErrors[name];
      showFieldError(name);
    });
    showErrorSummary();
    const invalid = names.filter((name) => state.formErrors[name]);
    if (invalid.length) {
      const first = byId('f-' + invalid[0]);
      if (first) first.focus();
    }
    return !invalid.length;
  }

  // Nothing is transmitted: a valid draft is handed to the visitor's own mail application.
  function submitForm() {
    if (!checkFields(FORM_FIELDS)) return;
    announce(t().contact.opened);
    window.location.href = mailDraft().href;
  }

  function copyDraft(button) {
    if (!checkFields(['message'])) return;
    copyText(mailDraft().body, button);
  }

  function setTopic(topic) {
    state.form.subject = state.form.subject === topic ? '' : topic;
    const input = byId('f-subject');
    if (input) input.value = state.form.subject;
    if (state.formTried && state.formErrors.subject) {
      const error = validateField('subject');
      if (error) state.formErrors.subject = error;
      else delete state.formErrors.subject;
      showFieldError('subject');
      showErrorSummary();
    }
    paintDraft();
  }

  function onFormInput(control) {
    const name = control.name;
    if (!(name in state.form)) return;
    state.form[name] = control.value;
    const counter = control.closest('.field') && control.closest('.field').querySelector('[data-counter]');
    if (counter) counter.textContent = fmt(t().contact.count, { n: control.value.length, max: FIELD_LIMITS[name] });
    if (state.formTried && state.formErrors[name]) {
      const error = validateField(name);
      if (error) state.formErrors[name] = error;
      else delete state.formErrors[name];
      showFieldError(name);
      showErrorSummary();
    }
    paintDraft();
  }

  function copyText(text, button) {
    const panel = L(D.contact);
    const label = button && button.querySelector('[data-copy-label]');
    const original = label ? label.textContent : '';
    const done = (ok) => {
      const message = ok ? panel.copied : panel.copyFailed;
      if (label) {
        label.textContent = message;
        window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          if (label.isConnected) label.textContent = original;
        }, 2200);
      }
      announce(message);
    };
    const legacy = () => {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
      (button && button.closest('dialog') ? button.closest('dialog') : document.body).appendChild(area);
      area.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (error) {
        ok = false;
      }
      area.remove();
      if (button) button.focus({ preventScroll: true });
      done(ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => done(true), legacy);
    } else {
      legacy();
    }
  }

  // ------------------------------------------------------------------ dialogs

  const dialogs = [dom.menu, dom.palette, dom.caseDialog];
  const anyDialogOpen = () => dialogs.some((dialog) => dialog.open);

  function openDialog(dialog) {
    if (dialog.open) return;
    dialog.showModal();
    root.classList.add('dialog-open');
    if (lenis) lenis.stop();
  }

  // Page scrolling resumes as soon as the last dialog is gone. Lenis drops a running scroll when it
  // is restarted, so this must not wait for the asynchronous close event: a command that closes a
  // dialog and scrolls right away (palette, proof links) would lose its scroll.
  function releaseScroll() {
    if (anyDialogOpen()) return;
    root.classList.remove('dialog-open');
    if (lenis) lenis.start();
  }

  function closeDialog(dialog) {
    if (!dialog || !dialog.open) return;
    dialog.close();
    releaseScroll();
  }

  // Escape closes a dialog without closeDialog().
  dialogs.forEach((dialog) =>
    dialog.addEventListener('close', () => {
      releaseScroll();
      if (dialog === dom.caseDialog && document.activeElement === document.body) {
        const trigger = $('[data-open-case]');
        if (trigger) trigger.focus({ preventScroll: true });
      }
    }),
  );

  // Full-screen monograph reader: contents rail, all eight sections, then the neighbouring cases.
  function caseDialogHtml() {
    const u = t();
    const m = model();
    const project = m.projects[state.dialogCase];
    const labels = L(D.projectLabels);
    const total = m.projects.length;
    const order = ['problem', 'context', 'role', 'constraints', 'approach', 'solution', 'result', 'lessons'];
    // Problem and solution side by side open the monograph; approach and result carry their own drawing.
    const before = readerFigure(project, 'problem', labels.sections.problem.title);
    const after = readerFigure(project, 'solution', labels.sections.solution.title);
    const compare =
      before && after
        ? `<section class="case-section reader-compare" id="rd-compare" tabindex="-1" aria-labelledby="rd-compare-title"><p class="label">${icon('scale')}<span>${esc(u.work.figure)}</span></p><h3 id="rd-compare-title">${esc(u.work.compare)}</h3><div class="compare-grid">${before}<span class="compare-arrow" aria-hidden="true">${icon('arrow-right')}</span>${after}</div></section>`
        : '';
    const inline = { approach: 1, result: 1 };
    const sections = order
      .map(
        (key, index) =>
          `<section class="case-section" id="rd-${key}" tabindex="-1"><p class="label">${pad(index + 1)}</p><h3>${esc(labels.sections[key].title)}</h3>${stepBody(project, key)}${inline[key] ? readerFigure(project, key, labels.sections[key].title) : ''}</section>`,
      )
      .join('');
    const toc =
      (compare
        ? `<li><button type="button" data-reader-target="rd-compare"><span class="toc-num" aria-hidden="true">${icon('scale')}</span>${esc(u.work.compareNav)}</button></li>`
        : '') +
      order
        .map(
          (key, index) =>
            `<li><button type="button" data-reader-target="rd-${key}"><span class="toc-num" aria-hidden="true">${pad(index + 1)}</span>${esc(labels.sections[key].nav)}</button></li>`,
        )
        .join('');
    const chips = project.technologies.map((label) => `<li class="chip">${esc(label)}</li>`).join('');
    const prev = m.projects[(state.dialogCase - 1 + total) % total];
    const next = m.projects[(state.dialogCase + 1) % total];
    return `
      <div class="reader">
        <div class="dialog-head reader-bar">
          <p class="label"><span class="eyebrow-num">${pad(state.dialogCase + 1)}</span>${pad(total)} · ${esc(labels.parent)} / ${esc(project.category)}</p>
          <button type="button" class="tool tool-icon dialog-close" data-close-dialog aria-label="${esc(u.work.dialogClose)}">${icon('x')}</button>
        </div>
        <div class="dialog-body reader-body" tabindex="0" role="region" aria-labelledby="case-dialog-title" data-reader-body>
          <div class="reader-grid">
            <aside class="reader-aside">
              <nav aria-label="${esc(u.work.contents)}">
                <p class="label">${esc(u.work.contents)}</p>
                <ol class="reader-toc">${toc}</ol>
              </nav>
              <div class="reader-meta"><p class="label">${esc(u.work.technologies)}</p><ul class="chips">${chips}</ul></div>
              <div class="reader-meta"><p class="label">${esc(u.work.confidential)}</p><p class="case-conf">${icon('lock')}<span>${esc(project.confidentialNote)}</span></p></div>
            </aside>
            <article class="reader-article">
              <header class="case-head">
                <p class="case-meta"><span class="label">${esc(project.category)}</span><span class="label">${esc(labels.status)}: ${esc(project.status)}</span></p>
                <h2 class="case-dialog-title" id="case-dialog-title">${esc(project.title)}</h2>
                <p class="lede">${esc(project.description)}</p>
              </header>
              ${compare}
              ${sections}
              <section class="case-section"><p class="label">${esc(u.work.note)}</p>${paragraphs(project.body)}</section>
              <footer class="reader-foot">
                <button type="button" class="btn btn-primary" data-action="case-cta">${esc(labels.cta)}${icon('arrow-right')}</button>
                <div class="reader-nav">
                  <button type="button" class="btn btn-quiet" data-reader-case="${prev.index}" aria-label="${esc(u.work.readerPrev)}: ${esc(prev.title)}">${icon('arrow-left')}<span>${esc(prev.title)}</span></button>
                  <button type="button" class="btn btn-quiet" data-reader-case="${next.index}" aria-label="${esc(u.work.readerNext)}: ${esc(next.title)}"><span>${esc(next.title)}</span>${icon('arrow-right')}</button>
                </div>
              </footer>
            </article>
          </div>
        </div>
      </div>`;
  }

  function openCase(index) {
    const wasOpen = dom.caseDialog.open;
    state.dialogCase = index;
    dom.caseDialog.setAttribute('aria-labelledby', 'case-dialog-title');
    dom.caseDialog.innerHTML = caseDialogHtml();
    openDialog(dom.caseDialog);
    const body = $('[data-reader-body]', dom.caseDialog);
    if (!body) return;
    body.scrollTop = 0;
    // Switching cases inside the open reader replaced the focused button: hand focus to the text.
    if (wasOpen) body.focus({ preventScroll: true });
  }

  function readerJump(id) {
    const section = byId(id);
    if (!section) return;
    section.scrollIntoView({ block: 'start', behavior: canAnimate() ? 'smooth' : 'auto' });
    section.focus({ preventScroll: true });
  }

  // ------------------------------------------------------------------ command palette

  function buildPaletteItems() {
    const u = t();
    const m = model();
    const items = [];
    const add = (group, iconName, label, run, meta, keywords) => items.push({ group, icon: iconName, label, run, meta: meta || '', keywords: keywords || '' });
    UI.chapters.forEach((id, index) => add('nav', 'arrow-right', pad(index + 1) + ' · ' + u.chapters[id], () => go('#/' + (id === 'intro' ? '' : id))));
    add('nav', 'heart-handshake', L(D.background).label, () => gotoBackground(), '', 'drk rotes kreuz red cross ehrenamt volunteering ausbildung education');
    VIEWS.slice(1).forEach((name) => add('nav', VIEW_ICONS[name], u.views[name], () => go('#/' + name)));
    m.projects.forEach((project) => add('cases', 'file-text', project.title, () => openCase(project.index), u.palette.openCase, project.technologies.join(' ') + ' ' + project.category));
    m.clusters.forEach((cluster) =>
      add(
        'domains',
        cluster.icon,
        cluster.title,
        () => {
          selectDomain(cluster.index);
          go('#/system');
        },
        u.palette.openDomain,
        cluster.items.join(' '),
      ),
    );
    m.stations.forEach((station) => add('stations', 'briefcase', station.company + ' · ' + station.role, () => gotoStation(station.key), u.palette.openStation, station.technologies.join(' ') + ' ' + station.location));
    add('actions', state.theme === 'dark' ? 'sun' : 'moon', state.theme === 'dark' ? u.palette.toLight : u.palette.toDark, () => setTheme(state.theme === 'dark' ? 'light' : 'dark'));
    add('actions', 'languages', state.locale === 'de' ? u.palette.toEn : u.palette.toDe, () => setLocale(state.locale === 'de' ? 'en' : 'de'), '', 'deutsch english sprache language');
    add('actions', state.motion === 'full' ? 'leaf' : 'orbit', state.motion === 'full' ? u.palette.toEco : u.palette.toLive, () => setMotion(state.motion === 'full' ? 'eco' : 'full'), '', 'webgl eco motion animation');
    add('actions', 'printer', L(D.cv).print, () => window.print(), '', 'cv pdf lebenslauf resume');
    add('actions', 'mail', u.palette.mail, () => (window.location.href = 'mailto:' + D.site.email), '', D.site.email);
    add('actions', 'copy', L(D.contact).copyEmail, () => copyText(D.site.email, null), '', D.site.email);
    [
      ['GitHub', D.site.social.github],
      ['LinkedIn', D.site.social.linkedin],
      ['Xing', D.site.social.xing],
    ].forEach(([label, href]) => add('profiles', 'arrow-up-right', label, () => window.open(href, '_blank', 'noopener'), u.palette.external));
    return items;
  }

  function filterPalette() {
    const u = t();
    const tokens = state.paletteQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const full = tokens.join(' ');
    return buildPaletteItems()
      .map((item, order) => {
        const label = item.label.toLowerCase();
        const hay = label + ' ' + item.meta.toLowerCase() + ' ' + item.keywords.toLowerCase() + ' ' + u.palette.groups[item.group].toLowerCase();
        if (!tokens.every((token) => hay.indexOf(token) >= 0)) return null;
        const score = !full ? 0 : label.indexOf(full) === 0 ? 0 : label.indexOf(full) > 0 ? 1 : 2;
        return { item, order, score };
      })
      .filter(Boolean);
  }

  function paintPalette() {
    const u = t();
    const list = byId('palette-list');
    const input = byId('palette-input');
    if (!list || !input) return;
    const groups = ['nav', 'cases', 'domains', 'stations', 'actions', 'profiles'];
    const rows = filterPalette();
    paletteItems = [];
    let html = '';
    groups.forEach((group) => {
      const members = rows.filter((row) => row.item.group === group).sort((a, b) => a.score - b.score || a.order - b.order);
      if (!members.length) return;
      html += `<div role="group" aria-labelledby="pg-${group}"><div class="label palette-group-label" id="pg-${group}">${esc(u.palette.groups[group])}</div>`;
      members.forEach((row) => {
        const index = paletteItems.length;
        paletteItems.push(row.item);
        html += `<div class="palette-option" role="option" id="po-${index}" data-po="${index}" aria-selected="false">${icon(row.item.icon)}<span>${esc(row.item.label)}</span><span class="opt-meta">${esc(row.item.meta)}</span></div>`;
      });
      html += '</div>';
    });
    if (!paletteItems.length) html = `<p class="palette-empty">${esc(fmt(u.palette.empty, { q: state.paletteQuery.trim() }))}</p>`;
    list.innerHTML = html;
    list.scrollTop = 0;
    state.paletteActive = 0;
    paintPaletteActive(false);
    const status = $('[data-palette-status]');
    if (status) status.textContent = paletteItems.length ? fmt(u.palette.results, { count: paletteItems.length }) : fmt(u.palette.empty, { q: state.paletteQuery.trim() });
  }

  function paintPaletteActive(scroll) {
    const input = byId('palette-input');
    $$('.palette-option', dom.palette).forEach((option) => {
      const on = Number(option.dataset.po) === state.paletteActive;
      option.classList.toggle('is-active', on);
      option.setAttribute('aria-selected', String(on));
      if (on && scroll) option.scrollIntoView({ block: 'nearest' });
    });
    if (!input) return;
    if (paletteItems.length) input.setAttribute('aria-activedescendant', 'po-' + state.paletteActive);
    else input.removeAttribute('aria-activedescendant');
  }

  function renderPalette() {
    const u = t();
    return `
      <div class="palette-inner">
        <div class="palette-input-row">
          ${icon('search')}
          <input class="palette-input" id="palette-input" type="text" role="combobox" aria-expanded="true" aria-controls="palette-list" aria-autocomplete="list" aria-label="${esc(u.palette.title)}" placeholder="${esc(u.palette.placeholder)}" autocomplete="off" autocapitalize="off" spellcheck="false" autofocus />
          <button type="button" class="tool tool-icon dialog-close" data-close-dialog aria-label="${esc(u.nav.close)}">${icon('x')}</button>
        </div>
        <div class="palette-list" id="palette-list" role="listbox" aria-label="${esc(u.palette.title)}"></div>
        <div class="palette-hints" aria-hidden="true"><span>${esc(u.palette.hintMove)}</span><span>${esc(u.palette.hintRun)}</span><span>${esc(u.palette.hintClose)}</span></div>
        <p class="sr-only" role="status" data-palette-status></p>
      </div>`;
  }

  function openPalette() {
    if (dom.palette.open) return;
    closeDialog(dom.menu);
    state.paletteQuery = '';
    const input = byId('palette-input');
    if (input) input.value = '';
    paintPalette();
    openDialog(dom.palette);
    if (input) input.focus();
  }

  function runPaletteItem(index) {
    const item = paletteItems[index];
    if (!item) return;
    closeDialog(dom.palette);
    // Let the dialog hand focus back before the command moves it again.
    window.setTimeout(item.run, 0);
  }

  function paletteKey(event) {
    const count = paletteItems.length;
    const move = (next) => {
      event.preventDefault();
      if (!count) return;
      state.paletteActive = (next + count) % count;
      paintPaletteActive(true);
    };
    if (event.key === 'ArrowDown') move(state.paletteActive + 1);
    else if (event.key === 'ArrowUp') move(state.paletteActive - 1);
    else if (event.key === 'Home' && event.target.id !== 'palette-input') move(0);
    else if (event.key === 'End' && event.target.id !== 'palette-input') move(count - 1);
    else if (event.key === 'PageDown') move(Math.min(state.paletteActive + 6, count - 1));
    else if (event.key === 'PageUp') move(Math.max(state.paletteActive - 6, 0));
    else if (event.key === 'Enter' && event.target.id === 'palette-input') {
      event.preventDefault();
      runPaletteItem(state.paletteActive);
    }
  }

  // ------------------------------------------------------------------ theme, locale, motion

  function setTheme(theme) {
    if (theme === state.theme) return;
    state.theme = theme;
    root.dataset.theme = theme;
    save(STORE.theme, theme);
    if (state.motion === 'full') {
      root.classList.add('theme-switching');
      window.setTimeout(() => root.classList.remove('theme-switching'), 720);
    }
    if (scene) scene.setTheme(theme, state.motion !== 'full');
    syncControls();
    announce(fmt(t().live.theme, { name: theme === 'dark' ? t().controls.themeDark : t().controls.themeLight }));
  }

  function setMotion(mode) {
    if (mode === state.motion) return;
    state.motion = mode;
    root.dataset.motion = mode;
    save(STORE.motion, mode);
    if (scene) scene.setMotion(mode === 'full');
    setupScroll();
    syncControls();
    announce(fmt(t().live.motion, { name: mode === 'full' ? t().controls.motionOn : t().controls.motionEco }));
  }

  function setLocale(locale) {
    if (locale === state.locale) return;
    const active = document.activeElement;
    const focusKey = active && active.dataset ? active.dataset.focusKey : '';
    const keep = captureScroll();
    state.locale = locale;
    root.lang = locale;
    save(STORE.locale, locale);
    render(keep);
    if (focusKey) {
      const next = $('[data-focus-key="' + focusKey + '"]');
      if (next) next.focus({ preventScroll: true });
    }
    announce(t().live.locale);
  }

  // ------------------------------------------------------------------ scene bridge

  // Every act has one camera stop in webgl-scene.js; a stop that follows the layout names its DOM anchor.
  function poseFor(key) {
    const pose = window.TSScene.stop(key, wideQuery.matches);
    if (pose.anchor.dom) pose.anchor.el = $('[data-gl-anchor="' + pose.anchor.dom + '"]');
    return pose;
  }

  function applyPose(immediate) {
    if (!scene) return;
    const key = state.view === 'home' ? state.chapter : 'page';
    scene.setPose(poseFor(key), { immediate: !!immediate });
    scene.setFocusEnabled(key === 'system', !!immediate);
  }

  // Label metrics and the free band between the hint (top) and the HUD (bottom) of the stage.
  function measureLabels() {
    dom.labelWidths = dom.labels.map((label) => label.offsetWidth);
    const hint = dom.stage && $('.stage-hint', dom.stage);
    const hud = dom.stage && $('.stage-hud', dom.stage);
    const top = (hint ? hint.offsetTop + hint.offsetHeight : 34) + 22;
    const bottom = (hud ? hud.offsetHeight : 48) + 22;
    const changed = top !== dom.labelTop || bottom !== dom.labelBottom;
    dom.labelTop = top;
    dom.labelBottom = bottom;
    // Eco mode renders on demand: ask for one frame so the labels move into the new band.
    if (changed && scene) scene.invalidate();
  }

  // The hint and the HUD change height when telemetry arrives, fonts load or their text wraps.
  const stageObserver = 'ResizeObserver' in window ? new ResizeObserver(() => measureLabels()) : null;

  function watchStage() {
    if (!stageObserver) return;
    stageObserver.disconnect();
    if (!dom.stage) return;
    $$('.stage-hint, .stage-hud', dom.stage).forEach((element) => stageObserver.observe(element));
    dom.labels.forEach((label) => stageObserver.observe(label));
  }

  function onSceneFrame(labels, centre) {
    const stage = dom.stage;
    if (!stage || !stage.classList.contains('is-live')) return;
    const rect = stage.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    for (let index = 0; index < dom.labels.length; index += 1) {
      const label = labels[index];
      const element = dom.labels[index];
      const dx = label.x - centre.x;
      const dy = label.y - centre.y;
      const length = Math.hypot(dx, dy) || 1;
      const half = (dom.labelWidths[index] || 80) / 2 + 6;
      let x = label.x + (dx / length) * 30 - rect.left;
      let y = label.y + (dy / length) * 30 - rect.top;
      x = Math.max(half, Math.min(rect.width - half, x));
      y = Math.max(dom.labelTop, Math.min(rect.height - dom.labelBottom, y));
      element.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,-50%)';
      element.classList.toggle('is-back', label.back && index !== state.domain);
    }
  }

  function onSceneStats(stats) {
    state.stats = stats;
    paintTelemetry();
  }

  function setHoverNode(index) {
    if (index === state.hoverNode) return;
    state.hoverNode = index;
    if (scene) scene.setHover(index);
    dom.labels.forEach((label, position) => label.classList.toggle('is-hover', position === index));
    if (dom.stage) dom.stage.classList.toggle('is-pointing', index >= 0);
  }

  function initScene() {
    const wanted = query.get('webgl') !== 'off' && !!window.TSScene && window.TSScene.supported();
    if (wanted) {
      scene = window.TSScene.create(dom.canvas, {
        theme: state.theme,
        motion: state.motion === 'full',
        anchor: poseFor('intro').anchor,
        onFrame: onSceneFrame,
        onStats: onSceneStats,
      });
    }
    state.webgl = !!scene;
    applyWebglState();
  }

  function applyWebglState() {
    root.classList.toggle('no-webgl', !state.webgl);
    const note = $('[data-stage-note]');
    if (note) note.hidden = state.webgl;
    const hint = $('[data-stage-hint]');
    if (hint) hint.textContent = state.webgl ? t().system.hint : t().system.hintStatic;
    paintTelemetry();
    syncChapterUi();
  }

  // ------------------------------------------------------------------ scroll, motion, choreography

  function headerOffset() {
    return dom.header.offsetHeight || 64;
  }

  function scrollToY(y, immediate) {
    const top = Math.max(0, Math.round(y));
    if (lenis) lenis.scrollTo(top, { immediate: !!immediate, duration: 1.15, force: true });
    else window.scrollTo(0, top);
  }

  function scrollToElement(element, options) {
    if (!element) return;
    const opts = options || {};
    const y = element.getBoundingClientRect().top + window.scrollY - headerOffset() - (opts.offset || 0);
    scrollToY(y, opts.immediate || state.motion !== 'full');
  }

  function captureScroll() {
    if (state.view !== 'home') return null;
    const section = byId(state.chapter);
    if (!section) return null;
    const rect = section.getBoundingClientRect();
    return { id: state.chapter, ratio: rect.height ? -rect.top / rect.height : 0 };
  }

  function restoreScroll(keep) {
    if (!keep) return;
    const section = byId(keep.id);
    if (!section) return;
    const rect = section.getBoundingClientRect();
    window.scrollTo(0, Math.max(0, Math.round(rect.top + window.scrollY + keep.ratio * rect.height)));
  }

  function setProgress(progress) {
    const value = Math.max(0, Math.min(1, progress || 0));
    dom.progress.style.setProperty('--p', value.toFixed(4));
    const rail = $('[data-rail-progress]');
    if (rail) rail.textContent = pad(Math.round(value * 100)) + ' %';
    dom.header.classList.toggle('is-scrolled', window.scrollY > 12);
    // Eco mode renders on demand: the sculpture follows its DOM anchor while the page scrolls.
    if (scene && state.motion !== 'full') scene.invalidate();
  }

  function setChapter(id) {
    if (state.chapter === id) return;
    state.chapter = id;
    syncChapterUi();
    paintTelemetry();
    applyPose(false);
  }

  function teardownScroll() {
    if (ctx) {
      ctx.revert();
      ctx = null;
    }
    if (lenis) {
      if (lenisTick && gsap) gsap.ticker.remove(lenisTick);
      lenis.destroy();
      lenis = null;
      lenisTick = null;
    }
  }

  function plainScrollState() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    setProgress(max > 0 ? window.scrollY / max : 0);
    if (state.view !== 'home') return;
    let current = UI.chapters[0];
    UI.chapters.forEach((id) => {
      const section = byId(id);
      if (section && section.getBoundingClientRect().top <= window.innerHeight * 0.55) current = id;
    });
    setChapter(current);
  }

  function setupScroll() {
    teardownScroll();
    if (!gsap || !ScrollTrigger) {
      // Vendor script missing: keep progress and chapter tracking alive without any choreography.
      window.removeEventListener('scroll', plainScrollState);
      window.addEventListener('scroll', plainScrollState, { passive: true });
      plainScrollState();
      return;
    }
    const full = state.motion === 'full';

    if (full && window.Lenis) {
      lenis = new window.Lenis({ lerp: 0.115, wheelMultiplier: 1, anchors: false, autoRaf: false });
      lenis.on('scroll', ScrollTrigger.update);
      lenisTick = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(lenisTick);
      gsap.ticker.lagSmoothing(0);
      if (anyDialogOpen()) lenis.stop();
    }

    ctx = gsap.context(() => {
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (self) => setProgress(self.progress) });
      UI.chapters.forEach((id) => {
        ScrollTrigger.create({
          trigger: '#' + id,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => {
            if (self.isActive && state.view === 'home') setChapter(id);
          },
        });
      });
      if (!full) return undefined;

      const reveal = (trigger, targets, vars) => {
        const list = Array.from(targets).filter(Boolean);
        if (!list.length) return;
        gsap.from(
          list,
          Object.assign(
            { y: 28, opacity: 0, duration: 0.95, ease: 'power3.out', stagger: 0.07, clearProps: 'opacity,transform', scrollTrigger: { trigger, start: 'top 86%', once: true } },
            vars || {},
          ),
        );
      };

      $$('.chapter:not(.chapter-intro) .chapter-head').forEach((head) => reveal(head, head.children));
      $$('[data-reveal]').forEach((block) => reveal(block, [block]));
      const stage = $('.stage-window');
      if (stage) reveal(stage, [stage, $('.stage-panel')], { y: 36, duration: 1.2, stagger: 0.12 });
      [
        ['.leverage-list', '.leverage-card'],
        ['.case-tabs', '.case-tab'],
        ['.more-grid', '.more-block'],
      ].forEach(([parent, child]) => {
        const holder = $(parent);
        if (holder) reveal(holder, $$(child, holder), { y: 22, stagger: 0.06 });
      });
      const caseStage = $('.case-stage');
      if (caseStage) reveal(caseStage, [caseStage], { y: 40, duration: 1.1 });
      $$('.station').forEach((station) => reveal(station, [station], { y: 30 }));

      // Masked photo reveals plus a slow parallax drift inside the frame.
      $$('[data-mask]').forEach((figure) => {
        const frame = $('.plate-frame', figure);
        const image = $('.plate-img', figure);
        const trigger = { trigger: figure, start: 'top 84%', once: true };
        gsap.fromTo(frame, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.out', clearProps: 'clipPath', scrollTrigger: trigger });
        gsap.fromTo(image, { scale: 1.3 }, { scale: 1.1, duration: 1.8, ease: 'expo.out', scrollTrigger: trigger });
        gsap.fromTo(image, { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: figure, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
        gsap.from($('.plate-cap', figure), { opacity: 0, duration: 0.8, delay: 0.5, scrollTrigger: trigger });
      });
      const heroImage = $('.hero-plate .plate-img');
      if (heroImage) {
        gsap.fromTo(heroImage, { yPercent: -3 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.chapter-intro', start: 'top top', end: 'bottom top', scrub: 0.6 } });
      }

      // Magnetic buttons: desktop pointers only.
      const cleanups = [];
      if (finePointer.matches) {
        $$('[data-magnetic]').forEach((button) => {
          const xTo = gsap.quickTo(button, 'x', { duration: 0.5, ease: 'power3.out' });
          const yTo = gsap.quickTo(button, 'y', { duration: 0.5, ease: 'power3.out' });
          const move = (event) => {
            const rect = button.getBoundingClientRect();
            xTo((event.clientX - (rect.left + rect.width / 2)) * 0.26);
            yTo((event.clientY - (rect.top + rect.height / 2)) * 0.38);
          };
          const leave = () => {
            xTo(0);
            yTo(0);
          };
          button.addEventListener('pointermove', move);
          button.addEventListener('pointerleave', leave);
          cleanups.push(() => {
            button.removeEventListener('pointermove', move);
            button.removeEventListener('pointerleave', leave);
          });
        });
      }
      return () => cleanups.forEach((cleanup) => cleanup());
    });

    setProgress(ScrollTrigger.maxScroll(window) > 0 ? window.scrollY / ScrollTrigger.maxScroll(window) : 0);
  }

  function playEntrance() {
    if (entranceDone) return;
    entranceDone = true;
    if (!canAnimate() || state.view !== 'home') {
      if (scene) scene.reveal(true);
      return;
    }
    if (scene) scene.reveal(false);
    gsap
      .timeline({ defaults: { ease: 'expo.out' } })
      .from('.site-header', { opacity: 0, y: -14, duration: 1, clearProps: 'opacity,transform' }, 0.1)
      .from('.chapter-intro .eyebrow', { opacity: 0, x: -18, duration: 0.9, clearProps: 'opacity,transform' }, 0.1)
      .from('.hero-title .wi', { yPercent: 120, duration: 1.3, stagger: 0.032, clearProps: 'transform' }, 0.15)
      .from('.hero-intro, .hero-actions, .hero-facts', { opacity: 0, y: 24, duration: 1.05, stagger: 0.09, clearProps: 'opacity,transform' }, 0.6)
      .fromTo('.hero-plate .plate-frame', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, clearProps: 'clipPath' }, 0.6)
      .fromTo('.hero-plate .plate-img', { scale: 1.32 }, { scale: 1.1, duration: 2 }, 0.6)
      .from('.hero-plate .plate-cap, .scroll-cue', { opacity: 0, duration: 0.9, clearProps: 'opacity' }, 1.3);
  }

  // ------------------------------------------------------------------ routing

  function parseHash() {
    const name = window.location.hash.replace(/^#\/?/, '').split('?')[0].replace(/\/+$/, '');
    if (!name) return { view: 'home', chapter: 'intro' };
    if (UI.chapters.indexOf(name) >= 0) return { view: 'home', chapter: name };
    if (VIEWS.indexOf(name) > 0) return { view: name, chapter: 'intro' };
    return { view: 'home', chapter: 'intro' };
  }

  function titleFor(view) {
    const u = t();
    if (view === 'home') return u.docTitle;
    return u.views[view] + ' · ' + D.site.name + ' · ' + u.prototype;
  }

  function showView(view) {
    state.view = view;
    root.dataset.view = view;
    VIEWS.forEach((name) => {
      dom.views[name].hidden = name !== view;
    });
    document.title = titleFor(view);
    if (ScrollTrigger) ScrollTrigger.refresh();
    syncChapterUi();
    if (view !== 'home' && canAnimate()) {
      const page = dom.views[view];
      gsap.from($$('.page-head > *, .page-body > *', page), { opacity: 0, y: 22, duration: 0.9, ease: 'power3.out', stagger: 0.07, clearProps: 'opacity,transform' });
    }
  }

  function route(options) {
    const opts = options || {};
    if (window.location.hash && window.location.hash.indexOf('#/') !== 0) return;
    const next = parseHash();
    const changed = next.view !== state.view;
    if (changed) showView(next.view);
    if (next.view === 'home') {
      const section = byId(next.chapter);
      const immediate = !!opts.immediate || changed;
      if (next.chapter === 'intro') scrollToY(0, immediate || state.motion !== 'full');
      else scrollToElement(section, { immediate, offset: -1 });
      if (changed) {
        state.chapter = next.chapter;
        syncChapterUi();
      }
      if (opts.focus) {
        const title = section && $('[data-chapter-title]', section);
        if (title) title.focus({ preventScroll: true });
      }
    } else {
      scrollToY(0, true);
      if (opts.focus) {
        const title = $('[data-page-title]', dom.views[next.view]);
        if (title) title.focus({ preventScroll: true });
      }
    }
    if (changed) applyPose(false);
  }

  function go(hash) {
    const current = window.location.hash || '#/';
    if (current === hash) route({ focus: true });
    else window.location.hash = hash;
  }

  // ------------------------------------------------------------------ render

  function render(keep) {
    const u = t();
    $('[data-skip]').textContent = u.skip;
    document.title = titleFor(state.view);
    dom.header.innerHTML = renderHeader();
    dom.rail.innerHTML = renderRail();
    dom.views.home.innerHTML = renderIntro() + renderSystem() + renderWork() + renderCareer() + renderContact();
    dom.views.impressum.innerHTML = renderLegal('impressum');
    dom.views.datenschutz.innerHTML = renderLegal('datenschutz');
    dom.footer.innerHTML = renderFooter();
    dom.print.innerHTML = renderPrint();
    dom.menu.setAttribute('aria-labelledby', 'menu-title');
    dom.menu.innerHTML = renderMenu();
    dom.palette.setAttribute('aria-label', u.palette.title);
    dom.palette.innerHTML = renderPalette();
    if (dom.caseDialog.open) {
      const prevBody = $('[data-reader-body]', dom.caseDialog);
      const prevScroll = prevBody ? prevBody.scrollTop : 0;
      let anchorId = '';
      let anchorOffset = 0;
      if (prevBody && prevScroll > 0) {
        const bodyTop = prevBody.getBoundingClientRect().top;
        const sections = $$('.case-section[id]', prevBody);
        const topSec = sections.find((sec) => sec.getBoundingClientRect().bottom > bodyTop + 16) || sections[0];
        if (topSec) {
          anchorId = topSec.id;
          anchorOffset = topSec.getBoundingClientRect().top - bodyTop;
        }
      }
      dom.caseDialog.innerHTML = caseDialogHtml();
      const nextBody = $('[data-reader-body]', dom.caseDialog);
      if (nextBody) {
        nextBody.scrollTop = prevScroll;
        if (anchorId) {
          const nextSec = nextBody.querySelector('#' + CSS.escape(anchorId));
          if (nextSec) {
            const delta = nextSec.getBoundingClientRect().top - nextBody.getBoundingClientRect().top - anchorOffset;
            nextBody.scrollTop = Math.max(0, nextBody.scrollTop + delta);
          }
        }
        nextBody.focus({ preventScroll: true });
      }
    }

    dom.stage = $('[data-stage]');
    dom.labels = $$('[data-node]');
    measureLabels();
    watchStage();

    paintDomain(false);
    paintCaseTabs();
    paintCaseShell();
    paintStepTabs();
    paintStepPanel();
    paintCareer();
    paintContact();
    syncControls();
    applyWebglState();

    restoreScroll(keep);
    applyPose(true);
    setupScroll();
  }

  // ------------------------------------------------------------------ events

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    // A click on the dialog element itself can only be its backdrop.
    if (target instanceof HTMLDialogElement) {
      const rect = target.getBoundingClientRect();
      const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!inside) closeDialog(target);
      return;
    }

    if (target.closest('[data-skip]')) {
      event.preventDefault();
      dom.main.focus();
      return;
    }

    const link = target.closest('a[href^="#/"]');
    if (link) {
      closeDialog(link.closest('dialog'));
      const hash = link.getAttribute('href');
      if ((window.location.hash || '#/') === hash) {
        event.preventDefault();
        route({ focus: true });
      }
      return;
    }

    const option = target.closest('[data-po]');
    if (option) {
      runPaletteItem(Number(option.dataset.po));
      return;
    }

    const closer = target.closest('[data-close-dialog]');
    if (closer) {
      closeDialog(closer.closest('dialog'));
      return;
    }

    const control = target.closest('button');
    if (control) {
      const data = control.dataset;
      if (data.locale) setLocale(data.locale);
      else if (data.action === 'theme') setTheme(state.theme === 'dark' ? 'light' : 'dark');
      else if (data.action === 'motion') setMotion(state.motion === 'full' ? 'eco' : 'full');
      else if (data.action === 'palette') openPalette();
      else if (data.action === 'menu') openDialog(dom.menu);
      else if (data.action === 'print') window.print();
      else if (data.action === 'top') go('#/');
      else if (data.action === 'copy-email') copyText(D.site.email, control);
      else if (data.action === 'copy-draft') copyDraft(control);
      else if (data.action === 'case-cta') {
        closeDialog(dom.caseDialog);
        go('#/contact');
      } else if (data.domain != null) selectDomain(Number(data.domain));
      else if (data.pickDomain != null) selectDomain(Number(data.pickDomain), { focusTab: true });
      else if (data.node != null) {
        const index = Number(data.node);
        selectDomain(index === state.domain ? -1 : index);
      } else if (data.case != null) setCase(Number(data.case));
      else if (data.step != null) setStep(Number(data.step));
      else if (data.flip) {
        const index = UI.steps.indexOf(data.flip);
        if (index >= 0) setStep(index, { announce: true });
      } else if (data.stepDir != null) {
        const direction = Number(data.stepDir);
        setStep(state.stepIndex + direction, { direction, announce: true });
      } else if (data.caseTech != null) setCaseTech(data.caseTech);
      else if (data.openCase != null) openCase(Number(data.openCase));
      else if (data.gotoStation) gotoStation(data.gotoStation);
      else if (data.traceDomain != null) {
        state.careerDomain = -1;
        setCareerDomain(Number(data.traceDomain));
        go('#/career');
      } else if (data.careerDomain != null) {
        const index = Number(data.careerDomain);
        if (index < 0) {
          state.careerDomain = -1;
          state.careerTech = '';
          paintCareer();
        } else setCareerDomain(index);
      } else if (data.careerTech != null) setCareerTech(data.careerTech, data.label);
      else if (data.careerClear != null) {
        state.careerDomain = -1;
        state.careerTech = '';
        paintCareer();
        const all = $('[data-career-domain="-1"]');
        if (all) all.focus({ preventScroll: true });
      } else if (data.tech != null) setCareerTech(data.tech, data.label);
      else if (data.toggleStation) toggleStation(data.toggleStation);
      else if (data.topic != null) setTopic(data.topic);
      else if (data.readerTarget) readerJump(data.readerTarget);
      else if (data.readerCase != null) openCase(Number(data.readerCase));
      return;
    }

    // Raycast pick on the 3D stage.
    if (scene && target.closest('[data-stage]')) {
      const index = scene.pick(event.clientX, event.clientY);
      if (index >= 0) selectDomain(index === state.domain ? -1 : index);
    }
  });

  document.addEventListener('pointermove', (event) => {
    if (!scene || event.pointerType === 'touch') return;
    const target = event.target instanceof Element ? event.target : null;
    const label = target && target.closest('[data-node]');
    if (label) {
      setHoverNode(Number(label.dataset.node));
      return;
    }
    if (!target || !target.closest('[data-stage]') || target.closest('.stage-hud')) {
      setHoverNode(-1);
      return;
    }
    if (pickFrame) return;
    const x = event.clientX;
    const y = event.clientY;
    pickFrame = window.requestAnimationFrame(() => {
      pickFrame = 0;
      setHoverNode(scene.pick(x, y));
    });
  });

  function linkTech(event, on) {
    const target = event.target instanceof Element ? event.target : null;
    const chip = target && target.closest('#career [data-tech]');
    const next = on && chip ? chip.dataset.tech : '';
    if (!chip && on) return;
    if (next === state.hoverTech) return;
    state.hoverTech = next;
    paintCareerLinks();
  }
  document.addEventListener('pointerover', (event) => linkTech(event, true));

  // Legend rows and the numbered parts of a case drawing light each other up (pointer only; the
  // numbers themselves already carry the link for everyone else).
  let litPart = '';
  document.addEventListener('pointerover', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const panel = target && event.pointerType !== 'touch' ? target.closest('[data-step-panel]') : null;
    const hit = panel ? target.closest('[data-part], [data-part-ref]') : null;
    const next = hit ? hit.getAttribute('data-part') || hit.getAttribute('data-part-ref') : '';
    if (next === litPart) return;
    litPart = next;
    lightPart($('[data-step-panel]'), next);
  });
  document.addEventListener('pointerout', (event) => {
    if (event.target instanceof Element && event.target.closest('#career [data-tech]')) linkTech(event, false);
  });
  document.addEventListener('focusin', (event) => linkTech(event, true));
  document.addEventListener('focusout', (event) => {
    if (event.target instanceof Element && event.target.closest('#career [data-tech]')) linkTech(event, false);
  });

  document.addEventListener('input', (event) => {
    const target = event.target;
    if (target.id === 'palette-input') {
      state.paletteQuery = target.value;
      paintPalette();
    } else if (target.closest && target.closest('[data-contact-form]')) {
      onFormInput(target);
    }
  });

  document.addEventListener('submit', (event) => {
    if (event.target instanceof Element && event.target.matches('[data-contact-form]')) {
      event.preventDefault();
      submitForm();
    }
  });

  function tabKey(event, tab) {
    const list = tab.closest('[role="tablist"]');
    if (!list) return false;
    const tabs = $$('[role="tab"]', list).filter((item) => !item.disabled);
    const index = tabs.indexOf(tab);
    let next = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    if (next < 0) return false;
    event.preventDefault();
    tabs[next].focus({ preventScroll: false });
    tabs[next].click();
    return true;
  }

  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (dom.palette.open) closeDialog(dom.palette);
      else openPalette();
      return;
    }
    if (dom.palette.open) {
      paletteKey(event);
      return;
    }
    const target = event.target instanceof Element ? event.target : null;
    if (!target || event.ctrlKey || event.metaKey || event.altKey) return;
    const tab = target.closest('[role="tab"]');
    if (tab && tabKey(event, tab)) return;
    if (target.closest('[data-case-stage]') && !target.closest('input, textarea, [role="tab"]')) {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        const flipBtn = target.closest('[data-flip]');
        if (flipBtn) {
          event.preventDefault();
          const flips = $$('[data-flip]', flipBtn.parentElement);
          const nextFlip = flips[(flips.indexOf(flipBtn) + (event.key === 'ArrowRight' ? 1 : -1) + flips.length) % flips.length];
          if (nextFlip) {
            nextFlip.focus({ preventScroll: true });
            nextFlip.click();
          }
          return;
        }
        event.preventDefault();
        const direction = event.key === 'ArrowRight' ? 1 : -1;
        setStep(state.stepIndex + direction, { direction, announce: true });
      }
      return;
    }
    // Escape clears the selection from inside the stage, and also after a pointer pick on the canvas:
    // that click focuses no control, so the key event arrives at <main> (tabindex="-1") or the body.
    const inStage = !!target.closest('.stage');
    const unfocused = target === document.body || target === dom.main;
    const onBody = unfocused && state.view === 'home' && state.chapter === 'system';
    if (event.key === 'Escape' && state.domain >= 0 && !anyDialogOpen() && (inStage || onBody)) {
      selectDomain(-1, { focusTab: inStage });
    }
  });

  window.addEventListener('hashchange', () => route({ focus: true }));

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      measureLabels();
      applyPose(true);
    }, 160);
  });

  let titleBeforePrint = '';
  window.addEventListener('beforeprint', () => {
    titleBeforePrint = document.title;
    document.title = D.site.name + ' – ' + t().print.page;
  });
  window.addEventListener('afterprint', () => {
    if (titleBeforePrint) document.title = titleBeforePrint;
  });

  // ------------------------------------------------------------------ boot

  if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  root.dataset.view = 'home';
  render(null);
  initScene();
  applyPose(true);
  route({ immediate: true });
  playEntrance();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      measureLabels();
      if (ScrollTrigger) ScrollTrigger.refresh();
      if (scene) scene.invalidate();
    });
  }
})();
