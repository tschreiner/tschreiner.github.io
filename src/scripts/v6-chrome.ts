/*
 * v6-chrome.ts — Lightweight, strictly typed shared chrome runtime for teddschreiner.de.
 *
 * Runs on every route (home, standalone project monographs, legal pages, 404).
 * Hydrates SSR header & footer controls in-place (zero innerHTML replacement of header/footer),
 * manages native <dialog> overlays, command palette, theme/cross-tab sync, locale suggestion,
 * and dynamically imports v6-home.ts exclusively on / and /en/.
 */
import type { Locale } from '../lib/i18n';
import { V6_ICONS } from '../lib/v6-icons';
import { V6_CHAPTERS, V6_DOMAINS, V6_STEP_ICONS, V6_STEPS, V6_UI, type V6UiCopy } from '../lib/v6-ui';
import type {
  V6ChapterId,
  V6ChromeBridge,
  V6ChromeHooks,
  V6ClientPayload,
  V6DomRefs,
  V6RuntimeState,
  V6Theme,
} from './v6-types';

type TrackingWindow = Window & {
  trackSiteEvent?: (name: string, params?: Record<string, string | number | boolean>) => void;
};

type LegalView = 'impressum' | 'datenschutz';
type PaletteGroup = 'nav' | 'cases' | 'domains' | 'stations' | 'actions' | 'profiles';

interface PaletteItem {
  group: PaletteGroup;
  icon: string;
  label: string;
  run: () => void;
  meta: string;
  keywords: string;
}

