'use strict';
const root = document.documentElement;
const cv = document.body.dataset.page === 'cv';
const header = document.querySelector('header');
const footer = document.querySelector('footer');
const logo = `<svg viewBox="0 0 49 30" aria-hidden="true" class="mark"><path fill="currentColor" d="M0 1h25l-5 7h-5v21H7V8H0zM28 1h21l-5 7H29v4h17v11l-5 6H18l5-7h15v-4H21v-9z"/></svg>`;
const paths = {
  right:'M3 12h17M13 5l7 7-7 7',
  down:'M12 3v17m-7-7 7 7 7-7', up:'M12 21V4m-7 7 7-7 7 7',
  diagonal:'M4 20 20 4M5 4h15v15', close:'M4 4l16 16M20 4 4 20',
  moon:'M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z',
  sun:'M12 1V4M12 20v3M1 12H4M20 12h3M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  menu:'M2 8h20M2 16h20'
};
const icon = name => `<i data-icon="${name}"></i>`;
const trans = (de,en) => `<span data-en="${en}">${de}</span>`;
const address = 'info@teddschreiner.de';
const email = `<a href="mailto:${address}">${address}</a>`;
const contact = `<address>Tedd Schreiner<br>Nordring 56<br>59929 Brilon, ${trans('Deutschland','Germany')}<br>${email}</address>`;

header.innerHTML = `
  <a class="skip" href="#main" data-en="Skip to content">Zum Inhalt</a>
  <div class="wrap bar">
    <a class="brand" href="index.html" data-label="Tedd Schreiner – Startseite|Tedd Schreiner – home">${logo}<span>DevOps Engineer</span></a>
    <div class="tools">
      <button id="language" data-label="Switch to English|Auf Deutsch wechseln"><span lang="de">DE</span><span class="slash">/</span><span lang="en">EN</span></button>
      <button id="theme">${icon('moon')}${icon('sun')}</button>
      <button id="toggle" aria-controls="navigation" aria-expanded="false" data-label="Menü|Menu">${icon('menu')}${icon('close')}</button>
    </div>
    <nav id="navigation" data-label="Hauptnavigation|Main navigation">
      ${cv ? '<a href="index.html" data-en="Home">Startseite</a>' : ''}
      <a href="${cv?'index.html':''}#projekte" data-en="Projects">Projekte</a>
      <a href="detail.html" ${cv?'aria-current="page"':''} data-en="Profile & CV">Profil &amp; CV</a>
      <a href="#kontakt" data-en="Contact">Kontakt</a>
    </nav>
  </div>`;

const profiles = [
  ['LinkedIn','https://www.linkedin.com/in/teddschreiner/'],
  ['GitHub','https://github.com/tschreiner'],
  ['XING','https://www.xing.com/profile/Tedd_Schreiner']
];

footer.innerHTML = `
  <section id="kontakt" aria-labelledby="contact-title">
    <div class="wrap">
      <div class="contact-top">
        <h2 id="contact-title" data-en="Get in touch">Kontakt</h2>
        <a href="#oben" class="up">${trans('Nach oben','Back to top')}${icon('up')}</a>
      </div>
      <div class="contact-actions">
        <a class="text-link" data-mail="job" href="mailto:${address}">${trans('Festanstellung besprechen','Discuss a permanent role')}${icon('diagonal')}</a>
        <button class="text-link" data-open="project">${trans('Freelance-Projekt anfragen','Discuss a freelance project')}${icon('diagonal')}</button>
      </div>
      <a class="mail" href="mailto:${address}">${address}${icon('diagonal')}</a>
      <div class="networks">${profiles.map(([label, url])=>`<a href="${url}" rel="noreferrer">${label}${icon('diagonal')}</a>`).join('')}</div>
    </div>
  </section>
  <div class="wrap end">
    <span>${logo} © Tedd Schreiner</span>
    <div>
      <button data-open="legal" data-en="Legal notice">Impressum</button>
      <button data-open="privacy" data-en="Privacy">Datenschutz</button>
      <button data-open="settings" data-en="Cookie settings">Cookie-Einstellungen</button>
    </div>
  </div>`;

