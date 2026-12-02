/* ==========================================================================
 * V5 schematic — the live system schematic of the sandbox
 *
 * One inline SVG per flow: seven cells in stage order, drawn from the wording
 * in V5.model.sims[].scene. The Sim owns the run; it pushes its state in
 * through update() and progress(), and nothing in here keeps time.
 *
 * The cells have a fixed size and flow into 7, 4 or 2 columns depending on
 * the width of the canvas, so the labels stay readable on a phone.
 * Colours come from CSS: every state is an attribute, never an inline style.
 *
 * Loaded as a classic deferred script, so it also runs from file://.
 * ======================================================================== */
(function () {
  'use strict';

  var V5 = (window.V5 = window.V5 || {});

  // Cell box, gap between rows, outer padding (SVG units). The gap between
  // cells depends on the column count, see _render().
  var CW = 152, CH = 186, ROW = 30, PAD = 8;

  function esc(value) { return V5.esc(value); }

  function fill(template, vars) {
    return template.replace(/\{(\w+)\}/g, function (all, key) { return vars[key] != null ? vars[key] : all; });
  }

  /* ---- SVG primitives --------------------------------------------------
   * `fit` is the width a label may take; _fit() condenses longer labels so
   * a different font or language can never run out of its box. */
  function T(x, y, text, cls, fit, anchor) {
    return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') +
      (fit ? ' data-fit="' + fit + '"' : '') + '>' + esc(text) + '</text>';
  }
  function R(x, y, w, h, cls, rx) {
    return '<rect class="' + cls + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '"/>';
  }
  function P(d, cls) { return '<path class="' + cls + '" d="' + d + '"/>'; }
  function O(cx, cy, r, cls) { return '<circle class="' + cls + '" cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>'; }
  function chip(x, y, w, text, mono, boxClass) {
    return R(x, y, w, 20, 'sc-ln' + (boxClass ? ' ' + boxClass : ''), 4) +
      T(x + w / 2, y + 13.6, text, mono ? 'sc-t sc-mono' : 'sc-t', w - 10, 'middle');
  }
  // A page with a folded corner; `steps` adds tick boxes in front of the lines.
  function page(x, y, steps) {
    var lines = '';
    for (var k = 0; k < 3; k++) {
      var ly = y + 30 + k * 11;
      lines += steps
        ? R(x + 8, ly - 3, 6, 6, 'sc-acc', 1.5) + P('M' + (x + 19) + ' ' + ly + 'h' + [28, 22, 26][k], 'sc-ln')
        : P('M' + (x + 9) + ' ' + ly + 'h' + [38, 38, 26][k], 'sc-ln');
    }
    return P('M' + x + ' ' + y + 'h40l16 16v54h-56z', 'sc-ln') + P('M' + (x + 40) + ' ' + y + 'v16h16', 'sc-ln') + lines;
  }
  // One stage that touches the network devices: what it does, in which direction.
  function deviceStage(top, op, up, strip, mono) {
    return chip(10, 64, 132, top) +
      P(up ? 'M34 128V92m-4 5l4-5 4 5' : 'M34 90v36m-4-5l4 5 4-5', 'sc-acc') +
      T(46, 113, op, 'sc-t sc-mono sc-acct', 90) +
      R(10, 132, 132, 36, 'sc-ln', 5) +
      R(17, 140, 24, 8, 'sc-ln', 2) + P('M21.5 144h.01M25.5 144h.01M29.5 144h.01M33.5 144h.01', 'sc-dots') +
      R(17, 152, 24, 8, 'sc-ln', 2) + P('M21.5 156h.01M25.5 156h.01M29.5 156h.01M33.5 156h.01', 'sc-dots') +
      T(48, 153.6, strip, mono ? 'sc-t sc-mono' : 'sc-t', 88);
  }

  /* ---- Cell bodies: seven drawings per scene ----------------------------
   * Coordinates are local to a 152 × 186 cell; a body uses x 10…142 and
   * y 60…170. `p` is scene.parts, `l` localizes a value, `t` reads a UI
   * string. The gate cell is
   * drawn by gate() for every scene, so its slot stays empty here. */
  var BODIES = {
    nsot: function (p, l) {
      return [
        // 01 scattered sources: loose chips with stubs that lead nowhere
        chip(10, 64, 78, l(p.sources[0]), false, 'sc-dash') + chip(58, 96, 84, l(p.sources[1]), false, 'sc-dash') +
          chip(10, 128, 122, l(p.sources[2]), false, 'sc-dash') + P('M88 74h14M58 106H44M132 138h8', 'sc-ln sc-dash'),
        // 02 sorted: every kind of information gets its own row
        p.bins.map(function (bin, k) {
          var y = 62 + k * 27;
          return R(10, y, 132, 21, 'sc-ln', 4) + R(17, y + 6.5, 8, 8, 'sc-accf', 1.5) + T(32, y + 14.4, l(bin), 'sc-t', 104);
        }).join(''),
        // 03 objects and their relationships
        R(10, 64, 60, 22, 'sc-ln', 4) + T(40, 78.6, l(p.object), 'sc-t', 50, 'middle') +
          R(84, 64, 58, 22, 'sc-ln', 4) + T(113, 78.6, l(p.object), 'sc-t', 48, 'middle') +
          R(84, 142, 58, 22, 'sc-ln', 4) + T(113, 156.6, l(p.object), 'sc-t', 48, 'middle') +
          P('M70 75h14M40 86v67h44', 'sc-acc') + P('M40 112l5 5-5 5-5-5z', 'sc-accf') +
          T(52, 120.5, l(p.relation), 'sc-t sc-acct', 88),
        '',
        // 05 i-doit as the store: data model, maintenance process, interfaces
        '<ellipse class="sc-ln" cx="76" cy="70" rx="54" ry="8"/>' + P('M22 70v90a54 8 0 0 0 108 0V70', 'sc-ln') +
          P('M22 100a54 8 0 0 0 108 0M22 130a54 8 0 0 0 108 0', 'sc-ln') +
          T(76, 96, l(p.store[0]), 'sc-t', 96, 'middle') + T(76, 126, l(p.store[1]), 'sc-t', 96, 'middle') +
          T(76, 156, l(p.store[2]), 'sc-t', 96, 'middle'),
        // 06 automation builds on the store: interfaces first, then the steps
        chip(10, 66, 132, p.tools[0], true) + P('M76 86v14', 'sc-acc') + chip(10, 100, 132, p.tools[1], true) +
          [0, 1, 2].map(function (k) {
            var y = 136 + k * 12;
            return R(10, y, 7, 7, 'sc-acc', 1.5) + P('M24 ' + (y + 3.5) + 'h' + [96, 70, 84][k], 'sc-ln');
          }).join(''),
        // 07 what the data is good for once it holds
        P('M22 84v16M22 116v16', 'sc-ln') + p.uses.map(function (use, k) {
          var y = 76 + k * 32;
          return O(22, y, 8, 'sc-acc') + P('M18 ' + (y + 0.3) + 'l2.8 2.8 5-5.6', 'sc-acc sc-if-done') + T(38, y + 3.6, l(use), 'sc-t', 102);
        }).join('')
      ];
    },

    ansible: function (p, l) {
      return [
        // 01 the recurring task and what it is fed with
        T(10, 70, l(p.taskRow), 'sc-cap') + chip(10, 75, 62, l(p.tasks[0])) + chip(76, 75, 66, l(p.tasks[1])) +
          T(10, 115, l(p.inputRow), 'sc-cap') + chip(10, 120, 132, l(p.inputs[0])) + chip(10, 144, 132, l(p.inputs[1]), true),
        // 02 two lanes: what may be automated, what stays manual
        R(10, 62, 132, 48, 'sc-ln', 5) + T(18, 79, l(p.lanes[0].text), 'sc-t sc-small', 116) +
          P('M18 95h8m-3-3l3 3-3 3', 'sc-acc') + T(32, 98.5, l(p.lanes[0].to), 'sc-t sc-strong sc-acct', 102) +
          R(10, 118, 132, 48, 'sc-ln sc-dash', 5) + T(18, 135, l(p.lanes[1].text), 'sc-t sc-small', 116) +
          P('M18 151h8m-3-3l3 3-3 3', 'sc-ln') + T(32, 154.5, l(p.lanes[1].to), 'sc-t sc-soft', 102),
        '',
        // 04–06 read, change, verify: the only stages that touch devices
        deviceStage(l(p.subs[0]), l(p.ops[0]), true, l(p.devices), false),
        deviceStage(l(p.subs[1]), l(p.ops[1]), false, p.vendors, true),
        deviceStage(l(p.subs[2]), l(p.ops[2]), true, l(p.devices), false),
        // 07 the change as a record that can be checked
        page(48, 62, false) + O(100, 124, 10, 'sc-acc sc-cover') + P('M95.4 124.3l3 3 5.6-6.3', 'sc-acc sc-if-done') +
          chip(10, 146, 132, l(p.subs[3]))
      ];
    },

    lab: function (p, l, t) {
      return [
        // 01 what the lab is asked: one question is picked
        p.asks.map(function (ask, k) {
          var y = 62 + k * 30, on = k === 0;
          return R(10, y, 132, 24, on ? 'sc-acc' : 'sc-ln', 5) + O(23, y + 12, 5.5, on ? 'sc-acc' : 'sc-ln') +
            (on ? O(23, y + 12, 2.6, 'sc-accf') : '') + T(35, y + 15.6, l(ask), on ? 'sc-t sc-strong' : 'sc-t', 102);
        }).join(''),
        // 02 production stays locked out above the boundary; below it only the abstraction
        '<g class="sc-prod">' + R(10, 58, 132, 76, 'sc-prod-box', 5) +
          R(18, 69, 12, 9.5, 'sc-prod-lock', 2) + P('M20.5 69v-3a3.5 3.5 0 0 1 7 0v3', 'sc-prod-lock') +
          T(36, 77.6, l(p.production), 'sc-t sc-strong', 100) +
          T(18, 91.6, l(p.outside), 'sc-t sc-soft sc-prod-out', 116) +
          T(18, 91.6, t('scUntouched'), 'sc-t sc-strong sc-prod-safe', 116) +
          p.locked.map(function (item, k) {
            var y = 101 + k * 11;
            return P('M19 ' + y + 'l4 4m0-4l-4 4', 'sc-ln') + T(28, y + 4.8, l(item), 'sc-t sc-small', 108);
          }).join('') + '</g>' +
          T(76, 148, l(p.boundary), 'sc-cap', 130, 'middle') + P('M10 155h132', 'sc-bound') +
          O(52, 165, 4, 'sc-acc') + O(76, 165, 4, 'sc-acc') + O(100, 165, 4, 'sc-acc') + P('M56 165h16M80 165h16', 'sc-acc'),
        // 03 the virtual lab: tools in place, slots still empty
        R(10, 60, 132, 110, 'sc-ln sc-dash', 6) + T(18, 77.6, l(p.lab), 'sc-t sc-strong', 116) +
          chip(18, 86, 54, p.tools[0], true) + chip(80, 86, 54, p.tools[1], true) +
          R(24, 122, 24, 24, 'sc-ln sc-dash', 4) + R(64, 122, 24, 24, 'sc-ln sc-dash', 4) + R(104, 122, 24, 24, 'sc-ln sc-dash', 4) +
          P('M36 130v8M32 134h8M76 130v8M72 134h8M116 130v8M112 134h8', 'sc-acc'),
        // 04 building blocks combined into an abstract topology
        R(48, 60, 56, 20, 'sc-ln', 4) + T(76, 73.8, p.core, 'sc-t sc-mono', 46, 'middle') +
          R(10, 96, 60, 20, 'sc-ln', 4) + T(40, 109.8, p.dist[0], 'sc-t sc-mono', 50, 'middle') +
          R(82, 96, 60, 20, 'sc-ln', 4) + T(112, 109.8, p.dist[1], 'sc-t sc-mono', 50, 'middle') +
          P('M62 80L40 96M90 80l22 16M70 106h12', 'sc-acc') +
          P('M40 116L26 134M40 116l14 18M112 116L98 134M112 116l14 18', 'sc-ln') +
          R(20, 134, 12, 12, 'sc-ln', 2) + R(48, 134, 12, 12, 'sc-ln', 2) + R(92, 134, 12, 12, 'sc-ln', 2) + R(120, 134, 12, 12, 'sc-ln', 2) +
          T(76, 164, l(p.segments), 'sc-t sc-soft', 120, 'middle'),
        '',
        // 06 documentation and test steps side by side
        page(48, 60, true) + chip(10, 146, 132, l(p.docs)),
        // 07 the change, prepared and tested before it becomes one
        R(40, 62, 72, 72, 'sc-ln', 6) + P('M40 78h72', 'sc-ln') + P('M48 70h20', 'sc-acc') +
          O(76, 106, 14, 'sc-acc') + P('M69.5 106.4l4.4 4.4 8.4-9.4', 'sc-acc sc-if-done') +
          chip(10, 146, 132, l(p.prepared))
      ];
    }
  };

  /* The checkpoint. All four faces are in the DOM; data-gate on the cell
   * picks one: idle, armed (fault switched on), halt (guardrail holds),
   * pass (cleared). `flag` is the item held back, `back` where it returns,
   * `safe` an inline protection badge when the protected zone is upstream. */
  function gate(t, flag, back, safe) {
    var flagY = safe ? 121 : 136;
    var shield = safe
      ? P('M76 58l24 8v19c0 15-10 25-24 30-14-5-24-15-24-30V66z', 'sc-shield') +
        P('M66 81h20M66 91h20', 'sc-g sc-g-idle sc-shield-mark') +
        P('M65 87l8 8 15-17', 'sc-g sc-g-pass sc-shield-mark') +
        P('M76 74v17M76 98.5v.01', 'sc-g sc-g-armed sc-shield-mark') +
        R(64, 82.5, 24, 8.5, 'sc-g sc-g-halt sc-shield-bar', 2) +
        T(76, 134, t('kindGate'), 'sc-t sc-acct sc-g sc-g-idle', 128, 'middle') +
        T(76, 134, t('scCleared'), 'sc-t sc-strong sc-acct sc-g sc-g-pass', 128, 'middle')
      : P('M76 62l26 9v22c0 17-11 28-26 34-15-6-26-17-26-34V71z', 'sc-shield') +
        P('M66 88h20M66 98h20', 'sc-g sc-g-idle sc-shield-mark') +
        P('M65 94l8 8 15-17', 'sc-g sc-g-pass sc-shield-mark') +
        P('M76 80v19M76 106.5v.01', 'sc-g sc-g-armed sc-shield-mark') +
        R(63, 89.5, 26, 9, 'sc-g sc-g-halt sc-shield-bar', 2) +
        T(76, 149, t('kindGate'), 'sc-t sc-acct sc-g sc-g-idle', 128, 'middle') +
        T(76, 149, t('scCleared'), 'sc-t sc-strong sc-acct sc-g sc-g-pass', 128, 'middle');
    return shield +
      '<g class="sc-flag">' + R(10, flagY, 132, 19, 'sc-flag-box', 4) + T(76, flagY + 13, flag, 'sc-t sc-strong sc-flag-t', 122, 'middle') + '</g>' +
      '<g class="sc-stop">' + R(92, 56, 52, 17, 'sc-stop-box', 3) + T(118, 68.2, t('scStop'), 'sc-stop-t', 44, 'middle') + '</g>' +
      (safe ? '<g class="sc-gate-safe">' + R(10, 143, 132, 17, 'sc-tag-box', 8.5) +
        P('M20 147.2l3.6 1.2v2.7c0 2.2-1.5 3.7-3.6 4.4-2.1-.7-3.6-2.2-3.6-4.4v-2.7z', 'sc-tag-ico') +
        T(28, 154.9, safe, 'sc-tag-t', 108) + '</g>' : '') +
      (back ? '<g class="sc-back">' + P('M22 169H12m3.5-3.5L12 169l3.5 3.5', 'sc-back-arrow') + T(26, 172.2, back, 'sc-t sc-small sc-flag-t', 116) + '</g>' : '');
  }

  // Corner marks around the inspected cell, as on the hero stage.
  var MARK = 'M-5 7V-5H7M145 -5h12V7M157 179v12H145M7 191H-5V179';
  // State glyph in the top right corner: running, done, halted, not executed.
  var STATE = '<g class="sc-st">' + O(136, 15, 4, 'sc-st-active') +
    '<g class="sc-st-done">' + O(136, 15, 7, 'sc-st-ring') + P('M132.7 15.2l2.4 2.4 4.3-4.9', 'sc-st-ring') + '</g>' +
    '<g class="sc-st-halted">' + O(136, 15, 7, 'sc-st-disc') + P('M136 11.2v4.4M136 18.7v.01', 'sc-st-ink') + '</g>' +
    P('M131 15h10', 'sc-st-skipped') + '</g>';

  // Marks a cell the guardrail keeps untouched while the fault is on.
  function tag(t) {
    return '<g class="sc-tag">' + R(54, 7, 88, 17, 'sc-tag-box', 8.5) +
      P('M64 10.7l3.8 1.3v2.9c0 2.4-1.6 4-3.8 4.7-2.2-.7-3.8-2.3-3.8-4.7V12z', 'sc-tag-ico') +
      T(73, 18.9, t('scProtected'), 'sc-tag-t sc-tag-armed', 64) + T(73, 18.9, t('scUntouched'), 'sc-tag-t sc-tag-halt', 64) + '</g>';
  }

  /* opts: { sim, locale, t(key), onPick(index) }
   * host: the <figure> with [data-viz-hud], [data-viz-armed], [data-viz-canvas], [data-viz-cap]. */
  function Schematic(host, opts) {
    var self = this;
    this.host = host;
    this.opts = opts;
    this.el = {
      hud: host.querySelector('[data-viz-hud]'),
      armed: host.querySelector('[data-viz-armed]'),
      canvas: host.querySelector('[data-viz-canvas]'),
      cap: host.querySelector('[data-viz-cap]')
    };
    this.l = function (value) { return typeof value === 'string' ? value : value[opts.locale]; };
    this.gate = opts.sim.stages.map(function (stage) { return stage.id; }).indexOf(opts.sim.fault.at);
    this.cols = 0;
    this.view = { states: [], inspected: 0, fault: false, status: 'idle', idx: -1 };
    this.ac = new AbortController();

    this.el.canvas.addEventListener('click', function (event) {
      var cell = event.target.closest('[data-cell]');
      if (cell && opts.onPick) opts.onPick(Number(cell.getAttribute('data-cell')));
    }, { signal: this.ac.signal });

    // The column count follows the canvas, not the viewport.
    if (typeof ResizeObserver === 'function') {
      this.ro = new ResizeObserver(function () { self._measure(); });
      this.ro.observe(this.el.canvas);
    } else {
      window.addEventListener('resize', function () { self._measure(); }, { signal: this.ac.signal });
    }
    this._measure();
  }

  Schematic.prototype._measure = function () {
    var width = this.el.canvas.clientWidth;
    var cols = !width ? (this.cols || 7) : width >= 1080 ? 7 : width >= 640 ? 4 : 2;
    if (cols === this.cols) return;
    this.cols = cols;
    this._render();
    this._apply();
  };

  Schematic.prototype._render = function () {
    var opts = this.opts, t = opts.t, l = this.l, scene = opts.sim.scene, stages = opts.sim.stages;
    var n = stages.length, cols = this.cols, strip = cols >= n, i;
    // Tighter horizontal gap for the 7-column strip keeps the viewBox near 1:1 on desktop.
    var GAP = cols >= 7 ? 14 : cols === 2 ? 18 : 22;

    // Cells run in reading order; slot n is the free one that holds the key.
    var pos = [];
    for (i = 0; i <= n; i++) pos.push({ x: PAD + (i % cols) * (CW + GAP), y: PAD + Math.floor(i / cols) * (CH + ROW) });
    var rows = strip ? 1 : Math.ceil((n + 1) / cols);
    var width = 2 * PAD + cols * CW + (cols - 1) * GAP;
    var height = strip ? PAD + CH + 36 : 2 * PAD + rows * CH + (rows - 1) * ROW;

    // Links: straight to the right inside a row, around the corner to the next row.
    var links = '';
    for (i = 0; i < n - 1; i++) {
      var a = pos[i], b = pos[i + 1], wire, head, bar;
      if (a.y === b.y) {
        var y = a.y + CH / 2;
        wire = 'M' + (a.x + CW + 1) + ' ' + y + 'H' + (b.x - 6);
        head = 'M' + (b.x - 1) + ' ' + y + 'l-6-3.5v7z';
        bar = 'M' + (a.x + CW + GAP / 2) + ' ' + (y - 9) + 'v18';
      } else {
        var xa = a.x + CW / 2, xb = b.x + CW / 2, ya = a.y + CH;
        wire = 'M' + xa + ' ' + (ya + 2) + 'V' + (ya + ROW / 2) + 'H' + xb + 'V' + (b.y - 8);
        head = 'M' + xb + ' ' + (b.y - 2) + 'l-4-7h8z';
        bar = 'M' + (xa - 9) + ' ' + (ya + 8) + 'h18';
      }
      links += '<g class="sc-link" data-link="' + i + '" data-state="pending">' + P(wire, 'sc-wire') + P(head, 'sc-head') + P(bar, 'sc-bar') + '</g>';
    }

    var bodies = BODIES[scene.kind](scene.parts, l, t);
    var cells = '';
    for (i = 0; i < n; i++) {
      var isGate = i === this.gate, shielded = scene.shield.indexOf(i) >= 0;
      var name = l(scene.zones[i]).split('|');
      cells += '<g class="sc-cell' + (isGate ? ' sc-gate' : '') + (shielded ? ' sc-shielded' : '') + '" data-cell="' + i + '" data-state="pending"' +
        ' transform="translate(' + pos[i].x + ' ' + pos[i].y + ')"><title>' + esc(l(stages[i].label)) + '</title>' +
        R(0, 0, CW, CH, 'sc-box', 8) + P(MARK, 'sc-mark') +
        T(10, 19, '0' + (i + 1), 'sc-no') + STATE + (shielded ? tag(t) : '') +
        T(10, 37, name[0], 'sc-name', 132) + (name[1] ? T(10, 51, name[1], 'sc-name', 132) : '') +
        '<g class="sc-body">' + (isGate ? gate(t, l(scene.flag), scene.parts.back ? l(scene.parts.back) : '', scene.parts.safe ? l(scene.parts.safe) : '') : bodies[i]) + '</g>' +
        R(10, 177, 132, 2, 'sc-rail', 1) + R(10, 177, 132, 2, 'sc-prog', 1) + '</g>';
    }

    // Key: a strip under a single row, otherwise the free slot at the end.
    var key = [['idle', t('scKeyIdle')], ['active', t('stActive')], ['done', t('stDone')], ['gate', t('kindGate')], ['stop', t('scStop')], ['safe', t('scUntouched')]]
      .map(function (item, k) {
        var x = strip ? PAD + 2 + k * 150 : pos[n].x + 14, y = strip ? PAD + CH + 17 : pos[n].y + 22 + k * 25;
        return R(x, y, 16, 11, 'sc-key-s sc-key-' + item[0], 3) + T(x + 24, y + 9.4, item[1], 'sc-key-t', 110);
      }).join('');

    this.el.canvas.innerHTML = '<svg class="sc" data-cols="' + cols + '" viewBox="0 0 ' + width + ' ' + height + '" role="img" focusable="false">' +
      '<g class="sc-links">' + links + '</g><g class="sc-cells">' + cells + '</g><g class="sc-key">' + key + '</g></svg>';
    this.svg = this.el.canvas.firstElementChild;
    this.cells = Array.prototype.slice.call(this.svg.querySelectorAll('[data-cell]'));
    this.links = Array.prototype.slice.call(this.svg.querySelectorAll('[data-link]'));
    this._fit();
  };

  // Condenses every label that is wider than its box.
  Schematic.prototype._fit = function () {
    var nodes = this.svg.querySelectorAll('text[data-fit]');
    for (var i = 0; i < nodes.length; i++) {
      var max = Number(nodes[i].getAttribute('data-fit')), length = 0;
      try { length = nodes[i].getComputedTextLength(); } catch (error) { length = 0; }
      if (length > max) {
        nodes[i].setAttribute('textLength', max);
        nodes[i].setAttribute('lengthAdjust', 'spacingAndGlyphs');
      }
    }
  };

  /* view: { states[], inspected, fault, status, idx } — the Sim's run state. */
  Schematic.prototype.update = function (view) {
    this.view = { states: view.states.slice(), inspected: view.inspected, fault: view.fault, status: view.status, idx: view.idx };
    this._apply();
  };

  // Progress 0…1 of the running stage; the Sim skips this under reduced motion.
  Schematic.prototype.progress = function (index, value) {
    if (this.cells && this.cells[index]) this.cells[index].style.setProperty('--p', value);
  };

  // Keeps the active or halted cell in view unless the reader has scrolled away from the schematic.
  Schematic.prototype.focusCell = function (index, reduced) {
    if (!this.cells || !this.cells[index]) return;
    var padTop = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop || '72') + 8;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var prev = this.followed != null && this.followed !== index ? this.cells[this.followed] : null;
    if (prev) {
      var pr = prev.getBoundingClientRect();
      if (pr.bottom < padTop || pr.top > vh) return;
    }
    this.followed = index;
    var rect = this.cells[index].getBoundingClientRect();
    if (rect.top >= padTop && rect.bottom <= vh - 12) return;
    var whole = this.el.canvas.getBoundingClientRect().height <= vh - padTop - 12;
    var target = whole ? this.el.canvas : this.cells[index];
    try { target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: reduced ? 'instant' : 'smooth' }); }
    catch (e) { target.scrollIntoView(false); }
  };

  Schematic.prototype._apply = function () {
    if (!this.svg) return;
    var view = this.view, opts = this.opts, t = opts.t, l = this.l, sim = opts.sim;
    var n = sim.stages.length, gate = this.gate, i;
    var gateState = view.states[gate] || 'pending';
    /* off: no fault. armed: the checkpoint will hold. late: switched on after
     * the checkpoint has passed, so this run is not affected. halted: it held. */
    var mode = gateState === 'halted' ? 'halted' : !view.fault ? 'off' : gateState === 'done' ? 'late' : 'armed';
    if (view.status === 'idle') this.followed = null;

    this.host.setAttribute('data-fault', mode);
    this.host.setAttribute('data-status', view.status);

    for (i = 0; i < n; i++) {
      var state = view.states[i] || 'pending';
      this.cells[i].setAttribute('data-state', state);
      this.cells[i].toggleAttribute('data-selected', i === view.inspected);
      if (state !== 'active') this.cells[i].style.removeProperty('--p');
    }
    this.cells[gate].setAttribute('data-gate', gateState === 'halted' ? 'halt' : gateState === 'done' ? 'pass' : mode === 'armed' ? 'armed' : 'idle');

    for (i = 0; i < n - 1; i++) {
      var next = view.states[i + 1] || 'pending';
      this.links[i].setAttribute('data-state',
        next === 'active' ? 'live' :
        next === 'done' || next === 'halted' ? 'done' :
        next === 'skipped' ? (i === gate ? 'blocked' : 'skipped') :
        mode === 'armed' && i === gate ? 'blocked' : 'pending');
    }

    var vars = { i: view.idx + 1, n: n };
    var hud = view.status === 'running' ? fill(t('hudRunning'), vars) :
      view.status === 'paused' ? fill(t('hudPaused'), vars) :
      view.status === 'done' ? fill(t('hudDone'), vars) :
      view.status === 'halted' ? fill(t('hudHalted'), { i: gate + 1, n: n }) : t('hudIdle');
    this.el.hud.textContent = hud;
    this.el.armed.hidden = !view.fault || view.status === 'done' || view.status === 'halted';

    var faultVars = { i: gate + 1, n: n, label: l(sim.fault.label), protect: l(sim.scene.protect) };
    var caption = mode === 'halted' ? fill(t('capHalted'), faultVars) :
      view.status === 'done' ? fill(t('capDone'), faultVars) :
      mode === 'armed' ? fill(t('capArmed'), faultVars) :
      mode === 'late' ? fill(t('capArmedLate'), faultVars) : t('capIdle');
    this.el.cap.textContent = caption;
    this.svg.setAttribute('aria-label', fill(t('simSceneAria'), { name: l(sim.name), state: hud + '. ' + caption }));
  };

  Schematic.prototype.destroy = function () {
    this.ac.abort();
    if (this.ro) this.ro.disconnect();
    this.el.canvas.innerHTML = '';
    this.svg = null;
  };

  V5.Schematic = Schematic;
})();