(function bootV6Chrome() {
  const dataEl = document.getElementById('v6-data');
  if (!dataEl) return;

  let D: V6ClientPayload;
  try {
    D = JSON.parse(dataEl.textContent || '{}') as V6ClientPayload;
    if (!D || !D.site) return;
  } catch {
    return;
  }

  const root = document.documentElement;
  const isHome = root.dataset.v6Page === 'home' && D.kind === 'home';
  const query = new URLSearchParams(window.location.search);

  const UI = {
    domains: V6_DOMAINS,
    chapters: V6_CHAPTERS,
    steps: V6_STEPS,
    stepIcons: V6_STEP_ICONS,
    de: V6_UI.de,
    en: V6_UI.en,
  };

  const STORE = { theme: 'ts_v6_theme', locale: 'ts_locale', motion: 'ts_v6_motion' } as const;
  const LOCALE_HINT_KEY = 'ts_locale_hint_dismissed';
  const LEGAL_VIEWS: readonly LegalView[] = ['impressum', 'datenschutz'];
  const VIEW_ICONS: Record<LegalView, string> = { impressum: 'scale', datenschutz: 'shield-check' };
  const IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || '');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const wideQuery = window.matchMedia('(min-width: 980px)');

  const state: V6RuntimeState = {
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

  const dom: V6DomRefs = {
    header: document.querySelector<HTMLElement>('[data-header]'),
    rail: document.querySelector<HTMLElement>('[data-chapter-rail]'),
    footer: document.querySelector<HTMLElement>('[data-footer]'),
    print: document.querySelector<HTMLElement>('[data-print-sheet]'),
    progress: document.querySelector<HTMLElement>('[data-progress]'),
    live: document.getElementById('live'),
    main: document.getElementById('main'),
    homeView: document.querySelector<HTMLElement>('#main [data-view="home"]'),
    homeDynamic: document.querySelector<HTMLElement>('#main [data-home-dynamic]'),
    canvas: document.getElementById('gl') as HTMLCanvasElement | null,
    menu: document.getElementById('menu-dialog') as HTMLDialogElement | null,
    palette: document.getElementById('palette-dialog') as HTMLDialogElement | null,
    caseDialog: document.getElementById('case-dialog') as HTMLDialogElement | null,
    stage: null,
    labels: [],
    labelWidths: [],
    labelTop: 56,
    labelBottom: 70,
  };

  const hooks: V6ChromeHooks = {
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

  let paletteItems: PaletteItem[] = [];
  let copyTimer = 0;
  let monographObserver: IntersectionObserver | null = null;
  let themeSwitchTimer = 0;

  // ------------------------------------------------------------------ helpers

  const $ = <T extends Element = HTMLElement>(selector: string, scope?: ParentNode | null): T | null =>
    (scope || document).querySelector<T>(selector);
  const $$ = <T extends Element = HTMLElement>(selector: string, scope?: ParentNode | null): T[] =>
    Array.from((scope || document).querySelectorAll<T>(selector));
  const byId = (id: string): HTMLElement | null => document.getElementById(id);
  const pad = (n: number): string => String(n).padStart(2, '0');
  const t = (): V6UiCopy => UI[state.locale];

  const track = (name: string, params?: Record<string, string | number | boolean>) => {
    try {
      (window as TrackingWindow).trackSiteEvent?.(name, params || {});
    } catch {
      // Analytics optional
    }
  };

  const homeBase = (loc?: Locale): string => ((loc || state.locale) === 'en' ? '/en/' : '/');
  const chapterHref = (id: V6ChapterId): string => {
    if (isHome) return id === 'intro' ? '#intro' : '#' + id;
    return homeBase(state.locale) + (id === 'intro' ? '' : '#' + id);
  };
  const legalHref = (kind: LegalView): string => homeBase(state.locale) + kind + '/';
  const projectHref = (slug: string): string => homeBase(state.locale) + 'projects/' + slug + '/';

  const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (value: unknown): string => String(value).replace(/[&<>"']/g, (char) => ESCAPES[char] || char);
  const fmt = (template: string, vars?: Record<string, string | number>): string =>
    template.replace(/\{(\w+)\}/g, (match, key: string) => (vars && vars[key] != null ? String(vars[key]) : match));

  function icon(name: string, className?: string): string {
    const body = V6_ICONS[name as keyof typeof V6_ICONS];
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

  function readStorage(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function save(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Private mode or blocked storage
    }
  }

  function announce(message: string) {
    const live = dom.live;
    if (!live) return;
    live.textContent = '';
    window.requestAnimationFrame(() => {
      live.textContent = message;
    });
  }

  function copyText(text: string, button: HTMLElement | null) {
    const label = button ? button.querySelector<HTMLElement>('[data-copy-label]') : null;
    const original = label ? label.textContent || '' : '';
    const done = (ok: boolean) => {
      const message = ok ? D.contact.copied : D.contact.copyFailed;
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
      const host = (button && button.closest('dialog')) || document.body;
      host.appendChild(area);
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

  // ------------------------------------------------------------------ rendering: overlays only (SSR header/footer stay intact)

  function localeSeg(scope: string, extra?: string): string {
    const u = t();
    return `
      <div class="seg${extra || ''}" role="group" aria-label="${esc(u.controls.locale)}">
        <button type="button" data-locale="de" data-focus-key="${scope}-de" lang="de"><span aria-hidden="true">DE</span><span class="sr-only">${esc(u.controls.localeDe)}</span></button>
        <button type="button" data-locale="en" data-focus-key="${scope}-en" lang="en"><span aria-hidden="true">EN</span><span class="sr-only">${esc(u.controls.localeEn)}</span></button>
      </div>`;
  }

  const themeButton = (scope: string, extra?: string, verbose?: boolean): string =>
    `<button type="button" class="tool${verbose ? '' : ' tool-icon'}${extra || ''}" data-action="theme" data-focus-key="${scope}-theme"${verbose ? ' data-verbose="true"' : ''}></button>`;

  const motionButton = (scope: string, extra?: string): string =>
    isHome ? `<button type="button" class="tool${extra || ''}" data-action="motion" data-focus-key="${scope}-motion"></button>` : '';

  function profileLinks(): string {
    const u = t();
    const links: Array<[string, string]> = [
      ['GitHub', D.site.social.github],
      ['LinkedIn', D.site.social.linkedin],
      ['Xing', D.site.social.xing],
    ];
    return links
      .map(
        ([label, href]) =>
          `<li><a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}${icon('arrow-up-right')}<span class="sr-only">(${esc(u.palette.external)})</span></a></li>`,
      )
      .join('');
  }

  function renderMenu(): string {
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

  const dialogs: HTMLDialogElement[] = [dom.menu, dom.palette, dom.caseDialog].filter(
    (el): el is HTMLDialogElement => Boolean(el),
  );
  const anyDialogOpen = (): boolean => dialogs.some((dialog) => dialog.open);
  const supportsClosedBy = typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype;

  function notifyDialogState() {
    hooks.onDialogChange?.(anyDialogOpen(), Boolean(dom.caseDialog && dom.caseDialog.open));
  }

  function openDialog(dialog: HTMLDialogElement | null) {
    if (!dialog || dialog.open) return;
    dialog.returnValue = '';
    dialog.showModal();
    notifyDialogState();
  }

  function closeDialog(dialog: HTMLDialogElement | null) {
    if (!dialog || !dialog.open) return;
    dialog.close();
    notifyDialogState();
  }

  dialogs.forEach((dialog) => {
    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
      notifyDialogState();
      if (dialog === dom.caseDialog && document.activeElement === document.body) {
        const trigger = $<HTMLElement>('[data-open-case]');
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

  function buildPaletteItems(): PaletteItem[] {
    const u = t();
    const items: PaletteItem[] = [];
    const add = (group: PaletteGroup, iconName: string, label: string, run: () => void, meta = '', keywords = '') =>
      items.push({ group, icon: iconName, label, run, meta, keywords });

    const bgLabel = D.kind === 'home' ? D.background.label : D.backgroundLabel;

    UI.chapters.forEach((id, index) =>
      add('nav', 'arrow-right', pad(index + 1) + ' · ' + u.chapters[id], () => {
        if (isHome && hooks.onNavigateChapter) hooks.onNavigateChapter(id);
        else window.location.assign(chapterHref(id));
      }),
    );
    add(
      'nav',
      'heart-handshake',
      bgLabel,
      () => {
        if (isHome && hooks.onGotoBackground) hooks.onGotoBackground();
        else window.location.assign(homeBase(state.locale) + '#background');
      },
      '',
      'drk rotes kreuz red cross ehrenamt volunteering ausbildung education',
    );
    LEGAL_VIEWS.forEach((name) => add('nav', VIEW_ICONS[name], u.views[name], () => window.location.assign(legalHref(name))));

    D.projects.forEach((project, index) =>
      add(
        'cases',
        'file-text',
        project.title,
        () => (isHome && hooks.onOpenCase ? hooks.onOpenCase(index) : window.location.assign(projectHref(project.slug))),
        u.palette.openCase,
        project.technologies.join(' ') + ' ' + project.category,
      ),
    );
    D.skillClusters.forEach((cluster, index) =>
      add(
        'domains',
        UI.domains[index]?.icon || 'layers',
        cluster.title,
        () => {
          if (isHome && hooks.onSelectDomain && hooks.onNavigateChapter) {
            hooks.onSelectDomain(index);
            hooks.onNavigateChapter('system');
          } else {
            window.location.assign(homeBase(state.locale) + '#system');
          }
        },
        u.palette.openDomain,
        cluster.items.join(' '),
      ),
    );
    D.experience.forEach((station) =>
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
    add(
      'actions',
      'languages',
      state.locale === 'de' ? u.palette.toEn : u.palette.toDe,
      () => setLocale(state.locale === 'de' ? 'en' : 'de'),
      '',
      'deutsch english sprache language',
    );
    if (isHome && D.kind === 'home') {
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
        D.cv.print,
        () => {
          track('view_cv', { link_text: 'print_cv' });
          window.print();
        },
        '',
        'cv pdf lebenslauf resume',
      );
    }
    add('actions', 'lock', u.palette.cookies, () => window.dispatchEvent(new CustomEvent('v6:open-cookies')), '', 'cookie consent analytics datenschutz privacy');
    add('actions', 'mail', u.palette.mail, () => {
      window.location.href = 'mailto:' + D.site.email;
    }, '', D.site.email);
    add(
      'actions',
      'copy',
      D.contact.copyEmail,
      () => {
        track('contact_email_click', { link_text: 'copy_email' });
        copyText(D.site.email, null);
      },
      '',
      D.site.email,
    );

    const profiles: Array<[string, string]> = [
      ['GitHub', D.site.social.github],
      ['LinkedIn', D.site.social.linkedin],
      ['Xing', D.site.social.xing],
    ];
    profiles.forEach(([label, href]) => add('profiles', 'arrow-up-right', label, () => window.open(href, '_blank', 'noopener'), u.palette.external));
    return items;
  }

  function filterPalette(): Array<{ item: PaletteItem; order: number; score: number }> {
    const u = t();
    const tokens = state.paletteQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const full = tokens.join(' ');
    const results: Array<{ item: PaletteItem; order: number; score: number }> = [];
    buildPaletteItems().forEach((item, order) => {
      const label = item.label.toLowerCase();
      const hay = label + ' ' + item.meta.toLowerCase() + ' ' + item.keywords.toLowerCase() + ' ' + u.palette.groups[item.group].toLowerCase();
      if (!tokens.every((token) => hay.indexOf(token) >= 0)) return;
      const score = !full ? 0 : label.indexOf(full) === 0 ? 0 : label.indexOf(full) > 0 ? 1 : 2;
      results.push({ item, order, score });
    });
    return results;
  }

  function paintPalette() {
    const u = t();
    const list = byId('palette-list');
    const input = byId('palette-input');
    if (!list || !input) return;
    const groups: PaletteGroup[] = ['nav', 'cases', 'domains', 'stations', 'actions', 'profiles'];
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
    const status = $<HTMLElement>('[data-palette-status]');
    if (status) {
      status.textContent = paletteItems.length
        ? fmt(u.palette.results, { count: paletteItems.length })
        : fmt(u.palette.empty, { q: state.paletteQuery.trim() });
    }
  }

  function paintPaletteActive(scroll: boolean) {
    const input = byId('palette-input');
    $$<HTMLElement>('.palette-option', dom.palette).forEach((option) => {
      const on = Number(option.dataset.po) === state.paletteActive;
      option.classList.toggle('is-active', on);
      option.setAttribute('aria-selected', String(on));
      if (on && scroll) option.scrollIntoView({ block: 'nearest' });
    });
    if (!input) return;
    if (paletteItems.length) input.setAttribute('aria-activedescendant', 'po-' + state.paletteActive);
    else input.removeAttribute('aria-activedescendant');
  }

  function renderPalette(): string {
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
    const input = byId('palette-input') as HTMLInputElement | null;
    if (input) input.value = '';
    paintPalette();
    openDialog(dom.palette);
    if (input) input.focus();
  }

  function runPaletteItem(index: number) {
    const item = paletteItems[index];
    if (!item) return;
    closeDialog(dom.palette);
    window.setTimeout(item.run, 0);
  }

  function paletteKey(event: KeyboardEvent) {
    const count = paletteItems.length;
    const target = event.target instanceof HTMLElement ? event.target : null;
    const move = (next: number) => {
      event.preventDefault();
      if (!count) return;
      state.paletteActive = (next + count) % count;
      paintPaletteActive(true);
    };
    if (event.key === 'ArrowDown') move(state.paletteActive + 1);
    else if (event.key === 'ArrowUp') move(state.paletteActive - 1);
    else if (event.key === 'Home' && target?.id !== 'palette-input') move(0);
    else if (event.key === 'End' && target?.id !== 'palette-input') move(count - 1);
    else if (event.key === 'PageDown') move(Math.min(state.paletteActive + 6, count - 1));
    else if (event.key === 'PageUp') move(Math.max(state.paletteActive - 6, 0));
    else if (event.key === 'Enter' && target?.id === 'palette-input') {
      event.preventDefault();
      runPaletteItem(state.paletteActive);
    }
  }

  // ------------------------------------------------------------------ theme, locale, non-intrusive locale hint

  function syncControls() {
    const u = t();
    const dark = state.theme === 'dark';
    const live = state.motion === 'full';
    $$<HTMLElement>('button[data-locale]').forEach((button) =>
      button.setAttribute('aria-pressed', String(button.dataset.locale === state.locale)),
    );
    $$<HTMLElement>('[data-action="theme"]').forEach((button) => {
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
    $$<HTMLElement>('[data-action="motion"]').forEach((button) => {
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

  function setTheme(theme: V6Theme, options?: { fromStorage?: boolean; silent?: boolean }) {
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

  function setLocale(nextLocale: Locale) {
    save(STORE.locale, nextLocale);
    if (nextLocale === state.locale) return;
    const altUrl = root.dataset.altUrl || homeBase(nextLocale);
    const hash = isHome && state.chapter !== 'intro' ? '#' + state.chapter : window.location.hash;
    window.location.assign(altUrl + (hash && !altUrl.includes('#') ? hash : ''));
  }

  function initLocaleHint() {
    const hint = $<HTMLElement>('[data-locale-hint]');
    if (!hint) return;
    if (readStorage(STORE.locale)) return;
    try {
      if (window.sessionStorage.getItem(LOCALE_HINT_KEY) === '1') return;
    } catch {
      // ignore storage errors
    }
    const browserLanguage = (window.navigator.languages?.[0] || window.navigator.language || '').toLowerCase();
    if (!browserLanguage) return;
    const preferred: Locale = browserLanguage.startsWith('de') ? 'de' : 'en';
    if (preferred !== state.locale) {
      hint.hidden = false;
    }
  }

  function setProgress(progress: number) {
    const value = Math.max(0, Math.min(1, progress || 0));
    if (dom.progress) dom.progress.style.setProperty('--p', value.toFixed(4));
    const rail = $<HTMLElement>('[data-rail-progress]');
    if (rail) rail.textContent = pad(Math.round(value * 100)) + ' %';
    if (dom.header) dom.header.classList.toggle('is-scrolled', window.scrollY > 12);
  }

  // ------------------------------------------------------------------ subpage scroll & monograph ToC spy

  function subpageScrollState() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    setProgress(max > 0 ? window.scrollY / max : 0);
  }

  function initMonographSpy() {
    const tocLinks = $$<HTMLElement>('[data-monograph-toc]');
    const sections = $$<HTMLElement>('[data-monograph-section]');
    if (!tocLinks.length || !sections.length || !('IntersectionObserver' in window)) return;
    const setActive = (id: string) => {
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
    sections.forEach((sec) => monographObserver?.observe(sec));
    setActive(sections[0].id);
  }

  // ------------------------------------------------------------------ chrome hydrate (in-place, no header/footer innerHTML)

  function hydrateChrome() {
    const u = t();
    $$<HTMLElement>('[data-js-only]').forEach((el) => {
      el.hidden = false;
    });
    const kbd = $<HTMLElement>('[data-palette-kbd]');
    if (kbd) kbd.textContent = IS_MAC ? '⌘ K' : 'Ctrl K';

    if (dom.menu) {
      dom.menu.setAttribute('aria-labelledby', 'menu-title');
      dom.menu.innerHTML = renderMenu();
    }
    if (dom.palette) {
      dom.palette.setAttribute('aria-label', u.palette.title);
      dom.palette.innerHTML = renderPalette();
    }
    syncControls();
    initLocaleHint();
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

    const dismissHint = target.closest('[data-dismiss-locale-hint]');
    if (dismissHint) {
      const hint = $<HTMLElement>('[data-locale-hint]');
      if (hint) hint.hidden = true;
      try {
        window.sessionStorage.setItem(LOCALE_HINT_KEY, '1');
      } catch {
        // ignore storage errors
      }
      return;
    }

    const localeLink = target.closest<HTMLAnchorElement>('a[data-locale]');
    if (localeLink) {
      const next = localeLink.dataset.locale === 'en' ? 'en' : 'de';
      save(STORE.locale, next);
      if (isHome && next !== state.locale && state.chapter !== 'intro') {
        event.preventDefault();
        setLocale(next);
      }
      return;
    }

    const option = target.closest<HTMLElement>('[data-po]');
    if (option) {
      runPaletteItem(Number(option.dataset.po));
      return;
    }

    const closer = target.closest('[data-close-dialog]');
    if (closer) {
      closeDialog(closer.closest('dialog'));
      return;
    }

    const control = target.closest<HTMLButtonElement>('button');
    if (!control) return;
    const data = control.dataset;
    if (data.locale === 'de' || data.locale === 'en') setLocale(data.locale);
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
    if (target instanceof HTMLInputElement && target.id === 'palette-input') {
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

  // Cross-tab theme & motion sync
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

  hydrateChrome();

  if (isHome && D.kind === 'home') {
    const chrome: V6ChromeBridge = {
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
      profileLinks,
      motionButton,
      copyText,
      openDialog,
      closeDialog,
      anyDialogOpen,
      syncControls,
      setProgress,
    };
    import('./v6-home')
      .then(({ mountV6Home }) => mountV6Home(chrome))
      .catch((err) => {
        console.error('Failed to mount V6 home runtime; keeping SSR fallback.', err);
      });
  } else {
    initMonographSpy();
    let monographLitPart = '';
    document.addEventListener('pointerover', (event) => {
      if (event.pointerType === 'touch') return;
      const target = event.target instanceof Element ? event.target : null;
      const article = target && target.closest('[data-monograph-article]');
      const hit = article ? target.closest('[data-part], [data-part-ref]') : null;
      const next = hit ? hit.getAttribute('data-part') || hit.getAttribute('data-part-ref') || '' : '';
      if (next === monographLitPart) return;
      monographLitPart = next;
      const scope = article || $('[data-monograph-article]');
      if (!scope) return;
      $$('.is-lit', scope).forEach((node) => node.classList.remove('is-lit'));
      if (next) {
        $$('[data-part="' + next + '"], [data-part-ref="' + next + '"]', scope).forEach((node) =>
          node.classList.add('is-lit'),
        );
      }
    });
    window.addEventListener('scroll', subpageScrollState, { passive: true });
    subpageScrollState();
  }
})();
