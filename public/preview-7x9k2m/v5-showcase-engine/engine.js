/* Prototype 5 — engine.js
 * Two self-written engines, no libraries:
 *   V5.Mesh  procedural 3D node mesh on a 2D canvas (own perspective projection)
 *   V5.Sim   guardrail sandbox: a small state machine with a DOM track
 * Both own their animation loop and release it in destroy().
 */
(function () {
  'use strict';
  var V5 = (window.V5 = window.V5 || {});
  var TAU = Math.PI * 2;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  V5.esc = esc;

  /* Tabs with roving tabindex and automatic activation. Listeners sit on the
   * tablist, so they are collected together with it. */
  V5.tabs = function (list, onSelect) {
    function all() { return Array.prototype.slice.call(list.querySelectorAll('[role="tab"]')); }
    function activate(tab, focus) {
      all().forEach(function (item) {
        var on = item === tab;
        item.setAttribute('aria-selected', on ? 'true' : 'false');
        item.tabIndex = on ? 0 : -1;
      });
      if (focus) tab.focus();
      onSelect(tab);
    }
    list.addEventListener('click', function (event) {
      var tab = event.target.closest('[role="tab"]');
      if (tab && list.contains(tab)) activate(tab, false);
    });
    list.addEventListener('keydown', function (event) {
      var tabs = all();
      var index = tabs.indexOf(document.activeElement);
      if (index < 0) return;
      var next = -1;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      if (next < 0) return;
      event.preventDefault();
      activate(tabs[next], true);
    });
    return {
      set: function (tab) {
        all().forEach(function (item) {
          var on = item === tab;
          item.setAttribute('aria-selected', on ? 'true' : 'false');
          item.tabIndex = on ? 0 : -1;
        });
      }
    };
  };

  /* ======================================================================
   * Mesh — 3D infrastructure mesh
   * World: six hubs on a ring (y alternates), tools orbit each hub, links
   * are lifted quadratic curves, a polar floor gives the depth cue.
   * Camera: yaw around Y, pitch around X, perspective divide by depth.
   * ==================================================================== */
  var CAM = 3.6;          // camera distance in world units
  var BASE_PITCH = 0.36;  // radians, looking slightly from above
  var ORBIT = 0.34;       // tool orbit radius
  var FLOOR_Y = -0.5;
  var FLOOR_RINGS = [0.5, 0.875, 1.25];
  var HUB_Y = [0.22, -0.2, 0.26, -0.24, 0.2, -0.22];
  var LINK_STEPS = 24;
  var ORBIT_STEPS = 32;

  function Poly(count) {
    this.n = count;
    this.w = new Float32Array(count * 3); // world x, y, z
    this.s = new Float32Array(count * 3); // screen x, y and depth alpha
  }

  function Mesh(root, opts) {
    var self = this;
    this.root = root;
    this.opts = opts;
    this.canvas = root.querySelector('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.hud = root.querySelector('[data-mesh-hud]');
    this.ac = new AbortController();
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.playing = true;
    this.onscreen = true;
    this.destroyed = false;
    this.raf = 0;
    this.time = 0;
    this.last = 0;
    this.selected = -1;
    this.hovered = -1;
    this.drag = null;
    this.parX = 0; this.parY = 0; this.parTX = 0; this.parTY = 0;
    this.pitchBase = BASE_PITCH;
    this.frameMs = 0;
    this.hudAt = 0;
    this.out = { x: 0, y: 0, z: 0, k: 1 };

    var count = opts.pillars.length;
    this.hubs = opts.pillars.map(function (pillar, i) {
      var a = (i / count) * TAU;
      return {
        id: pillar.id,
        a: a,
        pos: [Math.cos(a), HUB_Y[i % HUB_Y.length], Math.sin(a)],
        // Orbit plane: tangent to the ring, tilted outwards.
        u: [Math.cos(a + Math.PI / 2), 0, Math.sin(a + Math.PI / 2)],
        v: [Math.cos(a) * 0.56, 0.83, Math.sin(a) * 0.56],
        sats: pillar.techs.map(function (label, j) {
          return { label: label, phase: (j / pillar.techs.length) * TAU + i * 0.7, x: 0, y: 0, k: 1 };
        }),
        orbit: new Poly(ORBIT_STEPS + 1),
        el: root.querySelector('[data-hub="' + pillar.id + '"]'),
        x: 0, y: 0, z: 0, k: 1, alpha: 1, w: 0, h: 0, lx: 0, ly: 0, oy: 0, far: null
      };
    });
    this.order = this.hubs.slice();
    this.yawBase = this.hubs[1 % count].a + Math.PI / 2 - 0.55;
    this.yaw = this.yawBase;
    this.pitch = this.pitchBase;

    var byId = {};
    this.hubs.forEach(function (hub, i) { byId[hub.id] = i; });
    this.links = opts.links.map(function (link, i) {
      var a = self.hubs[byId[link.from]], b = self.hubs[byId[link.to]];
      var ctrl = [
        (a.pos[0] + b.pos[0]) * 0.5 * 0.5,
        (a.pos[1] + b.pos[1]) * 0.5 + 0.34 + (i % 3) * 0.1,
        (a.pos[2] + b.pos[2]) * 0.5 * 0.5
      ];
      var poly = new Poly(LINK_STEPS + 1);
      for (var s = 0; s <= LINK_STEPS; s++) bezier(a.pos, ctrl, b.pos, s / LINK_STEPS, poly.w, s * 3);
      return { a: byId[link.from], b: byId[link.to], from: a.pos, ctrl: ctrl, to: b.pos, poly: poly, offset: (i * 0.37) % 1 };
    });

    this.floor = FLOOR_RINGS.map(function (radius) {
      var poly = new Poly(49);
      for (var s = 0; s < 49; s++) {
        var angle = (s / 48) * TAU;
        poly.w[s * 3] = Math.cos(angle) * radius;
        poly.w[s * 3 + 1] = FLOOR_Y;
        poly.w[s * 3 + 2] = Math.sin(angle) * radius;
      }
      return poly;
    });
    this.spokes = [];
    for (var k = 0; k < 12; k++) {
      var spoke = new Poly(2);
      var angle = (k / 12) * TAU;
      spoke.w.set([Math.cos(angle) * FLOOR_RINGS[0], FLOOR_Y, Math.sin(angle) * FLOOR_RINGS[0],
        Math.cos(angle) * FLOOR_RINGS[2], FLOOR_Y, Math.sin(angle) * FLOOR_RINGS[2]]);
      this.spokes.push(spoke);
    }

    // Custom properties keep their light-dark() text, so a probe element
    // resolves each token to the colour the current scheme actually uses.
    this.probe = document.createElement('span');
    this.probe.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden;pointer-events:none';
    root.appendChild(this.probe);
    this.colors = {};
    this.readTheme();

    this._frame = this._frame.bind(this);
    var signal = this.ac.signal;

    this.hubs.forEach(function (hub, index) {
      hub.el.addEventListener('click', function () { self.select(self.selected === index ? null : hub.id, true); }, { signal: signal });
      // Preview on mouse hover and on keyboard focus; touch goes straight to select.
      hub.el.addEventListener('pointerenter', function (event) { if (event.pointerType === 'mouse') self.hover(index); }, { signal: signal });
      hub.el.addEventListener('pointerleave', function (event) { if (event.pointerType === 'mouse') self.hover(-1); }, { signal: signal });
      hub.el.addEventListener('focus', function () { if (hub.el.matches(':focus-visible')) self.hover(index); }, { signal: signal });
      hub.el.addEventListener('blur', function () { if (self.hovered === index) self.hover(-1); }, { signal: signal });
    });
    root.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && self.selected >= 0) { event.stopPropagation(); self.select(null, true); }
    }, { signal: signal });

    this.canvas.addEventListener('pointerdown', function (event) {
      if (event.button !== 0) return;
      self.drag = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw: self.yawBase, pitch: self.pitchBase, moved: false };
      self.canvas.setPointerCapture(event.pointerId);
      root.classList.add('is-dragging');
      self.hover(-1);
    }, { signal: signal });
    this.canvas.addEventListener('pointermove', function (event) {
      var drag = self.drag;
      if (drag && drag.id === event.pointerId) {
        var dx = event.clientX - drag.x, dy = event.clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
        self.yawBase = drag.yaw - dx * 0.008;
        self.pitchBase = clamp(drag.pitch + dy * 0.006, 0.06, 0.95);
        if (!self.raf) self.renderOnce();
      } else if (!drag && event.pointerType === 'mouse') {
        self.hover(self._hit(event, 26));
      }
    }, { signal: signal });
    this.canvas.addEventListener('pointerleave', function (event) {
      if (event.pointerType === 'mouse' && !self.drag) self.hover(-1);
    }, { signal: signal });
    var endDrag = function (event) {
      var drag = self.drag;
      if (!drag || drag.id !== event.pointerId) return;
      self.drag = null;
      root.classList.remove('is-dragging');
      if (event.type === 'pointerup' && !drag.moved) self._tap(event);
      else if (self.selected >= 0 && drag.moved) self._deselectQuietly();
    };
    this.canvas.addEventListener('pointerup', endDrag, { signal: signal });
    this.canvas.addEventListener('pointercancel', endDrag, { signal: signal });

    // Pointer parallax: mouse only, and only while the loop runs.
    root.addEventListener('pointermove', function (event) {
      if (event.pointerType !== 'mouse' || self.drag) return;
      var rect = root.getBoundingClientRect();
      self.parTX = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
      self.parTY = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
    }, { signal: signal });
    root.addEventListener('pointerleave', function () { self.parTX = 0; self.parTY = 0; }, { signal: signal });

    this.ro = new ResizeObserver(function () { self.resize(); });
    this.ro.observe(root);

    // The stage has content-visibility:auto; its state event says when the
    // browser stops and resumes rendering it. IntersectionObserver covers
    // browsers without that event.
    if ('oncontentvisibilityautostatechange' in root) {
      root.addEventListener('contentvisibilityautostatechange', function (event) {
        self.onscreen = !event.skipped;
        self._sync();
      }, { signal: signal });
    } else {
      this.io = new IntersectionObserver(function (entries) {
        self.onscreen = entries[entries.length - 1].isIntersecting;
        self._sync();
      }, { rootMargin: '200px' });
      this.io.observe(root);
    }
    document.addEventListener('visibilitychange', function () { self._sync(); }, { signal: signal });
    this.reduced.addEventListener('change', function () { self._sync(); }, { signal: signal });

    this.resize();
    this._sync();
  }

  function bezier(p0, p1, p2, t, out, offset) {
    var m = 1 - t;
    out[offset] = m * m * p0[0] + 2 * m * t * p1[0] + t * t * p2[0];
    out[offset + 1] = m * m * p0[1] + 2 * m * t * p1[1] + t * t * p2[1];
    out[offset + 2] = m * m * p0[2] + 2 * m * t * p1[2] + t * t * p2[2];
  }

  Mesh.prototype.readTheme = function () {
    var probe = this.probe, colors = this.colors;
    ['ink', 'ink-2', 'line-2', 'cyan', 'amber', 'bg'].forEach(function (name) {
      probe.style.color = 'var(--' + name + ')';
      colors[name] = getComputedStyle(probe).color;
    });
    this.font = '500 11px ' + (getComputedStyle(this.root).getPropertyValue('--font-mono').trim() || 'monospace');
  };

  Mesh.prototype.refreshTheme = function () {
    this.readTheme();
    if (!this.raf) this.renderOnce();
  };

  Mesh.prototype.isStatic = function () { return this.reduced.matches; };

  Mesh.prototype.resize = function () {
    var W = this.root.clientWidth, H = this.root.clientHeight;
    if (!W || !H) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.W = W; this.H = H; this.dpr = dpr;
    var pw = Math.round(W * dpr), ph = Math.round(H * dpr);
    if (this.canvas.width !== pw || this.canvas.height !== ph) {
      this.canvas.width = pw;
      this.canvas.height = ph;
    }
    this.cx = W / 2;
    this.cy = H * 0.44;
    this.scale = Math.min(W / 2 / 1.5, (H - this.cy - 12) / 1.36);
    this.root.toggleAttribute('data-compact', W < 520);
    this.hubs.forEach(function (hub) { hub.w = hub.el.offsetWidth; hub.h = hub.el.offsetHeight; hub.far = null; });
    if (!this.raf) this.renderOnce();
  };

  Mesh.prototype._sync = function () {
    var should = this.playing && this.onscreen && !document.hidden && !this.reduced.matches && !this.destroyed;
    if (should && !this.raf) {
      this.last = 0;
      this.raf = requestAnimationFrame(this._frame);
    } else if (!should && this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    if (!this.raf && !this.destroyed) this.renderOnce();
    if (this.opts.onState) this.opts.onState({ playing: this.playing, reduced: this.reduced.matches, running: !!this.raf });
  };

  Mesh.prototype.setPlaying = function (on) {
    this.playing = !!on;
    this._sync();
  };

  Mesh.prototype._focusYaw = function (hub) {
    // Rotation that brings the hub to the front, by the shortest way round.
    var goal = hub.a + Math.PI / 2;
    return goal + TAU * Math.round((this.yawBase - goal) / TAU);
  };

  Mesh.prototype.select = function (id, fromUser) {
    var index = -1;
    if (id != null) this.hubs.forEach(function (hub, i) { if (hub.id === id) index = i; });
    this.selected = index;
    this.hubs.forEach(function (hub, i) { hub.el.setAttribute('aria-pressed', i === index ? 'true' : 'false'); });
    if (index >= 0) {
      this.goalYaw = this._focusYaw(this.hubs[index]);
      if (!this.raf) { this.yawBase = this.goalYaw; this.pitchBase = BASE_PITCH; }
    }
    if (!this.raf) this.renderOnce();
    if (fromUser && this.opts.onSelect) this.opts.onSelect(index >= 0 ? this.hubs[index].id : null);
  };

  // A drag takes the camera away from the focused hub; the selection itself
  // stays, only the camera stops chasing it.
  Mesh.prototype._deselectQuietly = function () { this.goalYaw = this.yawBase; };

  // Index of the hub nearest to the pointer within `radius` pixels, or -1.
  Mesh.prototype._hit = function (event, radius) {
    var rect = this.canvas.getBoundingClientRect();
    var x = event.clientX - rect.left, y = event.clientY - rect.top;
    var best = -1, bestD = radius * radius;
    this.hubs.forEach(function (hub, i) {
      var d = (hub.x - x) * (hub.x - x) + (hub.y - y) * (hub.y - y);
      if (d < bestD) { bestD = d; best = i; }
    });
    return best;
  };

  // Preview: marks a hub and its links without moving the camera or
  // changing the selection.
  Mesh.prototype.hover = function (index) {
    if (index === this.hovered) return;
    this.hovered = index;
    this.root.classList.toggle('is-hot', index >= 0);
    this.hubs.forEach(function (hub, i) { hub.el.toggleAttribute('data-hover', i === index); });
    if (!this.raf) this.renderOnce();
    if (this.opts.onHover) this.opts.onHover(index >= 0 ? this.hubs[index].id : null);
  };

  Mesh.prototype._tap = function (event) {
    var best = this._hit(event, 30);
    if (best >= 0) this.select(this.selected === best ? null : this.hubs[best].id, true);
    else if (this.selected >= 0) this.select(null, true);
  };

  Mesh.prototype._frame = function (now) {
    if (!this.raf) return;
    var dt = this.last ? Math.min((now - this.last) / 1000, 0.05) : 0.016;
    if (this.last) this.frameMs += ((now - this.last) - this.frameMs) * 0.08;
    this.last = now;
    this.dt = dt;
    this.time += dt;

    if (!this.drag) {
      if (this.selected >= 0) {
        var ease = 1 - Math.exp(-dt * 4.5);
        this.yawBase += (this.goalYaw - this.yawBase) * ease;
        this.pitchBase += (BASE_PITCH - this.pitchBase) * ease;
      } else {
        this.yawBase += dt * 0.11;
        this.pitchBase += (BASE_PITCH - this.pitchBase) * (1 - Math.exp(-dt * 1.5));
      }
    }
    var follow = 1 - Math.exp(-dt * 5);
    this.parX += (this.parTX - this.parX) * follow;
    this.parY += (this.parTY - this.parY) * follow;

    this.render();
    if (now - this.hudAt > 250) { this.hudAt = now; this._hud(); }
    this.raf = requestAnimationFrame(this._frame);
  };

  Mesh.prototype.renderOnce = function () {
    if (this.destroyed || !this.W) return;
    this.parX = 0; this.parY = 0;
    this.dt = 0;
    this.render();
    this._hud();
  };

  Mesh.prototype._hud = function () {
    if (!this.hud) return;
    var deg = function (rad) { return ((((rad * 180 / Math.PI) % 360) + 360) % 360).toFixed(0).padStart(3, '0'); };
    var tail = this.raf
      ? 'frame ' + (this.frameMs || 16.7).toFixed(1).padStart(4, ' ') + ' ms'
      : (this.reduced.matches ? this.opts.labels.hudStatic : this.opts.labels.hudPaused);
    this.hud.textContent = 'yaw ' + deg(this.yaw) + '°  pitch ' + deg(this.pitch) + '°  ' + tail;
  };

  Mesh.prototype._project = function (x, y, z) {
    var x1 = x * this.cyw + z * this.syw;
    var z1 = -x * this.syw + z * this.cyw;
    var y2 = y * this.cp + z1 * this.sp;
    var z2 = -y * this.sp + z1 * this.cp;
    var k = CAM / (CAM + z2);
    var out = this.out;
    out.x = this.cx + x1 * this.scale * k;
    out.y = this.cy - y2 * this.scale * k;
    out.z = z2;
    out.k = k;
    return out;
  };

  function depthAlpha(z) { return clamp(1 - (z + 1.3) / 2.6 * 0.68, 0.3, 1); }

  Mesh.prototype._projectPoly = function (poly) {
    var w = poly.w, s = poly.s;
    for (var i = 0; i < poly.n; i++) {
      var o = i * 3;
      var p = this._project(w[o], w[o + 1], w[o + 2]);
      s[o] = p.x; s[o + 1] = p.y; s[o + 2] = depthAlpha(p.z);
    }
  };

  Mesh.prototype._strokePoly = function (poly, alpha) {
    var ctx = this.ctx, s = poly.s;
    for (var i = 0; i < poly.n - 1; i++) {
      var o = i * 3;
      ctx.globalAlpha = (s[o + 2] + s[o + 5]) * 0.5 * alpha;
      ctx.beginPath();
      ctx.moveTo(s[o], s[o + 1]);
      ctx.lineTo(s[o + 3], s[o + 4]);
      ctx.stroke();
    }
  };

  Mesh.prototype.render = function () {
    var ctx = this.ctx, c = this.colors, self = this;
    var sel = this.selected;
    var hov = this.hovered;
    var animated = !!this.raf;

    this.yaw = this.yawBase + this.parX * 0.26;
    this.pitch = clamp(this.pitchBase + this.parY * 0.12, 0.04, 1);
    this.cyw = Math.cos(this.yaw); this.syw = Math.sin(this.yaw);
    this.cp = Math.cos(this.pitch); this.sp = Math.sin(this.pitch);

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.W, this.H);
    ctx.lineCap = 'round';

    // Floor
    ctx.strokeStyle = c['line-2'];
    ctx.lineWidth = 1;
    this.floor.forEach(function (ring) { self._projectPoly(ring); self._strokePoly(ring, 0.8); });
    this.spokes.forEach(function (spoke) { self._projectPoly(spoke); self._strokePoly(spoke, 0.55); });

    // Hubs first, so links and labels can use their screen positions.
    var frontmost = 0;
    this.hubs.forEach(function (hub, i) {
      var p = self._project(hub.pos[0], hub.pos[1], hub.pos[2]);
      hub.x = p.x; hub.y = p.y; hub.z = p.z; hub.k = p.k; hub.alpha = depthAlpha(p.z);
      if (hub.z < self.hubs[frontmost].z) frontmost = i;
    });

    // Links and signal packets
    this.links.forEach(function (link) {
      var related = sel >= 0 && (link.a === sel || link.b === sel);
      var previewed = hov >= 0 && hov !== sel && (link.a === hov || link.b === hov);
      var color = related ? c.amber : c.cyan;
      self._projectPoly(link.poly);
      ctx.strokeStyle = color;
      ctx.lineWidth = related ? 1.6 : previewed ? 1.9 : 1.1;
      self._strokePoly(link.poly, previewed ? 1 : sel < 0 ? (hov >= 0 ? 0.35 : 0.6) : related ? 1 : 0.25);

      ctx.fillStyle = color;
      var strength = previewed || related ? 1 : sel >= 0 || hov >= 0 ? 0.3 : 1;
      for (var n = 0; n < 2; n++) {
        var t = (self.time * 0.2 + link.offset + n * 0.5) % 1;
        for (var tail = 0; tail < 6; tail++) {
          var tt = t - tail * 0.014;
          if (tt < 0) break;
          var m = 1 - tt;
          var p = self._project(
            m * m * link.from[0] + 2 * m * tt * link.ctrl[0] + tt * tt * link.to[0],
            m * m * link.from[1] + 2 * m * tt * link.ctrl[1] + tt * tt * link.to[1],
            m * m * link.from[2] + 2 * m * tt * link.ctrl[2] + tt * tt * link.to[2]);
          ctx.globalAlpha = depthAlpha(p.z) * strength * (1 - tail / 6);
          ctx.beginPath();
          ctx.arc(p.x, p.y, (2.6 - tail * 0.3) * p.k, 0, TAU);
          ctx.fill();
          if (!animated) break; // static view: a dot marks the direction, no trail
        }
      }
    });

    // Hubs from back to front, each with its orbit and tools.
    this.order.sort(function (a, b) { return b.z - a.z; });
    var labelHub = hov >= 0 ? this.hubs[hov] : sel >= 0 ? this.hubs[sel] : this.hubs[frontmost];
    // Tool names fade in as a hub turns to the front; a previewed or selected
    // hub always shows them.
    var labelAlpha = hov >= 0 || sel >= 0 ? 1 : clamp((-labelHub.z - 0.62) / 0.3, 0, 1);

    this.order.forEach(function (hub) {
      var isSel = sel >= 0 && self.hubs[sel] === hub;
      var isHov = hov >= 0 && self.hubs[hov] === hub;
      var dim = sel >= 0 && !isSel && !isHov ? 0.55 : 1;
      var o = hub.orbit;
      for (var s = 0; s <= ORBIT_STEPS; s++) {
        var ang = (s / ORBIT_STEPS) * TAU;
        var ca = Math.cos(ang) * ORBIT, sa = Math.sin(ang) * ORBIT;
        o.w[s * 3] = hub.pos[0] + ca * hub.u[0] + sa * hub.v[0];
        o.w[s * 3 + 1] = hub.pos[1] + ca * hub.u[1] + sa * hub.v[1];
        o.w[s * 3 + 2] = hub.pos[2] + ca * hub.u[2] + sa * hub.v[2];
      }
      self._projectPoly(o);
      ctx.strokeStyle = isSel ? c.amber : c['line-2'];
      ctx.lineWidth = 1;
      self._strokePoly(o, (isSel ? 0.9 : 0.75) * dim);

      // Halo
      var haloR = (isSel ? 34 : 24) * hub.k;
      var halo = ctx.createRadialGradient(hub.x, hub.y, 0, hub.x, hub.y, haloR);
      halo.addColorStop(0, isSel ? c.amber : c.cyan);
      halo.addColorStop(1, 'transparent');
      ctx.globalAlpha = (isSel ? 0.3 : 0.16) * hub.alpha * dim;
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, haloR, 0, TAU); ctx.fill();

      // Ring and core
      ctx.globalAlpha = hub.alpha * dim;
      ctx.strokeStyle = isSel ? c.amber : c.cyan;
      ctx.lineWidth = isSel ? 2 : isHov ? 2.2 : 1.5;
      ctx.fillStyle = c.bg;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, 10 * hub.k, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c.ink;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, 3.6 * hub.k, 0, TAU); ctx.fill();
      if (isSel) {
        var pulse = animated ? (self.time * 0.6) % 1 : 0.35;
        ctx.globalAlpha = (1 - pulse) * 0.7;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(hub.x, hub.y, (14 + pulse * 16) * hub.k, 0, TAU); ctx.stroke();
      } else if (isHov) {
        ctx.globalAlpha = 0.75;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(hub.x, hub.y, 16 * hub.k, 0, TAU); ctx.stroke();
      }

      // Tools
      var showLabels = hub === labelHub && labelAlpha > 0.02;
      if (showLabels) { ctx.font = self.font; ctx.textBaseline = 'middle'; }
      hub.sats.forEach(function (sat) {
        var ang = sat.phase + self.time * 0.22;
        var ca = Math.cos(ang) * ORBIT, sa = Math.sin(ang) * ORBIT;
        var p = self._project(
          hub.pos[0] + ca * hub.u[0] + sa * hub.v[0],
          hub.pos[1] + ca * hub.u[1] + sa * hub.v[1],
          hub.pos[2] + ca * hub.u[2] + sa * hub.v[2]);
        ctx.globalAlpha = depthAlpha(p.z) * dim;
        ctx.fillStyle = c.bg;
        ctx.strokeStyle = isSel ? c.amber : c['ink-2'];
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(p.x, p.y, 3 * p.k, 0, TAU); ctx.fill(); ctx.stroke();
        if (showLabels) {
          var left = p.x < hub.x;
          var width = ctx.measureText(sat.label).width;
          var tx = left ? clamp(p.x - 9, width + 6, self.W) : clamp(p.x + 9, 0, self.W - width - 6);
          ctx.textAlign = left ? 'right' : 'left';
          ctx.globalAlpha = labelAlpha;
          // A knocked-out plate keeps the name readable over lines behind it.
          ctx.fillStyle = c.bg;
          ctx.fillRect(left ? tx - width - 3 : tx - 3, p.y - 8, width + 6, 16);
          ctx.fillStyle = c['ink-2'];
          ctx.fillText(sat.label, tx, p.y + 0.5);
        }
      });
    });
    ctx.globalAlpha = 1;

    // HTML labels follow their hubs; they stay real buttons. The nearest
    // label keeps its place, a label behind it steps aside vertically so that
    // no name ends up hidden. The step is eased while the loop runs.
    var W = this.W, H = this.H, order = this.order, GAP = 4;
    var ease = animated && this.dt ? 1 - Math.exp(-this.dt * 9) : 1;
    for (var n = order.length - 1; n >= 0; n--) {
      var hub = order[n];
      var half = hub.w / 2;
      var x = clamp(hub.x, half + 4, W - half - 4);
      var y = hub.y + 15 * hub.k;
      var goal = y;
      for (var m = order.length - 1; m > n; m--) {
        var near = order[m];
        if (Math.abs(x - near.lx) < (hub.w + near.w) / 2 + GAP && Math.abs(goal - near.ly) < (hub.h + near.h) / 2 + GAP) {
          goal = y >= near.ly ? near.ly + near.h + GAP : near.ly - hub.h - GAP;
        }
      }
      goal = clamp(goal, 4, Math.max(4, H - hub.h - 4));
      hub.lx = x; hub.ly = goal;
      hub.oy += (goal - y - hub.oy) * ease;
      hub.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + (y + hub.oy).toFixed(1) + 'px,0)';
      hub.el.style.zIndex = String(Math.round((2 - hub.z) * 10));
      var far = hub.z > 0.3;
      if (far !== hub.far) { hub.far = far; hub.el.toggleAttribute('data-far', far); }
    }
  };

  Mesh.prototype.destroy = function () {
    this.destroyed = true;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.ac.abort();
    this.ro.disconnect();
    if (this.io) this.io.disconnect();
    this.probe.remove();
  };

  V5.Mesh = Mesh;

  /* ======================================================================
   * Sim — pipeline sandbox
   * State: idle → running ⇄ paused → done | halted. One stage executes at a
   * time; a gate stage halts the run while the fault switch is on.
   * The rail and the system schematic (schematic.js) show the same run.
   * ==================================================================== */
  var STAGE_SECONDS = 1.25;
  var GLYPH = {
    input: '<path d="M3 12h11M10 8l4 4-4 4"/><path d="M14 4h6v16h-6"/>',
    process: '<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/><path d="M12 9v6M9 12h6"/>',
    gate: '<path d="M12 2.5 21.5 12 12 21.5 2.5 12z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    store: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
    output: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'
  };
  var simCount = 0;

  function fill(template, vars) {
    return template.replace(/\{(\w+)\}/g, function (all, key) { return vars[key] != null ? vars[key] : all; });
  }

  /* opts: { sims, projects, locale, t, fieldLabels, caseIndex, onCase(index) }
   * The case button carries data-open-case; the page decides what it opens. */
  function Sim(root, opts) {
    var self = this;
    this.root = root;
    this.opts = opts;
    this.t = opts.t;
    this.uid = 'sim' + (++simCount);
    this.ac = new AbortController();
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.raf = 0;
    this.last = 0;
    this.caseIndex = opts.caseIndex || 0;
    this.fault = false;
    this._frame = this._frame.bind(this);

    root.innerHTML = this._shell();
    this.el = {
      track: root.querySelector('[data-sim-track]'),
      status: root.querySelector('[data-sim-status]'),
      detail: root.querySelector('[data-sim-detail]'),
      log: root.querySelector('[data-sim-log]'),
      play: root.querySelector('[data-sim="play"]'),
      step: root.querySelector('[data-sim="step"]'),
      reset: root.querySelector('[data-sim="reset"]'),
      fault: root.querySelector('[data-sim="fault"]'),
      faultLabel: root.querySelector('[data-sim-faultlabel]'),
      name: root.querySelector('[data-sim-name]'),
      link: root.querySelector('[data-sim-link]'),
      cases: root.querySelector('[data-sim-cases]')
    };

    var signal = this.ac.signal;
    this.el.play.addEventListener('click', function () { if (self.status === 'running') self.pause(); else self.play(); }, { signal: signal });
    this.el.step.addEventListener('click', function () { self.step(); }, { signal: signal });
    this.el.reset.addEventListener('click', function () { self.reset(); }, { signal: signal });
    this.el.fault.addEventListener('change', function () {
      self.fault = self.el.fault.checked;
      self._log(self.fault ? fill(self.t('logFaultOn'), { label: self.sim.fault.label[self.opts.locale] }) : self.t('logFaultOff'), self.fault ? 'warn' : '');
      self._sync();
    }, { signal: signal });
    this.el.track.addEventListener('click', function (event) {
      var node = event.target.closest('[data-stage]');
      if (node) self._inspect(Number(node.getAttribute('data-stage')), true);
    }, { signal: signal });
    this.caseTabs = V5.tabs(this.el.cases, function (tab) { self.setCase(Number(tab.getAttribute('data-case'))); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && self.status === 'running') self.pause();
    }, { signal: signal });

    this._loadCase();
  }

  Sim.prototype._shell = function () {
    var t = this.t, opts = this.opts, uid = this.uid, locale = opts.locale;
    var current = opts.caseIndex || 0;
    var cases = '<div class="sim-cases" role="tablist" aria-label="' + esc(t('simCases')) + '" data-sim-cases>' +
      opts.sims.map(function (sim, i) {
        var on = i === current;
        return '<button class="sim-case" type="button" role="tab" id="' + uid + '-case' + i + '" aria-controls="' + uid + '-panel" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-case="' + i + '">' +
          '<span class="sim-case-num" aria-hidden="true">0' + (i + 1) + '</span><span>' + esc(sim.name[locale]) + '</span></button>';
      }).join('') + '</div>';
    return '<div class="sim">' + cases +
      '<div class="sim-body" id="' + uid + '-panel" role="tabpanel" aria-labelledby="' + uid + '-case' + current + '">' +
        '<div class="sim-top"><h3 class="sim-name" data-sim-name></h3><span class="badge badge-amber">' + esc(t('simBadge')) + '</span></div>' +
        '<div class="sim-controls">' +
          '<button class="btn btn-primary" type="button" data-sim="play"></button>' +
          '<button class="btn" type="button" data-sim="step">' + icon('<path d="M6 5l9 7-9 7z"/><path d="M18 5v14"/>') + '<span>' + esc(t('simStep')) + '</span></button>' +
          '<button class="btn" type="button" data-sim="reset">' + icon('<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v5h5"/>') + '<span>' + esc(t('simReset')) + '</span></button>' +
          '<label class="switch"><input type="checkbox" data-sim="fault"><span class="switch-track" aria-hidden="true"></span>' +
            '<span class="switch-text">' + esc(t('simFault')) + ': <span data-sim-faultlabel></span></span></label>' +
        '</div>' +
        '<p class="sim-status" role="status" data-sim-status></p>' +
        '<ol class="sim-track" aria-label="' + esc(t('simTrack')) + '" data-sim-track></ol>' +
        '<figure class="sim-viz" data-sim-viz data-fault="off" data-status="idle">' +
          '<figcaption class="sim-viz-head"><span class="sim-h">' + esc(t('simScene')) + '</span>' +
            '<span class="sim-viz-hud" aria-hidden="true"><span class="badge" data-viz-hud></span>' +
            '<span class="badge badge-amber" data-viz-armed hidden>' + esc(t('hudArmed')) + '</span></span></figcaption>' +
          '<div class="sim-viz-canvas" data-viz-canvas></div>' +
          '<p class="sim-viz-cap" data-viz-cap></p>' +
        '</figure>' +
        '<div class="sim-grid">' +
          '<section class="sim-box sim-detail" aria-labelledby="' + uid + '-dh"><h4 class="sim-h" id="' + uid + '-dh">' + esc(t('simDetail')) + '</h4><div data-sim-detail></div></section>' +
          '<section class="sim-box sim-logbox" aria-labelledby="' + uid + '-lh"><h4 class="sim-h" id="' + uid + '-lh">' + esc(t('simLog')) + '</h4><ol class="sim-log" data-sim-log tabindex="0" aria-labelledby="' + uid + '-lh"></ol></section>' +
        '</div>' +
        '<div class="sim-foot"><p class="sim-note">' + esc(t('simNote')) + '</p>' +
          '<button class="btn btn-small" type="button" data-sim-link data-open-case=""></button></div>' +
      '</div></div>';
  };

  function icon(paths) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + paths + '</svg>'; }

  Sim.prototype._loadCase = function () {
    var self = this, locale = this.opts.locale, t = this.t;
    this.sim = this.opts.sims[this.caseIndex];
    this.project = this.opts.projects.filter(function (p) { return p.slug === self.sim.slug; })[0];
    this.data = this.project[locale];
    this.stages = this.sim.stages;
    var kindKey = { input: 'kindInput', process: 'kindProcess', gate: 'kindGate', store: 'kindStore', output: 'kindOutput' };

    this.el.name.textContent = this.sim.name[locale];
    this.el.faultLabel.textContent = this.sim.fault.label[locale];
    this.el.link.textContent = t('simOpenCase') + ': ' + this.data.title;
    this.el.link.setAttribute('data-open-case', this.sim.slug);
    this.el.track.innerHTML = this.stages.map(function (stage, i) {
      return '<li class="sim-stage" data-kind="' + stage.kind + '" data-state="pending">' +
        '<button class="sim-node" type="button" data-stage="' + i + '" aria-pressed="false" title="' + esc('0' + (i + 1) + ' · ' + stage.label[locale]) + '">' +
          '<span class="sim-glyph" aria-hidden="true">' + icon(GLYPH[stage.kind]) + '</span>' +
          '<span class="sim-text"><span class="sim-kind">0' + (i + 1) + ' ' + esc(t(kindKey[stage.kind])) + ': </span>' +
          '<span class="sim-label">' + esc(stage.label[locale]) + ' </span></span>' +
          '<span class="visually-hidden" data-st>(' + esc(t('stPending')) + ')</span>' +
        '</button></li>';
    }).join('');
    this.nodes = Array.prototype.slice.call(this.el.track.children);
    if (this.viz) this.viz.destroy();
    this.viz = new V5.Schematic(this.root.querySelector('[data-sim-viz]'), {
      sim: this.sim, locale: locale, t: t,
      onPick: function (i) { self._inspect(i, true); }
    });
    this.el.fault.checked = false;
    this.fault = false;
    this.reset(true);
  };

  Sim.prototype.setCase = function (index, quiet) {
    if (index === this.caseIndex || !this.opts.sims[index]) return;
    this._stop();
    this.caseIndex = index;
    var tab = this.el.cases.querySelector('[data-case="' + index + '"]');
    this.caseTabs.set(tab);
    this.root.querySelector('.sim-body').setAttribute('aria-labelledby', tab.id);
    this._loadCase();
    if (!quiet && this.opts.onCase) this.opts.onCase(index);
  };

  Sim.prototype._source = function (src) {
    var value = this.data[src.field];
    return src.index === undefined ? value : value[src.index];
  };

  Sim.prototype._setState = function (i, state) {
    var key = { pending: 'stPending', active: 'stActive', done: 'stDone', halted: 'stHalted', skipped: 'stSkipped' }[state];
    this.states[i] = state;
    this.nodes[i].setAttribute('data-state', state);
    this.nodes[i].style.setProperty('--p', state === 'done' ? '1' : '0');
    this.nodes[i].querySelector('[data-st]').textContent = this.t(key);
  };

  Sim.prototype._status = function (text, tone) {
    this.el.status.textContent = text;
    this.el.status.setAttribute('data-tone', tone || '');
    this.root.firstElementChild.setAttribute('data-status', this.status);
    var playing = this.status === 'running';
    this.el.play.innerHTML = icon(playing ? '<path d="M8 5v14M16 5v14"/>' : '<path d="M7 5l11 7-11 7z"/>') +
      '<span>' + esc(this.t(playing ? 'simPause' : 'simPlay')) + '</span>';
    this._sync();
  };

  // Hands the whole run state to the schematic; it derives its own look.
  Sim.prototype._sync = function () {
    if (this.viz) this.viz.update({ states: this.states, inspected: this.inspected, fault: this.fault, status: this.status, idx: this.idx });
  };

  Sim.prototype._log = function (text, tone) {
    var empty = this.el.log.querySelector('[data-empty]');
    if (empty) empty.remove();
    var li = document.createElement('li');
    li.textContent = text;
    if (tone) li.setAttribute('data-tone', tone);
    this.el.log.appendChild(li);
    this.el.log.scrollTop = this.el.log.scrollHeight;
  };

  Sim.prototype.reset = function (silent) {
    var self = this;
    this._stop();
    this.idx = -1;
    this.p = 0;
    this.stepOnce = false;
    this.status = 'idle';
    this.states = [];
    this.stages.forEach(function (stage, i) { self._setState(i, 'pending'); });
    this.el.log.innerHTML = '<li data-empty>' + esc(this.t(silent ? 'simLogEmpty' : 'logReset')) + '</li>';
    this._status(this.t('simIdle'));
    this._inspect(0, false);
  };

  Sim.prototype.play = function () {
    if (this.status === 'running') return;
    if (this.status === 'done' || this.status === 'halted') this.reset(true);
    if (this.status === 'idle') this._log(fill(this.t('logStart'), { name: this.sim.name[this.opts.locale] }));
    this.stepOnce = false;
    this.status = 'running';
    if (this.idx < 0 || this.states[this.idx] !== 'active') this._enter(this.idx + 1);
    else this._announce();
    this._start();
  };

  Sim.prototype.pause = function () {
    if (this.status !== 'running') return;
    this._stop();
    this.status = 'paused';
    this._announce();
  };

  // Executes exactly one stage, then pauses.
  Sim.prototype.step = function () {
    if (this.status === 'done' || this.status === 'halted') this.reset(true);
    if (this.status === 'idle') this._log(fill(this.t('logStart'), { name: this.sim.name[this.opts.locale] }));
    this.stepOnce = true;
    this.status = 'running';
    if (this.idx < 0 || this.states[this.idx] !== 'active') this._enter(this.idx + 1);
    else this._announce();
    this._start();
  };

  Sim.prototype._enter = function (i) {
    this.idx = i;
    this.p = 0;
    this._setState(i, 'active');
    this._inspect(i, false);
    this._announce();
    if (this.viz && this.viz.focusCell) this.viz.focusCell(i, this.reduced.matches);
  };

  Sim.prototype._announce = function () {
    var stage = this.stages[this.idx];
    var vars = { i: this.idx + 1, n: this.stages.length, label: stage ? stage.label[this.opts.locale] : '' };
    if (this.status === 'running') this._status(fill(this.t('simRunning'), vars));
    else if (this.status === 'paused') this._status(fill(this.t('simPaused'), vars));
    else if (this.status === 'done') this._status(fill(this.t('simDone'), vars), 'ok');
    else if (this.status === 'halted') this._status(fill(this.t('simHalted'), vars), 'warn');
  };

  Sim.prototype._complete = function () {
    var i = this.idx, n = this.stages.length, stage = this.stages[i], locale = this.opts.locale;
    var vars = { i: i + 1, n: n, label: stage.label[locale] };
    if (this.fault && stage.id === this.sim.fault.at) {
      this._setState(i, 'halted');
      for (var k = i + 1; k < n; k++) this._setState(k, 'skipped');
      this._log(fill(this.t('logGate'), vars), 'warn');
      this._log(this.sim.fault.message[locale], 'warn');
      this._log(this.t('logSkip'), 'warn');
      this._stop();
      this.status = 'halted';
      this._inspect(i, false);
      this._announce();
      if (this.viz && this.viz.focusCell) this.viz.focusCell(i, this.reduced.matches);
      return;
    }
    this._setState(i, 'done');
    this._log(fill(this.t('logStage'), vars));
    if (i === n - 1) {
      this._log(this.t('logDone'), 'ok');
      this._stop();
      this.status = 'done';
      this._announce();
    } else if (this.stepOnce) {
      this.stepOnce = false;
      this._stop();
      this.status = 'paused';
      this._announce();
    } else {
      this._enter(i + 1);
    }
  };

  Sim.prototype._start = function () {
    if (this.raf) return;
    this.last = 0;
    this.raf = requestAnimationFrame(this._frame);
  };

  Sim.prototype._stop = function () {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  };

  Sim.prototype._frame = function (now) {
    if (!this.raf) return;
    var dt = this.last ? Math.min((now - this.last) / 1000, 0.1) : 0;
    this.last = now;
    this.p += dt / STAGE_SECONDS;
    // Reduced motion: the stage still takes its time, but nothing tweens.
    if (!this.reduced.matches) {
      var p = Math.min(this.p, 1).toFixed(3);
      this.nodes[this.idx].style.setProperty('--p', p);
      this.viz.progress(this.idx, p);
    }
    this.raf = requestAnimationFrame(this._frame);
    if (this.p >= 1) this._complete();
  };

  /* Shows a stage in the detail box together with the sentence of the case
   * study it is taken from. */
  Sim.prototype._inspect = function (i) {
    var t = this.t, locale = this.opts.locale, stage = this.stages[i];
    var kindKey = { input: 'kindInput', process: 'kindProcess', gate: 'kindGate', store: 'kindStore', output: 'kindOutput' };
    this.inspected = i;
    this.nodes.forEach(function (node, k) {
      node.querySelector('.sim-node').setAttribute('aria-pressed', k === i ? 'true' : 'false');
    });
    var halted = this.states[i] === 'halted';
    var html = '<p class="sim-detail-meta"><span class="badge">' + (i + 1) + ' / ' + this.stages.length + '</span> ' +
      '<span class="badge">' + esc(t(kindKey[stage.kind])) + '</span></p>' +
      '<p class="sim-detail-title">' + esc(stage.label[locale]) + '</p>' +
      '<p class="sim-detail-src">' + esc(t('simSource')) + ': ' + esc(this.opts.fieldLabels[stage.src.field]) + '</p>' +
      '<blockquote class="quote">' + esc(this._source(stage.src)) + '</blockquote>';
    if (!halted && stage.id === this.sim.fault.at) html += '<p class="sim-gatehint">' + esc(t('simGateHint')) + '</p>';
    if (halted) {
      html += '<div class="sim-fault"><p><strong>' + esc(this.sim.fault.label[locale]) + '.</strong> ' + esc(this.sim.fault.message[locale]) + '</p>' +
        '<p class="sim-detail-src">' + esc(t('simSource')) + ': ' + esc(this.opts.fieldLabels[this.sim.fault.src.field]) + '</p>' +
        '<blockquote class="quote">' + esc(this._source(this.sim.fault.src)) + '</blockquote></div>';
    }
    this.el.detail.innerHTML = html;
    this._sync();
  };

  Sim.prototype.snapshot = function () {
    return {
      caseIndex: this.caseIndex,
      idx: this.idx,
      p: this.p,
      stepOnce: this.stepOnce,
      status: this.status,
      fault: this.fault,
      states: this.states.slice(),
      inspected: this.inspected
    };
  };

  Sim.prototype.restore = function (snap) {
    if (!snap || snap.caseIndex !== this.caseIndex) return;
    var self = this, locale = this.opts.locale, n = this.stages.length;
    this._stop();
    this.fault = !!snap.fault;
    this.el.fault.checked = this.fault;
    this.idx = snap.idx;
    this.p = snap.p || 0;
    this.stepOnce = !!snap.stepOnce;
    this.status = snap.status || 'idle';
    if (snap.states && snap.states.length === n) {
      snap.states.forEach(function (st, i) { self._setState(i, st); });
    }
    if (this.status !== 'idle') {
      this.el.log.innerHTML = '';
      this._log(fill(this.t('logStart'), { name: this.sim.name[locale] }));
      this.stages.forEach(function (stage, i) {
        var st = self.states[i];
        var vars = { i: i + 1, n: n, label: stage.label[locale] };
        if (st === 'done') self._log(fill(self.t('logStage'), vars));
        else if (st === 'halted') {
          self._log(fill(self.t('logGate'), vars), 'warn');
          self._log(self.sim.fault.message[locale], 'warn');
          self._log(self.t('logSkip'), 'warn');
        }
      });
      if (this.status === 'done') this._log(this.t('logDone'), 'ok');
    }
    this._inspect(typeof snap.inspected === 'number' ? snap.inspected : 0, false);
    if (this.status === 'idle') this._status(this.t('simIdle'));
    else this._announce();
    if ((this.status === 'running' || this.status === 'paused') && this.idx >= 0 && !this.reduced.matches) {
      var pv = Math.min(this.p, 1).toFixed(3);
      this.nodes[this.idx].style.setProperty('--p', pv);
      if (this.viz) this.viz.progress(this.idx, pv);
    }
    if (this.status === 'running') this._start();
  };

  Sim.prototype.destroy = function () {
    this._stop();
    this.ac.abort();
    if (this.viz) this.viz.destroy();
  };

  V5.Sim = Sim;
})();
