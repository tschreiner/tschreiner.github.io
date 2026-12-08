/*
 * v6-chrome.ts — Shared chrome runtime for teddschreiner.de (Leitstand).
 *
 * Runs on every route (home, project monographs, legal pages, contact results, 404).
 * Enhances the server-rendered header and footer in place, drives the native <dialog> menu and
 * command palette (Ctrl/⌘+K), theme with cross-tab sync, the locale hint, the reading mode
 * (home only) and the scroll progress bar. On / and /en/ it lazy-loads v6-home.ts.
 * Everything here is progressive enhancement: without JavaScript the SSR markup stays complete.
 */
import type { Locale } from '../lib/i18n';
import { V6_ICONS } from '../lib/v6-icons';
import { V6_CHAPTERS, V6_DOMAINS, V6_UI, type V6UiCopy } from '../lib/v6-ui';
import type { V6ChapterId, V6ChromeBridge, V6ChromeHooks, V6ClientPayload, V6Reading, V6Theme } from './v6-types';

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

  const STORE = { theme: 'ts_v6_theme', locale: 'ts_locale' } as const;
  const LOCALE_HINT_KEY = 'ts_locale_hint_dismissed';
  const LEGAL_VIEWS: readonly LegalView[] = ['impressum', 'datenschutz'];
  const VIEW_ICONS: Record<LegalView, string> = { impressum: 'scale', datenschutz: 'shield-check' };
  const IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || '');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const state = {
    locale: (root.lang === 'en' ? 'en' : 'de') as Locale,
    theme: (root.dataset.theme === 'light' ? 'light' : 'dark') as V6Theme,
    reading: (root.dataset.reading === 'brief' ? 'brief' : 'full') as V6Reading,
    paletteQuery: '',
    paletteActive: 0,
  };

  const dom = {
    header: document.querySelector<HTMLElement>('[data-header]'),
    progress: document.querySelector<HTMLElement>('[data-progress]'),
    live: document.getElementById('live'),
    main: document.getElementById('main'),
    menu: document.getElementById('menu-dialog') as HTMLDialogElement | null,
    palette: document.getElementById('palette-dialog') as HTMLDialogElement | null,
  };

  const hooks: V6ChromeHooks = {
    onThemeChange: null,
    onReadingChange: null,
    onNavigateChapter: null,
    onOpenCase: null,
    onSelectDomain: null,
    onGotoStation: null,
    onGotoBackground: null,
  };

  let paletteItems: PaletteItem[] = [];
  let copyTimer = 0;
  let monographObserver: IntersectionObserver | null = null;
  let revealObserver: IntersectionObserver | null = null;

  // ------------------------------------------------------------------ helpers

  const $ = <T extends Element = HTMLElement>(selector: string, scope?: ParentNode | null): T | null =>
    (scope || document).querySelector<T>(selector);
  const $$ = <T extends Element = HTMLElement>(selector: string, scope?: ParentNode | null): T[] =>
    Array.from((scope || document).querySelectorAll<T>(selector));
  const byId = (id: string): HTMLElement | null => document.getElementById(id);
  const t = (): V6UiCopy => V6_UI[state.locale];

  const track = (name: string, params?: Record<string, string | number | boolean>) => {
    try {
      (window as TrackingWindow).trackSiteEvent?.(name, params || {});
    } catch {
      // Analytics is optional and consent-gated.
    }
  };

  const homeBase = (loc?: Locale): string => ((loc || state.locale) === 'en' ? '/en/' : '/');
  const chapterHref = (id: V6ChapterId): string => (isHome ? '#' + id : homeBase(state.locale) + (id === 'intro' ? '' : '#' + id));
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
      '" data-icon="' +
      esc(name) +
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
      // Private mode or blocked storage: the choice simply is not remembered.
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

  // ------------------------------------------------------------------ menu (rendered into the native dialog)

  function localeSeg(): string {
    const u = t();
    return `
      <div class="seg" role="group" aria-label="${esc(u.controls.locale)}">
        <button type="button" data-locale="de" lang="de"><span aria-hidden="true">DE</span><span class="sr-only">${esc(u.controls.localeDe)}</span></button>
        <button type="button" data-locale="en" lang="en"><span aria-hidden="true">EN</span><span class="sr-only">${esc(u.controls.localeEn)}</span></button>
      </div>`;
  }

  function readingSwitch(extraClass: string): string {
    const r = t().reading;
    return `
      <div class="reading-switch${extraClass}" role="group" aria-label="${esc(r.label)}">
        <button type="button" data-reading-set="full" aria-pressed="false">${esc(r.full)}</button>
        <button type="button" data-reading-set="brief" aria-pressed="false">${esc(r.brief)}</button>
      </div>`;
  }

  function renderMenu(): string {
    const u = t();
    const chapters = V6_CHAPTERS.map(
      (id, i) => `<li><a href="${esc(chapterHref(id))}" data-menu-link><span class="num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><span>${esc(u.chapters[id])}</span></a></li>`,
    ).join('');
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
            ${isHome ? `<div class="setting setting-stack"><span>${esc(u.reading.label)}</span>${readingSwitch('')}</div>` : ''}
            <div class="setting"><span>${esc(u.controls.locale)}</span>${localeSeg()}</div>
            <div class="setting"><button type="button" class="tool" data-action="theme" data-verbose="true"></button></div>
            <div class="setting"><button type="button" class="tool" data-action="palette">${icon('search')}<span>${esc(u.controls.palette)}</span></button></div>
          </div>
        </div>
      </div>`;
  }

  // ------------------------------------------------------------------ dialogs (native closedby="any" + fallback)

  const dialogs: HTMLDialogElement[] = [dom.menu, dom.palette].filter((el): el is HTMLDialogElement => Boolean(el));
  const supportsClosedBy = typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype;

  function openDialog(dialog: HTMLDialogElement | null) {
    if (!dialog || dialog.open) return;
    dialog.returnValue = '';
    dialog.showModal();
  }

  function closeDialog(dialog: HTMLDialogElement | null) {
    if (!dialog || !dialog.open) return;
    dialog.close();
  }

  dialogs.forEach((dialog) => {
    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
    });
    if (supportsClosedBy) return;
    let backdropDown = false;
    const outside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    };
    dialog.addEventListener('pointerdown', (event) => {
      backdropDown = event.target === dialog && outside(event);
    });
    dialog.addEventListener('pointerup', (event) => {
      const close = backdropDown && event.target === dialog && outside(event);
      backdropDown = false;
      if (close) closeDialog(dialog);
    });
  });

  // ------------------------------------------------------------------ command palette

  function buildPaletteItems(): PaletteItem[] {
    const u = t();
    const items: PaletteItem[] = [];
    const add = (group: PaletteGroup, iconName: string, label: string, run: () => void, meta = '', keywords = '') =>
      items.push({ group, icon: iconName, label, run, meta, keywords });

    V6_CHAPTERS.forEach((id) =>
      add('nav', 'arrow-right', u.chapters[id], () => {
        if (isHome && hooks.onNavigateChapter) hooks.onNavigateChapter(id);
        else window.location.assign(chapterHref(id));
      }),
    );
    add(
      'nav',
      'heart-handshake',
      D.backgroundLabel,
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
        V6_DOMAINS[index]?.icon || 'layers',
        cluster.title,
        () => {
          if (isHome && hooks.onSelectDomain) hooks.onSelectDomain(index);
          else window.location.assign(homeBase(state.locale) + '#system');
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

    if (isHome) {
      const brief = state.reading === 'brief';
      add(
        'actions',
        brief ? 'layers' : 'clock',
        brief ? u.palette.toFull : u.palette.toBrief,
        () => setReading(brief ? 'full' : 'brief'),
        '',
        'kurzfassung summary brief 2 minuten minutes recruiter vollansicht full',
      );
    }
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
    if (isHome) {
      add(
        'actions',
        'printer',
        D.printLabel,
        () => {
          track('view_cv', { link_text: 'print_cv' });
          window.print();
        },
        '',
        'cv pdf lebenslauf resume drucken print',
      );
    }
    add('actions', 'lock', u.palette.cookies, () => window.dispatchEvent(new CustomEvent('v6:open-cookies')), '', 'cookie consent analytics datenschutz privacy');
    add(
      'actions',
      'mail',
      u.palette.mail,
      () => {
        window.location.href = 'mailto:' + D.site.email;
      },
      '',
      D.site.email,
    );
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
    if (!list) return;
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

  // ------------------------------------------------------------------ theme, reading mode, locale, locale hint

  function syncControls() {
    const u = t();
    const dark = state.theme === 'dark';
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
    $$<HTMLElement>('[data-reading-set]').forEach((button) =>
      button.setAttribute('aria-pressed', String(button.dataset.readingSet === state.reading)),
    );
    const themeMeta = $('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute('content', dark ? '#0a0d12' : '#eef1f4');
  }

  function setTheme(theme: V6Theme, options?: { fromStorage?: boolean; silent?: boolean }) {
    const opts = options || {};
    if (theme === state.theme) return;
    state.theme = theme;
    root.dataset.theme = theme;
    if (!opts.fromStorage) save(STORE.theme, theme);
    syncControls();
    hooks.onThemeChange?.(theme);
    if (!opts.silent) {
      announce(fmt(t().live.theme, { name: theme === 'dark' ? t().controls.themeDark : t().controls.themeLight }));
    }
  }

  /**
   * Reading mode (home only): "full" shows everything, "brief" highlights contribution, result and impact
   * and folds long secondary blocks. Not persisted: every visit starts in the full view.
   */
  function setReading(reading: V6Reading) {
    if (!isHome || reading === state.reading) {
      syncControls();
      return;
    }
    const apply = () => {
      state.reading = reading;
      if (reading === 'brief') root.dataset.reading = 'brief';
      else delete root.dataset.reading;
      syncControls();
      hooks.onReadingChange?.(reading);
      revealVisible();
    };
    const doc = document as Document & { startViewTransition?: (callback: () => void) => unknown };
    if (typeof doc.startViewTransition === 'function' && !reducedMotion.matches) doc.startViewTransition(apply);
    else apply();
    announce(reading === 'brief' ? t().reading.announceBrief : t().reading.announceFull);
    track('reading_mode', { mode: reading });
  }

  function setLocale(nextLocale: Locale) {
    save(STORE.locale, nextLocale);
    if (nextLocale === state.locale) return;
    const altUrl = root.dataset.altUrl || homeBase(nextLocale);
    const hash = window.location.hash;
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
    if (preferred !== state.locale) hint.hidden = false;
  }

  // ------------------------------------------------------------------ scroll progress, monograph ToC spy

  let progressFrame = 0;
  function paintProgress() {
    progressFrame = 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
    if (dom.progress) dom.progress.style.setProperty('--p', value.toFixed(4));
    if (dom.header) dom.header.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  const onScroll = () => {
    if (!progressFrame) progressFrame = window.requestAnimationFrame(paintProgress);
  };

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

  // ------------------------------------------------------------------ subtle scroll reveals & smooth section jumps

  function markRevealed(el: HTMLElement) {
    el.dataset.reveal = 'in';
    revealObserver?.unobserve(el);
  }

  function revealInside(scope: Element | null) {
    if (!scope) return;
    const host = scope.closest<HTMLElement>('[data-reveal]');
    if (host) markRevealed(host);
    $$<HTMLElement>('[data-reveal="wait"]', scope).forEach(markRevealed);
  }

  function revealVisible() {
    const cutoff = window.innerHeight * 0.96;
    $$<HTMLElement>('[data-reveal="wait"]').forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.height > 0 && rect.top < cutoff) markRevealed(el);
    });
  }

  function revealAll() {
    $$<HTMLElement>('[data-reveal]').forEach(markRevealed);
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }
    root.classList.remove('has-reveal');
  }

  function initReveals() {
    if (reducedMotion.matches || !('IntersectionObserver' in window)) return;

    const groups: Array<{ selector: string; stagger: number }> = isHome
      ? [
          { selector: '.act:not(.act-intro) .act-head', stagger: 0 },
          { selector: '.console > .panel', stagger: 90 },
          { selector: '.lev-head', stagger: 0 },
          { selector: '.lev-list > .lev', stagger: 70 },
          { selector: '.runbook > .rb-cases, .runbook > .rb-views', stagger: 80 },
          { selector: '.gantt', stagger: 0 },
          { selector: '.bg-grid > .panel', stagger: 75 },
          { selector: '.contact-grid > .panel, .contact-grid > .contact-side', stagger: 90 },
        ]
      : [
          { selector: '.monograph-compare', stagger: 0 },
          { selector: '.monograph-section', stagger: 0 },
          { selector: '.legal-prose', stagger: 0 },
        ];

    const targets: HTMLElement[] = [];
    groups.forEach(({ selector, stagger }) => {
      const nodes = $$<HTMLElement>(selector);
      nodes.forEach((el, index) => {
        if (stagger > 0 && index > 0) el.style.setProperty('--reveal-d', `${Math.min(index, 3) * stagger}ms`);
        targets.push(el);
      });
    });
    if (!targets.length) return;

    const cutoff = window.innerHeight * 0.96;
    const pending: HTMLElement[] = [];
    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < cutoff) {
        el.dataset.reveal = 'in';
      } else {
        el.dataset.reveal = 'wait';
        pending.push(el);
      }
    });

    if (!pending.length) return;

    root.classList.add('has-reveal');
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          markRevealed(entry.target as HTMLElement);
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.04 },
    );
    pending.forEach((el) => revealObserver?.observe(el));
  }

  function scrollToAnchor(id: string) {
    const behavior: ScrollBehavior = reducedMotion.matches ? 'auto' : 'smooth';
    if (id === 'intro') {
      window.scrollTo({ top: 0, behavior });
      if (window.location.hash !== '#intro') window.history.pushState(null, '', '#intro');
      const h1 = $<HTMLElement>('#intro h1') || dom.main;
      if (h1) h1.focus({ preventScroll: true });
      return;
    }
    const target = byId(id);
    if (!target) return;
    revealInside(target);
    target.scrollIntoView({ behavior, block: 'start' });
    if (window.location.hash !== '#' + id) window.history.pushState(null, '', '#' + id);
    const focusEl = $<HTMLElement>('h1, h2', target) || target;
    if (!focusEl.matches('a, button, input, textarea, select, summary, [tabindex]')) {
      focusEl.setAttribute('tabindex', '-1');
    }
    focusEl.focus({ preventScroll: true });
  }

  function samePageHash(anchor: HTMLAnchorElement): string | null {
    const raw = anchor.getAttribute('href') || '';
    if (!raw || raw === '#') return null;
    if (raw.startsWith('#')) return decodeURIComponent(raw.slice(1)) || null;
    try {
      const url = new URL(anchor.href, window.location.href);
      if (url.origin === window.location.origin && url.pathname === window.location.pathname && url.hash.length > 1) {
        return decodeURIComponent(url.hash.slice(1));
      }
    } catch {
      return null;
    }
    return null;
  }

  // ------------------------------------------------------------------ chrome hydrate (in place, header/footer stay SSR)

  function hydrateChrome() {
    const u = t();
    $$<HTMLElement>('[data-js-only]').forEach((el) => {
      el.hidden = false;
    });
    const kbd = $<HTMLElement>('[data-palette-kbd]');
    if (kbd) kbd.textContent = IS_MAC ? '⌘ K' : 'Ctrl K';
    // The SSR menu link jumps to the footer index; with JS it opens the dialog instead.
    $$<HTMLElement>('a[data-action="menu"]').forEach((link) => {
      link.setAttribute('role', 'button');
      link.setAttribute('aria-haspopup', 'dialog');
    });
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

    const menuLink = target.closest<HTMLAnchorElement>('a[data-action="menu"]');
    if (menuLink && dom.menu) {
      event.preventDefault();
      openDialog(dom.menu);
      return;
    }

    const fromMenu = Boolean(target.closest('[data-menu-link]'));
    if (fromMenu) {
      closeDialog(dom.menu);
    }

    const localeLink = target.closest<HTMLAnchorElement>('a[data-locale]');
    if (localeLink) {
      const next = localeLink.dataset.locale === 'en' ? 'en' : 'de';
      save(STORE.locale, next);
      if (next !== state.locale && window.location.hash) {
        event.preventDefault();
        setLocale(next);
      }
      return;
    }

    // Smooth same-page section jumps (header, footer index, hero CTAs, mobile menu, monograph ToC).
    const anchor = target.closest<HTMLAnchorElement>('a[href]');
    if (
      anchor &&
      event.button === 0 &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey &&
      !anchor.hasAttribute('data-open-case') &&
      !anchor.hasAttribute('data-goto-station')
    ) {
      if (isHome && anchor.hasAttribute('data-brand-link')) {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
        if (window.location.hash) window.history.pushState(null, '', window.location.pathname + window.location.search);
        return;
      }
      const hashId = samePageHash(anchor);
      if (hashId && byId(hashId)) {
        event.preventDefault();
        if (fromMenu) window.requestAnimationFrame(() => scrollToAnchor(hashId));
        else scrollToAnchor(hashId);
        return;
      }
    }

    if (fromMenu) return;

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
    else if (data.readingSet === 'full' || data.readingSet === 'brief') setReading(data.readingSet);
    else if (data.action === 'theme') setTheme(state.theme === 'dark' ? 'light' : 'dark');
    else if (data.action === 'palette') openPalette();
    else if (data.action === 'menu') openDialog(dom.menu);
    else if (data.action === 'cookies') window.dispatchEvent(new CustomEvent('v6:open-cookies'));
    else if (data.action === 'top') {
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
      if (dom.main) dom.main.focus({ preventScroll: true });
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
    if (dom.palette && dom.palette.open) paletteKey(event);
  });

  // Cross-tab theme sync
  window.addEventListener('storage', (event) => {
    if (event.key === STORE.theme && (event.newValue === 'light' || event.newValue === 'dark')) {
      setTheme(event.newValue, { fromStorage: true, silent: true });
    }
  });

  window.addEventListener('beforeprint', revealAll);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) revealAll();
  });

  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return;
    window.clearTimeout(copyTimer);
    if (monographObserver) {
      monographObserver.disconnect();
      monographObserver = null;
    }
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }
  });

  // ------------------------------------------------------------------ boot

  hydrateChrome();
  initReveals();
  window.addEventListener('scroll', onScroll, { passive: true });
  paintProgress();

  if (isHome && D.kind === 'home') {
    const bridge: V6ChromeBridge = {
      D,
      locale: state.locale,
      reducedMotion,
      hooks,
      t,
      track,
      esc,
      fmt,
      icon,
      announce,
      copyText,
      getReading: () => state.reading,
      setReading,
    };
    import('./v6-home')
      .then(({ mountV6Home }) => mountV6Home(bridge))
      .catch((err) => {
        console.error('Failed to mount the home enhancement layer; the server-rendered page stays usable.', err);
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
        $$('[data-part="' + next + '"], [data-part-ref="' + next + '"]', scope).forEach((node) => node.classList.add('is-lit'));
      }
    });
  }
})();
