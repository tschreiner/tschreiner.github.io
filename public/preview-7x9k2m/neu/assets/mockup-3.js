/* Mockup 3 — Soll-Zustand: Spatial Source-of-Truth & Convergence Physics Engine */
(function () {
  'use strict';

  var root = document.documentElement;
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Structured Source-of-Truth Data Model (9 Real Objects) ---------- */
  var objects = [
    {
      id: 'OBJ-01',
      kind: 'PERSON',
      category: 'mensch',
      title: 'Tedd Schreiner',
      short: 'DevOps Engineer · AWS Cloud, Automation & AI-assisted Software Engineering.',
      photo: '../assets/images/tedd-schreiner-hero.jpg',
      photoAlt: 'Tedd Schreiner im Abendlicht vor einer klaren Steintreppe.',
      homeX: 0.16, homeY: 0.30,
      cardType: 'photo',
      lead: 'Ich arbeite an der Schnittstelle zwischen Softwareentwicklung, Infrastruktur, Automatisierung und technischem Betrieb – mit dem Ziel, komplexe Systeme nachvollziehbar, wartbar und überprüfbar zu halten.',
      blocks: [
        { h: 'Haltung', p: 'Technologie ist für mich ein Werkzeug zur Lösung konkreter Probleme. Gute Daten, klare Abläufe und stabiler Betrieb gehören zusammen.' },
        { h: 'Aktuelle Rolle', p: 'Seit 2022 DevOps Engineer bei EOS Technology Solutions GmbH und seit 2022 IHK-zertifizierter Ausbilder für Fachinformatiker Systemintegration.' }
      ],
      tags: ['DevOps Engineer', 'EOS Technology Solutions', 'IHK-Ausbilder', 'teddschreiner.de']
    },
    {
      id: 'OBJ-02',
      kind: 'PLATTFORM',
      category: 'technik',
      title: 'AWS Cloud & Infrastruktur',
      short: 'AWS, Linux, Docker und Kubernetes für stabilen, reproduzierbaren Betrieb.',
      homeX: 0.50, homeY: 0.20,
      lead: 'Cloud-Infrastruktur und Container-Plattformen, die sich reproduzierbar betreiben, warten und weiterentwickeln lassen.',
      blocks: [
        { h: 'Kernbausteine', p: 'AWS, Linux, Docker und Kubernetes als verlässliche Grundlage für produktive Dienste und interne Plattformen.' },
        { h: 'Betriebsziel', p: 'Stabiler, reproduzierbarer technischer Betrieb statt handgepflegter Einzelserver.' }
      ],
      tags: ['AWS', 'Linux', 'Docker', 'Kubernetes', 'Cloud-Plattformen']
    },
    {
      id: 'OBJ-03',
      kind: 'DELIVERY & AI',
      category: 'technik',
      title: 'CI/CD & AI-Workflows',
      short: 'GitHub Actions, GitLab CI, Jenkins sowie KI-gestützte Engineering-Workflows.',
      homeX: 0.83, homeY: 0.22,
      lead: 'Automatisierte Build-, Test- und Release-Prozesse kombiniert mit pragmatischem, überprüfbarem Einsatz von KI-gestütztem Software Engineering.',
      blocks: [
        { h: 'CI/CD & Deployment Automation', p: 'GitHub Actions, GitLab CI und Jenkins für nachvollziehbare, verlässliche Auslieferungen ohne manuelle Überraschungen.' },
        { h: 'AI-assisted Software Engineering', p: 'KI-gestützte Entwicklung, automatisierte Engineering-Workflows, technische Analyse, Code Reviews und Developer Tooling.' }
      ],
      tags: ['GitHub Actions', 'GitLab CI', 'Jenkins', 'KI-Workflows', 'Code Reviews', 'Developer Tooling']
    },
    {
      id: 'OBJ-04',
      kind: 'PRAXIS 01',
      category: 'praxis',
      title: 'Netzwerkautomatisierung',
      short: 'Wiederkehrende Netzwerkänderungen & Abfragen standardisiert mit Ansible & REST.',
      homeX: 0.82, homeY: 0.50,
      lead: 'Anonymisiertes Praxisbeispiel: Standardisierung wiederkehrender Netzwerkänderungen und Abfragen auf Basis von Ansible, REST-Schnittstellen und strukturierten Inventardaten.',
      blocks: [
        { h: 'Kernprinzip', p: 'Reproduzierbare Abläufe, nachvollziehbare Änderungen und ein verantwortungsvoller Umgang mit produktiven Netzwerken.' },
        { h: 'Automation & ITSM', p: 'Zusammenspiel von Ansible, Python, PowerShell, REST APIs und Jira Service Management für technische und betriebliche Prozesse.' }
      ],
      tags: ['Ansible', 'REST APIs', 'Python', 'PowerShell', 'Jira Service Management']
    },
    {
      id: 'OBJ-05',
      kind: 'PRAXIS 02 · KERN',
      category: 'praxis',
      title: 'Source of Truth (i-doit)',
      short: 'Verlässliche Datenbasis für Netzwerkbetrieb, Dokumentation & Automatisierung.',
      homeX: 0.50, homeY: 0.49,
      lead: 'Anonymisiertes Praxisbeispiel: Aufbau und Strukturierung einer tragfähigen Datenbasis mit i-doit (sowie Erfahrung mit NetBox) für Betrieb, Dokumentation und Automatisierung.',
      blocks: [
        { h: 'Datenmodell & Qualität', p: 'Klare Beziehungen zwischen technischen Objekten, eindeutige Verantwortlichkeiten und belastbare Datenqualität als Grundlage jeder Automatisierung.' },
        { h: 'Dauerhafte Pflege', p: 'Langfristig funktionierende Pflegeprozesse sorgen dafür, dass dokumentierter Soll-Zustand und produktive Realität nicht auseinanderlaufen.' }
      ],
      tags: ['i-doit', 'NetBox', 'Datenmodellierung', 'Objektbeziehungen', 'Pflegeprozesse']
    },
    {
      id: 'OBJ-06',
      kind: 'PRAXIS 03',
      category: 'praxis',
      title: 'Virtuelles Netzwerk-Lab',
      short: 'Isolierte Testumgebung mit EVE-NG und GNS3 für kontrollierte Wiederholung.',
      homeX: 0.50, homeY: 0.77,
      lead: 'Anonymisiertes Praxisbeispiel: Aufbau einer virtuellen Testumgebung mit EVE-NG und GNS3, um Annahmen und Automatisierungen risikofrei durchzuspielen.',
      blocks: [
        { h: 'Kontrollierte Prüfung', p: 'Technische Annahmen, Netzwerkszenarien und Automatisierungsabläufe lassen sich sicher untersuchen, dokumentieren und beliebig wiederholen.' },
        { h: 'Nutzen im Betrieb', p: 'Kanten und Fehlerbilder werden sichtbar, bevor produktive Systeme berührt werden.' }
      ],
      tags: ['EVE-NG', 'GNS3', 'Test-Szenarien', 'Reproduzierbare Prüfung']
    },
    {
      id: 'OBJ-07',
      kind: 'VERLAUF',
      category: 'mensch',
      title: 'Stationen 2012–Heute',
      short: 'Code, Gründung, Marketing, Systemadministration, DevOps und IHK-Ausbildung.',
      homeX: 0.18, homeY: 0.76,
      lead: 'Ein Weg über mehrere Disziplinen hinweg – genau diese Breite schärft heute den Blick für tragfähige technische Entscheidungen.',
      blocks: [
        { h: '2022–Heute & 2020–2022', p: 'Seit 2022 DevOps Engineer bei EOS Technology Solutions GmbH & IHK-zertifizierter Ausbilder (Fachinformatiker Systemintegration). Davor 2020–2022 IT-Systemadministrator bei Wunschgutschein.' },
        { h: '2012–2019', p: '2018–2019 Head of Online Marketing (Hammelsprung), 2017–2019 Gründer & Softwareentwickler (MaxConvert), 2015–2018 Software Developer (MyBOOM), 2012–2015 Ausbildung Fachinformatiker Anwendungsentwicklung.' }
      ],
      tags: ['EOS Technology Solutions', 'Wunschgutschein', 'Hammelsprung', 'MaxConvert', 'MyBOOM', 'IHK-Ausbilder']
    },
    {
      id: 'OBJ-08',
      kind: 'EHRENAMT',
      category: 'mensch',
      title: 'DRK Dortmund',
      short: 'Seit Juni 2025 ehrenamtlich, seit Dez. 2025 Sanitätshelfer bei Großevents.',
      photo: '../assets/images/drk-engagement.jpg',
      photoAlt: 'Tedd Schreiner im Einsatz beim Deutschen Roten Kreuz in Dortmund.',
      homeX: 0.83, homeY: 0.76,
      cardType: 'drk',
      calmAnchor: true,
      lead: 'Seit Juni 2025 engagiere ich mich ehrenamtlich beim Deutschen Roten Kreuz in Dortmund, seit Dezember 2025 als Sanitätshelfer bei Fußballspielen, Festivals und Konzerten.',
      blocks: [
        { h: 'Ruhe unter Zeitdruck', p: 'Im Sanitätsdienst zählen Teamarbeit, klare Übergaben, ruhige Entscheidungen und praktische Hilfe – selbst wenn es rundherum laut und hektisch ist.' },
        { h: 'System-Verhalten auf dieser Karte', p: 'Selbst wenn Sie hier eine Störung simulieren, bleibt dieses Objekt besonders ruhig verankert – als Gegenpol zum Rauschen.' }
      ],
      tags: ['DRK Dortmund', 'Seit Juni 2025', 'Sanitätshelfer', 'Teamarbeit', 'Entscheidungsruhe']
    },
    {
      id: 'OBJ-09',
      kind: 'SCHNITTSTELLE',
      category: 'mensch',
      title: 'Direkter Kontakt',
      short: 'info@teddschreiner.de · GitHub, LinkedIn und Xing für direkten Austausch.',
      photo: '../assets/images/profile.jpg',
      photoAlt: 'Direktes Porträt von Tedd Schreiner.',
      homeX: 0.17, homeY: 0.55,
      isContact: true,
      lead: 'Offen für Gespräche mit Engineering Leads, CTOs, Recruitern, DevOps-Kollegen und Kooperationspartnern rund um Cloud, Automatisierung und moderne Engineering-Workflows.',
      blocks: [
        { h: 'Direkt erreichbar', p: 'Am schnellsten per E-Mail an info@teddschreiner.de oder direkt über GitHub, LinkedIn und Xing.' }
      ],
      tags: ['info@teddschreiner.de', 'GitHub', 'LinkedIn', 'Xing']
    }
  ];

  /* Explicit Object Relationships */
  var edges = [
    { from: 'OBJ-01', to: 'OBJ-02', label: 'betreibt' },
    { from: 'OBJ-01', to: 'OBJ-05', label: 'strukturiert' },
    { from: 'OBJ-01', to: 'OBJ-07', label: 'geprägt durch' },
    { from: 'OBJ-01', to: 'OBJ-09', label: 'ansprechbar' },
    { from: 'OBJ-05', to: 'OBJ-04', label: 'speist' },
    { from: 'OBJ-05', to: 'OBJ-06', label: 'modelliert' },
    { from: 'OBJ-06', to: 'OBJ-04', label: 'prüft' },
    { from: 'OBJ-02', to: 'OBJ-03', label: 'trägt' },
    { from: 'OBJ-03', to: 'OBJ-04', label: 'liefert' },
    { from: 'OBJ-07', to: 'OBJ-06', label: 'schärft' },
    { from: 'OBJ-08', to: 'OBJ-04', label: 'erdet' },
    { from: 'OBJ-08', to: 'OBJ-05', label: 'Haltung' }
  ];

  var objById = {};
  objects.forEach(function (o, idx) {
    o.idx = idx;
    o.x = 0; o.y = 0;
    o.tx = 0; o.ty = 0;
    o.vx = 0; o.vy = 0;
    o.rot = 0; o.trot = 0;
    o.drifted = false;
    objById[o.id] = o;
  });

  var spatialBoard = document.getElementById('boardCanvasArea') || document.getElementById('spatialBoard');
  var nodesLayer = document.getElementById('nodesLayer');
  var graphCanvas = document.getElementById('graphCanvas');
  var gCtx = graphCanvas && graphCanvas.getContext ? graphCanvas.getContext('2d') : null;
  var mobileTopoCanvas = document.getElementById('mobileTopoCanvas');
  var mCtx = mobileTopoCanvas && mobileTopoCanvas.getContext ? mobileTopoCanvas.getContext('2d') : null;
  var mobileDeck = document.getElementById('mobileDeck');
  var catalogGrid = document.getElementById('catalogGrid');

  var stateText = document.getElementById('stateText');
  var dockCaption = document.getElementById('dockCaption');
  var activeFilter = 'alle';
  var selectedId = null;
  var hoveredId = null;
  var boardW = 1200;
  var boardH = 740;
  var nodeEls = {};
  var mobileCardEls = {};
  var isSimulatedDrift = false;
  var animRaf = null;

  /* ---------- Compute Exact Declared Home Coordinates ---------- */
  function homeCoords(obj) {
    var padX = Math.max(152, Math.min(200, boardW * 0.14));
    var topSafe = 114;
    var bottomSafe = 188;
    var usableW = Math.max(320, boardW - padX * 2);
    var usableH = Math.max(290, boardH - topSafe - bottomSafe);
    // Normalize homeX from [0.16..0.83] and homeY from [0.20..0.77]
    var nx = (obj.homeX - 0.16) / (0.83 - 0.16);
    var ny = (obj.homeY - 0.20) / (0.77 - 0.20);
    return {
      x: padX + nx * usableW,
      y: topSafe + ny * usableH
    };
  }

  function layoutHomes(snapImmediately) {
    if (!spatialBoard) return;
    var rect = spatialBoard.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      boardW = rect.width;
      boardH = rect.height;
    }
    objects.forEach(function (o) {
      var h = homeCoords(o);
      o.hx = h.x;
      o.hy = h.y;
      if (snapImmediately || !o.drifted) {
        o.tx = h.x;
        o.ty = h.y;
        o.trot = 0;
        if (snapImmediately) {
          o.x = h.x;
          o.y = h.y;
          o.rot = 0;
        }
      }
    });
    resizeCanvases();
  }

  /* ---------- Render Spatial DOM Cards ---------- */
  function buildSpatialNodes() {
    if (!nodesLayer) return;
    nodesLayer.innerHTML = '';
    objects.forEach(function (o) {
      var el = document.createElement('article');
      el.className = 'obj-node' + (o.cardType === 'photo' ? ' obj-node--photo' : '') + (o.cardType === 'drk' ? ' obj-node--photo obj-node--drk' : '');
      el.setAttribute('data-id', o.id);
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', o.id + ' ' + o.title + ' öffnen');

      var inner = '';
      if (o.cardType === 'photo' || o.cardType === 'drk') {
        inner += '<div class="obj-photo-head"><img src="' + o.photo + '" alt="' + o.photoAlt + '"></div>';
        inner += '<div class="obj-photo-body">';
      }
      inner += '<div class="obj-head"><span class="obj-id">' + o.id + '</span><span class="obj-kind">' + o.kind + '</span></div>';
      inner += '<h2 class="obj-title">' + o.title + '</h2>';
      inner += '<p class="obj-desc">' + o.short + '</p>';
      inner += '<div class="obj-foot"><span>Ziehen oder prüfen</span><button type="button" class="obj-open-btn" data-open="' + o.id + '">Inspektor →</button></div>';
      if (o.cardType === 'photo' || o.cardType === 'drk') {
        inner += '</div>';
      }
      el.innerHTML = inner;

      // Drag & Click Logic
      var dragState = { active: false, moved: false, startX: 0, startY: 0, origX: 0, origY: 0 };

      el.addEventListener('pointerdown', function (e) {
        if (e.target && e.target.closest('.obj-open-btn')) return;
        dragState.active = true;
        dragState.moved = false;
        dragState.startX = e.clientX;
        dragState.startY = e.clientY;
        dragState.origX = o.x;
        dragState.origY = o.y;
        el.classList.add('is-dragging');
        el.setPointerCapture(e.pointerId);
      });

      el.addEventListener('pointermove', function (e) {
        if (!dragState.active) return;
        var dx = e.clientX - dragState.startX;
        var dy = e.clientY - dragState.startY;
        if (Math.hypot(dx, dy) > 5) dragState.moved = true;
        o.x = Math.max(110, Math.min(boardW - 110, dragState.origX + dx));
        o.y = Math.max(78, Math.min(boardH - 96, dragState.origY + dy));
        o.tx = o.x;
        o.ty = o.y;
        o.vx = 0; o.vy = 0;
        var dev = Math.hypot(o.x - o.hx, o.y - o.hy);
        o.drifted = dev > 16;
        o.trot = o.drifted ? Math.max(-7, Math.min(7, (o.x - o.hx) * 0.025)) : 0;
        o.rot = o.trot;
        updateSystemStatus();
        applyNodeTransform(o);
        drawGraph();
      });

      function endDrag() {
        if (!dragState.active) return;
        dragState.active = false;
        el.classList.remove('is-dragging');
        if (!dragState.moved) {
          openInspector(o.id);
        }
      }
      el.addEventListener('pointerup', endDrag);
      el.addEventListener('pointercancel', endDrag);

      el.addEventListener('click', function (e) {
        if (e.target && e.target.closest('.obj-open-btn')) {
          openInspector(o.id);
        }
      });

      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openInspector(o.id);
        }
      });

      el.addEventListener('mouseenter', function () {
        hoveredId = o.id;
        drawGraph();
      });
      el.addEventListener('mouseleave', function () {
        hoveredId = null;
        drawGraph();
      });

      nodesLayer.appendChild(el);
      nodeEls[o.id] = el;
    });
  }

  /* ---------- Render Mobile Deck & Index Catalog ---------- */
  function buildMobileAndCatalog() {
    if (mobileDeck) {
      mobileDeck.innerHTML = '';
      objects.forEach(function (o) {
        var card = document.createElement('article');
        card.className = 'mobile-card';
        card.setAttribute('data-id', o.id);
        var html = '';
        if (o.photo && (o.cardType === 'photo' || o.cardType === 'drk')) {
          html += '<div class="mobile-card-photo"><img src="' + o.photo + '" alt="' + o.photoAlt + '"></div>';
        }
        html += '<div class="obj-head"><span class="obj-id">' + o.id + '</span><span class="obj-kind">' + o.kind + '</span></div>';
        html += '<h2 class="obj-title">' + o.title + '</h2>';
        html += '<p class="obj-desc">' + o.short + '</p>';
        html += '<div class="obj-foot"><span>' + o.tags.slice(0, 2).join(' · ') + '</span><button type="button" class="obj-open-btn">Öffnen →</button></div>';
        card.innerHTML = html;
        card.addEventListener('click', function () { openInspector(o.id); });
        mobileDeck.appendChild(card);
        mobileCardEls[o.id] = card;
      });
    }

    if (catalogGrid) {
      catalogGrid.innerHTML = '';
      objects.forEach(function (o) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'catalog-card';
        btn.setAttribute('data-id', o.id);
        btn.innerHTML =
          '<div>' +
            '<div class="obj-head"><span class="obj-id">' + o.id + '</span><span class="obj-kind">' + o.kind + '</span></div>' +
            '<h2 class="obj-title">' + o.title + '</h2>' +
            '<p class="obj-desc">' + o.short + '</p>' +
          '</div>' +
          '<div class="obj-foot"><span>' + o.tags.slice(0, 2).join(' · ') + '</span><span class="obj-open-btn">Details →</span></div>';
        btn.addEventListener('click', function () { openInspector(o.id); });
        catalogGrid.appendChild(btn);
      });
    }
  }

  function applyNodeTransform(o) {
    var el = nodeEls[o.id];
    if (!el) return;
    var w = el.offsetWidth || 244;
    var h = el.offsetHeight || 140;
    el.style.transform = 'translate3d(' + (o.x - w / 2).toFixed(1) + 'px, ' + (o.y - h / 2).toFixed(1) + 'px, 0) rotate(' + o.rot.toFixed(2) + 'deg)';
    el.classList.toggle('is-drifted', o.drifted);
    el.classList.toggle('is-selected', selectedId === o.id);
  }

  /* ---------- Drift Simulation & Deterministic Convergence ---------- */
  function triggerDrift() {
    isSimulatedDrift = true;
    objects.forEach(function (o, i) {
      if (o.calmAnchor) {
        // DRK Dortmund stays noticeably steadier even during simulated stress!
        o.tx = o.hx + 8;
        o.ty = o.hy - 6;
        o.trot = -0.8;
        o.drifted = false;
        return;
      }
      var angle = (i * 1.42) + 0.45;
      var radius = 52 + (i % 3) * 24;
      var nx = Math.max(145, Math.min(boardW - 145, o.hx + Math.cos(angle) * radius));
      var ny = Math.max(100, Math.min(boardH - 185, o.hy + Math.sin(angle) * (radius * 0.65)));
      o.tx = nx;
      o.ty = ny;
      o.trot = (i % 2 === 0 ? 1 : -1) * (3.2 + (i % 3) * 1.6);
      o.drifted = true;
      if (prefersReduced) {
        o.x = o.tx; o.y = o.ty; o.rot = o.trot;
      }
    });

    // Mobile cards physical skew feedback
    objects.forEach(function (o, i) {
      var mc = mobileCardEls[o.id];
      if (!mc) return;
      if (o.calmAnchor) {
        mc.classList.remove('is-drifted');
        mc.style.transform = '';
      } else {
        mc.classList.add('is-drifted');
        if (!prefersReduced) {
          var rot = (i % 2 === 0 ? 1 : -1) * (1.2 + (i % 3) * 0.55);
          var shift = (i % 2 === 0 ? 5 : -5);
          mc.style.transform = 'translateX(' + shift + 'px) rotate(' + rot + 'deg)';
        }
      }
    });

    updateSystemStatus();
    drawAll();
  }

  function convergeAll() {
    isSimulatedDrift = false;
    objects.forEach(function (o) {
      o.tx = o.hx;
      o.ty = o.hy;
      o.trot = 0;
      o.drifted = false;
      if (prefersReduced) {
        o.x = o.hx; o.y = o.hy; o.rot = 0;
      }
      var mc = mobileCardEls[o.id];
      if (mc) {
        mc.classList.remove('is-drifted');
        mc.style.transform = '';
      }
    });
    updateSystemStatus();
    drawAll();
  }

  function updateSystemStatus() {
    var driftedCount = objects.filter(function (o) { return o.drifted; }).length;
    var hasDrift = driftedCount > 0 || isSimulatedDrift;
    root.setAttribute('data-state', hasDrift ? 'drift' : 'converged');
    if (stateText) {
      stateText.textContent = hasDrift
        ? 'Drift erkannt · ' + driftedCount + (driftedCount === 1 ? ' Objekt abgewichen' : ' Objekte abgewichen')
        : 'Soll-Zustand · Konvergiert';
    }
    if (dockCaption) {
      dockCaption.textContent = hasDrift
        ? 'Abweichung aktiv — Leertaste oder Konvergieren stellt die Ordnung her'
        : 'Objekte ziehen, Störung testen oder anklicken';
    }
  }

  /* ---------- Canvas Renderers (Desktop Graph + Mobile Mini-Topology) ---------- */
  function resizeCanvases() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (graphCanvas && gCtx && spatialBoard) {
      var rect = spatialBoard.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        boardW = rect.width;
        boardH = rect.height;
        graphCanvas.width = Math.floor(boardW * dpr);
        graphCanvas.height = Math.floor(boardH * dpr);
        gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
    if (mobileTopoCanvas && mCtx && mobileTopoCanvas.parentElement) {
      var mr = mobileTopoCanvas.parentElement.getBoundingClientRect();
      if (mr.width > 0 && mr.height > 0) {
        mobileTopoCanvas.width = Math.floor(mr.width * dpr);
        mobileTopoCanvas.height = Math.floor(mr.height * dpr);
        mCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
    drawAll();
  }

  function drawGraph() {
    if (!gCtx || !boardW || !boardH) return;
    gCtx.clearRect(0, 0, boardW, boardH);

    // 1. Draw Ghost Anchors + Displacement Tether for any drifted object
    objects.forEach(function (o) {
      var dev = Math.hypot(o.x - o.hx, o.y - o.hy);
      if (dev > 10) {
        gCtx.save();
        gCtx.strokeStyle = 'rgba(217, 56, 24, 0.52)';
        gCtx.lineWidth = 1.25;
        gCtx.setLineDash([4, 4]);
        gCtx.beginPath();
        gCtx.moveTo(o.hx, o.hy);
        gCtx.lineTo(o.x, o.y);
        gCtx.stroke();

        // Crosshair at declared Soll-Koordinate
        gCtx.setLineDash([]);
        gCtx.beginPath();
        gCtx.arc(o.hx, o.hy, 5, 0, Math.PI * 2);
        gCtx.stroke();
        gCtx.beginPath();
        gCtx.moveTo(o.hx - 9, o.hy); gCtx.lineTo(o.hx + 9, o.hy);
        gCtx.moveTo(o.hx, o.hy - 9); gCtx.lineTo(o.hx, o.hy + 9);
        gCtx.stroke();
        gCtx.restore();
      }
    });

    // 2. Draw Explicit Object Relationship Vectors
    var focusId = hoveredId || selectedId;
    edges.forEach(function (edge) {
      var a = objById[edge.from];
      var b = objById[edge.to];
      if (!a || !b) return;
      var strained = a.drifted || b.drifted;
      var isFocused = focusId && (edge.from === focusId || edge.to === focusId);

      gCtx.save();
      if (strained) {
        gCtx.strokeStyle = isFocused ? '#d93818' : 'rgba(217, 56, 24, 0.48)';
        gCtx.setLineDash([6, 5]);
        gCtx.lineWidth = isFocused ? 2.2 : 1.35;
      } else {
        gCtx.strokeStyle = isFocused ? '#1138d8' : 'rgba(17, 56, 216, 0.36)';
        gCtx.lineWidth = isFocused ? 2.4 : 1.45;
      }

      // Clean architectural elbow routing when converged, tense straight line when drifted
      gCtx.beginPath();
      gCtx.moveTo(a.x, a.y);
      if (strained) {
        gCtx.lineTo(b.x, b.y);
      } else {
        var midX = (a.x + b.x) * 0.5;
        gCtx.lineTo(midX, a.y);
        gCtx.lineTo(midX, b.y);
        gCtx.lineTo(b.x, b.y);
      }
      gCtx.stroke();
      gCtx.setLineDash([]);

      // Relationship Label Pill on focused edge
      if (isFocused) {
        var lx = (a.x + b.x) * 0.5;
        var ly = (a.y + b.y) * 0.5;
        gCtx.font = '600 10px "IBM Plex Mono", monospace';
        var tw = gCtx.measureText(edge.label.toUpperCase()).width + 12;
        gCtx.fillStyle = strained ? '#d93818' : '#1138d8';
        gCtx.fillRect(lx - tw / 2, ly - 9, tw, 18);
        gCtx.fillStyle = '#ffffff';
        gCtx.textAlign = 'center';
        gCtx.textBaseline = 'middle';
        gCtx.fillText(edge.label.toUpperCase(), lx, ly + 0.5);
      }
      gCtx.restore();
    });
  }

  function drawMobileTopo() {
    if (!mCtx || !mobileTopoCanvas) return;
    var rect = mobileTopoCanvas.parentElement.getBoundingClientRect();
    var w = rect.width;
    var h = rect.height;
    if (w <= 0 || h <= 0) return;

    mCtx.clearRect(0, 0, w, h);
    var coords = {};
    objects.forEach(function (o, i) {
      var bx = 34 + ((o.homeX - 0.16) / (0.83 - 0.16)) * (w - 68);
      var by = 40 + ((o.homeY - 0.20) / (0.77 - 0.20)) * (h - 62);
      if (o.drifted) {
        var ang = i * 1.42 + 0.4;
        bx = Math.max(20, Math.min(w - 20, bx + Math.cos(ang) * 24));
        by = Math.max(28, Math.min(h - 18, by + Math.sin(ang) * 18));
      }
      coords[o.id] = { x: bx, y: by, drifted: o.drifted };
    });

    edges.forEach(function (e) {
      var a = coords[e.from];
      var b = coords[e.to];
      if (!a || !b) return;
      var strained = a.drifted || b.drifted;
      mCtx.strokeStyle = strained ? 'rgba(217, 56, 24, 0.55)' : 'rgba(17, 56, 216, 0.34)';
      mCtx.lineWidth = 1.25;
      if (strained) mCtx.setLineDash([4, 3]);
      mCtx.beginPath();
      mCtx.moveTo(a.x, a.y);
      mCtx.lineTo(b.x, b.y);
      mCtx.stroke();
      mCtx.setLineDash([]);
    });

    objects.forEach(function (o, i) {
      var c = coords[o.id];
      mCtx.fillStyle = c.drifted ? '#d93818' : (o.calmAnchor ? '#0a7a54' : '#1138d8');
      mCtx.beginPath();
      mCtx.arc(c.x, c.y, 10, 0, Math.PI * 2);
      mCtx.fill();
      mCtx.fillStyle = '#ffffff';
      mCtx.font = '600 9px "IBM Plex Mono", monospace';
      mCtx.textAlign = 'center';
      mCtx.textBaseline = 'middle';
      mCtx.fillText('0' + (i + 1), c.x, c.y + 0.5);
    });
  }

  function drawAll() {
    objects.forEach(applyNodeTransform);
    drawGraph();
    drawMobileTopo();
  }

  /* ---------- Smooth Spring Physics Loop ---------- */
  function physicsTick() {
    var moving = false;
    objects.forEach(function (o) {
      var el = nodeEls[o.id];
      if (el && el.classList.contains('is-dragging')) return;
      var dx = o.tx - o.x;
      var dy = o.ty - o.y;
      var dr = o.trot - o.rot;
      if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25 || Math.abs(dr) > 0.05 || Math.abs(o.vx) > 0.1 || Math.abs(o.vy) > 0.1) {
        o.vx = (o.vx + dx * 0.12) * 0.72;
        o.vy = (o.vy + dy * 0.12) * 0.72;
        o.x += o.vx;
        o.y += o.vy;
        o.rot += dr * 0.18;
        moving = true;
      } else {
        o.x = o.tx;
        o.y = o.ty;
        o.rot = o.trot;
        o.vx = 0; o.vy = 0;
      }
    });
    if (moving) drawAll();
    animRaf = window.requestAnimationFrame(physicsTick);
  }

  /* ---------- Inspector Drawer ---------- */
  var inspector = document.getElementById('inspector');
  var backdrop = document.getElementById('inspectorBackdrop');
  var closeBtn = document.getElementById('inspectorClose');
  var inspId = document.getElementById('inspectorId');
  var inspBody = document.getElementById('inspectorBody');
  var inspPrev = document.getElementById('inspectorPrev');
  var inspNext = document.getElementById('inspectorNext');

  function openInspector(id) {
    var o = objById[id];
    if (!o || !inspector || !inspBody) return;
    selectedId = id;
    if (inspId) inspId.textContent = o.id + ' // ' + o.kind;

    var html = '';
    if (o.photo) {
      html += '<figure class="inspector-photo"><img src="' + o.photo + '" alt="' + o.photoAlt + '"></figure>';
    }
    html += '<h2 class="inspector-title">' + o.title + '</h2>';
    html += '<p class="inspector-lead">' + o.lead + '</p>';

    html += '<div class="inspector-blocks">';
    o.blocks.forEach(function (b) {
      html += '<div class="spec-block"><h4>' + b.h + '</h4><p>' + b.p + '</p></div>';
    });
    html += '</div>';

    if (o.isContact) {
      html += '<div class="contact-actions">' +
        '<a class="contact-action-link" href="mailto:info@teddschreiner.de"><span>E-Mail: info@teddschreiner.de</span><span>Schreiben →</span></a>' +
        '<button type="button" class="contact-action-link" id="copyEmailM3"><span>E-Mail-Adresse kopieren</span><span id="copyStateM3">Kopieren</span></button>' +
        '<a class="contact-action-link" href="https://github.com/tschreiner" target="_blank" rel="noopener noreferrer"><span>GitHub · tschreiner</span><span>↗</span></a>' +
        '<a class="contact-action-link" href="https://www.linkedin.com/in/teddschreiner/" target="_blank" rel="noopener noreferrer"><span>LinkedIn · teddschreiner</span><span>↗</span></a>' +
        '<a class="contact-action-link" href="https://www.xing.com/profile/Tedd_Schreiner" target="_blank" rel="noopener noreferrer"><span>Xing · Tedd_Schreiner</span><span>↗</span></a>' +
      '</div>';
    } else {
      html += '<div class="inspector-tags">';
      o.tags.forEach(function (t) {
        html += '<span class="spec-tag">' + t + '</span>';
      });
      html += '</div>';
    }

    // Connected objects
    var rels = edges.filter(function (e) { return e.from === id || e.to === id; });
    if (rels.length) {
      html += '<h3 class="inspector-rel-title" style="margin-top:1.35rem;">Verknüpfte Objekte im System</h3><div class="rel-list">';
      rels.forEach(function (r) {
        var otherId = r.from === id ? r.to : r.from;
        var other = objById[otherId];
        if (!other) return;
        html += '<button type="button" class="rel-jump" data-jump="' + other.id + '">' +
          '<strong>' + other.id + ' · ' + other.title + '</strong>' +
          '<span>' + r.label + ' →</span>' +
        '</button>';
      });
      html += '</div>';
    }

    inspBody.innerHTML = html;

    // Bind jump links & copy button
    inspBody.querySelectorAll('[data-jump]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openInspector(btn.getAttribute('data-jump'));
      });
    });

    var copyM3 = document.getElementById('copyEmailM3');
    var copyStateM3 = document.getElementById('copyStateM3');
    if (copyM3 && copyStateM3) {
      copyM3.addEventListener('click', function () {
        function done() {
          copyStateM3.textContent = 'Kopiert ✓';
          window.setTimeout(function () { copyStateM3.textContent = 'Kopieren'; }, 2200);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText('info@teddschreiner.de').then(done).catch(done);
        } else {
          done();
        }
      });
    }

    inspector.classList.add('is-open');
    inspector.setAttribute('aria-hidden', 'false');
    if (backdrop) backdrop.classList.add('is-open');
    drawAll();
  }

  function closeInspector() {
    selectedId = null;
    if (inspector) {
      inspector.classList.remove('is-open');
      inspector.setAttribute('aria-hidden', 'true');
    }
    if (backdrop) backdrop.classList.remove('is-open');
    drawAll();
  }

  if (closeBtn) closeBtn.addEventListener('click', closeInspector);
  if (backdrop) backdrop.addEventListener('click', closeInspector);
  if (inspPrev) {
    inspPrev.addEventListener('click', function () {
      var cur = selectedId ? objById[selectedId].idx : 0;
      var prev = (cur - 1 + objects.length) % objects.length;
      openInspector(objects[prev].id);
    });
  }
  if (inspNext) {
    inspNext.addEventListener('click', function () {
      var cur = selectedId ? objById[selectedId].idx : 0;
      var next = (cur + 1) % objects.length;
      openInspector(objects[next].id);
    });
  }

  /* ---------- Filter, View Switch, Dock & Keyboard Controls ---------- */
  var filterBtns = document.querySelectorAll('.filter-btn');
  function applyFilter(cat) {
    activeFilter = cat;
    filterBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-filter') === cat ? 'true' : 'false');
    });
    objects.forEach(function (o) {
      var match = cat === 'alle' || o.category === cat;
      if (nodeEls[o.id]) nodeEls[o.id].classList.toggle('is-filtered-out', !match);
      if (mobileCardEls[o.id]) mobileCardEls[o.id].style.display = match ? '' : 'none';
    });
  }
  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () { applyFilter(b.getAttribute('data-filter')); });
  });

  var viewToggle = document.getElementById('viewToggle');
  var indexView = document.getElementById('indexView');
  var spatialWrap = document.getElementById('spatialWrap');

  function setMode(mode) {
    var isIndex = mode === 'index';
    root.setAttribute('data-mode', isIndex ? 'index' : 'field');
    if (indexView) indexView.hidden = !isIndex;
    if (spatialWrap) spatialWrap.hidden = isIndex;
    if (viewToggle) {
      viewToggle.setAttribute('aria-pressed', isIndex ? 'true' : 'false');
      viewToggle.textContent = isIndex ? 'Feld-Ansicht' : 'Index-Ansicht';
    }
    if (!isIndex) {
      layoutHomes(false);
    }
  }
  if (viewToggle) {
    viewToggle.addEventListener('click', function () {
      setMode(root.getAttribute('data-mode') === 'index' ? 'field' : 'index');
    });
  }

  var driftBtn = document.getElementById('driftBtn');
  var convergeBtn = document.getElementById('convergeBtn');
  var openStartBtn = document.getElementById('openStartBtn');
  if (driftBtn) driftBtn.addEventListener('click', triggerDrift);
  if (convergeBtn) convergeBtn.addEventListener('click', convergeAll);
  if (openStartBtn) openStartBtn.addEventListener('click', function () { openInspector('OBJ-01'); });

  document.addEventListener('keydown', function (e) {
    var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape' && selectedId) {
      closeInspector();
    } else if (e.key === 'd' || e.key === 'D') {
      triggerDrift();
    } else if (e.key === ' ' && !selectedId && tag !== 'button') {
      e.preventDefault();
      convergeAll();
    }
  });

  /* ---------- Boot ---------- */
  buildSpatialNodes();
  buildMobileAndCatalog();
  layoutHomes(true);
  updateSystemStatus();
  window.addEventListener('resize', function () { layoutHomes(false); });

  if (!prefersReduced) {
    animRaf = window.requestAnimationFrame(physicsTick);
  }
  document.addEventListener('visibilitychange', function () {
    if (prefersReduced) return;
    if (document.hidden && animRaf) {
      window.cancelAnimationFrame(animRaf);
      animRaf = null;
    } else if (!document.hidden && !animRaf) {
      animRaf = window.requestAnimationFrame(physicsTick);
    }
  });
})();
