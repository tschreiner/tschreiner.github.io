/* teddschreiner.de · prototype behaviour
   Classic script, no dependencies, no network requests.
   Everything that is stored lives in localStorage under the prefix below. */
(function () {
  'use strict';

  var NS = 'ts-fable52h:';
  var doc = document;
  var root = doc.documentElement;

  function read(key) {
    try { return window.localStorage.getItem(NS + key); } catch (e) { return null; }
  }
  function write(key, value) {
    try { window.localStorage.setItem(NS + key, value); } catch (e) { /* storage unavailable: choice lasts for this page view */ }
  }
  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function lang() { return root.lang === 'en' ? 'en' : 'de'; }
  /* both languages are always in the markup; CSS shows the active one */
  function bi(de, en) { return '<span data-l="de">' + de + '</span><span data-l="en">' + en + '</span>'; }

  /* ------------------------------------------------------------------ */
  /* Language                                                            */
  /* ------------------------------------------------------------------ */
  var ATTRS = ['alt', 'aria-label', 'content', 'placeholder', 'title'];

  function localizeAttrs() {
    var next = lang();
    ATTRS.forEach(function (attr) {
      $$('[data-en-' + attr + ']').forEach(function (el) {
        if (!el.hasAttribute('data-de-' + attr)) {
          el.setAttribute('data-de-' + attr, el.getAttribute(attr) || '');
        }
        el.setAttribute(attr, el.getAttribute('data-' + next + '-' + attr));
      });
    });
  }
  function applyLang(next) {
    root.lang = next;
    doc.title = decode(root.getAttribute('data-title-' + next) || doc.title);
    localizeAttrs();
    $$('[data-lang]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang') === next));
    });
    clearFormErrors();
    renderConsentState();
  }
  function decode(html) {
    var t = doc.createElement('textarea');
    t.innerHTML = html;
    return t.value;
  }

  $$('[data-lang]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = btn.getAttribute('data-lang');
      write('lang', next);
      applyLang(next);
    });
  });

  /* ------------------------------------------------------------------ */
  /* Colour scheme                                                       */
  /* ------------------------------------------------------------------ */
  var themeBtn = $('[data-theme-toggle]');
  var systemDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeBtn) { themeBtn.setAttribute('aria-pressed', String(theme === 'dark')); }
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      write('theme', next);
      applyTheme(next);
    });
  }
  /* follow the system while the visitor has not chosen */
  if (systemDark) {
    var onSystemChange = function (e) {
      var stored = read('theme');
      if (stored !== 'light' && stored !== 'dark') { applyTheme(e.matches ? 'dark' : 'light'); }
    };
    if (systemDark.addEventListener) { systemDark.addEventListener('change', onSystemChange); }
    else if (systemDark.addListener) { systemDark.addListener(onSystemChange); }
  }

  /* ------------------------------------------------------------------ */
  /* Navigation                                                          */
  /* ------------------------------------------------------------------ */
  var nav = $('#nav');
  var menuBtn = $('.menu-toggle');

  function setMenu(open) {
    if (!nav || !menuBtn) { return; }
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { setMenu(false); }
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuBtn.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 896) { setMenu(false); }
    });
  }

  /* mark the section in view (start page only: the links there are in-page anchors) */
  var spyLinks = nav ? $$('a[href^="#"]', nav) : [];
  if (spyLinks.length && 'IntersectionObserver' in window) {
    var byId = {};
    spyLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = byId[entry.target.id];
        if (!link) { return; }
        if (entry.isIntersecting) {
          spyLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
          link.setAttribute('aria-current', 'location');
        } else if (link.getAttribute('aria-current') === 'location') {
          link.removeAttribute('aria-current');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) {
      var section = doc.getElementById(id);
      if (section) { spy.observe(section); }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Contact: two routes, one local draft                                */
  /* ------------------------------------------------------------------ */
  var contact = $('[data-contact]');
  var tabs = contact ? $$('[role="tab"]', contact) : [];
  var form = contact ? $('[data-draft]', contact) : null;
  var statusEl = form ? $('[data-status]', form) : null;
  var path = 'job';

  var COPY = {
    job: { de: 'Festanstellung', en: 'Permanent role' },
    projekt: { de: 'Projekt & Beratung', en: 'Project & consulting' },
    subject: { de: 'Anfrage von ', en: 'Enquiry from ' },
    org: { de: 'Organisation', en: 'Organisation' },
    errName: { de: 'Bitte geben Sie Ihren Namen an.', en: 'Please enter your name.' },
    errMsg: {
      de: 'Bitte beschreiben Sie Ihr Anliegen in mindestens 20 Zeichen.',
      en: 'Please describe your request in at least 20 characters.'
    },
    errSum: {
      de: 'Der Entwurf ist noch nicht vollständig. Bitte prüfen Sie die markierten Felder.',
      en: 'The draft is not complete yet. Please check the marked fields.'
    },
    opened: {
      de: 'Entwurf an Ihr E-Mail-Programm übergeben. Diese Seite hat nichts gesendet.',
      en: 'Draft handed to your email client. This page has sent nothing.'
    },
    copied: { de: 'Text in die Zwischenablage kopiert.', en: 'Text copied to the clipboard.' },
    copyFail: {
      de: 'Kopieren ist in diesem Browser nicht möglich. Bitte nutzen Sie den E-Mail-Entwurf.',
      en: 'Copying is not available in this browser. Please use the email draft instead.'
    }
  };
  function tr(key) { return COPY[key][lang()]; }

  function selectPath(next, focus) {
    path = next === 'projekt' ? 'projekt' : 'job';
    tabs.forEach(function (tab) {
      var on = tab.getAttribute('data-path') === path;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      var panel = doc.getElementById(tab.getAttribute('aria-controls'));
      if (panel) { panel.hidden = !on; }
      if (on && focus) { tab.focus(); }
    });
  }
  if (tabs.length) {
    selectPath('job', false);
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectPath(tab.getAttribute('data-path'), false); });
      tab.addEventListener('keydown', function (e) {
        var dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (e.key === 'Home') { dir = -i; }
        if (e.key === 'End') { dir = tabs.length - 1 - i; }
        if (!dir) { return; }
        e.preventDefault();
        var target = tabs[(i + dir + tabs.length) % tabs.length];
        selectPath(target.getAttribute('data-path'), true);
      });
    });
    /* entries elsewhere on the page preselect their route */
    $$('a[data-path]').forEach(function (link) {
      link.addEventListener('click', function () { selectPath(link.getAttribute('data-path'), false); });
    });
  }

  function fieldError(input, message) {
    var field = input.closest('.field');
    var id = input.id + '-err';
    var old = doc.getElementById(id);
    if (old) { old.remove(); }
    if (!message) {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
      return;
    }
    var p = doc.createElement('p');
    p.className = 'field__err';
    p.id = id;
    p.textContent = message;
    field.appendChild(p);
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', id);
  }
  function setStatus(message, isError) {
    if (!statusEl) { return; }
    statusEl.textContent = message;
    statusEl.classList.toggle('is-error', !!isError);
  }
  function clearFormErrors() {
    if (!form) { return; }
    $$('input, textarea', form).forEach(function (el) { fieldError(el, ''); });
    setStatus('', false);
  }
  function validate() {
    var name = form.elements.name;
    var msg = form.elements.msg;
    var firstBad = null;
    fieldError(name, name.value.trim() ? '' : tr('errName'));
    if (!name.value.trim()) { firstBad = name; }
    var okMsg = msg.value.trim().length >= 20;
    fieldError(msg, okMsg ? '' : tr('errMsg'));
    if (!okMsg && !firstBad) { firstBad = msg; }
    if (firstBad) {
      setStatus(tr('errSum'), true);
      firstBad.focus();
      return false;
    }
    setStatus('', false);
    return true;
  }
  function draft() {
    var name = form.elements.name.value.trim();
    var org = form.elements.org.value.trim();
    var lines = [form.elements.msg.value.trim(), '', name];
    if (org) { lines.push(tr('org') + ': ' + org); }
    return {
      subject: '[' + tr(path) + '] ' + tr('subject') + name,
      body: lines.join('\n')
    };
  }
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) { return; }
      var d = draft();
      /* hands a prepared draft to the visitor's own mail client; nothing is transmitted from here */
      window.location.href = 'mailto:info@teddschreiner.de?subject=' + encodeURIComponent(d.subject) +
        '&body=' + encodeURIComponent(d.body);
      setStatus(tr('opened'), false);
    });
    $('[data-copy]', form).addEventListener('click', function () {
      if (!validate()) { return; }
      var d = draft();
      var text = d.subject + '\n\n' + d.body;
      var done = function () { setStatus(tr('copied'), false); };
      var fail = function () { setStatus(tr('copyFail'), true); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fail);
      } else {
        fail();
      }
    });
    $$('input, textarea', form).forEach(function (el) {
      el.addEventListener('input', function () {
        if (el.getAttribute('aria-invalid') === 'true') { fieldError(el, ''); }
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Dialogs: legal notice, privacy policy, cookie settings              */
  /* ------------------------------------------------------------------ */
  var ADDRESS = 'Tedd Schreiner<br>Nordring 56<br>59929 Brilon';
  var MAIL = '<a href="mailto:info@teddschreiner.de">info@teddschreiner.de</a>';
  var INFO = '<svg class="icon" aria-hidden="true"><use href="#i-info"/></svg>';

  var LEGAL = {
    impressum: {
      title: bi('Impressum', 'Legal notice'),
      de:
        '<h3>Angaben gemäß § 5 DDG</h3><p>' + ADDRESS + '<br>Deutschland</p>' +
        '<h3>Kontakt</h3><p>E-Mail: ' + MAIL + '</p>' +
        '<h3>Verantwortlich für den Inhalt</h3>' +
        '<p>Verantwortlich für journalistisch-redaktionelle Inhalte im Sinne von § 18 Abs. 2 MStV:</p><p>' + ADDRESS + '</p>' +
        '<h3>Verbraucherstreitbeilegung</h3>' +
        '<p>Ich bin nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>' +
        '<h3>Haftung für Inhalte</h3>' +
        '<p>Die Inhalte dieser Website wurden mit Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte kann ich jedoch keine Gewähr übernehmen. Gesetzliche Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen bleiben unberührt.</p>' +
        '<h3>Haftung für Links</h3>' +
        '<p>Diese Website enthält Links zu externen Websites Dritter, auf deren Inhalte ich keinen Einfluss habe. Für diese fremden Inhalte ist stets der jeweilige Anbieter oder Betreiber der verlinkten Seiten verantwortlich. Bei Bekanntwerden von Rechtsverletzungen entferne ich entsprechende Links.</p>' +
        '<h3>Urheberrecht</h3>' +
        '<p>Die auf dieser Website erstellten Inhalte und Werke unterliegen dem deutschen Urheberrecht. Beiträge Dritter werden als solche gekennzeichnet. Jede Verwertung außerhalb der Grenzen des Urheberrechts bedarf der vorherigen Zustimmung des jeweiligen Rechteinhabers.</p>',
      en:
        '<h3>Provider information</h3><p>' + ADDRESS + '<br>Germany</p>' +
        '<h3>Contact</h3><p>Email: ' + MAIL + '</p>' +
        '<h3>Responsible for content</h3><p>Tedd Schreiner</p>' +
        '<h3>Dispute resolution</h3>' +
        '<p>I am neither obliged nor willing to participate in dispute resolution proceedings before a consumer arbitration board.</p>' +
        '<h3>Liability for content</h3>' +
        '<p>The contents of this website have been created with care. However, I cannot guarantee the accuracy, completeness or timeliness of the content.</p>' +
        '<h3>Liability for links</h3>' +
        '<p>This website contains links to external third-party websites over whose contents I have no control. The respective provider or operator is always responsible for the content of the linked pages.</p>' +
        '<h3>Copyright</h3>' +
        '<p>The content and works created on this website are subject to German copyright law. Contributions by third parties are marked as such where applicable.</p>'
    },
    datenschutz: {
      title: bi('Datenschutzerklärung', 'Privacy policy'),
      note: bi(
        'Dieser Prototyp lädt kein Analytics-Skript und überträgt keine Daten. Der Text beschreibt die veröffentlichte Website.',
        'This prototype loads no analytics script and transmits no data. The text describes the published website.'
      ),
      de:
        '<p>In dieser Datenschutzerklärung informiere ich darüber, welche personenbezogenen Daten beim Besuch dieser Website und bei einer Kontaktaufnahme verarbeitet werden.</p>' +
        '<h3>Verantwortlicher</h3><p>' + ADDRESS + '<br>Deutschland<br>E-Mail: ' + MAIL + '</p>' +
        '<h3>Grundsätze</h3>' +
        '<p>Diese Website ist eine statische Seite. Ich binde keine externen Webfonts und keine eingebetteten Inhalte von Drittplattformen ein. Google Analytics wird nur geladen, wenn Sie zuvor über den Cookie-Hinweis in die Statistik-Verarbeitung eingewilligt haben.</p>' +
        '<h3>Hosting und Serverlogs</h3>' +
        '<p>Beim Aufruf der Website werden technisch notwendige Daten verarbeitet, damit die Seite an Ihr Endgerät ausgeliefert werden kann. Dazu können insbesondere IP-Adresse, Datum und Uhrzeit des Abrufs, aufgerufene Datei, übertragene Datenmenge, Referrer-URL, Browser- und Betriebssysteminformationen sowie der anfragende Provider gehören.</p>' +
        '<p>Die Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Mein berechtigtes Interesse liegt im sicheren, stabilen und effizienten Betrieb der Website. Soweit Hosting-Dienstleister oder Content-Delivery-Netzwerke eingesetzt werden, verarbeiten diese Daten im Rahmen der technischen Bereitstellung der Website.</p>' +
        '<h3>Kontaktaufnahme</h3>' +
        '<p>Wenn Sie mich per E-Mail kontaktieren, verarbeite ich die von Ihnen übermittelten Daten, insbesondere Ihre E-Mail-Adresse, den Inhalt der Nachricht und gegebenenfalls weitere von Ihnen angegebene Kontaktdaten. Die Verarbeitung erfolgt zur Bearbeitung der Anfrage auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Wenn die Anfrage auf den Abschluss oder die Durchführung eines Vertrags gerichtet ist, erfolgt die Verarbeitung zusätzlich auf Grundlage von Art. 6 Abs. 1 lit. b DSGVO.</p>' +
        '<p>Wenn Sie das Kontaktformular der veröffentlichten Website nutzen, werden Name, E-Mail-Adresse, Organisation, Betreff, Nachricht, optional angehängte Dateien und technische Versanddaten verarbeitet, um die Anfrage an meine Kontaktadresse zu übermitteln. Für den technischen E-Mail-Versand wird Resend genutzt. Hochgeladene Dateien werden nicht dauerhaft auf dem Server gespeichert, sondern nur zur Weiterleitung der Anfrage verarbeitet. Bitte senden Sie keine sensiblen oder unnötigen Daten mit. Die Daten werden nicht für Newsletter, Tracking oder Werbung verwendet.</p>' +
        '<h3>Cookies und lokale Speicherung</h3>' +
        '<p>Diese Website speichert technisch notwendige lokale Einstellungen, insbesondere Ihre Cookie-Auswahl. Wenn Sie Statistik-Cookies ablehnen, wird Google Analytics nicht geladen und es werden keine Analytics-Cookies gesetzt. Wenn Sie Statistik-Cookies akzeptieren, kann Google Analytics Cookies wie <code>_ga</code> setzen, um wiederkehrende Besuche und Interaktionen statistisch auszuwerten.</p>' +
        '<h3>Google Analytics</h3>' +
        '<p>Diese Website nutzt nach Ihrer Einwilligung Google Analytics 4, einen Webanalysedienst von Google. Anbieter ist Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland. Die Mess-ID lautet <code>G-W6T1TJ8W7N</code>.</p>' +
        '<p>Google Analytics wird mit Consent Mode eingesetzt. Vor Ihrer Einwilligung ist die Analytics-Speicherung deaktiviert, das Google-Analytics-Skript wird nicht geladen und es werden keine Analytics-Events gesendet. Nach Ihrer Einwilligung werden insbesondere Seitenaufrufe und ausgewählte Interaktionen erfasst, zum Beispiel Klicks auf Projekt-, Blog-, Kontakt-, Social- und E-Mail-Links sowie erfolgreiche Kontaktformular-Anfragen.</p>' +
        '<p>Die Verarbeitung erfolgt auf Grundlage Ihrer Einwilligung nach Art. 6 Abs. 1 lit. a DSGVO. Sie können Ihre Auswahl jederzeit über „Cookie-Einstellungen“ im Fußbereich jeder Seite ändern oder widerrufen. Beim Widerruf werden lokal erreichbare Google-Analytics-Cookies gelöscht und keine weiteren Analytics-Events gesendet.</p>' +
        '<h3>Empfänger personenbezogener Daten</h3>' +
        '<p>Personenbezogene Daten werden nicht an Dritte verkauft oder zu Werbezwecken weitergegeben. Eine Weitergabe kann erfolgen, wenn sie zur technischen Bereitstellung der Website, zur Bearbeitung einer Anfrage, zur Erfüllung gesetzlicher Pflichten oder zur Wahrung berechtigter Interessen erforderlich ist.</p>' +
        '<h3>Speicherdauer</h3>' +
        '<p>Personenbezogene Daten werden nur so lange gespeichert, wie es für die jeweiligen Zwecke erforderlich ist oder gesetzliche Aufbewahrungspflichten bestehen. E-Mail-Anfragen lösche ich, wenn die Anfrage abschließend bearbeitet ist und keine gesetzlichen oder berechtigten Gründe für eine weitere Speicherung bestehen.</p>' +
        '<h3>Ihre Rechte</h3>' +
        '<p>Sie haben im Rahmen der gesetzlichen Voraussetzungen das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit sowie Widerspruch gegen bestimmte Verarbeitungen. Soweit eine Verarbeitung auf Einwilligung beruht, können Sie diese Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen.</p>' +
        '<p>Sie haben außerdem das Recht, sich bei einer Datenschutzaufsichtsbehörde zu beschweren, wenn Sie der Ansicht sind, dass die Verarbeitung Ihrer personenbezogenen Daten gegen Datenschutzrecht verstößt.</p>' +
        '<h3>Änderungen dieser Datenschutzerklärung</h3>' +
        '<p>Ich passe diese Datenschutzerklärung an, wenn sich die Website, die eingesetzten Dienste oder die rechtlichen Anforderungen ändern.</p>' +
        '<h3>Stand</h3><p>Juli 2026</p>',
      en:
        '<p>This privacy policy explains which personal data is processed when you visit this website or get in touch with me.</p>' +
        '<h3>Controller</h3><p>' + ADDRESS + '<br>Germany<br>Email: ' + MAIL + '</p>' +
        '<h3>General principles</h3>' +
        '<p>This website is a static site. It does not load external webfonts or embedded third-party content. Google Analytics is only loaded if you explicitly consent to analytics via the cookie prompt.</p>' +
        '<h3>Hosting and server logs</h3>' +
        '<p>When you access the website, technically necessary data may be processed so that the site can be delivered to your device. This may include IP address, date and time of access, requested file, amount of data transferred, referrer URL, browser and operating system information, and the requesting provider.</p>' +
        '<h3>Contact requests</h3>' +
        '<p>If you contact me by email, I process the data you provide, especially your email address, the content of the message and any additional contact details you include.</p>' +
        '<p>If you use the contact form of the published website, name, email address, organisation, subject, message and technical sending data are processed to forward the enquiry to my contact address. Resend is used for technical email delivery.</p>' +
        '<h3>Cookies and local storage</h3>' +
        '<p>This website stores technically necessary local settings, especially your cookie preference. If you reject analytics cookies, Google Analytics is not loaded and no analytics cookies are set.</p>' +
        '<h3>Google Analytics</h3>' +
        '<p>After your consent, this website uses Google Analytics 4 provided by Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland. The measurement ID is <code>G-W6T1TJ8W7N</code>.</p>' +
        '<p>Google Analytics is configured with Consent Mode. Before consent, analytics storage is disabled, the script is not loaded and no analytics events are sent. You can change or withdraw your choice at any time via “Cookie settings” in the footer of every page.</p>' +
        '<h3>Recipients of personal data</h3>' +
        '<p>Personal data is not sold or shared for advertising purposes. Disclosure may take place where required for the technical provision of the website, handling an enquiry, fulfilling legal obligations or protecting legitimate interests.</p>' +
        '<h3>Retention period</h3>' +
        '<p>Personal data is stored only for as long as necessary for the respective purpose or as required by law.</p>' +
        '<h3>Your rights</h3>' +
        '<p>Subject to the applicable legal requirements, you have the right to access, rectification, erasure, restriction of processing, data portability and objection to certain processing activities.</p>' +
        '<h3>Changes to this privacy policy</h3>' +
        '<p>This privacy policy will be updated when the website, the services used or the legal requirements change.</p>' +
        '<h3>Status</h3><p>July 2026</p>'
    }
  };

  var CLOSE_BTN =
    '<button type="button" class="iconbtn" data-close aria-label="Schließen" data-en-aria-label="Close">' +
    '<svg class="icon" aria-hidden="true"><use href="#i-close"/></svg></button>';

  var dialogs = {};
  var lastOpener = null;

  function buildDialog(id, small, titleHtml, bodyHtml) {
    var d = doc.createElement('dialog');
    d.className = 'dialog' + (small ? ' dialog--small' : '');
    d.id = 'dlg-' + id;
    d.setAttribute('aria-labelledby', 'dlg-' + id + '-t');
    d.innerHTML =
      '<div class="dialog__head"><h2 id="dlg-' + id + '-t">' + titleHtml + '</h2>' + CLOSE_BTN + '</div>' +
      '<div class="dialog__body" tabindex="0">' + bodyHtml + '</div>';
    doc.body.appendChild(d);
    $('[data-close]', d).addEventListener('click', function () { d.close(); });
    /* a click on the backdrop (the dialog element itself) closes */
    d.addEventListener('click', function (e) { if (e.target === d) { d.close(); } });
    d.addEventListener('close', function () {
      if (lastOpener && doc.contains(lastOpener)) { lastOpener.focus(); }
      lastOpener = null;
    });
    dialogs[id] = d;
    return d;
  }
  function legalDialog(id) {
    var item = LEGAL[id];
    var note = item.note ? '<p class="legal__note">' + INFO + '<span>' + item.note + '</span></p>' : '';
    return buildDialog(id, false, item.title,
      '<div class="legal">' + note +
      '<div data-l="de">' + item.de + '</div><div data-l="en">' + item.en + '</div></div>');
  }
  function openDialog(id, opener) {
    var d = dialogs[id] || (id === 'cookies' ? cookieDialog() : legalDialog(id));
    if (!d.showModal) { return; }
    localizeAttrs();
    if (id === 'cookies') { syncConsentInputs(); }
    lastOpener = opener || null;
    if (!d.open) { d.showModal(); }
    var body = $('.dialog__body', d);
    body.scrollTop = 0;
  }
  doc.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-dialog]');
    if (!btn) { return; }
    openDialog(btn.getAttribute('data-dialog'), btn);
  });

  /* ------------------------------------------------------------------ */
  /* Consent                                                             */
  /* ------------------------------------------------------------------ */
  /* Stored as {statistics: boolean, at: ISO date}. No optional category is preselected.
     The prototype loads no analytics at all: the choice is stored and shown, nothing else happens. */
  function getConsent() {
    try {
      var parsed = JSON.parse(read('consent') || 'null');
      return parsed && typeof parsed.statistics === 'boolean' ? parsed : null;
    } catch (e) { return null; }
  }
  function consentControls(prefix) {
    return '' +
      '<div class="cats">' +
        '<label class="cat"><input type="checkbox" checked disabled>' +
          '<span><b>' + bi('Notwendig', 'Necessary') + '</b><small>' +
          bi('Sprache, Farbschema und diese Auswahl. Immer aktiv.', 'Language, colour scheme and this choice. Always on.') + '</small></span></label>' +
        '<label class="cat"><input type="checkbox" data-consent-stat id="' + prefix + '-stat">' +
          '<span><b>' + bi('Statistik', 'Statistics') + '</b><small>' +
          bi('Reichweitenmessung mit Google Analytics auf der veröffentlichten Website.', 'Audience measurement with Google Analytics on the published website.') + '</small></span></label>' +
      '</div>' +
      '<div class="choices">' +
        '<button type="button" data-consent="all">' + bi('Alle akzeptieren', 'Accept all') + '</button>' +
        '<button type="button" data-consent="save">' + bi('Auswahl speichern', 'Save selection') + '</button>' +
        '<button type="button" data-consent="none">' + bi('Ablehnen', 'Reject') + '</button>' +
      '</div>';
  }

  var banner = null;
  var live = doc.createElement('p');
  live.className = 'sr';
  live.setAttribute('role', 'status');
  live.setAttribute('aria-live', 'polite');
  doc.body.appendChild(live);

  function showBanner() {
    if (banner) { return; }
    banner = doc.createElement('section');
    banner.className = 'consent';
    banner.setAttribute('aria-labelledby', 'consent-t');
    banner.innerHTML =
      '<h2 id="consent-t">' + bi('Statistik-Cookies erlauben?', 'Allow statistics cookies?') + '</h2>' +
      '<p>' + bi(
        'Ohne Ihre Zustimmung wird nichts gemessen. Details stehen in der ',
        'Nothing is measured without your consent. Details are in the '
      ) + '<button type="button" data-dialog="datenschutz">' + bi('Datenschutzerklärung', 'privacy policy') + '</button>.</p>' +
      consentControls('banner');
    /* first in the document, so keyboard and screen reader users meet it first */
    doc.body.insertBefore(banner, doc.body.firstChild);
    localizeAttrs();
  }
  function hideBanner() {
    if (!banner) { return; }
    var hadFocus = banner.contains(doc.activeElement);
    banner.remove();
    banner = null;
    if (hadFocus) {
      var main = doc.getElementById('main');
      if (main) { main.focus({ preventScroll: true }); }
    }
  }
  function cookieDialog() {
    return buildDialog('cookies', true, bi('Cookie-Einstellungen', 'Cookie settings'),
      '<p>' + bi(
        'Sie können Ihre Auswahl hier jederzeit ändern oder zurücknehmen.',
        'You can change or withdraw your choice here at any time.'
      ) + '</p>' + consentControls('dialog') +
      '<p class="consent-state" data-consent-state></p>');
  }
  function syncConsentInputs() {
    var state = getConsent();
    $$('[data-consent-stat]').forEach(function (box) { box.checked = !!(state && state.statistics); });
    renderConsentState();
  }
  function renderConsentState() {
    var el = $('[data-consent-state]');
    if (!el) { return; }
    var state = getConsent();
    var en = lang() === 'en';
    if (!state) {
      el.textContent = en ? 'No choice stored yet. Statistics are off.' : 'Noch keine Auswahl gespeichert. Statistik ist aus.';
      return;
    }
    var when = new Date(state.at);
    var stamp = isNaN(when) ? '' : when.toLocaleString(en ? 'en-GB' : 'de-DE', { dateStyle: 'medium', timeStyle: 'short' });
    el.textContent = (en ? 'Stored: statistics ' : 'Gespeichert: Statistik ') +
      (state.statistics ? (en ? 'on' : 'an') : (en ? 'off' : 'aus')) + (stamp ? ' · ' + stamp : '') +
      (en ? '. This prototype loads no analytics.' : '. Dieser Prototyp lädt kein Analytics.');
  }
  doc.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-consent]');
    if (!btn) { return; }
    var kind = btn.getAttribute('data-consent');
    var scope = btn.closest('.consent, .dialog');
    var box = scope ? $('[data-consent-stat]', scope) : null;
    var statistics = kind === 'all' ? true : kind === 'none' ? false : !!(box && box.checked);
    write('consent', JSON.stringify({ statistics: statistics, at: new Date().toISOString() }));
    hideBanner();
    syncConsentInputs();
    if (dialogs.cookies && dialogs.cookies.open) { dialogs.cookies.close(); }
    live.textContent = lang() === 'en'
      ? 'Cookie choice saved: statistics ' + (statistics ? 'on' : 'off') + '.'
      : 'Cookie-Auswahl gespeichert: Statistik ' + (statistics ? 'an' : 'aus') + '.';
  });

  /* ------------------------------------------------------------------ */
  /* Start                                                               */
  /* ------------------------------------------------------------------ */
  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  applyLang(lang());
  if (!getConsent()) { showBanner(); }
})();
