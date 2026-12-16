/*
 * teddschreiner.de – standalone design prototype
 * Shared behaviour for index.html and detail.html.
 * Classic script, no modules, no fetch, no external resources.
 * Nothing here loads tracking or sends data to a server.
 */
(function () {
  'use strict';

  // Storage keys are namespaced by the mockup folder so parallel drafts never collide.
  var NS = 'fable-5-2-high';
  var MAIL = 'info@teddschreiner.de';
  var root = document.documentElement;
  var memory = {};

  var store = {
    get: function (key) {
      try {
        var value = window.localStorage.getItem(NS + ':' + key);
        return value === null && key in memory ? memory[key] : value;
      } catch (error) {
        return key in memory ? memory[key] : null;
      }
    },
    set: function (key, value) {
      memory[key] = value;
      try {
        window.localStorage.setItem(NS + ':' + key, value);
      } catch (error) {
        /* Storage can be blocked (private mode, file://). The in-memory copy keeps the page usable. */
      }
    }
  };

  function queryParam(name) {
    try {
      return new URLSearchParams(window.location.search).get(name);
    } catch (error) {
      return null;
    }
  }

  function each(selector, fn, scope) {
    var nodes = (scope || document).querySelectorAll(selector);
    for (var i = 0; i < nodes.length; i += 1) {
      fn(nodes[i], i);
    }
  }

  // ---------------------------------------------------------------------------
  // Strings that only exist in script (status messages, injected interface parts)
  // ---------------------------------------------------------------------------
  var TEXT = {
    de: {
      toDark: 'Dunkles Design aktivieren',
      toLight: 'Helles Design aktivieren',
      consentOn: 'Auswahl gespeichert: Statistik erlaubt. Im Prototyp wird kein Tracking geladen.',
      consentOff: 'Auswahl gespeichert: Statistik nicht erlaubt.',
      kindRole: 'Festanstellung',
      kindProject: 'Projekt & Beratung',
      subject: 'Anfrage',
      labelKind: 'Anfrageart',
      labelName: 'Name',
      labelOrg: 'Organisation',
      draftOpened:
        'Der Entwurf wurde an Ihr E-Mail-Programm übergeben. Über die Website wurde nichts versendet.',
      copied: 'Der Anfragetext liegt in der Zwischenablage.',
      copyFailed: 'Kopieren war nicht möglich. Bitte markieren Sie den Text manuell.',
      invalid: 'Bitte ergänzen Sie die markierten Felder.'
    },
    en: {
      toDark: 'Switch to dark theme',
      toLight: 'Switch to light theme',
      consentOn: 'Choice saved: analytics allowed. This prototype does not load any tracking.',
      consentOff: 'Choice saved: analytics not allowed.',
      kindRole: 'Permanent role',
      kindProject: 'Project & consulting',
      subject: 'Inquiry',
      labelKind: 'Inquiry type',
      labelName: 'Name',
      labelOrg: 'Organization',
      draftOpened: 'The draft was handed to your email application. Nothing was sent through the website.',
      copied: 'The inquiry text is now in your clipboard.',
      copyFailed: 'Copying was not possible. Please select the text manually.',
      invalid: 'Please complete the highlighted fields.'
    }
  };

  // ---------------------------------------------------------------------------
  // Legal texts, taken from the repository pages (impressum, datenschutz; de + en)
  // ---------------------------------------------------------------------------
  var ADDRESS = 'Tedd Schreiner<br>Nordring 56<br>59929 Brilon<br>Deutschland';
  var MAIL_LINK = '<a href="mailto:' + MAIL + '">' + MAIL + '</a>';

  var LEGAL = {
    impressum: {
      de: {
        title: 'Impressum',
        note:
          'Prototyp-Hinweis: Die Angaben entsprechen dem Impressum der bestehenden Website und werden hier als lokaler Dialog gezeigt.',
        blocks: [
          ['h', 'Angaben gemäß § 5 DDG'],
          ['p', ADDRESS],
          ['h', 'Kontakt'],
          ['p', 'E-Mail: ' + MAIL_LINK],
          ['h', 'Verantwortlich für den Inhalt'],
          ['p', 'Verantwortlich für journalistisch-redaktionelle Inhalte im Sinne von § 18 Abs. 2 MStV:'],
          ['p', 'Tedd Schreiner<br>Nordring 56<br>59929 Brilon'],
          ['h', 'Verbraucherstreitbeilegung'],
          [
            'p',
            'Ich bin nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.'
          ],
          ['h', 'Haftung für Inhalte'],
          [
            'p',
            'Die Inhalte dieser Website wurden mit Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte kann ich jedoch keine Gewähr übernehmen. Gesetzliche Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen bleiben unberührt.'
          ],
          ['h', 'Haftung für Links'],
          [
            'p',
            'Diese Website enthält Links zu externen Websites Dritter, auf deren Inhalte ich keinen Einfluss habe. Für diese fremden Inhalte ist stets der jeweilige Anbieter oder Betreiber der verlinkten Seiten verantwortlich. Bei Bekanntwerden von Rechtsverletzungen entferne ich entsprechende Links.'
          ],
          ['h', 'Urheberrecht'],
          [
            'p',
            'Die auf dieser Website erstellten Inhalte und Werke unterliegen dem deutschen Urheberrecht. Beiträge Dritter werden als solche gekennzeichnet. Jede Verwertung außerhalb der Grenzen des Urheberrechts bedarf der vorherigen Zustimmung des jeweiligen Rechteinhabers.'
          ]
        ]
      },
      en: {
        title: 'Legal Notice',
        note:
          'Prototype note: this information matches the legal notice of the existing website and is shown here as a local dialog.',
        blocks: [
          ['h', 'Provider Information'],
          ['p', ADDRESS],
          ['h', 'Contact'],
          ['p', 'Email: ' + MAIL_LINK],
          ['h', 'Responsible for Content'],
          ['p', 'Tedd Schreiner'],
          ['h', 'Dispute Resolution'],
          [
            'p',
            'I am neither obliged nor willing to participate in dispute resolution proceedings before a consumer arbitration board.'
          ],
          ['h', 'Liability for Content'],
          [
            'p',
            'The contents of this website have been created with care. However, I cannot guarantee the accuracy, completeness or timeliness of the content.'
          ],
          ['h', 'Liability for Links'],
          [
            'p',
            'This website contains links to external third-party websites over whose contents I have no control. The respective provider or operator is always responsible for the content of the linked pages.'
          ],
          ['h', 'Copyright'],
          [
            'p',
            'The content and works created on this website are subject to German copyright law. Contributions by third parties are marked as such where applicable.'
          ]
        ]
      }
    },
    datenschutz: {
      de: {
        title: 'Datenschutzerklärung',
        note:
          'Prototyp-Hinweis: Dieser Entwurf lädt kein Tracking und versendet keine Formulardaten. Der folgende Text entspricht der Datenschutzerklärung der bestehenden Website; Google Analytics und das Kontaktformular mit Resend betreffen die Live-Website.',
        blocks: [
          [
            'p',
            'In dieser Datenschutzerklärung informiere ich darüber, welche personenbezogenen Daten beim Besuch dieser Website und bei einer Kontaktaufnahme verarbeitet werden.'
          ],
          ['h', 'Verantwortlicher'],
          ['p', ADDRESS + '<br>E-Mail: ' + MAIL_LINK],
          ['h', 'Grundsätze'],
          [
            'p',
            'Diese Website ist eine statische Astro-Seite. Ich binde keine externen Webfonts und keine eingebetteten Inhalte von Drittplattformen ein. Google Analytics wird nur geladen, wenn Sie zuvor über den Cookie-Hinweis in die Statistik-Verarbeitung eingewilligt haben.'
          ],
          ['h', 'Hosting und Serverlogs'],
          [
            'p',
            'Beim Aufruf der Website werden technisch notwendige Daten verarbeitet, damit die Seite an Ihr Endgerät ausgeliefert werden kann. Dazu können insbesondere IP-Adresse, Datum und Uhrzeit des Abrufs, aufgerufene Datei, übertragene Datenmenge, Referrer-URL, Browser- und Betriebssysteminformationen sowie der anfragende Provider gehören.'
          ],
          [
            'p',
            'Die Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Mein berechtigtes Interesse liegt im sicheren, stabilen und effizienten Betrieb der Website. Soweit Hosting-Dienstleister oder Content-Delivery-Netzwerke eingesetzt werden, verarbeiten diese Daten im Rahmen der technischen Bereitstellung der Website.'
          ],
          ['h', 'Kontaktaufnahme'],
          [
            'p',
            'Wenn Sie mich per E-Mail kontaktieren, verarbeite ich die von Ihnen übermittelten Daten, insbesondere Ihre E-Mail-Adresse, den Inhalt der Nachricht und gegebenenfalls weitere von Ihnen angegebene Kontaktdaten. Die Verarbeitung erfolgt zur Bearbeitung der Anfrage auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Wenn die Anfrage auf den Abschluss oder die Durchführung eines Vertrags gerichtet ist, erfolgt die Verarbeitung zusätzlich auf Grundlage von Art. 6 Abs. 1 lit. b DSGVO.'
          ],
          [
            'p',
            'Wenn Sie das Kontaktformular nutzen, werden Name, E-Mail-Adresse, Organisation, Betreff, Nachricht, optional angehängte Dateien und technische Versanddaten verarbeitet, um die Anfrage an meine Kontaktadresse zu übermitteln. Für den technischen E-Mail-Versand wird Resend genutzt. Hochgeladene Dateien werden nicht dauerhaft auf dem Server gespeichert, sondern nur zur Weiterleitung der Anfrage verarbeitet. Bitte senden Sie keine sensiblen oder unnötigen Daten mit. Die Daten werden nicht für Newsletter, Tracking oder Werbung verwendet.'
          ],
          ['h', 'Cookies und lokale Speicherung'],
          [
            'p',
            'Diese Website speichert technisch notwendige lokale Einstellungen, insbesondere Ihre Cookie-Auswahl. Wenn Sie Statistik-Cookies ablehnen, wird Google Analytics nicht geladen und es werden keine Analytics-Cookies gesetzt. Wenn Sie Statistik-Cookies akzeptieren, kann Google Analytics Cookies wie <code>_ga</code> setzen, um wiederkehrende Besuche und Interaktionen statistisch auszuwerten.'
          ],
          ['cookie', 'Cookie-Einstellungen öffnen'],
          ['h', 'Google Analytics'],
          [
            'p',
            'Diese Website nutzt nach Ihrer Einwilligung Google Analytics 4, einen Webanalysedienst von Google. Anbieter ist Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland. Die Mess-ID lautet <code>G-W6T1TJ8W7N</code>.'
          ],
          [
            'p',
            'Google Analytics wird mit Consent Mode eingesetzt. Vor Ihrer Einwilligung ist die Analytics-Speicherung deaktiviert, das Google-Analytics-Skript wird nicht geladen und es werden keine Analytics-Events gesendet. Nach Ihrer Einwilligung werden insbesondere Seitenaufrufe und ausgewählte Interaktionen erfasst, zum Beispiel Klicks auf Projekt-, Blog-, Kontakt-, Social- und E-Mail-Links sowie erfolgreiche Kontaktformular-Anfragen.'
          ],
          [
            'p',
            'Die Verarbeitung erfolgt auf Grundlage Ihrer Einwilligung nach Art. 6 Abs. 1 lit. a DSGVO. Sie können Ihre Auswahl jederzeit über „Cookie-Einstellungen“ im Footer ändern oder widerrufen. Beim Widerruf werden lokal erreichbare Google-Analytics-Cookies gelöscht und keine weiteren Analytics-Events gesendet.'
          ],
          ['h', 'Empfänger personenbezogener Daten'],
          [
            'p',
            'Personenbezogene Daten werden nicht an Dritte verkauft oder zu Werbezwecken weitergegeben. Eine Weitergabe kann erfolgen, wenn sie zur technischen Bereitstellung der Website, zur Bearbeitung einer Anfrage, zur Erfüllung gesetzlicher Pflichten oder zur Wahrung berechtigter Interessen erforderlich ist.'
          ],
          ['h', 'Speicherdauer'],
          [
            'p',
            'Personenbezogene Daten werden nur so lange gespeichert, wie es für die jeweiligen Zwecke erforderlich ist oder gesetzliche Aufbewahrungspflichten bestehen. E-Mail-Anfragen lösche ich, wenn die Anfrage abschließend bearbeitet ist und keine gesetzlichen oder berechtigten Gründe für eine weitere Speicherung bestehen.'
          ],
          ['h', 'Ihre Rechte'],
          [
            'p',
            'Sie haben im Rahmen der gesetzlichen Voraussetzungen das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit sowie Widerspruch gegen bestimmte Verarbeitungen. Soweit eine Verarbeitung auf Einwilligung beruht, können Sie diese Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen.'
          ],
          [
            'p',
            'Sie haben außerdem das Recht, sich bei einer Datenschutzaufsichtsbehörde zu beschweren, wenn Sie der Ansicht sind, dass die Verarbeitung Ihrer personenbezogenen Daten gegen Datenschutzrecht verstößt.'
          ],
          ['h', 'Änderungen dieser Datenschutzerklärung'],
          [
            'p',
            'Ich passe diese Datenschutzerklärung an, wenn sich die Website, die eingesetzten Dienste oder die rechtlichen Anforderungen ändern.'
          ],
          ['h', 'Stand'],
          ['p', 'Juli 2026'],
          ['h', 'Hinweis'],
          [
            'p',
            'Diese Datenschutzerklärung ist auf die derzeitige Website mit zustimmungsbasiertem Google Analytics, ohne externe Einbettungen und ohne Marketing-Tracking zugeschnitten. Wenn später weitere Dienste wie Terminbuchung, Newsletter, Captcha, Karten, Videos oder Zahlungsfunktionen eingebunden werden, muss diese Erklärung entsprechend ergänzt werden.'
          ]
        ]
      },
      en: {
        title: 'Privacy Policy',
        note:
          'Prototype note: this draft loads no tracking and sends no form data. The following text matches the privacy policy of the existing website; Google Analytics and the contact form with Resend refer to the live website.',
        blocks: [
          [
            'p',
            'This privacy policy explains which personal data is processed when you visit this website or get in touch with me.'
          ],
          ['h', 'Controller'],
          ['p', ADDRESS + '<br>Email: ' + MAIL_LINK],
          ['h', 'General Principles'],
          [
            'p',
            'This website is a static Astro site. It does not load external webfonts or embedded third-party content. Google Analytics is only loaded if you explicitly consent to analytics via the cookie prompt.'
          ],
          ['h', 'Hosting and Server Logs'],
          [
            'p',
            'When you access the website, technically necessary data may be processed so that the site can be delivered to your device. This may include IP address, date and time of access, requested file, amount of data transferred, referrer URL, browser and operating system information, and the requesting provider.'
          ],
          ['h', 'Contact Requests'],
          [
            'p',
            'If you contact me by email, I process the data you provide, especially your email address, the content of the message and any additional contact details you include.'
          ],
          [
            'p',
            'If you use the contact form, name, email address, organization, subject, message and technical sending data are processed to forward the inquiry to my contact address. Resend is used for technical email delivery.'
          ],
          ['h', 'Cookies and Local Storage'],
          [
            'p',
            'This website stores technically necessary local settings, especially your cookie preference. If you reject analytics cookies, Google Analytics is not loaded and no analytics cookies are set.'
          ],
          ['cookie', 'Open cookie settings'],
          ['h', 'Google Analytics'],
          [
            'p',
            'After your consent, this website uses Google Analytics 4 provided by Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland. The measurement ID is <code>G-W6T1TJ8W7N</code>.'
          ],
          [
            'p',
            'Google Analytics is configured with Consent Mode. Before consent, analytics storage is disabled, the script is not loaded and no analytics events are sent.'
          ],
          ['h', 'Recipients of Personal Data'],
          [
            'p',
            'Personal data is not sold or shared for advertising purposes. Disclosure may take place where required for the technical provision of the website, handling an inquiry, fulfilling legal obligations or protecting legitimate interests.'
          ],
          ['h', 'Retention Period'],
          ['p', 'Personal data is stored only for as long as necessary for the respective purpose or as required by law.'],
          ['h', 'Your Rights'],
          [
            'p',
            'Subject to the applicable legal requirements, you have the right to access, rectification, erasure, restriction of processing, data portability and objection to certain processing activities.'
          ],
          ['h', 'Changes to This Privacy Policy'],
          [
            'p',
            'This privacy policy will be updated when the website, the services used or the legal requirements change.'
          ],
          ['h', 'Status'],
          ['p', 'July 2026']
        ]
      }
    }
  };

  // ---------------------------------------------------------------------------
  // Injected interface parts: cookie banner, legal dialogs, toast
  // ---------------------------------------------------------------------------
  function injectChrome() {
    var banner = [
      '<section class="cookie" id="cookie-banner" aria-labelledby="cookie-title" hidden>',
      '<div class="wrap cookie-inner">',
      '<div>',
      '<h2 id="cookie-title" tabindex="-1" data-en="Cookies &amp; local storage">Cookies &amp; lokale Speicherung</h2>',
      '<p data-en="Necessary settings (language, theme, cookie choice) are stored locally. Analytics stays off until you allow it.">Notwendige Einstellungen (Sprache, Design, Cookie-Auswahl) werden lokal gespeichert. Statistik bleibt aus, bis Sie sie erlauben.</p>',
      '<p class="muted" data-en="Prototype: no tracking is loaded.">Prototyp: Es wird kein Tracking geladen.</p>',
      '<p class="cookie-links">',
      '<button type="button" class="linklike" data-open="datenschutz" data-en="Privacy policy">Datenschutzerklärung</button>',
      '<button type="button" class="linklike" data-open="impressum" data-en="Legal notice">Impressum</button>',
      '</p>',
      '</div>',
      '<form id="cookie-form">',
      '<fieldset>',
      '<legend class="kicker" data-en="Categories">Kategorien</legend>',
      '<label class="check"><input type="checkbox" checked disabled>',
      '<span><strong data-en="Necessary">Notwendig</strong>',
      '<span class="d" data-en="Always active.">Immer aktiv.</span></span></label>',
      '<label class="check"><input type="checkbox" id="consent-statistics">',
      '<span><strong data-en="Analytics">Statistik</strong>',
      '<span class="d" data-en="Reach measurement (live website: Google Analytics 4), only after consent.">Reichweitenmessung (Live-Website: Google Analytics 4), nur nach Einwilligung.</span></span></label>',
      '</fieldset>',
      '<div class="cookie-actions">',
      '<button type="button" class="btn" data-consent="accept" data-en="Accept">Akzeptieren</button>',
      '<button type="button" class="btn" data-consent="save" data-en="Save selection">Auswahl speichern</button>',
      '<button type="button" class="btn" data-consent="reject" data-en="Reject">Ablehnen</button>',
      '</div>',
      '</form>',
      '</div>',
      '</section>'
    ].join('');

    function dialog(id) {
      return [
        '<dialog class="legal" id="dialog-' + id + '" aria-labelledby="dialog-' + id + '-title">',
        '<div class="legal-head">',
        '<h2 id="dialog-' + id + '-title"></h2>',
        '<button type="button" class="btn" data-close-dialog data-en="Close">Schließen</button>',
        '</div>',
        '<div class="legal-body" tabindex="0"></div>',
        '</dialog>'
      ].join('');
    }

    var skip = document.querySelector('.skip');
    var anchor = skip ? skip.nextSibling : document.body.firstChild;
    var top = document.createElement('div');
    top.innerHTML = banner;
    document.body.insertBefore(top.firstChild, anchor);

    var bottom = document.createElement('div');
    bottom.innerHTML =
      dialog('impressum') +
      dialog('datenschutz') +
      '<div class="toast" id="toast" role="status" aria-live="polite" hidden></div>';
    while (bottom.firstChild) {
      document.body.appendChild(bottom.firstChild);
    }
  }

  // ---------------------------------------------------------------------------
  // Language
  // ---------------------------------------------------------------------------
  var ATTRS = ['aria-label', 'alt', 'title', 'placeholder', 'content'];
  var lang = 'de';

  function t(key) {
    return TEXT[lang][key];
  }

  function applyLang(next) {
    lang = next === 'en' ? 'en' : 'de';
    root.lang = lang;

    each('[data-en]', function (el) {
      if (!el.hasAttribute('data-de')) {
        el.setAttribute('data-de', el.innerHTML);
      }
      el.innerHTML = el.getAttribute(lang === 'en' ? 'data-en' : 'data-de');
    });

    ATTRS.forEach(function (name) {
      each('[data-en-' + name + ']', function (el) {
        var keep = 'data-de-' + name;
        if (!el.hasAttribute(keep)) {
          el.setAttribute(keep, el.getAttribute(name) || '');
        }
        el.setAttribute(name, el.getAttribute(lang === 'en' ? 'data-en-' + name : keep));
      });
    });

    each('.lang button', function (button) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-lang') === lang));
    });

    renderLegal();
    updateThemeLabel();
    updateInternalLinks();
  }

  function renderLegal() {
    ['impressum', 'datenschutz'].forEach(function (id) {
      var dialogEl = document.getElementById('dialog-' + id);
      if (!dialogEl) {
        return;
      }
      var content = LEGAL[id][lang];
      var html = '<p class="note">' + content.note + '</p>';
      content.blocks.forEach(function (block) {
        if (block[0] === 'h') {
          html += '<h3>' + block[1] + '</h3>';
        } else if (block[0] === 'cookie') {
          html += '<p><button type="button" class="btn" data-open="cookies">' + block[1] + '</button></p>';
        } else {
          html += '<p>' + block[1] + '</p>';
        }
      });
      dialogEl.querySelector('h2').textContent = content.title;
      dialogEl.querySelector('.legal-body').innerHTML = html;
    });
  }

  // Carry language and an explicit theme choice across the two pages via the URL as well,
  // because some browsers isolate localStorage per file when opened via file://.
  function updateInternalLinks() {
    var explicitTheme = root.getAttribute('data-theme');
    each('a[href]', function (link) {
      var raw = link.getAttribute('data-href') || link.getAttribute('href');
      if (!/^(index|detail)\.html/.test(raw)) {
        return;
      }
      link.setAttribute('data-href', raw);
      var hashAt = raw.indexOf('#');
      var hash = hashAt >= 0 ? raw.slice(hashAt) : '';
      var path = hashAt >= 0 ? raw.slice(0, hashAt) : raw;
      var queryAt = path.indexOf('?');
      var query = queryAt >= 0 ? path.slice(queryAt + 1).split('&') : [];
      path = queryAt >= 0 ? path.slice(0, queryAt) : path;
      if (lang !== 'de') {
        query.push('lang=' + lang);
      }
      if (explicitTheme) {
        query.push('theme=' + explicitTheme);
      }
      link.setAttribute('href', path + (query.length ? '?' + query.join('&') : '') + hash);
    });
  }

  // ---------------------------------------------------------------------------
  // Theme
  // ---------------------------------------------------------------------------
  var darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function activeTheme() {
    var explicit = root.getAttribute('data-theme');
    if (explicit === 'dark' || explicit === 'light') {
      return explicit;
    }
    return darkQuery && darkQuery.matches ? 'dark' : 'light';
  }

  function updateThemeLabel() {
    var label = activeTheme() === 'dark' ? t('toLight') : t('toDark');
    each('[data-theme-toggle]', function (button) {
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
    });
  }

  function initTheme() {
    each('[data-theme-toggle]', function (button) {
      button.addEventListener('click', function () {
        var next = activeTheme() === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        store.set('theme', next);
        updateThemeLabel();
        updateInternalLinks();
      });
    });
    if (darkQuery) {
      var onChange = function () {
        updateThemeLabel();
      };
      if (darkQuery.addEventListener) {
        darkQuery.addEventListener('change', onChange);
      } else if (darkQuery.addListener) {
        darkQuery.addListener(onChange);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Toast
  // ---------------------------------------------------------------------------
  var toastTimer = null;

  function toast(message) {
    var el = document.getElementById('toast');
    if (!el) {
      return;
    }
    el.textContent = message;
    el.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.hidden = true;
      el.textContent = '';
    }, 6000);
  }

  // ---------------------------------------------------------------------------
  // Cookie consent (opt-in, changeable at any time, stored locally only)
  // ---------------------------------------------------------------------------
  var bannerOpener = null;

  function readConsent() {
    try {
      var parsed = JSON.parse(store.get('consent'));
      return parsed && typeof parsed.statistics === 'boolean' ? parsed : null;
    } catch (error) {
      return null;
    }
  }

  function reserveBannerSpace() {
    var banner = document.getElementById('cookie-banner');
    var space = banner && !banner.hidden ? banner.offsetHeight : 0;
    document.body.style.paddingBottom = space ? space + 'px' : '';
    root.style.scrollPaddingBottom = space ? space + 'px' : '';
  }

  function openBanner(opener) {
    var banner = document.getElementById('cookie-banner');
    var consent = readConsent();
    document.getElementById('consent-statistics').checked = Boolean(consent && consent.statistics);
    banner.hidden = false;
    reserveBannerSpace();
    bannerOpener = opener || null;
    if (opener) {
      document.getElementById('cookie-title').focus();
    }
  }

  function closeBanner() {
    var banner = document.getElementById('cookie-banner');
    banner.hidden = true;
    reserveBannerSpace();
    if (bannerOpener && document.body.contains(bannerOpener)) {
      bannerOpener.focus();
    }
    bannerOpener = null;
  }

  function saveConsent(statistics) {
    store.set(
      'consent',
      JSON.stringify({ necessary: true, statistics: Boolean(statistics), savedAt: new Date().toISOString() })
    );
    closeBanner();
    toast(statistics ? t('consentOn') : t('consentOff'));
  }

  function initConsent() {
    var banner = document.getElementById('cookie-banner');
    each('[data-consent]', function (button) {
      button.addEventListener('click', function () {
        var action = button.getAttribute('data-consent');
        if (action === 'accept') {
          saveConsent(true);
        } else if (action === 'reject') {
          saveConsent(false);
        } else {
          saveConsent(document.getElementById('consent-statistics').checked);
        }
      });
    });
    // Escape only dismisses the banner once a choice exists; the first decision stays explicit.
    banner.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && readConsent()) {
        closeBanner();
      }
    });
    window.addEventListener('resize', reserveBannerSpace);
    if (!readConsent()) {
      openBanner(null);
    }
  }

  // ---------------------------------------------------------------------------
  // Legal dialogs and generic open triggers
  // ---------------------------------------------------------------------------
  function closeDialogs() {
    each('dialog.legal', function (dialogEl) {
      if (dialogEl.open) {
        dialogEl.close();
      }
    });
  }

  function openLegal(id) {
    var dialogEl = document.getElementById('dialog-' + id);
    if (!dialogEl) {
      return;
    }
    closeDialogs();
    if (typeof dialogEl.showModal === 'function') {
      dialogEl.showModal();
    } else {
      dialogEl.setAttribute('open', '');
    }
    dialogEl.querySelector('.legal-body').scrollTop = 0;
  }

  function initDialogs() {
    document.addEventListener('click', function (event) {
      var target = event.target;
      if (!target || !target.closest) {
        return;
      }
      var opener = target.closest('[data-open]');
      if (opener) {
        var id = opener.getAttribute('data-open');
        if (id === 'cookies') {
          // When triggered from inside a dialog, return focus to the footer control afterwards.
          var insideDialog = opener.closest('dialog');
          closeDialogs();
          openBanner(insideDialog ? document.querySelector('.site-footer [data-open="cookies"]') : opener);
        } else {
          openLegal(id);
        }
        return;
      }
      if (target.closest('[data-close-dialog]')) {
        closeDialogs();
        return;
      }
      // A click on the backdrop lands on the dialog element itself.
      if (target.nodeName === 'DIALOG') {
        target.close();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Header: language buttons and mobile menu
  // ---------------------------------------------------------------------------
  function initHeader() {
    each('.lang button', function (button) {
      button.addEventListener('click', function () {
        var next = button.getAttribute('data-lang');
        store.set('lang', next);
        applyLang(next);
      });
    });

    var header = document.querySelector('.site-header');
    var menuButton = document.querySelector('.menu-btn');
    if (!header || !menuButton) {
      return;
    }

    function setMenu(open) {
      if (open) {
        header.setAttribute('data-open', '');
      } else {
        header.removeAttribute('data-open');
      }
      menuButton.setAttribute('aria-expanded', String(open));
    }

    menuButton.addEventListener('click', function () {
      setMenu(!header.hasAttribute('data-open'));
    });
    each('.site-nav a', function (link) {
      link.addEventListener('click', function () {
        setMenu(false);
      });
    });
    header.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && header.hasAttribute('data-open')) {
        setMenu(false);
        menuButton.focus();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Current section in navigation / table of contents
  // ---------------------------------------------------------------------------
  function initSpy() {
    if (!('IntersectionObserver' in window)) {
      return;
    }
    var links = {};
    each('[data-spy] a[href^="#"]', function (link) {
      var id = link.getAttribute('href').slice(1);
      if (document.getElementById(id)) {
        (links[id] = links[id] || []).push(link);
      }
    });
    var ids = Object.keys(links);
    if (!ids.length) {
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            return;
          }
          ids.forEach(function (id) {
            links[id].forEach(function (link) {
              if (id === entry.target.id) {
                link.setAttribute('aria-current', 'location');
              } else if (link.getAttribute('aria-current') === 'location') {
                link.removeAttribute('aria-current');
              }
            });
          });
        });
      },
      { rootMargin: '-30% 0px -60% 0px' }
    );
    ids.forEach(function (id) {
      observer.observe(document.getElementById(id));
    });
  }

  // ---------------------------------------------------------------------------
  // Case studies: open the disclosure a hash points to
  // ---------------------------------------------------------------------------
  function openHashTarget() {
    var id = window.location.hash.slice(1);
    if (!id) {
      return;
    }
    var target = document.getElementById(id);
    var details = target && target.closest ? target.closest('details') : null;
    if (details && !details.open) {
      details.open = true;
    }
  }

  // ---------------------------------------------------------------------------
  // Contact composer: builds a mail draft locally, never sends anything itself
  // ---------------------------------------------------------------------------
  function initComposer() {
    var form = document.getElementById('composer');
    if (!form) {
      return;
    }
    var status = document.getElementById('composer-status');
    var fields = {
      name: document.getElementById('composer-name'),
      org: document.getElementById('composer-org'),
      message: document.getElementById('composer-message')
    };

    function kind() {
      var checked = form.querySelector('input[name="kind"]:checked');
      return checked && checked.value === 'project' ? 'project' : 'role';
    }

    function setKind(value) {
      var radio = form.querySelector('input[name="kind"][value="' + value + '"]');
      if (radio) {
        radio.checked = true;
      }
      syncHints();
    }

    function syncHints() {
      each('[data-kind-hint]', function (hint) {
        hint.hidden = hint.getAttribute('data-kind-hint') !== kind();
      }, form);
    }

    function setError(field, invalid) {
      var error = document.getElementById(field.id + '-error');
      if (invalid) {
        field.setAttribute('aria-invalid', 'true');
      } else {
        field.removeAttribute('aria-invalid');
      }
      if (error) {
        error.hidden = !invalid;
      }
    }

    function validate() {
      var firstInvalid = null;
      [fields.name, fields.message].forEach(function (field) {
        var invalid = !field.value.trim();
        setError(field, invalid);
        if (invalid && !firstInvalid) {
          firstInvalid = field;
        }
      });
      if (firstInvalid) {
        status.textContent = t('invalid');
        firstInvalid.focus();
        return false;
      }
      return true;
    }

    function draft() {
      var kindLabel = kind() === 'project' ? t('kindProject') : t('kindRole');
      var name = fields.name.value.trim();
      var org = fields.org.value.trim();
      var lines = [t('labelKind') + ': ' + kindLabel, t('labelName') + ': ' + name];
      if (org) {
        lines.push(t('labelOrg') + ': ' + org);
      }
      lines.push('', fields.message.value.trim());
      return {
        subject: t('subject') + ' ' + kindLabel + ' – ' + (org || name),
        body: lines.join('\n')
      };
    }

    function copyText(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text);
      }
      return new Promise(function (resolve, reject) {
        var area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        var ok = false;
        try {
          ok = document.execCommand('copy');
        } catch (error) {
          ok = false;
        }
        document.body.removeChild(area);
        if (ok) {
          resolve();
        } else {
          reject(new Error('copy'));
        }
      });
    }

    each('input[name="kind"]', function (radio) {
      radio.addEventListener('change', syncHints);
    }, form);

    [fields.name, fields.message].forEach(function (field) {
      field.addEventListener('input', function () {
        if (field.value.trim()) {
          setError(field, false);
        }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!validate()) {
        return;
      }
      var mail = draft();
      window.location.href =
        'mailto:' + MAIL + '?subject=' + encodeURIComponent(mail.subject) + '&body=' + encodeURIComponent(mail.body);
      status.textContent = t('draftOpened');
    });

    document.getElementById('composer-copy').addEventListener('click', function () {
      if (!validate()) {
        return;
      }
      var mail = draft();
      copyText(mail.subject + '\n\n' + mail.body).then(
        function () {
          status.textContent = t('copied');
        },
        function () {
          status.textContent = t('copyFailed');
        }
      );
    });

    // Entry-path links preselect the matching inquiry type.
    each('[data-inquiry]', function (link) {
      link.addEventListener('click', function () {
        setKind(link.getAttribute('data-inquiry'));
      });
    });

    var requested = queryParam('anfrage');
    setKind(requested === 'projekt' ? 'project' : 'role');
    form.noValidate = true;
  }

  // ---------------------------------------------------------------------------
  // Start
  // ---------------------------------------------------------------------------
  injectChrome();
  initTheme();
  initHeader();
  initDialogs();
  initComposer();

  var requestedLang = queryParam('lang') || store.get('lang');
  applyLang(requestedLang === 'en' ? 'en' : 'de');

  initConsent();
  initSpy();
  openHashTarget();
  window.addEventListener('hashchange', openHashTarget);

  each('[data-action="print"]', function (button) {
    button.addEventListener('click', function () {
      window.print();
    });
  });
})();