function dialog(id,de,en,body) {
  return `<dialog id="${id}" aria-labelledby="${id}-title">
    <div class="dialog-head">
      <h2 id="${id}-title" data-en="${en}">${de}</h2>
      <button class="close" data-label="Schließen|Close" autofocus>${icon('close')}</button>
    </div>
    <div class="dialog-body">${body}</div>
  </dialog>`;
}

function choices(field) {
  return `<label class="opt"><input type="checkbox" id="${field}">${trans('Sprache und Farbschema merken','Remember language and theme')}</label>
    <div class="choices">
      <button data-choice="accept" data-en="Accept">Akzeptieren</button>
      <button data-choice="save" data-en="Save selection">Auswahl speichern</button>
      <button data-choice="deny" data-en="Decline">Ablehnen</button>
    </div>`;
}

document.body.insertAdjacentHTML('beforeend', `
  <aside id="consent" aria-labelledby="cookie-title" hidden>
    <div class="wrap">
      <div>
        <strong id="cookie-title" data-en="Cookie settings">Cookie-Einstellungen</strong>
        <p>${trans('Nur lokal. Kein Tracking.','Local only. No tracking.')} <button class="inline" data-open="privacy" data-en="Privacy">Datenschutz</button></p>
      </div>
      ${choices('remember')}
    </div>
  </aside>
  <p id="notice" role="status" hidden></p>
  ${dialog('settings','Cookie-Einstellungen','Cookie settings', `
    <p data-en="This site stores your decision in this browser. You can also allow it to remember your language and theme. Decline to remove those preferences. No tracking.">Ihre Entscheidung bleibt in diesem Browser gespeichert. Auf Wunsch merkt er sich auch Sprache und Farbschema. Mit „Ablehnen“ löschen Sie diese Einstellungen. Es gibt kein Tracking.</p>
    ${choices('keep')}`)}
  ${dialog('project','Projekt anfragen','Discuss a project',`
    <p data-en="What would you like to change? A brief description of the current setup, your goal and the timeframe will help me assess your project.">Was möchten Sie verändern? Beschreiben Sie kurz den aktuellen Ablauf, Ihr Ziel und den Zeitrahmen. Das hilft mir, Ihr Projekt einzuschätzen.</p>
    <a class="button gold" data-mail="project" href="mailto:${address}">${trans('E-Mail entwerfen','Draft an email')}${icon('diagonal')}</a>
    <p class="note" data-en="Opens a draft in your email app. This page sends nothing.">Öffnet einen Entwurf in Ihrem E-Mail-Programm. Diese Seite versendet nichts.</p>
    ${email}`)}
  ${dialog('legal','Impressum','Legal notice',`
    <h3 data-en="Provider and editor">Anbieter und Redaktion</h3>
    <p data-en="Provider under § 5 DDG and responsible editor under § 18 (2) MStV">Angaben gemäß § 5 DDG und verantwortlich für redaktionelle Inhalte nach § 18 Abs. 2 MStV</p>
    ${contact}
    <h3 data-en="Dispute resolution">Streitbeilegung</h3>
    <p data-en="I am neither required nor willing to participate in proceedings before a consumer arbitration board.">Ich bin weder verpflichtet noch bereit, an einem Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
    <h3 data-en="Content and external links">Inhalte und externe Links</h3>
    <p data-en="I prepare this content with care but cannot guarantee its accuracy, completeness or currency. External providers are responsible for the pages they publish. I remove links if I learn of an infringement.">Die Inhalte wurden sorgfältig erstellt. Für Richtigkeit, Vollständigkeit und Aktualität kann ich keine Gewähr übernehmen. Für externe Inhalte sind die jeweiligen Anbieter verantwortlich. Bei bekannt gewordenen Rechtsverletzungen entferne ich entsprechende Links.</p>
    <h3 data-en="Copyright">Urheberrecht</h3>
    <p data-en="German copyright law applies. Use beyond its limits requires permission from the relevant rights holder.">Es gilt deutsches Urheberrecht. Eine Nutzung über die gesetzlichen Grenzen hinaus erfordert die Zustimmung des jeweiligen Rechteinhabers.</p>`)}
  ${dialog('privacy','Datenschutz','Privacy',`
    <h3 data-en="Controller">Verantwortlicher</h3>${contact}
    <h3 data-en="Local storage">Lokale Speicherung</h3>
    <p data-en="These pages use local files only. There are no tracking cookies, analytics or embedded third-party services. Your cookie decision is stored in this browser. Language and theme are only stored with your permission. You can withdraw it under Cookie settings in the footer or clear your browser data.">Diese Seiten laden nur lokale Dateien. Es gibt keine Tracking-Cookies, Analyse oder eingebetteten Dienste Dritter. Ihre Cookie-Entscheidung bleibt im lokalen Browserspeicher. Sprache und Farbschema werden nur mit Einwilligung gespeichert. Über die Cookie-Einstellungen im Fußbereich können Sie die Einwilligung widerrufen oder Sie löschen die Browserdaten.</p>
    <p data-en="Page links may carry your current language and theme in the URL. When served over HTTP, the server may log requests, including the IP address, time and file path.">Interne Links können die aktuelle Sprache und das Farbschema in der Adresse übergeben. Bei Abruf über HTTP kann der Server Anfragen mit IP-Adresse, Zeitpunkt und Dateipfad protokollieren.</p>
    <h3 data-en="Contact and profile links">Kontakt und Profile</h3>
    <p data-en="Profile links open external services. Email links open your email app. Only if you send a message will I use its contents and your address to respond to you or prepare a contract. I delete completed enquiries unless retention is required.">Profillinks führen zu externen Diensten. E-Mail-Links öffnen Ihr E-Mail-Programm. Erst wenn Sie eine Nachricht schicken, verarbeite ich Inhalt und Absenderadresse zur Beantwortung oder Vertragsanbahnung. Erledigte Anfragen lösche ich, sofern keine Aufbewahrungsgründe bestehen.</p>
    <h3 data-en="Your rights">Ihre Rechte</h3>
    <p data-en="You may request access, correction, erasure, restriction or portability of your data, object to processing and complain to a supervisory authority, subject to applicable law.">Im gesetzlichen Rahmen haben Sie Rechte auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit, Widerspruch und Beschwerde bei einer Aufsichtsbehörde.</p>`)}
`);

