// @ts-nocheck
/*
 * v6-chrome.ts — Lightweight shared chrome runtime for teddschreiner.de.
 *
 * Runs on every route (home, standalone project monographs, legal pages, 404).
 * Zero dependency on GSAP, Lenis, SVG case visuals, or Three.js — those chunks
 * are dynamically loaded only on the home page via v6-home.ts and v6-webgl.ts.
 */
import { V6_ICONS } from '../lib/v6-icons';
import { V6_CHAPTERS, V6_DOMAINS, V6_STEP_ICONS, V6_STEPS, V6_UI } from '../lib/v6-ui';

(function bootV6Chrome() {
  const dataEl = document.getElementById('v6-data');
  if (!dataEl) return;

  let D = null;
  try {
    D = JSON.parse(dataEl.textContent || '{}');
  } catch {
    return;
  }

  const root = document.documentElement;
  const isHome = root.dataset.v6Page === 'home';
  const query = new URLSearchParams(window.location.search);

  const UI = {
    domains: V6_DOMAINS,
    chapters: V6_CHAPTERS,
    steps: V6_STEPS,
    stepIcons: V6_STEP_ICONS,
    de: V6_UI.de,
    en: V6_UI.en,
  };

  const STORE = { theme: 'ts_v6_theme', locale: 'ts_locale', motion: 'ts_v6_motion' };
  const LEGAL_VIEWS = ['impressum', 'datenschutz'];
  const VIEW_ICONS = { impressum: 'scale', datenschutz: 'shield-check' };
  const IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || '');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const wideQuery = window.matchMedia('(min-width: 980px)');

  const state = {
    locale: root.lang === 'en' ? 'en' : 'de',
    theme: root.dataset.theme === 'light' ? 'light' : 'dark',
    motion: root.dataset.motion === 'eco' ? 'eco' : 'full',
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
    form: { name: '', email: '', organization: '', subject: '', message: '', privacy: false },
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
    homeView: document.querySelector('#main [data-view="home"]'),
    canvas: document.getElementById('gl'),
    menu: document.getElementById('menu-dialog'),
    palette: document.getElementById('palette-dialog'),
    caseDialog: document.getElementById('case-dialog'),
    stage: null,
    labels: [],
    labelWidths: [],
    labelTop: 56,
    labelBottom: 70,
  };

  const hooks = {
    onThemeChange: null,
    onMotionToggle: null,
    onDialogChange: null,
    onNavigateChapter: null,
    onOpenCase: null,
    onSelectDomain: null,
    onGotoStation: null,
    onGotoBackground: null,
    onScrollTop: null,
    onPaintTelemetry: null,
  };

  let paletteItems = [];
  let copyTimer = 0;
  let monographObserver = null;
  let themeSwitchTimer = 0;

  // ------------------------------------------------------------------ helpers

  const $ = (selector, scope) => (scope || document).querySelector(selector);
  const $$ = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));
  const byId = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, '0');
  const t = () => UI[state.locale];
  const L = (entry) => entry[state.locale];

  const track = (name, params) => {
    try {
      window.trackSiteEvent?.(name, params || {});
    } catch {
      // Analytics optional
    }
  };

  const homeBase = (loc) => ((loc || state.locale) === 'en' ? '/en/' : '/');
  const chapterHref = (id) => {
    if (isHome) return id === 'intro' ? '#intro' : '#' + id;
    return homeBase(state.locale) + (id === 'intro' ? '' : '#' + id);
  };
  const legalHref = (kind) => homeBase(state.locale) + kind + '/';
  const projectHref = (slug) => homeBase(state.locale) + 'projects/' + slug + '/';

  const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ESCAPES[char]);
  const fmt = (template, vars) =>
    template.replace(/\{(\w+)\}/g, (match, key) => (vars && vars[key] != null ? String(vars[key]) : match));

  function icon(name, className) {
    const body = V6_ICONS[name];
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
    } catch {
      // Private mode or blocked storage
    }
  }

  function announce(message) {
    if (!dom.live) return;
    dom.live.textContent = '';
    window.requestAnimationFrame(() => {
      dom.live.textContent = message;
    });
  }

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
      } catch {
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

  // ------------------------------------------------------------------ derived model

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
    isHome ? `<button type="button" class="tool${extra || ''}" data-action="motion" data-focus-key="${scope}-motion"></button>` : '';

  function renderHeader() {
    const u = t();
    const nav = UI.chapters
      .slice(1)
      .map(
        (id, index) =>
          `<li><a href="${esc(chapterHref(id))}" data-chapter-link="${id}"><span class="num" aria-hidden="true">${pad(index + 2)}</span>${esc(u.chapters[id])}</a></li>`,
      )
      .join('');
    return `
      <div class="header-inner">
        <a class="brand" href="${esc(homeBase(state.locale))}" data-brand-link>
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
    const pages = LEGAL_VIEWS.map(
      (name) => `<li><a href="${esc(legalHref(name))}">${icon(VIEW_ICONS[name])}${esc(u.views[name])}</a></li>`,
    ).join('');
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
            <ul>
              ${pages}
              <li><button type="button" data-action="cookies">${icon('lock')}${esc(u.footer.cookies)}</button></li>
            </ul>
          </nav>
          <div class="footer-nav">
            <p class="label">${esc(L(D.contact).profiles)}</p>
            <ul>${profileLinks()}</ul>
            <button type="button" data-action="top">${icon('arrow-down', 'flip')}${esc(u.footer.top)}</button>
          </div>
        </div>
        <div class="footer-note">
          <p>${esc(u.footer.note)}</p>
        </div>
      </div>`;
  }

  function renderMenu() {
    const u = t();
    const chapters = UI.chapters
      .map(
        (id, index) =>
          `<li><a href="${esc(chapterHref(id))}"><span class="num" aria-hidden="true">${pad(index + 1)}</span>${esc(u.chapters[id])}</a></li>`,
      )
      .join('');
    const pages = LEGAL_VIEWS.map((name) => `<li><a href="${esc(legalHref(name))}">${esc(u.views[name])}</a></li>`).join('');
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
            ${isHome ? `<div class="setting">${motionButton('menu', '')}</div>` : ''}
          </div>
        </div>
      </div>`;
  }

  // ------------------------------------------------------------------ dialogs (native closedby="any" + fallback)

  const dialogs = [dom.menu, dom.palette, dom.caseDialog].filter(Boolean);
  const anyDialogOpen = () => dialogs.some((dialog) => dialog.open);
  const supportsClosedBy = typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype;

  function notifyDialogState() {
    hooks.onDialogChange?.(anyDialogOpen(), !!(dom.caseDialog && dom.caseDialog.open));
  }

  function openDialog(dialog) {
    if (!dialog || dialog.open) return;
    dialog.returnValue = '';
    dialog.showModal();
    notifyDialogState();
  }

  function closeDialog(dialog) {
    if (!dialog || !dialog.open) return;
    dialog.close();
    notifyDialogState();
  }

  dialogs.forEach((dialog) => {
    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
      notifyDialogState();
      if (dialog === dom.caseDialog && document.activeElement === document.body) {
        const trigger = $('[data-open-case]');
        if (trigger) trigger.focus({ preventScroll: true });
      }
    });

    if (!supportsClosedBy) {
      let backdropDown = false;
      dialog.addEventListener('pointerdown', (event) => {
        if (event.target !== dialog) {
          backdropDown = false;
          return;
        }
        const rect = dialog.getBoundingClientRect();
        backdropDown =
          event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
      });
      dialog.addEventListener('pointerup', (event) => {
        if (!backdropDown || event.target !== dialog) {
          backdropDown = false;
          return;
        }
        const rect = dialog.getBoundingClientRect();
        const outside =
          event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
        backdropDown = false;
        if (outside) closeDialog(dialog);
      });
    }
  });

  // ------------------------------------------------------------------ command palette

  function buildPaletteItems() {
    const u = t();
    const m = model();
    const items = [];
    const add = (group, iconName, label, run, meta, keywords) =>
      items.push({ group, icon: iconName, label, run, meta: meta || '', keywords: keywords || '' });

    UI.chapters.forEach((id, index) =>
      add('nav', 'arrow-right', pad(index + 1) + ' · ' + u.chapters[id], () => {
        if (isHome && hooks.onNavigateChapter) hooks.onNavigateChapter(id);
        else window.location.assign(chapterHref(id));
      }),
    );
    add(
      'nav',
      'heart-handshake',
      L(D.background).label,
      () => {
        if (isHome && hooks.onGotoBackground) hooks.onGotoBackground();
        else window.location.assign(homeBase(state.locale) + '#background');
      },
      '',
      'drk rotes kreuz red cross ehrenamt volunteering ausbildung education',
    );
    LEGAL_VIEWS.forEach((name) => add('nav', VIEW_ICONS[name], u.views[name], () => window.location.assign(legalHref(name))));

    m.projects.forEach((project) =>
      add(
        'cases',
        'file-text',
        project.title,
        () => (isHome && hooks.onOpenCase ? hooks.onOpenCase(project.index) : window.location.assign(projectHref(project.slug))),
        u.palette.openCase,
        project.technologies.join(' ') + ' ' + project.category,
      ),
    );
    m.clusters.forEach((cluster) =>
      add(
        'domains',
        cluster.icon,
        cluster.title,
        () => {
          if (isHome && hooks.onSelectDomain && hooks.onNavigateChapter) {
            hooks.onSelectDomain(cluster.index);
            hooks.onNavigateChapter('system');
          } else {
            window.location.assign(homeBase(state.locale) + '#system');
          }
        },
        u.palette.openDomain,
        cluster.items.join(' '),
      ),
    );
    m.stations.forEach((station) =>
      add(
        'stations',
        'briefcase',
        station.company + ' · ' + station.role,
        () => {
          if (isHome && hooks.onGotoStation) hooks.onGotoStation(station.key);
          else window.location.assign(homeBase(state.locale) + '#station-' + station.key);
        },
        u.palette.openStation,
        station.technologies.join(' ') + ' ' + station.location,
      ),
    );

    add('actions', state.theme === 'dark' ? 'sun' : 'moon', state.theme === 'dark' ? u.palette.toLight : u.palette.toDark, () =>
      setTheme(state.theme === 'dark' ? 'light' : 'dark'),
    );
    add('actions', 'languages', state.locale === 'de' ? u.palette.toEn : u.palette.toDe, () => setLocale(state.locale === 'de' ? 'en' : 'de'), '', 'deutsch english sprache language');
    if (isHome) {
      add(
        'actions',
        state.motion === 'full' ? 'leaf' : 'orbit',
        state.motion === 'full' ? u.palette.toEco : u.palette.toLive,
        () => hooks.onMotionToggle?.(state.motion === 'full' ? 'eco' : 'full'),
        '',
        'webgl eco motion animation',
      );
      add(
        'actions',
        'printer',
        L(D.cv).print,
        () => {
          track('view_cv', { link_text: 'print_cv' });
          window.print();
        },
        '',
        'cv pdf lebenslauf resume',
      );
    }
    add('actions', 'lock', u.palette.cookies, () => window.dispatchEvent(new CustomEvent('v6:open-cookies')), '', 'cookie consent analytics datenschutz privacy');
    add('actions', 'mail', u.palette.mail, () => (window.location.href = 'mailto:' + D.site.email), '', D.site.email);
    add(
      'actions',
      'copy',
      L(D.contact).copyEmail,
      () => {
        track('contact_email_click', { link_text: 'copy_email' });
        copyText(D.site.email, null);
      },
      '',
      D.site.email,
    );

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
    if (status)
      status.textContent = paletteItems.length
        ? fmt(u.palette.results, { count: paletteItems.length })
        : fmt(u.palette.empty, { q: state.paletteQuery.trim() });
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
    if (!dom.palette || dom.palette.open) return;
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

  // ------------------------------------------------------------------ theme, locale, controls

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
    if (isHome) hooks.onPaintTelemetry?.();
  }

  function setTheme(theme, options) {
    const opts = options || {};
    if (theme === state.theme) return;
    state.theme = theme;
    root.dataset.theme = theme;
    if (!opts.fromStorage) save(STORE.theme, theme);
    if (state.motion === 'full') {
      root.classList.add('theme-switching');
      window.clearTimeout(themeSwitchTimer);
      themeSwitchTimer = window.setTimeout(() => root.classList.remove('theme-switching'), 720);
    }
    hooks.onThemeChange?.(theme);
    syncControls();
    if (!opts.silent) {
      announce(fmt(t().live.theme, { name: theme === 'dark' ? t().controls.themeDark : t().controls.themeLight }));
    }
  }

  function setLocale(nextLocale) {
    if (nextLocale === state.locale) return;
    save(STORE.locale, nextLocale);
    const altUrl = root.dataset.altUrl || homeBase(nextLocale);
    const hash = isHome && state.chapter !== 'intro' ? '#' + state.chapter : window.location.hash;
    window.location.assign(altUrl + (hash && !altUrl.includes('#') ? hash : ''));
  }

  function setProgress(progress) {
    const value = Math.max(0, Math.min(1, progress || 0));
    if (dom.progress) dom.progress.style.setProperty('--p', value.toFixed(4));
    const rail = $('[data-rail-progress]');
    if (rail) rail.textContent = pad(Math.round(value * 100)) + ' %';
    if (dom.header) dom.header.classList.toggle('is-scrolled', window.scrollY > 12);
  }

  // ------------------------------------------------------------------ subpage scroll & monograph ToC spy

  function subpageScrollState() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    setProgress(max > 0 ? window.scrollY / max : 0);
  }

  function initMonographSpy() {
    const tocLinks = $$('[data-monograph-toc]');
    const sections = $$('[data-monograph-section]');
    if (!tocLinks.length || !sections.length || !('IntersectionObserver' in window)) return;
    const setActive = (id) => {
      tocLinks.forEach((link) => {
        if (link.dataset.monographToc === id) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    };
    monographObserver = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit && hit.target.id) setActive(hit.target.id);
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: [0.1, 0.4] },
    );
    sections.forEach((sec) => monographObserver.observe(sec));
    setActive(sections[0].id);
  }

  // ------------------------------------------------------------------ chrome render

  function renderChrome() {
    const u = t();
    const skip = $('[data-skip]');
    if (skip) skip.textContent = u.skip;
    if (dom.header) dom.header.innerHTML = renderHeader();
    if (dom.footer) dom.footer.innerHTML = renderFooter();
    if (dom.menu) {
      dom.menu.setAttribute('aria-labelledby', 'menu-title');
      dom.menu.innerHTML = renderMenu();
    }
    if (dom.palette) {
      dom.palette.setAttribute('aria-label', u.palette.title);
      dom.palette.innerHTML = renderPalette();
    }
    syncControls();
  }

  // ------------------------------------------------------------------ shared events

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    if (target.closest('[data-skip]')) {
      event.preventDefault();
      if (dom.main) dom.main.focus();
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
    if (!control) return;
    const data = control.dataset;
    if (data.locale) setLocale(data.locale);
    else if (data.action === 'theme') setTheme(state.theme === 'dark' ? 'light' : 'dark');
    else if (data.action === 'motion') hooks.onMotionToggle?.(state.motion === 'full' ? 'eco' : 'full');
    else if (data.action === 'palette') openPalette();
    else if (data.action === 'menu') openDialog(dom.menu);
    else if (data.action === 'cookies') window.dispatchEvent(new CustomEvent('v6:open-cookies'));
    else if (data.action === 'top') {
      if (isHome && hooks.onScrollTop) hooks.onScrollTop();
      else window.scrollTo({ top: 0, behavior: state.motion === 'full' && !reducedMotion.matches ? 'smooth' : 'auto' });
    }
  });

  document.addEventListener('input', (event) => {
    const target = event.target;
    if (target && target.id === 'palette-input') {
      state.paletteQuery = target.value;
      paintPalette();
    }
  });

  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (dom.palette && dom.palette.open) closeDialog(dom.palette);
      else openPalette();
      return;
    }
    if (dom.palette && dom.palette.open) {
      paletteKey(event);
    }
  });

  // Cross-tab theme & motion sync (modern-web-guidance: dark-mode-toggle)
  window.addEventListener('storage', (event) => {
    if (event.key === STORE.theme && (event.newValue === 'light' || event.newValue === 'dark')) {
      setTheme(event.newValue, { fromStorage: true, silent: true });
    } else if (event.key === STORE.motion && (event.newValue === 'full' || event.newValue === 'eco')) {
      hooks.onMotionToggle?.(event.newValue, { fromStorage: true, silent: true });
    }
  });

  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return;
    window.clearTimeout(copyTimer);
    window.clearTimeout(themeSwitchTimer);
    if (monographObserver) {
      monographObserver.disconnect();
      monographObserver = null;
    }
    if (!isHome) window.removeEventListener('scroll', subpageScrollState);
  });

  // ------------------------------------------------------------------ boot

  renderChrome();

  if (isHome) {
    const chrome = {
      D,
      root,
      isHome,
      query,
      UI,
      STORE,
      reducedMotion,
      wideQuery,
      state,
      dom,
      hooks,
      $,
      $$,
      byId,
      pad,
      t,
      L,
      track,
      homeBase,
      chapterHref,
      legalHref,
      projectHref,
      esc,
      fmt,
      icon,
      save,
      announce,
      techKey,
      periodOf,
      model,
      profileLinks,
      motionButton,
      copyText,
      openDialog,
      closeDialog,
      anyDialogOpen,
      syncControls,
      setProgress,
    };
    import('./v6-home').then(({ mountV6Home }) => mountV6Home(chrome));
  } else {
    initMonographSpy();
    let monographLitPart = '';
    document.addEventListener('pointerover', (event) => {
      if (event.pointerType === 'touch') return;
      const target = event.target instanceof Element ? event.target : null;
      const article = target && target.closest('[data-monograph-article]');
      const hit = article ? target.closest('[data-part], [data-part-ref]') : null;
      const next = hit ? hit.getAttribute('data-part') || hit.getAttribute('data-part-ref') : '';
      if (next === monographLitPart) return;
      monographLitPart = next;
      const scope = article || $('[data-monograph-article]');
      if (!scope) return;
      $$('.is-lit', scope).forEach((node) => node.classList.remove('is-lit'));
      if (next) $$('[data-part="' + next + '"], [data-part-ref="' + next + '"]', scope).forEach((node) => node.classList.add('is-lit'));
    });
    window.addEventListener('scroll', subpageScrollState, { passive: true });
    subpageScrollState();
  }
})();
