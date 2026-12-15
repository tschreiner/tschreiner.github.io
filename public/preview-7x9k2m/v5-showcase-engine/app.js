/* Prototype 5 — app.js
 * Live DevOps Engineering Studio: one page, five sections.
 *   01 Studio     hero and the 3D mesh with its inspector
 *   02 Sandbox    guardrail sandbox (V5.Sim)
 *   03 Praxis     three case cards, each opens the case reader
 *   04 Werdegang  inline terminal next to the track record (prints as CV)
 *   05 Kontakt    address, profiles and an inquiry draft
 * Case reader and legal texts share one modal sheet. Content comes from
 * data.js, the two engines from engine.js.
 */
(function () {
  'use strict';

  const V5 = window.V5;
  if (!V5 || !V5.content || !V5.Mesh || !V5.Sim) return;

  const C = V5.content, M = V5.model, UI = V5.ui, esc = V5.esc;
  const doc = document, root = doc.documentElement;

  const LEGAL = { impressum: 'imprint', imprint: 'imprint', datenschutz: 'privacy', privacy: 'privacy' };
  const PRESETS = ['help', 'whoami', 'stack', 'cases', 'career', 'contact', 'sim 2', 'clear'];

  const state = {
    lang: root.lang === 'en' ? 'en' : 'de',
    section: 'studio',
    simCase: 0,
    hub: null,          // pinned work area in the mesh
    hover: null,        // previewed work area
    meshPlaying: true,
    sheet: null,        // { type: 'case', slug } | { type: 'legal', key }
    draft: { topic: -1, name: '', message: '' },
    openStations: [C.experience[0].key],
    term: { html: '', history: [], cursor: -1 }
  };
  const view = { mesh: null, sim: null, spy: null };

  /* ---------- Helpers ---------- */
  const $ = (selector, scope) => (scope || doc).querySelector(selector);
  const $$ = (selector, scope) => Array.from((scope || doc).querySelectorAll(selector));
  const L = (entry) => entry[state.lang];
  const fill = (template, vars) => template.replace(/\{(\w+)\}/g, (all, key) => (vars[key] != null ? vars[key] : all));
  const t = (key, vars) => {
    const text = UI[state.lang][key];
    return vars ? fill(text, vars) : text;
  };
  const store = {
    set(key, value) { try { localStorage.setItem(key, value); } catch (error) { /* storage blocked */ } }
  };

  const ICONS = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/>',
    terminal: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="m7.5 10 3 2.5-3 2.5M13 15h3.5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    play: '<path d="M7 5l11 7-11 7z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    prev: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>',
    print: '<path d="M7 8V4h10v4"/><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m4 7.5 8 6 8-6"/>',
    out: '<path d="M14 5h5v5M19 5l-8 8"/><path d="M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4"/>',
    read: '<path d="M5 4.5h10a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/>'
  };
  const icon = (name) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

  const tags = (list) => `<ul class="tags">${list.map((item) => `<li class="tag">${esc(item)}</li>`).join('')}</ul>`;
  const formatMonth = (value) => { const parts = value.split('-'); return parts[1] + '/' + parts[0]; };
  const period = (station) => formatMonth(station.startDate) + ' – ' + (station.endDate ? formatMonth(station.endDate) : t('present'));
  const pillarById = (id) => M.pillars.find((pillar) => pillar.id === id);
  const langName = (code) => (code === 'de' ? 'Deutsch' : 'English');
  const scheme = () => ($('meta[name="color-scheme"]').content === 'light' ? 'light' : 'dark');
  // "6 Arbeitsfelder · 8 Verbindungen": counted from the model, never typed by hand.
  const meshCount = () => M.pillars.length + ' ' + t('insHubs') + ' · ' + M.links.length + ' ' +
    (state.lang === 'en' ? t('insLinks').toLowerCase() : t('insLinks'));

  function logo(key) {
    const mark = M.logos[key];
    return `<span class="logo" data-plate="${mark.plate}"${mark.square ? ' data-square' : ''}>` +
      `<img src="${mark.src}" alt="${esc(mark.alt)}" width="${mark.w}" height="${mark.h}" decoding="async"></span>`;
  }

  let announceTimer = 0;
  function announce(text) {
    const node = $('#announcer');
    node.textContent = '';
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => { node.textContent = text; }, 60);
  }

  function replaceHash(id) {
    try { history.replaceState(null, '', '#' + id); } catch (error) { /* some file:// setups refuse; the hash is only cosmetic here */ }
  }

  /* ---------- Chrome: header, footer, labels of the static shell ---------- */
  function renderHeader() {
    const nav = C.nav[state.lang].map((item) => `<li><a href="#${item.key}" data-nav="${item.key}">${esc(item.label)}</a></li>`).join('');
    const langBtn = (code, label) => `<button class="seg-btn" type="button" data-lang="${code}" aria-pressed="${state.lang === code}" aria-label="${esc(label)}">${code.toUpperCase()}</button>`;
    $('[data-header]').innerHTML = `<div class="wrap hdr-in">
      <a class="brand" href="#studio" aria-label="${esc(t('brandHome'))}">
        <span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M7 10h18M16 10v13" stroke="var(--cyan)" stroke-width="3" stroke-linecap="square" fill="none"/><circle cx="24" cy="22" r="2.5" fill="var(--amber)"/></svg></span>
        <span class="brand-name">${esc(C.site.name)}</span>
      </a>
      <nav class="nav" aria-label="${esc(t('navLabel'))}"><ul>${nav}</ul></nav>
      <div class="tools">
        <button class="tool" type="button" data-open-palette aria-keyshortcuts="Control+K">${icon('search')}<span class="tool-text">${esc(t('search'))}</span><kbd class="kbd" aria-hidden="true">Ctrl K</kbd></button>
        <a class="tool" href="#terminal" data-term-focus aria-label="${esc(t('terminalJump'))}">${icon('terminal')}</a>
        <div class="seg" role="group" aria-label="${esc(t('langGroup'))}">${langBtn('de', t('langDe'))}${langBtn('en', t('langEn'))}</div>
        <button class="tool" type="button" data-theme-toggle></button>
      </div>
    </div>`;
    updateThemeButton();
  }

  function updateThemeButton() {
    const button = $('[data-theme-toggle]');
    if (!button) return;
    const dark = scheme() === 'dark';
    button.innerHTML = icon(dark ? 'sun' : 'moon');
    button.setAttribute('aria-label', t(dark ? 'themeToLight' : 'themeToDark'));
  }

  function renderFooter() {
    const social = C.site.social;
    $('[data-footer]').innerHTML = `<div class="wrap ftr-in">
      <div class="ftr-about">
        <p class="ftr-name">${esc(C.site.name)}</p>
        <p>${esc(L(C.site).jobTitle)}</p>
        <p class="ftr-note">${esc(t('footNote'))}</p>
      </div>
      <nav aria-labelledby="ftr-profiles">
        <h2 class="ftr-h" id="ftr-profiles">${esc(t('footProfiles'))}</h2>
        <ul class="ftr-list">
          <li><a href="${social.linkedin}" rel="noopener noreferrer">LinkedIn</a></li>
          <li><a href="${social.xing}" rel="noopener noreferrer">Xing</a></li>
          <li><a href="${social.github}" rel="noopener noreferrer">GitHub</a></li>
        </ul>
      </nav>
      <nav aria-labelledby="ftr-legal">
        <h2 class="ftr-h" id="ftr-legal">${esc(t('footLegal'))}</h2>
        <ul class="ftr-list">
          <li><a href="#impressum">${esc(t('imprint'))}</a></li>
          <li><a href="#datenschutz">${esc(t('privacy'))}</a></li>
        </ul>
      </nav>
    </div>`;
  }

  function applyStaticLabels() {
    $('[data-skip]').textContent = t('skip');
    $('#palette-title').textContent = t('palTitle');
    const input = $('#palette-input');
    input.placeholder = t('palPlaceholder');
    input.setAttribute('aria-label', t('palPlaceholder'));
    $('#palette-list').setAttribute('aria-label', t('palResults'));
    $('[data-palette-close]').textContent = t('palClose');
    $('[data-palette-hint]').textContent = t('palHint');
    $('[data-sheet-close]').setAttribute('aria-label', t('sheetClose'));
    doc.title = L(C.site).title;
    $('meta[name="description"]').content = L(C.site).description;
  }

  /* ---------- Section markup ---------- */
  const eyebrow = (number, text) => `<p class="eyebrow"><span class="eyebrow-num">0${number}</span><span>${esc(text)}</span></p>`;
  const head = (number, copy, id) => `<header class="section-head">${eyebrow(number, copy.eyebrow)}<h2 id="${id}">${esc(copy.title)}</h2><p>${esc(copy.text)}</p></header>`;

  function heroHtml() {
    const hero = L(C.hero);
    const hubs = M.pillars.map((pillar) => `<button class="hub" type="button" data-hub="${pillar.id}" aria-pressed="false"><span class="hub-full">${esc(L(pillar.label))}</span><span class="hub-short" aria-hidden="true">${esc(pillar.short)}</span></button>`).join('');
    return `<section class="hero wrap" id="studio" data-section="studio" aria-labelledby="hero-title">
      <div class="hero-copy">
        ${eyebrow(1, hero.eyebrow)}
        <h1 id="hero-title"><span>${esc(hero.title[0])}</span> <span>${esc(hero.title[1])}</span></h1>
        <p class="lede">${esc(hero.intro)}</p>
        <dl class="specs">${hero.specs.map((spec) => `<div><dt>${esc(spec.label)}</dt><dd>${esc(spec.value)}</dd></div>`).join('')}</dl>
        <div class="actions">
          <a class="btn btn-primary" href="#sandbox" data-sim-start="0">${icon('play')}<span>${esc(hero.ctaSandbox)}</span></a>
          <a class="btn" href="#praxis">${esc(hero.ctaCases)}</a>
          <a class="btn btn-quiet" href="#kontakt">${esc(hero.ctaContact)}</a>
        </div>
      </div>
      <div class="stage-col">
        <div class="stage" data-mesh role="group" aria-label="${esc(t('meshRegion'))}">
          <canvas aria-hidden="true"></canvas>
          <p class="stage-hud" data-mesh-hud aria-hidden="true"></p>
          <p class="stage-count" aria-hidden="true">${esc(meshCount())}</p>
          ${hubs}
        </div>
        <div class="stage-bar">
          <button class="btn btn-small" type="button" data-mesh-toggle></button>
          <p class="stage-hint" data-mesh-hint></p>
        </div>
      </div>
      <aside class="plate inspector" data-inspector aria-label="${esc(t('insTitle'))}"></aside>
    </section>`;
  }

  function sandboxHtml() {
    return `<section class="section band" id="sandbox" data-section="sandbox" aria-labelledby="sandbox-title">
      <div class="wrap">
        ${head(2, L(C.sections).sandbox, 'sandbox-title')}
        <div data-sim-root></div>
      </div>
    </section>`;
  }

  function praxisHtml() {
    const cards = C.projects.map((project, index) => {
      const data = L(project);
      const sim = M.sims.find((item) => item.slug === project.slug);
      const gateIndex = sim.stages.findIndex((stage) => stage.id === sim.fault.at);
      const flow = sim.stages.map((stage, i) => `<i${i === gateIndex ? ' data-kind="gate"' : ''}></i>`).join('');
      const first = sim.stages[0], last = sim.stages[sim.stages.length - 1];
      return `<li class="plate case" data-tilt>
        <p class="case-meta"><span class="case-num">0${index + 1}</span><span class="badge">${esc(data.category)}</span></p>
        <h3>${esc(data.title)}</h3>
        <p class="case-hook">${esc(data.hook)}</p>
        <div class="case-path" role="img" aria-label="${esc(t('caseFlow', { i: gateIndex + 1, from: L(first.label), to: L(last.label) }))}">
          <div class="case-flow">${flow}</div>
          <p class="case-ends"><span>${esc(L(first.label))}</span><span>${esc(L(last.label))}</span></p>
        </div>
        <p class="case-gate"><span class="case-gate-k">${esc(t('caseGate'))}</span><span>${esc(L(sim.stages[gateIndex].label))}</span></p>
        ${tags(data.technologies)}
        <div class="case-actions">
          <button class="btn btn-primary" type="button" data-open-case="${project.slug}" aria-label="${esc(t('caseRead') + ': ' + data.title)}">${icon('read')}<span>${esc(t('caseRead'))}</span></button>
          <a class="btn" href="#sandbox" data-sim-start="${index}" aria-label="${esc(t('caseRunShort') + ': ' + L(sim.name))}">${icon('play')}<span>${esc(t('caseRunShort'))}</span></a>
        </div>
      </li>`;
    }).join('');
    return `<section class="section" id="praxis" data-section="praxis" aria-labelledby="praxis-title">
      <div class="wrap">
        ${head(3, L(C.sections).praxis, 'praxis-title')}
        <ol class="cases">${cards}</ol>
      </div>
    </section>`;
  }

  function stationHtml(station) {
    const data = L(station);
    const open = state.openStations.indexOf(station.key) >= 0;
    return `<li class="station" id="station-${station.key}" data-station="${station.key}"${station.current ? ' data-current' : ''}>
      <div class="station-side">${logo(station.key)}</div>
      <div class="station-main">
        <p class="station-period">${esc(period(station))}</p>
        <h5>${esc(data.role)}</h5>
        <p class="station-org">${esc(data.company)}&nbsp;· ${esc(data.location)}</p>
        <details class="station-more"${open ? ' open' : ''}>
          <summary>${esc(t('stationMore'))}<span class="visually-hidden">: ${esc(data.company)}</span></summary>
          <div class="station-body">
            <p>${esc(data.summary)}</p>
            <ul class="bullets">${data.highlights.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
            ${tags(data.technologies)}
          </div>
        </details>
      </div>
    </li>`;
  }

  function terminalHtml() {
    return `<section class="term" id="terminal" aria-labelledby="term-title">
      <div class="term-bar">
        <span class="term-dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <h3 class="term-title" id="term-title">${esc(t('termTitle'))}</h3>
        <span class="term-host" aria-hidden="true">tedd@studio</span>
      </div>
      <div class="term-log" id="term-log" role="log" aria-label="${esc(t('termOut'))}" tabindex="0">${state.term.html}</div>
      <form class="term-line" data-term-form autocomplete="off">
        <label class="term-prompt" for="term-input"><span aria-hidden="true">tedd@studio<span class="term-prompt-path">:~</span>$</span><span class="visually-hidden">${esc(t('termInput'))}</span></label>
        <input class="term-input" id="term-input" type="text" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-describedby="term-hint">
      </form>
      <p class="term-hint" id="term-hint">${esc(t('termHint'))}</p>
      <div class="term-presets" role="group" aria-label="${esc(t('termPresets'))}">${PRESETS.map((command) => `<button class="chip chip-mono" type="button" data-term-run="${command}">${command}</button>`).join('')}</div>
    </section>`;
  }

  function trackHtml() {
    const bg = L(C.background);
    const site = C.site;
    const pair = (strong, rest) => `<li><strong>${esc(strong)}</strong><span>${esc(rest)}</span></li>`;
    return `<section class="section band" id="werdegang" data-section="werdegang" aria-labelledby="track-title">
      <div class="wrap">
        ${head(4, L(C.sections).track, 'track-title')}
        <div class="track">
          <div class="term-col">${terminalHtml()}</div>
          <article class="plate cv" id="cv" aria-labelledby="cv-name">
            <header class="cv-head">
              <div class="frame cv-portrait"><img src="${M.images.profile.src}" alt="${esc(bg.portraitAlt)}" width="${M.images.profile.w}" height="${M.images.profile.h}" decoding="async"></div>
              <div class="cv-id">
                <h3 class="cv-name" id="cv-name">${esc(site.name)}</h3>
                <p class="cv-job">${esc(L(site).jobTitle)}</p>
                <p class="cv-profile">${esc(bg.profile)}</p>
                <p class="print-only cv-contact">${esc(site.email)} · ${esc(site.domain)} · ${esc(site.social.linkedin)}</p>
                <button class="btn btn-small" type="button" data-print>${icon('print')}<span>${esc(t('cvPrint'))}</span></button>
              </div>
            </header>
            <section class="cv-sec" aria-labelledby="cv-stations">
              <h4 class="cv-h" id="cv-stations">${esc(bg.stations)}</h4>
              <ol class="stations">${C.experience.map(stationHtml).join('')}</ol>
            </section>
            <section class="cv-sec" aria-labelledby="cv-bg">
              <h4 class="cv-h" id="cv-bg">${esc(bg.title)}</h4>
              ${bg.story.map((text) => `<p>${esc(text)}</p>`).join('')}
              <div class="drk">
                <div class="frame"><img src="${M.images.drk.src}" alt="${esc(bg.drkAlt)}" width="${M.images.drk.w}" height="${M.images.drk.h}" decoding="async"></div>
                <div class="drk-body">
                  <h5>${esc(bg.drkTitle)}</h5>
                  <p>${esc(bg.drk)}</p>
                  <dl class="facts facts-row">${bg.drkFacts.map((fact) => `<div><dt>${esc(fact.label)}</dt><dd>${esc(fact.value)}</dd></div>`).join('')}</dl>
                </div>
              </div>
            </section>
            <div class="cv-cols">
              <section class="cv-sec" aria-labelledby="cv-edu">
                <h4 class="cv-h" id="cv-edu">${esc(bg.education)}</h4>
                <ul class="quals">${L(C.education).map((item) => pair(item.title, item.institution + ' · ' + item.date)).join('')}</ul>
              </section>
              <section class="cv-sec" aria-labelledby="cv-lang">
                <h4 class="cv-h" id="cv-lang">${esc(bg.languages)}</h4>
                <ul class="quals">${L(C.languages).map((item) => pair(item.name, item.level)).join('')}</ul>
              </section>
            </div>
            <section class="cv-sec print-only" aria-labelledby="cv-stack">
              <h4 class="cv-h" id="cv-stack">${esc(bg.stack)}</h4>
              <ul class="cv-stack">${L(C.skillClusters).map((cluster) => `<li><strong>${esc(cluster.title)}:</strong> ${esc(cluster.items.join(', '))}</li>`).join('')}</ul>
            </section>
          </article>
        </div>
      </div>
    </section>`;
  }

  function contactHtml() {
    const site = C.site;
    const profile = (label, href) => `<li><a class="btn" href="${href}" rel="noopener noreferrer">${icon('out')}<span>${label}</span></a></li>`;
    const topics = L(C.inquiryAreas).map((area, index) => `<button class="chip" type="button" data-draft-topic="${index}" aria-pressed="false">${esc(area.title)}</button>`).join('');
    return `<section class="section" id="kontakt" data-section="kontakt" aria-labelledby="contact-title">
      <div class="wrap contact">
        <div class="contact-main">
          ${head(5, L(C.sections).contact, 'contact-title')}
          <div class="mail-row">
            <a class="mail" href="mailto:${site.email}">${esc(site.email)}</a>
            <button class="btn btn-small" type="button" data-copy-mail>${icon('copy')}<span data-copy-label>${esc(t('copyEmail'))}</span></button>
          </div>
          <ul class="profiles">${profile('LinkedIn', site.social.linkedin)}${profile('Xing', site.social.xing)}${profile('GitHub', site.social.github)}</ul>
        </div>
        <form class="plate draft" data-draft novalidate aria-labelledby="draft-title">
          <div class="draft-head">
            <h3 id="draft-title">${esc(t('draftTitle'))}</h3>
            <p>${esc(t('draftNote'))}</p>
          </div>
          <fieldset class="draft-topics">
            <legend class="field-label">${esc(t('draftTopic'))}</legend>
            <div class="chips">${topics}</div>
          </fieldset>
          <div class="field"><label for="draft-name">${esc(t('draftName'))}</label><input id="draft-name" name="name" type="text" autocomplete="name"></div>
          <div class="field"><label for="draft-message">${esc(t('draftMessage'))}</label><textarea id="draft-message" name="message" rows="4"></textarea></div>
          <div class="preview">
            <h4>${esc(t('draftPreview'))}</h4>
            <dl>
              <div><dt>${esc(t('draftTo'))}</dt><dd>${esc(site.email)}</dd></div>
              <div><dt>${esc(t('draftSubjectLabel'))}</dt><dd data-draft-subject></dd></div>
            </dl>
            <p class="preview-body" data-draft-body></p>
          </div>
          <div class="form-foot">
            <a class="btn btn-primary" href="mailto:${site.email}" data-draft-open>${icon('mail')}<span>${esc(t('draftOpen'))}</span></a>
            <button class="btn btn-quiet" type="button" data-draft-clear>${esc(t('draftClear'))}</button>
          </div>
        </form>
      </div>
    </section>`;
  }

  /* ---------- Mesh inspector ---------- */
  // Where a work area is documented: the case study or station a link is based
  // on, plus every station and case that names one of the area's tools.
  function pillarEvidence(pillar) {
    const touching = M.links.filter((link) => link.from === pillar.id || link.to === pillar.id);
    const slugs = touching.map((link) => link.basis.project).filter(Boolean);
    const keys = touching.map((link) => link.basis.station).filter(Boolean);
    if (pillar.match) {
      // Whole terms only, so a short one such as "CI" does not hit inside another word.
      const pattern = new RegExp('(?:^|[^A-Za-z])(?:' + pillar.match + ')(?:$|[^A-Za-z])', 'i');
      const named = (entry) => ['de', 'en'].some((lang) => entry[lang].technologies.some((text) => pattern.test(text)));
      C.projects.forEach((project) => { if (named(project)) slugs.push(project.slug); });
      C.experience.forEach((station) => { if (named(station)) keys.push(station.key); });
    }
    return {
      projects: C.projects.filter((project) => slugs.indexOf(project.slug) >= 0),
      stations: C.experience.filter((station) => keys.indexOf(station.key) >= 0)
    };
  }

  function renderInspector() {
    const box = $('[data-inspector]');
    if (!box) return;
    const id = state.hub || state.hover;
    if (!id) {
      box.innerHTML = `<div class="ins-top"><h2 class="ins-title">${esc(t('insTitle'))}</h2><span class="badge">${esc(meshCount())}</span></div>
        <p>${esc(t('insHint'))}</p>
        <ul class="ins-legend">
          <li><span class="ins-key ins-key-hub" aria-hidden="true"></span><span>${esc(t('insLegendHub'))}</span></li>
          <li><span class="ins-key ins-key-sat" aria-hidden="true"></span><span>${esc(t('insLegendSat'))}</span></li>
          <li><span class="ins-key ins-key-link" aria-hidden="true"></span><span>${esc(t('insLegendLink'))}</span></li>
        </ul>`;
      return;
    }
    const pillar = pillarById(id);
    const pinned = state.hub === id;
    const cluster = L(C.skillClusters)[pillar.cluster];
    let html = `<div class="ins-top"><h2 class="ins-title">${esc(L(pillar.label))}</h2>` +
      (pinned
        ? `<button class="btn btn-small btn-quiet" type="button" data-ins-clear>${esc(t('insClear'))}</button>`
        : `<span class="badge badge-cyan">${esc(t('insPreview'))}</span>`) +
      `</div><p>${esc(cluster.description)}</p>
      <div><h3 class="ins-h">${esc(t('insTools'))}</h3>${tags(pillar.techs)}</div>`;
    // The preview stays compact; links and evidence appear once a node is pinned.
    if (pinned) {
      const links = M.links.filter((link) => link.from === id || link.to === id).map((link) => {
        const outgoing = link.from === id;
        const other = pillarById(outgoing ? link.to : link.from);
        return `<li><span class="ins-dir">${esc(t(outgoing ? 'linkOut' : 'linkIn', { name: L(other.label) }))}</span><p>${esc(L(link.label))}</p></li>`;
      }).join('');
      const evidence = pillarEvidence(pillar);
      const chips = evidence.projects.map((project) => `<a class="chip" href="#case/${project.slug}">${esc(L(project).title)}</a>`)
        .concat(evidence.stations.map((station) => `<a class="chip" href="#station-${station.key}">${esc(L(station).company)}</a>`));
      html += `<div><h3 class="ins-h">${esc(t('insLinks'))}</h3><ul class="ins-list">${links}</ul></div>
        <div><h3 class="ins-h">${esc(t('insWhere'))}</h3><div class="chips">${chips.length ? chips.join('') : `<span class="badge">${esc(t('srcProfile'))}</span>`}</div></div>`;
    }
    box.innerHTML = html;
  }

  function onMeshState(status) {
    const button = $('[data-mesh-toggle]');
    const hint = $('[data-mesh-hint]');
    if (!button || !hint) return;
    button.hidden = status.reduced;
    button.innerHTML = icon(status.playing ? 'pause' : 'play') + `<span>${esc(t(status.playing ? 'meshPause' : 'meshPlay'))}</span>`;
    hint.textContent = t(status.reduced ? 'meshStatic' : 'meshHint');
  }

  /* ---------- Sandbox ---------- */
  function startSim(index) {
    if (!view.sim || !M.sims[index]) return;
    closeSheet();
    state.simCase = index;
    view.sim.setCase(index, true);
    view.sim.reset(true);
    replaceHash('sandbox');
    // Focus and run start wait until the sandbox has arrived: the first stage
    // is then seen from its beginning, and neither the focus change nor the
    // run's own updates can stall the scroll on the way there.
    const target = $('.sim-body') || $('#sandbox');
    const run = () => {
      if (!view.sim || view.sim.caseIndex !== index) return;
      $('[data-sim="play"]').focus({ preventScroll: true });
      view.sim.play();
    };
    const distance = target.getBoundingClientRect().top - parseFloat(getComputedStyle(root).scrollPaddingTop || '0');
    if (Math.abs(distance) < 4) run();
    else arrive(target, run);
  }

  /* ---------- Sheet: case reader and legal texts ---------- */
  function caseSheetHtml(slug) {
    const count = C.projects.length;
    const index = C.projects.findIndex((project) => project.slug === slug);
    const project = C.projects[index];
    const data = L(project);
    const labels = L(C.caseLabels);
    const prev = C.projects[(index + count - 1) % count];
    const next = C.projects[(index + 1) % count];
    const section = (label, inner) => `<section class="reader-sec"><h3>${esc(label)}</h3><div>${inner}</div></section>`;
    const text = (value) => `<p>${esc(value)}</p>`;
    const list = (tag, cls, items) => `<${tag} class="${cls}">${items.map((item) => `<li>${esc(item)}</li>`).join('')}</${tag}>`;
    return `<article class="reader">
      <header class="reader-head">
        <p class="reader-meta"><span class="badge badge-cyan">0${index + 1} / 0${count}</span><span class="badge">${esc(data.category)}</span><span class="badge badge-amber">${esc(t('caseAnon'))}</span></p>
        <h2 id="sheet-title">${esc(data.title)}</h2>
        <p class="lede">${esc(data.hook)}</p>
        ${tags(data.technologies)}
      </header>
      ${section(labels.problem, text(data.problem))}
      ${section(labels.context, text(data.context))}
      ${section(labels.role, text(data.role))}
      ${section(labels.constraints, list('ul', 'bullets', data.constraints))}
      ${section(labels.approach, list('ol', 'steps', data.approach))}
      ${section(labels.solution, text(data.solution))}
      ${section(labels.result, text(data.result) + `<p class="impact"><strong>${esc(labels.impact)}</strong> ${esc(data.impact)}</p>`)}
      ${section(labels.lessons, list('ul', 'bullets', data.lessons))}
      <p class="note"><strong>${esc(labels.confidential)}:</strong> ${esc(data.confidentialNote)}</p>
      <footer class="reader-foot">
        <a class="btn btn-primary" href="#sandbox" data-sim-start="${index}">${icon('play')}<span>${esc(t('caseRun'))}</span></a>
        <a class="btn" href="#case/${prev.slug}" aria-label="${esc(t('casePrev') + ': ' + L(prev).title)}">${icon('prev')}<span>${esc(t('casePrev'))}</span></a>
        <a class="btn" href="#case/${next.slug}" aria-label="${esc(t('caseNext') + ': ' + L(next).title)}"><span>${esc(t('caseNext'))}</span>${icon('next')}</a>
      </footer>
    </article>`;
  }

  function legalSheetHtml(key) {
    const data = L(C.legal[key]);
    const mail = C.site.email;
    // The legal wording is rendered as stored: line breaks kept, the address linked.
    const rich = (text) => esc(text).replace(/&lt;(\/?)code&gt;/g, '<$1code>').replace(/\n/g, '<br>').split(mail).join(`<a href="mailto:${mail}">${mail}</a>`);
    return `<article class="legal">
      <h2 id="sheet-title">${esc(data.title)}</h2>
      <p class="lede">${esc(data.description)}</p>
      <p class="note">${esc(t('legalNote'))}</p>
      ${data.blocks.map((block) => (block.h ? `<h3>${esc(block.h)}</h3>` : `<p>${rich(block.p)}</p>`)).join('')}
    </article>`;
  }

  function renderSheet() {
    const spec = state.sheet;
    if (!spec) return;
    const isCase = spec.type === 'case';
    $('[data-sheet-kicker]').textContent = t(isCase ? 'sheetCase' : 'footLegal');
    $('[data-sheet-body]').innerHTML = isCase ? caseSheetHtml(spec.slug) : legalSheetHtml(spec.key);
  }

  function showSheet(spec) {
    const dialog = $('#sheet');
    state.sheet = spec;
    renderSheet();
    if (!dialog.open) dialog.showModal();
    const body = $('[data-sheet-body]');
    body.scrollTop = 0;
    body.focus({ preventScroll: true });
  }

  function closeSheet() {
    const dialog = $('#sheet');
    if (dialog.open) dialog.close();
  }

  function openCase(slug) { go('case/' + slug); }

  /* ---------- Routing ----------
   * Sections are plain anchors. Only the sheet has routes of its own:
   * #case/<slug>, #impressum, #datenschutz (and the English aliases). */
  function parseHash() {
    let hash = location.hash.replace(/^#\/?/, '');
    try { hash = decodeURIComponent(hash); } catch (error) { /* keep the raw text */ }
    const match = /^case\/([\w-]+)$/.exec(hash);
    if (match && C.projects.some((project) => project.slug === match[1])) return { sheet: { type: 'case', slug: match[1] } };
    if (LEGAL[hash]) return { sheet: { type: 'legal', key: LEGAL[hash] } };
    return { id: hash };
  }

  function route(initial) {
    const target = parseHash();
    if (target.sheet) { showSheet(target.sheet); return; }
    closeSheet();
    const station = /^station-([\w-]+)$/.exec(target.id);
    if (station) {
      revealStation(station[1]);
      // Opening the details moves the layout under the browser's own jump.
      const entry = doc.getElementById(target.id);
      if (entry && !initial) arrive(entry);
    }
    if (initial && target.id) {
      // The sections did not exist when the browser first looked for the anchor.
      const node = doc.getElementById(target.id);
      if (node) node.scrollIntoView({ behavior: 'instant' });
    }
  }

  // Scrolls to a target and makes sure it gets there: a layout change or a
  // focus move on the way can stall a smooth scroll short of its target. The
  // final position is therefore set once more, without animation, when the
  // scroll ends (or after a timeout, for browsers without scrollend).
  function arrive(node, done) {
    let settled = false;
    const settle = () => {
      if (settled) return;
      settled = true;
      doc.removeEventListener('scrollend', settle);
      node.scrollIntoView({ block: 'start', behavior: 'instant' });
      if (done) done();
    };
    doc.addEventListener('scrollend', settle);
    setTimeout(settle, 1200);
    node.scrollIntoView({ block: 'start' });
  }

  // Navigates to an anchor or sheet route, also when the hash is already set.
  function go(id) {
    if (location.hash === '#' + id) {
      const node = doc.getElementById(id);
      if (node) node.scrollIntoView();
      route(false);
    } else {
      location.hash = id;
    }
  }

  function revealStation(key) {
    const node = doc.getElementById('station-' + key);
    if (!node) return;
    const more = $('.station-more', node);
    if (more) more.open = true;
    node.setAttribute('data-flash', '');
    setTimeout(() => node.removeAttribute('data-flash'), 1700);
  }

  function setSection(id) {
    state.section = id;
    $$('[data-nav]').forEach((link) => {
      if (link.getAttribute('data-nav') === id) {
        link.setAttribute('aria-current', 'location');
        const nav = link.closest('.nav');
        if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = link.offsetLeft - 16;
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function initSpy() {
    // A thin band a little above the middle of the viewport decides which
    // section counts as current.
    view.spy = new IntersectionObserver((entries) => {
      // The footer counts as the last section, so the end of the page is never left unmarked.
      entries.forEach((entry) => { if (entry.isIntersecting) setSection(entry.target.getAttribute('data-section') || 'kontakt'); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    $$('[data-section], [data-footer]').forEach((node) => view.spy.observe(node));
  }

  /* ---------- Terminal ---------- */
  const block = (command, html) => `<div class="t-out"><p class="t-cmd"><span class="t-ps" aria-hidden="true">$ </span>${esc(command)}</p>${html}</div>`;

  function whoamiHtml() {
    const now = C.experience[0], data = L(now);
    const languages = L(C.languages).map((item) => `${item.name} (${item.level})`).join(', ');
    return `<p class="t-head">${esc(C.site.name)}</p><p>${esc(L(C.site).jobTitle)}</p>
      <p class="t-gap">${esc(L(C.background).profile)}</p>
      <dl class="t-dl t-gap">
        <dt>${esc(L(C.hero).specs[0].label)}</dt><dd>${esc(data.role)} · ${esc(data.company)} · ${esc(data.location)} (${esc(period(now))})</dd>
        <dt>${esc(L(C.background).languages)}</dt><dd>${esc(languages)}</dd>
      </dl>`;
  }

  const COMMANDS = {
    help: {
      hint: 'hHelp',
      run() {
        return `<dl class="t-dl">${Object.keys(COMMANDS).map((name) => `<dt>${esc(COMMANDS[name].usage || name)}</dt><dd>${esc(t(COMMANDS[name].hint))}</dd>`).join('')}</dl>`;
      }
    },
    whoami: { hint: 'hWhoami', run: whoamiHtml },
    stack: {
      hint: 'hStack',
      run() {
        return L(C.skillClusters).map((cluster, i) => `<div${i ? ' class="t-gap"' : ''}><p class="t-head">${esc(cluster.title)}</p><p>${esc(cluster.items.join(' · '))}</p></div>`).join('');
      }
    },
    cases: {
      hint: 'hCases',
      run() {
        return `<dl class="t-dl">${C.projects.map((project, i) => `<dt>${i + 1}</dt><dd>${esc(L(project).title)} <span class="t-dim">· ${esc(L(project).category)}</span></dd>`).join('')}</dl>
          <p class="t-dim t-gap">${esc(COMMANDS.open.usage + ': ' + t('hOpen') + ' · ' + COMMANDS.sim.usage + ': ' + t('hSim'))}</p>`;
      }
    },
    open: {
      hint: 'hOpen', usage: 'open <1|2|3>', args: ['1', '2', '3'],
      run(args) {
        const project = C.projects[Number(args[0]) - 1] || C.projects.find((item) => item.slug === args[0]);
        if (!project) return `<p class="t-warn">${esc(t('termUsage', { usage: COMMANDS.open.usage }))}</p>`;
        setTimeout(() => openCase(project.slug), 0);
        return `<p>${esc(t('termOpened', { name: L(project).title }))}</p>`;
      }
    },
    sim: {
      hint: 'hSim', usage: 'sim <1|2|3>', args: ['1', '2', '3'],
      run(args) {
        const index = Number(args[0]) - 1;
        if (!M.sims[index]) return `<p class="t-warn">${esc(t('termUsage', { usage: COMMANDS.sim.usage }))}</p>`;
        setTimeout(() => startSim(index), 0);
        return `<p>${esc(t('termSimStart', { name: L(M.sims[index].name) }))}</p>`;
      }
    },
    career: {
      hint: 'hCareer', usage: 'career [filter]',
      run(args) {
        const query = args.join(' ').toLowerCase();
        const stations = C.experience.filter((station) => {
          if (!query) return true;
          const data = L(station);
          return [data.role, data.company, data.location, data.summary].concat(data.highlights, data.technologies).join(' ').toLowerCase().indexOf(query) >= 0;
        });
        if (!stations.length) return `<p class="t-warn">${esc(t('termNoMatch', { q: args.join(' ') }))}</p>`;
        return stations.map((station, i) => {
          const data = L(station);
          return `<div${i ? ' class="t-gap"' : ''}><p class="t-head">${esc(period(station))} · ${esc(data.role)}</p><p>${esc(data.company)} · ${esc(data.location)}</p><p class="t-dim">${esc(data.technologies.join(', '))}</p></div>`;
        }).join('');
      }
    },
    contact: {
      hint: 'hContact',
      run() {
        const site = C.site;
        const link = (href) => `<a href="${href}" rel="noopener noreferrer">${esc(href.replace(/^https:\/\/(www\.)?/, ''))}</a>`;
        return `<dl class="t-dl">
          <dt>${esc(t('termEmail'))}</dt><dd><a href="mailto:${site.email}">${esc(site.email)}</a></dd>
          <dt>LinkedIn</dt><dd>${link(site.social.linkedin)}</dd>
          <dt>Xing</dt><dd>${link(site.social.xing)}</dd>
          <dt>GitHub</dt><dd>${link(site.social.github)}</dd>
        </dl>`;
      }
    },
    theme: {
      hint: 'hTheme', usage: 'theme [dark|light]', args: ['dark', 'light'],
      run(args) {
        const value = args[0] === 'dark' || args[0] === 'light' ? args[0] : args[0] ? null : (scheme() === 'dark' ? 'light' : 'dark');
        if (!value) return `<p class="t-warn">${esc(t('termUsage', { usage: COMMANDS.theme.usage }))}</p>`;
        setTheme(value);
        return `<p>${esc(t('termThemeSet', { v: value }))}</p>`;
      }
    },
    lang: {
      hint: 'hLang', usage: 'lang [de|en]', args: ['de', 'en'],
      run(args) {
        const value = args[0] === 'de' || args[0] === 'en' ? args[0] : args[0] ? null : (state.lang === 'de' ? 'en' : 'de');
        if (!value) return `<p class="t-warn">${esc(t('termUsage', { usage: COMMANDS.lang.usage }))}</p>`;
        setLang(value, 'term');
        return `<p>${esc(t('termLangSet', { v: langName(value) }))}</p>`;
      }
    },
    print: {
      hint: 'hPrint',
      run() {
        setTimeout(() => window.print(), 50);
        return `<p>${esc(t('termPrint'))}</p>`;
      }
    },
    clear: { hint: 'hClear', run() { return ''; } }
  };

  function distance(a, b) {
    const row = [];
    for (let j = 0; j <= b.length; j++) row[j] = j;
    for (let i = 1; i <= a.length; i++) {
      let prev = row[0];
      row[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const keep = row[j];
        row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = keep;
      }
    }
    return row[b.length];
  }

  function termPrint(html) {
    const log = $('#term-log');
    if (!log) return;
    log.insertAdjacentHTML('beforeend', html);
    // Show the start of the new output; long output then reads top down.
    log.scrollTop = Math.max(0, log.lastElementChild.offsetTop - log.offsetTop - 8);
  }

  function termRun(raw) {
    const text = raw.trim();
    if (!text) return;
    const parts = text.split(/\s+/);
    const name = parts[0].toLowerCase();
    const history = state.term.history;
    if (history[history.length - 1] !== text) history.push(text);
    state.term.cursor = -1;
    if (name === 'clear') { $('#term-log').innerHTML = ''; return; }
    let html;
    if (Object.prototype.hasOwnProperty.call(COMMANDS, name)) {
      html = COMMANDS[name].run(parts.slice(1));
    } else {
      const best = Object.keys(COMMANDS).map((item) => ({ item: item, d: distance(name, item) })).sort((a, b) => a.d - b.d)[0];
      html = `<p class="t-warn">${esc(t('termUnknown', { cmd: parts[0] }))}</p>` +
        (best.d <= 2 ? `<p>${esc(t('termDidYouMean', { s: best.item }))}</p>` : '') +
        `<p class="t-dim">${esc(t('termTryHelp'))}</p>`;
    }
    // `lang` re-renders the page first; termPrint looks the log up again.
    termPrint(block(text, html));
  }

  function termComplete(input) {
    const value = input.value.replace(/^\s+/, '');
    if (!value) return false;
    const parts = value.split(/\s+/);
    let options, prefix = '';
    if (parts.length === 1) {
      options = Object.keys(COMMANDS).filter((name) => name.indexOf(parts[0].toLowerCase()) === 0);
    } else {
      const name = parts[0].toLowerCase();
      const command = Object.prototype.hasOwnProperty.call(COMMANDS, name) ? COMMANDS[name] : null;
      if (!command || !command.args || parts.length > 2) return false;
      prefix = name + ' ';
      options = command.args.filter((arg) => arg.indexOf(parts[1].toLowerCase()) === 0);
    }
    if (!options.length) return false;
    if (options.length === 1) {
      input.value = prefix + options[0] + (!prefix && COMMANDS[options[0]].args ? ' ' : '');
    } else {
      termPrint(`<div class="t-out"><p class="t-dim">${esc(t('termCompletions', { list: options.join('  ') }))}</p></div>`);
    }
    return true;
  }

  function termKey(event) {
    const input = event.target;
    const history = state.term.history;
    if (event.key === 'Tab' && !event.shiftKey && !event.altKey && !event.ctrlKey) {
      // Tab only completes when there is something to complete; otherwise it
      // moves focus on as usual, so the terminal is no keyboard trap.
      if (termComplete(input)) event.preventDefault();
    } else if (event.key === 'ArrowUp' && history.length) {
      event.preventDefault();
      state.term.cursor = state.term.cursor < 0 ? history.length - 1 : Math.max(0, state.term.cursor - 1);
      input.value = history[state.term.cursor];
    } else if (event.key === 'ArrowDown' && state.term.cursor >= 0) {
      event.preventDefault();
      state.term.cursor += 1;
      if (state.term.cursor >= history.length) { state.term.cursor = -1; input.value = ''; }
      else input.value = history[state.term.cursor];
    }
  }

  function focusTerminal() {
    const input = $('#term-input');
    if (!input) return;
    $('#terminal').scrollIntoView({ block: 'nearest' });
    input.focus({ preventScroll: true });
  }

  /* ---------- Contact: inquiry draft ---------- */
  function updateDraft() {
    const form = $('[data-draft]');
    if (!form) return;
    const draft = state.draft;
    const topic = draft.topic >= 0 ? L(C.inquiryAreas)[draft.topic].title : '';
    const subject = topic ? t('draftSubjectTopic', { topic: topic }) : t('draftSubject');
    const body = [draft.message.trim(), draft.name.trim()].filter(Boolean).join('\n\n');
    $$('[data-draft-topic]', form).forEach((chip) => {
      chip.setAttribute('aria-pressed', Number(chip.getAttribute('data-draft-topic')) === draft.topic ? 'true' : 'false');
    });
    $('[data-draft-subject]', form).textContent = subject;
    const preview = $('[data-draft-body]', form);
    preview.textContent = body || t('draftEmpty');
    preview.toggleAttribute('data-empty', !body);
    $('[data-draft-open]', form).href = 'mailto:' + C.site.email + '?subject=' + encodeURIComponent(subject) + (body ? '&body=' + encodeURIComponent(body) : '');
  }

  function fillDraft() {
    const name = $('#draft-name'), message = $('#draft-message');
    if (!name || !message) return;
    name.value = state.draft.name;
    message.value = state.draft.message;
    updateDraft();
  }

  function copyEmail(button) {
    const mail = C.site.email;
    const label = button ? $('[data-copy-label]', button) : null;
    const done = (ok) => {
      const text = t(ok ? 'copied' : 'copyFailed');
      if (label) {
        label.textContent = text;
        setTimeout(() => { if (label.isConnected) label.textContent = t('copyEmail'); }, 2200);
      }
      announce(text);
    };
    const legacy = () => {
      const area = doc.createElement('textarea');
      area.value = mail;
      area.setAttribute('readonly', '');
      area.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0';
      doc.body.appendChild(area);
      area.select();
      let ok = false;
      try { ok = doc.execCommand('copy'); } catch (error) { ok = false; }
      area.remove();
      if (button && button.isConnected) button.focus({ preventScroll: true });
      done(ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(mail).then(() => done(true), legacy);
    else legacy();
  }

  /* ---------- Theme and language ---------- */
  function setTheme(value) {
    $('meta[name="color-scheme"]').content = value;
    store.set('v5_scheme', value);
    updateThemeButton();
    if (view.mesh) view.mesh.refreshTheme();
  }

  function setLang(value, origin) {
    if (value === state.lang) return;
    const anchor = $('[data-section="' + state.section + '"]');
    const before = anchor ? anchor.getBoundingClientRect().top : 0;
    snapshot();
    state.lang = value;
    root.lang = value;
    store.set('v5_lang', value);
    render();
    // Keep the reader in the section they were in.
    const after = $('[data-section="' + state.section + '"]');
    if (after) window.scrollBy({ top: after.getBoundingClientRect().top - before, behavior: 'instant' });
    if (origin === 'term') $('#term-input').focus({ preventScroll: true });
    else if (origin === 'header') $('[data-lang="' + value + '"]').focus({ preventScroll: true });
    announce(t('langChanged'));
  }

  // Carries what the reader has opened or typed across a re-render.
  function snapshot() {
    const log = $('#term-log');
    if (log) state.term.html = log.innerHTML;
    const stations = $$('[data-station]');
    if (stations.length) {
      state.openStations = stations.filter((node) => { const more = $('.station-more', node); return more && more.open; })
        .map((node) => node.getAttribute('data-station'));
    }
    if (view.sim && view.sim.snapshot) state.simSnap = view.sim.snapshot();
  }

  /* ---------- Render ---------- */
  function destroyView() {
    if (view.mesh) view.mesh.destroy();
    if (view.sim) view.sim.destroy();
    if (view.spy) view.spy.disconnect();
    view.mesh = view.sim = view.spy = null;
    state.hover = null;
  }

  function mount() {
    view.mesh = new V5.Mesh($('[data-mesh]'), {
      pillars: M.pillars,
      links: M.links,
      labels: { hudStatic: t('hudStatic'), hudPaused: t('hudPaused') },
      onSelect(id) {
        state.hub = id;
        renderInspector();
        announce(id ? t('insSelected', { name: L(pillarById(id).label) }) : t('insCleared'));
      },
      onHover(id) {
        state.hover = id;
        if (!state.hub) renderInspector();
      },
      onState: onMeshState
    });
    if (state.hub) view.mesh.select(state.hub, false);
    if (!state.meshPlaying) view.mesh.setPlaying(false);
    renderInspector();

    view.sim = new V5.Sim($('[data-sim-root]'), {
      sims: M.sims,
      projects: C.projects,
      locale: state.lang,
      t: (key) => UI[state.lang][key],
      fieldLabels: L(C.caseLabels),
      caseIndex: state.simCase,
      onCase(index) { state.simCase = index; }
    });
    if (state.simSnap && view.sim.restore) {
      view.sim.restore(state.simSnap);
      state.simSnap = null;
    }

    const log = $('#term-log');
    log.scrollTop = log.scrollHeight;
    fillDraft();
    initSpy();
  }

  function render() {
    destroyView();
    if (!state.term.html) {
      state.term.html = `<div class="t-out"><p class="t-dim">${esc(t('termWelcome'))}</p></div>` + block('whoami', whoamiHtml());
    }
    renderHeader();
    renderFooter();
    applyStaticLabels();
    $('#main').innerHTML = heroHtml() + sandboxHtml() + praxisHtml() + trackHtml() + contactHtml();
    mount();
    setSection(state.section);
    if (state.sheet) renderSheet();
  }

  /* ---------- Command palette ---------- */
  const pal = { items: [], shown: [], index: 0 };

  function paletteItems() {
    const items = [];
    const add = (group, label, sub, run) => items.push({ group: group, label: label, sub: sub, run: run, hay: (label + ' ' + sub + ' ' + t(group)).toLowerCase() });
    C.nav[state.lang].forEach((item) => add('gPages', item.label, '#' + item.key, () => go(item.key)));
    add('gPages', t('termTitle'), '#terminal', focusTerminal);
    C.projects.forEach((project) => add('gCases', L(project).title, L(project).category, () => openCase(project.slug)));
    C.experience.forEach((station) => add('gStations', L(station).role + ' · ' + L(station).company, period(station), () => go('station-' + station.key)));
    M.sims.forEach((sim, index) => add('gActions', t('aSim', { name: L(sim.name) }), 'sim ' + (index + 1), () => startSim(index)));
    add('gActions', t('aTheme'), 'theme', () => setTheme(scheme() === 'dark' ? 'light' : 'dark'));
    add('gActions', t('aLang'), 'lang', () => setLang(state.lang === 'de' ? 'en' : 'de', 'palette'));
    add('gActions', t('aPrint'), 'print', () => window.print());
    add('gActions', t('aCopy'), C.site.email, () => copyEmail($('[data-copy-mail]')));
    add('gActions', t('imprint'), '#impressum', () => go('impressum'));
    add('gActions', t('privacy'), '#datenschutz', () => go('datenschutz'));
    return items;
  }

  function paletteMark() {
    const input = $('#palette-input');
    $$('#palette-list [role="option"]').forEach((option, i) => {
      const on = i === pal.index;
      option.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) option.scrollIntoView({ block: 'nearest' });
    });
    if (pal.shown.length) input.setAttribute('aria-activedescendant', 'pal-opt-' + pal.index);
    else input.removeAttribute('aria-activedescendant');
  }

  function paletteRender() {
    const input = $('#palette-input'), list = $('#palette-list'), empty = $('[data-palette-empty]');
    const tokens = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    pal.shown = pal.items.filter((item) => tokens.every((token) => item.hay.indexOf(token) >= 0));
    pal.index = 0;
    let html = '', group = null;
    pal.shown.forEach((item, i) => {
      if (item.group !== group) {
        if (group) html += '</ul></li>';
        group = item.group;
        html += `<li class="pal-group" role="group" aria-label="${esc(t(group))}"><p class="pal-glabel" aria-hidden="true">${esc(t(group))}</p><ul role="presentation">`;
      }
      html += `<li class="pal-opt" role="option" id="pal-opt-${i}" data-pal="${i}" aria-selected="false"><span class="pal-label">${esc(item.label)}</span><span class="pal-sub">${esc(item.sub)}</span></li>`;
    });
    if (group) html += '</ul></li>';
    list.innerHTML = html;
    list.hidden = !pal.shown.length;
    empty.hidden = !!pal.shown.length;
    empty.textContent = t('palEmpty', { q: input.value.trim() });
    paletteMark();
  }

  function paletteRunAt(index) {
    const item = pal.shown[index];
    if (!item) return;
    $('#palette').close();
    item.run();
  }

  function paletteOpen() {
    const dialog = $('#palette');
    if (dialog.open) { dialog.close(); return; }
    closeSheet();
    pal.items = paletteItems();
    $('#palette-input').value = '';
    paletteRender();
    dialog.showModal();
  }

  function initPalette() {
    const dialog = $('#palette'), input = $('#palette-input'), list = $('#palette-list');
    input.addEventListener('input', paletteRender);
    input.addEventListener('keydown', (event) => {
      const count = pal.shown.length;
      if (event.key === 'Enter') { event.preventDefault(); paletteRunAt(pal.index); return; }
      if (!count) return;
      if (event.key === 'ArrowDown') pal.index = (pal.index + 1) % count;
      else if (event.key === 'ArrowUp') pal.index = (pal.index - 1 + count) % count;
      else if (event.key === 'Home') pal.index = 0;
      else if (event.key === 'End') pal.index = count - 1;
      else return;
      event.preventDefault();
      paletteMark();
    });
    list.addEventListener('click', (event) => {
      const option = event.target.closest('[data-pal]');
      if (option) paletteRunAt(Number(option.getAttribute('data-pal')));
    });
    // Fallback for browsers without closedby="any": a click on the backdrop closes.
    [dialog, $('#sheet')].forEach((node) => {
      node.addEventListener('click', (event) => { if (event.target === node) node.close(); });
    });
  }

  /* ---------- Pointer light and tilt on plates ---------- */
  function initCraft() {
    let lit = null;
    const clear = () => {
      if (!lit) return;
      lit.removeAttribute('data-lit');
      lit.style.removeProperty('--rx');
      lit.style.removeProperty('--ry');
      lit = null;
    };
    doc.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const plate = event.target instanceof Element ? event.target.closest('.plate') : null;
      if (plate !== lit) clear();
      if (!plate) return;
      lit = plate;
      const rect = plate.getBoundingClientRect();
      const x = event.clientX - rect.left, y = event.clientY - rect.top;
      plate.style.setProperty('--mx', x.toFixed(0) + 'px');
      plate.style.setProperty('--my', y.toFixed(0) + 'px');
      plate.setAttribute('data-lit', '');
      if (plate.hasAttribute('data-tilt')) {
        plate.style.setProperty('--rx', ((0.5 - y / rect.height) * 3).toFixed(2) + 'deg');
        plate.style.setProperty('--ry', ((x / rect.width - 0.5) * 3).toFixed(2) + 'deg');
      }
    }, { passive: true });
    root.addEventListener('pointerleave', clear);
  }

  /* ---------- Events ---------- */
  const ACTIONS = '[data-open-palette],[data-theme-toggle],[data-lang],[data-term-run],[data-term-focus],[data-print],[data-open-case],' +
    '[data-sim-start],[data-sheet-close],[data-copy-mail],[data-mesh-toggle],[data-ins-clear],[data-draft-topic],[data-draft-clear],[data-skip]';

  function onClick(event) {
    const el = event.target instanceof Element ? event.target.closest(ACTIONS) : null;
    if (!el) return;
    if (el.hasAttribute('data-open-palette')) paletteOpen();
    else if (el.hasAttribute('data-theme-toggle')) setTheme(scheme() === 'dark' ? 'light' : 'dark');
    else if (el.hasAttribute('data-lang')) setLang(el.getAttribute('data-lang'), 'header');
    else if (el.hasAttribute('data-term-run')) termRun(el.getAttribute('data-term-run'));
    else if (el.hasAttribute('data-term-focus')) setTimeout(() => { const input = $('#term-input'); if (input) input.focus({ preventScroll: true }); }, 0);
    else if (el.hasAttribute('data-print')) window.print();
    else if (el.hasAttribute('data-open-case')) openCase(el.getAttribute('data-open-case'));
    else if (el.hasAttribute('data-sim-start')) { event.preventDefault(); startSim(Number(el.getAttribute('data-sim-start'))); }
    else if (el.hasAttribute('data-sheet-close')) closeSheet();
    else if (el.hasAttribute('data-copy-mail')) copyEmail(el);
    else if (el.hasAttribute('data-mesh-toggle')) { state.meshPlaying = !state.meshPlaying; view.mesh.setPlaying(state.meshPlaying); }
    else if (el.hasAttribute('data-ins-clear')) {
      const hub = $('[data-hub="' + state.hub + '"]');
      view.mesh.select(null, true);
      if (hub) hub.focus({ preventScroll: true });
    }
    else if (el.hasAttribute('data-draft-topic')) {
      const index = Number(el.getAttribute('data-draft-topic'));
      state.draft.topic = state.draft.topic === index ? -1 : index;
      updateDraft();
    }
    else if (el.hasAttribute('data-draft-clear')) {
      state.draft = { topic: -1, name: '', message: '' };
      fillDraft();
      $('#draft-name').focus();
    }
    else if (el.hasAttribute('data-skip')) {
      event.preventDefault();
      const main = $('#main');
      main.scrollIntoView();
      main.focus({ preventScroll: true });
    }
  }

  function init() {
    render();
    initPalette();
    initCraft();

    doc.addEventListener('click', onClick);
    doc.addEventListener('submit', (event) => {
      const form = event.target;
      if (form.matches('[data-term-form]')) {
        event.preventDefault();
        const input = $('#term-input');
        const value = input.value;
        input.value = '';
        termRun(value);
      } else if (form.matches('[data-draft]')) {
        event.preventDefault();
      }
    });
    doc.addEventListener('input', (event) => {
      if (!(event.target instanceof Element) || !event.target.closest('[data-draft]')) return;
      state.draft.name = $('#draft-name').value;
      state.draft.message = $('#draft-message').value;
      updateDraft();
    });
    doc.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        paletteOpen();
      } else if (event.target instanceof Element && event.target.id === 'term-input') {
        termKey(event);
      }
    });

    // Closing the sheet by Esc, backdrop or button puts the address back on
    // the section the reader is in.
    $('#sheet').addEventListener('close', () => {
      state.sheet = null;
      if (parseHash().sheet) replaceHash(state.section);
    });

    // Print: the CV shows every station in full, whatever is collapsed on screen.
    let reopened = [];
    window.addEventListener('beforeprint', () => {
      reopened = $$('.station-more:not([open])');
      reopened.forEach((node) => { node.open = true; });
    });
    window.addEventListener('afterprint', () => {
      reopened.forEach((node) => { node.open = false; });
      reopened = [];
    });

    window.addEventListener('hashchange', () => route(false));
    route(true);
  }

  init();
})();
