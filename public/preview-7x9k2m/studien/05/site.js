(() => {
  "use strict";

  const root = document.documentElement;
  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const storageKey = "astra-6-3-xhigh:preferences";
  const system = matchMedia("(prefers-color-scheme: dark)");
  const params = new URLSearchParams(location.search);
  const notice = one(".notice");
  const cookies = one("#cookies");
  const panel = one(".cookie-inner");
  const remember = one("#remember");
  const legal = one(".legal");
  const themeButton = one(".theme");
  const menu = one(".menu");
  const nav = one("#nav");
  const status = one("#status");

  function readChoice() {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey));
      return typeof value?.remember === "boolean" ? value : null;
    } catch {
      return null;
    }
  }

  let choice = readChoice();
  let language = (choice?.language ?? params.get("lang")) === "en" ? "en" : "de";
  let theme = choice?.theme ?? params.get("theme");
  if (!["light", "dark"].includes(theme)) theme = null;

  // Without opt-in, carry display settings through internal links only.
  const routes = all('a[href^="index.html"], a[href^="detail.html"]').map(link => {
    const [page, hash] = link.getAttribute("href").split("#");
    return { link, page, hash };
  });

  function updateRoutes() {
    const query = new URLSearchParams();
    if (!choice?.remember || location.protocol === "file:") {
      if (language === "en") query.set("lang", language);
      if (theme) query.set("theme", theme);
    }
    for (const { link, page, hash } of routes) {
      link.setAttribute("href", page + (query.size ? "?" + query : "") + (hash ? "#" + hash : ""));
    }
  }

  function storeChoice() {
    choice = choice.remember ? { remember: true, language, theme } : { remember: false };
    try {
      localStorage.setItem(storageKey, JSON.stringify(choice));
      return true;
    } catch {
      // Private or sandboxed file viewers can disable Web Storage.
      choice = null;
      status.className = "storage-warning";
      status.textContent = language === "en"
        ? "Storage is blocked. Your selection only applies to this page."
        : "Speicherung blockiert. Die Auswahl gilt nur auf dieser Seite.";
      return false;
    }
  }

  const translations = all("[data-en], [data-alt], [data-label], [data-subject]").map(node => {
    const key = ["en", "alt", "label", "subject"].find(key => key in node.dataset);
    const attribute = { alt: "alt", label: "aria-label", subject: "href" }[key];
    const de = attribute ? node.getAttribute(attribute) : node.textContent;
    const en = key === "subject"
      ? "mailto:info@teddschreiner.de?subject=" + encodeURIComponent(node.dataset.subject)
      : node.dataset[key];
    return { node, attribute, de, en };
  });

  function render() {
    root.lang = language;
    root.dataset.theme = theme || (system.matches ? "dark" : "light");
    themeButton.setAttribute("aria-pressed", String(root.dataset.theme === "dark"));
    for (const item of translations) {
      if (item.attribute) item.node.setAttribute(item.attribute, item[language]);
      else item.node.textContent = item[language];
    }
    themeButton.title = themeButton.getAttribute("aria-label");
    for (const button of all("[data-lang]")) {
      button.setAttribute("aria-pressed", String(button.dataset.lang === language));
    }
    updateRoutes();
  }

  function changeDisplay() {
    if (choice?.remember) storeChoice();
    render();
  }

  for (const button of all("[data-lang]")) {
    button.addEventListener("click", () => {
      language = button.dataset.lang;
      changeDisplay();
    });
  }
  themeButton.addEventListener("click", () => {
    theme = root.dataset.theme === "dark" ? "light" : "dark";
    changeDisplay();
  });
  system.addEventListener("change", () => { if (!theme) render(); });

  function toggleMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("expanded", open);
    if (open) nav.querySelector("a").focus({ preventScroll: true });
  }
  menu.addEventListener("click", () => toggleMenu(!nav.classList.contains("expanded")));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("expanded")) {
      toggleMenu(false);
      menu.focus();
    }
  });
  document.addEventListener("click", event => {
    if (!menu.contains(event.target)) toggleMenu(false);
  });
  document.addEventListener("focusin", event => {
    if (!nav.contains(event.target) && event.target !== menu) toggleMenu(false);
  });
  matchMedia("(max-width: 880px)").addEventListener("change", () => toggleMenu(false));

  function setInquiry(value) {
    one('input[value="' + value + '"]').checked = true;
    one("#role").hidden = value !== "role";
    one("#project").hidden = value !== "project";
  }
  for (const input of all('[name="inquiry"]')) {
    input.addEventListener("change", () => setInquiry(input.value));
  }
  for (const link of all("[data-inquiry]")) {
    link.addEventListener("click", () => setInquiry(link.dataset.inquiry));
  }
  one(".print")?.addEventListener("click", () => window.print());

  for (const button of all("[data-open]")) {
    button.addEventListener("click", () => {
      const target = button.dataset.open;
      if (target === "cookies") {
        remember.checked = Boolean(choice?.remember);
        cookies.append(panel);
        notice.hidden = true;
        cookies.showModal();
        return;
      }
      const copy = notices[language][target];
      one("#legal-title").textContent = copy.title;
      one(".legal-copy").innerHTML = copy.html;
      legal.showModal();
      legal.scrollTop = 0;
    });
  }

  for (const close of all(".close")) {
    close.addEventListener("click", () => close.closest("dialog").close());
  }

  let answered = Boolean(choice);
  cookies.addEventListener("close", () => {
    notice.append(panel);
    notice.hidden = answered;
  });
  for (const button of all("[data-consent]")) {
    button.addEventListener("click", () => {
      const action = button.dataset.consent;
      choice = { remember: action === "accept" || (action === "save" && remember.checked) };
      answered = true;
      if (storeChoice()) {
        status.className = "sr";
        status.textContent = language === "en" ? "Choice saved." : "Auswahl gespeichert.";
      }
      updateRoutes();
      notice.hidden = true;
      if (cookies.open) cookies.close();
    });
  }
  notice.hidden = answered;
  const measureNotice = () => {
    const height = getComputedStyle(notice).position === "fixed" ? notice.offsetHeight : 0;
    root.style.setProperty("--notice-height", height + "px");
  };
  new ResizeObserver(measureNotice).observe(notice);
  window.addEventListener("resize", measureNotice);

  // A fan of curves shares the same geometry on the portrait and CV.
  for (const wave of all(".wave")) {
    for (let i = 0; i <= 23; i++) {
      const t = i / 23;
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d",
        "M0 " + (136 + 85*t) +
        " C165 " + (138 + 88*t) + " 186 " + (37 + 22*t) + " 319 " + (88 + 64*t) +
        " S538 " + (281 - 264*t) + " 760 " + (68 - 44*t));
      wave.append(path);
    }
  }

  render();
  measureNotice();
  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    choice = readChoice();
    if (choice?.remember) {
      language = choice.language === "en" ? "en" : "de";
      theme = ["dark", "light"].includes(choice.theme) ? choice.theme : null;
    }
    if (choice) notice.hidden = answered = true;
    render();
  });
})();

