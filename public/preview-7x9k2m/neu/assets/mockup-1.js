/* Mockup 1 — Die stille Schicht: Interactions & Calm Baseline Canvas */
(function () {
  'use strict';

  var root = document.documentElement;
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Röntgenblick (Infrastruktur-Schicht) Toggle ---------- */
  var xrayButtons = document.querySelectorAll('[data-xray-trigger]');
  var xrayStateLabel = document.getElementById('xrayStateLabel');
  var heroXrayBtn = document.getElementById('heroXrayBtn');

  function setXray(on) {
    root.setAttribute('data-xray', on ? 'on' : 'off');
    xrayButtons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (xrayStateLabel) {
      xrayStateLabel.textContent = on ? 'Röntgenblick aktiv' : 'Röntgenblick';
    }
    if (heroXrayBtn) {
      heroXrayBtn.textContent = on
        ? 'Zurück zum ruhigen Normalbetrieb'
        : 'Unter die Oberfläche schauen';
    }
  }

  xrayButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var isOn = root.getAttribute('data-xray') === 'on';
      setXray(!isOn);
    });
  });

  document.addEventListener('keydown', function (e) {
    var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'r' || e.key === 'R') {
      var isOn = root.getAttribute('data-xray') === 'on';
      setXray(!isOn);
    }
  });

  /* ---------- 2. Live Ruhepuls Baseline Canvas ---------- */
  var canvas = document.getElementById('pulseCanvas');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var width = 600;
    var height = 54;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var phase = 0;
    var impulse = 0;
    var pointerX = 0.5;
    var lastScrollY = window.scrollY || 0;
    var rafId = null;

    function resizeCanvas() {
      var rect = canvas.parentElement.getBoundingClientRect();
      width = Math.max(200, Math.floor(rect.width));
      height = Math.max(44, Math.floor(rect.height));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawPulse(true);
    }

    function drawPulse(isStatic) {
      ctx.clearRect(0, 0, width, height);
      var mid = height * 0.52;
      var xray = root.getAttribute('data-xray') === 'on';

      // Baseline horizontal hairline
      ctx.strokeStyle = xray ? 'rgba(214, 35, 21, 0.22)' : 'rgba(20, 21, 19, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, mid);
      ctx.lineTo(width, mid);
      ctx.stroke();

      // In X-Ray mode, draw subtle vertical tick markers (cadence)
      if (xray) {
        ctx.strokeStyle = 'rgba(214, 35, 21, 0.25)';
        for (var xTick = 24; xTick < width; xTick += 48) {
          ctx.beginPath();
          ctx.moveTo(xTick, mid - 5);
          ctx.lineTo(xTick, mid + 5);
          ctx.stroke();
        }
      }

      // Secondary damped envelope in X-Ray mode
      if (xray) {
        ctx.strokeStyle = 'rgba(214, 35, 21, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (var x2 = 0; x2 <= width; x2 += 3) {
          var t2 = x2 / width;
          var dist2 = Math.abs(t2 - pointerX);
          var env2 = Math.exp(-dist2 * dist2 * 18) * (impulse * 15 + 3.5);
          var y2 = mid + Math.sin(t2 * 26 - phase * 1.4) * env2;
          if (x2 === 0) ctx.moveTo(x2, y2);
          else ctx.lineTo(x2, y2);
        }
        ctx.stroke();
      }

      // Primary calm baseline wave
      ctx.strokeStyle = xray ? '#d62315' : '#141513';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (var x = 0; x <= width; x += 2) {
        var t = x / width;
        var baseBreath = Math.sin(t * 7.5 + phase * 0.55) * (isStatic ? 1.6 : 1.9);
        var dist = Math.abs(t - pointerX);
        var localized = Math.exp(-dist * dist * 24) * impulse * 17;
        var wave = localized * Math.sin((t - pointerX) * 42 - phase * 2.2);
        var y = mid + baseBreath + wave;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Calm anchor dot at pointer focus when excited
      if (impulse > 0.08 && !isStatic) {
        ctx.fillStyle = '#d62315';
        ctx.beginPath();
        ctx.arc(pointerX * width, mid, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function tick() {
      phase += 0.032;
      impulse *= 0.945;
      if (impulse < 0.004) impulse = 0;
      drawPulse(false);
      rafId = window.requestAnimationFrame(tick);
    }

    canvas.parentElement.addEventListener('pointermove', function (e) {
      var rect = canvas.parentElement.getBoundingClientRect();
      pointerX = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width));
      impulse = Math.min(1, impulse + 0.22);
      if (prefersReduced) drawPulse(true);
    });

    canvas.parentElement.addEventListener('click', function (e) {
      var rect = canvas.parentElement.getBoundingClientRect();
      pointerX = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width));
      impulse = 1;
      if (prefersReduced) drawPulse(true);
    });

    window.addEventListener('scroll', function () {
      var y = window.scrollY || 0;
      var delta = Math.abs(y - lastScrollY);
      lastScrollY = y;
      if (delta > 6 && !prefersReduced) {
        impulse = Math.min(0.85, impulse + Math.min(0.24, delta * 0.004));
      }
    }, { passive: true });

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    if (!prefersReduced) {
      rafId = window.requestAnimationFrame(tick);
    }

    // Pause animation when tab hidden
    document.addEventListener('visibilitychange', function () {
      if (prefersReduced) return;
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    });
  }

  /* ---------- 3. Section II: Doppelbelichtung Comparison Curtain & Lens ---------- */
  var compareBox = document.getElementById('compareBox');
  var compareRange = document.getElementById('compareRange');
  var lensButtons = document.querySelectorAll('[data-lens]');
  var essayTech = document.querySelector('.essay-block[data-side="tech"]');
  var essayDrk = document.querySelector('.essay-block[data-side="drk"]');

  function setSplit(percent) {
    var clamped = Math.max(4, Math.min(96, Number(percent)));
    if (compareBox) compareBox.style.setProperty('--split', clamped + '%');
    if (compareRange) compareRange.value = String(Math.round(clamped));

    // Sync highlight states
    if (essayTech && essayDrk) {
      essayTech.classList.remove('is-highlighted', 'is-dimmed');
      essayDrk.classList.remove('is-highlighted', 'is-dimmed');
      if (clamped >= 70) {
        essayTech.classList.add('is-highlighted');
        essayDrk.classList.add('is-dimmed');
      } else if (clamped <= 30) {
        essayDrk.classList.add('is-highlighted');
        essayTech.classList.add('is-dimmed');
      }
    }

    var activeLens = clamped >= 70 ? 'tech' : (clamped <= 30 ? 'drk' : 'both');
    lensButtons.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lens') === activeLens ? 'true' : 'false');
    });
  }

  lensButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var lens = btn.getAttribute('data-lens');
      if (lens === 'tech') setSplit(84);
      else if (lens === 'drk') setSplit(16);
      else setSplit(50);
    });
  });

  if (compareRange) {
    compareRange.addEventListener('input', function () {
      setSplit(compareRange.value);
    });
  }

  if (compareBox) {
    var dragging = false;
    function updateFromPointer(e) {
      var rect = compareBox.getBoundingClientRect();
      var pct = ((e.clientX - rect.left) / rect.width) * 100;
      setSplit(pct);
    }
    compareBox.addEventListener('pointerdown', function (e) {
      dragging = true;
      compareBox.classList.add('is-dragging');
      compareBox.setPointerCapture(e.pointerId);
      updateFromPointer(e);
    });
    compareBox.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      updateFromPointer(e);
    });
    compareBox.addEventListener('pointerup', function () {
      dragging = false;
      compareBox.classList.remove('is-dragging');
    });
    compareBox.addEventListener('pointercancel', function () {
      dragging = false;
      compareBox.classList.remove('is-dragging');
    });
  }

  /* ---------- 4. Section III: Drei Werkstücke Dossier Tabs ---------- */
  var dossierTabs = Array.prototype.slice.call(document.querySelectorAll('.dossier-tab'));
  var dossierPanels = document.querySelectorAll('.dossier-panel');

  function activateDossier(index) {
    dossierTabs.forEach(function (tab, i) {
      var active = i === index;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.setAttribute('tabindex', active ? '0' : '-1');
    });
    dossierPanels.forEach(function (panel, i) {
      panel.hidden = i !== index;
    });
  }

  dossierTabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { activateDossier(i); });
    tab.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        var next = (i + 1) % dossierTabs.length;
        activateDossier(next);
        dossierTabs[next].focus();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        var prev = (i - 1 + dossierTabs.length) % dossierTabs.length;
        activateDossier(prev);
        dossierTabs[prev].focus();
      }
    });
  });

  /* ---------- 5. Section IV: Biografische Partitur ---------- */
  var careerData = [
    {
      period: '2012–2015',
      meta: 'Fundament · Ausbildung',
      title: 'Fachinformatiker für Anwendungsentwicklung',
      org: 'Berufsausbildung',
      body: 'Der Einstieg über die Softwareentwicklung prägte von Anfang an meinen Blick auf technische Systeme: Probleme strukturiert zerlegen, sauber modellieren und Lösungen schreiben, die andere Menschen später noch lesen können.',
      lesson: 'Bleibender Gewinn: Code ist zuerst Kommunikation – erst an zweiter Stelle Anweisung an eine Maschine.'
    },
    {
      period: '2015–2018',
      meta: 'Praxis · Produktentwicklung',
      title: 'Software Developer bei MyBOOM',
      org: 'MyBOOM',
      body: 'Drei Jahre produktive Anwendungsentwicklung im Alltag. Hier wuchs das Verständnis dafür, was zwischen einer ersten Idee im Repository und einem laufenden Dienst im realen Betrieb tatsächlich passiert.',
      lesson: 'Bleibender Gewinn: Gute Software endet nicht beim Commit, sondern beginnt erst im verlässlichen Betrieb.'
    },
    {
      period: '2017–2019',
      meta: 'Eigenverantwortung · Gründung',
      title: 'Gründer & Softwareentwickler bei MaxConvert',
      org: 'MaxConvert',
      body: 'Unternehmerische Verantwortung verändert die technische Perspektive grundlegend. Wer selbst gründet und entwickelt, fragt bei jeder Architektur-Entscheidung zuerst nach Nutzen, Klarheit und Wartbarkeit statt nach dem lautesten Trend.',
      lesson: 'Bleibender Gewinn: Technologie ist kein Selbstzweck, sondern ein Werkzeug für ein konkretes Problem.'
    },
    {
      period: '2018–2019',
      meta: 'Perspektivwechsel · Wirkung',
      title: 'Head of Online Marketing bei Hammelsprung',
      org: 'Hammelsprung',
      body: 'Ein bewusster Blick jenseits der reinen Technik: Zielgruppen, Botschaften, Zahlen und geschäftliche Prioritäten direkt mitverantworten. Das hilft bis heute in Gesprächen zwischen Engineering, Betrieb und Fachbereichen.',
      lesson: 'Bleibender Gewinn: Wer die Sprache der Fachseite kennt, baut Systeme, die wirklich genutzt werden.'
    },
    {
      period: '2020–2022',
      meta: 'Infrastruktur · Betrieb',
      title: 'IT-Systemadministrator bei Wunschgutschein',
      org: 'Wunschgutschein',
      body: 'Der Wechsel mitten in den technischen Betrieb: Systeme stabil halten, Störungen systematisch einkreisen, wiederkehrende Aufgaben erkennen und Ordnung in gewachsene Umgebungen bringen.',
      lesson: 'Bleibender Gewinn: Wer den Betrieb von innen kennt, automatisiert nicht am Alltag vorbei.'
    },
    {
      period: 'Seit 2022',
      meta: 'Synthese · DevOps & Ausbildung',
      title: 'DevOps Engineer & IHK-zertifizierter Ausbilder',
      org: 'EOS Technology Solutions GmbH · Fachinformatiker Systemintegration',
      body: 'Hier laufen alle Linien zusammen: AWS Cloud, CI/CD, Automatisierung, strukturierte Netzwerkdaten und KI-gestützte Engineering-Workflows. Seit 2022 gebe ich dieses Denken zusätzlich als IHK-zertifizierter Ausbilder für Fachinformatiker Systemintegration weiter.',
      lesson: 'Bleibender Gewinn: Ein System ist erst dann wirklich verstanden, wenn man es nachvollziehbar erklären und übergeben kann.'
    },
    {
      period: 'Seit 2025',
      meta: 'Haltung · Ehrenamt Dortmund',
      title: 'Ehrenamt & Sanitätshelfer beim DRK Dortmund',
      org: 'Deutsches Rotes Kreuz Dortmund (Juni 2025 · Sanitätshelfer seit Dezember 2025)',
      body: 'Neben dem Beruf engagiere ich mich beim Deutschen Roten Kreuz in Dortmund und unterstütze Sanitätsdienste bei Fußballspielen, Festivals und Konzerten – dort, wo ruhige Entscheidungen, Teamarbeit und praktische Hilfe unter Zeitdruck zählen.',
      lesson: 'Bleibender Gewinn: Ruhe entsteht nicht durch Glück, sondern durch Vorbereitung, Übung und gegenseitiges Vertrauen.'
    }
  ];

  var scoreSteps = Array.prototype.slice.call(document.querySelectorAll('.score-step'));
  var elPeriod = document.getElementById('scorePeriod');
  var elMeta = document.getElementById('scoreMeta');
  var elTitle = document.getElementById('scoreTitle');
  var elBody = document.getElementById('scoreBody');
  var elLesson = document.getElementById('scoreLesson');

  function selectCareer(idx) {
    var item = careerData[idx];
    if (!item) return;
    scoreSteps.forEach(function (step, i) {
      step.setAttribute('aria-selected', i === idx ? 'true' : 'false');
    });
    if (elPeriod) elPeriod.textContent = item.period;
    if (elMeta) elMeta.textContent = item.meta + ' · ' + item.org;
    if (elTitle) elTitle.textContent = item.title;
    if (elBody) elBody.textContent = item.body;
    if (elLesson) elLesson.textContent = item.lesson;
  }

  scoreSteps.forEach(function (step, i) {
    step.addEventListener('click', function () { selectCareer(i); });
  });
  selectCareer(5); // Start on current synthesis ("Seit 2022")

  var toggleAllCareer = document.getElementById('toggleAllCareer');
  var scoreSingleWrap = document.getElementById('scoreSingleWrap');
  var careerAllWrap = document.getElementById('careerAllWrap');
  if (toggleAllCareer && scoreSingleWrap && careerAllWrap) {
    toggleAllCareer.addEventListener('click', function () {
      var showAll = careerAllWrap.hidden;
      careerAllWrap.hidden = !showAll;
      scoreSingleWrap.hidden = showAll;
      toggleAllCareer.setAttribute('aria-expanded', showAll ? 'true' : 'false');
      toggleAllCareer.textContent = showAll ? 'Zur interaktiven Partitur' : 'Alle Stationen als Übersicht';
    });
  }

  /* ---------- 6. Section V: Five Focus Fields Accordion ---------- */
  var indexTriggers = document.querySelectorAll('.index-trigger');
  indexTriggers.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      var panelId = btn.getAttribute('aria-controls');
      var panel = panelId ? document.getElementById(panelId) : null;
      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      if (panel) panel.hidden = expanded;
    });
  });

  /* ---------- 7. Active Chapter Scroll Spy ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.chapter-nav a'));
  var sections = navLinks.map(function (a) {
    return document.querySelector(a.getAttribute('href'));
  }).filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = '#' + entry.target.id;
          navLinks.forEach(function (link) {
            if (link.getAttribute('href') === id) {
              link.setAttribute('aria-current', 'true');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        }
      });
    }, { rootMargin: '-32% 0px -56% 0px', threshold: 0.01 });

    sections.forEach(function (s) { observer.observe(s); });
  }

  /* ---------- 8. Copy Email Action ---------- */
  var copyBtn = document.getElementById('copyEmailBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = 'info@teddschreiner.de';
      function done() {
        copyBtn.textContent = 'Kopiert ✓';
        window.setTimeout(function () {
          copyBtn.textContent = 'Adresse kopieren';
        }, 2200);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done).catch(done);
      } else {
        var tmp = document.createElement('textarea');
        tmp.value = email;
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        try { document.execCommand('copy'); } catch (_) {}
        document.body.removeChild(tmp);
        done();
      }
    });
  }
})();
