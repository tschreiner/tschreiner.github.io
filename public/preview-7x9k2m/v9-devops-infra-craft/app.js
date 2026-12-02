/* Prototype 9 - behaviour (classic script, no modules).
   The page introduces Tedd Schreiner (profile, services, case studies, career);
   the "Schnittbild" is its interactive reference model. One affine projector
   draws five plates; `tilt` blends between the flat section (0) and the oblique
   axonometric stack (1). Geometry lives in SVG, text in an HTML overlay that is
   positioned from the same projection. */
(function () {
  'use strict';

  var P = window.P9;        /* reference architecture (data.js) */
  var M = window.P9Profile; /* person, services, career, legal (profile.js) */
  if (!P || !M) { return; }

  var doc = document;
  var root = doc.documentElement;
  var $ = function (sel, ctx) { return (ctx || doc).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); };
  var mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mqCompact = window.matchMedia('(max-width: 719.98px)');
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || '');

  var el = {
    stage: $('#stage'), canvas: $('#canvas'), geo: $('#geo'), labels: $('#labels'), marks: $('#marks'),
    hopbar: $('#hopbar'), tilt: $('#tilt'), scenList: $('#scen-list'), lensList: $('#lens-list'),
    side: $('#side'), finding: $('#finding'), inspector: $('#inspector'), dossier: $('#dossier'),
    principles: $('#principles'), depth: $('#depth'),
    heroImg: $('#hero-img'), facts: $('#facts'), areas: $('#areas'), casePick: $('#case-pick'), cases: $('#cases'),
    story: $('#story'), stations: $('#stations'), edu: $('#edu'), langs: $('#langs'), drk: $('#drk'),
    contactLinks: $('#contact-links'), copyMail: $('#copy-mail'), copyStatus: $('#copy-status'),
    legal: $('#legal-dialog'), lgTitle: $('#lg-h'), lgBody: $('#lg-body'),
    live: $('#live'),
    palette: $('#palette'), palInput: $('#pal-input'), palList: $('#pal-list'), palEmpty: $('#pal-empty'),
    contact: $('#contact-dialog'), ctForm: $('#ct-form'), ctTopic: $('#ct-topic'), ctName: $('#ct-name'),
    ctMsg: $('#ct-msg'), ctCount: $('#ct-count'), ctErr: $('#ct-msg-err'), ctPreview: $('#ct-preview'),
    ctSend: $('#ct-send'), ctCopy: $('#ct-copy'), ctStatus: $('#ct-status')
  };

  var LENSES = [['path', 'lensPath'], ['code', 'lensCode'], ['signal', 'lensSignal'], ['cost', 'lensCost']];
  var MIN_MSG = 20;
  /* Guided arc: step index at which each piece of evidence is revealed. */
  var REVEAL = { probe: [2, 3, 4], resolve: 5, cause: 4 };
  /* Pause between two hops of the automatic run-through. */
  var PLAY_MS = 1700;

  /* The page opens on the healthy reference request at its first hop, so the
     first thing to do is "next hop". `pane` is the tab of the detail card:
     the lens content ('insp'), the verdict or the guided investigation. */
  var S = {
    lang: root.lang === 'en' ? 'en' : 'de',
    theme: root.getAttribute('data-theme') === 'light' ? 'light' : 'dark',
    scen: 'ok', lens: 'path', plate: 'edge', hop: 0, pos: 0, pane: 'insp', play: false, touched: false,
    mode: 'verdict', step: 0, tilt: 1, userTilt: 1, file: {},
    caseId: M.cases[0].id, legal: 'imprint'
  };

  /* -------------------------------------------------------------- lookups */
  var plateIdx = {};
  var nodeMap = {};
  var scenMap = {};
  var signalMap = {};
  P.plates.forEach(function (p, i) {
    plateIdx[p.id] = i;
    p.nodes.forEach(function (n) { nodeMap[p.id + '.' + n.id] = { plate: p, node: n, i: i }; });
    (P.signals[p.id] || []).forEach(function (s) { signalMap[s.id] = { sig: s, plate: p }; });
  });
  P.scenarios.forEach(function (s) { scenMap[s.id] = s; });

  function scen() { return scenMap[S.scen]; }
  function plate() { return P.plates[plateIdx[S.plate]]; }
  function hopPlate(sc, k) { return nodeMap[sc.hops[k].at].plate.id; }
  function causeShown() { return S.mode === 'verdict' || S.step >= REVEAL.cause; }
  function flagShown(flag) { return flag === 'warn' || causeShown(); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ----------------------------------------------------------------- text */
  function tx(v) {
    if (v == null) { return ''; }
    if (typeof v === 'string') { return v; }
    if (typeof v === 'object' && v.de !== undefined) { return v[S.lang] || v.de; }
    return String(v);
  }
  function t(key) { return tx(P.ui[key] !== undefined ? P.ui[key] : M.ui[key]); }
  /* Per-language lists are stored as { de: [...], en: [...] }. */
  function lx(v) { return v[S.lang] || v.de; }
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); }
  /* Prose may mark identifiers with backticks; they become <code>. */
  function fmt(v) { return esc(tx(v)).replace(/`([^`]+)`/g, '<code>$1</code>'); }
  function fill(s, map) { return s.replace(/\{(\w+)\}/g, function (m, k) { return map[k] != null ? map[k] : m; }); }
  function icon(id, cls) {
    return '<svg class="i' + (cls ? ' ' + cls : '') + '" aria-hidden="true" focusable="false"><use href="#' + id + '"/></svg>';
  }
  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* storage blocked: the choice lasts for this page view */ }
  }
  var liveTimer = 0;
  function announce(msg) {
    el.live.textContent = '';
    clearTimeout(liveTimer);
    liveTimer = setTimeout(function () { el.live.textContent = msg; }, 60);
  }
  /* Replace a region's markup and keep keyboard focus on the same control. */
  function rerender(node, html) {
    var a = doc.activeElement;
    var fk = a && node.contains(a) ? a.getAttribute('data-fk') : null;
    node.innerHTML = html;
    if (fk) {
      var again = node.querySelector('[data-fk="' + fk + '"]');
      if (again) { again.focus({ preventScroll: true }); }
    }
  }
  function hl(scope) {
    $$('pre > code', scope).forEach(function (c) {
      var m = /language-([\w-]+)/.exec(c.className);
      if (m && window.Prism && Prism.highlightElement && Prism.languages[m[1]] && !c.hasAttribute('data-hl')) {
        Prism.highlightElement(c);
        c.setAttribute('data-hl', '1');
      }
      /* Only blocks that really scroll become a keyboard stop. */
      var pre = c.parentNode;
      if (pre.scrollWidth > pre.clientWidth + 1) {
        pre.tabIndex = 0;
        pre.setAttribute('role', 'region');
        pre.setAttribute('aria-label', t('scroll'));
      } else {
        pre.removeAttribute('tabindex');
        pre.removeAttribute('role');
        pre.removeAttribute('aria-label');
      }
    });
  }
  function codeBlock(src, lang, label) {
    return '<div class="code"><div class="code-head"><span>' + esc(label) + '</span><span>' + esc(t('illusTag')) + '</span></div>' +
      '<pre><code class="language-' + lang + '">' + esc(src) + '</code></pre></div>';
  }
  function plateName(p) { return p.n + ' ' + p.name; }

  /* ------------------------------------------------------------- geometry */
  var G = { w: 0, h: 0, compact: false, t: 1, PW: 0, PD: 0, SX: 0, TH: 0, R: 9 };
  var LANE = { B: 0.25, M: 0.50, F: 0.77 };
  var LANE_C = { B: 0.50, M: 0.66, F: 0.82 };

  /* The wide stack is kept shallow: five plates in under 490px, so controls,
     cutaway and hop bar fit one laptop screen together. On a short viewport
     the layers move closer. PITCH.rest is everything the screen holds besides
     the four layer steps: site header, scroll padding, toolbar, hop bar and
     the fixed part of the stack. */
  var PITCH = { min: 78, max: 90, rest: 386 };
  function measure() {
    G.compact = mqCompact.matches;
    G.w = el.canvas.clientWidth || 320;
    if (G.compact) {
      G.GL = 8; G.GR = 8; G.Y0 = 6; G.PITCH = 116; G.PD0 = 104; G.PD1 = 104; G.TH1 = 0; G.SX1 = 0; G.R = 8;
    } else {
      G.GL = 156; G.GR = 22; G.Y0 = 46; G.PD0 = 64; G.PD1 = 56; G.TH1 = 8; G.R = 9;
      G.SX1 = Math.min(112, (G.w - G.GL - G.GR) * 0.19);
      G.PITCH = clamp(Math.floor((window.innerHeight - PITCH.rest) / (P.plates.length - 1)), PITCH.min, PITCH.max);
    }
    G.h = G.Y0 + (P.plates.length - 1) * G.PITCH + G.PD0 + (G.compact ? 6 : 14);
    el.canvas.style.height = G.h + 'px';
    var vb = '0 0 ' + G.w + ' ' + G.h;
    el.geo.setAttribute('viewBox', vb);
    el.marks.setAttribute('viewBox', vb);
    el.stage.setAttribute('data-compact', String(G.compact));
    if (G.compact) { S.tilt = 0; anim.tilt = null; } else if (!anim.tilt) { S.tilt = S.userTilt; }
  }
  function frame() {
    var tl = G.compact ? 0 : S.tilt;
    G.t = tl;
    G.SX = G.SX1 * tl;
    G.PD = G.PD0 + (G.PD1 - G.PD0) * tl;
    G.TH = G.TH1 * tl;
    G.PW = G.w - G.GL - G.GR - G.SX;
  }
  /* u: along the plate, v: back (0) to front (1), i: plate index, w: thickness. */
  function proj(u, v, i, w) {
    return [G.GL + u * G.PW + (1 - v) * G.SX, G.Y0 + i * G.PITCH + v * G.PD + (w || 0) * G.TH];
  }
  function laneV(lane) { return (G.compact ? LANE_C : LANE)[lane]; }
  function nodeUVI(ref) {
    var m = nodeMap[ref];
    return { u: m.node.u, v: laneV(m.node.lane), i: m.i };
  }
  function nodeXY(ref) {
    var q = nodeUVI(ref);
    return proj(q.u, q.v, q.i, 0);
  }
  /* Rule A: travel on the source plate, then drop. Rule B: drop first, then
     travel on the target plate. Both keep segments from overlapping. */
  function route(a, b, via) {
    var out = [a];
    var add = function (u, v, i) {
      var l = out[out.length - 1];
      if (l.u !== u || l.v !== v || l.i !== i) { out.push({ u: u, v: v, i: i }); }
    };
    if (a.i === b.i) {
      add(b.u, a.v, a.i);
    } else if (via === 'B') {
      add(a.u, a.v, b.i);
      add(b.u, a.v, b.i);
    } else {
      add(b.u, a.v, a.i);
      add(b.u, b.v, a.i);
    }
    add(b.u, b.v, b.i);
    return out;
  }
  function pathSegs(sc) {
    var out = [];
    for (var k = 1; k < sc.hops.length; k++) {
      out.push(route(nodeUVI(sc.hops[k - 1].at), nodeUVI(sc.hops[k].at), sc.hops[k].via).map(function (q) {
        return proj(q.u, q.v, q.i, 0);
      }));
    }
    return out;
  }
  function along(pl, f) {
    if (pl.length < 2) { return { pt: pl[0], head: pl.slice() }; }
    var len = [], total = 0, j, d;
    for (j = 1; j < pl.length; j++) {
      d = Math.hypot(pl[j][0] - pl[j - 1][0], pl[j][1] - pl[j - 1][1]);
      len.push(d);
      total += d;
    }
    var want = total * f, head = [pl[0]];
    for (j = 1; j < pl.length; j++) {
      if (want <= len[j - 1] || j === pl.length - 1) {
        var r = len[j - 1] ? Math.min(1, want / len[j - 1]) : 1;
        var pt = [pl[j - 1][0] + (pl[j][0] - pl[j - 1][0]) * r, pl[j - 1][1] + (pl[j][1] - pl[j - 1][1]) * r];
        head.push(pt);
        return { pt: pt, head: head };
      }
      want -= len[j - 1];
      head.push(pl[j]);
    }
    return { pt: pl[pl.length - 1], head: pl.slice() };
  }
  function litPath(segs, pos) {
    var out = [], k = Math.floor(pos + 1e-6), f = pos - k, at = null, j;
    var push = function (arr) { arr.forEach(function (p, n) { if (!(out.length && n === 0)) { out.push(p); } }); };
    if (!segs.length) { return { pts: out, at: null }; }
    for (j = 0; j < Math.min(k, segs.length); j++) { push(segs[j]); }
    if (k >= segs.length) {
      var last = segs[segs.length - 1];
      at = last[last.length - 1];
    } else {
      var a = along(segs[k], Math.max(0, f));
      if (f > 1e-4) { push(a.head); }
      at = a.pt;
    }
    return { pts: out, at: at };
  }
  function pts(arr) {
    return arr.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
  }
  function lineEl(cls, a, b, extra) {
    return '<line class="' + cls + '" x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '"' + (extra || '') + '/>';
  }

  /* SVG scaffold: gradients as attributes (CSS url() fills are unreliable from
     file://), one group that is redrawn, and a persistent packet so its pulse
     animation is not restarted on every frame. */
  el.geo.innerHTML =
    '<defs>' +
    '<linearGradient id="g-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2738" stop-opacity="0.94"/><stop offset="1" stop-color="#111926" stop-opacity="0.94"/></linearGradient>' +
    '<linearGradient id="g-top-sel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d3252" stop-opacity="0.96"/><stop offset="1" stop-color="#13233b" stop-opacity="0.96"/></linearGradient>' +
    '<linearGradient id="g-front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101824"/><stop offset="1" stop-color="#090e16"/></linearGradient>' +
    '<filter id="f-blur" x="-20%" y="-80%" width="140%" height="260%"><feGaussianBlur stdDeviation="9"/></filter>' +
    '</defs><g id="dyn"></g><g id="pktg"><circle class="g-pkt-halo" r="16"/><circle class="g-pkt" r="5"/></g>';
  var dyn = $('#dyn', el.geo);
  var pktHalo = $('.g-pkt-halo', el.geo);
  var pktDot = $('.g-pkt', el.geo);

  function drawGeo() {
    var sc = scen(), tl = G.t, h = '', i;
    var cur = sc.hops[S.hop] ? sc.hops[S.hop].at : null;
    var onPath = {};
    sc.hops.forEach(function (hp) { onPath[hp.at] = 1; });

    if (tl > 0.04) {
      var corners = [[0, 0], [1, 0], [1, 1], [0, 1]];
      for (i = 0; i < P.plates.length - 1; i++) {
        for (var c = 0; c < 4; c++) {
          h += lineEl('g-riser', proj(corners[c][0], corners[c][1], i, 1), proj(corners[c][0], corners[c][1], i + 1, 0), ' opacity="' + (tl * 0.9).toFixed(2) + '"');
        }
      }
    }

    P.plates.forEach(function (p, pi) {
      var A = proj(0, 0, pi), B = proj(1, 0, pi), C = proj(1, 1, pi), D = proj(0, 1, pi);
      var sel = p.id === S.plate;
      if (tl > 0.04) {
        h += '<polygon class="g-shadow" filter="url(#f-blur)" opacity="' + (0.5 * tl).toFixed(2) + '" points="' +
          pts([[A[0] - 6, A[1] + 16], [B[0] - 6, B[1] + 16], [C[0] - 6, C[1] + 20], [D[0] - 6, D[1] + 20]]) + '"/>';
      }
      if (G.TH > 0.4) {
        h += '<polygon class="g-side" points="' + pts([B, C, [C[0], C[1] + G.TH], [B[0], B[1] + G.TH]]) + '"/>';
        h += '<polygon class="g-front" fill="url(#g-front)" points="' + pts([D, C, [C[0], C[1] + G.TH], [D[0], D[1] + G.TH]]) + '"/>';
      }
      h += '<polygon class="g-top' + (sel ? ' is-sel' : '') + '" fill="url(#g-top' + (sel ? '-sel' : '') + ')" points="' + pts([A, B, C, D]) + '"/>';
      for (var g = 1; g < 8; g++) { h += lineEl('g-grid', proj(g / 8, 0, pi), proj(g / 8, 1, pi)); }
      var lanes = {};
      p.nodes.forEach(function (n) { lanes[n.lane] = 1; });
      Object.keys(lanes).forEach(function (l) { h += lineEl('g-lane', proj(0, laneV(l), pi), proj(1, laneV(l), pi)); });
      h += lineEl('g-edge', A, B);
      p.nodes.forEach(function (n) {
        var ref = p.id + '.' + n.id, xy = proj(n.u, laneV(n.lane), pi, 0);
        h += '<circle class="g-pad' + (onPath[ref] ? ' is-on' : '') + (ref === cur ? ' is-cur' : '') + '" cx="' + xy[0].toFixed(1) + '" cy="' + xy[1].toFixed(1) + '" r="3.2"/>';
      });
    });

    var segs = pathSegs(sc), all = [];
    segs.forEach(function (sg) { sg.forEach(function (q, n) { if (!(all.length && n === 0)) { all.push(q); } }); });
    if (all.length > 1) { h += '<polyline class="g-path-dim" points="' + pts(all) + '"/>'; }
    var lit = litPath(segs, S.pos);
    if (lit.pts.length > 1) {
      var lp = pts(lit.pts);
      h += '<polyline class="g-path-halo" points="' + lp + '"/><polyline class="g-path-mid" points="' + lp + '"/><polyline class="g-path-core" points="' + lp + '"/>';
    }
    /* One numbered marker per node on the path, matching the numbers in the hop
       bar. A node the request passes twice shows the current visit, otherwise
       the next one; a click on it switches between the visits. */
    var visits = {};
    sc.hops.forEach(function (hp, k) { (visits[hp.at] = visits[hp.at] || []).push(k); });
    Object.keys(visits).forEach(function (ref) {
      var ks = visits[ref], k = ks.indexOf(S.hop) >= 0 ? S.hop : pickHop(ks), xy = nodeXY(ref), flag = '';
      var lit = ks.some(function (j) { return j <= S.pos + 1e-3; });
      ks.forEach(function (j) {
        var f = sc.hops[j].flag;
        if (f && flagShown(f) && flag !== 'fail') { flag = f; }
      });
      var at = ' cx="' + xy[0].toFixed(1) + '" cy="' + xy[1].toFixed(1) + '"';
      h += '<circle class="g-hit"' + at + ' r="' + (G.R + 7) + '"/>' +
        '<circle class="g-hop' + (lit ? ' is-lit' : '') + (k === S.hop ? ' is-cur' : '') + (flag ? ' is-' + flag : '') + '"' + at + ' r="' + G.R + '"/>' +
        '<text class="g-hop-n' + (lit ? ' is-lit' : '') + '" x="' + xy[0].toFixed(1) + '" y="' + xy[1].toFixed(1) + '" dy="0.36em" text-anchor="middle">' + (k + 1) + '</text>';
    });
    dyn.innerHTML = h;

    var at = lit.at || nodeXY(sc.hops[0].at);
    pktHalo.setAttribute('cx', at[0].toFixed(1)); pktHalo.setAttribute('cy', at[1].toFixed(1));
    pktDot.setAttribute('cx', at[0].toFixed(1)); pktDot.setAttribute('cy', at[1].toFixed(1));
  }

  /* --------------------------------------------------------- HTML overlay */
  var LB = { pl: {}, nd: {}, fb: {} };

  function buildLabels() {
    var sc = scen(), h = '';
    P.plates.forEach(function (p) {
      h += '<button type="button" class="pl" data-act="plate" data-v="' + p.id + '" data-fk="pl-' + p.id + '" aria-pressed="false">' +
        '<span class="pl-n">' + p.n + '</span><span class="pl-name">' + esc(p.name) + '</span><span class="pl-sub">' + esc(tx(p.sub)) + '</span></button>';
    });
    P.plates.forEach(function (p) {
      p.nodes.forEach(function (n) {
        h += '<span class="nd" data-node="' + p.id + '.' + n.id + '" aria-hidden="true">' + esc(n.label) + '</span>';
      });
    });
    if (sc.finding) {
      h += '<span class="fb fb-warn" data-badge="symptom" aria-hidden="true">' + icon('i-symptom') + esc(t('symptom')) + '</span>' +
        '<span class="fb fb-fail" data-badge="cause" aria-hidden="true">' + icon('i-cause') + esc(t('cause')) + '</span>';
    }
    rerender(el.labels, h);
    cacheLabels();
  }
  /* Write sizes first, read measurements afterwards (one layout pass). */
  function cacheLabels() {
    LB = { pl: {}, nd: {}, fb: {} };
    $$('.pl', el.labels).forEach(function (b) {
      if (G.compact) { b.style.width = (G.w - G.GL - G.GR) + 'px'; b.style.height = G.PD0 + 'px'; }
      else { b.style.width = (G.GL - 22) + 'px'; b.style.height = ''; }
      LB.pl[b.getAttribute('data-v')] = { el: b, h: 0 };
    });
    $$('.fb', el.labels).forEach(function (s) { s.hidden = false; });
    Object.keys(LB.pl).forEach(function (id) { LB.pl[id].h = LB.pl[id].el.offsetHeight; });
    $$('.nd', el.labels).forEach(function (s) {
      var ref = s.getAttribute('data-node');
      LB.nd[ref] = { el: s, ref: ref, w: s.offsetWidth, h: s.offsetHeight, x: 0, y: 0, px: 0, py: 0 };
    });
    $$('.fb', el.labels).forEach(function (s) {
      LB.fb[s.getAttribute('data-badge')] = { el: s, w: s.offsetWidth, h: s.offsetHeight, x: 0, y: 0 };
    });
    syncPlates();
  }
  function syncPlates() {
    var sc = scen(), onPath = {}, cur = sc.hops[S.hop] ? sc.hops[S.hop].at : null;
    sc.hops.forEach(function (hp) { onPath[hp.at] = 1; });
    Object.keys(LB.nd).forEach(function (ref) {
      var c = 'nd' + (onPath[ref] ? ' is-on' : '') + (ref === cur ? ' is-cur' : '');
      if (LB.nd[ref].el.className !== c) { LB.nd[ref].el.className = c; }
    });
    var symPlate = sc.finding ? nodeMap[sc.symptom].plate.id : null;
    var causePlate = sc.finding && causeShown() ? nodeMap[sc.cause].plate.id : null;
    P.plates.forEach(function (p) {
      var b = LB.pl[p.id];
      if (!b) { return; }
      b.el.setAttribute('aria-pressed', String(p.id === S.plate));
      b.el.setAttribute('aria-label', t('layer') + ' ' + plateName(p) + ': ' + tx(p.sub) +
        (p.id === symPlate ? ', ' + t('symptom') : '') + (p.id === causePlate ? ', ' + t('cause') : ''));
    });
    if (LB.fb.cause) { LB.fb.cause.el.hidden = !causeShown(); }
  }
  function badgeBelow(ref) {
    var n = nodeMap[ref].node;
    return G.compact && n.lane === 'B' && n.u < 0.3;
  }
  function ringFor(kind) {
    var sc = scen(), ref = kind === 'symptom' ? sc.symptom : sc.cause, o = LB.nd[ref];
    var top = Math.min(o.y - 6, o.py - G.R - 5);
    var bot = Math.max(o.py + G.R + 5, o.y + o.h + 6);
    var rx = Math.max(o.w / 2 + 13, 44);
    var cx = clamp((o.x + o.w / 2 + o.px) / 2, rx + 3, G.w - rx - 3);
    return { cx: cx, cy: (top + bot) / 2, rx: rx, ry: (bot - top) / 2, top: top, bot: bot };
  }
  function boxOverlap(ax, ay, aw, ah, bx, by, bw, bh, pad) {
    pad = pad || 0;
    return ax < bx + bw + pad && ax + aw + pad > bx && ay < by + bh + pad && ay + ah + pad > by;
  }
  function overlapArea(ax, ay, aw, ah, bx, by, bw, bh, pad) {
    pad = pad || 0;
    var ox = Math.min(ax + aw + pad, bx + bw + pad) - Math.max(ax - pad, bx - pad);
    var oy = Math.min(ay + ah + pad, by + bh + pad) - Math.max(ay - pad, by - pad);
    return ox > 0 && oy > 0 ? ox * oy : 0;
  }
  function paintLabels() {
    var sc = scen();
    P.plates.forEach(function (p, pi) {
      var b = LB.pl[p.id];
      if (!b) { return; }
      if (G.compact) {
        var a = proj(0, 0, pi);
        b.el.style.transform = 'translate(' + a[0].toFixed(1) + 'px,' + a[1].toFixed(1) + 'px)';
      } else {
        var cy = G.Y0 + pi * G.PITCH + (G.PD + G.TH) / 2;
        b.el.style.transform = 'translate(12px,' + (cy - b.h / 2).toFixed(1) + 'px)';
      }
    });
    var rows = {}, gap = G.R + 2;
    Object.keys(LB.nd).forEach(function (ref) {
      var o = LB.nd[ref], xy = nodeXY(ref), m = nodeMap[ref];
      o.px = xy[0]; o.py = xy[1];
      o.x = clamp(xy[0] - o.w / 2, 2, G.w - o.w - 2);
      o.y = xy[1] - gap - o.h;
      var key = m.i + m.node.lane;
      (rows[key] = rows[key] || []).push(o);
    });
    /* Labels on one lane must not touch on narrow screens. */
    Object.keys(rows).forEach(function (key) {
      var r = rows[key].sort(function (a, b) { return a.x - b.x; });
      for (var j = 1; j < r.length; j++) {
        var over = r[j - 1].x + r[j - 1].w + 5 - r[j].x;
        if (over > 0) {
          r[j - 1].x = Math.max(2, r[j - 1].x - over / 2);
          r[j].x = Math.min(G.w - r[j].w - 2, r[j].x + over / 2);
        }
      }
    });
    /* Avoid covering foreign hop markers: try nudging horizontally first, then flip below only if clear of other labels. */
    var hopCircles = sc.hops.map(function (hp) {
      var xy = nodeXY(hp.at);
      return { ref: hp.at, x: xy[0], y: xy[1], r: G.R + 4 };
    });
    var ndBoxes = Object.keys(LB.nd).map(function (k) { return LB.nd[k]; });
    function clearOfOthers(x, y, w, h, selfRef) {
      if (x < 2 || x + w > G.w - 2 || y < 2 || y + h > G.h - 2) { return false; }
      return !ndBoxes.some(function (other) {
        return other.ref !== selfRef && boxOverlap(x, y, w, h, other.x, other.y, other.w, other.h, 3);
      }) && !hopCircles.some(function (hc) {
        return hc.ref !== selfRef && boxOverlap(x, y, w, h, hc.x - hc.r, hc.y - hc.r, hc.r * 2, hc.r * 2, 2);
      });
    }
    Object.keys(LB.nd).forEach(function (ref) {
      var o = LB.nd[ref];
      var blocker = null;
      for (var hIdx = 0; hIdx < hopCircles.length; hIdx++) {
        var hc = hopCircles[hIdx];
        if (hc.ref !== ref && boxOverlap(o.x, o.y, o.w, o.h, hc.x - hc.r, hc.y - hc.r, hc.r * 2, hc.r * 2, 2)) {
          blocker = hc; break;
        }
      }
      if (blocker) {
        var hasOwnHop = hopCircles.some(function (c) { return c.ref === ref; });
        var rightX = clamp(blocker.x + blocker.r + 4, 2, G.w - o.w - 2);
        var leftX = clamp(blocker.x - blocker.r - 4 - o.w, 2, G.w - o.w - 2);
        var altY = o.py + (hasOwnHop ? gap : 6);
        if (clearOfOthers(rightX, o.y, o.w, o.h, ref)) { o.x = rightX; }
        else if (clearOfOthers(leftX, o.y, o.w, o.h, ref)) { o.x = leftX; }
        else if (clearOfOthers(o.x, altY, o.w, o.h, ref)) { o.y = altY; }
        else if (altY + o.h <= G.h - 2) {
          /* Pick whichever position has the smallest overlap area with sibling labels. */
          var areaHere = ndBoxes.reduce(function (s, ot) { return ot.ref === ref ? s : s + overlapArea(rightX, o.y, o.w, o.h, ot.x, ot.y, ot.w, ot.h, 2); }, 0);
          var areaBelow = ndBoxes.reduce(function (s, ot) { return ot.ref === ref ? s : s + overlapArea(o.x, altY, o.w, o.h, ot.x, ot.y, ot.w, ot.h, 2); }, 0);
          if (areaHere < areaBelow && !boxOverlap(rightX, o.y, o.w, o.h, blocker.x - blocker.r, blocker.y - blocker.r, blocker.r * 2, blocker.r * 2, 1)) {
            o.x = rightX;
          } else {
            o.y = altY;
          }
        }
      }
      o.el.style.transform = 'translate(' + o.x.toFixed(1) + 'px,' + o.y.toFixed(1) + 'px)';
    });
    /* Score 4 candidate sides around the ring by exact overlap area so badges stay clear of labels and the view toggle. */
    function badgeCost(bx, by, bw, bh, selfRef) {
      var cost = 0;
      if (bx < 2) { cost += (2 - bx) * bh * 4; }
      if (bx + bw > G.w - 2) { cost += (bx + bw - (G.w - 2)) * bh * 4; }
      if (by < 2) { cost += (2 - by) * bw * 4; }
      if (by + bh > G.h - 2) { cost += (by + bh - (G.h - 2)) * bw * 4; }
      if (!G.compact) { cost += overlapArea(bx, by, bw, bh, G.w - 226, 0, 226, 46, 2) * 3; }
      ndBoxes.forEach(function (o) {
        if (o.ref !== selfRef) { cost += overlapArea(bx, by, bw, bh, o.x, o.y, o.w, o.h, 2) * 2; }
      });
      hopCircles.forEach(function (hc) {
        if (hc.ref !== selfRef) { cost += overlapArea(bx, by, bw, bh, hc.x - hc.r, hc.y - hc.r, hc.r * 2, hc.r * 2, 1); }
      });
      return cost;
    }
    ['symptom', 'cause'].forEach(function (kind) {
      var b = LB.fb[kind];
      if (!b) { return; }
      var ref = kind === 'symptom' ? sc.symptom : sc.cause, r = ringFor(kind);
      var cx = clamp(r.cx - b.w / 2, 2, G.w - b.w - 2);
      var prefBelow = badgeBelow(ref);
      var cands = prefBelow
        ? [
          { x: cx, y: r.bot - 5 },
          { x: cx, y: r.top - b.h + 5 },
          { x: clamp(r.cx - r.rx - 4 - b.w, 2, G.w - b.w - 2), y: clamp(r.cy - b.h / 2, 2, G.h - b.h - 2) },
          { x: clamp(r.cx + r.rx + 4, 2, G.w - b.w - 2), y: clamp(r.cy - b.h / 2, 2, G.h - b.h - 2) }
        ]
        : [
          { x: cx, y: r.top - b.h + 5 },
          { x: cx, y: r.bot - 5 },
          { x: clamp(r.cx - r.rx - 4 - b.w, 2, G.w - b.w - 2), y: clamp(r.cy - b.h / 2, 2, G.h - b.h - 2) },
          { x: clamp(r.cx + r.rx + 4, 2, G.w - b.w - 2), y: clamp(r.cy - b.h / 2, 2, G.h - b.h - 2) }
        ];
      var best = cands[0], bestCost = badgeCost(best.x, best.y, b.w, b.h, ref);
      for (var ci = 1; ci < cands.length && bestCost > 0; ci++) {
        var cc = badgeCost(cands[ci].x, cands[ci].y, b.w, b.h, ref);
        if (cc < bestCost) { best = cands[ci]; bestCost = cc; }
      }
      b.x = best.x;
      b.y = best.y;
      b.el.style.transform = 'translate(' + b.x.toFixed(1) + 'px,' + b.y.toFixed(1) + 'px)';
    });
  }

  /* ------------------------------------------------- rough.js grease pencil */
  var rc = null;
  function drawMarks() {
    var svg = el.marks, sc = scen();
    while (svg.firstChild) { svg.removeChild(svg.firstChild); }
    if (!sc.finding || !window.rough || !LB.fb.symptom) { return; }
    rc = rc || window.rough.svg(svg);
    var put = function (node, cls) {
      node.setAttribute('class', cls);
      $$('path', node).forEach(function (p) { p.setAttribute('vector-effect', 'non-scaling-stroke'); });
      svg.appendChild(node);
    };
    var a = ringFor('symptom');
    put(rc.ellipse(a.cx, a.cy, a.rx * 2, a.ry * 2, { seed: 11, roughness: 1.5, bowing: 1.1, strokeWidth: 2, stroke: '#f4b552' }), 'mk mk-warn');
    if (!causeShown()) { return; }
    var b = ringFor('cause');
    put(rc.ellipse(b.cx, b.cy, b.rx * 2, b.ry * 2, { seed: 23, roughness: 1.5, bowing: 1.1, strokeWidth: 2, stroke: '#fb7185' }), 'mk mk-fail');

    var dx = b.cx - a.cx, dy = b.cy - a.cy, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    var edge = function (r) { return 1 / Math.sqrt(Math.pow(ux / r.rx, 2) + Math.pow(uy / r.ry, 2)); };
    var x1 = a.cx + ux * (edge(a) + 6), y1 = a.cy + uy * (edge(a) + 6);
    var x2 = b.cx - ux * (edge(b) + 8), y2 = b.cy - uy * (edge(b) + 8);
    var nx = -uy, ny = ux;
    if (nx < 0) { nx = -nx; ny = -ny; }
    var bow = 0.18 * Math.hypot(x2 - x1, y2 - y1);
    var qx = (x1 + x2) / 2 + nx * bow, qy = (y1 + y2) / 2 + ny * bow;
    var linkOpts = { seed: 37, roughness: 1.1, bowing: 0.6, strokeWidth: 1.7, stroke: '#e3e9f4' };
    put(rc.path('M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Q' + qx.toFixed(1) + ' ' + qy.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1), linkOpts), 'mk mk-link');
    var tx2 = x2 - qx, ty2 = y2 - qy, tl = Math.hypot(tx2, ty2) || 1;
    tx2 /= tl; ty2 /= tl;
    var wing = function (ang) {
      var cs = Math.cos(ang), sn = Math.sin(ang);
      return [x2 - (tx2 * cs - ty2 * sn) * 11, y2 - (tx2 * sn + ty2 * cs) * 11];
    };
    put(rc.linearPath([wing(0.46), [x2, y2], wing(-0.46)], { seed: 41, roughness: 0.8, strokeWidth: 1.7, stroke: '#e3e9f4' }), 'mk mk-link');
  }

  /* ------------------------------------------------------------ animation */
  var anim = { tilt: null, pos: null, raf: 0 };
  function ease(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function paint() {
    frame();
    drawGeo();
    paintLabels();
    drawMarks();
  }
  function loop(now) {
    var busy = false, k;
    if (anim.tilt) {
      k = clamp((now - anim.tilt.t0) / anim.tilt.dur, 0, 1);
      S.tilt = anim.tilt.from + (anim.tilt.to - anim.tilt.from) * ease(k);
      if (k < 1) { busy = true; } else { anim.tilt = null; }
    }
    if (anim.pos) {
      k = clamp((now - anim.pos.t0) / anim.pos.dur, 0, 1);
      S.pos = anim.pos.from + (anim.pos.to - anim.pos.from) * ease(k);
      if (k < 1) { busy = true; } else { anim.pos = null; }
    }
    paint();
    anim.raf = busy ? requestAnimationFrame(loop) : 0;
  }
  function kick() { if (!anim.raf) { anim.raf = requestAnimationFrame(loop); } }
  function movePos(target, instant) {
    if (instant || mqMotion.matches || Math.abs(target - S.pos) < 1e-3) {
      anim.pos = null;
      S.pos = target;
      paint();
      return;
    }
    anim.pos = { from: S.pos, to: target, t0: performance.now(), dur: Math.min(980, 300 + 230 * Math.abs(target - S.pos)) };
    kick();
  }
  function setTilt(v) {
    v = v ? 1 : 0;
    S.userTilt = v;
    $$('button', el.tilt).forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-tilt')) === v)); });
    if (G.compact) { return; }
    if (mqMotion.matches) {
      anim.tilt = null;
      S.tilt = v;
      paint();
    } else {
      anim.tilt = { from: S.tilt, to: v, t0: performance.now(), dur: 760 };
      kick();
    }
    announce(t('view') + ': ' + t(v ? 'tiltAxo' : 'tiltFlat'));
  }

  /* ------------------------------------------------------ static renderers */
  function applyStatic() {
    root.lang = S.lang;
    doc.title = t('docTitle');
    $$('[data-t]').forEach(function (n) { n.textContent = t(n.getAttribute('data-t')); });
    $$('[data-t-aria]').forEach(function (n) { n.setAttribute('aria-label', t(n.getAttribute('data-t-aria'))); });
    $$('[data-t-ph]').forEach(function (n) { n.setAttribute('placeholder', t(n.getAttribute('data-t-ph'))); });
    $$('#lang-toggle [data-lang]').forEach(function (n) { n.setAttribute('data-on', String(n.getAttribute('data-lang') === S.lang)); });
    $('#lang-toggle').setAttribute('aria-label', t('langAria') + ' (' + (S.lang === 'de' ? 'Deutsch' : 'English') + ')');
    $('#theme-toggle').setAttribute('aria-label', t('themeAria') + ' (' + t(S.theme === 'dark' ? 'themeDark' : 'themeLight') + ')');
    $('#kbd-hint').textContent = isMac ? 'Cmd K' : (S.lang === 'de' ? 'Strg K' : 'Ctrl K');
    el.heroImg.alt = tx(M.images.hero.alt);
  }
  function renderScenList() {
    rerender(el.scenList, P.scenarios.map(function (s) {
      return '<button type="button" class="scen" data-act="scen" data-v="' + s.id + '" data-fk="scen-' + s.id + '" aria-pressed="' + (S.scen === s.id) + '">' +
        '<span class="scen-tag">' + esc(s.tag) + '</span><span>' + esc(tx(s.short)) + '</span></button>';
    }).join(''));
  }
  function renderLensList() {
    rerender(el.lensList, LENSES.map(function (l) {
      return '<button type="button" data-act="lens" data-v="' + l[0] + '" data-fk="lens-' + l[0] + '" aria-pressed="' + (S.lens === l[0]) + '">' + esc(t(l[1])) + '</button>';
    }).join(''));
  }
  function renderPrinciples() {
    el.principles.innerHTML = P.principles.map(function (p) {
      return '<li><div><h4>' + fmt(p.title) + '</h4><p class="pr-stance">' + fmt(p.stance) + '</p></div>' +
        '<p class="pr-cons"><span>' + esc(t('prCons')) + '</span>' + fmt(p.cons) + '</p></li>';
    }).join('');
  }
  function renderDepth() {
    rerender(el.depth, P.plates.map(function (p) {
      var d = P.depth[p.id];
      return '<li><div class="dp-id"><span class="dp-n">' + p.n + '</span><span class="dp-name">' + esc(p.name) + '</span></div>' +
        '<p class="dp-q">' + fmt(d.q) + '</p>' +
        '<dl class="dp-looks">' + d.looks.map(function (l) { return '<div><dt>' + esc(l.c) + '</dt><dd>' + fmt(l.t) + '</dd></div>'; }).join('') + '</dl>' +
        '<button type="button" class="btn dp-open" data-act="show-plate" data-v="' + p.id + '" data-fk="dp-' + p.id + '" aria-label="' + esc(t('dpOpen') + ': ' + plateName(p)) + '">' + esc(t('dpOpen')) + '</button></li>';
    }).join(''));
  }

  /* ------------------------------------------- profile, services, career */
  function tagList(items, label) {
    return '<ul class="tags"' + (label ? ' aria-label="' + esc(label) + '"' : '') + '>' +
      items.map(function (x) { return '<li>' + esc(tx(x)) + '</li>'; }).join('') + '</ul>';
  }
  function bullets(items) { return '<ul class="dots">' + items.map(function (x) { return '<li>' + fmt(x) + '</li>'; }).join('') + '</ul>'; }
  /* "2022-09" -> "09/2022" */
  function ym(v) { var m = /^(\d{4})-(\d{2})$/.exec(v || ''); return m ? m[2] + '/' + m[1] : String(v || ''); }
  function renderFacts() {
    el.facts.innerHTML = M.facts.map(function (f) {
      return '<div><dt>' + esc(tx(f.label)) + '</dt><dd>' + esc(f.values.join(', ')) + '</dd></div>';
    }).join('');
  }
  function renderAreas() {
    el.areas.innerHTML = M.areas.map(function (a) {
      return '<li><h3>' + esc(a.title) + '</h3><p class="area-text">' + fmt(a.text) + '</p>' + tagList(a.items, t('svTools')) + '</li>';
    }).join('');
  }
  function renderCases() {
    rerender(el.casePick, M.cases.map(function (c) {
      return '<button type="button" class="case-tab" data-act="case" data-v="' + c.id + '" data-fk="case-' + c.id + '" aria-pressed="' + (S.caseId === c.id) + '">' +
        '<span class="case-tab-cat">' + esc(tx(c.category)) + '</span><span class="case-tab-title">' + esc(tx(c.title)) + '</span></button>';
    }).join(''));
    el.cases.innerHTML = M.cases.map(function (c) {
      var block = function (title, body) { return '<div class="case-block"><h4>' + esc(title) + '</h4>' + body + '</div>'; };
      return '<article class="case" id="case-' + esc(c.slug) + '" aria-labelledby="case-h-' + c.id + '"' + (S.caseId === c.id ? '' : ' hidden') + '>' +
        '<header class="case-head"><p class="case-cat">' + esc(tx(c.category)) + '</p><h3 id="case-h-' + c.id + '">' + esc(tx(c.title)) + '</h3>' +
        '<p class="case-desc">' + fmt(c.description) + '</p>' + tagList(c.tech, t('svTools')) + '</header>' +
        '<div class="case-grid">' +
        block(t('csStart'), '<p>' + fmt(c.problem) + '</p><p class="case-role"><strong>' + esc(t('csRole')) + '</strong> ' + fmt(c.role) + '</p>') +
        block(t('csGuard'), bullets(lx(c.guardrails))) +
        block(t('csApproach'), bullets(lx(c.approach)) + '<p class="case-result"><strong>' + esc(t('csResult')) + '</strong> ' + fmt(c.result) + '</p>') +
        block(t('csLearn'), bullets(lx(c.lessons))) +
        '</div><p class="case-note">' + icon('i-lock') + '<span><strong>' + esc(t('csNote')) + '</strong> ' + fmt(c.note) + '</span></p></article>';
    }).join('');
  }
  function setCase(id) {
    S.caseId = id;
    renderCases();
    var c = M.cases.filter(function (x) { return x.id === id; })[0];
    if (c) { announce(tx(c.title)); }
  }
  function renderCareer() {
    el.story.innerHTML = lx(M.story).map(function (p) { return '<p>' + fmt(p) + '</p>'; }).join('');
    el.stations.innerHTML = M.stations.map(function (s) {
      var dates = ym(s.start) + ' – ' + (s.current ? t('cvNow') : ym(s.end));
      return '<li><div class="st-meta">' +
        '<span class="logo-plate" data-plate="' + (s.logo.plate === 'dark' ? 'dark' : 'light') + '"><img src="' + esc(s.logo.src) + '" width="' + s.logo.width + '" height="' + s.logo.height + '" alt="" decoding="async"></span>' +
        '<p class="st-dates">' + esc(dates) + '</p><p class="st-loc">' + esc(s.location) + '</p></div>' +
        '<div class="st-body"><h4>' + esc(tx(s.role)) + '</h4>' +
        '<p class="st-company">' + esc(s.company) + (s.current ? ' <span class="chip chip-accent">' + esc(t('cvCurrent')) + '</span>' : '') + '</p>' +
        '<p class="st-summary">' + fmt(s.summary) + '</p>' + bullets(lx(s.highlights)) + tagList(s.tech, t('svTools')) + '</div></li>';
    }).join('');
    el.edu.innerHTML = M.education.map(function (e) {
      return '<li><span class="cv-main">' + esc(tx(e.title)) + '</span><span class="cv-side">' + esc(e.institution) + ', ' + esc(e.date.replace(' - ', '–')) + '</span></li>';
    }).join('');
    el.langs.innerHTML = M.languages.map(function (l) {
      return '<li><span class="cv-main">' + esc(tx(l.name)) + '</span><span class="cv-side">' + esc(tx(l.level)) + '</span></li>';
    }).join('');
    var im = M.images.drk;
    el.drk.innerHTML = '<figure class="drk-photo"><img src="' + esc(im.src) + '" width="' + im.width + '" height="' + im.height + '" alt="' + esc(tx(im.alt)) + '" loading="lazy" decoding="async"></figure>' +
      '<div class="drk-body"><h3>' + esc(tx(M.drk.title)) + '</h3>' + lx(M.drk.text).map(function (p) { return '<p>' + fmt(p) + '</p>'; }).join('') +
      '<dl class="drk-facts">' + M.drk.facts.map(function (f) { return '<div><dt>' + esc(tx(f.label)) + '</dt><dd>' + esc(tx(f.value)) + '</dd></div>'; }).join('') + '</dl></div>';
  }
  function renderContactLinks() {
    el.contactLinks.innerHTML = M.site.social.map(function (l) {
      return '<li><a href="' + esc(l.href) + '" rel="noopener noreferrer">' + esc(l.label) + icon('i-ext') + '</a></li>';
    }).join('');
  }
  function renderProfile() {
    renderFacts();
    renderAreas();
    renderCases();
    renderCareer();
  }

  /* ---------------------------------------------------------------- legal */
  /* The legal texts are verbatim; typed blocks pull name, address and email
     from the site record so they exist in one place only. */
  function legalBlock(b) {
    var s = M.site, mail = '<a href="mailto:' + esc(s.email) + '">' + esc(s.email) + '</a>';
    if (typeof b === 'string') { return '<p>' + fmt(b) + '</p>'; }
    if (b.type === 'email') { return '<p>' + esc(b.label) + ' ' + mail + '</p>'; }
    if (b.variant === 'name') { return '<p>' + esc(s.name) + '</p>'; }
    var lines = [s.name, s.address.street, s.address.postalCode + ' ' + s.address.city];
    if (b.variant === 'full') { lines.push(tx(s.address.country)); }
    return '<address>' + lines.map(esc).join('<br>') + (b.email ? '<br>' + mail : '') + '</address>';
  }
  function renderLegal() {
    var text = M.legal[S.legal][S.lang] || M.legal[S.legal].de;
    el.lgTitle.textContent = text.title;
    el.lgBody.innerHTML = '<p class="lg-lede">' + esc(text.lede) + '</p><p class="lg-note">' + esc(t('legalNote')) + '</p>' +
      (text.intro ? '<p>' + fmt(text.intro) + '</p>' : '') +
      text.sections.map(function (sec) { return '<h3>' + esc(sec.h) + '</h3>' + sec.p.map(legalBlock).join(''); }).join('');
  }
  function openLegal(kind) {
    if (el.legal.open || el.contact.open) { return; }
    S.legal = kind === 'privacy' ? 'privacy' : 'imprint';
    renderLegal();
    el.legal.showModal();
    el.legal.scrollTop = 0;
    $('[data-close]', el.legal).focus();
  }
  /* Logos and the volunteering photo load lazily; a printout needs them all. */
  function loadDeferredImages() {
    return $$('img[loading="lazy"]').map(function (img) {
      img.loading = 'eager';
      return img.decode ? img.decode().catch(function () { /* a missing image must not block printing */ }) : null;
    });
  }
  function printCv() {
    var pending = loadDeferredImages();
    var go = function () { window.print(); };
    if (window.Promise && pending.length) { Promise.all(pending).then(go, go); } else { go(); }
  }

  /* -------------------------------------------------------------- finding */
  function hopIndexOf(sc, ref, flag) {
    var found = -1;
    sc.hops.forEach(function (hp, k) { if (hp.at === ref && (found < 0 || hp.flag === flag)) { found = k; } });
    return found;
  }
  function nodeChip(sc, ref, flag, cls, fk) {
    var m = nodeMap[ref];
    return '<button type="button" class="chip ' + cls + '" data-act="hop-show" data-v="' + hopIndexOf(sc, ref, flag) + '" data-fk="' + fk + '">' +
      esc(plateName(m.plate) + ', ' + m.node.label) + '</button>';
  }
  function verdictHtml(sc) {
    var al = signalMap[sc.alert];
    var row = function (cls, ic, label, extra, body) {
      return '<div class="vd ' + cls + '"><dt>' + icon(ic) + '<span>' + esc(label) + '</span>' + extra + '</dt><dd>' + fmt(body) + '</dd></div>';
    };
    return '<h4 class="sr-only">' + esc(t('modeVerdict')) + '</h4><dl class="verdict">' +
      row('vd-warn', 'i-symptom', t('symptom'), nodeChip(sc, sc.symptom, 'warn', 'chip-warn', 'vd-sym'), sc.verdict.symptom) +
      row('vd-fail', 'i-cause', t('cause'), nodeChip(sc, sc.cause, 'fail', 'chip-fail', 'vd-cause'), sc.verdict.cause) +
      row('vd-fix', 'i-fix', t('fix'), '', sc.verdict.fix) +
      row('vd-alert', 'i-bell', t('early'), al ? '<button type="button" class="chip" data-act="alert" data-fk="vd-alert">' + esc(al.sig.name) + '</button>' : '', sc.verdict.alert) +
      '</dl>';
  }
  function stepEvidence(sc) {
    var k = S.step, pi = REVEAL.probe.indexOf(k), pr;
    if (pi >= 0) {
      pr = sc.probes[pi];
      return '<div class="guide-ev"><h4>' + fmt(pr.title) + '</h4>' + codeBlock(pr.src, 'shell-session', t('probe') + ' ' + (pi + 1)) +
        '<p><strong>' + esc(t('reading')) + '</strong>' + fmt(pr.read) + '</p></div>';
    }
    if (k >= REVEAL.resolve) {
      return '<div class="guide-ev"><h4>' + fmt(sc.fix.title) + '</h4>' + codeBlock(sc.fix.src, sc.fix.lang, sc.fix.file) +
        '<p><strong>' + esc(t('tradeoff')) + '</strong>' + fmt(sc.fix.tradeoff) + '</p></div>';
    }
    return '';
  }
  function guideHtml(sc) {
    var n = sc.steps.length, st = sc.steps[S.step], last = S.step === n - 1;
    var rail = sc.steps.map(function (s, k) {
      return '<button type="button" data-act="step" data-v="' + k + '" data-fk="st-' + k + '"' + (k === S.step ? ' aria-current="step"' : '') +
        ' data-done="' + (k < S.step) + '" aria-label="' + esc(fill(t('stepOf'), { n: k + 1, m: n }) + ': ' + tx(P.stepKinds[s.k])) + '"></button>';
    }).join('');
    return '<div class="guide">' +
      '<div class="guide-rail" role="group" aria-label="' + esc(t('stepsAria')) + '">' + rail + '</div>' +
      '<div class="guide-nav">' +
      '<button type="button" class="btn" data-act="step-prev" data-fk="st-prev" aria-disabled="' + (S.step === 0) + '">' + icon('i-arrow-left') + '<span>' + esc(t('back')) + '</span></button>' +
      (last
        ? '<button type="button" class="btn btn-primary" data-act="step-next" data-fk="st-next"><span>' + esc(t('restart')) + '</span></button>'
        : '<button type="button" class="btn btn-primary" data-act="step-next" data-fk="st-next"><span>' + esc(t('next')) + '</span>' + icon('i-arrow-right') + '</button>') +
      '</div>' +
      '<p class="guide-kind">' + esc(fill(t('stepOf'), { n: S.step + 1, m: n })) + '<strong>' + esc(tx(P.stepKinds[st.k])) + '</strong></p>' +
      '<h4 class="guide-title">' + fmt(st.title) + '</h4>' +
      '<p class="guide-text">' + fmt(st.text) + '</p>' + stepEvidence(sc) + '</div>';
  }
  /* Name of the first tab: what the current lens shows. */
  function paneLabel() {
    for (var i = 0; i < LENSES.length; i++) {
      if (LENSES[i][0] === S.lens && S.lens !== 'path') { return t(LENSES[i][1]); }
    }
    return t('pktTitle');
  }
  /* Header strip of the detail card: scenario tag and title, then one summary
     line (reference request) or the tabs of the card (findings). */
  function renderFinding() {
    var sc = scen(), h;
    if (!sc.finding) {
      h = '<div class="fd-head"><span class="fd-tag fd-tag-ok">' + esc(sc.tag) + '</span><h3 class="fd-title">' + esc(t('refTitle')) + '</h3>' +
        '<code class="fd-req">' + esc(t('refReq')) + '</code></div><p class="fd-sum">' + fmt(P.ui.refText) + '</p>';
    } else {
      var tab = function (id, label) {
        return '<button type="button" data-act="pane" data-v="' + id + '" data-fk="pane-' + id + '" aria-pressed="' + (S.pane === id) + '">' + esc(label) + '</button>';
      };
      h = '<div class="fd-head"><span class="fd-tag">' + esc(sc.tag) + '</span><h3 class="fd-title">' + fmt(sc.title) + '</h3></div>' +
        '<div class="seg side-tabs" role="group" aria-label="' + esc(t('mode')) + '">' +
        tab('insp', paneLabel()) + tab('verdict', t('modeVerdict')) + tab('guide', t('modeGuide')) + '</div>';
    }
    rerender(el.finding, h);
  }

  /* ------------------------------------------------------------ inspector */
  function chip(text, cls) { return '<span class="chip' + (cls ? ' ' + cls : '') + '">' + esc(text) + '</span>'; }
  function inspHead(title, chips) {
    return '<div class="insp-head"><h3>' + esc(title) + '</h3><div class="insp-chips">' + chips + '</div></div>';
  }
  function addr(s) {
    var m = /^(.*):(\d+)$/.exec(s);
    return m ? esc(m[1]) + '<span class="pkt-port">:' + m[2] + '</span>' : esc(s);
  }
  function natText(n) { return typeof n === 'string' ? n : n.k + ' ' + tx(n.a) + ' > ' + tx(n.b); }
  function natHtml(n) {
    if (typeof n === 'string') { return '<span class="pkt-val">' + esc(n) + '</span>'; }
    return '<span class="pkt-val"><span class="chip chip-accent">' + esc(n.k) + '</span><span>' + addr(tx(n.a)) + '</span>' + icon('i-arrow-right') +
      '<span>' + addr(tx(n.b)) + '</span><span class="pkt-by">' + esc(t('by')) + ' ' + esc(tx(n.by)) + '</span></span>';
  }
  /* Compare this hop's header with the previous hop and mark what changed.
     Addresses, protocol and time share a two-column grid; the longer values
     (TLS, NAT, application) take a full row. Every field stays visible at once. */
  function pktCard(sc, k) {
    var hp = sc.hops[k], p = hp.pkt, q = k > 0 ? sc.hops[k - 1].pkt : null, changed = [], rows = '';
    var cell = function (wide, label, html, isCh, was, cls, hint) {
      rows += '<div class="pkt-cell ' + (wide ? 'pkt-wide' : 'pkt-half') + (isCh ? ' is-changed' : '') + (cls ? ' ' + cls : '') + '"><dt><span>' + esc(label) + '</span>' +
        (isCh ? '<span class="pkt-diff">' + esc(t('changed')) + '</span>' : hint ? '<span class="pkt-hint">' + esc(hint) + '</span>' : '') + '</dt><dd>' + html +
        (isCh && was != null ? '<span class="pkt-was">' + esc(t('was')) + ' <s>' + esc(was) + '</s></span>' : '') + '</dd></div>';
      if (isCh) { changed.push(label); }
    };
    var field = function (wide, key, label) {
      var cur = tx(p[key]), old = q ? tx(q[key]) : null;
      cell(wide, t(label), '<span class="pkt-val"><span>' + (key === 'src' || key === 'dst' ? addr(cur) : esc(cur)) + '</span></span>', q != null && cur !== old, old);
    };
    field(false, 'src', 'fSrc');
    field(false, 'dst', 'fDst');
    field(false, 'proto', 'fProto');
    cell(false, t('fT'), '<span class="pkt-val">' + esc(tx(p.t)) + '</span>', false, null, hp.flag && flagShown(hp.flag) ? 'is-' + hp.flag : '', t('illusTag'));
    field(true, 'tls', 'fTls');
    cell(true, t('fNat'), natHtml(p.nat), q != null && natText(p.nat) !== natText(q.nat), q ? natText(q.nat) : null);
    var lines = p.l7.map(tx), oldLines = q ? q.l7.map(tx) : null, l7Changed = false;
    var l7 = lines.map(function (ln) {
      var isNew = oldLines != null && oldLines.indexOf(ln) < 0;
      if (isNew) { l7Changed = true; }
      return '<span class="pkt-val"><span>' + esc(ln) + '</span>' + (isNew ? '<span class="pkt-new">' + esc(t('added')) + '</span>' : '') + '</span>';
    }).join('');
    if (oldLines && oldLines.some(function (ln) { return lines.indexOf(ln) < 0; })) { l7Changed = true; }
    cell(true, t('fL7'), l7, l7Changed, null, 'pkt-l7');
    return { html: '<dl class="pkt">' + rows + '</dl>', changed: changed };
  }
  function inspPath() {
    var sc = scen(), n = sc.hops.length, hp = sc.hops[S.hop], m = nodeMap[hp.at];
    var at = fill(t('hopOf'), { n: S.hop + 1, m: n });
    if (S.plate !== m.plate.id) {
      var p = plate();
      return inspHead(t('pktTitle'), chip(at)) + '<p class="insp-none">' + esc(fill(t('notOnPath'), { p: plateName(p) })) + '</p><p class="insp-desc">' + fmt(p.desc) + '</p>';
    }
    var card = pktCard(sc, S.hop), c = card.changed.length, flags = '';
    if (hp.newFlow) { flags += chip(t('newFlow'), 'chip-accent'); }
    if (S.hop > 0) { flags += chip(c === 1 ? t('changed1') : c ? fill(t('changedN'), { n: c }) : t('noChange')); }
    return inspHead(t('pktTitle'), flags) +
      '<p class="hop-title"><span class="hop-n">' + esc(at + ' · ' + plateName(m.plate) + ', ' + m.node.label) + '</span>' + fmt(hp.title) + '</p>' +
      card.html + '<p class="hop-note">' + fmt(hp.note) + '</p>';
  }
  function inspCode() {
    var p = plate(), files = P.code[p.id] || [], idx = clamp(S.file[p.id] || 0, 0, files.length - 1), f = files[idx];
    return inspHead(t('codeTitle'), chip(plateName(p))) + '<p class="insp-desc">' + fmt(p.desc) + '</p>' +
      '<div class="files" role="group" aria-label="' + esc(t('files')) + '">' + files.map(function (x, k) {
        return '<button type="button" data-act="file" data-v="' + k + '" data-fk="file-' + k + '" aria-pressed="' + (k === idx) + '">' + esc(x.file) + '</button>';
      }).join('') + '</div>' +
      '<p class="file-role">' + fmt(f.role) + '</p>' + codeBlock(f.src, f.lang, f.file);
  }
  function metaChips(s) {
    return '<div class="meta"><span class="chip">' + esc(s.kind) + '</span><span class="chip">' + esc(t('source') + ': ' + s.source) + '</span>' +
      '<span class="chip">' + esc(t('hold') + ': ' + s.hold) + '</span><span class="chip">' + esc(t('severity') + ': ' + s.sev) + '</span></div>';
  }
  function inspSignal() {
    var p = plate(), sc = scen();
    return inspHead(t('sigTitle'), chip(plateName(p))) + (P.signals[p.id] || []).map(function (s) {
      var mine = sc.finding && sc.alert === s.id;
      return '<div class="sig"><h4>' + esc(s.name) + '</h4>' +
        (mine ? '<div class="meta"><span class="chip chip-accent">' + icon('i-bell') + esc(t('early') + ' ' + sc.tag) + '</span></div>' : '') +
        metaChips(s) + codeBlock(s.src, s.lang, s.kind) + '<p class="sig-why">' + fmt(s.why) + '</p></div>';
    }).join('');
  }
  function inspCost() {
    var p = plate(), c = P.costs[p.id] || { items: [] };
    var h = inspHead(t('costTitle'), chip(plateName(p)));
    h += c.items.map(function (it) {
      return '<div class="cost"><h4>' + fmt(it.driver) + '</h4><dl>' +
        '<div><dt>' + esc(t('billed')) + '</dt><dd>' + fmt(it.unit) + '</dd></div>' +
        '<div><dt>' + esc(t('lever')) + '</dt><dd>' + fmt(it.lever) + '</dd></div></dl></div>';
    }).join('');
    if (c.none) { h += '<p class="cost-none"><strong>' + esc(t('costNone')) + '</strong>' + fmt(c.none) + '</p>'; }
    return h + '<p class="insp-foot">' + esc(t('costNote')) + '</p>';
  }
  /* Body of the detail card: the lens content, the verdict or the guided
     investigation, depending on the tab. */
  function renderInspector() {
    var sc = scen(), h;
    if (sc.finding && S.pane === 'verdict') { h = verdictHtml(sc); }
    else if (sc.finding && S.pane === 'guide') { h = guideHtml(sc); }
    else { h = S.lens === 'code' ? inspCode() : S.lens === 'signal' ? inspSignal() : S.lens === 'cost' ? inspCost() : inspPath(); }
    rerender(el.inspector, h);
    el.inspector.scrollTop = 0;
    hl(el.inspector);
    syncScroll();
  }
  /* On wide screens the card is exactly as tall as the stage and long content
     scrolls inside it. A body that really scrolls becomes a keyboard stop and
     fades out at the bottom while there is more to read. */
  function syncScroll() {
    var b = el.inspector, over = b.scrollHeight > b.clientHeight + 1;
    if (over) { b.tabIndex = 0; } else { b.removeAttribute('tabindex'); }
    el.side.setAttribute('data-more', String(over && b.scrollTop + b.clientHeight < b.scrollHeight - 2));
  }

  /* -------------------------------------------------------------- dossier */
  function evState(at) {
    if (S.mode !== 'guide') { return 'open'; }
    return S.step < at ? 'locked' : S.step === at ? 'current' : 'open';
  }
  function lockedLine(at) {
    return '<p class="ev-locked">' + icon('i-lock') + '<span>' + esc(fill(t('locked'), { n: at + 1 })) + '</span></p>';
  }
  function renderDossier() {
    var sc = scen();
    if (!sc.finding) {
      el.dossier.hidden = false;
      el.dossier.removeAttribute('aria-labelledby');
      el.dossier.innerHTML = '<p class="ds-hint">' + fmt(P.ui.refHint) + '</p>';
      return;
    }
    var al = signalMap[sc.alert];
    var probes = sc.probes.map(function (pr, k) {
      var at = REVEAL.probe[k], st = evState(at), p = P.plates[plateIdx[pr.plate]];
      return '<article class="ev" data-state="' + st + '"><p class="ev-kick"><span>' + esc(t('probe') + ' ' + (k + 1)) + '</span><span class="chip">' + esc(plateName(p)) + '</span>' +
        (st === 'current' ? '<span class="chip chip-accent">' + esc(t('current')) + '</span>' : '') + '</p>' +
        '<h4>' + fmt(pr.title) + '</h4>' +
        (st === 'locked' ? lockedLine(at) : codeBlock(pr.src, 'shell-session', '$ shell') + '<p class="ev-read"><strong>' + esc(t('reading')) + '</strong>' + fmt(pr.read) + '</p>') +
        '</article>';
    }).join('');
    var rs = evState(REVEAL.resolve);
    var fix = '<article class="ev ev-fix" data-state="' + rs + '"><p class="ev-kick">' + icon('i-fix') + '<span>' + esc(t('fix')) + '</span>' +
      (rs === 'locked' ? '</p>' + lockedLine(REVEAL.resolve)
        : '<span class="chip">' + esc(sc.fix.file) + '</span></p><h4>' + fmt(sc.fix.title) + '</h4>' + codeBlock(sc.fix.src, sc.fix.lang, sc.fix.file) +
          '<p class="ev-trade"><strong>' + esc(t('tradeoff')) + '</strong>' + fmt(sc.fix.tradeoff) + '</p>') + '</article>';
    var alert = '<article class="ev ev-alert" data-state="' + rs + '"><p class="ev-kick">' + icon('i-bell') + '<span>' + esc(t('early')) + '</span>' +
      (rs === 'locked' || !al ? '</p>' + lockedLine(REVEAL.resolve)
        : '<span class="chip">' + esc(plateName(al.plate)) + '</span></p><h4>' + esc(al.sig.name) + '</h4>' + metaChips(al.sig) +
          codeBlock(al.sig.src, al.sig.lang, al.sig.kind) + '<p class="ev-read">' + fmt(al.sig.why) + '</p>') + '</article>';
    el.dossier.hidden = false;
    el.dossier.setAttribute('aria-labelledby', 'dossier-h');
    rerender(el.dossier, '<div class="ds-head"><h3 id="dossier-h">' + esc(t('evidence')) + ' ' + esc(sc.tag) + '</h3><p>' + esc(t('evidenceSub')) + '</p></div>' +
      '<div class="ds-probes">' + probes + '</div><div class="ds-resolve">' + fix + alert + '</div>');
    hl(el.dossier);
  }

  /* -------------------------------------------------------------- hop bar */
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function plain(v) { return tx(v).replace(/`/g, ''); }
  /* Of several visits to one node: the next one after the current hop. */
  function pickHop(ks) {
    for (var i = 0; i < ks.length; i++) { if (ks[i] > S.hop) { return ks[i]; } }
    return ks[0];
  }
  /* Hops that visit a node, in path order. */
  function visitsOf(ref) {
    var out = [];
    scen().hops.forEach(function (hp, k) { if (hp.at === ref) { out.push(k); } });
    return out;
  }
  /* The stepper under the cutaway is the main control of the section. Its
     markup is built once per scenario and language and then updated in place,
     so focus stays on the button that is pressed repeatedly. */
  var HB = null;
  function buildHopbar() {
    var dots = scen().hops.map(function (hp, k) {
      return '<button type="button" class="hb-dot" data-act="hop" data-v="' + k + '" data-fk="hop-' + k + '"><span>' + pad2(k + 1) + '</span></button>';
    }).join('');
    rerender(el.hopbar,
      '<span class="hb-count"></span>' +
      '<p class="hb-name"><span class="hb-node"></span><span class="hb-title"></span></p>' +
      '<button type="button" class="hb-btn hb-prev" data-act="hop-prev" data-fk="hop-prev">' + icon('i-arrow-left') + '<span class="hb-t">' + esc(t('hopPrev')) + '</span></button>' +
      '<div class="hb-rail" role="group" aria-label="' + esc(t('hops')) + '">' + dots + '</div>' +
      '<button type="button" class="hb-btn hb-play" data-act="play" data-fk="hop-play">' + icon('i-play', 'hb-i-play') + icon('i-pause', 'hb-i-pause') + '<span class="hb-t"></span></button>' +
      '<button type="button" class="hb-btn hb-next" data-act="hop-next" data-fk="hop-next"><span class="hb-t hb-t-full"></span><span class="hb-t-short" aria-hidden="true"></span>' + icon('i-arrow-right') + '</button>' +
      '<p class="hb-hint">' + esc(t('hopHint')) + '</p>');
    HB = {
      count: $('.hb-count', el.hopbar), node: $('.hb-node', el.hopbar), title: $('.hb-title', el.hopbar),
      dots: $$('.hb-dot', el.hopbar), prev: $('.hb-prev', el.hopbar), next: $('.hb-next', el.hopbar),
      nextFull: $('.hb-t-full', el.hopbar), nextShort: $('.hb-t-short', el.hopbar),
      play: $('.hb-play', el.hopbar), playT: $('.hb-play .hb-t', el.hopbar)
    };
    syncHopbar();
  }
  function syncHopbar() {
    if (!HB) { return; }
    var sc = scen(), n = sc.hops.length, hp = sc.hops[S.hop], last = S.hop === n - 1;
    HB.count.textContent = fill(t('hopCount'), { n: S.hop + 1, m: n });
    HB.node.textContent = nodeMap[hp.at].node.label;
    HB.title.textContent = plain(hp.title);
    HB.dots.forEach(function (b, k) {
      var f = sc.hops[k].flag, shown = f && flagShown(f);
      if (k === S.hop) { b.setAttribute('aria-current', 'step'); } else { b.removeAttribute('aria-current'); }
      /* One tab stop for the rail; the arrow keys walk the hops. */
      b.tabIndex = k === S.hop ? 0 : -1;
      b.setAttribute('data-done', String(k < S.hop));
      if (shown) { b.setAttribute('data-flag', f); } else { b.removeAttribute('data-flag'); }
      b.setAttribute('aria-label', fill(t('hopOf'), { n: k + 1, m: n }) + ': ' + plain(sc.hops[k].title) +
        (shown ? ', ' + t(f === 'fail' ? 'cause' : 'symptom') : ''));
    });
    HB.prev.setAttribute('aria-disabled', String(S.hop === 0));
    HB.nextFull.textContent = t(last ? 'restart' : 'hopNext');
    HB.nextShort.textContent = t(last ? 'restart' : 'hopNextShort');
    HB.next.setAttribute('data-end', String(last));
    HB.playT.textContent = t(S.play ? 'hopPause' : 'hopPlay');
    HB.play.setAttribute('data-playing', String(S.play));
    el.hopbar.setAttribute('data-fresh', String(!S.touched));
  }

  /* -------------------------------------------------------------- actions */
  function hopNote(sc) {
    return fill(t('hopOf'), { n: S.hop + 1, m: sc.hops.length }) + ': ' + plain(sc.hops[S.hop].title);
  }
  /* Any hop that is chosen by hand ends the run-through and brings the detail
     card back to the lens content, so the stage and the card never disagree. */
  function goHop(k, opt) {
    opt = opt || {};
    var sc = scen();
    if (!opt.auto) { stopPlay(true); }
    k = clamp(k, 0, sc.hops.length - 1);
    S.hop = k;
    S.touched = true;
    S.plate = hopPlate(sc, k);
    if (S.pane !== 'insp') { S.pane = 'insp'; renderFinding(); }
    syncPlates();
    syncHopbar();
    renderInspector();
    movePos(k, opt.instant);
    if (G.compact && opt.follow !== false && LB.pl[S.plate]) {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var st = el.stage ? el.stage.getBoundingClientRect() : null;
      if (opt.auto && st && (st.bottom < 64 || st.top > vh)) {
        stopPlay(true);
      } else {
        var plRect = LB.pl[S.plate].el.getBoundingClientRect();
        var barH = el.hopbar ? el.hopbar.getBoundingClientRect().height : 160;
        if (plRect.top < 64 || plRect.bottom > vh - barH - 8) {
          try { LB.pl[S.plate].el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: mqMotion.matches ? 'instant' : 'smooth' }); }
          catch (e) { LB.pl[S.plate].el.scrollIntoView(false); }
        }
      }
    }
    if (!opt.quiet) { announce(hopNote(sc)); }
  }
  function stepNext() {
    goHop(S.hop === scen().hops.length - 1 ? 0 : S.hop + 1);
  }
  /* Run-through: one hop every PLAY_MS until the last hop. It is started by
     the visitor, never on its own. With reduced motion the packet jumps from
     hop to hop instead of travelling (see movePos). */
  var playTimer = 0;
  function stopPlay(quiet) {
    if (!S.play) { return; }
    S.play = false;
    clearTimeout(playTimer);
    syncHopbar();
    if (!quiet) { announce(t('playOff')); }
  }
  function playTick() {
    if (!S.play) { return; }
    goHop(S.hop + 1, { auto: true });
    if (S.hop >= scen().hops.length - 1) { stopPlay(true); return; }
    playTimer = setTimeout(playTick, PLAY_MS);
  }
  function togglePlay() {
    if (S.play) { stopPlay(); return; }
    S.play = true;
    if (S.hop >= scen().hops.length - 1) {
      goHop(0, { auto: true, instant: true });
      playTimer = setTimeout(playTick, 900);
    } else {
      playTick();
    }
  }
  function usePathLens() {
    if (S.lens === 'path') { return; }
    S.lens = 'path';
    renderLensList();
    renderFinding();
  }
  function setPlate(id) {
    if (plateIdx[id] == null) { return; }
    var sc = scen(), best = -1, dist = 1e9;
    if (S.lens === 'path') {
      sc.hops.forEach(function (hp, k) {
        if (nodeMap[hp.at].plate.id === id && Math.abs(k - S.hop) < dist) { dist = Math.abs(k - S.hop); best = k; }
      });
      if (best >= 0) { goHop(best); return; }
    }
    stopPlay(true);
    S.plate = id;
    if (S.pane !== 'insp') { S.pane = 'insp'; renderFinding(); }
    syncPlates();
    renderInspector();
    paint();
    announce(t('layer') + ' ' + plateName(plate()));
  }
  function setLens(id) {
    stopPlay(true);
    S.lens = id;
    S.pane = 'insp';
    if (id === 'path') { S.plate = hopPlate(scen(), S.hop); }
    renderLensList();
    renderFinding();
    syncPlates();
    renderInspector();
    paint();
    for (var i = 0; i < LENSES.length; i++) { if (LENSES[i][0] === id) { announce(t('lens') + ': ' + t(LENSES[i][1])); } }
  }
  function applyStep(instant) {
    var sc = scen(), st = sc.steps[S.step];
    S.hop = clamp(st.hop, 0, sc.hops.length - 1);
    S.plate = st.plate;
    syncPlates();
    syncHopbar();
    renderFinding();
    renderInspector();
    renderDossier();
    movePos(S.hop, instant);
  }
  function setStep(k) {
    var sc = scen();
    if (!sc.finding) { return; }
    stopPlay(true);
    S.step = clamp(k, 0, sc.steps.length - 1);
    applyStep(false);
    announce(fill(t('stepOf'), { n: S.step + 1, m: sc.steps.length }) + ': ' + tx(sc.steps[S.step].title));
  }
  /* Tabs of the detail card. The guided investigation keeps its step while the
     visitor looks at hops in between; the verdict tab ends it and reveals all. */
  function setPane(p) {
    var sc = scen();
    stopPlay(true);
    if (!sc.finding || (p !== 'guide' && p !== 'verdict')) {
      S.pane = 'insp';
      renderFinding();
      renderInspector();
      announce(paneLabel());
      return;
    }
    S.pane = p;
    if (p === 'guide') {
      if (S.mode !== 'guide') { S.mode = 'guide'; S.step = 0; }
      applyStep(false);
    } else {
      S.mode = 'verdict';
      S.step = 0;
      syncPlates();
      syncHopbar();
      renderFinding();
      renderInspector();
      renderDossier();
      paint();
    }
    announce(t(p === 'guide' ? 'modeGuide' : 'modeVerdict'));
  }
  /* Every scenario starts at its first hop; a finding opens on its verdict. */
  function setScen(id) {
    var sc = scenMap[id];
    if (!sc) { return; }
    stopPlay(true);
    S.scen = id;
    S.mode = 'verdict';
    S.step = 0;
    S.pane = sc.finding ? 'verdict' : 'insp';
    S.hop = 0;
    S.pos = 0;
    anim.pos = null;
    S.plate = hopPlate(sc, 0);
    renderScenList();
    buildLabels();
    buildHopbar();
    renderFinding();
    renderInspector();
    renderDossier();
    paint();
    announce(sc.tag + ': ' + tx(sc.title));
  }
  /* Section links land with the whole workbench on screen: below the intro
     where the window is tall enough, otherwise from the controls down. The
     offset is the section's scroll margin, so anchor links and
     scrollIntoView() both follow it. */
  function syncLanding() {
    var sec = $('#schnittbild'), top = sec.getBoundingClientRect().top;
    var room = window.innerHeight - (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) - 8;
    var head = $('.bench-head', sec).getBoundingClientRect().top - top;
    var bar = $('#bench-bar').getBoundingClientRect().top - top;
    var end = $('.bench-grid', sec).getBoundingClientRect().bottom - top;
    sec.style.scrollMarginTop = -Math.round(end - head <= room || end - bar > room ? head : bar) + 'px';
  }
  /* Brings the controls and the stage into view; the section intro stays above. */
  function showStage(always) {
    var bar = $('#bench-bar'), r = bar.getBoundingClientRect();
    if (always || r.top < 0 || r.top > window.innerHeight * 0.4) {
      bar.scrollIntoView({ behavior: mqMotion.matches ? 'auto' : 'smooth', block: 'start' });
    }
  }
  function jumpTo(id) {
    var smooth = mqMotion.matches ? 'auto' : 'smooth';
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: smooth });
      $('.brand').focus({ preventScroll: true });
      return;
    }
    var target = doc.getElementById(id);
    if (!target) { return; }
    /* Collapsed detail blocks open before they are scrolled to. */
    if (target.tagName === 'DETAILS') {
      target.open = true;
      target.scrollIntoView({ behavior: smooth, block: 'start' });
      $('summary', target).focus({ preventScroll: true });
      return;
    }
    target.scrollIntoView({ behavior: smooth, block: 'start' });
    var h = $('h1, h2', target);
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  function setTheme(th) {
    S.theme = th === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', S.theme);
    store('ts_p9_theme', S.theme);
    $('#theme-toggle').setAttribute('aria-label', t('themeAria') + ' (' + t(S.theme === 'dark' ? 'themeDark' : 'themeLight') + ')');
    announce(t(S.theme === 'dark' ? 'themeDark' : 'themeLight'));
  }
  function setLang(l) {
    S.lang = l === 'en' ? 'en' : 'de';
    store('ts_p9_lang', S.lang);
    applyStatic();
    renderScenList();
    renderLensList();
    renderPrinciples();
    renderDepth();
    renderProfile();
    buildLabels();
    buildHopbar();
    renderFinding();
    renderInspector();
    renderDossier();
    ctTopics();
    ctSync();
    paint();
    if (el.palette.open) { pal.items = palCommands(); palRender(); }
    if (el.legal.open) { renderLegal(); }
    syncLanding();
    announce(S.lang === 'de' ? 'Deutsch' : 'English');
  }

  /* -------------------------------------------------------------- palette */
  var pal = { items: [], shown: [], idx: 0 };
  function palCommands() {
    var out = [];
    var add = function (group, label, kw, run) { out.push({ g: group, label: label, kw: kw || '', run: run }); };
    [['profil', 'navProfile', 'profile about tedd'], ['leistungen', 'navServices', 'services kompetenzen competencies skills'],
      ['schnittbild', 'navStage', 'packet pod referenz reference'], ['praxis', 'navCases', 'case studies fallstudien projekte projects'],
      ['werdegang', 'navCareer', 'career cv lebenslauf stationen'], ['kontakt', 'navContact', 'contact mail']].forEach(function (s) {
      add(t('gSection'), t(s[1]), s[0] + ' ' + s[2], function () { jumpTo(s[0]); });
    });
    add(t('gSection'), t('prTitle'), 'arbeitsweise principles schnittbild', function () { jumpTo('arbeitsweise'); });
    add(t('gSection'), t('dpTitle'), 'ebenen layers schnittbild', function () { jumpTo('ebenen'); });
    add(t('gSection'), t('cmdTop'), 'top start anfang', function () { jumpTo('top'); });
    add(t('gSection'), t('ctOpen'), 'mail kontakt contact', openContact);
    add(t('gSection'), t('cvPrint'), 'print pdf cv lebenslauf drucken', printCv);
    M.cases.forEach(function (c) {
      add(t('gCase'), tx(c.title), tx(c.category) + ' ' + c.tech.map(tx).join(' '), function () { setCase(c.id); jumpTo('praxis'); });
    });
    add(t('gLegal'), t('footImprint'), 'impressum imprint legal notice', function () { openLegal('imprint'); });
    add(t('gLegal'), t('footPrivacy'), 'datenschutz privacy', function () { openLegal('privacy'); });
    P.scenarios.forEach(function (s) {
      add(t('gScenario'), s.tag + ' ' + tx(s.short), tx(s.title), function () { setScen(s.id); showStage(); });
    });
    LENSES.forEach(function (l) {
      add(t('gLens'), t(l[1]), l[0], function () { setLens(l[0]); showStage(); });
    });
    P.plates.forEach(function (p) {
      add(t('gLayer'), plateName(p), tx(p.sub), function () { setPlate(p.id); showStage(); });
    });
    if (!G.compact) { add(t('gView'), t('cmdTilt'), 'tilt axo section schnitt', function () { setTilt(S.userTilt ? 0 : 1); showStage(); }); }
    if (scen().finding) { add(t('gView'), t('cmdMode'), 'guide verdict', function () { setPane(S.pane === 'guide' ? 'verdict' : 'guide'); showStage(); }); }
    add(t('gView'), t('hopNext'), 'hop next weiter schritt step', function () { showStage(); stepNext(); });
    add(t('gView'), t('cmdPlay'), 'play pause durchlauf run', function () { togglePlay(); showStage(); });
    add(t('gView'), t('cmdTheme'), 'theme dark light hell dunkel', function () { setTheme(S.theme === 'dark' ? 'light' : 'dark'); });
    add(t('gView'), t('cmdLang'), 'language sprache english deutsch', function () { setLang(S.lang === 'de' ? 'en' : 'de'); });
    return out;
  }
  function palRender() {
    var q = el.palInput.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    pal.shown = pal.items.filter(function (c) {
      var hay = (c.g + ' ' + c.label + ' ' + c.kw).toLowerCase();
      return q.every(function (w) { return hay.indexOf(w) >= 0; });
    });
    pal.idx = clamp(pal.idx, 0, Math.max(0, pal.shown.length - 1));
    el.palList.innerHTML = pal.shown.map(function (c, i) {
      return '<li role="option" id="pal-o-' + i + '" data-i="' + i + '" aria-selected="' + (i === pal.idx) + '"><span class="pal-g">' + esc(c.g) + '</span><span>' + esc(c.label) + '</span></li>';
    }).join('');
    el.palList.hidden = !pal.shown.length;
    el.palEmpty.hidden = !!pal.shown.length;
    if (pal.shown.length) { el.palInput.setAttribute('aria-activedescendant', 'pal-o-' + pal.idx); }
    else { el.palInput.removeAttribute('aria-activedescendant'); }
    var cur = doc.getElementById('pal-o-' + pal.idx);
    if (cur && cur.scrollIntoView) { cur.scrollIntoView({ block: 'nearest' }); }
  }
  function openPalette() {
    if (el.palette.open || el.contact.open || el.legal.open) { return; }
    pal.items = palCommands();
    pal.idx = 0;
    el.palInput.value = '';
    el.palette.showModal();
    palRender();
    el.palInput.focus();
  }
  function palRun(i) {
    var c = pal.shown[i];
    if (!c) { return; }
    el.palette.close();
    c.run();
  }

  /* -------------------------------------------------------------- contact */
  var ctTouched = false;
  function ctTopics() {
    var keep = Math.max(0, el.ctTopic.selectedIndex);
    el.ctTopic.innerHTML = P.ui.ctTopics.map(function (o) { return '<option>' + esc(tx(o)) + '</option>'; }).join('');
    el.ctTopic.selectedIndex = keep;
  }
  function ctSync(forceErr) {
    var msg = el.ctMsg.value.trim(), name = el.ctName.value.trim();
    var topic = tx(P.ui.ctTopics[Math.max(0, el.ctTopic.selectedIndex)]);
    var ok = msg.length >= MIN_MSG, mail = M.site.email;
    var subject = t('ctSubjectPrefix') + ': ' + topic;
    var body = t('ctGreeting') + '\n\n' + msg + '\n\n' + t('ctRegards') + (name ? '\n' + name : '');
    el.ctCount.textContent = el.ctMsg.value.length + ' / ' + el.ctMsg.maxLength;
    if (ok) {
      el.ctPreview.innerHTML = '<b>' + esc(t('ctTo')) + '</b> ' + esc(mail) + '\n<b>' + esc(t('ctSubject')) + '</b> ' + esc(subject) +
        '<span class="pv-body">' + esc(body) + '</span>';
      el.ctSend.href = 'mailto:' + mail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body.replace(/\n/g, '\r\n'));
      el.ctSend.removeAttribute('aria-disabled');
    } else {
      el.ctPreview.textContent = t('ctPreviewEmpty');
      el.ctSend.href = 'mailto:' + mail;
      el.ctSend.setAttribute('aria-disabled', 'true');
    }
    var showErr = !ok && (forceErr || ctTouched);
    el.ctErr.textContent = showErr ? fill(t('ctErrShort'), { n: MIN_MSG - msg.length }) : '';
    if (showErr) { el.ctMsg.setAttribute('aria-invalid', 'true'); } else { el.ctMsg.removeAttribute('aria-invalid'); }
    return ok;
  }
  function openContact() {
    if (el.contact.open || el.legal.open) { return; }
    el.ctStatus.textContent = '';
    ctSync();
    el.contact.showModal();
    el.ctTopic.focus();
  }
  /* `button` is the control that was used; `status` is its own status line. */
  function copyEmail(button, status) {
    var mail = M.site.email;
    var done = function (ok) { status.textContent = t(ok ? 'ctCopied' : 'ctCopyFail'); };
    var legacy = function () {
      var ta = doc.createElement('textarea'), ok = false;
      ta.value = mail;
      ta.setAttribute('readonly', '');
      ta.setAttribute('aria-hidden', 'true');
      ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0';
      (el.contact.open ? el.contact : doc.body).appendChild(ta);
      ta.select();
      try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      button.focus();
      done(ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(mail).then(function () { done(true); }, legacy);
    } else {
      legacy();
    }
  }

  /* --------------------------------------------------------------- events */
  doc.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!b || b.getAttribute('aria-disabled') === 'true') { return; }
    var v = b.getAttribute('data-v'), sc = scen(), ref;
    switch (b.getAttribute('data-act')) {
      case 'scen': setScen(v); break;
      case 'lens': setLens(v); break;
      case 'plate':
        /* On phones a layer label covers its whole plate, nodes included. */
        ref = e.detail ? nodeAt(e.clientX, e.clientY) : null;
        if (ref) { goHop(pickHop(visitsOf(ref))); } else { setPlate(v); }
        break;
      case 'hop': goHop(Number(v)); break;
      case 'hop-show': usePathLens(); goHop(Number(v), { follow: false }); focusTab(); break;
      case 'hop-prev': goHop(S.hop - 1); break;
      case 'hop-next': stepNext(); break;
      case 'play': togglePlay(); break;
      case 'pane': setPane(v); break;
      case 'step': setStep(Number(v)); break;
      case 'step-prev': setStep(S.step - 1); break;
      case 'step-next': setStep(S.step === sc.steps.length - 1 ? 0 : S.step + 1); break;
      case 'file': S.file[S.plate] = Number(v); renderInspector(); break;
      case 'alert':
        if (signalMap[sc.alert]) { S.plate = signalMap[sc.alert].plate.id; setLens('signal'); focusTab(); }
        break;
      case 'case': setCase(v); break;
      case 'legal': openLegal(v); break;
      case 'print': printCv(); break;
      case 'show-plate':
        S.plate = v;
        setLens(S.lens === 'path' ? 'signal' : S.lens);
        showStage(true);
        if (LB.pl[v]) { LB.pl[v].el.focus({ preventScroll: true }); }
        break;
      default: break;
    }
  });
  /* A chip that replaces the card content it sits in would drop the focus;
     it moves to the tab that is now shown. */
  function focusTab() {
    var a = doc.activeElement, tab = $('[data-fk="pane-insp"]', el.finding);
    if (tab && (!a || a === doc.body)) { tab.focus({ preventScroll: true }); }
  }
  el.tilt.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-tilt]');
    if (b) { setTilt(Number(b.getAttribute('data-tilt'))); }
  });
  /* Nodes on the path and the plates are click targets. The drawing is
     rewritten on every animation frame, and a browser drops the click when the
     pressed element is gone before the button comes up. A press on the drawing
     is therefore resolved by its coordinates on release. */
  function nodeAt(cx, cy) {
    var r = el.canvas.getBoundingClientRect(), x = cx - r.left, y = cy - r.top, best = null, dist = G.R + 7.5, seen = {};
    scen().hops.forEach(function (hp) {
      if (seen[hp.at]) { return; }
      seen[hp.at] = 1;
      var xy = nodeXY(hp.at), d = Math.hypot(xy[0] - x, xy[1] - y);
      if (d <= dist) { dist = d; best = hp.at; }
    });
    return best;
  }
  function plateAt(cx, cy) {
    var r = el.canvas.getBoundingClientRect(), x = cx - r.left, y = cy - r.top, hit = null;
    P.plates.forEach(function (p, pi) {
      var q = [proj(0, 0, pi), proj(1, 0, pi), proj(1, 1, pi), proj(0, 1, pi)], inside = false;
      for (var i = 0, j = 3; i < 4; j = i++) {
        if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) { inside = !inside; }
      }
      if (inside) { hit = p.id; }
    });
    return hit;
  }
  var press = null;
  el.geo.addEventListener('pointerdown', function (e) {
    press = e.button || e.isPrimary === false ? null : { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  doc.addEventListener('pointerup', function (e) {
    var p = press;
    press = null;
    if (!p || p.id !== e.pointerId || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) { return; }
    var ref = nodeAt(p.x, p.y), id = ref ? null : plateAt(p.x, p.y);
    if (ref) { goHop(pickHop(visitsOf(ref))); } else if (id) { setPlate(id); }
  });
  doc.addEventListener('pointercancel', function () { press = null; });
  el.labels.addEventListener('click', function (e) {
    var s = e.target.closest ? e.target.closest('.nd.is-on') : null;
    if (s) { goHop(pickHop(visitsOf(s.getAttribute('data-node')))); }
  });
  el.hopbar.addEventListener('keydown', function (e) {
    if (!e.target.closest || !e.target.closest('.hb-dot')) { return; }
    var n = scen().hops.length, to = -1;
    if (e.key === 'ArrowRight') { to = Math.min(n - 1, S.hop + 1); }
    else if (e.key === 'ArrowLeft') { to = Math.max(0, S.hop - 1); }
    else if (e.key === 'Home') { to = 0; }
    else if (e.key === 'End') { to = n - 1; }
    if (to < 0) { return; }
    e.preventDefault();
    goHop(to);
    HB.dots[S.hop].focus({ preventScroll: true });
  });
  el.inspector.addEventListener('scroll', syncScroll, { passive: true });
  /* A run-through does not keep going in a background tab. */
  doc.addEventListener('visibilitychange', function () { if (doc.hidden) { stopPlay(true); } });
  /* Inside the stage: up/down walks the layers, left/right walks the hops. */
  el.labels.addEventListener('keydown', function (e) {
    var b = e.target.closest('.pl');
    if (!b) { return; }
    var i = plateIdx[b.getAttribute('data-v')];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      var next = P.plates[clamp(i + (e.key === 'ArrowDown' ? 1 : -1), 0, P.plates.length - 1)];
      LB.pl[next.id].el.focus();
      e.preventDefault();
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      goHop(S.hop + (e.key === 'ArrowRight' ? 1 : -1));
      e.preventDefault();
    }
  });
  $('#theme-toggle').addEventListener('click', function () { setTheme(S.theme === 'dark' ? 'light' : 'dark'); });
  $('#lang-toggle').addEventListener('click', function () { setLang(S.lang === 'de' ? 'en' : 'de'); });
  $('#open-palette').addEventListener('click', openPalette);
  $('#open-contact').addEventListener('click', openContact);
  doc.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      if (el.palette.open) { el.palette.close(); } else { openPalette(); }
    }
  });
  [el.palette, el.contact, el.legal].forEach(function (dlg) {
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || (e.target.closest && e.target.closest('[data-close]'))) { dlg.close(); }
    });
  });
  el.palInput.addEventListener('input', function () { pal.idx = 0; palRender(); });
  el.palInput.addEventListener('keydown', function (e) {
    var n = pal.shown.length;
    if (e.key === 'ArrowDown' && n) { pal.idx = (pal.idx + 1) % n; palRender(); e.preventDefault(); }
    else if (e.key === 'ArrowUp' && n) { pal.idx = (pal.idx - 1 + n) % n; palRender(); e.preventDefault(); }
    else if (e.key === 'Home' && n) { pal.idx = 0; palRender(); e.preventDefault(); }
    else if (e.key === 'End' && n) { pal.idx = n - 1; palRender(); e.preventDefault(); }
    else if (e.key === 'Enter') { e.preventDefault(); palRun(pal.idx); }
  });
  el.palList.addEventListener('click', function (e) {
    var li = e.target.closest('li[data-i]');
    if (li) { palRun(Number(li.getAttribute('data-i'))); }
  });
  el.ctForm.addEventListener('submit', function (e) { e.preventDefault(); });
  el.ctForm.addEventListener('input', function () { ctSync(); });
  el.ctTopic.addEventListener('change', function () { ctSync(); });
  el.ctMsg.addEventListener('blur', function () { if (el.ctMsg.value.trim().length) { ctTouched = true; ctSync(); } });
  el.ctSend.addEventListener('click', function (e) {
    if (!ctSync(true)) {
      e.preventDefault();
      ctTouched = true;
      el.ctMsg.focus();
    }
  });
  el.ctCopy.addEventListener('click', function () { copyEmail(el.ctCopy, el.ctStatus); });
  el.copyMail.addEventListener('click', function () { copyEmail(el.copyMail, el.copyStatus); });
  /* Printing from the browser menu: start loading deferred images as early as possible. */
  window.addEventListener('beforeprint', loadDeferredImages);

  /* ----------------------------------------------------------------- boot */
  function relayout() {
    var was = G.compact;
    measure();
    frame();
    if (was !== G.compact) { buildLabels(); } else { cacheLabels(); }
    paint();
    hl(el.inspector); hl(el.dossier);
    syncScroll();
    syncLanding();
  }
  function init() {
    var sc = scen();
    S.pane = sc.finding ? 'verdict' : 'insp';
    S.plate = hopPlate(sc, S.hop);
    measure();
    frame();
    applyStatic();
    renderScenList();
    renderLensList();
    renderPrinciples();
    renderDepth();
    renderProfile();
    renderContactLinks();
    ctTopics();
    ctSync();
    buildLabels();
    buildHopbar();
    renderFinding();
    renderInspector();
    renderDossier();
    paint();

    syncLanding();
    /* The landing offset also depends on the window height. */
    var lastH = window.innerHeight;
    window.addEventListener('resize', function () {
      if (!G.compact && window.innerHeight !== lastH) { lastH = window.innerHeight; relayout(); } else { syncLanding(); }
    });

    var lastW = G.w;
    if (window.ResizeObserver) {
      new ResizeObserver(function () {
        var w = el.canvas.clientWidth;
        if (w && Math.abs(w - lastW) > 0.5) { lastW = w; relayout(); }
      }).observe(el.canvas);
    } else {
      window.addEventListener('resize', relayout);
    }
    var onMq = function () { relayout(); };
    if (mqCompact.addEventListener) { mqCompact.addEventListener('change', onMq); } else if (mqCompact.addListener) { mqCompact.addListener(onMq); }
    /* Label widths depend on the vendored fonts. */
    if (doc.fonts && doc.fonts.ready) { doc.fonts.ready.then(relayout); }
  }

  /* Read-only handle for the headless checks; not used by the page itself. */
  window.P9App = { state: S, geometry: G, nodeXY: nodeXY, nodeAt: nodeAt, plateAt: plateAt, ring: ringFor, labels: function () { return LB; } };

  init();
})();