// Local copies of the site notices, adapted to the features of this preview.
const notices = {
  de: {
    impressum: {
      title: "Impressum",
      html: `
        <h3>Angaben gemäß § 5 DDG</h3>
        <p>Tedd Schreiner<br> Nordring 56<br> 59929 Brilon<br> Deutschland</p>
        <h3>Kontakt</h3>
        <p>E-Mail: <a href="mailto:info@teddschreiner.de">info@teddschreiner.de</a></p>
        <h3>Verantwortlich für den Inhalt</h3>
        <p>Verantwortlich für journalistisch-redaktionelle Inhalte im Sinne von § 18 Abs. 2 MStV:</p>
        <p>Tedd Schreiner<br> Nordring 56<br> 59929 Brilon</p>
        <h3>Verbraucherstreitbeilegung</h3>
        <p>Ich bin nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
        <h3>Haftung für Inhalte</h3>
        <p>Die Inhalte dieser Website wurden mit Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte kann ich jedoch keine Gewähr übernehmen. Gesetzliche Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen bleiben unberührt.</p>
        <h3>Haftung für Links</h3>
        <p>Diese Website enthält Links zu externen Websites Dritter, auf deren Inhalte ich keinen Einfluss habe. Für diese fremden Inhalte ist stets der jeweilige Anbieter oder Betreiber der verlinkten Seiten verantwortlich. Bei Bekanntwerden von Rechtsverletzungen entferne ich entsprechende Links.</p>
        <h3>Urheberrecht</h3>
        <p>Die auf dieser Website erstellten Inhalte und Werke unterliegen dem deutschen Urheberrecht. Beiträge Dritter werden als solche gekennzeichnet. Jede Verwertung außerhalb der Grenzen des Urheberrechts bedarf der vorherigen Zustimmung des jeweiligen Rechteinhabers.</p>
      `
    },
    datenschutz: {
      title: "Datenschutzerklärung",
      html: `
        <p>In dieser Datenschutzerklärung informiere ich darüber, welche personenbezogenen Daten beim Besuch dieser Website und bei einer Kontaktaufnahme verarbeitet werden.</p>
        <h3>Verantwortlicher</h3>
        <p>Tedd Schreiner<br> Nordring 56<br> 59929 Brilon<br> Deutschland<br> E-Mail: <a href="mailto:info@teddschreiner.de">info@teddschreiner.de</a></p>
        <h3>Grundsätze</h3>
        <p>Diese statische Vorschau lädt keine externen Webfonts oder eingebetteten Inhalte von Drittplattformen. Sie nutzt weder Google Analytics noch ein Kontaktformular. E-Mail-Links öffnen Ihr eigenes E-Mail-Programm.</p>
        <h3>Hosting und Serverlogs</h3>
        <p>Beim Aufruf der Website werden technisch notwendige Daten verarbeitet, damit die Seite an Ihr Endgerät ausgeliefert werden kann. Dazu können insbesondere IP-Adresse, Datum und Uhrzeit des Abrufs, aufgerufene Datei, übertragene Datenmenge, Referrer-URL, Browser- und Betriebssysteminformationen sowie der anfragende Provider gehören.</p>
        <p>Die Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Mein berechtigtes Interesse liegt im sicheren, stabilen und effizienten Betrieb der Website. Soweit Hosting-Dienstleister oder Content-Delivery-Netzwerke eingesetzt werden, verarbeiten diese Daten im Rahmen der technischen Bereitstellung der Website.</p>
        <h3>Kontaktaufnahme</h3>
        <p>Wenn Sie mich per E-Mail kontaktieren, verarbeite ich die von Ihnen übermittelten Daten, insbesondere Ihre E-Mail-Adresse, den Inhalt der Nachricht und gegebenenfalls weitere von Ihnen angegebene Kontaktdaten. Die Verarbeitung erfolgt zur Bearbeitung der Anfrage auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Wenn die Anfrage auf den Abschluss oder die Durchführung eines Vertrags gerichtet ist, erfolgt die Verarbeitung zusätzlich auf Grundlage von Art. 6 Abs. 1 lit. b DSGVO.</p>
        <h3>Cookies und lokale Speicherung</h3>
        <p>Diese Vorschau setzt keine Tracking-Cookies. Der Browser speichert Ihre Cookie-Auswahl lokal. Nur mit Ihrer Einwilligung merkt er sich dort auch Sprache und Farbschema. Über „Cookie-Einstellungen“ im Footer können Sie die Auswahl jederzeit ändern und gespeicherte Anzeigeeinstellungen entfernen.</p>
        <h3>Empfänger personenbezogener Daten</h3>
        <p>Personenbezogene Daten werden nicht an Dritte verkauft oder zu Werbezwecken weitergegeben. Eine Weitergabe kann erfolgen, wenn sie zur technischen Bereitstellung der Website, zur Bearbeitung einer Anfrage, zur Erfüllung gesetzlicher Pflichten oder zur Wahrung berechtigter Interessen erforderlich ist.</p>
        <h3>Speicherdauer</h3>
        <p>Personenbezogene Daten werden nur so lange gespeichert, wie es für die jeweiligen Zwecke erforderlich ist oder gesetzliche Aufbewahrungspflichten bestehen. E-Mail-Anfragen lösche ich, wenn die Anfrage abschließend bearbeitet ist und keine gesetzlichen oder berechtigten Gründe für eine weitere Speicherung bestehen.</p>
        <h3>Ihre Rechte</h3>
        <p>Sie haben im Rahmen der gesetzlichen Voraussetzungen das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit sowie Widerspruch gegen bestimmte Verarbeitungen. Soweit eine Verarbeitung auf Einwilligung beruht, können Sie diese Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen.</p>
        <p>Sie haben außerdem das Recht, sich bei einer Datenschutzaufsichtsbehörde zu beschweren, wenn Sie der Ansicht sind, dass die Verarbeitung Ihrer personenbezogenen Daten gegen Datenschutzrecht verstößt.</p>
        <h3>Änderungen dieser Datenschutzerklärung</h3>
        <p>Ich passe diese Datenschutzerklärung an, wenn sich die Website, die eingesetzten Dienste oder die rechtlichen Anforderungen ändern.</p>
        <h3>Stand</h3>
        <p>Juli 2026</p>
      `
    }
  },
  en: {
    impressum: {
      title: "Legal Notice",
      html: `
        <h3>Provider Information</h3>
        <p>Tedd Schreiner<br> Nordring 56<br> 59929 Brilon<br> Germany</p>
        <h3>Contact</h3>
        <p>Email: <a href="mailto:info@teddschreiner.de">info@teddschreiner.de</a></p>
        <h3>Responsible for Content</h3>
        <p>Tedd Schreiner</p>
        <h3>Dispute Resolution</h3>
        <p>I am neither obliged nor willing to participate in dispute resolution proceedings before a consumer arbitration board.</p>
        <h3>Liability for Content</h3>
        <p>The contents of this website have been created with care. However, I cannot guarantee the accuracy, completeness or timeliness of the content.</p>
        <h3>Liability for Links</h3>
        <p>This website contains links to external third-party websites over whose contents I have no control. The respective provider or operator is always responsible for the content of the linked pages.</p>
        <h3>Copyright</h3>
        <p>The content and works created on this website are subject to German copyright law. Contributions by third parties are marked as such where applicable.</p>
      `
    },
    datenschutz: {
      title: "Privacy Policy",
      html: `
        <p>This privacy policy explains which personal data is processed when you visit this website or get in touch with me.</p>
        <h3>Controller</h3>
        <p>Tedd Schreiner<br> Nordring 56<br> 59929 Brilon<br> Germany<br> Email: <a href="mailto:info@teddschreiner.de">info@teddschreiner.de</a></p>
        <h3>General Principles</h3>
        <p>This static preview does not load external webfonts or embedded third-party content. It uses neither Google Analytics nor a contact form. Email links open your own email app.</p>
        <h3>Hosting and Server Logs</h3>
        <p>When you access the website, technically necessary data may be processed so that the site can be delivered to your device. This may include IP address, date and time of access, requested file, amount of data transferred, referrer URL, browser and operating system information, and the requesting provider.</p>
        <h3>Contact Requests</h3>
        <p>If you contact me by email, I process the data you provide, especially your email address, the content of the message and any additional contact details you include.</p>
        <h3>Cookies and Local Storage</h3>
        <p>This preview sets no tracking cookies. Your browser stores your cookie choice locally. With your consent it also remembers your language and theme. You can change your choice and clear saved display preferences at any time using “Cookie settings” in the footer.</p>
        <h3>Recipients of Personal Data</h3>
        <p>Personal data is not sold or shared for advertising purposes. Disclosure may take place where required for the technical provision of the website, handling an inquiry, fulfilling legal obligations or protecting legitimate interests.</p>
        <h3>Retention Period</h3>
        <p>Personal data is stored only for as long as necessary for the respective purpose or as required by law.</p>
        <h3>Your Rights</h3>
        <p>Subject to the applicable legal requirements, you have the right to access, rectification, erasure, restriction of processing, data portability and objection to certain processing activities.</p>
        <h3>Changes to This Privacy Policy</h3>
        <p>This privacy policy will be updated when the website, the services used or the legal requirements change.</p>
        <h3>Status</h3>
        <p>July 2026</p>
      `
    }
  }
};
