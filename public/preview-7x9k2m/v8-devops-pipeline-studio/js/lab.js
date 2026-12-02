/*
 * Release-Trace-Lab: the interface on top of the simulation in sim.js.
 *
 * One state object (configuration + playhead), one render path per concern.
 * Everything shown is derived from V8Sim results; nothing here knows what a
 * scenario "should" do. Texts come from V8I18n, charts from uPlot.
 *
 * Classic script: exposes globalThis.V8Lab. app.js calls V8Lab.init() once
 * the language is set.
 */
(function (root) {
  'use strict';

  var doc = root.document;
  var Sim = root.V8Sim;
  var I = root.V8I18n;
  var SVGNS = 'http://www.w3.org/2000/svg';

  /* Teaching presets: a configuration plus the event the playhead parks on. */
  var PRESETS = [
    { id: 'abort10', cfg: { strategy: 'canary', scenario: 'errors', traffic: 'normal', drain: true }, park: 'abort' },
    { id: 'lowtraffic', cfg: { strategy: 'canary', scenario: 'errors', traffic: 'low', drain: true }, park: 'paused' },
    { id: 'smoke', cfg: { strategy: 'bluegreen', scenario: 'latency', traffic: 'normal', drain: true }, park: 'switchBack' },
    { id: 'cautious', cfg: { strategy: 'canary', scenario: 'schema', traffic: 'normal', drain: true }, park: 'human' },
    { id: 'drain', cfg: { strategy: 'rolling', scenario: 'healthy', traffic: 'normal', drain: false }, park: 'blip' },
    { id: 'stalled', cfg: { strategy: 'rolling', scenario: 'readiness', traffic: 'normal', drain: true }, park: 'stalled' }
  ];

  var SEED = 42;
  /* Playback: simulated seconds per real second at 1x. */
  var SIM_SECONDS_PER_SECOND = 20;
  var STEP_MODE_INTERVAL_MS = 1100;
  var PAD_RIGHT = 14;
  var LEVEL_RANK = { info: 0, ok: 1, warn: 2, fail: 3 };
  var LEVEL_ICON = { info: 'info', ok: 'circle-check', warn: 'triangle-alert', fail: 'circle-x' };
  var ACTOR_ICON = { controller: 'server', analysis: 'activity', alert: 'bell-ring', human: 'user', world: 'cpu' };
  var PHASE_KIND = {
    promoted: 'done', rolledForward: 'done', warm: 'done',
    aborted: 'halt', switchedBack: 'halt', rolledBack: 'halt',
    stalled: 'wait', paused: 'wait',
    rollout: 'live', analysis: 'live', postAnalysis: 'live', rollForward: 'live'
  };
  var PHASE_ICON = { done: 'circle-check', halt: 'circle-x', wait: 'circle-pause' };
  var POD_STATES = ['starting', 'unready', 'idle', 'serving', 'terminating'];

  var A = null;
  var TICK = 5;
  var dom = {};
  var cache = {};
  var state = {
    ready: false,
    cfg: null,
    run: null,
    cmp: null,
    t: 0,
    tick: -1,
    second: -1,
    playing: false,
    speed: 1,
    raf: 0,
    timer: 0,
    last: 0,
    reduced: false,
    charts: [],
    axis: 46,
    colors: null,
    plot: { left: 46, width: 600 },
    eventTimes: [],
    logItems: [],
    cells: { v41: [], v42: [] },
    currentEventTime: null
  };

  /* ---------------------------------------------------------------- */
  /* Small DOM helpers                                                 */
  /* ---------------------------------------------------------------- */

  function $(id) { return doc.getElementById(id); }

  function el(tag, cls, text) {
    var node = doc.createElement(tag);
    if (cls) { node.className = cls; }
    if (text != null) { node.textContent = text; }
    return node;
  }

  function icon(name, cls) {
    var svg = doc.createElementNS(SVGNS, 'svg');
    svg.setAttribute('class', 'icon' + (cls ? ' ' + cls : ''));
    svg.setAttribute('aria-hidden', 'true');
    var use = doc.createElementNS(SVGNS, 'use');
    use.setAttribute('href', '#i-' + name);
    svg.appendChild(use);
    return svg;
  }

  function swatch(kind) {
    var svg = doc.createElementNS(SVGNS, 'svg');
    svg.setAttribute('class', 'swatch sw-' + kind);
    svg.setAttribute('viewBox', '0 0 18 8');
    svg.setAttribute('aria-hidden', 'true');
    var line = doc.createElementNS(SVGNS, 'line');
    line.setAttribute('x1', '0');
    line.setAttribute('y1', '4');
    line.setAttribute('x2', '18');
    line.setAttribute('y2', '4');
    svg.appendChild(line);
    return svg;
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  function F() { return I.f(); }

  /* ---------------------------------------------------------------- */
  /* Code highlighting (manifest here, note artifacts via app.js)      */
  /* ---------------------------------------------------------------- */

  function yamlValue(s) {
    return esc(s).replace(/(\$\{\{.*?\}\})/g, '<span class="tok-x">$1</span>');
  }

  function yamlLine(line) {
    var full = /^(\s*)(#.*)$/.exec(line);
    if (full) { return esc(full[1]) + '<span class="tok-c">' + esc(full[2]) + '</span>'; }
    var at = line.search(/\s#\s/);
    var code = at >= 0 ? line.slice(0, at) : line;
    var comment = at >= 0 ? line.slice(at) : '';
    var key = /^(\s*(?:-\s+)?)([A-Za-z0-9_.\/-]+)(:)(?=\s|$)/.exec(code);
    var out = key
      ? esc(key[1]) + '<span class="tok-k">' + esc(key[2]) + '</span>:' + yamlValue(code.slice(key[0].length))
      : yamlValue(code);
    return out + (comment ? '<span class="tok-c">' + esc(comment) + '</span>' : '');
  }

  function diffLine(line) {
    var first = line.trim().charAt(0);
    var cls = first === '+' ? 'tok-add' : first === '-' ? 'tok-del' : first === '~' ? 'tok-chg' : first === '#' ? 'tok-c' : '';
    return cls ? '<span class="' + cls + '">' + esc(line) + '</span>' : esc(line);
  }

  function highlight(text, lang) {
    var fn = lang === 'diff' ? diffLine : yamlLine;
    return String(text).split('\n').map(fn).join('\n');
  }

  /* ---------------------------------------------------------------- */
  /* Simulation access                                                 */
  /* ---------------------------------------------------------------- */

  function keyOf(cfg) {
    return cfg.strategy + '.' + cfg.scenario + '.' + cfg.traffic + '.' + (cfg.drain ? 'on' : 'off');
  }

  function getRun(cfg) {
    var key = keyOf(cfg);
    if (!cache[key]) {
      cache[key] = Sim.run({ strategy: cfg.strategy, scenario: cfg.scenario, traffic: cfg.traffic, drain: cfg.drain, seed: SEED });
    }
    return cache[key];
  }

  function getCompare(cfg) {
    var out = {};
    Sim.STRATEGIES.forEach(function (s) {
      out[s] = getRun({ strategy: s, scenario: cfg.scenario, traffic: cfg.traffic, drain: cfg.drain });
    });
    return out;
  }

  function getWhatIf(cfg, at) {
    var key = keyOf(cfg) + '?rollback@' + at;
    if (!cache[key]) {
      cache[key] = Sim.whatIfRollback({ strategy: cfg.strategy, scenario: cfg.scenario, traffic: cfg.traffic, drain: cfg.drain, seed: SEED }, at);
    }
    return cache[key];
  }

  function firstEvent(run, kind, pred) {
    for (var i = 0; i < run.events.length; i++) {
      var e = run.events[i];
      if (e.kind === kind && (!pred || pred(e))) { return e; }
    }
    return null;
  }

  function isDecision(e) { return e.decision && e.decision !== 'none' && e.decision !== 'wait'; }

  /* Where the playhead parks when a run is loaded. Nothing autoplays. */
  function parkTime(run, kind) {
    var e = kind ? firstEvent(run, kind, kind === 'human' ? isDecision : null) : null;
    if (!e) {
      for (var i = 0; i < run.events.length && !e; i++) {
        var c = run.events[i];
        if (c.actor !== 'world' && (c.level === 'warn' || c.level === 'fail')) { e = c; }
      }
    }
    if (e) { return e.t; }
    return run.outcome.at != null ? run.outcome.at : 0;
  }

  /* ---------------------------------------------------------------- */
  /* Verdict: computed from outcome, metrics and events                */
  /* ---------------------------------------------------------------- */

  function whichMetric(e) {
    if (e.errorRatio != null && e.errorRatio > A.analysis.maxErrorRatio) {
      return { metric: 'error', observed: e.errorRatio, threshold: A.analysis.maxErrorRatio };
    }
    return { metric: 'latency', observed: e.p95Ms, threshold: A.analysis.maxP95Ms };
  }

  function verdictFor(run, full) {
    var o = run.outcome;
    var m = run.metrics;
    var cfg = run.config;
    var f = F();
    var V = I.get('verdict');
    var stopped = o.result === 'aborted' || o.result === 'switchedBack' || o.result === 'rolledBack';
    var blipsOnly = m.impactRequests > 0 && m.failed502 === m.impactRequests;
    var otherFailed = m.failedRequests - m.failed502;
    var level;
    var stateText;

    if (o.result === 'incomplete') {
      level = 'warn'; stateText = V.state.incomplete;
    } else if (o.result === 'rolledForward') {
      level = 'fail'; stateText = V.state.rolledForward;
    } else if (!stopped) {
      if (o.stableCompromised && m.impactRequests > 0 && !blipsOnly) {
        level = 'fail'; stateText = V.state.compromised;
      } else if (o.latentDefect) {
        level = 'warn'; stateText = V.state.latent;
      } else if (blipsOnly) {
        level = 'warn'; stateText = V.state.blips;
      } else if (m.impactRequests > 0) {
        level = 'fail'; stateText = V.state.promotedImpact;
      } else if (o.humanSignOff) {
        level = 'warn'; stateText = V.state.signOff;
      } else {
        level = 'ok'; stateText = V.state.cleanPromoted;
      }
    } else if (m.impactRequests === 0) {
      level = o.by === 'human' ? 'warn' : 'ok';
      stateText = o.by === 'human' ? V.state.stoppedByHand : V.state.cleanStopped;
    } else if (blipsOnly && o.by === 'human') {
      level = 'warn'; stateText = V.state.stoppedByHand;
    } else if (m.maxCandidateShare >= 0.999) {
      level = 'fail'; stateText = V.state.stoppedLate;
    } else if (o.by === 'human') {
      level = 'warn'; stateText = V.state.stoppedByHand;
    } else {
      level = 'warn';
      stateText = V.state.stoppedPartial(o.abortWeight != null && o.abortWeight > 0 ? o.abortWeight : Math.round(m.maxCandidateShare * 100));
    }

    var out = { level: level, state: stateText, headline: '', detail: '', figures: [] };
    if (!full) { return out; }

    /* ---- headline ---- */
    var v = {
      strategyName: I.strategyName(cfg.strategy),
      result: o.result,
      replicas: A.replicas,
      settle: m.secondsToSettle,
      steps: A.canary.steps.length,
      minRequests: A.analysis.minRequests,
      abortWeight: o.abortWeight
    };
    var alert = firstEvent(run, 'alert');
    var human = firstEvent(run, 'human', isDecision);
    var paused = firstEvent(run, 'paused');
    var stall = firstEvent(run, 'stalled');
    var abort = firstEvent(run, 'abort');
    var back = firstEvent(run, 'switchBack');
    var key = 'generic';

    if (human) { v.humanAt = human.t; }
    if (alert) { v.alertRule = alert.rule; v.alertAt = alert.t; }
    if (paused) { v.pauseWeight = paused.weight; v.pauseRequests = paused.requests; }

    if (o.reason === 'deadline' && abort) {
      key = 'deadline';
      v.deadline = abort;
    } else if (cfg.strategy === 'rolling') {
      if (o.result === 'promoted') {
        key = 'rolling.promoted';
      } else if (o.stalled && stall && human) {
        key = 'rolling.stalled';
        v.stall = stall;
      } else if (alert && human) {
        key = 'rolling.rolledBack';
      }
    } else if (cfg.strategy === 'bluegreen') {
      if (o.result === 'promoted') {
        var post = firstEvent(run, 'analysisDone', function (e) { return e.stage === 'post'; });
        key = 'bluegreen.promoted';
        v.windows = post ? post.measured : A.analysis.count;
      } else if (o.reason === 'smokeFailed' && abort) {
        key = 'bluegreen.smokeFailed';
        Object.assign(v, whichMetric(abort));
        v.requests = abort.requests;
      } else if (o.result === 'switchedBack' && back) {
        key = 'bluegreen.switchedBack';
        Object.assign(v, whichMetric(back));
        v.switchAfter = back.after;
      }
    } else if (cfg.strategy === 'canary') {
      if (o.result === 'promoted') {
        key = o.humanSignOff && paused ? 'canary.signOff' : 'canary.promoted';
      } else if (o.result === 'rolledForward' && human) {
        key = paused ? 'canary.rolledForwardPaused' : 'canary.rolledForward';
        v.stableErrorRatio = human.stable ? human.stable.errorRatio : null;
      } else if (o.reason === 'analysisFailed' && abort) {
        var done = firstEvent(run, 'analysisDone', function (e) { return e.result === 'failed'; });
        key = 'canary.analysisFailed';
        Object.assign(v, whichMetric(abort));
        v.failedWindows = done ? done.failed : 0;
        v.measuredWindows = done ? done.measured : 0;
      } else if (o.reason === 'human' && paused && human) {
        key = 'canary.humanAbort';
      }
    }
    out.headline = V.headline[key](v, f);

    /* ---- detail ---- */
    var D = V.detail;
    var parts = [];
    var total = m.totalRequests;
    var share = f.share(total > 0 ? m.impactRequests / total : 0);
    var horizon = f.dur(A.horizonSeconds);
    if (m.impactRequests === 0) {
      parts.push(D.none);
    } else {
      if (otherFailed > 0 && m.slowRequests > 0) {
        parts.push(D.both(m.failedRequests, m.slowRequests, total, share, horizon, f));
      } else if (m.slowRequests > 0) {
        parts.push(D.slow(m.slowRequests, total, share, A.slo.p95Ms, horizon, f));
      } else if (otherFailed > 0) {
        parts.push(D.failed(m.failedRequests, total, share, horizon, f));
      }
      if (m.failed502 > 0) {
        /* failedRequests already contains the 502s; a slow-only sentence does not. */
        parts.push(otherFailed > 0 || m.slowRequests > 0 ? D.blipsOf(m.failed502, otherFailed > 0, f) : D.blips(m.failed502, total, share, horizon, f));
        if (blipsOnly && !stopped && !o.latentDefect) { parts.push(D.blipsHealthy); }
      }
      if (o.stableCompromised && otherFailed > 0) {
        parts.push(D.compromised);
        var at = human ? human.t : (o.at != null ? o.at + TICK : A.deployAtSeconds + 60);
        var w = getWhatIf(cfg, at);
        if (w.metrics.failedRequests > m.failedRequests) {
          parts.push(D.whatIf(w.metrics.failedRequests, m.failedRequests, f));
        }
      } else if (stopped && m.maxCandidateShare > 0 && m.maxCandidateShare < 0.999) {
        parts.push(D.maxShare(Math.round(m.maxCandidateShare * 100)));
      }
    }
    if (stopped && m.maxCandidateShare === 0) { parts.push(D.neverSeen); }
    if (o.latentDefect) { parts.push(D.latent); }
    if (o.humanSignOff && !o.latentDefect && m.impactRequests === 0) { parts.push(D.signOff); }
    out.detail = parts.join(' ');

    /* ---- figures ---- */
    var G = V.figure;
    out.figures = [
      [G.impact, f.n(m.impactRequests)],
      [G.impactShare, share],
      [G.maxShare, f.pct(Math.round(m.maxCandidateShare * 100), 0)],
      [G.settle, m.secondsToSettle == null ? '–' : f.dur(m.secondsToSettle)],
      [G.human, String(m.humanActions)],
      [G.peakPods, String(m.peakPods)]
    ];
    return out;
  }

  /* ---------------------------------------------------------------- */
  /* Static parts of the lab (rebuilt on language change)              */
  /* ---------------------------------------------------------------- */

  function renderPresets() {
    var texts = I.get('presets');
    dom.presets.textContent = '';
    PRESETS.forEach(function (p) {
      var b = el('button', 'preset');
      b.type = 'button';
      b.dataset.preset = p.id;
      b.setAttribute('aria-pressed', 'false');
      b.appendChild(el('span', 'preset-title', texts[p.id].title));
      b.appendChild(el('span', 'preset-meta', texts[p.id].meta));
      dom.presets.appendChild(b);
    });
  }

  function renderLegends() {
    var states = I.get('podState');
    dom.podLegend.textContent = '';
    POD_STATES.forEach(function (s) {
      var li = el('li');
      li.appendChild(el('span', 'seg-sample is-' + s));
      li.appendChild(doc.createTextNode(states[s]));
      dom.podLegend.appendChild(li);
    });
    dom.seriesLegend.textContent = '';
    [['v41', 'legend.v41'], ['v42', 'legend.v42'], ['syn', 'legend.syn'], ['total', 'legend.total'], ['limit', 'legend.limit']].forEach(function (pair) {
      var li = el('li');
      li.appendChild(swatch(pair[0]));
      li.appendChild(doc.createTextNode(I.t(pair[1])));
      dom.seriesLegend.appendChild(li);
    });
  }

  function assumeValue(v) {
    if (Array.isArray(v)) { return v.join(', '); }
    if (v && typeof v === 'object') {
      return Object.keys(v).map(function (k) { return k + ' ' + assumeValue(v[k]); }).join(', ');
    }
    return String(v);
  }

  function renderAssumptions() {
    var groups = I.get('assume').group;
    var base = {};
    var list = [];
    Object.keys(A).forEach(function (k) {
      if (A[k] && typeof A[k] === 'object' && !Array.isArray(A[k])) { list.push([k, A[k]]); } else { base[k] = A[k]; }
    });
    list.unshift(['base', base]);
    list.push(['faults', Sim.FAULT_PROFILES]);
    dom.assumptions.textContent = '';
    list.forEach(function (g) {
      var row = el('div');
      row.appendChild(el('dt', '', groups[g[0]] || g[0]));
      var dd = el('dd');
      Object.keys(g[1]).forEach(function (k) {
        var item = el('span');
        item.appendChild(doc.createTextNode(k + ' '));
        item.appendChild(el('b', '', assumeValue(g[1][k]) || '{}'));
        dd.appendChild(item);
      });
      row.appendChild(dd);
      dom.assumptions.appendChild(row);
    });
  }

  /* ---------------------------------------------------------------- */
  /* Per-run rendering                                                 */
  /* ---------------------------------------------------------------- */

  function syncControls() {
    var cfg = state.cfg;
    var values = { scenario: cfg.scenario, strategy: cfg.strategy, traffic: cfg.traffic, drain: cfg.drain ? 'on' : 'off' };
    Object.keys(values).forEach(function (name) {
      var radios = dom.controls.elements[name];
      for (var i = 0; i < radios.length; i++) { radios[i].checked = radios[i].value === values[name]; }
    });
    var key = keyOf(cfg);
    var buttons = dom.presets.querySelectorAll('.preset');
    for (var j = 0; j < buttons.length; j++) {
      var preset = presetById(buttons[j].dataset.preset);
      buttons[j].setAttribute('aria-pressed', String(keyOf(preset.cfg) === key));
    }
    dom.hint.textContent = I.t('hint', key, SEED, state.run.ticks, TICK);
  }

  function presetById(id) {
    for (var i = 0; i < PRESETS.length; i++) { if (PRESETS[i].id === id) { return PRESETS[i]; } }
    return null;
  }

  function renderVerdict() {
    var v = verdictFor(state.run, true);
    dom.verdict.dataset.level = v.level;
    dom.verdictIcon.setAttribute('href', '#i-' + LEVEL_ICON[v.level]);
    dom.verdictState.textContent = v.state;
    dom.verdictHeadline.textContent = v.headline;
    dom.verdictDetail.textContent = v.detail;
    dom.verdictFigures.textContent = '';
    v.figures.forEach(function (pair) {
      var row = el('div');
      row.appendChild(el('dt', '', pair[0]));
      row.appendChild(el('dd', '', pair[1]));
      dom.verdictFigures.appendChild(row);
    });
  }

  function eventText(e) {
    var table = I.get('event');
    var fn = table[e.kind];
    return fn ? fn(e, F(), A) : { title: e.kind, detail: '' };
  }

  function renderRuler() {
    var run = state.run;
    var end = run.viewEnd;
    var f = F();
    var width = state.plot.width || 600;
    var steps = [30, 60, 120, 180, 300, 600];
    var step = steps[steps.length - 1];
    for (var i = 0; i < steps.length; i++) {
      if (steps[i] / end * width >= 54) { step = steps[i]; break; }
    }
    dom.ruler.textContent = '';
    dom.gridlines.textContent = '';
    for (var t = 0; t <= end; t += step) {
      var tick = el('span', 'ruler-tick', f.clock(t));
      tick.style.left = (t / end * 100) + '%';
      dom.ruler.appendChild(tick);
      var line = el('span', 'gridline');
      line.style.left = (t / end * 100) + '%';
      dom.gridlines.appendChild(line);
    }
    /* One marker per moment; its shape follows the most severe event there. */
    var groups = {};
    var order = [];
    run.events.forEach(function (e) {
      if (e.t > end) { return; }
      if (!groups[e.t]) { groups[e.t] = { t: e.t, level: 'info', titles: [] }; order.push(e.t); }
      var g = groups[e.t];
      if (LEVEL_RANK[e.level] > LEVEL_RANK[g.level]) { g.level = e.level; }
      g.titles.push(eventText(e).title);
    });
    order.forEach(function (time) {
      var g = groups[time];
      var mark = el('span', 'marker');
      mark.dataset.level = g.level;
      mark.dataset.t = String(g.t);
      mark.style.left = (g.t / end * 100) + '%';
      mark.title = f.clock(g.t) + ' ' + g.titles.join(' / ');
      mark.setAttribute('aria-hidden', 'true');
      dom.ruler.appendChild(mark);
    });
  }

  function renderPhases() {
    var run = state.run;
    var end = run.viewEnd;
    var f = F();
    var width = state.plot.width || 600;
    dom.phases.textContent = '';
    run.phases.forEach(function (p) {
      if (p.from >= end) { return; }
      var to = Math.min(p.to, end);
      var label = I.t('phase', p.id, p.weight);
      var kind = PHASE_KIND[p.id] || 'idle';
      var node = el('div', 'phase');
      node.dataset.kind = kind;
      node.style.left = (p.from / end * 100) + '%';
      node.style.width = ((to - p.from) / end * 100) + '%';
      node.title = label + ' (' + f.clock(p.from) + ' – ' + f.clock(to) + ')';
      if ((to - p.from) / end * width < 44) { node.classList.add('is-tight'); }
      if (PHASE_ICON[kind]) { node.appendChild(icon(PHASE_ICON[kind])); }
      node.appendChild(el('span', '', label));
      dom.phases.appendChild(node);
    });
  }

  function renderPods() {
    var run = state.run;
    var end = run.viewEnd;
    dom.pods.textContent = '';
    ['v41', 'v42'].forEach(function (version) {
      var group = el('div', 'pod-group');
      group.dataset.version = version;
      group.style.setProperty('--rows', String(run.rows[version]));
      var name = el('span', 'track-name');
      name.appendChild(el('b', '', version));
      // The role does not fit the narrow axis column; the legends spell it out for sighted readers.
      name.appendChild(el('span', 'sr-only', ' ' + I.t('role.' + version)));
      group.appendChild(name);
      var plot = el('div', 'plot');
      run.pods.forEach(function (pod) {
        if (pod.version !== version) { return; }
        pod.segments.forEach(function (s) {
          if (s.from >= end) { return; }
          var seg = el('span', 'seg is-' + s.state);
          seg.style.setProperty('--from', String(s.from / end));
          seg.style.setProperty('--len', String((Math.min(s.to, end) - s.from) / end));
          seg.style.setProperty('--slot', String(pod.slot));
          plot.appendChild(seg);
        });
      });
      group.appendChild(plot);
      dom.pods.appendChild(group);
    });
  }

  function renderNowSkeleton() {
    var run = state.run;
    dom.now.textContent = '';
    dom.nowTime = el('p', 'now-time');
    dom.now.appendChild(dom.nowTime);
    state.cells = { v41: [], v42: [] };
    dom.nowStats = {};
    dom.nowCells = {};
    ['v41', 'v42'].forEach(function (version) {
      var row = el('div', 'now-row');
      row.dataset.version = version;
      var head = el('div', 'now-head');
      var ver = el('span', 'now-ver');
      ver.appendChild(swatch(version));
      ver.appendChild(doc.createTextNode(I.t('pods.row', version, I.t('role.' + version))));
      head.appendChild(ver);
      dom.nowStats[version] = el('span', 'now-stats');
      head.appendChild(dom.nowStats[version]);
      row.appendChild(head);
      var cells = el('div', 'now-cells');
      cells.setAttribute('role', 'img');
      for (var i = 0; i < run.rows[version]; i++) {
        var c = el('span', 'cell is-empty');
        cells.appendChild(c);
        state.cells[version].push(c);
      }
      dom.nowCells[version] = cells;
      row.appendChild(cells);
      dom.now.appendChild(row);
    });
    var share = el('dl', 'now-share');
    share.appendChild(el('dt', '', I.t('now.share')));
    dom.nowShare = el('dd');
    share.appendChild(dom.nowShare);
    dom.now.appendChild(share);
    dom.nowBar = el('div', 'share-bar');
    dom.nowBar.setAttribute('aria-hidden', 'true');
    dom.now.appendChild(dom.nowBar);
  }

  function renderLog() {
    var run = state.run;
    var f = F();
    var actors = I.get('actor');
    dom.log.textContent = '';
    state.logItems = [];
    run.events.forEach(function (e) {
      if (e.t > run.viewEnd) { return; }
      var text = eventText(e);
      var li = el('li', 'log-item');
      li.dataset.level = e.level;
      var jump = el('button', 'log-jump', f.clock(e.t));
      jump.type = 'button';
      jump.dataset.t = String(e.t);
      jump.setAttribute('aria-label', I.t('log.jump', f.clock(e.t)));
      li.appendChild(jump);
      var body = el('div', 'log-body');
      var actor = el('p', 'log-actor');
      actor.appendChild(icon(ACTOR_ICON[e.actor] || 'info'));
      actor.appendChild(doc.createTextNode(actors[e.actor] || e.actor));
      if (e.actor === 'world') { actor.title = I.t('actor.world.title'); }
      body.appendChild(actor);
      var title = el('p', 'log-title');
      title.appendChild(icon(LEVEL_ICON[e.level] || 'info'));
      title.appendChild(el('span', '', text.title));
      body.appendChild(title);
      if (text.detail) { body.appendChild(el('p', 'log-detail', text.detail)); }
      li.appendChild(body);
      dom.log.appendChild(li);
      state.logItems.push({ t: e.t, node: li });
    });
  }

  function renderScore() {
    var S = I.get('score');
    var f = F();
    var cmp = state.cmp;
    var ids = Sim.STRATEGIES;
    var impacts = ids.map(function (id) { return cmp[id].metrics.impactRequests; });
    var max = Math.max.apply(null, impacts);
    var min = Math.min.apply(null, impacts);

    dom.scorecard.textContent = '';
    var summary = dom.scoreSummary;
    if (max === min) {
      summary.textContent = max === 0 ? S.tie : S.tieSome(max, f);
    } else {
      summary.textContent = S.summary(
        I.strategyName(ids[impacts.indexOf(min)]), min,
        I.strategyName(ids[impacts.indexOf(max)]), max, f
      );
    }

    ids.forEach(function (id, i) {
      var run = cmp[id];
      var m = run.metrics;
      var v = verdictFor(run, false);
      var shown = id === state.cfg.strategy;
      var card = el('article', 'score' + (shown ? ' is-shown' : ''));
      card.setAttribute('aria-labelledby', 'score-name-' + id);

      var head = el('header', 'score-head');
      var name = el('h4', 'score-name', I.strategyName(id));
      name.id = 'score-name-' + id;
      head.appendChild(name);
      var pick = el('button', 'score-pick', shown ? S.shown : S.show(I.strategyName(id)));
      pick.type = 'button';
      pick.dataset.strategy = id;
      pick.setAttribute('aria-pressed', String(shown));
      head.appendChild(pick);
      card.appendChild(head);

      var st = el('p', 'score-state');
      st.dataset.level = v.level;
      st.appendChild(icon(LEVEL_ICON[v.level]));
      st.appendChild(el('span', '', v.state));
      card.appendChild(st);

      var impact = el('dl', 'score-impact');
      var dt = el('dt');
      dt.appendChild(el('span', '', S.impact));
      if (max !== min && impacts[i] === min) {
        var low = el('span', 'score-rank');
        low.appendChild(icon('check'));
        low.appendChild(doc.createTextNode(S.lowest));
        dt.appendChild(low);
      } else if (max !== min && impacts[i] === max) {
        var high = el('span', 'score-rank');
        high.appendChild(icon('flag'));
        high.appendChild(doc.createTextNode(S.highest));
        dt.appendChild(high);
      }
      impact.appendChild(dt);
      impact.appendChild(el('dd', '', f.n(impacts[i])));
      card.appendChild(impact);
      var bar = el('div', 'score-bar');
      bar.style.setProperty('--share', String(max > 0 ? impacts[i] / max : 0));
      bar.setAttribute('role', 'img');
      bar.setAttribute('aria-label', S.barAria(impacts[i], max, f));
      card.appendChild(bar);

      var rows = el('dl', 'score-rows');
      [
        [S.maxShare, f.pct(Math.round(m.maxCandidateShare * 100), 0)],
        [S.settle, m.secondsToSettle == null ? '–' : f.dur(m.secondsToSettle)],
        [S.human, String(m.humanActions)],
        [S.peakPods, String(m.peakPods)],
        [S.final, run.outcome.finalVersion]
      ].forEach(function (pair) {
        var row = el('div');
        row.appendChild(el('dt', '', pair[0]));
        row.appendChild(el('dd', '', pair[1]));
        rows.appendChild(row);
      });
      card.appendChild(rows);
      dom.scorecard.appendChild(card);
    });
  }

  /* ---------------------------------------------------------------- */
  /* Manifest preview                                                  */
  /* ---------------------------------------------------------------- */

  function manifestLines(cfg) {
    var L = [];
    function add(text, mark) { L.push({ text: text, mark: mark || '' }); }

    function podTemplate() {
      add('  template:');
      add('    spec:');
      add('      terminationGracePeriodSeconds: ' + A.pod.terminationSeconds);
      add('      containers:');
      add('        - name: api');
      add('          image: registry.example.com/demo-api:v42');
      add('          readinessProbe:');
      add('            httpGet: { path: /readyz, port: 8080 }');
      add('            periodSeconds: ' + TICK);
      if (cfg.drain) {
        add('          lifecycle:', 'D');
        add('            preStop:', 'D');
        add('              sleep: { seconds: 5 }   # leave the endpoints first, then stop', 'D');
      } else {
        add('          # no preStop hook: the pod gets SIGTERM while the', 'D');
        add('          # load balancer still routes to it (' + A.drain.blipSeconds + ' s in this model)', 'D');
      }
    }

    function analysisTemplate() {
      var an = A.analysis;
      add('---');
      add('apiVersion: argoproj.io/v1alpha1');
      add('kind: AnalysisTemplate');
      add('metadata:');
      add('  name: slo-window');
      add('  namespace: demo');
      add('spec:');
      add('  metrics:');
      add('    - name: errors-and-p95');
      add('      interval: ' + an.intervalSeconds + 's');
      add('      count: ' + an.count);
      add('      failureLimit: ' + an.failureLimit);
      add('      inconclusiveLimit: ' + an.inconclusiveLimit);
      add('      # result = [requests, errorRatio, p95Ms]; below ' + an.minRequests + ' requests');
      add('      # neither condition holds and the window is inconclusive');
      add('      successCondition: result[0] >= ' + an.minRequests + ' && result[1] <= ' + an.maxErrorRatio + ' && result[2] <= ' + an.maxP95Ms);
      add('      failureCondition: result[0] >= ' + an.minRequests + ' && (result[1] > ' + an.maxErrorRatio + ' || result[2] > ' + an.maxP95Ms + ')');
      add('      provider:');
      add('        prometheus:');
      add('          address: https://prometheus.example.com');
      add('          query: demo_api_window{service="demo-api"}   # shortened');
    }

    if (cfg.strategy === 'rolling') {
      var ro = A.rolling;
      add('apiVersion: apps/v1');
      add('kind: Deployment', 'S');
      add('metadata:');
      add('  name: demo-api');
      add('  namespace: demo');
      add('spec:');
      add('  replicas: ' + A.replicas);
      add('  minReadySeconds: ' + A.pod.minReadySeconds);
      add('  progressDeadlineSeconds: ' + ro.progressDeadlineSeconds + '   # reports a stall, never rolls back', 'S');
      add('  strategy:', 'S');
      add('    type: RollingUpdate', 'S');
      add('    rollingUpdate:', 'S');
      add('      maxSurge: ' + ro.maxSurgePercent + '%', 'S');
      add('      maxUnavailable: ' + ro.maxUnavailablePercent + '%', 'S');
      podTemplate();
      return L;
    }

    add('apiVersion: argoproj.io/v1alpha1');
    add('kind: Rollout', 'S');
    add('metadata:');
    add('  name: demo-api');
    add('  namespace: demo');
    add('spec:');
    add('  replicas: ' + A.replicas);
    add('  minReadySeconds: ' + A.pod.minReadySeconds);
    if (cfg.strategy === 'bluegreen') {
      var bg = A.blueGreen;
      add('  progressDeadlineSeconds: ' + bg.progressDeadlineSeconds);
      add('  progressDeadlineAbort: true', 'S');
      add('  strategy:', 'S');
      add('    blueGreen:', 'S');
      add('      activeService: demo-api', 'S');
      add('      previewService: demo-api-preview', 'S');
      add('      previewReplicaCount: ' + bg.previewReplicas, 'S');
      add('      prePromotionAnalysis:   # synthetic: ' + bg.smokeRpsPerPod + ' rps per pod for ' + bg.smokeSeconds + ' s', 'S');
      add('        templates: [{ templateName: smoke }]', 'S');
      add('      postPromotionAnalysis:', 'S');
      add('        templates: [{ templateName: slo-window }]', 'S');
      add('      scaleDownDelaySeconds: ' + bg.scaleDownDelaySeconds, 'S');
      add('      abortScaleDownDelaySeconds: ' + bg.abortScaleDownDelaySeconds, 'S');
    } else {
      var ca = A.canary;
      add('  progressDeadlineSeconds: ' + ca.progressDeadlineSeconds);
      add('  progressDeadlineAbort: true', 'S');
      add('  strategy:', 'S');
      add('    canary:', 'S');
      add('      stableService: demo-api-stable', 'S');
      add('      canaryService: demo-api-canary', 'S');
      add('      trafficRouting:', 'S');
      add('        nginx: { stableIngress: demo-api }', 'S');
      add('      steps:', 'S');
      ca.steps.slice(0, -1).forEach(function (w) {
        add('        - setWeight: ' + w, 'S');
        add('        - analysis: { templates: [{ templateName: slo-window }] }', 'S');
      });
      add('      scaleDownDelaySeconds: ' + ca.scaleDownDelaySeconds, 'S');
      add('      abortScaleDownDelaySeconds: ' + ca.abortScaleDownDelaySeconds, 'S');
    }
    podTemplate();
    analysisTemplate();
    return L;
  }

  function renderManifest() {
    var M = I.get('manifest');
    dom.manifestFile.textContent = M.file[state.cfg.strategy];
    dom.manifest.innerHTML = manifestLines(state.cfg).map(function (l) {
      return '<span class="ln"' + (l.mark ? ' data-mark="' + l.mark + '"' : '') + '>' + (yamlLine(l.text) || ' ') + '</span>';
    }).join('');
    dom.manifestLegend.textContent = '';
    dom.manifestLegend.appendChild(el('span', '', M.legendStrategy));
    dom.manifestLegend.appendChild(el('span', '', M.legendDrain));
  }

  /* ---------------------------------------------------------------- */
  /* Charts (uPlot)                                                    */
  /* ---------------------------------------------------------------- */

  /* Resolve the theme colours once per theme through a probe element. */
  function colors() {
    if (state.colors) { return state.colors; }
    var probe = el('span');
    probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none';
    dom.stack.appendChild(probe);
    var out = {};
    ['ink', 'ink-2', 'ink-3', 'line', 'sheet', 'accent', 'v41', 'fail'].forEach(function (name) {
      probe.style.color = 'var(--' + name + ')';
      out[name] = root.getComputedStyle(probe).color;
    });
    dom.stack.removeChild(probe);
    state.colors = out;
    return out;
  }

  function alpha(color, a) {
    var m = /rgba?\(([^)]+)\)/.exec(color);
    if (!m) { return color; }
    var parts = m[1].split(/[\s,\/]+/).filter(Boolean).slice(0, 3);
    return 'rgba(' + parts.join(', ') + ', ' + a + ')';
  }

  function niceMax(max, floor) {
    if (!(max > 0)) { return floor; }
    var mult = [1, 2, 3, 4, 5, 6, 8, 10];
    var p = Math.pow(10, Math.floor(Math.log(max) / Math.LN10));
    var out = 10 * p;
    for (var i = 0; i < mult.length; i++) {
      if (mult[i] * p >= max * 1.02) { out = mult[i] * p; break; }
    }
    return Math.max(out, floor);
  }

  /* Y ranges are shared by the three strategies, so switching does not rescale. */
  function seriesMax(keys) {
    var max = 0;
    Sim.STRATEGIES.forEach(function (id) {
      var run = state.cmp[id];
      var n = Math.min(run.ticks, run.viewEnd / TICK);
      keys.forEach(function (k) {
        var a = run.series[k];
        for (var i = 0; i < n; i++) { if (a[i] != null && a[i] > max) { max = a[i]; } }
      });
    });
    return max;
  }

  function chartDefs() {
    var f = F();
    return [
      { id: 'traffic', host: dom.chartTraffic, name: I.s('chart.traffic'), series: [['rps41', 'v41'], ['rps42', 'v42'], ['rpsSyn', 'syn']],
        max: niceMax(seriesMax(['rps41', 'rps42', 'rpsSyn']), 10) },
      { id: 'errors', host: dom.chartErrors, name: I.s('chart.errors'), series: [['errTotal', 'total'], ['err41', 'v41'], ['err42', 'v42']],
        max: niceMax(seriesMax(['errTotal', 'err41', 'err42']), 2), limit: A.slo.errorRatio * 100, limitText: f.pct(A.slo.errorRatio * 100) },
      { id: 'latency', host: dom.chartLatency, name: I.s('chart.latency'), series: [['p9541', 'v41'], ['p9542', 'v42']],
        max: niceMax(seriesMax(['p9541', 'p9542']), 600), limit: A.slo.p95Ms, limitText: f.ms(A.slo.p95Ms) },
      { id: 'saturation', host: dom.chartSaturation, name: I.s('chart.saturation'), series: [['saturation', 'sat']],
        max: niceMax(seriesMax(['saturation']), 100) }
    ];
  }

  function destroyCharts() {
    state.charts.forEach(function (c) { c.u.destroy(); });
    state.charts = [];
  }

  function axisWidth() {
    return dom.stack.clientWidth < 520 ? 40 : 46;
  }

  function buildCharts() {
    var UPlot = root.uPlot;
    destroyCharts();
    if (!UPlot || !state.run) { return; }
    var c = colors();
    var f = F();
    var run = state.run;
    var n = Math.min(run.ticks, run.viewEnd / TICK);
    var xs = run.series.t.slice(0, n);
    xs.push(run.viewEnd);
    var stepped = UPlot.paths && UPlot.paths.stepped ? UPlot.paths.stepped({ align: 1 }) : null;
    var style = {
      v41: { stroke: c.v41, width: 1.5, dash: [5, 3] },
      v42: { stroke: c.accent, width: 2.25 },
      syn: { stroke: c['ink-3'], width: 1.5, dash: [1.5, 3], cap: 'round' },
      total: { stroke: c.ink, width: 1.25, fill: alpha(c.fail, 0.16) },
      sat: { stroke: c.ink, width: 1.5, fill: alpha(c.ink, 0.07) }
    };
    state.axis = axisWidth();

    chartDefs().forEach(function (def) {
      var data = [xs];
      var seriesOpts = [{}];
      def.series.forEach(function (pair) {
        var col = run.series[pair[0]].slice(0, n);
        col.push(col[n - 1]);
        data.push(col);
        var s = { points: { show: false }, spanGaps: false };
        Object.keys(style[pair[1]]).forEach(function (k) { s[k] = style[pair[1]][k]; });
        if (stepped) { s.paths = stepped; }
        seriesOpts.push(s);
      });
      var yMax = def.max;
      var opts = {
        width: Math.max(120, def.host.clientWidth),
        height: Math.max(60, def.host.clientHeight),
        padding: [8, PAD_RIGHT, 8, 0],
        legend: { show: false },
        cursor: { show: false },
        select: { show: false },
        scales: {
          x: { time: false, range: [0, run.viewEnd] },
          y: { range: [0, yMax] }
        },
        axes: [
          { show: false },
          {
            size: state.axis,
            gap: 6,
            font: '500 condensed 11px "Martian Mono", ui-monospace, monospace',
            stroke: c['ink-3'],
            splits: function () { return [0, yMax / 2, yMax]; },
            values: function (u, vals) {
              return vals.map(function (v) { return f.d(v, v % 1 === 0 ? 0 : 1); });
            },
            grid: { stroke: c.line, width: 1 },
            ticks: { show: false }
          }
        ],
        series: seriesOpts,
        hooks: {
          draw: [function (u) {
            if (def.limit == null || def.limit > yMax) { return; }
            var ctx = u.ctx;
            var pr = UPlot.pxRatio || root.devicePixelRatio || 1;
            var y = Math.round(u.valToPos(def.limit, 'y', true)) + 0.5;
            ctx.save();
            ctx.beginPath();
            ctx.setLineDash([4 * pr, 3 * pr]);
            ctx.lineWidth = pr;
            ctx.strokeStyle = c.fail;
            ctx.moveTo(u.bbox.left, y);
            ctx.lineTo(u.bbox.left + u.bbox.width, y);
            ctx.stroke();
            ctx.restore();
          }]
        }
      };
      def.host.textContent = '';
      def.host.setAttribute('role', 'img');
      def.host.setAttribute('aria-label', I.t('chart.aria', def.name));
      var u = new UPlot(opts, data, def.host);
      u.over.appendChild(el('div', 'veil'));
      var label = null;
      if (def.limit != null && def.limit <= yMax) {
        label = el('span', 'limit-label', I.t('limit.slo', def.limitText));
        u.over.appendChild(label);
      }
      state.charts.push({ u: u, def: def, label: label });
    });
    settlePlot();
  }

  function placeLimitLabels() {
    state.charts.forEach(function (c) {
      if (!c.label) { return; }
      var y = c.u.valToPos(c.def.limit, 'y');
      c.label.style.top = y + 'px';
      c.label.classList.toggle('is-below', y < 18);
    });
  }

  /* The DOM tracks and the playhead take their box from uPlot's plot area. */
  function measurePlot() {
    var first = state.charts[0];
    if (!first) { return; }
    var o = first.u.over.getBoundingClientRect();
    var s = dom.stack.getBoundingClientRect();
    state.plot = { left: o.left - s.left, width: o.width };
    dom.stack.style.setProperty('--plot-left', state.plot.left + 'px');
    dom.stack.style.setProperty('--plot-width', state.plot.width + 'px');
  }

  /*
   * uPlot applies its layout in a microtask. Measuring straight after creating or
   * resizing a chart can read an empty box, so the measurement repeats once that
   * microtask has run and redraws what depends on the plot width.
   */
  function settlePlot() {
    placeLimitLabels();
    measurePlot();
    var token = state.settle = (state.settle || 0) + 1;
    Promise.resolve().then(function () {
      if (token !== state.settle || !state.charts.length) { return; }
      var before = state.plot.left + ':' + state.plot.width;
      placeLimitLabels();
      measurePlot();
      if (state.plot.left + ':' + state.plot.width !== before) {
        renderRuler();
        renderPhases();
      }
    });
  }

  function resizeCharts() {
    if (!state.run) { return; }
    if (axisWidth() !== state.axis) {
      buildCharts();
    } else {
      state.charts.forEach(function (c) {
        var w = Math.max(120, c.def.host.clientWidth);
        var h = Math.max(60, c.def.host.clientHeight);
        if (c.u.width !== w || c.u.height !== h) { c.u.setSize({ width: w, height: h }); }
      });
      settlePlot();
    }
    renderRuler();
    renderPhases();
  }

  /* ---------------------------------------------------------------- */
  /* Playhead                                                          */
  /* ---------------------------------------------------------------- */

  function podStateAt(pod, time) {
    for (var i = 0; i < pod.segments.length; i++) {
      var s = pod.segments[i];
      if (time >= s.from && time < s.to) { return s.state; }
    }
    return null;
  }

  function phaseAt(time) {
    var phases = state.run.phases;
    for (var i = 0; i < phases.length; i++) {
      if (time >= phases[i].from && time < phases[i].to) { return phases[i]; }
    }
    return phases[phases.length - 1];
  }

  function readoutItem(kind, label, value) {
    var span = el('span');
    if (kind) { span.appendChild(swatch(kind)); }
    span.appendChild(doc.createTextNode(label + ' '));
    span.appendChild(el('b', '', value));
    return span;
  }

  function setReadout(node, items) {
    node.textContent = '';
    items.forEach(function (it) { node.appendChild(readoutItem(it[0], it[1], it[2])); });
  }

  function renderTick() {
    var run = state.run;
    var s = run.series;
    var f = F();
    var i = clamp(state.tick, 0, run.ticks - 1);
    var time = i * TICK;
    var total = I.t('read.total');

    var traffic = [['v41', 'v41', f.rps(s.rps41[i])], ['v42', 'v42', f.rps(s.rps42[i])]];
    if (s.rpsSyn[i] > 0) { traffic.push(['syn', I.t('read.syn'), f.rps(s.rpsSyn[i])]); }
    setReadout(dom.readTraffic, traffic);
    setReadout(dom.readErrors, [['total', total, f.pct(s.errTotal[i], s.errTotal[i] ? 1 : 0)], ['v41', 'v41', f.pct(s.err41[i], s.err41[i] ? 1 : 0)], ['v42', 'v42', f.pct(s.err42[i], s.err42[i] ? 1 : 0)]]);
    setReadout(dom.readLatency, [['v41', 'v41', f.ms(s.p9541[i])], ['v42', 'v42', f.ms(s.p9542[i])]]);
    setReadout(dom.readSaturation, [['', '', f.pct(s.saturation[i], 0)], ['', '', I.t('read.ready', s.ready41[i] + s.ready42[i])]]);

    /* Pods at the playhead */
    var states = I.get('podState');
    ['v41', 'v42'].forEach(function (version) {
      var cells = state.cells[version];
      var found = [];
      run.pods.forEach(function (pod) {
        if (pod.version !== version) { return; }
        var st = podStateAt(pod, time);
        if (st) { found[pod.slot] = st; }
      });
      for (var c = 0; c < cells.length; c++) {
        var cls = 'cell is-' + (found[c] || 'empty');
        if (cells[c].className !== cls) { cells[c].className = cls; }
      }
      var ready = version === 'v41' ? s.ready41[i] : s.ready42[i];
      var pods = version === 'v41' ? s.pods41[i] : s.pods42[i];
      var rps = version === 'v41' ? s.rps41[i] : s.rps42[i];
      var syn = s.rpsSyn[i];
      var load = version === 'v41' ? s.load41[i] : s.load42[i];
      var text;
      if (pods === 0) {
        text = I.t('now.none');
      } else {
        text = I.t('now.ready', ready, pods) + ', ' + ((rps > 0 || (syn > 0 && load > 0)) ? I.t('now.load', load, f) : I.t('now.noTraffic'));
      }
      dom.nowStats[version].textContent = text;
      var counts = {};
      found.forEach(function (st) { if (st) { counts[st] = (counts[st] || 0) + 1; } });
      dom.nowCells[version].setAttribute('aria-label', I.t('pods.aria', version, ready, pods) + (pods ? ' (' + Object.keys(counts).map(function (k) { return counts[k] + ' ' + states[k]; }).join(', ') + ')' : ''));
    });
    dom.nowShare.textContent = f.pct(Math.round(s.share42[i] * 100), 0);
    dom.nowBar.style.setProperty('--share', String(s.share42[i]));

    /* Phase and time */
    var ph = phaseAt(time);
    var phaseLabel = I.t('phase', ph.id, ph.weight);
    dom.transportPhase.textContent = '';
    dom.transportPhase.appendChild(doc.createTextNode(I.s('track.phase') + ': '));
    dom.transportPhase.appendChild(el('b', '', phaseLabel));
    dom.nowTime.textContent = I.t('now.time', f.clock(time)) + ', ' + phaseLabel;
    dom.scrub.setAttribute('aria-valuetext', f.clock(time) + ', ' + phaseLabel);

    /* Event log: what has happened, what is current, what is still ahead */
    var current = null;
    state.logItems.forEach(function (it) { if (it.t <= state.t + 0.001) { current = it.t; } });
    var firstCurrent = null;
    state.logItems.forEach(function (it) {
      var future = it.t > state.t + 0.001;
      var isCurrent = it.t === current;
      it.node.classList.toggle('is-future', future);
      it.node.classList.toggle('is-current', isCurrent);
      if (isCurrent && !firstCurrent) { firstCurrent = it.node; }
    });
    if (current !== state.currentEventTime) {
      state.currentEventTime = current;
      if (firstCurrent) { keepInView(dom.log, firstCurrent); }
    }
  }

  /* Scroll inside the log only; never move the page. */
  function keepInView(list, item) {
    if (list.scrollHeight <= list.clientHeight) { return; }
    var top = item.offsetTop - list.offsetTop;
    var bottom = top + item.offsetHeight;
    if (top < list.scrollTop) {
      list.scrollTop = Math.max(0, top - 8);
    } else if (bottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = top - 8;
    }
  }

  function setTime(time) {
    var run = state.run;
    var end = run.viewEnd;
    state.t = clamp(time, 0, end);
    var p = state.t / end;
    dom.stack.style.setProperty('--p', p.toFixed(5));
    dom.scrub.style.setProperty('--fill', (p * 100).toFixed(3) + '%');
    var second = Math.floor(state.t);
    if (second !== state.second) {
      state.second = second;
      var text = F().clock(state.t);
      dom.flag.textContent = text;
      dom.clock.textContent = text;
    }
    var tick = Math.floor(state.t / TICK + 1e-9);
    if (String(tick) !== dom.scrub.value) { dom.scrub.value = String(tick); }
    if (tick !== state.tick) {
      state.tick = tick;
      renderTick();
    }
  }

  /* ---------------------------------------------------------------- */
  /* Transport                                                         */
  /* ---------------------------------------------------------------- */

  function updatePlayButton() {
    var atEnd = state.run && state.t >= state.run.viewEnd - 0.001;
    dom.play.setAttribute('aria-pressed', String(state.playing));
    dom.play.setAttribute('aria-label', I.t(state.playing ? 'pause' : (atEnd ? 'replay' : 'play')));
  }

  function nextEventTime(from) {
    for (var i = 0; i < state.eventTimes.length; i++) {
      if (state.eventTimes[i] > from + 0.001) { return state.eventTimes[i]; }
    }
    return null;
  }

  function prevEventTime(from) {
    for (var i = state.eventTimes.length - 1; i >= 0; i--) {
      if (state.eventTimes[i] < from - 0.001) { return state.eventTimes[i]; }
    }
    return null;
  }

  function frame(now) {
    if (!state.playing) { return; }
    /* Clamp the step so a background tab does not jump ahead. */
    var dt = Math.min(100, Math.max(0, now - state.last));
    state.last = now;
    var next = state.t + dt / 1000 * SIM_SECONDS_PER_SECOND * state.speed;
    if (next >= state.run.viewEnd) {
      setTime(state.run.viewEnd);
      pause(true);
      return;
    }
    setTime(next);
    state.raf = root.requestAnimationFrame(frame);
  }

  /* Reduced motion: no sweep, the playhead steps from event to event. */
  function stepMode() {
    var next = nextEventTime(state.t);
    if (next == null) {
      setTime(state.run.viewEnd);
      pause(true);
      return;
    }
    setTime(next);
  }

  function schedule() {
    root.cancelAnimationFrame(state.raf);
    root.clearInterval(state.timer);
    if (!state.playing) { return; }
    if (state.reduced) {
      state.timer = root.setInterval(stepMode, STEP_MODE_INTERVAL_MS / state.speed);
    } else {
      state.last = root.performance.now();
      state.raf = root.requestAnimationFrame(frame);
    }
  }

  function play() {
    if (state.playing) { return; }
    if (state.t >= state.run.viewEnd - 0.001) { setTime(0); }
    state.playing = true;
    updatePlayButton();
    schedule();
  }

  function pause(write) {
    var was = state.playing;
    state.playing = false;
    root.cancelAnimationFrame(state.raf);
    root.clearInterval(state.timer);
    updatePlayButton();
    if (was && write) { writeHash(); }
  }

  function jump(time) {
    pause(false);
    setTime(time);
    updatePlayButton();
    writeHash();
  }

  /* ---------------------------------------------------------------- */
  /* URL hash                                                          */
  /* ---------------------------------------------------------------- */

  function writeHash() {
    if (!state.run) { return; }
    var hash = '#lab=' + keyOf(state.cfg) + '&t=' + Math.round(state.t);
    try {
      root.history.replaceState(null, '', hash);
    } catch (err) {
      /* Some embedded or file contexts refuse replaceState; the lab works without it. */
    }
  }

  function readHash() {
    var m = /^#lab=([a-z]+)\.([a-z]+)\.([a-z]+)\.(on|off)(?:&t=(\d{1,4}))?$/.exec(root.location.hash || '');
    if (!m) { return null; }
    if (Sim.STRATEGIES.indexOf(m[1]) < 0 || Sim.SCENARIOS.indexOf(m[2]) < 0 || Sim.TRAFFIC_LEVELS.indexOf(m[3]) < 0) { return null; }
    return {
      cfg: { strategy: m[1], scenario: m[2], traffic: m[3], drain: m[4] === 'on' },
      t: m[5] == null ? null : Number(m[5])
    };
  }

  /* ---------------------------------------------------------------- */
  /* Configuration changes                                             */
  /* ---------------------------------------------------------------- */

  function renderRun() {
    var run = state.run;
    syncControls();
    renderVerdict();
    buildCharts();
    renderRuler();
    renderPhases();
    renderPods();
    renderNowSkeleton();
    renderLog();
    renderScore();
    renderManifest();
    dom.scrub.max = String(run.viewEnd / TICK);
    dom.clockEnd.textContent = I.t('clock.of', F().clock(run.viewEnd));
  }

  function setConfig(next, opts) {
    opts = opts || {};
    pause(false);
    var merged = {};
    var base = state.cfg || {};
    ['strategy', 'scenario', 'traffic', 'drain'].forEach(function (k) {
      merged[k] = next && next[k] != null ? next[k] : base[k];
    });
    var norm = Sim.normalizeConfig(merged);
    state.cfg = { strategy: norm.strategy, scenario: norm.scenario, traffic: norm.traffic, drain: norm.drain };
    state.run = getRun(state.cfg);
    state.cmp = getCompare(state.cfg);
    var times = {};
    state.eventTimes = [];
    state.run.events.forEach(function (e) {
      if (e.t <= state.run.viewEnd && !times[e.t]) { times[e.t] = true; state.eventTimes.push(e.t); }
    });
    state.eventTimes.sort(function (a, b) { return a - b; });
    renderRun();
    state.tick = -1;
    state.second = -1;
    state.currentEventTime = null;
    setTime(opts.t != null ? opts.t : parkTime(state.run, opts.park));
    updatePlayButton();
    if (opts.write !== false) { writeHash(); }
  }

  function loadPreset(id, opts) {
    var preset = presetById(id);
    if (!preset || !state.ready) { return false; }
    setConfig(preset.cfg, { park: preset.park });
    if (opts && opts.scroll) {
      dom.frame.scrollIntoView({ block: 'start', behavior: state.reduced ? 'auto' : 'smooth' });
    }
    if (opts && opts.focus) {
      var b = dom.presets.querySelector('[data-preset="' + id + '"]');
      if (b) { b.focus({ preventScroll: true }); }
    }
    return true;
  }

  function refreshTexts() {
    if (!state.ready) { return; }
    renderPresets();
    renderLegends();
    renderAssumptions();
    renderRun();
    state.tick = -1;
    state.second = -1;
    setTime(state.t);
    updatePlayButton();
  }

  function refreshTheme() {
    if (!state.ready) { return; }
    state.colors = null;
    buildCharts();
  }

  /* ---------------------------------------------------------------- */
  /* Wiring                                                            */
  /* ---------------------------------------------------------------- */

  function seekFromPointer(e) {
    var rect = dom.stack.getBoundingClientRect();
    var x = e.clientX - rect.left - state.plot.left;
    var frac = clamp(x / state.plot.width, 0, 1);
    var ticks = state.run.viewEnd / TICK;
    setTime(Math.round(frac * ticks) * TICK);
    updatePlayButton();
  }

  function insidePlot(e) {
    var rect = dom.stack.getBoundingClientRect();
    var x = e.clientX - rect.left - state.plot.left;
    return x >= -8 && x <= state.plot.width + 8;
  }

  function wire() {
    dom.presets.addEventListener('click', function (e) {
      var b = e.target.closest('.preset');
      if (b) { loadPreset(b.dataset.preset); }
    });

    dom.controls.addEventListener('change', function (e) {
      var name = e.target.name;
      if (name === 'drain') {
        setConfig({ drain: e.target.value === 'on' });
      } else if (name === 'scenario' || name === 'strategy' || name === 'traffic') {
        var next = {};
        next[name] = e.target.value;
        setConfig(next);
      }
    });
    dom.controls.addEventListener('submit', function (e) { e.preventDefault(); });

    dom.play.addEventListener('click', function () {
      if (state.playing) { pause(true); } else { play(); }
    });
    dom.prev.addEventListener('click', function () {
      var t = prevEventTime(state.t);
      jump(t == null ? 0 : t);
    });
    dom.next.addEventListener('click', function () {
      var t = nextEventTime(state.t);
      jump(t == null ? state.run.viewEnd : t);
    });
    dom.speed.addEventListener('change', function (e) {
      state.speed = Number(e.target.value) || 1;
      schedule();
    });
    dom.scrub.addEventListener('input', function () {
      pause(false);
      setTime(Number(dom.scrub.value) * TICK);
      updatePlayButton();
    });
    dom.scrub.addEventListener('change', writeHash);

    dom.log.addEventListener('click', function (e) {
      var b = e.target.closest('.log-jump');
      if (b) { jump(Number(b.dataset.t)); }
    });
    dom.ruler.addEventListener('click', function (e) {
      var m = e.target.closest('.marker');
      if (m) { jump(Number(m.dataset.t)); }
    });
    dom.scorecard.addEventListener('click', function (e) {
      var b = e.target.closest('.score-pick');
      if (b && b.dataset.strategy !== state.cfg.strategy) {
        var id = b.dataset.strategy;
        setConfig({ strategy: id });
        var again = dom.scorecard.querySelector('[data-strategy="' + id + '"]');
        if (again) { again.focus({ preventScroll: true }); }
      }
    });

    /* Keyboard: only while focus is inside the lab frame. */
    dom.frame.addEventListener('keydown', function (e) {
      if (e.metaKey || (e.ctrlKey && !e.altKey)) { return; }
      var tag = e.target.tagName;
      if (tag === 'TEXTAREA' || (tag === 'INPUT' && e.target.type === 'text')) { return; }
      if (e.key === 'k' || e.key === 'K') {
        e.preventDefault();
        if (state.playing) { pause(true); } else { play(); }
      } else if (e.key === 'j' || e.key === 'J' || e.key === '[') {
        e.preventDefault();
        dom.prev.click();
      } else if (e.key === 'l' || e.key === 'L' || e.key === ']') {
        e.preventDefault();
        dom.next.click();
      }
    });

    /* Pointer scrubbing on the track stack. Touch only seeks on a tap or a
       horizontal drag, so vertical page scrolling keeps working. */
    var drag = null;
    dom.stack.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) { return; }
      if (e.target.closest('.track-head, .marker, .legend') || !insidePlot(e)) { return; }
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, active: e.pointerType !== 'touch' };
      if (drag.active) {
        pause(false);
        try { dom.stack.setPointerCapture(e.pointerId); } catch (err) { /* capture is optional */ }
        seekFromPointer(e);
        e.preventDefault();
      }
    });
    dom.stack.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) { return; }
      if (!drag.active) {
        if (Math.abs(e.clientX - drag.x) < 8) { return; }
        drag.active = true;
        pause(false);
        try { dom.stack.setPointerCapture(e.pointerId); } catch (err) { /* capture is optional */ }
      }
      seekFromPointer(e);
    });
    dom.stack.addEventListener('pointerup', function (e) {
      if (!drag || e.pointerId !== drag.id) { return; }
      if (!drag.active && Math.abs(e.clientX - drag.x) < 8 && Math.abs(e.clientY - drag.y) < 8) {
        pause(false);
        seekFromPointer(e);
      }
      drag = null;
      writeHash();
    });
    dom.stack.addEventListener('pointercancel', function () { drag = null; });

    root.addEventListener('hashchange', function () {
      var h = readHash();
      if (h) { setConfig(h.cfg, { t: h.t, write: false }); }
    });

    var pending = 0;
    function scheduleResize() {
      if (pending) { return; }
      pending = root.requestAnimationFrame(function () {
        pending = 0;
        resizeCharts();
      });
    }
    if (root.ResizeObserver) {
      new root.ResizeObserver(scheduleResize).observe(dom.stack);
    }
    root.addEventListener('resize', scheduleResize);

    var mq = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : null;
    if (mq) {
      state.reduced = mq.matches;
      var onChange = function () { state.reduced = mq.matches; schedule(); };
      if (mq.addEventListener) { mq.addEventListener('change', onChange); } else if (mq.addListener) { mq.addListener(onChange); }
    }

    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden && state.playing) { pause(true); }
    });

    /* Canvas text needs the fonts; redraw once they are available. */
    if (doc.fonts && doc.fonts.load) {
      Promise.all([doc.fonts.load('500 11px "Martian Mono"'), doc.fonts.load('16px "Schibsted Grotesk"')]).then(function () {
        buildCharts();
        renderRuler();
        renderPhases();
      }, function () { /* fallback fonts stay in place */ });
    }
  }

  function ensureModel() {
    if (!A) {
      A = Sim.ASSUMPTIONS;
      TICK = A.tickSeconds;
    }
  }

  function init() {
    if (state.ready || !Sim || !I || !doc) { return false; }
    dom.frame = $('lab-frame');
    dom.below = $('lab-below');
    if (!dom.frame || !dom.below) { return false; }
    ensureModel();

    dom.presets = $('presets');
    dom.controls = $('lab-controls');
    dom.hint = $('ctl-hint');
    dom.verdict = $('verdict');
    dom.verdictIcon = $('verdict-icon');
    dom.verdictState = $('verdict-state');
    dom.verdictHeadline = $('verdict-headline');
    dom.verdictDetail = $('verdict-detail');
    dom.verdictFigures = $('verdict-figures');
    dom.play = $('btn-play');
    dom.prev = $('btn-prev');
    dom.next = $('btn-next');
    dom.speed = dom.frame.querySelector('.speed');
    dom.scrub = $('scrub');
    dom.clock = $('clock');
    dom.clockEnd = $('clock-end');
    dom.transportPhase = $('transport-phase');
    dom.stack = $('stack');
    dom.ruler = $('ruler');
    dom.phases = $('phases');
    dom.pods = $('pods');
    dom.podLegend = $('pod-legend');
    dom.seriesLegend = $('series-legend');
    dom.chartTraffic = $('chart-traffic');
    dom.chartErrors = $('chart-errors');
    dom.chartLatency = $('chart-latency');
    dom.chartSaturation = $('chart-saturation');
    dom.readTraffic = $('read-traffic');
    dom.readErrors = $('read-errors');
    dom.readLatency = $('read-latency');
    dom.readSaturation = $('read-saturation');
    dom.gridlines = $('gridlines');
    dom.flag = $('playhead-flag');
    dom.now = $('now');
    dom.log = $('log');
    dom.scorecard = $('scorecard');
    dom.manifest = $('manifest');
    dom.manifestFile = $('manifest-file');
    dom.assumptions = $('assumptions');

    /* Two small containers the markup does not carry. */
    dom.scoreSummary = el('p', 'score-summary');
    dom.scoreSummary.setAttribute('role', 'status');
    dom.scorecard.parentNode.insertBefore(dom.scoreSummary, dom.scorecard);
    dom.manifestLegend = el('p', 'code-legend');
    dom.manifest.parentNode.appendChild(dom.manifestLegend);

    /* Show the lab before measuring anything. */
    dom.frame.hidden = false;
    dom.below.hidden = false;

    state.ready = true;
    renderPresets();
    renderLegends();
    renderAssumptions();
    wire();

    var fromHash = readHash();
    if (fromHash) {
      setConfig(fromHash.cfg, { t: fromHash.t, write: false });
    } else {
      setConfig(PRESETS[0].cfg, { park: PRESETS[0].park, write: false });
    }
    return true;
  }

  root.V8Lab = {
    init: init,
    presets: PRESETS.map(function (p) { return p.id; }),
    loadPreset: loadPreset,
    setStrategy: function (id) { if (state.ready) { setConfig({ strategy: id }); } },
    refreshTexts: refreshTexts,
    refreshTheme: refreshTheme,
    highlight: highlight,
    /* The verdict for any configuration, without touching the page. */
    verdictOf: function (cfg) {
      ensureModel();
      return verdictFor(getRun(cfg), true);
    },
    /* Read-only view for tests and the command palette. */
    snapshot: function () {
      return state.ready ? { key: keyOf(state.cfg), t: state.t, playing: state.playing, viewEnd: state.run.viewEnd, plot: state.plot, reduced: state.reduced } : null;
    }
  };
}(typeof globalThis !== 'undefined' ? globalThis : this));
