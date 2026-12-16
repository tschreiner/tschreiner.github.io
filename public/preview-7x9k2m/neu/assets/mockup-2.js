/* Mockup 2 — Unterbau: Exhibition Navigation, Kinetic Metallic Louvers & Generative Case Plates */
(function () {
  'use strict';

  var root = document.documentElement;
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. 5-Room Architectural Stage Controller ---------- */
  var rooms = Array.prototype.slice.call(document.querySelectorAll('.room'));
  var railButtons = Array.prototype.slice.call(document.querySelectorAll('.rail-btn'));
  var roomCounter = document.getElementById('roomCounter');
  var prevBtn = document.getElementById('prevRoomBtn');
  var nextBtn = document.getElementById('nextRoomBtn');
  var viewSwitch = document.getElementById('viewModeSwitch');
  var activeRoom = 0;

  function goToRoom(index) {
    activeRoom = Math.max(0, Math.min(rooms.length - 1, index));
    rooms.forEach(function (room, i) {
      var active = i === activeRoom;
      room.classList.toggle('is-active', active);
      room.setAttribute('aria-hidden', active ? 'false' : 'true');
      if (active) room.scrollTop = 0;
    });
    railButtons.forEach(function (btn, i) {
      if (i === activeRoom) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
    });
    if (roomCounter) {
      roomCounter.textContent = 'RAUM 0' + (activeRoom + 1) + ' / 0' + rooms.length;
    }
    if (prevBtn) prevBtn.disabled = activeRoom === 0;
    if (nextBtn) nextBtn.disabled = activeRoom === rooms.length - 1;

    if (root.getAttribute('data-view') === 'scroll') {
      rooms[activeRoom].scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  }

  railButtons.forEach(function (btn, i) {
    btn.addEventListener('click', function () { goToRoom(i); });
  });
  document.querySelectorAll('[data-goto-room]').forEach(function (el) {
    el.addEventListener('click', function () {
      var idx = parseInt(el.getAttribute('data-goto-room'), 10);
      if (!isNaN(idx)) goToRoom(idx);
    });
  });
  if (prevBtn) prevBtn.addEventListener('click', function () { goToRoom(activeRoom - 1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { goToRoom(activeRoom + 1); });

  function toggleViewMode() {
    var isStage = root.getAttribute('data-view') === 'stage';
    root.setAttribute('data-view', isStage ? 'scroll' : 'stage');
    if (viewSwitch) {
      viewSwitch.textContent = isStage ? 'Bühnen-Ansicht' : 'Fließtext-Ansicht';
      viewSwitch.setAttribute('aria-pressed', isStage ? 'true' : 'false');
    }
    rooms.forEach(function (room, i) {
      if (isStage) room.setAttribute('aria-hidden', 'false');
      else room.setAttribute('aria-hidden', i === activeRoom ? 'false' : 'true');
    });
  }
  if (viewSwitch) viewSwitch.addEventListener('click', toggleViewMode);

  // Keyboard room stepping when in stage mode
  document.addEventListener('keydown', function (e) {
    var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (root.getAttribute('data-view') !== 'stage' || window.innerWidth <= 1060) return;

    if (e.key === 'ArrowRight' && activeRoom < rooms.length - 1) {
      goToRoom(activeRoom + 1);
    } else if (e.key === 'ArrowLeft' && activeRoom > 0) {
      goToRoom(activeRoom - 1);
    } else if (e.key >= '1' && e.key <= '5') {
      goToRoom(parseInt(e.key, 10) - 1);
    } else if (e.key === 'g' || e.key === 'G') {
      toggleViewMode();
    }
  });

  goToRoom(0);

  /* ---------- 2. Kinetic Metallic Louver Light-Field Canvas ---------- */
  var louverCanvas = document.getElementById('louverCanvas');
  if (louverCanvas && louverCanvas.getContext) {
    var lCtx = louverCanvas.getContext('2d');
    var lw = window.innerWidth;
    var lh = window.innerHeight;
    var ldpr = Math.min(window.devicePixelRatio || 1, 2);
    var pointer = { x: 0.65, y: 0.42, tx: 0.65, ty: 0.42 };
    var louverRaf = null;

    function resizeLouvers() {
      lw = window.innerWidth;
      lh = window.innerHeight;
      louverCanvas.width = lw * ldpr;
      louverCanvas.height = lh * ldpr;
      lCtx.setTransform(ldpr, 0, 0, ldpr, 0, 0);
      renderLouvers();
    }

    function renderLouvers() {
      lCtx.clearRect(0, 0, lw, lh);
      lCtx.fillStyle = '#0b0c0e';
      lCtx.fillRect(0, 0, lw, lh);

      // Subtle warm golden-hour ambient source driven by pointer + room
      var gx = lw * (0.28 + pointer.x * 0.48);
      var gy = lh * (0.2 + pointer.y * 0.55);
      var grad = lCtx.createRadialGradient(gx, gy, 10, gx, gy, Math.max(lw, lh) * 0.7);
      grad.addColorStop(0, 'rgba(207, 143, 80, 0.14)');
      grad.addColorStop(0.45, 'rgba(130, 92, 56, 0.05)');
      grad.addColorStop(1, 'rgba(11, 12, 14, 0)');
      lCtx.fillStyle = grad;
      lCtx.fillRect(0, 0, lw, lh);

      // Architectural horizontal metallic louvers (inspired by profile.jpg)
      var count = Math.max(14, Math.min(26, Math.floor(lh / 42)));
      var step = lh / count;
      for (var i = 0; i < count; i++) {
        var y = i * step;
        var normY = y / lh;
        var dist = Math.abs(normY - pointer.y);
        var sheen = Math.max(0, 1 - dist * 2.4);
        var tilt = (pointer.y - normY) * 6;

        // Slat shadow underside
        lCtx.fillStyle = 'rgba(255, 255, 255, ' + (0.012 + sheen * 0.022).toFixed(4) + ')';
        lCtx.fillRect(0, y + tilt * 0.3, lw, Math.max(2, step * 0.14));

        // Warm golden rim-light along louver bevel nearest light
        lCtx.strokeStyle = 'rgba(207, 143, 80, ' + (0.045 + sheen * 0.16).toFixed(4) + ')';
        lCtx.lineWidth = 1;
        lCtx.beginPath();
        lCtx.moveTo(0, y + 0.5);
        lCtx.lineTo(lw, y + 0.5 + (pointer.x - 0.5) * 8);
        lCtx.stroke();
      }
    }

    function animateLouvers() {
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      renderLouvers();
      louverRaf = window.requestAnimationFrame(animateLouvers);
    }

    window.addEventListener('pointermove', function (e) {
      pointer.tx = e.clientX / Math.max(1, lw);
      pointer.ty = e.clientY / Math.max(1, lh);
      if (prefersReduced) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
        renderLouvers();
      }
    }, { passive: true });

    window.addEventListener('resize', resizeLouvers);
    resizeLouvers();

    if (!prefersReduced) {
      louverRaf = window.requestAnimationFrame(animateLouvers);
    }
    document.addEventListener('visibilitychange', function () {
      if (prefersReduced) return;
      if (document.hidden && louverRaf) {
        window.cancelAnimationFrame(louverRaf);
        louverRaf = null;
      } else if (!document.hidden && !louverRaf) {
        louverRaf = window.requestAnimationFrame(animateLouvers);
      }
    });
  }

  /* ---------- 3. Room 2: Tactile Cross-Section Curtain & 5 Strata ---------- */
  var strataData = [
    {
      code: 'SCHICHT 01 // PLATTFORM',
      title: 'AWS Cloud & Infrastructure',
      desc: 'Tragfähige Cloud-Infrastruktur und Plattformen, die sich reproduzierbar aufbauen, warten und ruhig betreiben lassen – von der Linux-Basis über Container bis zur Orchestrierung.',
      tools: ['AWS', 'Linux', 'Docker', 'Kubernetes', 'Reproduzierbarer Betrieb'],
      principle: 'ARCHITEKTURSATZ: Stabilität entsteht durch saubere Plattform-Standards, nicht durch nächtliche Feuerwehr-Einsätze.'
    },
    {
      code: 'SCHICHT 02 // AUSLIEFERUNG',
      title: 'CI/CD & Deployment Automation',
      desc: 'Automatisierte Build-, Test- und Release-Prozesse, die jede Änderung nachvollziehbar machen und Auslieferungen aus dem Bauchgefühl in einen verlässlichen Ablauf überführen.',
      tools: ['GitHub Actions', 'GitLab CI', 'Jenkins', 'Release-Pipelines'],
      principle: 'ARCHITEKTURSATZ: Wenn ein Deployment langweilig geworden ist, hat die Pipeline ihren Zweck erfüllt.'
    },
    {
      code: 'SCHICHT 03 // PROZESS & BETRIEB',
      title: 'Automation & ITSM',
      desc: 'Technische und betriebliche Abläufe automatisieren und über klare Schnittstellen mit Service-Management verknüpfen – damit wiederkehrende Aufgaben konsistent und dokumentiert laufen.',
      tools: ['Ansible', 'Python', 'PowerShell', 'REST APIs', 'Jira Service Management'],
      principle: 'ARCHITEKTURSATZ: Alles, was im Betrieb regelmäßig von Hand wiederholt wird, verdient einen klaren, prüfbaren Ablauf.'
    },
    {
      code: 'SCHICHT 04 // DATENFUNDAMENT',
      title: 'Network Automation & Source of Truth',
      desc: 'Strukturierte Netzwerkdaten, klare Datenmodelle und reproduzierbare Änderungen an Netzwerkgeräten – gespeist aus gepflegten Bestandsdaten statt aus losen Einzeldokumenten.',
      tools: ['i-doit', 'NetBox', 'Datenmodellierung', 'Netzwerkautomatisierung'],
      principle: 'ARCHITEKTURSATZ: Automatisierung ist nur so verlässlich wie die Datenbasis, aus der sie ihre Entscheidungen zieht.'
    },
    {
      code: 'SCHICHT 05 // ENGINEERING-HEBEL',
      title: 'AI-assisted Software Engineering',
      desc: 'KI-gestützte Softwareentwicklung, automatisierte Engineering-Workflows, technische Analyse, strukturierte Code Reviews und eigenes Developer Tooling – präzise eingesetzt, immer menschlich geprüft.',
      tools: ['KI-Workflows', 'Technische Analyse', 'Code Reviews', 'Developer Tooling'],
      principle: 'ARCHITEKTURSATZ: KI ersetzt kein Systemverständnis – sie verschafft Raum für tiefere Prüfung und sauberere Entscheidungen.'
    }
  ];

  var cutStage = document.getElementById('cutStage');
  var cutRange = document.getElementById('cutRange');
  var presetBtns = document.querySelectorAll('.preset-btn');
  var stratumBtns = Array.prototype.slice.call(document.querySelectorAll('.stratum-btn'));
  var sKicker = document.getElementById('stratumKicker');
  var sTitle = document.getElementById('stratumTitle');
  var sDesc = document.getElementById('stratumDesc');
  var sPills = document.getElementById('stratumPills');
  var sPrinciple = document.getElementById('stratumPrinciple');

  function setCut(pct) {
    var clamped = Math.max(0, Math.min(92, Number(pct)));
    if (cutStage) cutStage.style.setProperty('--cut', clamped + '%');
    if (cutRange) cutRange.value = String(Math.round(clamped));
    var state = clamped >= 75 ? 'surface' : (clamped <= 15 ? 'depth' : 'half');
    presetBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-preset') === state ? 'true' : 'false');
    });
  }

  presetBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var p = b.getAttribute('data-preset');
      if (p === 'surface') setCut(86);
      else if (p === 'depth') setCut(4);
      else setCut(34);
    });
  });

  if (cutRange) {
    cutRange.addEventListener('input', function () { setCut(cutRange.value); });
  }

  if (cutStage) {
    var cutDragging = false;
    cutStage.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.stratum-btn')) return;
      cutDragging = true;
      cutStage.classList.add('is-dragging');
      cutStage.setPointerCapture(e.pointerId);
      var rect = cutStage.getBoundingClientRect();
      setCut(((e.clientX - rect.left) / rect.width) * 100);
    });
    cutStage.addEventListener('pointermove', function (e) {
      if (!cutDragging) return;
      var rect = cutStage.getBoundingClientRect();
      setCut(((e.clientX - rect.left) / rect.width) * 100);
    });
    cutStage.addEventListener('pointerup', function () {
      cutDragging = false;
      cutStage.classList.remove('is-dragging');
    });
    cutStage.addEventListener('pointercancel', function () {
      cutDragging = false;
      cutStage.classList.remove('is-dragging');
    });
  }

  function selectStratum(idx) {
    var item = strataData[idx];
    if (!item) return;
    stratumBtns.forEach(function (btn, i) {
      btn.setAttribute('aria-selected', i === idx ? 'true' : 'false');
    });
    if (sKicker) sKicker.textContent = item.code;
    if (sTitle) sTitle.textContent = item.title;
    if (sDesc) sDesc.textContent = item.desc;
    if (sPrinciple) sPrinciple.textContent = item.principle;
    if (sPills) {
      sPills.innerHTML = '';
      item.tools.forEach(function (tool) {
        var span = document.createElement('span');
        span.className = 'stratum-pill';
        span.textContent = tool;
        sPills.appendChild(span);
      });
    }
  }

  stratumBtns.forEach(function (btn, i) {
    btn.addEventListener('click', function () {
      selectStratum(i);
      if (cutRange && Number(cutRange.value) > 45) setCut(8);
    });
  });
  selectStratum(0);

  /* ---------- 4. Room 3: Three Practice Projects + Procedural Canvas ---------- */
  var casesData = [
    {
      tag: 'TAFEL 01 // DETERMINISTISCHER ABLAUF',
      title: 'Netzwerkautomatisierung mit Ansible',
      desc: 'Wiederkehrende Netzwerkänderungen und Abfragen wurden mit Ansible, REST-Schnittstellen und strukturierten Inventardaten standardisiert. Statt manueller Einzelschritte entstand ein einheitlicher, verantwortungsvoller Ablauf für produktive Netzwerke.',
      b1Title: 'Schwerpunkt',
      b1Text: 'Reproduzierbare Abläufe und nachvollziehbare Änderungen über strukturierte Inventardaten.',
      b2Title: 'Technischer Rahmen',
      b2Text: 'Ansible, REST-Schnittstellen und konsequente Trennung von Daten und Ausführungslogik.'
    },
    {
      tag: 'TAFEL 02 // STRUKTURIERTE DATENBASIS',
      title: 'Network Source of Truth mit i-doit',
      desc: 'Aufbau und Strukturierung einer verlässlichen Datenbasis für Netzwerkbetrieb, Dokumentation und Automatisierung. Im Fokus standen belastbare Datenqualität, klare Beziehungen zwischen technischen Objekten und dauerhaft tragfähige Pflegeprozesse.',
      b1Title: 'Schwerpunkt',
      b1Text: 'Datenqualität, eindeutige Objektbeziehungen und geklärte Verantwortlichkeiten im Alltag.',
      b2Title: 'Technischer Rahmen',
      b2Text: 'i-doit als gemeinsame Quelle für Betrieb, Dokumentation und nachgelagerte Automatisierung.'
    },
    {
      tag: 'TAFEL 03 // KONTROLLIERTE PRÜFUNG',
      title: 'Virtuelles Netzwerk-Lab (EVE-NG & GNS3)',
      desc: 'Aufbau einer virtuellen Testumgebung mit EVE-NG und GNS3. Technische Annahmen, Netzwerkszenarien und Automatisierungsabläufe lassen sich darin isoliert untersuchen, sauber dokumentieren und jederzeit kontrolliert wiederholen.',
      b1Title: 'Schwerpunkt',
      b1Text: 'Hypothesen und Änderungen risikofrei prüfen und dokumentieren, bevor Produktion berührt wird.',
      b2Title: 'Technischer Rahmen',
      b2Text: 'EVE-NG und GNS3 für wiederholbare Topologie- und Automatisierungstests.'
    }
  ];

  var casePlates = Array.prototype.slice.call(document.querySelectorAll('.case-plate'));
  var cTag = document.getElementById('caseCanvasTag');
  var cTitle = document.getElementById('caseTitle');
  var cDesc = document.getElementById('caseDesc');
  var cB1T = document.getElementById('caseB1Title');
  var cB1 = document.getElementById('caseB1Text');
  var cB2T = document.getElementById('caseB2Title');
  var cB2 = document.getElementById('caseB2Text');
  var activeCase = 0;

  var caseCanvas = document.getElementById('caseCanvas');
  var cCtx = caseCanvas && caseCanvas.getContext ? caseCanvas.getContext('2d') : null;
  var caseTime = 0;
  var caseRaf = null;

  function resizeCaseCanvas() {
    if (!caseCanvas || !cCtx) return;
    var rect = caseCanvas.parentElement.getBoundingClientRect();
    var w = Math.max(260, Math.floor(rect.width));
    var h = Math.max(180, Math.floor(rect.height));
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    caseCanvas.width = w * dpr;
    caseCanvas.height = h * dpr;
    cCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawCaseGraphic(w, h);
  }

  function drawCaseGraphic(w, h) {
    if (!cCtx) return;
    cCtx.clearRect(0, 0, w, h);
    cCtx.fillStyle = '#08090b';
    cCtx.fillRect(0, 0, w, h);

    // Subtle grid
    cCtx.strokeStyle = 'rgba(236, 229, 216, 0.06)';
    cCtx.lineWidth = 1;
    for (var gx = 28; gx < w; gx += 28) {
      cCtx.beginPath(); cCtx.moveTo(gx, 0); cCtx.lineTo(gx, h); cCtx.stroke();
    }
    for (var gy = 28; gy < h; gy += 28) {
      cCtx.beginPath(); cCtx.moveTo(0, gy); cCtx.lineTo(w, gy); cCtx.stroke();
    }

    if (activeCase === 0) {
      // Deterministic synchronization bars (Ansible idempotency)
      var cols = 18;
      var padX = 36;
      var span = w - padX * 2;
      var midY = h * 0.56;
      for (var i = 0; i < cols; i++) {
        var x = padX + (span / (cols - 1)) * i;
        var wave = Math.sin(caseTime * 1.4 - i * 0.35);
        var converge = Math.max(0, Math.sin(caseTime * 0.5));
        var offset = wave * (1 - converge * 0.72) * 34;
        cCtx.strokeStyle = 'rgba(207, 143, 80, 0.32)';
        cCtx.beginPath();
        cCtx.moveTo(x, midY);
        cCtx.lineTo(x, midY + offset);
        cCtx.stroke();

        cCtx.fillStyle = Math.abs(offset) < 10 ? '#e5aa6c' : '#ece5d8';
        cCtx.fillRect(x - 4, midY + offset - 4, 8, 8);
      }
      cCtx.strokeStyle = '#cf8f50';
      cCtx.lineWidth = 1.2;
      cCtx.beginPath();
      cCtx.moveTo(padX - 12, midY);
      cCtx.lineTo(w - padX + 12, midY);
      cCtx.stroke();
    } else if (activeCase === 1) {
      // Relational Source-of-Truth Constellation (i-doit)
      var cx = w * 0.5;
      var cy = h * 0.54;
      var pts = [
        { a: -2.4, r: 0.32 }, { a: -0.9, r: 0.35 }, { a: 0.25, r: 0.36 },
        { a: 1.35, r: 0.31 }, { a: 2.55, r: 0.34 }, { a: -1.65, r: 0.22 }
      ];
      pts.forEach(function (p, idx) {
        var ang = p.a + Math.sin(caseTime * 0.5 + idx) * 0.08;
        var px = cx + Math.cos(ang) * w * p.r;
        var py = cy + Math.sin(ang) * h * 0.34;
        cCtx.strokeStyle = 'rgba(207, 143, 80, 0.45)';
        cCtx.lineWidth = 1.1;
        cCtx.beginPath();
        cCtx.moveTo(cx, cy);
        cCtx.lineTo(px, cy);
        cCtx.lineTo(px, py);
        cCtx.stroke();

        cCtx.fillStyle = '#14161a';
        cCtx.strokeStyle = '#ece5d8';
        cCtx.fillRect(px - 6, py - 6, 12, 12);
        cCtx.strokeRect(px - 6, py - 6, 12, 12);
      });
      cCtx.fillStyle = '#cf8f50';
      cCtx.beginPath();
      cCtx.arc(cx, cy, 13, 0, Math.PI * 2);
      cCtx.fill();
      cCtx.strokeStyle = '#ece5d8';
      cCtx.beginPath();
      cCtx.arc(cx, cy, 24 + Math.sin(caseTime) * 2, 0, Math.PI * 2);
      cCtx.stroke();
    } else {
      // Sandboxed Virtual Lab Loop (EVE-NG & GNS3)
      var bx = w * 0.14;
      var by = h * 0.24;
      var bw = w * 0.72;
      var bh = h * 0.58;
      cCtx.strokeStyle = 'rgba(207, 143, 80, 0.7)';
      cCtx.setLineDash([6, 5]);
      cCtx.strokeRect(bx, by, bw, bh);
      cCtx.setLineDash([]);

      // Orbiting verification pulse along inner rectangle
      var perim = (bw + bh) * 2;
      var dist = ((caseTime * 90) % perim);
      var px2, py2;
      if (dist < bw) { px2 = bx + dist; py2 = by; }
      else if (dist < bw + bh) { px2 = bx + bw; py2 = by + (dist - bw); }
      else if (dist < bw * 2 + bh) { px2 = bx + bw - (dist - bw - bh); py2 = by + bh; }
      else { px2 = bx; py2 = by + bh - (dist - bw * 2 - bh); }

      var nodes = [
        [bx + bw * 0.22, by + bh * 0.5],
        [bx + bw * 0.5, by + bh * 0.5],
        [bx + bw * 0.78, by + bh * 0.5]
      ];
      cCtx.strokeStyle = 'rgba(236, 229, 216, 0.35)';
      cCtx.beginPath();
      cCtx.moveTo(nodes[0][0], nodes[0][1]);
      cCtx.lineTo(nodes[2][0], nodes[2][1]);
      cCtx.stroke();

      nodes.forEach(function (n, idx) {
        cCtx.fillStyle = idx === 1 ? '#cf8f50' : '#ece5d8';
        cCtx.beginPath();
        cCtx.arc(n[0], n[1], idx === 1 ? 9 : 6, 0, Math.PI * 2);
        cCtx.fill();
      });

      cCtx.fillStyle = '#e5aa6c';
      cCtx.beginPath();
      cCtx.arc(px2, py2, 5, 0, Math.PI * 2);
      cCtx.fill();
    }
  }

  function selectCase(idx) {
    activeCase = idx;
    var item = casesData[idx];
    if (!item) return;
    casePlates.forEach(function (p, i) {
      p.setAttribute('aria-selected', i === idx ? 'true' : 'false');
    });
    if (cTag) cTag.textContent = item.tag;
    if (cTitle) cTitle.textContent = item.title;
    if (cDesc) cDesc.textContent = item.desc;
    if (cB1T) cB1T.textContent = item.b1Title;
    if (cB1) cB1.textContent = item.b1Text;
    if (cB2T) cB2T.textContent = item.b2Title;
    if (cB2) cB2.textContent = item.b2Text;
    resizeCaseCanvas();
  }

  casePlates.forEach(function (p, i) {
    p.addEventListener('click', function () { selectCase(i); });
  });
  selectCase(0);

  function tickCase() {
    caseTime += 0.025;
    if (caseCanvas && cCtx) {
      var rect = caseCanvas.parentElement.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        drawCaseGraphic(Math.floor(rect.width), Math.floor(rect.height));
      }
    }
    caseRaf = window.requestAnimationFrame(tickCase);
  }
  window.addEventListener('resize', resizeCaseCanvas);
  if (!prefersReduced) {
    caseRaf = window.requestAnimationFrame(tickCase);
  }
  document.addEventListener('visibilitychange', function () {
    if (prefersReduced) return;
    if (document.hidden && caseRaf) {
      window.cancelAnimationFrame(caseRaf);
      caseRaf = null;
    } else if (!document.hidden && !caseRaf) {
      caseRaf = window.requestAnimationFrame(tickCase);
    }
  });

  /* ---------- 5. Room 4: Career Elevation Plinths ---------- */
  var careerItems = [
    {
      period: '2012–2015',
      org: 'Berufsausbildung · Anwendungsentwicklung',
      title: 'Ausbildung zum Fachinformatiker für Anwendungsentwicklung',
      desc: 'Handwerkliche Basis in Softwareentwicklung, strukturiertem Denken und sauberer Problemanalyse – das Fundament, auf dem heute jede Automatisierung aufsetzt.'
    },
    {
      period: '2015–2018',
      org: 'MyBOOM · Anwendungsentwicklung',
      title: 'Software Developer bei MyBOOM',
      desc: 'Entwicklung realer Software im täglichen Einsatz. Hier entstand der Sinn dafür, dass Code nicht isoliert lebt, sondern in laufenden Systemen bestehen muss.'
    },
    {
      period: '2017–2019',
      org: 'MaxConvert · Unternehmertum & Code',
      title: 'Gründer und Softwareentwickler bei MaxConvert',
      desc: 'Eigene Gründung und technische Umsetzung aus einer Hand. Unternehmerisches Denken schärft den Blick dafür, welche technischen Lösungen wirklich tragen.'
    },
    {
      period: '2018–2019',
      org: 'Hammelsprung · Leitung & Wirkung',
      title: 'Head of Online Marketing bei Hammelsprung',
      desc: 'Bewusster Perspektivwechsel hin zu Kommunikation, Zielgruppen und wirtschaftlichen Zusammenhängen – hilfreich in jeder Schnittstelle zwischen IT und Fachbereich.'
    },
    {
      period: '2020–2022',
      org: 'Wunschgutschein · Infrastruktur & Betrieb',
      title: 'IT-Systemadministrator bei Wunschgutschein',
      desc: 'Tägliche Verantwortung für stabilen IT-Betrieb, Infrastruktur und pragmatische Lösungen – der direkte Übergang von der Entwicklung in den Systembetrieb.'
    },
    {
      period: 'Seit 2022',
      org: 'EOS Technology Solutions GmbH · IHK-Ausbilder',
      title: 'DevOps Engineer & IHK-zertifizierter Ausbilder',
      desc: 'Verbindung von AWS Cloud, CI/CD, Automatisierung, Netzwerkdaten und KI-gestütztem Engineering. Seit 2022 zudem IHK-zertifizierter Ausbilder für Fachinformatiker Systemintegration.'
    },
    {
      period: 'Seit 2025',
      org: 'Deutsches Rotes Kreuz Dortmund',
      title: 'Ehrenamt & Sanitätshelfer beim DRK Dortmund',
      desc: 'Seit Juni 2025 ehrenamtlich aktiv, seit Dezember 2025 Sanitätshelfer bei Fußballspielen, Festivals und Konzerten – Teamarbeit, ruhige Entscheidungen und praktische Hilfe unter Zeitdruck.'
    }
  ];

  var plinths = Array.prototype.slice.call(document.querySelectorAll('.plinth'));
  var pPeriod = document.getElementById('placardPeriod');
  var pOrg = document.getElementById('placardOrg');
  var pTitle = document.getElementById('placardTitle');
  var pDesc = document.getElementById('placardDesc');

  function selectPlinth(idx) {
    var item = careerItems[idx];
    if (!item) return;
    plinths.forEach(function (pl, i) {
      pl.setAttribute('aria-selected', i === idx ? 'true' : 'false');
    });
    if (pPeriod) pPeriod.textContent = item.period;
    if (pOrg) pOrg.textContent = item.org;
    if (pTitle) pTitle.textContent = item.title;
    if (pDesc) pDesc.textContent = item.desc;
  }

  plinths.forEach(function (pl, i) {
    pl.addEventListener('click', function () { selectPlinth(i); });
  });
  selectPlinth(5);

  /* ---------- 6. Copy Email ---------- */
  var copyMail = document.getElementById('copyEmailM2');
  if (copyMail) {
    copyMail.addEventListener('click', function () {
      var addr = 'info@teddschreiner.de';
      function ok() {
        copyMail.textContent = 'Kopiert ✓';
        window.setTimeout(function () { copyMail.textContent = 'Kopieren'; }, 2200);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(ok).catch(ok);
      } else {
        ok();
      }
    });
  }
})();
