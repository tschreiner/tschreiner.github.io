/*
 * Page shell: language, colour scheme, command palette, contact draft,
 * legal texts and printing.
 *
 * German is authored in the markup and harvested from there; English lives in
 * i18n.js (interface, lab) and content.js (career and legal texts). The page
 * works without this file. Controls that need it ship with the hidden
 * attribute and are revealed here.
 *
 * Classic script, loaded last.
 */
(function (root) {
  'use strict';

  var doc = root.document;
  var html = doc.documentElement;
  var I = root.V8I18n;
  var Lab = root.V8Lab;
  if (!I) { html.removeAttribute('data-i18n-pending'); return; }

  var NAME_MIN = 2;
  var MESSAGE_MIN = 20;
  var NAV = [['nav.services', 'leistungen'], ['nav.lab', 'lab'], ['nav.cases', 'praxis'], ['nav.career', 'werdegang'], ['nav.contact', 'kontakt']];
  var LEGAL = [['legal.imprint.title', 'impressum'], ['legal.privacy.title', 'datenschutz']];
  var STRATEGIES = ['rolling', 'bluegreen', 'canary'];

  /* English counterparts of the verified career and legal content. */
  var Content = root.V8Content || { en: {}, html: { en: {} } };
  Object.keys(Content.en).forEach(function (key) { I.staticEn[key] = Content.en[key]; });
  var htmlDe = {};
  var htmlShown = {};

  function $(id) { return doc.getElementById(id); }
  function all(sel, scope) { return Array.prototype.slice.call((scope || doc).querySelectorAll(sel)); }

  /* The contact address has one source: the plain link in the markup. */
  var directLink = doc.querySelector('a.mail-link');
  var MAIL_HREF = directLink ? directLink.getAttribute('href').split('?')[0] : '';
  var ADDRESS = MAIL_HREF.replace(/^mailto:/, '');

  function store(key, value) {
    try { root.localStorage.setItem(key, value); } catch (err) { /* storage blocked: the choice lasts for this page view */ }
  }

  function reducedMotion() {
    return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* ---------------------------------------------------------------- */
  /* Language                                                          */
  /* ---------------------------------------------------------------- */

  function attrPairs(node) {
    return node.getAttribute('data-i18n-attr').split(';').map(function (pair) {
      var at = pair.indexOf(':');
      return [pair.slice(0, at).trim(), pair.slice(at + 1).trim()];
    });
  }

  /* German is the source: read it once from the markup. */
  function harvest() {
    all('[data-i18n]').forEach(function (node) {
      var key = node.getAttribute('data-i18n');
      if (I.staticDe[key] == null) { I.staticDe[key] = node.textContent; }
    });
    all('[data-i18n-attr]').forEach(function (node) {
      attrPairs(node).forEach(function (pair) {
        if (I.staticDe[pair[1]] == null) { I.staticDe[pair[1]] = node.getAttribute(pair[0]); }
      });
    });
    all('[data-i18n-html]').forEach(function (node) {
      var key = node.getAttribute('data-i18n-html');
      htmlDe[key] = node.innerHTML;
      htmlShown[key] = 'de';
    });
  }

  /* Whole documents whose structure differs per language: German from the
     markup, English from content.js. Both are this prototype's own files. */
  function applyDocuments() {
    all('[data-i18n-html]').forEach(function (node) {
      var key = node.getAttribute('data-i18n-html');
      var lang = I.lang === 'en' && Content.html.en[key] != null ? 'en' : 'de';
      if (htmlShown[key] === lang) { return; }
      node.innerHTML = lang === 'en' ? Content.html.en[key] : htmlDe[key];
      node.setAttribute('lang', lang);
      htmlShown[key] = lang;
    });
  }

  function applyStatic() {
    all('[data-i18n]').forEach(function (node) {
      var text = I.s(node.getAttribute('data-i18n'));
      if (node.textContent !== text) { node.textContent = text; }
    });
    all('[data-i18n-attr]').forEach(function (node) {
      attrPairs(node).forEach(function (pair) { node.setAttribute(pair[0], I.s(pair[1])); });
    });
    applyDocuments();
    doc.title = I.t('doc.title');
    var description = doc.querySelector('meta[name="description"]');
    if (description) { description.setAttribute('content', I.t('doc.description')); }
    all('[data-lang]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-lang') === I.lang));
    });
  }

  function setLang(lang, persist) {
    I.setLang(lang);
    html.setAttribute('lang', I.lang);
    applyStatic();
    html.removeAttribute('data-i18n-pending');
    if (persist) {
      store('v8_lang', I.lang);
      if (Lab) { Lab.refreshTexts(); }
      updatePreview();
      validate(false);
    }
  }

  /* ---------------------------------------------------------------- */
  /* Colour scheme                                                     */
  /* ---------------------------------------------------------------- */

  var themeToggle = $('theme-toggle');

  function currentTheme() { return html.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }

  function setTheme(theme, persist) {
    html.setAttribute('data-theme', theme);
    var meta = doc.querySelector('meta[name="color-scheme"]');
    if (meta) { meta.setAttribute('content', theme); }
    if (themeToggle) { themeToggle.setAttribute('aria-pressed', String(theme === 'dark')); }
    if (persist) {
      store('v8_theme', theme);
      if (Lab) { Lab.refreshTheme(); }
    }
  }

  function toggleTheme() { setTheme(currentTheme() === 'dark' ? 'light' : 'dark', true); }

  /* ---------------------------------------------------------------- */
  /* Moving around                                                     */
  /* ---------------------------------------------------------------- */

  function goTo(id) {
    var target = $(id);
    if (!target) { return; }
    target.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' });
    var heading = target.querySelector('h2, h3') || target;
    if (!heading.hasAttribute('tabindex')) { heading.setAttribute('tabindex', '-1'); }
    heading.focus({ preventScroll: true });
  }

  /* Imprint and privacy policy sit in closed <details>; open the one asked for. */
  function openLegal(id, scroll) {
    var box = $(id);
    if (!box) { return; }
    box.open = true;
    if (!scroll) { return; }
    box.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' });
    var summary = box.querySelector('summary');
    if (summary) { summary.focus({ preventScroll: true }); }
  }

  function legalFromHash() {
    var id = root.location.hash.slice(1);
    if (LEGAL.some(function (entry) { return entry[1] === id; })) { openLegal(id, false); }
  }

  function wireLegal() {
    all('[data-open-legal]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        openLegal(link.getAttribute('data-open-legal'), true);
      });
    });
    root.addEventListener('hashchange', legalFromHash);
    legalFromHash();
  }

  function wirePrint() {
    if (typeof root.print !== 'function') { return; }
    all('[data-print]').forEach(function (button) {
      button.hidden = false;
      button.addEventListener('click', function () { root.print(); });
    });
  }

  /* ---------------------------------------------------------------- */
  /* Copy the address                                                  */
  /* ---------------------------------------------------------------- */

  function legacyCopy(text) {
    var field = doc.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    var host = doc.querySelector('dialog[open]') || doc.body;
    host.appendChild(field);
    field.select();
    var ok = false;
    try { ok = doc.execCommand('copy'); } catch (err) { ok = false; }
    host.removeChild(field);
    return ok;
  }

  function copyAddress() {
    var clip = root.navigator.clipboard;
    if (clip && clip.writeText && root.isSecureContext) {
      return clip.writeText(ADDRESS).then(function () { return true; }, function () { return legacyCopy(ADDRESS); });
    }
    return Promise.resolve(legacyCopy(ADDRESS));
  }

  function showCopyStatus(node, ok) {
    if (!node) { return; }
    node.textContent = I.t(ok ? 'copied' : 'copyFailed');
    node.dataset.state = ok ? 'ok' : 'fail';
    root.clearTimeout(node.clearTimer);
    node.clearTimer = root.setTimeout(function () { node.textContent = ''; }, ok ? 4000 : 12000);
  }

  /* ---------------------------------------------------------------- */
  /* Dialog basics                                                     */
  /* ---------------------------------------------------------------- */

  var canDialog = typeof root.HTMLDialogElement === 'function' && typeof root.HTMLDialogElement.prototype.showModal === 'function';

  function wireDialog(dialog) {
    all('[data-close-dialog]', dialog).forEach(function (button) {
      button.addEventListener('click', function () { dialog.close(); });
    });
    /* A press that starts and ends on the backdrop closes the dialog. */
    var downOutside = false;
    function outside(e) {
      var r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    }
    dialog.addEventListener('pointerdown', function (e) { downOutside = e.target === dialog && outside(e); });
    dialog.addEventListener('click', function (e) {
      if (downOutside && e.target === dialog && outside(e)) { dialog.close(); }
      downOutside = false;
    });
  }

  /* ---------------------------------------------------------------- */
  /* Contact draft                                                     */
  /* ---------------------------------------------------------------- */

  var drawer = $('contact-dialog');
  var form = $('contact-form');
  var nameField = $('contact-name');
  var messageField = $('contact-message');
  var nameError = $('contact-name-error');
  var messageError = $('contact-message-error');
  var draftLink = $('contact-mailto');
  var touched = { name: false, message: false };

  function topicValue() {
    var checked = form ? form.querySelector('input[name="topic"]:checked') : null;
    return checked ? checked.value : 'delivery';
  }

  function draft() {
    var name = nameField.value.trim();
    var message = messageField.value.trim();
    return {
      name: name,
      message: message,
      subject: I.t('mail.subject', I.s('topic.' + topicValue())),
      body: I.t('mail.body', message || I.t('mail.ph.message'), name || I.t('mail.ph.name'))
    };
  }

  /* Nothing is sent from here: the draft only becomes the link's target. */
  function updatePreview() {
    if (!form) { return; }
    var d = draft();
    $('preview-subject').textContent = d.subject;
    $('preview-body').textContent = d.body;
    var query = 'subject=' + encodeURIComponent(d.subject) + '&body=' + encodeURIComponent(d.body.replace(/\r?\n/g, '\r\n'));
    draftLink.setAttribute('href', MAIL_HREF + '?' + query);
  }

  function setError(field, node, text) {
    if (text) {
      field.setAttribute('aria-invalid', 'true');
      node.textContent = text;
      node.hidden = false;
    } else {
      field.removeAttribute('aria-invalid');
      node.textContent = '';
      node.hidden = true;
    }
  }

  /* Shows errors only for fields the person has left or tried to send.
     Returns the first invalid field, or null. */
  function validate(force) {
    if (!form) { return null; }
    var d = draft();
    var nameOk = d.name.length >= NAME_MIN;
    var messageOk = d.message.length >= MESSAGE_MIN;
    if (force) { touched.name = true; touched.message = true; }
    setError(nameField, nameError, touched.name && !nameOk ? I.t('err.name') : '');
    setError(messageField, messageError, touched.message && !messageOk ? I.t('err.message', d.message.length) : '');
    return nameOk ? (messageOk ? null : messageField) : nameField;
  }

  function openContact(topic) {
    if (!canDialog || !drawer) {
      root.location.href = MAIL_HREF;
      return;
    }
    var radio = form.querySelector('input[name="topic"][value="' + topic + '"]');
    if (radio) { radio.checked = true; }
    updatePreview();
    if (!drawer.open) { drawer.showModal(); }
    nameField.focus();
  }

  function wireContact() {
    if (!form) { return; }
    wireDialog(drawer);
    form.addEventListener('input', function () {
      updatePreview();
      validate(false);
    });
    form.addEventListener('change', updatePreview);
    nameField.addEventListener('blur', function () {
      touched.name = touched.name || nameField.value.length > 0;
      validate(false);
    });
    messageField.addEventListener('blur', function () {
      touched.message = touched.message || messageField.value.length > 0;
      validate(false);
    });
    draftLink.addEventListener('click', function (e) {
      var invalid = validate(true);
      if (invalid) {
        e.preventDefault();
        invalid.focus();
      }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var invalid = validate(true);
      if (invalid) { invalid.focus(); } else { draftLink.click(); }
    });
    all('[data-open-contact]').forEach(function (button) {
      button.addEventListener('click', function () { openContact(topicValue()); });
    });
    all('[data-draft-box]').forEach(function (box) { box.hidden = false; });
    updatePreview();
  }

  function wireCopy() {
    all('[data-copy-email]').forEach(function (button) {
      button.hidden = false;
      button.addEventListener('click', function () {
        var status = button.parentNode.querySelector('[data-copy-status]');
        copyAddress().then(function (ok) { showCopyStatus(status, ok); });
      });
    });
  }

  /* ---------------------------------------------------------------- */
  /* Command palette                                                   */
  /* ---------------------------------------------------------------- */

  var palette = $('palette');
  var paletteInput = $('palette-input');
  var paletteList = $('palette-list');
  var paletteEmpty = $('palette-empty');
  var paletteTrigger = $('open-palette');
  var paletteStatus = null;
  var paletteItems = [];
  var paletteShown = [];
  var paletteIndex = 0;
  var paletteTimer = 0;

  function fold(text) {
    return String(text).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss');
  }

  function buildPaletteItems() {
    var items = [];
    var presets = I.get('presets');
    function add(group, title, words, run, stays) {
      var groupName = I.t('pal.group.' + group);
      items.push({ group: groupName, title: title, hay: fold(title + ' ' + groupName + ' ' + (words || '')), run: run, stays: !!stays });
    }
    NAV.forEach(function (n) { add('nav', I.s(n[0]), n[1], function () { goTo(n[1]); }); });
    if (Lab) {
      Lab.presets.forEach(function (id) {
        add('preset', presets[id].title, presets[id].meta, function () { Lab.loadPreset(id, { scroll: true, focus: true }); });
      });
      STRATEGIES.forEach(function (id) {
        add('strategy', I.strategyName(id), 'lab', function () {
          Lab.setStrategy(id);
          goTo('lab');
        });
      });
    }
    LEGAL.forEach(function (n) { add('nav', I.s(n[0]), 'legal rechtliches ' + n[1], function () { openLegal(n[1], true); }); });
    if (typeof root.print === 'function') {
      add('action', I.s('career.print'), 'cv lebenslauf pdf print drucken', function () { root.print(); });
    }
    add('action', I.t('pal.theme'), 'dark light dunkel hell theme', toggleTheme);
    add('action', I.t('pal.lang'), 'deutsch english sprache language', function () { setLang(I.lang === 'de' ? 'en' : 'de', true); });
    add('action', I.t('pal.contact'), 'mail kontakt contact', function () { openContact(topicValue()); });
    /* Stays open for a moment so the result is visible where the person is looking. */
    add('action', I.t('pal.copy'), 'mail kontakt contact ' + ADDRESS, function (node) {
      copyAddress().then(function (ok) {
        var text = I.t(ok ? 'copied' : 'copyFailed');
        node.querySelector('.palette-item-title').textContent = text;
        paletteStatus.textContent = text;
        paletteTimer = root.setTimeout(closePalette, ok ? 900 : 4000);
      });
    }, true);
    paletteItems = items;
  }

  function selectPalette(index, scroll) {
    var options = paletteList.children;
    if (!options.length) {
      paletteInput.removeAttribute('aria-activedescendant');
      return;
    }
    paletteIndex = (index + options.length) % options.length;
    for (var i = 0; i < options.length; i++) {
      options[i].setAttribute('aria-selected', String(i === paletteIndex));
    }
    paletteInput.setAttribute('aria-activedescendant', options[paletteIndex].id);
    if (scroll) { options[paletteIndex].scrollIntoView({ block: 'nearest' }); }
  }

  function renderPalette() {
    var tokens = fold(paletteInput.value).split(/\s+/).filter(Boolean);
    paletteShown = paletteItems.filter(function (item) {
      return tokens.every(function (token) { return item.hay.indexOf(token) >= 0; });
    });
    paletteList.textContent = '';
    paletteShown.forEach(function (item, i) {
      var li = doc.createElement('li');
      li.className = 'palette-item';
      li.id = 'palette-option-' + i;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', 'false');
      li.dataset.index = String(i);
      var title = doc.createElement('span');
      title.className = 'palette-item-title';
      title.textContent = item.title;
      var group = doc.createElement('span');
      group.className = 'palette-item-group';
      group.textContent = item.group;
      li.appendChild(title);
      li.appendChild(group);
      paletteList.appendChild(li);
    });
    paletteList.hidden = paletteShown.length === 0;
    paletteEmpty.hidden = paletteShown.length !== 0;
    paletteStatus.textContent = paletteShown.length ? I.t('pal.count', paletteShown.length) : I.s('palette.empty');
    selectPalette(0, false);
  }

  function openPalette() {
    if (!canDialog || palette.open) { return; }
    root.clearTimeout(paletteTimer);
    buildPaletteItems();
    paletteInput.value = '';
    palette.showModal();
    renderPalette();
    paletteInput.focus();
  }

  function closePalette() {
    root.clearTimeout(paletteTimer);
    if (palette.open) { palette.close(); }
  }

  function runPalette(index) {
    var item = paletteShown[index];
    if (!item) { return; }
    if (item.stays) {
      item.run(paletteList.children[index]);
      return;
    }
    closePalette();
    item.run();
  }

  function wirePalette() {
    if (!palette || !canDialog) { return; }
    wireDialog(palette);
    paletteStatus = doc.createElement('p');
    paletteStatus.className = 'sr-only';
    paletteStatus.setAttribute('role', 'status');
    palette.appendChild(paletteStatus);

    paletteTrigger.hidden = false;
    paletteTrigger.addEventListener('click', openPalette);
    paletteInput.addEventListener('input', renderPalette);
    paletteInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectPalette(paletteIndex + 1, true);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectPalette(paletteIndex - 1, true);
      } else if (e.key === 'Home' && paletteShown.length) {
        e.preventDefault();
        selectPalette(0, true);
      } else if (e.key === 'End' && paletteShown.length) {
        e.preventDefault();
        selectPalette(paletteShown.length - 1, true);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        runPalette(paletteIndex);
      }
    });
    paletteList.addEventListener('click', function (e) {
      var option = e.target.closest('.palette-item');
      if (option) { runPalette(Number(option.dataset.index)); }
    });
    paletteList.addEventListener('pointermove', function (e) {
      var option = e.target.closest('.palette-item');
      if (option && Number(option.dataset.index) !== paletteIndex) { selectPalette(Number(option.dataset.index), false); }
    });
    doc.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        if (palette.open) {
          closePalette();
        } else if (!doc.querySelector('dialog[open]')) {
          openPalette();
        }
      }
    });
  }

  /* ---------------------------------------------------------------- */
  /* Start                                                             */
  /* ---------------------------------------------------------------- */

  function start() {
    harvest();
    setLang(html.getAttribute('lang') === 'en' ? 'en' : 'de', false);
    setTheme(currentTheme(), false);
    if (/Mac|iPhone|iPad/.test(root.navigator.platform || root.navigator.userAgent || '')) {
      html.setAttribute('data-mac', '');
    }

    if (Lab) { Lab.init(); }

    if (themeToggle) {
      themeToggle.hidden = false;
      themeToggle.addEventListener('click', toggleTheme);
    }
    all('[data-lang]').forEach(function (button) {
      button.addEventListener('click', function () { setLang(button.getAttribute('data-lang'), true); });
    });

    wireCopy();
    wireContact();
    wirePalette();
    wireLegal();
    wirePrint();
  }

  try {
    start();
  } finally {
    /* Never leave the page hidden behind a pending language switch. */
    html.removeAttribute('data-i18n-pending');
  }
}(typeof globalThis !== 'undefined' ? globalThis : this));
