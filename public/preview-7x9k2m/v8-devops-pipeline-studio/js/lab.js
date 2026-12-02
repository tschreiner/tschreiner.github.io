/*
 * Release-Trace-Lab: the interface on top of the simulation in sim.js.
 *
 * The lab reads top to bottom in three bands: pick a scenario, see the outcome,
 * step through how it came about. One state object (configuration, playhead,
 * view), one render path per concern. Everything shown is derived from V8Sim
 * results; nothing here knows what a scenario "should" do. Texts come from
 * V8I18n, the chart from uPlot.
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

  /* Curated scenarios: a configuration each. Their question and wording live in i18n.js. */
  var PRESETS = [
    { id: 'abort10', cfg: { strategy: 'canary', scenario: 'errors', traffic: 'normal', drain: true } },
    { id: 'lowtraffic', cfg: { strategy: 'canary', scenario: 'errors', traffic: 'low', drain: true } },
    { id: 'smoke', cfg: { strategy: 'bluegreen', scenario: 'latency', traffic: 'normal', drain: true } },
    { id: 'cautious', cfg: { strategy: 'canary', scenario: 'schema', traffic: 'normal', drain: true } },
    { id: 'drain', cfg: { strategy: 'rolling', scenario: 'healthy', traffic: 'normal', drain: false } },
    { id: 'stalled', cfg: { strategy: 'rolling', scenario: 'readiness', traffic: 'normal', drain: true } }
  ];

  var SEED = 42;
  /* Playback: simulated seconds per real second at 1x. */
  var SIM_SECONDS_PER_SECOND = 20;
  var STEP_MODE_INTERVAL_MS = 1100;
  /* Stepping to a key moment sweeps the playhead there instead of cutting. */
  var GLIDE_MS = 480;
  var SPEEDS = [1, 2, 4, 0.5];
  var PAD_RIGHT = 14;
  /* A story has at most five chapters, the starting point included. */
  var MAX_MOMENTS = 5;
  var MIN_STORY_MOMENTS = 3;
  var CHART_VIEWS = ['errors', 'latency', 'traffic'];
  var VIEWS = ['errors', 'latency', 'traffic', 'pods', 'compare'];
  var PANEL_OF = { errors: 'chart', latency: 'chart', traffic: 'chart', pods: 'pods', compare: 'compare' };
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
    glide: null,
    view: null,
    focus: 'errors',
    hasSyn: false,
    paramsOpen: false,
    moments: [],
    momentTexts: [],
    momentShown: -1,
    chips: [],
    pins: [],
    phaseNodes: [],
    chart: null,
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

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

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

  function presetById(id) {
    for (var i = 0; i < PRESETS.length; i++) { if (PRESETS[i].id === id) { return PRESETS[i]; } }
    return null;
  }

  function presetOf(cfg) {
    var key = keyOf(cfg);
    for (var i = 0; i < PRESETS.length; i++) { if (keyOf(PRESETS[i].cfg) === key) { return PRESETS[i]; } }
    return null;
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

    var out = { level: level, state: stateText, headline: '', detail: '', insight: '', figures: [] };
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

    /* ---- detail: every sentence; insight: the ones the three figures do not already say ---- */
    var D = V.detail;
    var parts = [];
    var insights = [];
    var total = m.totalRequests;
    var share = f.share(total > 0 ? m.impactRequests / total : 0);
    var horizon = f.dur(A.horizonSeconds);
    function say(text, isInsight) {
      parts.push(text);
      if (isInsight) { insights.push(text); }
    }
    if (m.impactRequests === 0) {
      say(D.none, false);
    } else {
      if (otherFailed > 0 && m.slowRequests > 0) {
        say(D.both(m.failedRequests, m.slowRequests, total, share, horizon, f), false);
      } else if (m.slowRequests > 0) {
        say(D.slow(m.slowRequests, total, share, A.slo.p95Ms, horizon, f), false);
      } else if (otherFailed > 0) {
        say(D.failed(m.failedRequests, total, share, horizon, f), false);
      }
      if (m.failed502 > 0) {
        /* failedRequests already contains the 502s; a slow-only sentence does not. */
        say(otherFailed > 0 || m.slowRequests > 0 ? D.blipsOf(m.failed502, otherFailed > 0, f) : D.blips(m.failed502, total, share, horizon, f), true);
        if (blipsOnly && !stopped && !o.latentDefect) { say(D.blipsHealthy, true); }
      }
      if (o.stableCompromised && otherFailed > 0) {
        say(D.compromised, true);
        var at = human ? human.t : (o.at != null ? o.at + TICK : A.deployAtSeconds + 60);
        var w = getWhatIf(cfg, at);
        if (w.metrics.failedRequests > m.failedRequests) {
          say(D.whatIf(w.metrics.failedRequests, m.failedRequests, f), true);
        }
      } else if (stopped && m.maxCandidateShare > 0 && m.maxCandidateShare < 0.999) {
        say(D.maxShare(Math.round(m.maxCandidateShare * 100)), false);
      }
    }
    if (stopped && m.maxCandidateShare === 0) { say(D.neverSeen, true); }
    if (o.latentDefect) { say(D.latent, true); }
    if (o.humanSignOff && !o.latentDefect && m.impactRequests === 0) { say(D.signOff, true); }
    out.detail = parts.join(' ');
    out.insight = insights.join(' ');

    /* ---- the three figures of the outcome ---- */
    var G = V.figure;
    var impactNote = G.impactNone;
    if (m.impactRequests > 0) {
      if (blipsOnly) {
        impactNote = G.impactNote.blips(share, horizon);
      } else if (m.failedRequests > 0 && m.slowRequests > 0) {
        impactNote = G.impactNote.both(share, horizon);
      } else if (m.slowRequests > 0) {
        impactNote = G.impactNote.slow(share, horizon, A.slo.p95Ms, f);
      } else {
        impactNote = G.impactNote.failed(share, horizon);
      }
    }
    out.figures = [
      { id: 'impact', label: G.impact, value: f.n(m.impactRequests), note: impactNote },
      { id: 'maxShare', label: G.maxShare, value: f.pct(Math.round(m.maxCandidateShare * 100), 0), note: G.maxShareNote },
      {
        id: 'settle', label: G.settle,
        value: m.secondsToSettle == null ? '–' : f.dur(m.secondsToSettle),
        note: m.secondsToSettle == null ? G.settleNone : (m.humanActions > 0 ? G.settleHuman(m.humanActions) : G.settleAuto)
      }
    ];
    return out;
  }

  /* ---------------------------------------------------------------- */
  /* Key moments: the chapters of a run, picked from its events        */
  /* ---------------------------------------------------------------- */

  /*
   * How much an event carries the story. Decisions and their triggers rank
   * highest, bookkeeping lowest. Repeats of the same kind step back, so a run
   * with six measurements does not become six chapters.
   */
  function eventWeight(e, seen) {
    switch (e.kind) {
      case 'abort': return 100;
      case 'switchBack': return 100;
      case 'human': return isDecision(e) ? 95 : 20;
      case 'complete': return e.result === 'promoted' ? 90 : 55;
      case 'paused': return 85;
      case 'stalled': return 85;
      case 'measure':
        if (e.result === 'failed') { return seen.failed++ ? 25 : 80; }
        if (e.result === 'inconclusive') { return seen.inconclusive++ ? 20 : 50; }
        return 10;
      case 'blip': return seen.blip++ ? 62 : 78;
      case 'alert': return 75;
      case 'fault': return 70;
      case 'promote': return 65;
      case 'weight': return seen.weight++ ? 30 : 60;
      case 'smokeStart': return 45;
      case 'deploy': return 40;
      case 'scale': return e.retired ? 5 : (seen.scale++ ? 12 : 40);
      case 'analysisDone': return e.result === 'successful' ? 35 : 30;
      case 'alertResolved': return 15;
      default: return 0;
    }
  }

  function buildMoments(run) {
    var seen = { failed: 0, inconclusive: 0, weight: 0, scale: 0, blip: 0 };
    var blips = 0;
    var groups = [];
    var byTime = {};
    run.events.forEach(function (e) {
      if (e.t > run.viewEnd) { return; }
      var item = { e: e, score: eventWeight(e, seen), nth: 0 };
      if (e.kind === 'blip') { item.nth = blips++; }
      var g = byTime[e.t];
      if (!g) {
        g = byTime[e.t] = { t: e.t, items: [], score: 0 };
        groups.push(g);
      }
      g.items.push(item);
      if (item.score > g.score) { g.score = item.score; }
    });

    function byScore(a, b) { return b.score - a.score || a.t - b.t; }
    var strong = groups.filter(function (g) { return g.score >= 60 && g.t > 0; }).sort(byScore).slice(0, MAX_MOMENTS - 1);
    if (strong.length < MIN_STORY_MOMENTS) {
      var quiet = groups.filter(function (g) { return g.score >= 30 && g.score < 60 && g.t > 0; }).sort(byScore);
      strong = strong.concat(quiet.slice(0, MIN_STORY_MOMENTS - strong.length));
    }
    strong.sort(function (a, b) { return a.t - b.t; });

    var out = [{ t: 0, kind: 'baseline', e: null, nth: 0, level: 'info', events: [], notes: [] }];
    strong.forEach(function (g) {
      var lead = null;
      g.items.forEach(function (it) { if (!lead || it.score > lead.score) { lead = it; } });
      /* What the model does behind the scenes steps back when a visible actor acts at the same time. */
      if (lead.e.kind === 'fault') {
        var visible = null;
        g.items.forEach(function (it) {
          if (it.e.actor !== 'world' && it.score >= 55 && (!visible || it.score > visible.score)) { visible = it; }
        });
        if (visible) { lead = visible; }
      }
      var notes = [];
      g.items.forEach(function (it) {
        if (it === lead || notes.length >= 2) { return; }
        if (it.e.kind === 'fault') { notes.push({ type: 'hidden', e: it.e }); }
        if (it.e.kind === 'blip' || it.e.kind === 'alert') { notes.push({ type: 'also', e: it.e }); }
      });
      out.push({
        t: g.t, kind: lead.e.kind, e: lead.e, nth: lead.nth, level: lead.e.level || 'info',
        events: g.items.map(function (it) { return it.e; }), notes: notes
      });
    });
    return out;
  }

  function eventText(e) {
    var table = I.get('event');
    var fn = table[e.kind];
    return fn ? fn(e, F(), A) : { title: e.kind, detail: '' };
  }

  /* Label, title and plain-language text of one moment in the current language. */
  function momentText(m, run) {
    var M = I.get('moment');
    var cfg = run.config;
    var ctx = {
      cfg: cfg,
      nth: m.nth,
      replicas: A.replicas,
      rps: A.traffic[cfg.traffic],
      strategy: I.strategyName(cfg.strategy),
      which: whichMetric,
      find: function (kind, pred) {
        for (var i = 0; i < m.events.length; i++) {
          if (m.events[i].kind === kind && (!pred || pred(m.events[i]))) { return m.events[i]; }
        }
        return null;
      }
    };
    var fn = M[m.kind];
    var out = fn ? fn(m.e, F(), A, ctx) : null;
    if (!out) {
      var t = eventText(m.e);
      out = { label: t.title, title: t.title, text: t.detail };
    }
    out.notes = m.notes.map(function (n) {
      var t = eventText(n.e);
      return I.t(n.type === 'hidden' ? 'moment.hidden' : 'moment.also', t.title, t.detail);
    });
    return out;
  }

  /* The metric that explains a run: what users actually suffered from, if anything. */
  function focusOf(run) {
    var m = run.metrics;
    if (m.slowRequests > 0 && m.slowRequests >= m.failedRequests) { return 'latency'; }
    if (m.failedRequests > 0) { return 'errors'; }
    return 'traffic';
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

  function renderLegend() {
    var states = I.get('podState');
    dom.podLegend.textContent = '';
    POD_STATES.forEach(function (s) {
      var li = el('li');
      li.appendChild(el('span', 'seg-sample is-' + s));
      li.appendChild(doc.createTextNode(states[s]));
      dom.podLegend.appendChild(li);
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
  /* Band 1: scenario and parameters                                   */
  /* ---------------------------------------------------------------- */

  /* Bring a child into view inside its own scroller only; the page never moves. */
  function revealInStrip(strip, item) {
    if (strip.scrollWidth <= strip.clientWidth) { return; }
    var s = strip.getBoundingClientRect();
    var r = item.getBoundingClientRect();
    if (r.left < s.left + 12) {
      strip.scrollLeft += r.left - s.left - 12;
    } else if (r.right > s.right - 12) {
      strip.scrollLeft += r.right - s.right + 12;
    }
  }

  function syncControls() {
    var cfg = state.cfg;
    var values = { scenario: cfg.scenario, strategy: cfg.strategy, traffic: cfg.traffic, drain: cfg.drain ? 'on' : 'off' };
    Object.keys(values).forEach(function (name) {
      var radios = dom.controls.elements[name];
      for (var i = 0; i < radios.length; i++) { radios[i].checked = radios[i].value === values[name]; }
    });
    var active = presetOf(cfg);
    var buttons = dom.presets.querySelectorAll('.preset');
    for (var j = 0; j < buttons.length; j++) {
      var on = !!active && buttons[j].dataset.preset === active.id;
      buttons[j].setAttribute('aria-pressed', String(on));
      if (on) { revealInStrip(dom.presets, buttons[j]); }
    }
  }

  function renderBrief() {
    var cfg = state.cfg;
    var active = presetOf(cfg);
    var strategy = I.strategyName(cfg.strategy);
    var fault = I.s('scenario.' + cfg.scenario);
    dom.question.textContent = active
      ? I.get('presets')[active.id].question
      : I.t('brief.custom', strategy, cfg.scenario, fault);
    dom.setup.textContent = [
      strategy,
      I.t('brief.fault', cfg.scenario, fault),
      F().rps(A.traffic[cfg.traffic]),
      I.s('ctl.drain') + ' ' + I.s(cfg.drain ? 'ctl.on' : 'ctl.off')
    ].join(' · ');
  }

  function setParams(open) {
    state.paramsOpen = !!open;
    dom.controls.hidden = !state.paramsOpen;
    dom.paramsToggle.setAttribute('aria-expanded', String(state.paramsOpen));
  }

  /* ---------------------------------------------------------------- */
  /* Band 2: outcome                                                   */
  /* ---------------------------------------------------------------- */

  function renderVerdict() {
    var v = verdictFor(state.run, true);
    dom.verdict.dataset.level = v.level;
    dom.verdictIcon.setAttribute('href', '#i-' + LEVEL_ICON[v.level]);
    dom.verdictState.textContent = v.state;
    dom.verdictHeadline.textContent = v.headline;
    dom.verdictDetail.textContent = v.insight;
    dom.verdictDetail.hidden = !v.insight;
    dom.verdictFigures.textContent = '';
    v.figures.forEach(function (fig) {
      var row = el('div', 'figure');
      row.appendChild(el('dt', '', fig.label));
      var dd = el('dd');
      dd.appendChild(el('b', 'figure-value', fig.value));
      dd.appendChild(el('span', 'figure-note', fig.note));
      row.appendChild(dd);
      dom.verdictFigures.appendChild(row);
    });
  }

  /* ---------------------------------------------------------------- */
  /* Band 3: key moments, the card and the traffic split               */
  /* ---------------------------------------------------------------- */

  function renderMoments() {
    var run = state.run;
    state.momentTexts = state.moments.map(function (m) { return momentText(m, run); });
    dom.moments.textContent = '';
    state.chips = [];
    state.momentTexts.forEach(function (tx, i) {
      var li = el('li', 'moment');
      var b = el('button', 'moment-chip');
      b.type = 'button';
      b.dataset.index = String(i);
      b.appendChild(el('span', 'moment-num', pad2(i + 1)));
      b.appendChild(el('span', 'moment-label', tx.label));
      li.appendChild(b);
      dom.moments.appendChild(li);
      state.chips.push(b);
    });
  }

  function momentIndexAt(time) {
    var idx = 0;
    for (var i = 0; i < state.moments.length; i++) {
      if (state.moments[i].t <= time + 0.001) { idx = i; }
    }
    return idx;
  }

  /* While the playhead sweeps to a moment, the texts already show the target. */
  function shownIndex() {
    return state.glide ? state.glide.index : momentIndexAt(state.t);
  }

  function updateMomentUI(force) {
    var i = shownIndex();
    var n = state.moments.length;
    var last = i >= n - 1;
    if (i !== state.momentShown || force) {
      state.momentShown = i;
      var m = state.moments[i];
      var tx = state.momentTexts[i];
      var f = F();

      state.chips.forEach(function (chip, k) {
        if (k === i) { chip.setAttribute('aria-current', 'step'); } else { chip.removeAttribute('aria-current'); }
        chip.dataset.state = k < i ? 'done' : (k === i ? 'current' : 'ahead');
      });
      state.pins.forEach(function (pin, k) {
        pin.dataset.state = k < i ? 'done' : (k === i ? 'current' : 'ahead');
      });
      revealInStrip(dom.moments, state.chips[i].parentNode);

      dom.card.dataset.level = m.level;
      dom.cardIcon.setAttribute('href', '#i-' + LEVEL_ICON[m.level]);
      dom.cardStep.textContent = I.t('step.of', i + 1, n) + ' · ' + f.clock(m.t);
      dom.cardTitle.textContent = tx.title;
      dom.cardText.textContent = tx.text;
      dom.cardNotes.textContent = '';
      tx.notes.forEach(function (note) { dom.cardNotes.appendChild(el('li', '', note)); });
      dom.cardNotes.hidden = tx.notes.length === 0;

      dom.stepCount.textContent = I.t('step.count', i + 1, n, tx.label);
      dom.nextLabel.textContent = I.t(last ? 'step.restart' : 'step.next');
      dom.nextIcon.setAttribute('href', last ? '#i-skip-back' : '#i-arrow-right');
      dom.next.classList.toggle('is-restart', last);
    }
    /* "Back" first returns to the start of the current moment, then to the one before. */
    var canBack = i > 0 || state.t > state.moments[0].t + 0.5;
    dom.prev.setAttribute('aria-disabled', String(!canBack));
  }

  function renderSplit() {
    var run = state.run;
    dom.split.textContent = '';
    state.cells = { v41: [], v42: [] };
    dom.splitPct = {};
    dom.splitStats = {};
    dom.splitCells = {};

    ['v41', 'v42'].forEach(function (version) {
      var side = el('div', 'split-side');
      side.dataset.version = version;
      var name = el('p', 'split-name');
      name.appendChild(swatch(version));
      name.appendChild(doc.createTextNode(I.t('pods.row', version, I.t('role.' + version))));
      side.appendChild(name);
      dom.splitPct[version] = el('p', 'split-pct');
      side.appendChild(dom.splitPct[version]);
      dom.split.appendChild(side);
    });

    dom.splitBar = el('div', 'split-bar');
    dom.splitBar.setAttribute('aria-hidden', 'true');
    ['v41', 'v42'].forEach(function (version) {
      var fill = el('span', 'split-fill');
      fill.dataset.version = version;
      dom.splitBar.appendChild(fill);
    });
    dom.split.appendChild(dom.splitBar);

    ['v41', 'v42'].forEach(function (version) {
      var detail = el('div', 'split-detail');
      detail.dataset.version = version;
      var cells = el('div', 'split-cells');
      cells.setAttribute('role', 'img');
      for (var i = 0; i < run.rows[version]; i++) {
        var c = el('span', 'cell is-empty');
        cells.appendChild(c);
        state.cells[version].push(c);
      }
      dom.splitCells[version] = cells;
      detail.appendChild(cells);
      dom.splitStats[version] = el('p', 'split-stats');
      detail.appendChild(dom.splitStats[version]);
      dom.split.appendChild(detail);
    });
  }

  /* ---------------------------------------------------------------- */
  /* Views: one chart, the pod timeline with the log, the comparison   */
  /* ---------------------------------------------------------------- */

  function renderPins() {
    var end = state.run.viewEnd;
    var width = state.plot.width || 600;
    var lastX = [-1e9, -1e9];
    var raised = false;
    dom.pins.textContent = '';
    state.pins = [];
    state.moments.forEach(function (m, i) {
      var x = m.t / end * width;
      /* Pins that would collide move to a second lane above the first. */
      var lane = x - lastX[0] >= 20 ? 0 : (x - lastX[1] >= 20 ? 1 : 0);
      lastX[lane] = x;
      if (lane === 1) { raised = true; }
      var pin = el('span', 'pin' + (lane === 1 ? ' is-raised' : ''), String(i + 1));
      pin.dataset.index = String(i);
      pin.style.left = (m.t / end * 100) + '%';
      dom.pins.appendChild(pin);
      state.pins.push(pin);
    });
    dom.pins.classList.toggle('has-lanes', raised);
    var shown = state.momentShown;
    state.pins.forEach(function (pin, k) {
      pin.dataset.state = k < shown ? 'done' : (k === shown ? 'current' : 'ahead');
    });
  }

  function renderRuler() {
    var end = state.run.viewEnd;
    var f = F();
    var width = state.plot.width || 600;
    var steps = [30, 60, 120, 180, 300, 600];
    var step = steps[steps.length - 1];
    for (var i = 0; i < steps.length; i++) {
      if (steps[i] / end * width >= 54) { step = steps[i]; break; }
    }
    dom.ruler.textContent = '';
    for (var t = 0; t <= end; t += step) {
      var tick = el('span', 'ruler-tick', f.clock(t));
      tick.style.left = (t / end * 100) + '%';
      if (t === 0) { tick.classList.add('is-first'); }
      if (t === end) { tick.classList.add('is-last'); }
      dom.ruler.appendChild(tick);
    }
  }

  function renderPhases() {
    var run = state.run;
    var end = run.viewEnd;
    var f = F();
    var width = state.plot.width || 600;
    dom.phases.textContent = '';
    state.phaseNodes = [];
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
      if (PHASE_ICON[kind]) { node.appendChild(icon(PHASE_ICON[kind])); }
      node.appendChild(el('span', '', label));
      dom.phases.appendChild(node);
      state.phaseNodes.push({ from: p.from, to: p.to, node: node });
    });
    var canMeasure = dom.phases.clientWidth > 0;
    var range = canMeasure ? doc.createRange() : null;
    state.phaseNodes.forEach(function (entry) {
      var node = entry.node;
      if (canMeasure) {
        var span = node.querySelector('span');
        if (node.clientWidth < 28) {
          node.classList.add('is-tight');
          return;
        }
        if (span) {
          range.selectNodeContents(span);
          var clipped = range.getBoundingClientRect().width > span.getBoundingClientRect().width + 0.05;
          if (clipped && node.querySelector('.icon')) {
            node.classList.add('no-icon');
            range.selectNodeContents(span);
            clipped = range.getBoundingClientRect().width > span.getBoundingClientRect().width + 0.05;
          }
          if (clipped) {
            node.classList.add('is-tight');
          }
        }
      } else if ((Math.min(entry.to, end) - entry.from) / end * width < 72) {
        node.classList.add('is-tight');
      }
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
      var name = el('p', 'pod-name');
      name.appendChild(el('b', '', version));
      name.appendChild(el('span', '', I.t('role.' + version)));
      group.appendChild(name);
      var plot = el('div', 'pod-plot');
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

    if (max === min) {
      dom.scoreSummary.textContent = max === 0 ? S.tie : S.tieSome(max, f);
    } else {
      dom.scoreSummary.textContent = S.summary(
        I.strategyName(ids[impacts.indexOf(min)]), min,
        I.strategyName(ids[impacts.indexOf(max)]), max, f
      );
    }

    dom.scorecard.textContent = '';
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
      var st = el('p', 'score-state');
      st.dataset.level = v.level;
      st.appendChild(icon(LEVEL_ICON[v.level]));
      st.appendChild(el('span', '', v.state));
      head.appendChild(st);
      var pick = el('button', 'score-pick', shown ? S.shown : S.show(I.strategyName(id)));
      pick.type = 'button';
      pick.dataset.strategy = id;
      pick.setAttribute('aria-pressed', String(shown));
      head.appendChild(pick);
      card.appendChild(head);

      var impact = el('p', 'score-impact');
      impact.appendChild(el('span', 'score-impact-label', S.impact));
      impact.appendChild(el('b', '', f.n(impacts[i])));
      if (max !== min && (impacts[i] === min || impacts[i] === max)) {
        var rank = el('span', 'score-rank');
        rank.appendChild(icon(impacts[i] === min ? 'check' : 'flag'));
        rank.appendChild(doc.createTextNode(impacts[i] === min ? S.lowest : S.highest));
        impact.appendChild(rank);
      }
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
        [S.peakPods, String(m.peakPods)]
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
  /* Chart (uPlot): one metric at a time                               */
  /* ---------------------------------------------------------------- */

  /* Resolve the theme colours once per theme through a probe element. */
  function colors() {
    if (state.colors) { return state.colors; }
    var probe = el('span');
    probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none';
    dom.frame.appendChild(probe);
    var out = {};
    ['ink', 'ink-2', 'ink-3', 'line', 'line-strong', 'sheet', 'accent', 'v41', 'fail'].forEach(function (name) {
      probe.style.color = 'var(--' + name + ')';
      out[name] = root.getComputedStyle(probe).color;
    });
    dom.frame.removeChild(probe);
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

  function chartDef(view) {
    var f = F();
    var C = I.get('chart');
    if (view === 'traffic') {
      var series = [['rps41', 'v41'], ['rps42', 'v42']];
      if (state.hasSyn) { series.push(['rpsSyn', 'syn']); }
      return { id: view, name: C.traffic.name, unit: C.traffic.unit, series: series, max: niceMax(seriesMax(['rps41', 'rps42', 'rpsSyn']), 10) };
    }
    if (view === 'latency') {
      return {
        id: view, name: C.latency.name, unit: C.latency.unit, series: [['p9541', 'v41'], ['p9542', 'v42']],
        max: niceMax(seriesMax(['p9541', 'p9542']), 600), limit: A.slo.p95Ms, limitText: f.ms(A.slo.p95Ms)
      };
    }
    var errMax = Math.min(100, niceMax(seriesMax(['errTotal', 'err41', 'err42']), 2));
    var errTotalMax = seriesMax(['errTotal']);
    if (errMax >= 100 && errTotalMax > 0 && errTotalMax <= 25) {
      errMax = Math.min(100, niceMax(errTotalMax * 1.5, 10));
    }
    return {
      id: 'errors', name: C.errors.name, unit: C.errors.unit, series: [['errTotal', 'total'], ['err41', 'v41'], ['err42', 'v42']],
      max: errMax, limit: A.slo.errorRatio * 100, limitText: f.pct(A.slo.errorRatio * 100)
    };
  }

  function destroyChart() {
    if (state.chart) {
      state.chart.u.destroy();
      state.chart = null;
    }
  }

  function axisWidth() {
    return dom.chartWrap.clientWidth < 520 ? 40 : 46;
  }

  function buildChart() {
    var UPlot = root.uPlot;
    destroyChart();
    if (!UPlot || !state.run || CHART_VIEWS.indexOf(state.view) < 0) { return; }
    var c = colors();
    var f = F();
    var run = state.run;
    var def = chartDef(state.view);
    var n = Math.min(run.ticks, run.viewEnd / TICK);
    var xs = run.series.t.slice(0, n);
    xs.push(run.viewEnd);
    var stepped = UPlot.paths && UPlot.paths.stepped ? UPlot.paths.stepped({ align: 1 }) : null;
    var style = {
      v41: { stroke: c.v41, width: 1.5, dash: [5, 3] },
      v42: { stroke: c.accent, width: 2.25 },
      syn: { stroke: c['ink-3'], width: 1.5, dash: [1.5, 3], cap: 'round' },
      total: { stroke: c.ink, width: 1.25, fill: alpha(c.fail, 0.16) }
    };
    var marks = state.moments.map(function (m) { return m.t; });
    state.axis = axisWidth();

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
      width: Math.max(120, dom.chart.clientWidth),
      height: Math.max(120, dom.chart.clientHeight),
      padding: [10, PAD_RIGHT, 8, 0],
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
          var ctx = u.ctx;
          var pr = UPlot.pxRatio || root.devicePixelRatio || 1;
          ctx.save();
          /* A faint line per key moment ties the numbered pins above to the curve. */
          ctx.lineWidth = pr;
          ctx.strokeStyle = alpha(c['line-strong'], 0.55);
          ctx.setLineDash([2 * pr, 3 * pr]);
          marks.forEach(function (t) {
            if (t <= 0 || t >= run.viewEnd) { return; }
            var x = Math.round(u.valToPos(t, 'x', true)) + 0.5;
            ctx.beginPath();
            ctx.moveTo(x, u.bbox.top);
            ctx.lineTo(x, u.bbox.top + u.bbox.height);
            ctx.stroke();
          });
          if (def.limit != null && def.limit <= yMax) {
            var y = Math.round(u.valToPos(def.limit, 'y', true)) + 0.5;
            ctx.beginPath();
            ctx.setLineDash([4 * pr, 3 * pr]);
            ctx.strokeStyle = c.fail;
            ctx.moveTo(u.bbox.left, y);
            ctx.lineTo(u.bbox.left + u.bbox.width, y);
            ctx.stroke();
          }
          ctx.restore();
        }]
      }
    };
    dom.chart.textContent = '';
    dom.chart.setAttribute('role', 'img');
    dom.chart.setAttribute('aria-label', I.t('chart.aria', def.name));
    var u = new UPlot(opts, data, dom.chart);
    u.over.appendChild(el('div', 'veil'));
    u.over.appendChild(el('div', 'playhead'));
    var label = null;
    if (def.limit != null && def.limit <= yMax) {
      label = el('span', 'limit-label', I.t('limit.slo', def.limitText));
      u.over.appendChild(label);
    }
    state.chart = { u: u, def: def, label: label };
    settlePlot();
  }

  function placeLimitLabel() {
    var c = state.chart;
    if (!c || !c.label) { return; }
    var y = c.u.valToPos(c.def.limit, 'y');
    c.label.style.top = y + 'px';
    c.label.classList.toggle('is-below', y < 18);
  }

  /* Pins, phases and the time ruler take their box from uPlot's plot area. */
  function measurePlot() {
    if (!state.chart) { return; }
    var o = state.chart.u.over.getBoundingClientRect();
    var s = dom.chartWrap.getBoundingClientRect();
    if (o.width <= 0) { return; }
    state.plot = { left: o.left - s.left, width: o.width };
    dom.chartWrap.style.setProperty('--plot-left', state.plot.left + 'px');
    dom.chartWrap.style.setProperty('--plot-width', state.plot.width + 'px');
  }

  function renderTimeline() {
    renderPins();
    renderPhases();
    renderRuler();
    markPhase();
  }

  /*
   * uPlot applies its layout in a microtask. Measuring straight after creating or
   * resizing a chart can read an empty box, so the measurement repeats once that
   * microtask has run and redraws what depends on the plot width.
   */
  function settlePlot() {
    placeLimitLabel();
    measurePlot();
    renderTimeline();
    var token = state.settle = (state.settle || 0) + 1;
    Promise.resolve().then(function () {
      if (token !== state.settle || !state.chart) { return; }
      var before = state.plot.left + ':' + state.plot.width;
      placeLimitLabel();
      measurePlot();
      if (state.plot.left + ':' + state.plot.width !== before) { renderTimeline(); }
    });
  }

  function resizeChart() {
    if (!state.run || !state.chart) { return; }
    if (axisWidth() !== state.axis) {
      buildChart();
      return;
    }
    var w = Math.max(120, dom.chart.clientWidth);
    var h = Math.max(120, dom.chart.clientHeight);
    if (state.chart.u.width !== w || state.chart.u.height !== h) { state.chart.u.setSize({ width: w, height: h }); }
    settlePlot();
  }

  /* ---------------------------------------------------------------- */
  /* View tabs                                                         */
  /* ---------------------------------------------------------------- */

  function applyView() {
    var view = state.view;
    var panel = PANEL_OF[view];
    VIEWS.forEach(function (id) {
      var tab = dom.tab[id];
      var on = id === view;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      var isFocus = id === state.focus;
      tab.classList.toggle('is-focus', isFocus);
      dom.tabNote[id].textContent = isFocus ? I.t('tab.focus') : '';
    });
    dom.viewChart.hidden = panel !== 'chart';
    dom.viewPods.hidden = panel !== 'pods';
    dom.viewCompare.hidden = panel !== 'compare';
    revealInStrip(dom.tabs, dom.tab[view]);
    if (panel === 'chart') {
      var C = I.get('chart')[view];
      dom.viewChart.setAttribute('aria-labelledby', 'tab-' + view);
      dom.chartTitle.textContent = C.name;
      dom.chartUnit.textContent = C.unit;
      dom.chartFocus.hidden = view !== state.focus;
      buildChart();
    } else {
      destroyChart();
    }
  }

  function setView(view, opts) {
    if (VIEWS.indexOf(view) < 0) { return; }
    if (view !== state.view) {
      state.view = view;
      applyView();
      state.tick = -1;
      setTime(state.t);
    }
    if (opts && opts.focus) { dom.tab[view].focus({ preventScroll: true }); }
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

  function markPhase() {
    var time = clamp(state.tick, 0, state.run.ticks - 1) * TICK;
    state.phaseNodes.forEach(function (p) {
      p.node.classList.toggle('is-current', time >= p.from && time < p.to);
    });
  }

  function readoutItem(kind, label, value) {
    var span = el('span');
    if (kind) { span.appendChild(swatch(kind)); }
    span.appendChild(doc.createTextNode(label + ' '));
    span.appendChild(el('b', '', value));
    return span;
  }

  /* The line above the chart is its legend and its readout in one. */
  function renderReadout(i) {
    var s = state.run.series;
    var f = F();
    var items;
    if (state.view === 'traffic') {
      items = [['v41', 'v41', f.rps(s.rps41[i])], ['v42', 'v42', f.rps(s.rps42[i])]];
      if (state.hasSyn) { items.push(['syn', I.t('read.syn'), f.rps(s.rpsSyn[i])]); }
      items.push(['', I.t('read.sat'), f.pct(s.saturation[i], 0)]);
      items.push(['', I.t('read.pods'), String(s.ready41[i] + s.ready42[i])]);
    } else if (state.view === 'latency') {
      items = [['v41', 'v41', f.ms(s.p9541[i])], ['v42', 'v42', f.ms(s.p9542[i])], ['limit', I.t('legend.limit'), f.ms(A.slo.p95Ms)]];
    } else {
      items = [
        ['total', I.t('legend.total'), f.pct(s.errTotal[i], s.errTotal[i] ? 1 : 0)],
        ['v41', 'v41', f.pct(s.err41[i], s.err41[i] ? 1 : 0)],
        ['v42', 'v42', f.pct(s.err42[i], s.err42[i] ? 1 : 0)],
        ['limit', I.t('legend.limit'), f.pct(A.slo.errorRatio * 100)]
      ];
    }
    dom.readout.textContent = '';
    var curPhase = phaseAt(i * TICK);
    if (curPhase) {
      var phaseChip = el('span', 'readout-phase', I.t('phase', curPhase.id, curPhase.weight));
      phaseChip.dataset.kind = PHASE_KIND[curPhase.id] || 'idle';
      dom.readout.appendChild(phaseChip);
    }
    items.forEach(function (it) { dom.readout.appendChild(readoutItem(it[0], it[1], it[2])); });
  }

  function renderTick() {
    var run = state.run;
    var s = run.series;
    var f = F();
    var i = clamp(state.tick, 0, run.ticks - 1);
    var time = i * TICK;

    if (state.chart) { renderReadout(i); }

    /* Traffic split and pods at the playhead */
    var states = I.get('podState');
    var share42 = Math.round(s.share42[i] * 100);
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
      var syn = version === 'v42' ? s.rpsSyn[i] : 0;
      var load = version === 'v41' ? s.load41[i] : s.load42[i];
      var text;
      if (pods === 0) {
        text = I.t('now.none');
      } else if (rps > 0) {
        text = I.t('now.ready', ready, pods) + ', ' + I.t('now.load', load, f);
      } else if (syn > 0 && load > 0) {
        text = I.t('now.ready', ready, pods) + ', ' + I.t('now.loadSyn', load, f);
      } else {
        text = I.t('now.ready', ready, pods) + ', ' + I.t('now.noTraffic');
      }
      dom.splitStats[version].textContent = text;
      dom.splitPct[version].textContent = f.pct(version === 'v42' ? share42 : 100 - share42, 0);
      var counts = {};
      found.forEach(function (st) { if (st) { counts[st] = (counts[st] || 0) + 1; } });
      dom.splitCells[version].setAttribute('aria-label', I.t('pods.aria', version, ready, pods) + (pods ? ' (' + Object.keys(counts).map(function (k) { return counts[k] + ' ' + states[k]; }).join(', ') + ')' : ''));
    });
    dom.splitBar.style.setProperty('--share', String(s.share42[i]));
    dom.splitTime.textContent = I.t('card.at', f.clock(time));

    /* Phase */
    var ph = phaseAt(time);
    dom.scrub.setAttribute('aria-valuetext', f.clock(time) + ', ' + I.t('phase', ph.id, ph.weight));
    markPhase();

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
      if (firstCurrent && !dom.viewPods.hidden) { keepInView(dom.log, firstCurrent); }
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
    dom.frame.style.setProperty('--p', p.toFixed(5));
    dom.scrub.style.setProperty('--fill', (p * 100).toFixed(3) + '%');
    var second = Math.floor(state.t);
    if (second !== state.second) {
      state.second = second;
      dom.clock.textContent = F().clock(state.t);
    }
    var tick = Math.floor(state.t / TICK + 1e-9);
    if (String(tick) !== dom.scrub.value) { dom.scrub.value = String(tick); }
    if (tick !== state.tick) {
      state.tick = tick;
      renderTick();
    }
    updateMomentUI(false);
  }

  /* ---------------------------------------------------------------- */
  /* Transport and stepping                                            */
  /* ---------------------------------------------------------------- */

  function updatePlayButton() {
    var atEnd = state.run && state.t >= state.run.viewEnd - 0.001;
    dom.play.setAttribute('aria-pressed', String(state.playing));
    dom.play.setAttribute('aria-label', I.t(state.playing ? 'pause' : (atEnd ? 'replay' : 'play')));
  }

  function updateSpeedButton() {
    var text = String(state.speed).replace('.', F().d(0.5, 1).charAt(1)) + '×';
    dom.speed.textContent = text;
    dom.speed.setAttribute('aria-label', I.t('speed.label', text));
  }

  function nextEventTime(from) {
    for (var i = 0; i < state.eventTimes.length; i++) {
      if (state.eventTimes[i] > from + 0.001) { return state.eventTimes[i]; }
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

  function cancelGlide() {
    if (!state.glide) { return; }
    root.cancelAnimationFrame(state.glide.raf);
    state.glide = null;
  }

  function play() {
    if (state.playing) { return; }
    cancelGlide();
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
    cancelGlide();
    setTime(time);
    updatePlayButton();
    writeHash();
  }

  function glideFrame(now) {
    var g = state.glide;
    if (!g) { return; }
    var p = clamp((now - g.start) / GLIDE_MS, 0, 1);
    var eased = 1 - Math.pow(1 - p, 3);
    if (p >= 1) {
      state.glide = null;
      setTime(g.to);
      updatePlayButton();
      writeHash();
      return;
    }
    setTime(g.from + (g.to - g.from) * eased);
    g.raf = root.requestAnimationFrame(glideFrame);
  }

  function goToMoment(index, animate) {
    var i = clamp(index, 0, state.moments.length - 1);
    var target = state.moments[i].t;
    pause(false);
    cancelGlide();
    if (!animate || state.reduced || Math.abs(target - state.t) < 0.5) {
      jump(target);
      return;
    }
    state.glide = { index: i, from: state.t, to: target, start: root.performance.now(), raf: 0 };
    updateMomentUI(false);
    state.glide.raf = root.requestAnimationFrame(glideFrame);
  }

  function stepNext() {
    var i = shownIndex();
    goToMoment(i >= state.moments.length - 1 ? 0 : i + 1, true);
  }

  function stepPrev() {
    var i = shownIndex();
    if (!state.glide && state.t > state.moments[i].t + 0.5) {
      goToMoment(i, true);
    } else if (i > 0) {
      goToMoment(i - 1, true);
    }
  }

  /*
   * On phones the stepper sticks to the lower screen edge and can be tapped
   * before the card has scrolled in. A tap then brings the card into view.
   * It never pulls the reader back up from the chart further down.
   */
  function revealCard() {
    var bar = dom.prev.parentNode;
    if (root.getComputedStyle(bar).position !== 'sticky') { return; }
    var card = dom.card.getBoundingClientRect();
    var visible = (root.innerHeight || doc.documentElement.clientHeight) - bar.getBoundingClientRect().height;
    if (card.top < visible - 96) { return; }
    root.scrollTo({ top: root.pageYOffset + card.top - 72, behavior: state.reduced ? 'auto' : 'smooth' });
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
    renderBrief();
    renderVerdict();
    renderMoments();
    renderSplit();
    renderPods();
    renderLog();
    renderScore();
    renderManifest();
    dom.scrub.max = String(run.viewEnd / TICK);
    dom.clockEnd.textContent = I.t('clock.of', F().clock(run.viewEnd));
    applyView();
  }

  function resetPlayhead(time) {
    state.tick = -1;
    state.second = -1;
    state.momentShown = -1;
    state.currentEventTime = null;
    setTime(time);
    updatePlayButton();
  }

  /*
   * Loads a run. Every run starts parked on its first key moment and on the
   * metric that explains it; nothing plays by itself. opts.keepView leaves the
   * open tab alone, opts.t restores an exact time from the URL.
   */
  function setConfig(next, opts) {
    opts = opts || {};
    pause(false);
    cancelGlide();
    var merged = {};
    var base = state.cfg || {};
    ['strategy', 'scenario', 'traffic', 'drain'].forEach(function (k) {
      merged[k] = next && next[k] != null ? next[k] : base[k];
    });
    var norm = Sim.normalizeConfig(merged);
    state.cfg = { strategy: norm.strategy, scenario: norm.scenario, traffic: norm.traffic, drain: norm.drain };
    state.run = getRun(state.cfg);
    state.cmp = getCompare(state.cfg);
    state.moments = buildMoments(state.run);
    state.focus = focusOf(state.run);
    var times = {};
    state.eventTimes = [];
    state.run.events.forEach(function (e) {
      if (e.t <= state.run.viewEnd && !times[e.t]) { times[e.t] = true; state.eventTimes.push(e.t); }
    });
    state.eventTimes.sort(function (a, b) { return a - b; });
    var syn = state.run.series.rpsSyn;
    state.hasSyn = false;
    for (var i = 0; i < syn.length && !state.hasSyn; i++) { state.hasSyn = syn[i] > 0; }
    if (!opts.keepView || !state.view) { state.view = state.focus; }
    renderRun();
    resetPlayhead(opts.t != null ? opts.t : 0);
    if (opts.write !== false) { writeHash(); }
  }

  function loadPreset(id, opts) {
    var preset = presetById(id);
    if (!preset || !state.ready) { return false; }
    setConfig(preset.cfg);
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
    renderLegend();
    renderAssumptions();
    renderRun();
    updateSpeedButton();
    resetPlayhead(state.t);
  }

  function refreshTheme() {
    if (!state.ready) { return; }
    state.colors = null;
    buildChart();
  }

  /* ---------------------------------------------------------------- */
  /* Wiring                                                            */
  /* ---------------------------------------------------------------- */

  function seekFromPointer(e) {
    var rect = dom.chartWrap.getBoundingClientRect();
    var x = e.clientX - rect.left - state.plot.left;
    var frac = clamp(x / state.plot.width, 0, 1);
    var ticks = state.run.viewEnd / TICK;
    cancelGlide();
    setTime(Math.round(frac * ticks) * TICK);
    updatePlayButton();
  }

  function insidePlot(e) {
    var rect = dom.chartWrap.getBoundingClientRect();
    var x = e.clientX - rect.left - state.plot.left;
    return x >= -8 && x <= state.plot.width + 8;
  }

  function wire() {
    dom.presets.addEventListener('click', function (e) {
      var b = e.target.closest('.preset');
      if (b) { loadPreset(b.dataset.preset); }
    });

    dom.paramsToggle.addEventListener('click', function () { setParams(!state.paramsOpen); });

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

    dom.prev.addEventListener('click', function () { stepPrev(); revealCard(); });
    dom.next.addEventListener('click', function () { stepNext(); revealCard(); });
    dom.moments.addEventListener('click', function (e) {
      var b = e.target.closest('.moment-chip');
      if (b) { goToMoment(Number(b.dataset.index), true); }
    });

    dom.play.addEventListener('click', function () {
      if (state.playing) { pause(true); } else { play(); }
    });
    dom.speed.addEventListener('click', function () {
      state.speed = SPEEDS[(SPEEDS.indexOf(state.speed) + 1) % SPEEDS.length];
      updateSpeedButton();
      schedule();
    });
    dom.scrub.addEventListener('input', function () {
      pause(false);
      cancelGlide();
      setTime(Number(dom.scrub.value) * TICK);
      updatePlayButton();
    });
    dom.scrub.addEventListener('change', writeHash);

    dom.tabs.addEventListener('click', function (e) {
      var tab = e.target.closest('[role="tab"]');
      if (tab) { setView(tab.dataset.view); }
    });
    dom.tabs.addEventListener('keydown', function (e) {
      var i = VIEWS.indexOf(state.view);
      var n = VIEWS.length;
      var to = e.key === 'ArrowRight' ? (i + 1) % n
        : e.key === 'ArrowLeft' ? (i + n - 1) % n
          : e.key === 'Home' ? 0
            : e.key === 'End' ? n - 1 : -1;
      if (to < 0) { return; }
      e.preventDefault();
      setView(VIEWS[to], { focus: true });
    });

    dom.log.addEventListener('click', function (e) {
      var b = e.target.closest('.log-jump');
      if (b) { jump(Number(b.dataset.t)); }
    });
    dom.scorecard.addEventListener('click', function (e) {
      var b = e.target.closest('.score-pick');
      if (b && b.dataset.strategy !== state.cfg.strategy) {
        var id = b.dataset.strategy;
        setConfig({ strategy: id }, { keepView: true });
        var again = dom.scorecard.querySelector('[data-strategy="' + id + '"]');
        if (again) { again.focus({ preventScroll: true }); }
      }
    });

    /* Keyboard: only while focus is inside the lab frame. */
    dom.frame.addEventListener('keydown', function (e) {
      if (e.metaKey || e.altKey || e.ctrlKey) { return; }
      var tag = e.target.tagName;
      if (tag === 'TEXTAREA' || (tag === 'INPUT' && e.target.type === 'text')) { return; }
      if (e.key === 'k' || e.key === 'K') {
        e.preventDefault();
        if (state.playing) { pause(true); } else { play(); }
      } else if (e.key === 'j' || e.key === 'J' || e.key === '[') {
        e.preventDefault();
        stepPrev();
      } else if (e.key === 'l' || e.key === 'L' || e.key === ']') {
        e.preventDefault();
        stepNext();
      }
    });

    /* Pointer scrubbing on the chart. Touch only seeks on a tap or a
       horizontal drag, so vertical page scrolling keeps working. */
    var drag = null;
    dom.chartWrap.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) { return; }
      var pin = e.target.closest('.pin');
      if (pin) {
        goToMoment(Number(pin.dataset.index), true);
        return;
      }
      if (!state.chart || !insidePlot(e)) { return; }
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, active: e.pointerType !== 'touch' };
      if (drag.active) {
        pause(false);
        try { dom.chartWrap.setPointerCapture(e.pointerId); } catch (err) { /* capture is optional */ }
        seekFromPointer(e);
        e.preventDefault();
      }
    });
    dom.chartWrap.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) { return; }
      if (!drag.active) {
        if (Math.abs(e.clientX - drag.x) < 8) { return; }
        drag.active = true;
        pause(false);
        try { dom.chartWrap.setPointerCapture(e.pointerId); } catch (err) { /* capture is optional */ }
      }
      seekFromPointer(e);
    });
    dom.chartWrap.addEventListener('pointerup', function (e) {
      if (!drag || e.pointerId !== drag.id) { return; }
      if (!drag.active && Math.abs(e.clientX - drag.x) < 8 && Math.abs(e.clientY - drag.y) < 8) {
        pause(false);
        seekFromPointer(e);
      }
      drag = null;
      writeHash();
    });
    dom.chartWrap.addEventListener('pointercancel', function () { drag = null; });

    root.addEventListener('hashchange', function () {
      var h = readHash();
      if (h) { setConfig(h.cfg, { t: h.t, write: false }); }
    });

    var pending = 0;
    function scheduleResize() {
      if (pending) { return; }
      pending = root.requestAnimationFrame(function () {
        pending = 0;
        resizeChart();
      });
    }
    if (root.ResizeObserver) {
      new root.ResizeObserver(scheduleResize).observe(dom.chartWrap);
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
        buildChart();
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
    dom.question = $('brief-question');
    dom.setup = $('brief-setup');
    dom.paramsToggle = $('params-toggle');
    dom.controls = $('lab-controls');
    dom.verdict = $('verdict');
    dom.verdictIcon = $('verdict-icon');
    dom.verdictState = $('verdict-state');
    dom.verdictHeadline = $('verdict-headline');
    dom.verdictDetail = $('verdict-detail');
    dom.verdictFigures = $('verdict-figures');
    dom.prev = $('btn-prev');
    dom.next = $('btn-next');
    dom.nextLabel = $('btn-next-label');
    dom.nextIcon = $('btn-next-icon');
    dom.moments = $('moments');
    dom.stepCount = $('step-count');
    dom.card = $('moment-card');
    dom.cardIcon = $('moment-icon');
    dom.cardStep = $('moment-step');
    dom.cardTitle = $('moment-title');
    dom.cardText = $('moment-text');
    dom.cardNotes = $('moment-notes');
    dom.split = $('split');
    dom.splitTime = $('split-time');
    dom.play = $('btn-play');
    dom.speed = $('btn-speed');
    dom.scrub = $('scrub');
    dom.clock = $('clock');
    dom.clockEnd = $('clock-end');
    dom.tabs = $('view-tabs');
    dom.tab = {};
    dom.tabNote = {};
    VIEWS.forEach(function (id) {
      dom.tab[id] = $('tab-' + id);
      dom.tabNote[id] = dom.tab[id].querySelector('.tab-note');
    });
    dom.viewChart = $('view-chart');
    dom.viewPods = $('view-pods');
    dom.viewCompare = $('view-compare');
    dom.chartTitle = $('chart-title');
    dom.chartUnit = $('chart-unit');
    dom.chartFocus = $('chart-focus');
    dom.readout = $('readout');
    dom.chartWrap = $('chart-wrap');
    dom.pins = $('pins');
    dom.chart = $('chart');
    dom.phases = $('phases');
    dom.ruler = $('ruler');
    dom.pods = $('pods');
    dom.podLegend = $('pod-legend');
    dom.log = $('log');
    dom.scoreSummary = $('score-summary');
    dom.scorecard = $('scorecard');
    dom.manifest = $('manifest');
    dom.manifestFile = $('manifest-file');
    dom.assumptions = $('assumptions');

    /* One small container the markup does not carry. */
    dom.manifestLegend = el('p', 'code-legend');
    dom.manifest.parentNode.appendChild(dom.manifestLegend);

    /* Show the lab before measuring anything. */
    dom.frame.hidden = false;
    dom.below.hidden = false;

    state.ready = true;
    renderPresets();
    renderLegend();
    renderAssumptions();
    setParams(false);
    updateSpeedButton();
    wire();

    var fromHash = readHash();
    if (fromHash) {
      setConfig(fromHash.cfg, { t: fromHash.t, write: false });
      requestAnimationFrame(function () {
        dom.frame.scrollIntoView({ behavior: 'instant', block: 'start' });
      });
    } else {
      setConfig(PRESETS[0].cfg, { write: false });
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
      return verdictFor(getRun(Sim.normalizeConfig(cfg)), true);
    },
    /* The key moments of any configuration in the current language, without touching the page. */
    momentsOf: function (cfg) {
      ensureModel();
      var run = getRun(Sim.normalizeConfig(cfg));
      return buildMoments(run).map(function (m) {
        var tx = momentText(m, run);
        return { t: m.t, kind: m.kind, level: m.level, label: tx.label, title: tx.title, text: tx.text, notes: tx.notes };
      });
    },
    /* The metric a configuration opens on. */
    focusOf: function (cfg) {
      ensureModel();
      return focusOf(getRun(Sim.normalizeConfig(cfg)));
    },
    /* Read-only view for tests and the command palette. */
    snapshot: function () {
      return state.ready ? {
        key: keyOf(state.cfg), t: state.t, playing: state.playing, viewEnd: state.run.viewEnd, plot: state.plot,
        reduced: state.reduced, view: state.view, focus: state.focus, moment: shownIndex(), moments: state.moments.length,
        speed: state.speed, paramsOpen: state.paramsOpen
      } : null;
    }
  };
}(typeof globalThis !== 'undefined' ? globalThis : this));
