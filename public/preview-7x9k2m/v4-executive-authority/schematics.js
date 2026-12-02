/*
 * Prototype 4 — Executive Authority & Architectural Precision
 * Schematics for the comparator: one drawing per case study and phase.
 *
 * Every drawing shares one sheet (320 × 420 units) and one vocabulary: solid
 * hairlines for what exists, dashed ones for what is missing or open, the
 * accent for the decision. Key tags (R1, 01, L1 …) point at the list that is
 * set next to the figure. Labels restate the case-study text in data.js and
 * add nothing to it. Classic deferred script, so it also runs from file://.
 */
(function () {
  'use strict';

  var W = 320;
  var H = 420;
  var X0 = 12;
  var X1 = 308;
  var CX = 160;

  /* Type scale in sheet units; `dy` drops the baseline so a line sits centred on its y. */
  var TYPE = {
    h: { size: 12, weight: 600, family: 'display', track: -0.01, dy: 4.2 },
    n: { size: 11, weight: 600, family: 'text', dy: 3.9 },
    b: { size: 10.5, weight: 400, family: 'text', dy: 3.7 },
    m: { size: 9, weight: 500, family: 'mono', track: 0.07, caps: true, dy: 3.15 },
    k: { size: 8.5, weight: 600, family: 'mono', caps: true, dy: 3 }
  };

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function num(v) { return Math.round(v * 100) / 100; }

  /* ------------------------------------------------------- text metrics */
  /* Boxes are cut to the measured label, so no platform font can overflow one. */
  var ctx;
  var stacks = { display: 'sans-serif', text: 'sans-serif', mono: 'monospace' };

  function measure(str, kind) {
    var t = TYPE[kind];
    var s = t.caps ? String(str).toUpperCase() : String(str);
    var w;
    if (ctx === undefined) {
      ctx = null;
      try {
        var cs = getComputedStyle(document.documentElement);
        ['display', 'text', 'mono'].forEach(function (key) {
          var value = cs.getPropertyValue('--font-' + key).trim();
          if (value) stacks[key] = value;
        });
        ctx = document.createElement('canvas').getContext('2d');
      } catch (e) { ctx = null; }
    }
    if (ctx) {
      ctx.font = t.weight + ' ' + t.size + 'px ' + stacks[t.family];
      w = ctx.measureText(s).width;
    } else {
      w = s.length * t.size * (t.family === 'mono' ? 0.61 : 0.58);
    }
    return w + (t.track ? s.length * t.size * t.track : 0);
  }

  /* ---------------------------------------------------- drawing surface */
  function Draw() { this.o = []; }
  var P = Draw.prototype;

  function boxOf(x, y, w, h) {
    return { x: x, y: y, w: w, h: h, cx: x + w / 2, cy: y + h / 2, r: x + w, b: y + h };
  }

  P.rect = function (x, y, w, h, cls) {
    this.o.push('<rect class="x ' + cls + '" x="' + num(x) + '" y="' + num(y) + '" width="' + num(w) + '" height="' + num(h) + '"/>');
    return boxOf(x, y, w, h);
  };

  /* Polyline; `head` adds an open chevron at the end ("both": at either end). */
  P.path = function (pts, cls, head) {
    var orth = true;
    var d = '';
    for (var i = 0; i < pts.length; i++) {
      d += (i ? 'L' : 'M') + num(pts[i][0]) + ' ' + num(pts[i][1]);
      if (i && pts[i][0] !== pts[i - 1][0] && pts[i][1] !== pts[i - 1][1]) orth = false;
    }
    this.o.push('<path class="sch-l ' + (orth ? 'x ' : '') + cls + '" d="' + d + '"/>');
    if (head) this.head(pts[pts.length - 2], pts[pts.length - 1], cls);
    if (head === 'both') this.head(pts[1], pts[0], cls);
  };

  P.head = function (from, to, cls) {
    var a = Math.atan2(to[1] - from[1], to[0] - from[0]);
    var s = 4.2;
    var spread = 0.62;
    var solid = cls.replace(/(^|\s)d(?=\s|$)/, '');
    this.o.push('<path class="sch-l ' + solid + '" d="M' +
      num(to[0] - s * Math.cos(a - spread)) + ' ' + num(to[1] - s * Math.sin(a - spread)) + 'L' + num(to[0]) + ' ' + num(to[1]) +
      'L' + num(to[0] - s * Math.cos(a + spread)) + ' ' + num(to[1] - s * Math.sin(a + spread)) + '"/>');
  };

  P.raw = function (d, cls) { this.o.push('<path class="sch-l ' + cls + '" d="' + d + '"/>'); };

  P.ring = function (x, y, r, cls) {
    this.o.push('<circle class="' + cls + '" cx="' + num(x) + '" cy="' + num(y) + '" r="' + num(r) + '"/>');
  };

  /* `o.a` anchor, `o.c` colour class, `o.max` width the line may not exceed. */
  P.text = function (x, y, str, kind, o) {
    o = o || {};
    var t = TYPE[kind];
    var s = t.caps ? String(str).toUpperCase() : String(str);
    var fit = '';
    if (o.max && measure(str, kind) > o.max) fit = ' textLength="' + num(o.max) + '" lengthAdjust="spacingAndGlyphs"';
    this.o.push('<text class="sch-t' + kind + (o.c ? ' ' + o.c : '') + '" x="' + num(x) + '" y="' + num(y) + '"' +
      (o.a ? ' text-anchor="' + o.a + '"' : '') + fit + '>' + esc(s) + '</text>');
  };

  P.nodeW = function (label, o) {
    o = o || {};
    var w = measure(label, o.kind || 'n');
    if (o.sub) w = Math.max(w, measure(o.sub, 'm'));
    return Math.ceil(w + 2 * (o.pad == null ? 9 : o.pad));
  };

  /*
   * A labelled box. `o.s` style (dash, acc, accdash, soft), `o.a` what x means
   * (l: left edge, r: right edge, c: centre), `o.w` fixed width, `o.sub` a
   * second line in small caps.
   */
  P.node = function (x, y, h, label, o) {
    o = o || {};
    var kind = o.kind || 'n';
    var w = o.w || this.nodeW(label, o);
    var left = o.a === 'r' ? x - w : o.a === 'c' ? x - w / 2 : x;
    left = Math.max(X0, Math.min(left, X1 - w));
    var b = this.rect(left, y, w, h, 'sch-b' + (o.s ? ' s-' + o.s : ''));
    var tone = o.s === 'acc' || o.s === 'accdash' ? 't-a' : o.s === 'dash' ? 't-2' : '';
    var max = w - 6;
    if (o.sub) {
      this.text(b.cx, y + h / 2 - 2.6, label, kind, { a: 'middle', c: tone, max: max });
      this.text(b.cx, y + h / 2 + 10.4, o.sub, 'm', { a: 'middle', c: tone === 't-a' ? 't-a' : '', max: max });
    } else {
      this.text(b.cx, b.cy + TYPE[kind].dy, label, kind, { a: 'middle', c: tone, max: max });
    }
    return b;
  };

  /* A row of boxes cut to their labels. `o.fill: false` keeps natural widths, left-aligned. */
  P.row = function (y, h, labels, o) {
    o = o || {};
    var self = this;
    var x0 = o.x0 == null ? X0 : o.x0;
    var x1 = o.x1 == null ? X1 : o.x1;
    var gap = o.gap == null ? 8 : o.gap;
    var count = labels.length;
    var widths = labels.map(function (l) { return measure(l, 'n'); });
    var sum = widths.reduce(function (a, b) { return a + b; }, 0);
    var avail = x1 - x0 - gap * (count - 1);
    var pad = Math.max(3, Math.min(9, (avail - sum) / (2 * count)));
    var extra = o.fill === false ? 0 : Math.max(0, (avail - sum - 2 * pad * count) / count);
    /* Labels wider than the row share it in proportion; the text is then set to fit. */
    var squeeze = sum + 2 * pad * count > avail ? (avail - 2 * pad * count) / sum : 1;
    var x = x0;
    return labels.map(function (label, i) {
      var w = widths[i] * squeeze + 2 * pad + extra;
      var b = self.node(x, y, h, label, { w: w, s: o.styles ? o.styles[i] : o.s });
      x += w + gap;
      return b;
    });
  };

  /* Key tag: a small solid label that names an item of the list beside the figure. */
  P.tag = function (x, y, label, acc) {
    var w = 22;
    var h = 13;
    this.o.push('<rect class="x sch-k' + (acc ? ' is-acc' : '') + '" x="' + num(x - w / 2) + '" y="' + num(y - h / 2) + '" width="' + w + '" height="' + h + '"/>');
    this.text(x, y + TYPE.k.dy, label, 'k', { a: 'middle' });
  };

  /* Sits on the top edge of a box, near its right (or left) corner. */
  P.tagOn = function (b, label, acc, left) {
    this.tag(left ? b.x + 15 : b.r - 15, b.y, label, acc);
  };

  P.rule = function (y) { this.path([[X0, y], [X1, y]], 'c-f'); };

  /* Registration ticks in the corners of the sheet. */
  P.frame = function () {
    var s = 6;
    var a = 2.5;
    var b = W - 2.5;
    var c = H - 2.5;
    this.path([[a, a + s], [a, a], [a + s, a]], 'c-f');
    this.path([[b - s, a], [b, a], [b, a + s]], 'c-f');
    this.path([[a, c - s], [a, c], [a + s, c]], 'c-f');
    this.path([[b - s, c], [b, c], [b, c - s]], 'c-f');
  };

  /* Outcome sheets end alike: one drop from the result into three stated effects. */
  P.results = function (y, items, fromY) {
    var self = this;
    var x = 40;
    this.path([[CX, fromY], [CX, y - 8], [x, y - 8], [x, y + 22 * (items.length - 1) + 4.5]], 'c-a');
    items.forEach(function (s, i) {
      var by = y + 8 + i * 22;
      self.path([[x, by - 3.5], [x + 10, by - 3.5]], 'c-a');
      self.text(x + 17, by, s, 'b', { c: 't-1', max: X1 - x - 17 });
    });
  };

  P.delta = function (y0, y1) { this.path([[CX, y0], [CX, y1]], 'c-a', true); };

  /* ------------------------------------- 1 · Network Source of Truth, i-doit */
  function nsotSituation(d, t, k) {
    d.text(X0, 21, t.lane, 'm');
    var a = d.node(X0, 30, 26, t.src[0]);
    var b = d.node(150, 30, 26, t.src[1]);
    var c = d.node(62, 66, 26, t.src[2]);
    var e = d.node(X1, 66, 26, t.src[3], { a: 'r' });
    /* Four sources, four loose ends: nothing joins them. */
    [[a.x + 11, a.b, 136], [c.cx, c.b, 118], [b.x + 12, b.b, 128], [e.cx, e.b, 112]].forEach(function (s) {
      d.path([[s[0], s[1]], [s[0], s[2]]], 'c-3 d');
      d.ring(s[0], s[2] + 2.5, 2.5, 'c-3');
    });
    var tw = measure(t.drift, 'b');
    var nx = CX - (22 + 7 + tw) / 2;
    d.tag(nx + 11, 155, k[3]);
    d.text(nx + 29, 155 + TYPE.b.dy, t.drift, 'b');

    var hole = d.rect(36, 172, 248, 90, 'sch-b s-dash');
    d.text(CX, 195, t.hole, 'm', { a: 'middle', c: 't-1' });
    d.text(CX, 220, t.holeA, 'b', { a: 'middle', max: 236 });
    d.text(CX, 237, t.holeB, 'b', { a: 'middle', max: 236 });
    d.tagOn(hole, k[1]);

    var use = d.row(318, 28, t.use);
    use.forEach(function (u) {
      var x = Math.max(hole.x + 12, Math.min(u.cx, hole.r - 12));
      d.path([[x, hole.b], [x, u.y]], 'c-3 d', true);
    });
    d.tagOn(use[2], k[2]);

    d.rule(378);
    d.tag(X0 + 11, 395, k[0]);
    d.text(X0 + 29, 395 + TYPE.m.dy, t.foot, 'm');
  }

  function nsotDecision(d, t, k) {
    var i1 = d.node(X0, 30, 26, t.inp[0]);
    var i2 = d.node(X1, 30, 26, t.inp[1], { a: 'r' });
    var gate = d.node(40, 84, 26, t.gate, { w: 240 });
    d.path([[i1.cx, i1.b], [i1.cx, gate.y]], 'c-2', true);
    d.path([[i2.cx, i2.b], [i2.cx, gate.y]], 'c-2', true);
    d.path([[CX, gate.b], [CX, 136]], 'c-a', true);

    var core = d.rect(24, 136, 272, 100, 'sch-b s-acc');
    d.text(CX, 160, t.core, 'h', { a: 'middle', c: 't-a', max: 248 });
    d.row(172, 26, t.cells, { x0: 36, x1: 284, gap: 6 });
    d.text(CX, 220 + TYPE.m.dy, t.traits, 'm', { a: 'middle', c: 't-a', max: 248 });

    d.path([[CX, core.b], [CX, 258]], 'c-a', true);
    var rest = d.node(CX, 258, 26, t.rest, { a: 'c' });
    var use = d.row(322, 28, t.use, { styles: ['', '', 'accdash'] });
    /* The drop runs straight into the middle box wherever that box sits under it. */
    var mid = use[1].x + 10 < CX && CX < use[1].r - 10 ? CX : use[1].cx;
    d.path([[CX, rest.b], [CX, 302], [mid, 302], [mid, use[1].y]], 'c-2', true);
    d.path([[Math.min(CX, mid), 302], [use[0].cx, 302], [use[0].cx, use[0].y]], 'c-2', true);
    d.path([[Math.max(CX, mid), 302], [use[2].cx, 302], [use[2].cx, use[2].y]], 'c-a d', true);
    d.text(use[2].cx, 362 + TYPE.m.dy, t.later, 'm', { a: 'middle', c: 't-a' });

    d.tagOn(i1, k[0], true);
    d.tag(CX, gate.y, k[2], true);
    d.tagOn(core, k[1], true);
    d.tagOn(use[2], k[3], true);
    d.rule(378);
    d.text(X0, 395 + TYPE.m.dy, t.foot, 'm');
  }

  function nsotOutcome(d, t, k) {
    d.text(X0, 21, t.before, 'm');
    [[12, 32], [74, 46], [26, 70], [92, 86]].forEach(function (p) {
      d.rect(p[0], p[1], 48, 16, 'sch-b s-dash');
      d.path([[p[0] + 48, p[1] + 8], [p[0] + 57, p[1] + 8]], 'c-3 d');
      d.ring(p[0] + 59.5, p[1] + 8, 2.5, 'c-3');
    });
    d.text(166, 60, t.beforeT, 'n');
    d.text(166, 77, t.beforeS, 'b');
    d.delta(122, 152);

    d.text(X0, 181, t.after, 'm', { c: 't-a' });
    var own = d.node(X0, 192, 26, t.own);
    var care = d.node(X1, 192, 26, t.care, { a: 'r' });
    var core = d.rect(32, 244, 256, 50, 'sch-b s-acc');
    d.text(CX, 264, t.core, 'h', { a: 'middle', c: 't-a', max: 236 });
    d.text(CX, 279 + TYPE.m.dy, t.model, 'm', { a: 'middle', c: 't-a' });
    d.path([[own.cx, own.b], [own.cx, core.y]], 'c-a', true);
    d.path([[care.cx, care.b], [care.cx, core.y]], 'c-a', true);
    d.tagOn(own, k[1], true);
    d.tagOn(care, k[2], true);
    d.tag(CX, core.y, k[0], true);
    d.results(326, t.res, core.b);
  }

  /* ------------------------------------- 2 · Network automation with Ansible */
  function ansibleSituation(d, t, k) {
    d.text(X0, 21, t.lane, 'm');
    var inv = d.node(X0, 30, 28, t.inv, { s: 'dash' });
    var man = d.node(X1, 30, 28, t.man, { a: 'r' });
    d.path([[inv.r, inv.cy], [man.x, man.cy]], 'c-3 d', true);

    /* One straight line from the hand to the device: nothing stands in between. */
    var tx = Math.max(man.x + 24, 204);
    d.path([[tx, man.b], [tx, 184]], 'c-2');
    t.risk.forEach(function (s, i) {
      var y = 106 + i * 22;
      d.path([[tx - 12, y - 3.5], [tx, y - 3.5]], 'c-2');
      d.text(tx - 18, y, s, 'b', { a: 'end', max: tx - 18 - X0 });
    });
    d.tag(tx, 78, k[0]);

    var wa = d.nodeW(t.dev[0]);
    var wh = d.nodeW(t.dev[1]);
    var da = d.node(tx - (wa + 8 + wh) / 2, 198, 28, t.dev[0]);
    var dh = d.node(da.r + 8, 198, 28, t.dev[1]);
    d.path([[tx, 184], [da.cx, 184], [da.cx, da.y]], 'c-2', true);
    d.path([[tx, 184], [dh.cx, 184], [dh.cx, dh.y]], 'c-2', true);
    d.text(da.x - 10, da.cy + TYPE.m.dy, t.devices, 'm', { a: 'end' });

    /* Rings of dependent systems: how far one change reaches. */
    var cy = dh.b;
    var reach = Math.min(100, X1 - tx - 4);
    var rings = [[reach * 0.4, [38, 128]], [reach * 0.7, [18, 72, 112, 158]], [reach, [34, 60, 97, 139]]];
    rings.forEach(function (ring) {
      ring[1].forEach(function (deg) {
        var a = deg * Math.PI / 180;
        d.path([[tx, cy], [tx + ring[0] * Math.cos(a), cy + ring[0] * Math.sin(a)]], 'c-3');
      });
    });
    rings.forEach(function (ring) {
      var ax = ring[0] * Math.cos(Math.PI / 18);
      var ay = cy + ring[0] * Math.sin(Math.PI / 18);
      d.raw('M' + num(tx - ax) + ' ' + num(ay) + 'A' + num(ring[0]) + ' ' + num(ring[0]) + ' 0 0 0 ' + num(tx + ax) + ' ' + num(ay), 'c-3 d');
      ring[1].forEach(function (deg) {
        var a = deg * Math.PI / 180;
        d.rect(tx + ring[0] * Math.cos(a) - 3.5, cy + ring[0] * Math.sin(a) - 3.5, 7, 7, 'sch-b');
      });
    });
    d.text(X0, 304, t.dep, 'n');
    d.text(X0, 320, t.depA, 'm');
    d.text(X0, 333, t.depB, 'm');

    d.tagOn(inv, k[2]);
    d.tagOn(man, k[3]);
    d.tagOn(dh, k[1]);
    d.rule(378);
    d.text(X0, 395 + TYPE.b.dy, t.foot, 'b', { max: X1 - X0 });
  }

  function ansibleDecision(d, t, k) {
    var inv = d.node(X0, 28, 36, t.inp[0], { sub: t.inpS[0] });
    var pb = d.node(X1, 28, 36, t.inp[1], { sub: t.inpS[1], a: 'r' });
    var gate = d.node(40, 90, 36, t.gate, { w: 240, sub: t.gateS, s: 'acc' });
    d.path([[inv.cx, inv.b], [inv.cx, gate.y]], 'c-2', true);
    d.path([[pb.cx, pb.b], [pb.cx, gate.y]], 'c-2', true);

    var q = d.node(X0, 156, 36, t.lanes[0], { w: 140, sub: t.laneS[0] });
    var c = d.node(168, 156, 36, t.lanes[1], { w: 140, sub: t.laneS[1], s: 'acc' });
    d.path([[CX, gate.b], [CX, 141]], 'c-a');
    d.path([[CX, 141], [q.cx, 141], [q.cx, q.y]], 'c-2', true);
    d.path([[CX, 141], [c.cx, 141], [c.cx, c.y]], 'c-a', true);
    d.path([[CX, 148], [CX, 198]], 'c-3 d');
    d.text(CX, 208 + TYPE.m.dy, t.border, 'm', { a: 'middle' });

    var eng = d.node(40, 224, 26, t.engine, { w: 240 });
    d.path([[q.cx, q.b], [q.cx, eng.y]], 'c-2', true);
    d.path([[c.cx, c.b], [c.cx, eng.y]], 'c-a', true);

    var ven = d.rect(40, 268, 240, 30, 'sch-b');
    d.path([[CX, eng.b], [CX, ven.y]], 'c-2', true);
    d.text(52, ven.cy + TYPE.m.dy, t.vendor, 'm');
    var dh = d.node(ven.r - 5, ven.y + 5, 20, t.dev[1], { a: 'r', pad: 7, s: 'soft' });
    d.node(dh.x - 5, ven.y + 5, 20, t.dev[0], { a: 'r', pad: 7, s: 'soft' });

    var res = d.node(40, 316, 36, t.result, { w: 240, sub: t.resultS });
    d.path([[CX, ven.b], [CX, res.y]], 'c-2', true);

    d.tag(CX, 141, k[0], true);
    d.tag(pb.r - 15, pb.y - 2.5, k[1], true);
    d.tagOn(gate, k[2], true, true);
    d.tagOn(c, k[3], true);
    d.rule(378);
    d.text(X0, 395 + TYPE.m.dy, t.foot, 'm', { max: X1 - X0 });
  }

  function ansibleOutcome(d, t, k) {
    d.text(X0, 21, t.before, 'm');
    var hand = d.node(X0, 42, 22, t.hand, { s: 'dash', pad: 7 });
    [34, 53, 72].forEach(function (y) {
      d.path([[hand.r, hand.cy], [hand.r + 26, y]], 'c-3 d');
      d.rect(hand.r + 26, y - 4, 8, 8, 'sch-b s-dash');
    });
    /* The same work, by hand, again. */
    d.raw('M' + num(hand.cx + 9) + ' ' + (hand.b + 4) + 'A9 9 0 0 1 ' + num(hand.cx - 9) + ' ' + (hand.b + 4), 'c-3');
    d.head([hand.cx - 9, hand.b + 9], [hand.cx - 9, hand.b + 3], 'c-3');
    var tx = Math.max(hand.r + 50, 146);
    d.text(tx, 52, t.beforeT, 'n', { max: X1 - tx });
    d.text(tx, 69, t.beforeS[0], 'b');
    d.text(tx, 83, t.beforeS[1], 'b');
    d.delta(116, 146);

    d.text(X0, 169, t.after, 'm', { c: 't-a' });
    var gate = d.node(40, 178, 24, t.gate, { w: 240, s: 'acc' });
    var book = d.rect(40, 214, 240, 48, 'sch-b');
    d.path([[CX, gate.b], [CX, book.y]], 'c-a', true);
    d.text(50, 227 + TYPE.m.dy, t.books, 'm');
    d.row(236, 20, t.steps, { x0: 48, x1: 272, gap: 6, s: 'soft' });
    var ven = d.rect(40, 272, 240, 30, 'sch-b');
    var wa = d.nodeW(t.dev[0], { pad: 7 });
    var wh = d.nodeW(t.dev[1], { pad: 7 });
    var da = d.node(CX - (wa + 8 + wh) / 2, ven.y + 5, 20, t.dev[0], { pad: 7, s: 'soft' });
    d.node(da.r + 8, ven.y + 5, 20, t.dev[1], { pad: 7, s: 'soft' });
    d.path([[CX, book.b], [CX, ven.y]], 'c-a', true);
    d.tagOn(gate, k[0], true);
    d.tagOn(book, k[2], true);
    d.tagOn(ven, k[1], true);
    d.results(326, t.res, ven.b);
  }

  /* ------------------------------------------------- 3 · Virtual network lab */
  function labSituation(d, t, k) {
    d.text(X0, 21, t.lane, 'm');
    var a1 = d.node(X0, 30, 26, t.as[0], { s: 'dash' });
    var a2 = d.node(X1, 30, 26, t.as[1], { s: 'dash', a: 'r' });
    var a3 = d.node(CX, 64, 26, t.as[2], { s: 'dash', a: 'c' });
    /* The assumptions pass the gap on both sides and arrive unchecked. */
    d.path([[a1.cx, a1.b], [a1.cx, 106]], 'c-3 d');
    d.path([[a2.cx, a2.b], [a2.cx, 106]], 'c-3 d');
    d.path([[a3.cx, a3.b], [a3.cx, 106]], 'c-3 d');
    d.path([[28, 244], [28, 106], [292, 106], [292, 244]], 'c-3 d', 'both');

    var gap = d.rect(58, 126, 204, 94, 'sch-b s-dash');
    d.text(CX, 151, t.gap, 'm', { a: 'middle', c: 't-1' });
    d.text(CX, 177, t.gapA, 'b', { a: 'middle', max: 192 });
    d.text(CX, 193, t.gapB, 'b', { a: 'middle', max: 192 });
    d.tagOn(gap, k[1], false, true);
    d.tagOn(gap, k[2]);

    var prod = d.node(X0, 244, 40, t.prod, { w: 296, sub: t.prodS });
    var impl = d.node(X0, 320, 26, t.impl, { s: 'dash' });
    d.path([[impl.cx, impl.y], [impl.cx, prod.b]], 'c-3 d', true);
    d.tag(CX, prod.y, k[0]);
    d.tagOn(impl, k[3]);
    d.rule(378);
    d.text(X0, 395 + TYPE.b.dy, t.foot, 'b', { max: X1 - X0 });
  }

  function labDecision(d, t, k) {
    d.text(X0, 21, t.lane, 'm');
    d.row(30, 26, t.out, { s: 'dash', fill: false });
    d.text(X0, 70 + TYPE.m.dy, t.stay, 'm');

    /* The boundary: two lines, one gate. Only what was chosen passes. */
    var by = 96;
    [[X0, 146], [174, X1]].forEach(function (seg) {
      d.path([[seg[0], by - 2], [seg[1], by - 2]], 'c-a');
      d.path([[seg[0], by + 2], [seg[1], by + 2]], 'c-a');
    });
    d.path([[146, by - 7], [146, by + 7]], 'c-a');
    d.path([[174, by - 7], [174, by + 7]], 'c-a');
    d.text(X1, by - 10 + TYPE.m.dy, t.border, 'm', { a: 'end', c: 't-a' });
    d.path([[CX, 66], [CX, 126]], 'c-a', true);
    d.text(182, 112 + TYPE.b.dy, t.pass, 'b', { max: X1 - 182 });

    d.rect(X0, 126, 296, 182, 'sch-b s-acc');
    d.text(24, 147, t.lab, 'h', { c: 't-a' });
    d.text(296, 147 - 4.2 + TYPE.m.dy, t.tools, 'm', { a: 'end', c: 't-a' });
    /* Generic nodes on purpose: the lab carries no real names. */
    var cores = [[124, 180], [196, 180]];
    var edge = [[76, 228], [132, 228], [188, 228], [244, 228]];
    d.path([cores[0], cores[1]], 'c-2');
    [[0, 0], [1, 0], [1, 1], [2, 0], [2, 1], [3, 1]].forEach(function (l) { d.path([edge[l[0]], cores[l[1]]], 'c-2'); });
    cores.forEach(function (p) { d.rect(p[0] - 10, p[1] - 10, 20, 20, 'sch-b'); });
    edge.forEach(function (p) { d.ring(p[0], p[1], 8, 'sch-b'); });
    var nw = measure(t.nodes, 'm');
    var nx = CX - (22 + 7 + nw) / 2;
    d.tag(nx + 11, 252, k[1], true);
    d.text(nx + 29, 252 + TYPE.m.dy, t.nodes, 'm');
    var tests = d.row(268, 26, t.tests, { x0: 24, x1: 296, gap: 6 });

    var tw = measure(t.repeat, 'n');
    var lx = CX - (20 + 9 + tw) / 2;
    d.raw('M' + num(lx + 18.5) + ' 338A8.5 8.5 0 1 1 ' + num(lx + 10) + ' 329.5', 'c-a');
    d.head([lx + 5, 329.5], [lx + 11, 329.5], 'c-a');
    d.text(lx + 29, 338 + TYPE.n.dy, t.repeat, 'n');

    d.tag(CX, by, k[0], true);
    d.tag(42, by, k[3], true);
    d.tagOn(tests[2], k[2], true);
    d.rule(378);
    d.text(X0, 395 + TYPE.m.dy, t.foot, 'm', { max: X1 - X0 });
  }

  function labOutcome(d, t, k) {
    d.text(X0, 21, t.before, 'm');
    var as = d.node(X0, 32, 22, t.assume, { s: 'dash', pad: 7 });
    var pr = d.node(X0, 74, 22, t.near, { pad: 7 });
    d.path([[X0 + 24, as.b], [X0 + 24, pr.y]], 'c-3 d', true);
    var tx = Math.max(as.r, pr.r) + 16;
    d.text(tx, 54, t.beforeT, 'n', { max: X1 - tx });
    d.text(tx, 71, t.beforeS, 'b', { max: X1 - tx });
    d.delta(116, 146);

    d.text(X0, 169, t.after, 'm', { c: 't-a' });
    var q = d.node(X0, 180, 26, t.q);
    var lab = d.node(X1, 180, 26, t.lab, { a: 'r', s: 'acc' });
    d.path([[q.r, q.cy], [lab.x, lab.cy]], 'c-a', true);
    var doc = d.node(40, 228, 26, t.doc);
    var tst = d.node(280, 228, 26, t.tst, { a: 'r' });
    d.path([[doc.r, doc.cy], [tst.x, tst.cy]], 'c-a', 'both');
    d.path([[lab.cx, lab.b], [lab.cx, tst.y]], 'c-a', true);
    var know = d.node(40, 276, 26, t.know, { w: 240 });
    d.path([[doc.cx, doc.b], [doc.cx, know.y]], 'c-a', true);
    d.path([[tst.cx, tst.b], [tst.cx, know.y]], 'c-a', true);
    d.tagOn(q, k[0], true);
    d.tagOn(doc, k[1], true);
    d.tag(CX, know.y, k[2], true);
    d.results(326, t.res, know.b);
  }

  var DRAW = {
    'network-source-of-truth-idoit': { situation: nsotSituation, decision: nsotDecision, outcome: nsotOutcome },
    'network-automation-ansible': { situation: ansibleSituation, decision: ansibleDecision, outcome: ansibleOutcome },
    'virtual-network-lab': { situation: labSituation, decision: labDecision, outcome: labOutcome }
  };

  /* ----------------------------------------------------------------- copy */
  /* `alt` is the text alternative of the drawing; every other entry is a label in it. */
  var COPY = {
    de: {
      'network-source-of-truth-idoit': {
        situation: {
          alt: 'Schema der Ausgangslage: Vier getrennte Quellen – Systeme, Exporte, Listen und Betriebsnotizen – enden ohne gemeinsame Verbindung, die Datenqualität ist uneinheitlich. Eine zentrale Sicht auf Geräte, Beziehungen, Verantwortlichkeiten und Metadaten fehlt; Betrieb, Dokumentation und Automatisierung sind nur gestrichelt angebunden.',
          lane: 'Quellen · Pflegekontexte',
          src: ['Systeme', 'Exporte', 'Listen', 'Betriebsnotizen'],
          drift: 'uneinheitliche Datenqualität',
          hole: 'Zentrale Sicht fehlt',
          holeA: 'Geräte · Beziehungen',
          holeB: 'Verantwortlichkeiten · Metadaten',
          use: ['Betrieb', 'Dokumentation', 'Automatisierung'],
          foot: 'Abstrahierte Darstellung'
        },
        decision: {
          alt: 'Schema des Zielbilds: Sortierte Quellen und Datenverantwortung laufen über Pflege- und Validierungsregeln in i-doit als Network Source of Truth mit Objekten, Feldern und Beziehungen. Eine REST-Schnittstelle versorgt Dokumentation und Betrieb; die Automatisierung ist bewusst nachgelagert.',
          inp: ['Sortierte Quellen', 'Datenverantwortung'],
          gate: 'Pflege- und Validierungsregeln',
          core: 'i-doit · Network Source of Truth',
          cells: ['Objekte', 'Felder', 'Beziehungen'],
          traits: 'Lesbar · pflegbar · nutzbar',
          rest: 'REST-Schnittstelle',
          use: ['Dokumentation', 'Betrieb', 'Automatisierung'],
          later: 'Nachgelagert',
          foot: 'Erst die Daten, dann die Abläufe'
        },
        outcome: {
          alt: 'Schema Vorher und Nachher: Vorher verteilte Quellen ohne zentrale Sicht. Nachher tragen Ownership und Pflegeprozesse i-doit als Network Source of Truth, mit dem Datenmodell im Kern. Ergebnis: Netzwerkdaten nachvollziehbarer, fachliche Verantwortung klarer, technische Annahmen besser prüfbar.',
          before: 'Vorher',
          beforeT: 'Verteilte Quellen',
          beforeS: 'keine zentrale Sicht',
          after: 'Nachher',
          own: 'Ownership',
          care: 'Pflegeprozesse',
          core: 'i-doit · Network Source of Truth',
          model: 'Datenmodell',
          res: ['Netzwerkdaten nachvollziehbarer', 'Fachliche Verantwortung klarer', 'Technische Annahmen besser prüfbar']
        }
      },
      'network-automation-ansible': {
        situation: {
          alt: 'Schema der Ausgangslage: Manuelle Änderungen und Abfragen gehen von Hand an Netzwerkgeräte von Aruba und HPE/H3C – fehleranfällig, schwer vergleichbar und nur begrenzt nachvollziehbar. Von den Geräten aus reicht die Wirkung in Ringen zu abhängigen Systemen: Eine Änderung kann viele treffen.',
          lane: 'Manuell · wiederkehrend',
          inv: 'Inventardaten',
          man: 'Manuelle Änderungen & Abfragen',
          risk: ['fehleranfällig', 'schwer vergleichbar', 'begrenzt nachvollziehbar'],
          dev: ['Aruba', 'HPE/H3C'],
          devices: 'Netzwerkgeräte',
          dep: 'Abhängige Systeme',
          depA: 'Eine Änderung kann',
          depB: 'viele treffen',
          foot: 'Netzwerkgeräte verhalten sich anders als Server.'
        },
        decision: {
          alt: 'Schema des Zielbilds: Validierte Inventardaten und kleine Playbooks aus Git und YAML laufen in eine Vorabprüfung von Eingaben und erwarteten Zuständen. Danach trennt eine klare Grenze Abfrage und Änderung. Ansible und REST führen aus, die Herstellerunterschiede von Aruba und HPE/H3C sind berücksichtigt, am Ende steht ein dokumentiertes, nachvollziehbares Ergebnis.',
          inp: ['Validierte Inventardaten', 'Kleine Playbooks'],
          inpS: ['Plausibel vor Nutzung', 'Git · YAML'],
          gate: 'Vorabprüfung',
          gateS: 'Eingaben · erwartete Zustände',
          lanes: ['Abfrage', 'Änderung'],
          laneS: ['Informationserhebung', 'Klein · prüfbar'],
          border: 'Klare Grenze',
          engine: 'Ansible · REST',
          vendor: 'Hersteller',
          dev: ['Aruba', 'HPE/H3C'],
          result: 'Dokumentiertes Ergebnis',
          resultS: 'Nachvollziehbar im Betrieb',
          foot: 'Kleine Schritte · lesbar · nachvollziehbar'
        },
        outcome: {
          alt: 'Schema Vorher und Nachher: Vorher manuelle Wiederholung, fehleranfällig und schwer vergleichbar. Nachher validierte Eingaben und Zustände, kleine, klar benannte Playbooks für Abfrage, Prüfung und Änderung sowie berücksichtigte Herstellerunterschiede. Ergebnis: Abläufe stärker standardisiert, manuelle Wiederholung reduziert, Änderungen dokumentiert und prüfbar.',
          before: 'Vorher',
          hand: 'von Hand',
          beforeT: 'Manuelle Wiederholung',
          beforeS: ['fehleranfällig,', 'schwer vergleichbar'],
          after: 'Nachher',
          gate: 'Eingaben & Zustände validiert',
          books: 'Kleine, benannte Playbooks',
          steps: ['Abfrage', 'Prüfung', 'Änderung'],
          dev: ['Aruba', 'HPE/H3C'],
          res: ['Abläufe stärker standardisiert', 'Manuelle Wiederholung reduziert', 'Änderungen dokumentiert und prüfbar']
        }
      },
      'virtual-network-lab': {
        situation: {
          alt: 'Schema der Ausgangslage: Annahmen zu Verhalten, Abhängigkeiten und Automatisierung laufen an einer Lücke vorbei – ein kontrollierter Raum für Tests fehlt – direkt in die produktionsnahe Umgebung und werden erst dort sichtbar. Implizites Einzelwissen fließt zusätzlich ein.',
          lane: 'Annahmen',
          as: ['Verhalten', 'Abhängigkeiten', 'Automatisierungsannahmen'],
          gap: 'Lücke',
          gapA: 'Kontrollierter Raum',
          gapB: 'für Tests fehlt',
          prod: 'Produktionsnahe Umgebung',
          prodS: 'Erst hier sichtbar',
          impl: 'Implizites Einzelwissen',
          foot: 'Risikobewusste Vorbereitung fällt schwer.'
        },
        decision: {
          alt: 'Schema des Zielbilds: Eine Abstraktionsgrenze trennt die produktive Umgebung vom virtuellen Lab. Netzpläne, Gerätenamen und Gerätezustände bleiben außen; nur relevante Szenarien passieren die Grenze. Im Lab auf EVE-NG und GNS3 stehen abstrahierte Knoten, verbunden mit Dokumentation, Tests und Automatisierung – für wiederholbare Experimente.',
          lane: 'Produktive Umgebung',
          out: ['Netzpläne', 'Gerätenamen', 'Gerätezustände'],
          stay: 'Bleiben außen',
          border: 'Abstraktionsgrenze',
          pass: 'nur relevante Szenarien',
          lab: 'Virtuelles Lab',
          tools: 'EVE-NG · GNS3',
          nodes: 'Abstrahierte Knoten',
          tests: ['Dokumentation', 'Tests', 'Automatisierung'],
          repeat: 'Wiederholbare Experimente',
          foot: 'Genug Realismus, keine sensiblen Details'
        },
        outcome: {
          alt: 'Schema Vorher und Nachher: Vorher waren Annahmen schwer testbar und erst produktionsnah sichtbar. Nachher führen die richtigen Fragen ins virtuelle Lab, Dokumentation und testbare Annahmen greifen ineinander, Betriebswissen wird sichtbar. Ergebnis: Diskussionen konkreter, Annahmen testbarer, Betriebswissen expliziter.',
          before: 'Vorher',
          assume: 'Annahme',
          near: 'produktionsnah',
          beforeT: 'Annahmen schwer testbar',
          beforeS: 'erst produktionsnah sichtbar',
          after: 'Nachher',
          q: 'Richtige Fragen',
          lab: 'Virtuelles Lab',
          doc: 'Dokumentation',
          tst: 'Testbare Annahmen',
          know: 'Betriebswissen sichtbar',
          res: ['Technische Diskussionen konkreter', 'Annahmen testbarer', 'Betriebswissen expliziter']
        }
      }
    },
    en: {
      'network-source-of-truth-idoit': {
        situation: {
          alt: 'Schematic of the starting point: four separate sources – systems, exports, lists and operational notes – end without a shared connection, and data quality is inconsistent. A central view of devices, relationships, responsibilities and metadata is missing; operations, documentation and automation are attached by dashed lines only.',
          lane: 'Sources · maintenance contexts',
          src: ['Systems', 'Exports', 'Lists', 'Operational notes'],
          drift: 'inconsistent data quality',
          hole: 'Central view missing',
          holeA: 'Devices · relationships',
          holeB: 'Responsibilities · metadata',
          use: ['Operations', 'Documentation', 'Automation'],
          foot: 'Abstracted depiction'
        },
        decision: {
          alt: 'Schematic of the target design: sorted sources and data ownership pass through maintenance and validation rules into i-doit as the Network Source of Truth with objects, fields and relationships. A REST interface feeds documentation and operations; automation is deliberately downstream.',
          inp: ['Sorted sources', 'Data ownership'],
          gate: 'Maintenance and validation rules',
          core: 'i-doit · Network Source of Truth',
          cells: ['Objects', 'Fields', 'Relationships'],
          traits: 'Readable · maintainable · usable',
          rest: 'REST interface',
          use: ['Documentation', 'Operations', 'Automation'],
          later: 'Downstream',
          foot: 'First the data, then the workflows'
        },
        outcome: {
          alt: 'Before and after schematic: before, scattered sources without a central view. After, ownership and maintenance workflows carry i-doit as the Network Source of Truth, with the data model at its core. Result: network data easier to reason about, ownership clearer, technical assumptions easier to validate.',
          before: 'Before',
          beforeT: 'Scattered sources',
          beforeS: 'no central view',
          after: 'After',
          own: 'Ownership',
          care: 'Maintenance workflows',
          core: 'i-doit · Network Source of Truth',
          model: 'Data model',
          res: ['Network data easier to reason about', 'Ownership clearer', 'Technical assumptions easier to validate']
        }
      },
      'network-automation-ansible': {
        situation: {
          alt: 'Schematic of the starting point: manual changes and queries reach Aruba and HPE/H3C network devices by hand – error-prone, difficult to compare and only partly traceable. From the devices, the effect spreads in rings to dependent systems: one change can affect many.',
          lane: 'Manual · recurring',
          inv: 'Inventory data',
          man: 'Manual changes & queries',
          risk: ['error-prone', 'difficult to compare', 'only partly traceable'],
          dev: ['Aruba', 'HPE/H3C'],
          devices: 'Network devices',
          dep: 'Dependent systems',
          depA: 'One change can',
          depB: 'affect many',
          foot: 'Network devices behave differently from servers.'
        },
        decision: {
          alt: 'Schematic of the target design: validated inventory data and small playbooks from Git and YAML enter a pre-check of inputs and expected states. A clear boundary then separates query and change. Ansible and REST execute, the vendor differences of Aruba and HPE/H3C are accounted for, and the flow ends in a documented, traceable result.',
          inp: ['Validated inventory data', 'Small playbooks'],
          inpS: ['Plausible before use', 'Git · YAML'],
          gate: 'Pre-check',
          gateS: 'Inputs · expected states',
          lanes: ['Query', 'Change'],
          laneS: ['Information gathering', 'Small · verifiable'],
          border: 'Clear boundary',
          engine: 'Ansible · REST',
          vendor: 'Vendor',
          dev: ['Aruba', 'HPE/H3C'],
          result: 'Documented result',
          resultS: 'Traceable in operations',
          foot: 'Small steps · readable · traceable'
        },
        outcome: {
          alt: 'Before and after schematic: before, manual repetition, error-prone and difficult to compare. After, validated inputs and states, small, clearly named playbooks for query, validation and change, and vendor differences accounted for. Result: workflows more standardized, manual repetition reduced, changes documented and verifiable.',
          before: 'Before',
          hand: 'by hand',
          beforeT: 'Manual repetition',
          beforeS: ['error-prone,', 'difficult to compare'],
          after: 'After',
          gate: 'Inputs & states validated',
          books: 'Small, named playbooks',
          steps: ['Query', 'Validation', 'Change'],
          dev: ['Aruba', 'HPE/H3C'],
          res: ['Workflows more standardized', 'Manual repetition reduced', 'Changes documented and verifiable']
        }
      },
      'virtual-network-lab': {
        situation: {
          alt: 'Schematic of the starting point: assumptions about behavior, dependencies and automation bypass a gap – a controlled space for tests is missing – and go straight into the production-like environment, where they first become visible. Implicit individual knowledge feeds in as well.',
          lane: 'Assumptions',
          as: ['Behavior', 'Dependencies', 'Automation assumptions'],
          gap: 'Gap',
          gapA: 'A controlled space',
          gapB: 'for tests is missing',
          prod: 'Production-like environment',
          prodS: 'Only visible here',
          impl: 'Implicit individual knowledge',
          foot: 'Risk-aware preparation is difficult.'
        },
        decision: {
          alt: 'Schematic of the target design: an abstraction boundary separates the production environment from the virtual lab. Network diagrams, device names and device states stay outside; only relevant scenarios pass the boundary. Inside the lab on EVE-NG and GNS3 sit abstracted nodes, tied to documentation, tests and automation – for repeatable experiments.',
          lane: 'Production environment',
          out: ['Network diagrams', 'Device names', 'Device states'],
          stay: 'Stay outside',
          border: 'Abstraction boundary',
          pass: 'relevant scenarios only',
          lab: 'Virtual lab',
          tools: 'EVE-NG · GNS3',
          nodes: 'Abstracted nodes',
          tests: ['Documentation', 'Tests', 'Automation'],
          repeat: 'Repeatable experiments',
          foot: 'Enough realism, no sensitive details'
        },
        outcome: {
          alt: 'Before and after schematic: before, assumptions were hard to test and only visible in production-like settings. After, the right questions lead into the virtual lab, documentation and testable assumptions work together, and operational knowledge becomes visible. Result: discussions more concrete, assumptions more testable, operational knowledge more explicit.',
          before: 'Before',
          assume: 'Assumption',
          near: 'production-like',
          beforeT: 'Assumptions hard to test',
          beforeS: 'only visible in production-like setups',
          after: 'After',
          q: 'The right questions',
          lab: 'Virtual lab',
          doc: 'Documentation',
          tst: 'Testable assumptions',
          know: 'Operational knowledge visible',
          res: ['Technical discussions more concrete', 'Assumptions more testable', 'Operational knowledge more explicit']
        }
      }
    }
  };

  /*
   * Returns the drawing as an <svg> string, or '' when there is none.
   * `keys` are the tags of the list items the drawing points at, in list order.
   */
  function svg(slug, phase, locale, keys) {
    var draw = DRAW[slug] && DRAW[slug][phase];
    var copy = COPY[locale] && COPY[locale][slug] && COPY[locale][slug][phase];
    if (!draw || !copy) return '';
    var d = new Draw();
    d.frame();
    draw(d, copy, keys || []);
    return '<svg class="sch" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(copy.alt) + '" focusable="false">' + d.o.join('') + '</svg>';
  }

  window.TS_SCHEMATICS = { svg: svg };
})();