document.querySelectorAll('[data-icon]').forEach(node => {
  node.setAttribute('aria-hidden','true');
  node.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="${paths[node.dataset.icon]}"/></svg>`;
});
const theme = document.querySelector('#theme');
const toggle = document.querySelector('#toggle');
const navigation = document.querySelector('#navigation');
const consent = document.querySelector('#consent');
const settings = document.querySelector('#settings');
const notice = document.querySelector('#notice');
const mobile = matchMedia('(max-width: 720px)');
const translated = [...document.querySelectorAll('[data-en]')].map(node => [node,node.textContent]);
const images = [...document.querySelectorAll('[data-alt]')].map(node => [node,node.alt]);
const routes = [...document.querySelectorAll('a[href*=".html"]')].map(node => [node,node.getAttribute('href')]);

function update() {
  const en = root.lang === 'en';
  const dark = root.dataset.theme === 'dark';
  document.title = (cv ? (en ? 'Profile and CV' : 'Profil und Lebenslauf') + ' · ' : '') + 'Tedd Schreiner · DevOps Engineer';
  translated.forEach(([node,de]) => {node.textContent = en ? node.dataset.en : de;});
  images.forEach(([node,de]) => {node.alt = en ? node.dataset.alt : de;});
  document.querySelectorAll('[data-label]').forEach(node => {
    node.setAttribute('aria-label',node.dataset.label.split('|')[Number(en)]);
  });
  const switchTo = dark ? ['Hellmodus aktivieren','Switch to light mode'] : ['Dunkelmodus aktivieren','Switch to dark mode'];
  theme.title = switchTo[Number(en)];
  theme.setAttribute('aria-label',theme.title);
  document.querySelectorAll('[data-mail]').forEach(a => {
    const job = a.dataset.mail === 'job';
    const subject = job ? (en ? 'Permanent DevOps role' : 'Festanstellung im DevOps-Team') : (en ? 'DevOps project enquiry' : 'DevOps-Projektanfrage');
    const template = en ? 'Current setup:\n\nGoal:\n\nTimeframe:' : 'Ausgangslage:\n\nZiel:\n\nZeitrahmen:';
    a.href = 'mailto:' + address + '?subject=' + encodeURIComponent(subject) + (job ? '' : '&body=' + encodeURIComponent(template));
  });
  // Carry unsaved view choices on page changes without pre-consent storage.
  const params = new URLSearchParams();
  if (preferences.choice !== 'yes' || preferences.failed) {
    if (en) params.set('lang',root.lang);
    if (preferences.explicit) params.set('mode',root.dataset.theme);
  }
  routes.forEach(([node,url]) => {
    const [page,hash] = url.split('#');
    node.setAttribute('href', page + (params.size ? '?' + params : '') + (hash ? '#' + hash : ''));
  });
}

function menu(open) {
  toggle.setAttribute('aria-expanded',String(open));
  navigation.classList.toggle('open',open);
}
toggle.addEventListener('click',() => menu(toggle.getAttribute('aria-expanded') === 'false'));
header.addEventListener('focusout',event => {
  if (!header.contains(event.relatedTarget)) menu(false);
});
document.addEventListener('click',event => {
  if (!toggle.contains(event.target)) menu(false);
});
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
mobile.addEventListener('change',() => menu(false));

document.querySelector('#language').addEventListener('click',() => {
  root.lang = root.lang === 'de' ? 'en' : 'de';
  preferences.save();
  update();
});
theme.addEventListener('click',() => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  preferences.selectMode();
  update();
});
preferences.system.addEventListener('change',event => {
  if (!preferences.explicit) {
    root.dataset.theme = event.matches ? 'dark' : 'light';
    update();
  }
});

document.querySelectorAll('[data-open]').forEach(button => {
  button.setAttribute('aria-haspopup','dialog');
  button.addEventListener('click',() => {
    const target = document.getElementById(button.dataset.open);
    if (target === settings) document.querySelector('#keep').checked = preferences.choice === 'yes';
    target.showModal();
    target.scrollTop = 0;
  });
});
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.close').addEventListener('click',() => dialog.close());
  dialog.addEventListener('click',event => {
    const r = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)) dialog.close();
  });
});

// On short screens, the same control follows the intro in normal document flow.
const lead = document.querySelector(cv ? '.cv-hero' : '.cover');
lead.insertAdjacentElement('afterend',consent);
consent.hidden = !!preferences.choice;
function reserveSpace() {
  const fixed = getComputedStyle(consent).position === 'fixed';
  root.style.setProperty('--consent', (fixed ? consent.offsetHeight : 0) + 'px');
}
new ResizeObserver(reserveSpace).observe(consent);
window.addEventListener('resize',reserveSpace);
reserveSpace();
document.querySelectorAll('[data-choice]').forEach(button => {
  button.addEventListener('click',() => {
    const option = button.dataset.choice;
    const checked = button.closest('dialog,aside').querySelector('input').checked;
    preferences.consent(option === 'accept' || (option === 'save' && checked));
    consent.hidden = true;
    if (settings.open) settings.close();
    else document.querySelector('#main').focus({preventScroll:true});
    update();
    if (preferences.failed) {
      notice.textContent = root.lang === 'de' ? 'Browserspeicher blockiert. Die Auswahl gilt nur für diese Seite.' : 'Storage blocked. Your choice applies to this page only.';
      notice.hidden = false;
      setTimeout(() => {notice.hidden = true;},7000);
    }
  });
});
update();
