/*
 * Tedd Schreiner — Monograph in five folios, prototype 1 ("Swiss Editorial Monograph").
 *
 * Behaviour file: renders the five folios from data.js and wires the reading lens,
 * the evidence ledger, the reading sheet (case studies, CV, legal texts), the message
 * composer and the one-click CV print.
 *
 * Classic deferred script on purpose: it has to run from file:// as well as over HTTP.
 * No network requests, no dependencies.
 */
(function () {
  'use strict';

  const D = window.MONOGRAPH;
  if (!D) { return; }

  const doc = document;
  const root = doc.documentElement;
  const NS = 'v1-monograph:';
  const LENSES = ['brief', 'full'];
  const SHEETS = ['cv', 'imprint', 'privacy'];
  const MESSAGE_MAX = 2000;

  const byId = (id) => doc.getElementById(id);
  const $ = (selector, scope) => (scope || doc).querySelector(selector);
  const $$ = (selector, scope) => Array.from((scope || doc).querySelectorAll(selector));

  const els = {
    skip: byId('skip'),
    masthead: byId('masthead'),
    rail: byId('rail'),
    main: byId('main'),
    footer: byId('colophon'),
    selbar: byId('selbar'),
    sheet: byId('sheet'),
    index: byId('index'),
    printRoot: byId('print-root'),
    live: byId('live')
  };
  const schemeMeta = $('meta[name="color-scheme"]');
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const calmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Storage can be blocked (private mode, file:// policies). The monograph then
     simply does not remember the setting; nothing else depends on it. */
  const store = {
    set(key, value) {
      try { window.localStorage.setItem(NS + key, value); } catch (error) { /* not persisted */ }
    },
    remove(key) {
      try { window.localStorage.removeItem(NS + key); } catch (error) { /* not persisted */ }
    }
  };

  const state = {
    lang: root.lang === 'en' ? 'en' : 'de',
    lens: root.dataset.lens === 'brief' ? 'brief' : 'full',
    folio: D.folios[0].id,
    filter: 'all',
    sel: null,
    sheet: null,
    form: { name: '', topic: '', message: '' }
  };

  /* ---- Small helpers --------------------------------------------------------- */
  function esc(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function ui() { return D.ui[state.lang]; }
  function L(value) {
    return value && typeof value === 'object' && !Array.isArray(value) ? value[state.lang] : value;
  }
  function fill(template, values) {
    return template.replace(/\{(\w+)\}/g, (match, key) => (key in values ? values[key] : match));
  }
  function unit(n, forms) { return n + ' ' + forms[n === 1 ? 0 : 1]; }
  function ym(value) {
    const parts = value.split('-');
    return parts[1] + '.' + parts[0];
  }
  function periodText(station) {
    return ym(station.start) + ' – ' + (station.end ? ym(station.end) : ui().career.present);
  }
  function periodHtml(station) {
    const from = `<time datetime="${station.start}">${ym(station.start)}</time>`;
    const to = station.end ? `<time datetime="${station.end}">${ym(station.end)}</time>` : esc(ui().career.present);
    return from + ' – ' + to;
  }
  function p(text, attrs) { return `<p${attrs || ''}>${esc(text)}</p>`; }
  function richText(text) {
    return esc(text).replace(/`([^`]+)`/g, '<code>$1</code>');
  }
  function isShown(el) { return !!el && el !== doc.body && el.getClientRects().length > 0; }
  function isTyping(el) {
    return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
  }

  let liveTimer = 0;
  function announce(message) {
    window.clearTimeout(liveTimer);
    els.live.textContent = '';
    liveTimer = window.setTimeout(() => { els.live.textContent = message; }, 80);
  }

  /* ---- Model: folios, ledger terms and evidence ------------------------------- */
  const folioById = {};
  D.folios.forEach((folio) => { folioById[folio.id] = folio; });

  const ENTITIES = D.stations.map((data) => ({ id: data.id, type: 'station', data }))
    .concat(D.cases.map((data) => ({ id: data.id, type: 'case', data })));
  const entityById = {};
  ENTITIES.forEach((entity) => { entityById[entity.id] = entity; });

  const groupById = {};
  const termGroup = {};
  D.groups.forEach((group) => {
    groupById[group.id] = group;
    group.terms.forEach((key) => { termGroup[key] = group.id; });
  });

  function techKey(label) {
    const key = String(label).trim().toLowerCase();
    return D.techAliases[key] || key;
  }
  function techKeyOf(tech) { return techKey(typeof tech === 'string' ? tech : tech.en); }
  function techLabelOf(tech) { return typeof tech === 'string' ? tech : tech[state.lang]; }
  function termLabel(key) { return L(D.terms[key]) || key; }
  function entityName(entity) {
    return entity.type === 'station' ? entity.data.company : entity.data[state.lang].title;
  }
  function entityHref(entity) {
    return entity.type === 'station' ? '#/folio/record/' + entity.id : '#/case/' + entity.data.slug;
  }

  /* The sentences of a station or case study that may name a technology. */
  function unitsOf(entity, lang) {
    const d = entity.data[lang];
    if (entity.type === 'station') {
      return [d.summary].concat(d.highlights).map((text) => ({ text, kind: 'text' }));
    }
    return [d.description, d.problem, d.context, d.role]
      .concat(d.constraints, d.approach, [d.solution, d.result, d.impact], d.lessons, d.body)
      .map((text) => ({ text, kind: 'text' }))
      .concat([{ text: d.title, kind: 'title' }, { text: d.category, kind: 'category' }]);
  }
  function needlesFor(key, lang) {
    const entry = D.mentions[key];
    if (!entry) { return []; }
    return Array.isArray(entry) ? entry : (entry[lang] || []);
  }
  const WORD_CHAR = /[0-9A-Za-zÀ-ɏ]/;
  /* Literal match on word boundaries, so "Git" does not match inside "GitHub". */
  function findMention(text, needles) {
    let best = null;
    needles.forEach((needle) => {
      let index = text.indexOf(needle);
      while (index !== -1) {
        const before = index > 0 ? text.charAt(index - 1) : '';
        const after = text.charAt(index + needle.length);
        if (!WORD_CHAR.test(before) && !WORD_CHAR.test(after)) {
          if (!best || index < best.index) { best = { index, length: needle.length }; }
          break;
        }
        index = text.indexOf(needle, index + 1);
      }
    });
    return best;
  }

  const evidenceCache = {};
  /* mark: "listed" (technology list), "text" (named in the description) or "". */
  function evidence(entityId, key, lang) {
    const cacheKey = lang + '|' + entityId + '|' + key;
    if (evidenceCache[cacheKey]) { return evidenceCache[cacheKey]; }
    const entity = entityById[entityId];
    const listed = entity.data.tech.some((tech) => techKeyOf(tech) === key);
    const needles = needlesFor(key, lang);
    let found = null;
    let hit = null;
    if (needles.length) {
      unitsOf(entity, lang).some((candidate) => {
        const match = findMention(candidate.text, needles);
        if (match) { found = candidate; hit = match; }
        return !!match;
      });
    }
    const result = { mark: listed ? 'listed' : (hit ? 'text' : ''), unit: found, hit };
    evidenceCache[cacheKey] = result;
    return result;
  }
  function groupMark(entityId, groupId, lang) {
    let best = '';
    groupById[groupId].terms.forEach((key) => {
      const mark = evidence(entityId, key, lang).mark;
      if (mark === 'listed' || (mark === 'text' && !best)) { best = mark; }
    });
    return best;
  }

  /* The ledger selection is one technology, or else the active filter group. */
  function activeKeys() {
    if (state.sel) { return [state.sel]; }
    if (state.filter !== 'all') { return groupById[state.filter].terms; }
    return null;
  }
  function activeLabel() {
    return state.sel ? termLabel(state.sel) : L(groupById[state.filter]);
  }
  function computeMatches(keys) {
    const out = { stations: [], cases: [], byId: {} };
    ENTITIES.forEach((entity) => {
      const terms = [];
      keys.forEach((key) => {
        const mark = evidence(entity.id, key, state.lang).mark;
        if (mark) { terms.push({ key, mark }); }
      });
      if (!terms.length) { return; }
      const match = { ent: entity, terms, best: terms.some((term) => term.mark === 'listed') ? 'listed' : 'text' };
      (entity.type === 'station' ? out.stations : out.cases).push(match);
      out.byId[entity.id] = match;
    });
    return out;
  }
  function summaryText(matches) {
    const units = ui().units;
    return unit(matches.stations.length, units.station) + ', ' + unit(matches.cases.length, units.caseStudy);
  }
  /* The sentence in which an entity names the technology, with the term marked. */
  function quoteHtml(entity, key) {
    const found = evidence(entity.id, key, state.lang);
    let text = found.unit.text;
    let at = found.hit.index;
    const length = found.hit.length;
    const prefix = found.unit.kind === 'category' ? esc(ui().cases.category + ': ') : '';
    if (text.length > 260) {
      const before = text.lastIndexOf('. ', at);
      const start = before === -1 ? 0 : before + 2;
      const next = text.indexOf('. ', at + length);
      const end = next === -1 ? text.length : next + 1;
      text = text.slice(start, end);
      at -= start;
    }
    return prefix + esc(text.slice(0, at)) + '<mark>' + esc(text.slice(at, at + length)) + '</mark>' + esc(text.slice(at + length));
  }
  function matchNoteHtml(match, keys) {
    const lu = ui().ledger;
    if (keys.length === 1) {
      if (match.best === 'listed') { return esc(fill(lu.matchListed, { terms: termLabel(keys[0]) })); }
      return fill(esc(lu.matchQuote), { quote: quoteHtml(match.ent, keys[0]) });
    }
    const names = (mark) => match.terms.filter((term) => term.mark === mark).map((term) => termLabel(term.key)).join(', ');
    const parts = [];
    if (names('listed')) { parts.push(esc(fill(lu.matchListed, { terms: names('listed') }))); }
    if (names('text')) { parts.push(esc(fill(lu.matchNamed, { terms: names('text') }))); }
    return parts.join('<br>');
  }

  /* ---- Shared markup --------------------------------------------------------- */
  function tagStatic(label) { return `<li><span class="tag">${esc(label)}</span></li>`; }
  function tagBtn(tech) {
    const key = techKeyOf(tech);
    const label = techLabelOf(tech);
    if (!termGroup[key]) { return tagStatic(label); }
    const title = fill(ui().ledger.select, { label });
    return `<li><button type="button" class="tag" data-action="sel-term" data-term="${esc(key)}" aria-pressed="false" title="${esc(title)}">${esc(label)}</button></li>`;
  }
  function figureHtml(image, n, cls, eager) {
    const loading = eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
    return `<figure class="fig ${cls}">
      <div class="fig-frame"><img src="${image.src}" width="${image.width}" height="${image.height}" alt="${esc(image.alt[state.lang])}" ${loading} decoding="async"></div>
      <figcaption><span class="fig-n">${esc(ui().figure)} ${n}</span><span>${esc(image.caption[state.lang])}</span></figcaption>
    </figure>`;
  }
  function plateHtml(station) {
    const alt = fill(ui().career.logoOf, { company: station.company });
    return `<span class="plate plate-${station.logo.plate}"><img src="${station.logo.src}" width="${station.logo.width}" height="${station.logo.height}" alt="${esc(alt)}" loading="lazy" decoding="async"></span>`;
  }
  function markHtml(folio) {
    return `<div class="ch-mark"><span class="ch-num" aria-hidden="true">${folio.num}</span><p class="ch-label"><span class="vh">${esc(ui().folioWord)} ${folio.num}: </span>${esc(folio[state.lang].label)}</p></div>`;
  }
  function folioOpen(folio, extraClass) {
    return `<section class="chapter${extraClass || ''}" id="folio-${folio.id}" data-folio="${folio.id}" aria-labelledby="h-${folio.id}">`;
  }
  function folioHead(folio) {
    const f = folio[state.lang];
    return `<header class="ch-head grid12">
      ${markHtml(folio)}
      <div class="ch-title"><h2 id="h-${folio.id}" tabindex="-1">${esc(f.title)}</h2><p class="lede">${esc(f.lede)}</p></div>
    </header>`;
  }
  function band(head, body) {
    return `<div class="band grid12"><h3 class="band-head">${esc(head)}</h3><div class="band-body">${body}</div></div>`;
  }
  function mailto(subject, body) {
    const query = [];
    if (subject) { query.push('subject=' + encodeURIComponent(subject)); }
    if (body) { query.push('body=' + encodeURIComponent(body)); }
    return 'mailto:' + D.site.email + (query.length ? '?' + query.join('&') : '');
  }
  function profileLinks() {
    return D.site.social.map((profile) => `<li><a href="${profile.href}" rel="noopener noreferrer" target="_blank">${esc(profile.label)}</a></li>`).join('');
  }
  function lensNoteHtml() {
    const u = ui();
    return `<p class="lens-note" data-in="brief"><span>${esc(u.lensNote)}</span><button type="button" class="link-btn" data-action="lens" data-lens-id="full">${esc(u.lensShowAll)}</button></p>`;
  }

  /* ---- Chrome: masthead, rail, colophon -------------------------------------- */
  function renderMasthead() {
    const u = ui();
    const lensButtons = LENSES.map((id) => {
      const on = state.lens === id;
      return `<button type="button" role="radio" class="lens-btn" data-action="lens" data-lens-id="${id}" aria-checked="${on}" tabindex="${on ? 0 : -1}" title="${esc(u.lens[id].desc)}">${esc(u.lens[id].long)}</button>`;
    }).join('');
    const langButtons = ['de', 'en'].map((id) => `<button type="button" class="lang-btn" data-action="lang" data-lang-id="${id}" lang="${id}" aria-pressed="${state.lang === id}" aria-label="${esc(u.langNames[id])}">${id.toUpperCase()}</button>`).join('');
    els.masthead.innerHTML = `<div class="mast-row">
      <a class="brand" href="#/"><span class="brand-name">${esc(D.site.name)}</span><span class="brand-sub">${esc(u.brandSub)}</span></a>
      <div class="lens" role="radiogroup" aria-label="${esc(u.lensLabel)}"><span class="lens-label" aria-hidden="true">${esc(u.lensLabel)}</span>${lensButtons}</div>
      <div class="tools">
        <button type="button" class="index-btn" data-action="open-index" aria-haspopup="dialog" aria-label="${esc(u.indexOpen)}">${esc(u.index)}</button>
        <div class="lang" role="group" aria-label="${esc(u.langLabel)}">${langButtons}</div>
        <button type="button" class="theme-btn" data-action="theme"><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 1.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor"/></svg></button>
      </div>
    </div>`;
    els.skip.textContent = u.skip;
    syncThemeButton();
  }

  function sheetLinks() {
    const u = ui();
    /* Short names for navigation; the sheets themselves carry the full titles. */
    return [
      { href: '#/cv', mark: 'CV', label: u.cv.title },
      { href: '#/imprint', mark: '§', label: u.legalNames.imprint },
      { href: '#/privacy', mark: '§', label: u.legalNames.privacy }
    ];
  }

  function renderRail() {
    const u = ui();
    const folios = D.folios.map((folio) => `<li><a href="#/folio/${folio.id}" data-rail="${folio.id}"><span class="num">${folio.num}</span><span>${esc(folio[state.lang].label)}</span></a></li>`).join('');
    const sheets = sheetLinks().map((entry) => `<li><a href="${entry.href}"><span class="num">${entry.mark}</span><span>${esc(entry.label)}</span></a></li>`).join('');
    els.rail.innerHTML = `<nav aria-label="${esc(u.foliosNav)}">
      <ol class="rail-list">${folios}</ol>
      <p class="rail-head">${esc(u.sheetsWord)}</p>
      <ul class="rail-list">${sheets}</ul>
    </nav>`;
    syncRail();
  }
  function syncRail() {
    $$('[data-rail]', els.rail).forEach((link) => {
      if (link.dataset.rail === state.folio) { link.setAttribute('aria-current', 'true'); } else { link.removeAttribute('aria-current'); }
    });
  }

  function renderFooter() {
    const u = ui();
    const lang = state.lang;
    const folios = D.folios.map((folio) => `<li><a href="#/folio/${folio.id}"><span class="num">${folio.num}</span><span>${esc(folio[lang].label)}</span></a></li>`).join('');
    const sheets = sheetLinks().reverse().map((entry) => `<li><a href="${entry.href}">${esc(entry.label)}</a></li>`).join('');
    els.footer.innerHTML = `<div class="colo-inner">
      <div class="colo-grid">
        <div class="colo-id">
          <p class="colo-name">${esc(D.site.name)}</p>
          <p>${esc(D.site.jobTitle[lang])}</p>
          <p class="plain"><a href="mailto:${D.site.email}">${D.site.email}</a></p>
        </div>
        <nav aria-label="${esc(u.footer.folios)}"><h2>${esc(u.footer.folios)}</h2><ol>${folios}</ol></nav>
        <div><h2>${esc(u.footer.profiles)}</h2><ul class="plain">${profileLinks()}</ul></div>
        <div><h2>${esc(u.footer.legal)}</h2><ul class="plain">${sheets}</ul></div>
      </div>
      <p class="colo-note">${esc(u.footer.prototype)}</p>
      <p class="plain"><a href="#/">${esc(u.footer.top)}</a></p>
    </div>`;
  }

  /* ---- Folio 01: thesis and profile ------------------------------------------ */
  function coverHtml(folio) {
    const u = ui();
    const c = D.cover[state.lang];
    const colophon = c.colophon.map((item) => `<div><dt>${esc(item.label)}</dt><dd>${esc(item.value)}</dd></div>`).join('');
    return `${folioOpen(folio, ' cover')}
      <div class="grid12">
        ${markHtml(folio)}
        <div class="cover-head">
          <p class="cover-kicker">${esc(c.kicker)}</p>
          <h1 class="cover-h1" id="h-${folio.id}" tabindex="-1">${esc(c.h1)}</h1>
        </div>
      </div>
      <div class="grid12 cover-main">
        <div class="cover-text">
          <p class="cover-statement">${esc(c.statement)}</p>
          <p class="cover-more" data-in="full">${esc(c.more)}</p>
          <p class="actions"><a class="btn btn-primary" href="#/folio/practice">${esc(u.cover.readCases)}</a><a class="btn" href="#/folio/contact">${esc(u.cover.talk)}</a></p>
        </div>
        ${figureHtml(D.images.hero, 1, 'fig-cover', true)}
      </div>
      <div class="cover-colophon"><dl class="titleblock" aria-label="${esc(u.cover.colophon)}">${colophon}</dl></div>
    </section>`;
  }

  /* ---- Folio 02: three principles -------------------------------------------- */
  function principlesHtml(folio) {
    const tu = ui().theses;
    const lang = state.lang;
    const items = D.theses.map((thesis, index) => {
      const t = thesis[lang];
      const item = entityById[thesis.caseId].data;
      const group = groupById[thesis.group];
      return `<li class="thesis" id="thesis-${thesis.id}">
        <p class="ref">${thesis.id}<span class="vh"> ${esc(tu.word)} ${index + 1}</span></p>
        <h3 class="th-title">${esc(t.title)}</h3>
        <p class="th-claim">${esc(t.claim)}</p>
        <p class="th-practice" data-in="full">${esc(t.practice)}</p>
        <ul class="th-links" aria-label="${esc(tu.evidence)}">
          <li><a class="xref" href="#/case/${item.slug}"><span class="ref">${item.id}</span><span>${esc(fill(tu.readCase, { title: item[lang].title }))}</span></a></li>
          <li><a class="xref" href="#/ledger/${group.id}"><span class="ref">${group.id}</span><span>${esc(fill(tu.showLedger, { group: L(group) }))}</span></a></li>
        </ul>
      </li>`;
    }).join('');
    return `${folioOpen(folio)}${folioHead(folio)}
      <div class="ch-body"><ol class="theses">${items}</ol></div>
    </section>`;
  }

  /* ---- Folio 03: case-study index -------------------------------------------- */
  function practiceHtml(folio) {
    const cu = ui().cases;
    const lang = state.lang;
    const rows = D.cases.map((item) => {
      const c = item[lang];
      return `<li class="case-row" data-entity="${item.id}">
        <span class="ref">${item.id}</span>
        <div class="case-main">
          <h3 class="case-title"><a href="#/case/${item.slug}" aria-label="${esc(fill(cu.readAria, { title: c.title }))}">${esc(c.title)}</a></h3>
          <p class="case-desc" data-in="full">${esc(c.description)}</p>
        </div>
        <div class="case-side">
          <p class="case-outcome"><span class="k">${esc(cu.outcome)}</span>${esc(c.impact)}</p>
          <ul class="tags" data-in="full" aria-label="${esc(cu.technologies)}">${item.tech.map((tech) => tagStatic(techLabelOf(tech))).join('')}</ul>
          <p class="match-note" hidden></p>
        </div>
        <span class="case-open" aria-hidden="true">${esc(cu.read)} →</span>
      </li>`;
    }).join('');
    return `${folioOpen(folio)}${folioHead(folio)}
      <div class="ch-body"><ol class="case-index" aria-label="${esc(cu.listLabel)}">${rows}</ol></div>
    </section>`;
  }

  /* ---- Folio 04: timeline, ledger and stations -------------------------------- */
  function timelineHtml() {
    const cu = ui().career;
    const now = new Date();
    const nowIndex = now.getFullYear() * 12 + now.getMonth();
    const startYear = Math.min.apply(null, D.stations.map((station) => Number(station.start.slice(0, 4))));
    const endYear = now.getFullYear() + 1;
    const origin = startYear * 12;
    const span = endYear * 12 - origin;
    const monthIndex = (value) => Number(value.slice(0, 4)) * 12 + Number(value.slice(5, 7)) - 1;
    const pct = (index) => (Math.max(0, Math.min(span, index - origin)) / span * 100).toFixed(2) + '%';
    const rowsHtml = D.stations.map((station) => {
      const from = monthIndex(station.start);
      const to = (station.end ? monthIndex(station.end) : nowIndex) + 1;
      return `<li><a class="tl-row" href="#/folio/record/${station.id}" data-entity="${station.id}"${station.current ? ' data-current' : ''}>
        <span class="tl-label"><span class="ref">${station.id}</span><span>${esc(station.company)}</span></span>
        <span class="tl-track"><span class="tl-bar" style="--from:${pct(from)};--to:${pct(to)}"></span></span>
        <span class="tl-period">${esc(periodText(station))}</span>
      </a></li>`;
    }).join('');
    let ticks = '';
    for (let year = startYear; year <= endYear; year += 1) {
      ticks += `<span style="--at:${pct(year * 12)}">${year}</span>`;
    }
    return `<div class="timeline" style="--years:${endYear - startYear}" role="group" aria-label="${esc(cu.timelineLabel)}">
      <ol class="tl-rows">${rowsHtml}</ol>
      <div class="tl-row tl-axisrow" aria-hidden="true"><span></span><div class="tl-axis">${ticks}</div><span></span></div>
      <p class="hint" data-in="full">${esc(cu.timelineNote)}</p>
    </div>`;
  }

  function cellHtml(entity, mark, index) {
    const lu = ui().ledger;
    const sep = entity.type === 'case' && ENTITIES[index - 1].type === 'station' ? ' l-sep' : '';
    const dot = mark ? `<span class="mark mark-${mark}" aria-hidden="true"></span>` : '';
    return `<td class="l-cell${sep}">${dot}<span class="vh">${entity.id}: ${esc(mark ? lu[mark] : lu.none)}</span></td>`;
  }
  function evidenceRowHtml(key, matches) {
    const lu = ui().ledger;
    const item = (match) => {
      const mark = match.terms[0].mark;
      return `<li><a class="xref" href="${entityHref(match.ent)}"><span class="ref">${match.ent.id}</span><span>${esc(entityName(match.ent))}<span class="ev-kind"><span class="mark mark-${mark}" aria-hidden="true"></span>${esc(lu[mark])}</span></span></a></li>`;
    };
    return `<tr class="l-evidence"><td colspan="${ENTITIES.length + 1}"><div class="evidence" role="group" aria-label="${esc(fill(lu.evidenceFor, { label: termLabel(key) }))}">
      <p class="ev-sum">${esc(summaryText(matches))}</p>
      <ul class="ev-list">${matches.stations.concat(matches.cases).map(item).join('')}</ul>
      <p><button type="button" class="link-btn" data-action="clear-sel" data-scope="term">${esc(lu.clear)}</button></p>
    </div></td></tr>`;
  }
  function ledgerHtml(matches) {
    const lu = ui().ledger;
    const lang = state.lang;
    const chips = [{ id: 'all', label: lu.all }].concat(D.groups.map((group) => ({ id: group.id, label: L(group) })))
      .map((chip) => `<button type="button" class="chip" data-action="filter" data-filter="${chip.id}" aria-pressed="${state.filter === chip.id}">${esc(chip.label)}</button>`).join('');
    const head = ENTITIES.map((entity, index) => {
      const name = entityName(entity);
      const sep = entity.type === 'case' && ENTITIES[index - 1].type === 'station' ? ' l-sep' : '';
      const hit = matches && matches.byId[entity.id] ? ' data-match' : '';
      return `<th scope="col" class="l-col${sep}"${hit}><a href="${entityHref(entity)}" aria-label="${esc(entity.id + ': ' + name)}" title="${esc(name)}">${entity.id}</a></th>`;
    }).join('');
    const body = D.groups.filter((group) => state.filter === 'all' || state.filter === group.id).map((group) => {
      /* The brief lens keeps the four fields; a filter or a selection opens one. */
      const open = state.lens === 'full' || state.filter === group.id || termGroup[state.sel] === group.id;
      const cells = ENTITIES.map((entity, index) => cellHtml(entity, groupMark(entity.id, group.id, lang), index)).join('');
      let html = `<tr class="l-group"><th scope="row"><button type="button" class="l-btn" data-action="filter" data-filter="${group.id}" aria-pressed="${state.filter === group.id}"><span class="ref">${group.id}</span><span>${esc(L(group))}</span></button></th>${cells}</tr>`;
      if (!open) { return html; }
      group.terms.forEach((key) => {
        const selected = state.sel === key;
        const label = termLabel(key);
        const marks = ENTITIES.map((entity, index) => cellHtml(entity, evidence(entity.id, key, lang).mark, index)).join('');
        html += `<tr class="l-row"${selected ? ' data-selected' : ''}><th scope="row"><button type="button" class="l-btn" data-action="sel-term" data-term="${esc(key)}" aria-pressed="${selected}" title="${esc(fill(lu.select, { label }))}">${esc(label)}</button></th>${marks}</tr>`;
        if (selected) { html += evidenceRowHtml(key, matches); }
      });
      return html;
    }).join('');
    return `<div class="l-filters" role="group" aria-label="${esc(lu.filterLabel)}">${chips}</div>
      <div class="ledger-wrap">
        <table class="ledger">
          <caption class="vh">${esc(lu.caption)}</caption>
          <colgroup><col><col class="c-ent" span="${ENTITIES.length}"></colgroup>
          <thead><tr><th scope="col">${esc(lu.colTech)}</th>${head}</tr></thead>
          <tbody>${body}</tbody>
        </table>
      </div>`;
  }

  function recordHtml(folio) {
    const u = ui();
    const lu = u.ledger;
    const cu = u.career;
    const lang = state.lang;
    const bg = D.background[lang];
    const stations = D.stations.map((station) => {
      const d = station[lang];
      return `<li class="station" id="st-${station.id}" data-entity="${station.id}" tabindex="-1">
        <div class="st-side"><span class="ref">${station.id}</span><span class="st-period">${periodHtml(station)}</span>${plateHtml(station)}</div>
        <div class="st-main">
          <h4 class="st-role">${esc(d.role)}</h4>
          <p class="st-company">${esc(station.company)} · ${esc(station.location)}</p>
          <p>${esc(d.summary)}</p>
          <ul class="st-highlights" data-in="full" aria-label="${esc(cu.highlights)}">${d.highlights.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
          <ul class="tags" data-in="full" aria-label="${esc(cu.technologies)}">${station.tech.map(tagBtn).join('')}</ul>
          <p class="match-note" hidden></p>
        </div>
      </li>`;
    }).join('');
    const background = `<div class="bg-grid">
      <div class="prose">
        ${p(bg.text[0])}${p(bg.text[1], ' data-in="full"')}
        <h4>${esc(bg.drkTitle)}</h4>
        ${p(bg.drk[0])}${p(bg.drk[1], ' data-in="full"')}
      </div>
      ${figureHtml(D.images.drk, 2, 'fig-side', false)}
    </div>`;
    const education = `<div class="detail-grid">
      <div><h4>${esc(cu.education)}</h4><ul>${bg.education.map((entry) => `<li>${esc(entry.title)}<span class="sub">${esc(entry.institution)}, ${esc(entry.date)}</span></li>`).join('')}</ul></div>
      <div><h4>${esc(cu.languages)}</h4><ul>${bg.languages.map((entry) => `<li>${esc(entry.name)}<span class="sub">${esc(entry.level)}</span></li>`).join('')}</ul></div>
    </div>`;
    const cv = `<p class="prose">${esc(cu.cvText)}</p>
      <p class="actions"><button type="button" class="btn btn-primary" data-action="print-cv">${esc(cu.printCv)}</button><a class="btn" href="#/cv">${esc(cu.viewCv)}</a></p>`;
    return `${folioOpen(folio)}${folioHead(folio)}
      <div class="ch-body">
        ${timelineHtml()}
        <div class="spread"><div class="spread-grid">
          <div class="page page-left">
            <div class="page-head" id="ledger-head"><h3 id="h-ledger" tabindex="-1">${esc(lu.title)}</h3><span class="k">G1–G4</span></div>
            <div id="ledger"></div>
            <div class="ledger-foot">
              <ul class="legend">
                <li><span class="mark mark-listed" aria-hidden="true"></span>${esc(lu.legendListed)}</li>
                <li><span class="mark mark-text" aria-hidden="true"></span>${esc(lu.legendText)}</li>
              </ul>
              <p class="method" data-in="brief">${esc(lu.briefHint)}</p>
              <p class="method" data-in="full">${esc(lu.method)}</p>
              <p class="method">${esc(lu.also)}</p>
              <p class="hint" data-in="full">${esc(lu.keys)}</p>
            </div>
          </div>
          <div class="page page-right">
            <div class="page-head"><h3 id="h-stations" tabindex="-1">${esc(cu.stationsTitle)}</h3><span class="k">S1–S5</span></div>
            <ol class="stations">${stations}</ol>
          </div>
        </div></div>
        ${band(cu.background, background)}
        ${band(cu.educationLanguages, education)}
        ${band(cu.cvTitle, cv)}
      </div>
    </section>`;
  }

  /* ---- Folio 05: conversation ------------------------------------------------- */
  function contactHtml(folio) {
    const c = ui().contact;
    const f = state.form;
    return `${folioOpen(folio)}${folioHead(folio)}
      <div class="ch-body">
        <div class="grid12 talk">
          <div class="talk-direct">
            <p class="k">${esc(c.direct)}</p>
            <p class="talk-mail"><a href="mailto:${D.site.email}">${D.site.email}</a></p>
            <p class="actions">
              <a class="btn btn-primary" data-in="brief" href="${mailto(c.defaultSubject, '')}">${esc(c.openMail)}</a>
              <button type="button" class="btn btn-quiet" data-action="copy-email">${esc(c.copyEmail)}</button>
              <span class="copy-state" id="copy-email-state" aria-hidden="true"></span>
            </p>
            <h3>${esc(c.profiles)}</h3>
            <ul class="profiles">${profileLinks()}</ul>
          </div>
          <div class="composer" data-in="full">
            <h3>${esc(c.composerTitle)}</h3>
            <p class="proto-note">${esc(c.composerNote)}</p>
            <div class="composer-grid">
              <div class="form">
                <div class="field"><label for="f-name">${esc(c.name)}<span class="opt">${esc(c.optional)}</span></label><input type="text" id="f-name" data-field="name" maxlength="120" autocomplete="name" value="${esc(f.name)}"></div>
                <div class="field"><label for="f-topic">${esc(c.topic)}<span class="opt">${esc(c.optional)}</span></label><input type="text" id="f-topic" data-field="topic" maxlength="140" autocomplete="off" placeholder="${esc(c.topicPlaceholder)}" value="${esc(f.topic)}"></div>
                <div class="field"><label for="f-message">${esc(c.message)}</label><textarea id="f-message" data-field="message" maxlength="${MESSAGE_MAX}" aria-describedby="f-counter">${esc(f.message)}</textarea><p class="counter" id="f-counter"></p></div>
              </div>
              <div class="letter" role="group" aria-labelledby="pv-title">
                <p class="k" id="pv-title">${esc(c.previewTitle)}</p>
                <dl class="letter-head">
                  <div><dt>${esc(c.to)}</dt><dd>${D.site.email}</dd></div>
                  <div><dt>${esc(c.subject)}</dt><dd id="pv-subject"></dd></div>
                </dl>
                <div class="letter-body" id="pv-body"></div>
                <p class="actions">
                  <a class="btn btn-primary" id="pv-mailto" href="mailto:${D.site.email}">${esc(c.openMail)}</a>
                  <button type="button" class="btn" data-action="copy-text">${esc(c.copyText)}</button>
                  <span class="copy-state" id="copy-text-state" aria-hidden="true"></span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>`;
  }

  function draft() {
    const c = ui().contact;
    const name = state.form.name.trim();
    const message = state.form.message.trim();
    const lines = [c.greeting, ''];
    if (message) { lines.push(message, ''); }
    lines.push(c.closing);
    if (name) { lines.push(name); }
    return { subject: state.form.topic.trim() || c.defaultSubject, message, name, body: lines.join('\n') };
  }
  function syncComposer() {
    const subject = byId('pv-subject');
    if (!subject) { return; }
    const c = ui().contact;
    const d = draft();
    subject.textContent = d.subject;
    byId('pv-body').innerHTML = `<p>${esc(c.greeting)}</p>
      <p class="pv-message${d.message ? '' : ' is-empty'}">${esc(d.message || c.emptyBody)}</p>
      <p>${esc(c.closing)}${d.name ? '<br>' + esc(d.name) : ''}</p>`;
    byId('pv-mailto').href = mailto(d.subject, d.body);
    byId('f-counter').textContent = fill(c.counter, { n: state.form.message.length, max: MESSAGE_MAX });
  }

  /* ---- Main rendering ---------------------------------------------------------- */
  const FOLIO_HTML = {
    thesis: coverHtml,
    principles: principlesHtml,
    practice: practiceHtml,
    record: recordHtml,
    contact: contactHtml
  };
  function renderMain() {
    els.main.innerHTML = lensNoteHtml() + D.folios.map((folio) => FOLIO_HTML[folio.id](folio)).join('');
    selbarKey = '';
    applySelection();
    syncComposer();
  }

  /* ---- Reading sheet: case studies, CV, legal texts ---------------------------- */
  function caseSheetHtml(index) {
    const u = ui();
    const cu = u.cases;
    const s = cu.sections;
    const item = D.cases[index];
    const c = item[state.lang];
    const list = (items) => `<ul class="dashed">${items.map((text) => `<li>${esc(text)}</li>`).join('')}</ul>`;
    const sec = (title, body, lens) => `<section class="rd-sec"${lens ? ` data-in="${lens}"` : ''}><h3>${esc(title)}</h3><div class="rd-body">${body}</div></section>`;
    const full = ' data-in="full"';
    const step = (delta, label, aria, disabled) => `<button type="button" class="btn btn-quiet" data-action="case-step" data-delta="${delta}" aria-label="${esc(aria)}"${disabled ? ' disabled' : ''}>${label}</button>`;
    return `<div class="dlg-bar">
        <p class="dlg-count"><span class="ref">${item.id}</span>${esc(fill(cu.count, { n: index + 1, total: D.cases.length }))}</p>
        <div class="dlg-nav">
          ${step(-1, '← ' + esc(cu.prev), cu.prevAria, index === 0)}
          ${step(1, esc(cu.next) + ' →', cu.nextAria, index === D.cases.length - 1)}
          <button type="button" class="btn btn-quiet" data-action="close-dialog">${esc(u.close)}</button>
        </div>
      </div>
      <div class="dlg-scroll" id="sheet-scroll">
        <article class="reading">
          ${lensNoteHtml()}
          <header class="rd-head">
            <p class="k">${esc(cu.word)} · ${esc(c.category)}</p>
            <h2 id="sheet-title" tabindex="-1">${esc(c.title)}</h2>
            <p class="lede">${esc(c.description)}</p>
          </header>
          ${sec(s.start, p(c.problem) + p(c.context, full))}
          ${sec(s.role, p(c.role) + c.body.map((text) => p(text, full)).join(''))}
          ${sec(s.constraints, list(c.constraints), 'full')}
          ${sec(s.approach, list(c.approach), 'full')}
          ${sec(s.solution, p(c.solution) + `<ul class="tags" aria-label="${esc(cu.technologies)}">${item.tech.map((tech) => tagStatic(techLabelOf(tech))).join('')}</ul>`)}
          ${sec(s.result, p(c.impact, ' class="impact"') + p(c.result, full))}
          ${sec(s.lessons, list(c.lessons))}
          ${sec(s.confidential, p(c.confidentialNote, ' class="confidential"'))}
          <p class="actions"><a class="btn btn-primary" href="#/folio/contact">${esc(cu.cta)}</a></p>
          <p class="hint">${esc(cu.keys)}</p>
        </article>
      </div>`;
  }

  function cvSheetHtml() {
    const u = ui();
    const cu = u.cv;
    const career = u.career;
    const lang = state.lang;
    const bg = D.background[lang];
    const stations = D.stations.map((station) => {
      const d = station[lang];
      return `<div class="cv-station">
        <p class="when">${periodHtml(station)}</p>
        <div>
          <h3>${esc(d.role)}</h3>
          <p class="where">${esc(station.company)}, ${esc(station.location)}</p>
          <p>${esc(d.summary)}</p>
          <ul>${d.highlights.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
          <p class="cv-tech">${esc(station.tech.map(techLabelOf).join(', '))}</p>
        </div>
      </div>`;
    }).join('');
    const caseList = D.cases.map((item) => `<li><strong>${esc(item[lang].title)}</strong><br><span class="sub">${esc(item[lang].impact)}</span></li>`).join('');
    const linkedin = D.site.social.find((profile) => profile.id === 'linkedin');
    const portrait = D.images.profile;
    return `<div class="cv-sheet">
      <header class="cv-head">
        <div>
          <p class="cv-name">${esc(D.site.name)}</p>
          <p class="cv-job">${esc(D.site.jobTitle[lang])}</p>
          <ul class="cv-contact">
            <li><a href="mailto:${D.site.email}">${D.site.email}</a></li>
            <li><a href="${D.site.url}">${esc(D.site.domain)}</a></li>
            <li><a href="${linkedin.href}">${esc(linkedin.href.replace('https://www.', ''))}</a></li>
          </ul>
        </div>
        <img class="cv-portrait" src="${portrait.src}" width="${portrait.width}" height="${portrait.height}" alt="${esc(portrait.alt[lang])}" loading="eager" decoding="async">
      </header>
      <section class="cv-section"><h2>${esc(cu.profile)}</h2><div><p>${esc(bg.profile)}</p><p>${esc(bg.technical)}</p></div></section>
      <section class="cv-section"><h2>${esc(cu.experience)}</h2><div>${stations}</div></section>
      <section class="cv-section"><h2>${esc(cu.cases)}</h2><div><ul class="cv-list">${caseList}</ul></div></section>
      <section class="cv-section"><h2>${esc(cu.more)}</h2><div>
        <div class="cv-cols">
          <div><h3>${esc(cu.education)}</h3><ul class="cv-list">${bg.education.map((entry) => `<li>${esc(entry.title)}<br><span class="sub">${esc(entry.institution)}, ${esc(entry.date)}</span></li>`).join('')}</ul></div>
          <div>
            <h3>${esc(cu.languages)}</h3><ul class="cv-list">${bg.languages.map((entry) => `<li>${esc(entry.name)}: <span class="sub">${esc(entry.level)}</span></li>`).join('')}</ul>
            <h3>${esc(cu.volunteering)}</h3><p>${esc(bg.volunteering)}</p>
          </div>
        </div>
      </div></section>
    </div>`;
  }
  function cvDialogHtml() {
    const u = ui();
    return `<div class="dlg-bar">
        <h2 class="dlg-count" id="sheet-title" tabindex="-1">${esc(u.cv.sheet)}</h2>
        <div class="dlg-nav">
          <button type="button" class="btn btn-quiet" data-action="print-cv">${esc(u.cv.print)}</button>
          <button type="button" class="btn btn-quiet" data-action="close-dialog">${esc(u.close)}</button>
        </div>
      </div>
      <div class="dlg-scroll" id="sheet-scroll">${cvSheetHtml()}</div>`;
  }

  function addressHtml(block) {
    const site = D.site;
    if (block.variant === 'name') { return `<p>${esc(site.name)}</p>`; }
    const lines = [site.name, site.address.street, site.address.postalCode + ' ' + site.address.city];
    if (block.variant === 'full') { lines.push(site.address.country[state.lang]); }
    const mail = block.email ? `<br><a href="mailto:${site.email}">${site.email}</a>` : '';
    return `<address>${lines.map(esc).join('<br>')}${mail}</address>`;
  }
  function legalBlock(block) {
    if (typeof block === 'string') { return `<p>${richText(block)}</p>`; }
    if (block.type === 'email') { return `<p>${esc(block.label)} <a href="mailto:${D.site.email}">${D.site.email}</a></p>`; }
    return addressHtml(block);
  }
  function legalDialogHtml(kind) {
    const u = ui();
    const lang = state.lang;
    const text = D.legal[kind][lang];
    const other = kind === 'imprint' ? 'privacy' : 'imprint';
    const sections = text.sections.map((section) => `<section class="rd-sec"><h3>${esc(section.h)}</h3><div class="rd-body">${section.p.map(legalBlock).join('')}</div></section>`).join('');
    return `<div class="dlg-bar">
        <p class="dlg-count">${esc(u.footer.legal)}</p>
        <div class="dlg-nav">
          <a class="btn btn-quiet" href="#/${other}">${esc(u.legalNames[other])}</a>
          <button type="button" class="btn btn-quiet" data-action="close-dialog">${esc(u.close)}</button>
        </div>
      </div>
      <div class="dlg-scroll" id="sheet-scroll">
        <article class="reading legal">
          <header class="rd-head">
            <h2 id="sheet-title" tabindex="-1">${esc(text.title)}</h2>
            ${text.lede ? `<p class="lede">${esc(text.lede)}</p>` : ''}
          </header>
          <p class="notice">${esc(u.legalNote)}</p>
          ${text.intro ? `<p class="intro">${esc(text.intro)}</p>` : ''}
          ${sections}
        </article>
      </div>`;
  }

  function sheetHtml() {
    const sheet = state.sheet;
    if (sheet.kind === 'case') { return caseSheetHtml(sheet.index); }
    if (sheet.kind === 'cv') { return cvDialogHtml(); }
    return legalDialogHtml(sheet.kind);
  }
  function openSheet(sheet) {
    state.sheet = sheet;
    els.sheet.innerHTML = sheetHtml();
    if (!els.sheet.open) { els.sheet.showModal(); }
    byId('sheet-scroll').scrollTop = 0;
    byId('sheet-title').focus({ preventScroll: true });
    setTitle();
    syncSelbar();
  }
  function stepCase(delta) {
    if (!state.sheet || state.sheet.kind !== 'case') { return; }
    const next = state.sheet.index + delta;
    if (next < 0 || next >= D.cases.length) { return; }
    window.history.replaceState(null, '', '#/case/' + D.cases[next].slug);
    openSheet({ kind: 'case', index: next });
  }
  function isSheetHash(hash) {
    return /^#\/(case\/|cv$|imprint$|privacy$)/.test(hash);
  }
  /* closedby="any" covers light dismiss where supported; this is the fallback. */
  function bindLightDismiss(dialog) {
    if ('closedBy' in window.HTMLDialogElement.prototype) { return; }
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) { return; }
      const box = dialog.getBoundingClientRect();
      const inside = event.clientX >= box.left && event.clientX <= box.right &&
        event.clientY >= box.top && event.clientY <= box.bottom;
      if (!inside) { dialog.close(); }
    });
  }

  /* ---- Index dialog ------------------------------------------------------------ */
  function indexHtml() {
    const u = ui();
    const lang = state.lang;
    const row = (href, mark, label, sub, current) => `<li><a href="${href}"${current ? ' aria-current="true"' : ''}><span class="ref">${mark}</span><span class="idx-label">${esc(label)}</span>${sub ? `<span class="idx-sub">${esc(sub)}</span>` : ''}</a></li>`;
    const folios = D.folios.map((folio) => row('#/folio/' + folio.id, folio.num, folio[lang].label, folio[lang].title || D.cover[lang].h1, folio.id === state.folio)).join('');
    const cases = D.cases.map((item) => row('#/case/' + item.slug, item.id, item[lang].title, item[lang].category)).join('');
    const sheets = sheetLinks().map((entry) => row(entry.href, entry.mark, entry.label, '')).join('');
    return `<div class="dlg-bar">
        <h2 class="idx-title" id="index-title">${esc(u.indexTitle)}</h2>
        <button type="button" class="btn btn-quiet" data-action="close-dialog">${esc(u.close)}</button>
      </div>
      <nav class="idx-body" aria-labelledby="index-title">
        <p class="idx-head">${esc(u.indexFolios)}</p><ol class="idx-list">${folios}</ol>
        <p class="idx-head">${esc(u.indexCases)}</p><ol class="idx-list">${cases}</ol>
        <p class="idx-head">${esc(u.indexSheets)}</p><ul class="idx-list">${sheets}</ul>
      </nav>`;
  }
  function openIndex() {
    els.index.innerHTML = indexHtml();
    els.index.showModal();
    const current = $('[aria-current]', els.index);
    if (current) { current.focus(); }
  }

  /* ---- Ledger selection and cross-highlighting --------------------------------- */
  function ledgerBox() { return byId('ledger'); }
  function setLedgerTabStop(button) {
    $$('.l-btn', ledgerBox()).forEach((candidate) => { candidate.tabIndex = candidate === button ? 0 : -1; });
  }
  function focusSelectorOf(el) {
    if (el.dataset.term) { return `.l-btn[data-term="${el.dataset.term}"]`; }
    if (el.dataset.filter) { return `${el.classList.contains('chip') ? '.chip' : '.l-btn'}[data-filter="${el.dataset.filter}"]`; }
    return null;
  }
  /* Re-renders the ledger and keeps the keyboard focus on the same control. */
  function syncLedger(matches, focusSelector) {
    const box = ledgerBox();
    if (!box) { return; }
    const keep = focusSelector || (box.contains(doc.activeElement) ? focusSelectorOf(doc.activeElement) : null);
    box.innerHTML = ledgerHtml(matches);
    const buttons = $$('.l-btn', box);
    let stop = buttons.find((button) => state.sel && button.dataset.term === state.sel) || buttons[0];
    const target = keep ? $(keep, box) : null;
    if (target) {
      if (target.classList.contains('l-btn')) { stop = target; }
      target.focus({ preventScroll: true });
    }
    setLedgerTabStop(stop);
  }

  let selbarKey = '';
  function syncSelbar() {
    const keys = activeKeys();
    if (!keys) {
      els.selbar.hidden = true;
      els.selbar.innerHTML = '';
      selbarKey = '';
      root.removeAttribute('data-selecting');
      return;
    }
    const key = [state.lang, state.sel, state.filter].join('|');
    if (key !== selbarKey) {
      const lu = ui().ledger;
      els.selbar.setAttribute('aria-label', lu.barLabel);
      els.selbar.innerHTML = `<div class="selbar-inner">
        <p class="selbar-what"><span class="k">${esc(state.sel ? lu.title : lu.filterWord)}</span>${esc(activeLabel())}</p>
        <p class="selbar-sum">${esc(summaryText(computeMatches(keys)))}</p>
        <p class="actions">
          <button type="button" class="btn btn-quiet" data-action="show-ledger">${esc(lu.barShow)}</button>
          <button type="button" class="btn btn-quiet" data-action="clear-sel">${esc(lu.clear)}</button>
        </p>
      </div>`;
      selbarKey = key;
    }
    /* The bar belongs to the two folios that carry cross-references. */
    const show = (state.folio === 'record' || state.folio === 'practice') && !els.sheet.open;
    els.selbar.hidden = !show;
    root.toggleAttribute('data-selecting', show);
  }

  function applySelection(focusSelector) {
    const keys = activeKeys();
    const matches = keys ? computeMatches(keys) : null;
    $$('[data-entity]', els.main).forEach((el) => {
      const match = matches ? matches.byId[el.dataset.entity] : null;
      el.toggleAttribute('data-match', !!match);
      if (el.classList.contains('station')) { el.toggleAttribute('data-dim', !!matches && !match); }
      const note = el.classList.contains('tl-row') ? null : $('.match-note', el);
      if (note) {
        note.hidden = !match;
        note.innerHTML = match ? matchNoteHtml(match, keys) : '';
      }
    });
    $$('button.tag[data-term]', els.main).forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.term === state.sel));
    });
    syncLedger(matches, focusSelector);
    syncSelbar();
    return matches;
  }
  function announceSelection(matches) {
    if (matches) { announce(activeLabel() + ': ' + summaryText(matches)); }
  }
  function selectTerm(key, fromLedger) {
    if (!termGroup[key]) { return; }
    state.sel = state.sel === key ? null : key;
    if (state.sel && state.filter !== 'all' && termGroup[key] !== state.filter) { state.filter = 'all'; }
    announceSelection(applySelection(fromLedger ? `.l-btn[data-term="${key}"]` : null));
  }
  function setFilter(id, toggle) {
    if (id !== 'all' && !groupById[id]) { return; }
    state.filter = toggle && state.filter === id ? 'all' : id;
    if (state.sel && state.filter !== 'all' && termGroup[state.sel] !== state.filter) { state.sel = null; }
    announceSelection(applySelection());
  }
  /* scope "term" drops the technology only, "step" one level, anything else all. */
  function clearSelection(scope) {
    const previous = state.sel;
    if (scope === 'term' || (scope === 'step' && state.sel)) {
      state.sel = null;
    } else {
      state.sel = null;
      state.filter = 'all';
    }
    applySelection();
    if (!isShown(doc.activeElement)) {
      const button = previous ? $(`.l-btn[data-term="${previous}"]`, ledgerBox()) : null;
      const target = button || byId('h-ledger');
      if (button) { setLedgerTabStop(button); }
      target.focus({ preventScroll: true });
    }
    announce(ui().ledger.clear);
  }
  function showInLedger() {
    const button = state.sel ? $(`.l-btn[data-term="${state.sel}"]`, ledgerBox()) : null;
    if (button) {
      setLedgerTabStop(button);
      jumpTo(button, button, { block: 'center' });
    } else {
      jumpTo(byId('ledger-head'), byId('h-ledger'));
    }
  }

  /* ---- Lens, language, colour scheme ------------------------------------------- */
  /* Content above the reader changes height; this keeps the current folio in place. */
  function keepPlace(change) {
    const before = byId('folio-' + state.folio);
    const top = before ? before.getBoundingClientRect().top : 0;
    change();
    const after = byId('folio-' + state.folio);
    if (after) { window.scrollBy({ top: after.getBoundingClientRect().top - top, behavior: 'instant' }); }
  }
  function syncLensButtons() {
    $$('.lens-btn', els.masthead).forEach((button) => {
      const on = button.dataset.lensId === state.lens;
      button.setAttribute('aria-checked', String(on));
      button.tabIndex = on ? 0 : -1;
    });
  }
  function setLens(id, focus) {
    if (LENSES.indexOf(id) === -1) { return; }
    if (id !== state.lens) {
      keepPlace(() => {
        state.lens = id;
        root.dataset.lens = id;
        store.set('lens', id);
        syncLensButtons();
        applySelection();
      });
      announce(ui().lensLabel + ': ' + ui().lens[id].long);
    }
    if (els.sheet.open) {
      if (!isShown(doc.activeElement)) { byId('sheet-title').focus({ preventScroll: true }); }
      return;
    }
    if (focus || !isShown(doc.activeElement)) {
      const button = $(`.lens-btn[data-lens-id="${id}"]`, els.masthead);
      if (button) { button.focus({ preventScroll: true }); }
    }
  }

  function effectiveScheme() {
    const pinned = schemeMeta.content;
    if (pinned === 'light' || pinned === 'dark') { return pinned; }
    return darkQuery.matches ? 'dark' : 'light';
  }
  function syncThemeButton() {
    const button = $('.theme-btn', els.masthead);
    if (!button) { return; }
    const u = ui();
    const label = effectiveScheme() === 'dark' ? u.themeToLight : u.themeToDark;
    button.setAttribute('aria-label', label);
    button.title = label;
  }
  function toggleTheme() {
    const next = effectiveScheme() === 'dark' ? 'light' : 'dark';
    const system = darkQuery.matches ? 'dark' : 'light';
    /* Only pin a scheme when it differs from the system; otherwise follow it. */
    if (next === system) {
      store.remove('color-scheme');
      schemeMeta.content = 'light dark';
    } else {
      store.set('color-scheme', next);
      schemeMeta.content = next;
    }
    syncThemeButton();
  }

  function setTitle() {
    const u = ui();
    const lang = state.lang;
    let prefix = '';
    if (state.sheet) {
      if (state.sheet.kind === 'case') {
        prefix = D.cases[state.sheet.index][lang].title;
      } else if (state.sheet.kind === 'cv') {
        prefix = u.cv.title;
      } else {
        prefix = D.legal[state.sheet.kind][lang].title;
      }
    }
    doc.title = prefix ? prefix + ' | ' + D.site.name : u.docTitle;
  }

  function setLang(lang) {
    if ((lang !== 'de' && lang !== 'en') || lang === state.lang) { return; }
    keepPlace(() => {
      state.lang = lang;
      root.lang = lang;
      store.set('lang', lang);
      renderMasthead();
      renderRail();
      renderFooter();
      renderMain();
    });
    if (els.sheet.open) {
      const top = byId('sheet-scroll').scrollTop;
      els.sheet.innerHTML = sheetHtml();
      byId('sheet-scroll').scrollTop = top;
    }
    setTitle();
    announce(ui().langLabel + ': ' + ui().langNames[lang]);
    const button = $(`.lang-btn[data-lang-id="${lang}"]`, els.masthead);
    if (button) { button.focus({ preventScroll: true }); }
  }

  /* ---- Copy and print ----------------------------------------------------------- */
  const copyTimers = {};
  function copyText(text, stateId) {
    const c = ui().contact;
    const stateEl = byId(stateId);
    const done = (ok) => {
      const message = ok ? c.copied : c.copyFailed;
      if (stateEl) {
        stateEl.textContent = message;
        window.clearTimeout(copyTimers[stateId]);
        copyTimers[stateId] = window.setTimeout(() => { stateEl.textContent = ''; }, 4000);
      }
      announce(message);
    };
    const legacy = () => {
      const area = doc.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.className = 'vh';
      doc.body.appendChild(area);
      area.select();
      let ok = false;
      try { ok = doc.execCommand('copy'); } catch (error) { ok = false; }
      area.remove();
      done(ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => done(true), legacy);
    } else {
      legacy();
    }
  }

  /* One click: the CV sheet is copied into the print container, everything else is
     held back by the print stylesheet, and the container is emptied afterwards. */
  function printCv() {
    els.printRoot.innerHTML = cvSheetHtml();
    root.dataset.print = 'cv';
    const images = $$('img', els.printRoot);
    const ready = Promise.all(images.map((image) => (image.decode ? image.decode().catch(() => null) : null)));
    const print = () => window.print();
    ready.then(print, print);
  }
  function endPrint() {
    root.removeAttribute('data-print');
    els.printRoot.innerHTML = '';
  }

  /* ---- Routing ------------------------------------------------------------------ */
  function parseHash() {
    let raw = window.location.hash.replace(/^#\/?/, '');
    try { raw = decodeURIComponent(raw); } catch (error) { /* keep the raw value */ }
    const parts = raw.split('/').filter(Boolean);
    const head = parts[0];
    if (head === 'folio' && folioById[parts[1]]) {
      return { kind: 'folio', id: parts[1], sub: parts[2] };
    }
    if (head === 'ledger') {
      return { kind: 'ledger', group: groupById[parts[1]] ? parts[1] : 'all' };
    }
    if (head === 'case') {
      const index = D.cases.findIndex((item) => item.slug === parts[1]);
      if (index > -1) { return { kind: 'case', index }; }
    }
    if (SHEETS.indexOf(head) > -1 && parts.length === 1) { return { kind: head }; }
    return { kind: 'top' };
  }
  function jumpTo(el, focusEl, options) {
    const o = options || {};
    el.scrollIntoView({ behavior: o.instant || calmQuery.matches ? 'instant' : 'smooth', block: o.block || 'start' });
    (focusEl || el).focus({ preventScroll: true });
  }
  function route(initial) {
    const target = parseHash();
    if (els.index.open) { els.index.close(); }
    if (target.kind === 'case') { openSheet({ kind: 'case', index: target.index }); return; }
    if (SHEETS.indexOf(target.kind) > -1) { openSheet({ kind: target.kind }); return; }
    if (els.sheet.open) { els.sheet.close(); }
    const options = { instant: !!initial };
    if (target.kind === 'folio') {
      const station = target.sub ? byId('st-' + target.sub) : null;
      if (station) {
        jumpTo(station, station, options);
      } else {
        jumpTo(byId('folio-' + target.id), byId('h-' + target.id), options);
      }
    } else if (target.kind === 'ledger') {
      state.filter = target.group;
      if (state.sel && state.filter !== 'all' && termGroup[state.sel] !== state.filter) { state.sel = null; }
      announceSelection(applySelection());
      jumpTo(byId('ledger-head'), byId('h-ledger'), options);
    } else if (!initial) {
      window.scrollTo({ top: 0, behavior: calmQuery.matches ? 'instant' : 'smooth' });
      byId('h-' + D.folios[0].id).focus({ preventScroll: true });
    }
  }

  /* The folio under the upper third of the window is the current one. */
  let spyQueued = false;
  function spy() {
    spyQueued = false;
    const line = els.masthead.offsetHeight + window.innerHeight * 0.33;
    let current = D.folios[0].id;
    $$('.chapter', els.main).forEach((section) => {
      if (section.getBoundingClientRect().top <= line) { current = section.dataset.folio; }
    });
    if (window.innerHeight + window.scrollY >= root.scrollHeight - 2) {
      current = D.folios[D.folios.length - 1].id;
    }
    if (current !== state.folio) {
      state.folio = current;
      syncRail();
      syncSelbar();
    }
  }
  function queueSpy() {
    if (spyQueued) { return; }
    spyQueued = true;
    window.requestAnimationFrame(spy);
  }

  /* ---- Events ------------------------------------------------------------------- */
  function onClick(event) {
    const plain = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
    const link = event.target.closest('a[href^="#"]');
    if (link && plain) {
      const href = link.getAttribute('href');
      if (href === '#main') {
        event.preventDefault();
        els.main.scrollIntoView({ behavior: 'instant', block: 'start' });
        els.main.focus({ preventScroll: true });
        return;
      }
      /* A link to the current hash raises no hashchange; route it by hand. */
      if (href === window.location.hash) {
        event.preventDefault();
        route();
        return;
      }
    }
    const control = event.target.closest('[data-action]');
    if (!control) { return; }
    switch (control.dataset.action) {
      case 'lens': setLens(control.dataset.lensId, control.classList.contains('lens-btn')); break;
      case 'lang': setLang(control.dataset.langId); break;
      case 'theme': toggleTheme(); break;
      case 'open-index': openIndex(); break;
      case 'close-dialog': control.closest('dialog').close(); break;
      case 'filter': setFilter(control.dataset.filter, control.dataset.filter !== 'all'); break;
      case 'sel-term': selectTerm(control.dataset.term, control.classList.contains('l-btn')); break;
      case 'clear-sel': clearSelection(control.dataset.scope); break;
      case 'show-ledger': showInLedger(); break;
      case 'case-step': stepCase(Number(control.dataset.delta)); break;
      case 'copy-email': copyText(D.site.email, 'copy-email-state'); break;
      case 'copy-text': copyText(draft().body, 'copy-text-state'); break;
      case 'print-cv': printCv(); break;
      default: break;
    }
  }

  function onKeydown(event) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) { return; }
    const target = event.target;
    const key = event.key;
    const classes = target.classList;
    if (classes && classes.contains('lens-btn') && /^Arrow/.test(key)) {
      event.preventDefault();
      setLens(state.lens === 'brief' ? 'full' : 'brief', true);
      return;
    }
    if (classes && classes.contains('l-btn') && ['ArrowDown', 'ArrowUp', 'Home', 'End'].indexOf(key) > -1) {
      const buttons = $$('.l-btn', ledgerBox());
      const at = buttons.indexOf(target);
      let next = at;
      if (key === 'ArrowDown') { next = Math.min(buttons.length - 1, at + 1); }
      if (key === 'ArrowUp') { next = Math.max(0, at - 1); }
      if (key === 'Home') { next = 0; }
      if (key === 'End') { next = buttons.length - 1; }
      event.preventDefault();
      setLedgerTabStop(buttons[next]);
      buttons[next].focus();
      return;
    }
    if (els.sheet.open && (key === 'ArrowLeft' || key === 'ArrowRight') && !isTyping(target)) {
      if (state.sheet && state.sheet.kind === 'case') {
        event.preventDefault();
        stepCase(key === 'ArrowRight' ? 1 : -1);
      }
      return;
    }
    if (key === 'Escape' && !els.sheet.open && !els.index.open && activeKeys() && !isTyping(target)) {
      event.preventDefault();
      clearSelection('step');
    }
  }

  function onInput(event) {
    const field = event.target.dataset ? event.target.dataset.field : null;
    if (!field || !(field in state.form)) { return; }
    state.form[field] = event.target.value;
    syncComposer();
  }

  /* ---- Start-up ----------------------------------------------------------------- */
  renderMasthead();
  renderRail();
  renderFooter();
  renderMain();
  setTitle();

  bindLightDismiss(els.sheet);
  bindLightDismiss(els.index);
  els.sheet.addEventListener('close', () => {
    state.sheet = null;
    els.sheet.innerHTML = '';
    /* A closed sheet hands the address back to the folio behind it. */
    if (isSheetHash(window.location.hash)) {
      window.history.replaceState(null, '', '#/folio/' + state.folio);
    }
    setTitle();
    syncSelbar();
  });

  doc.addEventListener('click', onClick);
  doc.addEventListener('keydown', onKeydown);
  doc.addEventListener('input', onInput);
  window.addEventListener('hashchange', () => route());
  window.addEventListener('scroll', queueSpy, { passive: true });
  window.addEventListener('resize', queueSpy);
  window.addEventListener('afterprint', endPrint);
  darkQuery.addEventListener('change', syncThemeButton);

  route(true);
  spy();

  /* The title page sets itself once; later renders must not replay it. */
  window.setTimeout(() => { root.classList.remove('is-first'); }, 1600);
})();
