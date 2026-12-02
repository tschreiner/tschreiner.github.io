/*
 * Release-Trace-Lab: deterministic release simulation.
 *
 * Pure math. No DOM, no clock, no I/O. The same config and seed always
 * produce the same run, in the browser (globalThis.V8Sim) and in Node
 * (module.exports).
 *
 * Three layers, strictly separated:
 *   1. Fault profile  - what is wrong with a version (the only place that
 *                       knows scenario names)
 *   2. World          - pods, routing, requests; applies the fault profile
 *   3. Controllers    - rollout controllers, alerting and the on-call human.
 *                       They see observability data only (replica counts and
 *                       request metrics) and never the fault profile.
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.V8Sim = api;
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var STABLE = 'v41';
  var CANDIDATE = 'v42';
  var VERSIONS = [STABLE, CANDIDATE];
  var STRATEGIES = ['rolling', 'bluegreen', 'canary'];
  var TRAFFIC_LEVELS = ['low', 'normal'];

  function deepFreeze(o) {
    Object.keys(o).forEach(function (k) {
      if (o[k] && typeof o[k] === 'object') { deepFreeze(o[k]); }
    });
    return Object.freeze(o);
  }

  /* Every number the model uses. The lab renders this object verbatim. */
  var ASSUMPTIONS = deepFreeze({
    replicas: 12,
    tickSeconds: 5,
    horizonSeconds: 1200,
    deployAtSeconds: 30,
    pod: {
      startSeconds: 20,
      minReadySeconds: 10,
      terminationSeconds: 30,
      capacityRps: 40,
      baseP95Ms: 120,
      baseErrorRatio: 0,
      latencySigma: 0.5
    },
    traffic: { low: 20, normal: 240 },
    drain: { blipSeconds: 2 },
    rolling: { maxSurgePercent: 25, maxUnavailablePercent: 25, maxSurge: 3, maxUnavailable: 3, progressDeadlineSeconds: 300 },
    blueGreen: {
      previewReplicas: 12,
      smokeSeconds: 30,
      smokeRpsPerPod: 2,
      scaleDownDelaySeconds: 300,
      abortScaleDownDelaySeconds: 30,
      progressDeadlineSeconds: 300
    },
    canary: { steps: [10, 25, 50, 100], scaleDownDelaySeconds: 30, abortScaleDownDelaySeconds: 30, progressDeadlineSeconds: 300 },
    analysis: { count: 4, intervalSeconds: 30, failureLimit: 1, inconclusiveLimit: 1, minRequests: 100, maxErrorRatio: 0.01, maxP95Ms: 500 },
    alerts: { windowSeconds: 15, forSeconds: 90, errorRatio: 0.03, p95Ms: 500 },
    human: { responseSeconds: 120, reviewWindowSeconds: 180, recheckSeconds: 60 },
    slo: { errorRatio: 0.01, p95Ms: 500 }
  });

  /* ------------------------------------------------------------------ */
  /* Deterministic helpers                                               */
  /* ------------------------------------------------------------------ */

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /*
   * Standard normal CDF. Exact form: Abramowitz-Stegun 7.1.26
   * (|error| < 1.5e-7). The hot path reads a table built once from it,
   * because the mixture solver below calls this tens of thousands of
   * times per run.
   */
  function phiExact(z) {
    var x = Math.abs(z) / Math.SQRT2;
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return z >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
  }

  var PHI_MAX = 5;
  var PHI_PER_UNIT = 100;
  var PHI_TABLE = (function () {
    var out = [];
    for (var i = 0; i <= PHI_MAX * PHI_PER_UNIT + 1; i++) { out.push(phiExact(i / PHI_PER_UNIT)); }
    return out;
  }());

  function phi(z) {
    var a = z < 0 ? -z : z;
    if (a >= PHI_MAX) { return z < 0 ? 0 : 1; }
    var f = a * PHI_PER_UNIT;
    var i = Math.floor(f);
    var up = PHI_TABLE[i] + (PHI_TABLE[i + 1] - PHI_TABLE[i]) * (f - i);
    return z < 0 ? 1 - up : up;
  }

  /*
   * p95 of a traffic mix. Each component is a lognormal latency
   * distribution given by its own p95 and a shared sigma; the weights are
   * request counts. Solved by bisection on the mixture CDF in log space.
   */
  function mixtureP95(components) {
    var sigma = ASSUMPTIONS.pod.latencySigma;
    var Z95 = 1.6448536269514722;
    var list = [];
    var total = 0;
    var lo = Infinity;
    var hi = 0;
    var i;
    for (i = 0; i < components.length; i++) {
      var c = components[i];
      if (c.w > 0 && c.p95 > 0) {
        list.push({ w: c.w, mu: Math.log(c.p95) - Z95 * sigma });
        total += c.w;
        if (c.p95 < lo) { lo = c.p95; }
        if (c.p95 > hi) { hi = c.p95; }
      }
    }
    if (!list.length) { return null; }
    if (list.length === 1 || hi - lo < 1e-9) { return hi; }
    var a = Math.log(lo);
    var b = Math.log(hi);
    for (i = 0; i < 26; i++) {
      var lx = 0.5 * (a + b);
      var cdf = 0;
      for (var k = 0; k < list.length; k++) {
        cdf += list[k].w * phi((lx - list[k].mu) / sigma);
      }
      if (cdf / total < 0.95) { a = lx; } else { b = lx; }
    }
    return Math.exp(0.5 * (a + b));
  }

  /* ================================================================== */
  /* LAYER 1: FAULT PROFILES                                             */
  /* The only place in this file that knows scenario names.              */
  /* ================================================================== */

  var FAULT_PROFILES = deepFreeze({
    healthy: {
      candidate: {}
    },
    errors: {
      candidate: { errorRatio: 0.08 }
    },
    readiness: {
      candidate: { neverReady: true }
    },
    latency: {
      candidate: { slowAboveRpsPerPod: 15, slowP95Ms: 900 }
    },
    schema: {
      candidate: { migratesSchemaAfterSeconds: 10 },
      stableAfterMigration: { errorRatio: 0.35 }
    }
  });
  var SCENARIOS = Object.keys(FAULT_PROFILES);

  /* ================================================================== */
  /* LAYER 2: WORLD                                                      */
  /* Pods, routing and requests. Applies the fault profile.              */
  /* ================================================================== */

  function World(cfg, profile) {
    var P = ASSUMPTIONS.pod;
    this.cfg = cfg;
    this.profile = profile;
    this.now = 0;
    this.tickIndex = 0;
    this.pods = [];
    this.nextPodId = 1;
    this.weights = null;            /* null = one Service over all Ready pods */
    this.weightsAtTickStart = null;
    this.synthetic = null;          /* { version, rpsPerPod } */
    this.flags = { migrated: false };
    this.samples = [];
    this.events = [];
    this.announced = {};
    this.truth = { defectUserRequests: 0 };
    this.trafficRng = mulberry32(cfg.seed);
    this.noiseRng = mulberry32((cfg.seed ^ 0x9E3779B9) >>> 0);
    for (var i = 0; i < ASSUMPTIONS.replicas; i++) {
      this.pods.push({
        id: this.nextPodId++, version: STABLE, slot: i,
        createdAt: -600, readyAt: -600 + P.startSeconds, availableAt: -600 + P.startSeconds + P.minReadySeconds,
        deletedAt: null, goneAt: null, wasReady: false
      });
    }
  }

  World.prototype.emit = function (actor, kind, level, data) {
    var e = { t: this.now, actor: actor, kind: kind, level: level };
    if (data) {
      Object.keys(data).forEach(function (k) { e[k] = data[k]; });
    }
    this.events.push(e);
    return e;
  };

  World.prototype.announce = function (key, data) {
    if (this.announced[key]) { return; }
    this.announced[key] = true;
    this.emit('world', 'fault', 'fail', data);
  };

  /* Which fault description applies to a version right now (Layer 1 data). */
  World.prototype.faultFor = function (version) {
    if (version === CANDIDATE) { return this.profile.candidate || null; }
    return this.flags.migrated ? (this.profile.stableAfterMigration || null) : null;
  };

  /* How a pod of this version answers under a given load. */
  World.prototype.behaviour = function (version, loadPerPod) {
    var P = ASSUMPTIONS.pod;
    var f = this.faultFor(version);
    var rho = Math.min(0.95, loadPerPod / P.capacityRps);
    var out = { errorRatio: P.baseErrorRatio, p95Ms: P.baseP95Ms * (1 + 0.6 * rho * rho / (1 - rho)), faulty: false, slow: false };
    if (f) {
      if (f.errorRatio) {
        out.errorRatio = Math.max(out.errorRatio, f.errorRatio);
        out.faulty = true;
      }
      if (f.slowAboveRpsPerPod != null && loadPerPod > f.slowAboveRpsPerPod) {
        out.p95Ms = f.slowP95Ms;
        out.slow = true;
        out.faulty = true;
      }
    }
    return out;
  };

  World.prototype.live = function (version) {
    var out = [];
    for (var i = 0; i < this.pods.length; i++) {
      var p = this.pods[i];
      if (p.version === version && p.deletedAt === null) { out.push(p); }
    }
    return out;
  };

  /* What the Kubernetes API reports for a ReplicaSet. */
  World.prototype.counts = function (version) {
    var now = this.now;
    var c = { pods: 0, ready: 0, available: 0 };
    for (var i = 0; i < this.pods.length; i++) {
      var p = this.pods[i];
      if (p.version !== version || p.deletedAt !== null) { continue; }
      c.pods++;
      if (p.readyAt <= now) { c.ready++; }
      if (p.availableAt <= now) { c.available++; }
    }
    return c;
  };

  World.prototype.freeSlot = function (version) {
    var used = {};
    var now = this.now;
    for (var i = 0; i < this.pods.length; i++) {
      var p = this.pods[i];
      if (p.version === version && (p.goneAt === null || p.goneAt > now)) { used[p.slot] = true; }
    }
    var s = 0;
    while (used[s]) { s++; }
    return s;
  };

  World.prototype.scale = function (version, target) {
    var P = ASSUMPTIONS.pod;
    var now = this.now;
    var live = this.live(version);
    var from = live.length;
    var i;
    if (target > from) {
      var fault = this.faultFor(version);
      var never = !!(fault && fault.neverReady);
      for (i = from; i < target; i++) {
        var readyAt = never ? Infinity : now + P.startSeconds;
        this.pods.push({
          id: this.nextPodId++, version: version, slot: this.freeSlot(version),
          createdAt: now, readyAt: readyAt, availableAt: readyAt + P.minReadySeconds,
          deletedAt: null, goneAt: null, wasReady: false
        });
      }
    } else if (target < from) {
      /* Same preference as the ReplicaSet controller: not Ready first, then youngest. */
      live.sort(function (a, b) {
        var ar = a.readyAt <= now ? 1 : 0;
        var br = b.readyAt <= now ? 1 : 0;
        if (ar !== br) { return ar - br; }
        var aa = a.availableAt <= now ? 1 : 0;
        var ba = b.availableAt <= now ? 1 : 0;
        if (aa !== ba) { return aa - ba; }
        if (a.createdAt !== b.createdAt) { return b.createdAt - a.createdAt; }
        return b.slot - a.slot;
      });
      for (i = 0; i < from - target; i++) {
        live[i].deletedAt = now;
        live[i].goneAt = now + P.terminationSeconds;
        live[i].wasReady = live[i].readyAt <= now;
      }
    }
    return { version: version, from: from, to: target };
  };

  /* Start of a tick: things that happen on their own. */
  World.prototype.advance = function () {
    var P = ASSUMPTIONS.pod;
    var now = this.now;
    var cand = this.profile.candidate || {};
    var stuck = 0;
    this.weightsAtTickStart = this.weights ? { v41: this.weights.v41, v42: this.weights.v42 } : null;
    for (var i = 0; i < this.pods.length; i++) {
      var p = this.pods[i];
      if (p.version !== CANDIDATE || p.createdAt < 0) { continue; }
      if (cand.migratesSchemaAfterSeconds != null && !this.flags.migrated && now - p.createdAt >= cand.migratesSchemaAfterSeconds) {
        this.flags.migrated = true;
        this.announce('migration', { effect: 'migration', version: STABLE, value: (this.profile.stableAfterMigration || {}).errorRatio || 0 });
      }
      if (p.deletedAt === null && p.readyAt === Infinity && now - p.createdAt >= P.startSeconds) { stuck++; }
    }
    if (stuck > 0) {
      this.announce('neverReady', { effect: 'neverReady', version: CANDIDATE, pods: stuck });
    }
  };

  /* Integer outcome of n trials at ratio p with bounded (+/-10 %) noise. */
  World.prototype.draw = function (n, p) {
    if (n <= 0) { return 0; }
    var x = n * p * (1 + 0.1 * (this.noiseRng() * 2 - 1));
    var k = Math.floor(x);
    if (this.noiseRng() < x - k) { k++; }
    return Math.min(n, k);
  };

  /* Serve the interval [now, now + tick) and record what happened. */
  World.prototype.sample = function () {
    var A = ASSUMPTIONS;
    var P = A.pod;
    var tick = A.tickSeconds;
    var now = this.now;
    var base = A.traffic[this.cfg.traffic];
    var rate = base * (1 + 0.012 * Math.sin(2 * Math.PI * now / 180)) * (1 + 0.008 * (this.trafficRng() * 2 - 1));
    var total = Math.round(rate * tick);

    var ready = { v41: 0, v42: 0 };
    var pods = { v41: 0, v42: 0 };
    var deletedReady = { v41: 0, v42: 0 };
    var i;
    for (i = 0; i < this.pods.length; i++) {
      var p = this.pods[i];
      if (p.deletedAt === null) {
        pods[p.version]++;
        if (p.readyAt <= now) { ready[p.version]++; }
      } else if (p.deletedAt === now && p.wasReady) {
        deletedReady[p.version]++;
      }
    }

    var share = { v41: 0, v42: 0 };
    var sumReady = ready.v41 + ready.v42;
    if (this.weights === null) {
      if (sumReady > 0) {
        share.v41 = ready.v41 / sumReady;
        share.v42 = ready.v42 / sumReady;
      }
    } else {
      share.v41 = this.weights.v41;
      share.v42 = this.weights.v42;
    }

    /*
     * Termination without graceful drain: for blipSeconds the pod is gone
     * but still listed as an endpoint, so its share of requests gets a 502.
     * Only pods that were being routed to at the start of the tick count.
     */
    var blip = { v41: 0, v42: 0 };
    if (!this.cfg.drain) {
      var before = this.weightsAtTickStart;
      var sumBefore = sumReady + deletedReady.v41 + deletedReady.v42;
      for (i = 0; i < VERSIONS.length; i++) {
        var bv = VERSIONS[i];
        if (!deletedReady[bv]) { continue; }
        var podShare = (this.weights === null || before === null)
          ? deletedReady[bv] / sumBefore
          : before[bv] * deletedReady[bv] / (ready[bv] + deletedReady[bv]);
        blip[bv] = Math.round(A.drain.blipSeconds * rate * podShare);
      }
    }

    var rest = Math.max(0, total - blip.v41 - blip.v42);
    var req = { v41: Math.round(rest * share.v41), v42: 0 };
    req.v42 = (share.v41 + share.v42 > 0) ? rest - req.v41 : 0;
    var unrouted = rest - req.v41 - req.v42;

    var syn = { v41: 0, v42: 0 };
    if (this.synthetic && ready[this.synthetic.version] > 0) {
      syn[this.synthetic.version] = Math.round(this.synthetic.rpsPerPod * ready[this.synthetic.version] * tick);
    }

    var err = { v41: 0, v42: 0 };
    var synErr = { v41: 0, v42: 0 };
    var p95 = { v41: null, v42: null };
    var load = { v41: 0, v42: 0 };
    var slowRequests = 0;
    var saturation = 0;
    var mix = [];
    for (i = 0; i < VERSIONS.length; i++) {
      var v = VERSIONS[i];
      var served = req[v] + syn[v];
      if (ready[v] === 0) {
        /* Weighted to a version without Ready pods: nothing can answer. */
        err[v] = req[v];
        continue;
      }
      load[v] = served / tick / ready[v];
      if (served === 0) { continue; }
      var b = this.behaviour(v, load[v]);
      err[v] = this.draw(req[v], b.errorRatio);
      synErr[v] = this.draw(syn[v], b.errorRatio);
      p95[v] = b.p95Ms * (1 + 0.02 * (this.noiseRng() * 2 - 1));
      if (b.faulty) {
        if (v === CANDIDATE) { this.truth.defectUserRequests += req[v]; }
        if (b.slow) {
          this.announce('slow:' + v, { effect: 'slow', version: v, value: b.p95Ms, load: load[v] });
        } else if (v === CANDIDATE) {
          this.announce('errorRatio:' + v, { effect: 'errorRatio', version: v, value: b.errorRatio });
        }
      }
      if (req[v] > 0) {
        mix.push({ w: req[v], p95: p95[v] });
        if (p95[v] > A.slo.p95Ms) { slowRequests += req[v]; }
        saturation = Math.max(saturation, load[v] / P.capacityRps);
      }
    }
    if (sumReady === 0 || (share.v41 > 0 && ready.v41 === 0 && share.v42 === 0)) { saturation = 1; }

    var blipTotal = blip.v41 + blip.v42;
    if (blipTotal > 0) {
      this.emit('world', 'blip', 'fail', { pods: deletedReady.v41 + deletedReady.v42, errors: blipTotal });
    }
    req.v41 += blip.v41;
    req.v42 += blip.v42;
    err.v41 += blip.v41;
    err.v42 += blip.v42;

    var failed = err.v41 + err.v42 + unrouted;
    this.samples.push({
      t: now, total: total, rate: rate,
      req: req, syn: syn, err: err, synErr: synErr, blip: blipTotal, unrouted: unrouted,
      p95: p95, p95Total: mixtureP95(mix), load: load,
      ready: ready, pods: pods, failed: failed, slow: slowRequests,
      saturation: Math.min(1, saturation)
    });
  };

  /*
   * The metrics backend. version = null aggregates user traffic over all
   * versions; a version name returns everything that version answered,
   * including synthetic probes.
   */
  World.prototype.query = function (version, windowSeconds) {
    var k = Math.round(windowSeconds / ASSUMPTIONS.tickSeconds);
    var n = this.samples.length;
    var requests = 0;
    var errors = 0;
    var mix = [];
    for (var i = Math.max(0, n - k); i < n; i++) {
      var s = this.samples[i];
      for (var j = 0; j < VERSIONS.length; j++) {
        var v = VERSIONS[j];
        if (version !== null && version !== v) { continue; }
        var r = s.req[v] + (version === null ? 0 : s.syn[v]);
        var e = s.err[v] + (version === null ? 0 : s.synErr[v]);
        requests += r;
        errors += e;
        if (r > 0 && s.p95[v] !== null) { mix.push({ w: r, p95: s.p95[v] }); }
      }
      if (version === null) {
        requests += s.unrouted;
        errors += s.unrouted;
      }
    }
    return {
      requests: requests,
      errors: errors,
      errorRatio: requests > 0 ? errors / requests : 0,
      p95Ms: mixtureP95(mix)
    };
  };

  /* The only two doors between the world and layer 3. */
  function makeObservability(world) {
    return {
      now: function () { return world.now; },
      replicaSet: function (version) { return world.counts(version); },
      query: function (version, windowSeconds) { return world.query(version, windowSeconds); }
    };
  }

  function makeActuators(world) {
    return {
      scale: function (version, replicas) { return world.scale(version, replicas); },
      routeByEndpoints: function () { world.weights = null; },
      setWeights: function (candidateShare) {
        world.weights = { v41: 1 - candidateShare, v42: candidateShare };
      },
      startSynthetic: function (version, rpsPerPod) { world.synthetic = { version: version, rpsPerPod: rpsPerPod }; },
      stopSynthetic: function () { world.synthetic = null; }
    };
  }

  /* ================================================================== */
  /* LAYER 3: CONTROLLERS                                                */
  /* Observability in, actuator calls out. Nothing in this block may     */
  /* know which fault is active; the test suite greps for that.          */
  /* ================================================================== */
  /* @layer3-begin */

  function judge(m) {
    var S = ASSUMPTIONS.analysis;
    if (m.requests < S.minRequests) { return 'inconclusive'; }
    if (m.errorRatio > S.maxErrorRatio || (m.p95Ms !== null && m.p95Ms > S.maxP95Ms)) { return 'failed'; }
    return 'successful';
  }

  var LEVEL = { successful: 'ok', failed: 'fail', inconclusive: 'warn' };

  /* One AnalysisRun: count measurements, each over the last interval. */
  function AnalysisRun(target, startAt, stage, weight) {
    this.target = target;
    this.startAt = startAt;
    this.stage = stage;
    this.weight = weight;
    this.measured = 0;
    this.failed = 0;
    this.inconclusive = 0;
    this.status = 'running';
    this.last = null;
  }

  AnalysisRun.prototype.tick = function (obs, emit) {
    var S = ASSUMPTIONS.analysis;
    if (this.status !== 'running') { return this.status; }
    var elapsed = obs.now() - this.startAt;
    if (elapsed <= 0 || elapsed % S.intervalSeconds !== 0) { return this.status; }
    var m = obs.query(this.target, S.intervalSeconds);
    var verdict = judge(m);
    this.measured++;
    if (verdict === 'failed') { this.failed++; }
    if (verdict === 'inconclusive') { this.inconclusive++; }
    this.last = m;
    emit('analysis', 'measure', LEVEL[verdict], {
      stage: this.stage, index: this.measured, of: S.count, result: verdict, weight: this.weight,
      requests: m.requests, errorRatio: m.errorRatio, p95Ms: m.p95Ms
    });
    if (this.failed > S.failureLimit) {
      this.status = 'failed';
    } else if (this.inconclusive > S.inconclusiveLimit) {
      this.status = 'inconclusive';
    } else if (this.measured >= S.count) {
      this.status = 'successful';
    }
    if (this.status !== 'running') {
      emit('analysis', 'analysisDone', LEVEL[this.status], {
        stage: this.stage, result: this.status, weight: this.weight,
        failed: this.failed, inconclusive: this.inconclusive, measured: this.measured,
        requests: m.requests, errorRatio: m.errorRatio, p95Ms: m.p95Ms
      });
    }
    return this.status;
  };

  function other(version) {
    return version === CANDIDATE ? STABLE : CANDIDATE;
  }

  /* ---- Rolling update: the Deployment controller ------------------- */

  function RollingController() {
    this.target = CANDIDATE;
    this.phase = 'baseline';
    this.result = null;
    this.reason = null;
    this.settledAt = null;
    this.stalled = false;
    this.lastProgressAt = 0;
    this.seen = null;
  }

  RollingController.prototype.init = function (act) {
    act.routeByEndpoints();
  };

  RollingController.prototype.reconcile = function (obs, act, emit) {
    var R = ASSUMPTIONS.rolling;
    var n = ASSUMPTIONS.replicas;
    var now = obs.now();
    if (this.phase === 'baseline') {
      this.phase = 'rollout';
      this.lastProgressAt = now;
      emit('controller', 'deploy', 'info', { version: this.target });
    }
    if (this.result) { return; }
    var target = this.target;
    var old = other(target);
    var startNew = obs.replicaSet(target).pods;
    var startOld = obs.replicaSet(old).pods;
    var guard = 0;
    while (guard++ < 8) {
      var nw = obs.replicaSet(target);
      var od = obs.replicaSet(old);
      var total = nw.pods + od.pods;
      var up = Math.min(n + R.maxSurge - total, n - nw.pods);
      if (up > 0) {
        act.scale(target, nw.pods + up);
        continue;
      }
      var minAvailable = n - R.maxUnavailable;
      var maxScaledDown = total - minAvailable - (nw.pods - nw.available);
      if (maxScaledDown <= 0 || od.pods === 0) { break; }
      /* Unhealthy old replicas go first; they cost no availability. */
      var cleanup = Math.min(maxScaledDown, od.pods - od.available);
      if (cleanup > 0) {
        act.scale(old, od.pods - cleanup);
        continue;
      }
      var down = Math.min(nw.available + od.available - minAvailable, od.pods);
      if (down <= 0) { break; }
      act.scale(old, od.pods - down);
    }
    var endNew = obs.replicaSet(target);
    var endOld = obs.replicaSet(old);
    if (endNew.pods !== startNew || endOld.pods !== startOld) {
      emit('controller', 'scale', 'info', {
        changes: [
          { version: target, from: startNew, to: endNew.pods },
          { version: old, from: startOld, to: endOld.pods }
        ],
        ready: endNew.ready + endOld.ready
      });
    }
    var mark = endNew.pods + ':' + endNew.available + ':' + endOld.pods;
    if (mark !== this.seen) {
      this.seen = mark;
      this.lastProgressAt = now;
      if (this.stalled) {
        this.stalled = false;
        this.phase = target === CANDIDATE ? 'rollout' : 'undo';
      }
    }
    if (endNew.pods === n && endNew.available === n && endOld.pods === 0) {
      this.result = target === CANDIDATE ? 'promoted' : 'rolledBack';
      this.phase = this.result;
      this.settledAt = now;
      this.stalled = false;
      emit('controller', 'complete', 'ok', { result: this.result, version: target });
      return;
    }
    if (!this.stalled && now - this.lastProgressAt >= R.progressDeadlineSeconds) {
      this.stalled = true;
      this.phase = 'stalled';
      emit('controller', 'stalled', 'warn', {
        seconds: R.progressDeadlineSeconds, ready: endNew.ready + endOld.ready, desired: n,
        unavailable: endNew.pods - endNew.available
      });
    }
  };

  RollingController.prototype.command = function (name, obs, act, emit) {
    if (name !== 'rollback' || this.target !== CANDIDATE) { return false; }
    this.target = STABLE;
    this.result = null;
    this.reason = 'human';
    this.phase = 'undo';
    this.stalled = false;
    this.seen = null;
    this.lastProgressAt = obs.now();
    this.reconcile(obs, act, emit);
    return true;
  };

  RollingController.prototype.status = function () {
    return {
      phase: this.phase, weight: null, result: this.result, reason: this.reason, settledAt: this.settledAt,
      terminal: !!this.result, paused: false, stalled: this.stalled
    };
  };

  /* ---- Blue/Green: preview stack, smoke, atomic switch ------------- */

  function BlueGreenController() {
    this.phase = 'baseline';
    this.result = null;
    this.reason = null;
    this.settledAt = null;
    this.waitSince = 0;
    this.smokeAt = 0;
    this.promotedAt = null;
    this.cleanupAt = null;
    this.run = null;
    this.force = false;
  }

  BlueGreenController.prototype.init = function (act) {
    act.setWeights(0);
  };

  BlueGreenController.prototype.promote = function (obs, act, emit, forced) {
    var now = obs.now();
    act.stopSynthetic();
    act.setWeights(1);
    this.promotedAt = now;
    emit('controller', 'promote', 'info', { weight: 100, forced: !!forced });
    if (forced) {
      this.result = 'rolledForward';
      this.reason = 'human';
      this.settledAt = now;
      this.phase = 'warm';
    } else {
      this.run = new AnalysisRun(CANDIDATE, now, 'post', 100);
      this.phase = 'postAnalysis';
    }
  };

  BlueGreenController.prototype.abort = function (obs, act, emit, reason, data) {
    var now = obs.now();
    act.stopSynthetic();
    this.result = 'aborted';
    this.reason = reason;
    this.settledAt = now;
    this.phase = 'aborted';
    this.cleanupAt = now + ASSUMPTIONS.blueGreen.abortScaleDownDelaySeconds;
    var d = { reason: reason, weight: 0 };
    if (data) { Object.keys(data).forEach(function (k) { d[k] = data[k]; }); }
    emit('controller', 'abort', 'fail', d);
  };

  BlueGreenController.prototype.switchBack = function (obs, act, emit, reason, data) {
    var now = obs.now();
    act.setWeights(0);
    this.result = 'switchedBack';
    this.reason = reason;
    this.settledAt = now;
    this.phase = 'switchedBack';
    this.cleanupAt = now + ASSUMPTIONS.blueGreen.abortScaleDownDelaySeconds;
    var d = { reason: reason, weight: 0, after: now - this.promotedAt };
    if (data) { Object.keys(data).forEach(function (k) { d[k] = data[k]; }); }
    emit('controller', 'switchBack', 'fail', d);
  };

  BlueGreenController.prototype.reconcile = function (obs, act, emit) {
    var B = ASSUMPTIONS.blueGreen;
    var n = ASSUMPTIONS.replicas;
    var now = obs.now();
    var rs;
    if (this.phase === 'baseline') {
      emit('controller', 'deploy', 'info', { version: CANDIDATE });
      var ch = act.scale(CANDIDATE, B.previewReplicas);
      emit('controller', 'scale', 'info', { changes: [ch], preview: true });
      this.waitSince = now;
      this.phase = 'preview';
      return;
    }
    if (this.phase === 'preview') {
      rs = obs.replicaSet(CANDIDATE);
      if (rs.available >= B.previewReplicas) {
        if (this.force) {
          this.promote(obs, act, emit, true);
        } else {
          act.startSynthetic(CANDIDATE, B.smokeRpsPerPod);
          this.smokeAt = now;
          this.phase = 'smoke';
          emit('analysis', 'smokeStart', 'info', { rpsPerPod: B.smokeRpsPerPod, pods: rs.available, seconds: B.smokeSeconds });
        }
      } else if (now - this.waitSince >= B.progressDeadlineSeconds) {
        this.abort(obs, act, emit, 'deadline', { seconds: B.progressDeadlineSeconds, ready: rs.ready, desired: B.previewReplicas });
      }
      return;
    }
    if (this.phase === 'smoke') {
      if (now - this.smokeAt >= B.smokeSeconds) {
        var m = obs.query(CANDIDATE, B.smokeSeconds);
        var verdict = judge(m);
        emit('analysis', 'measure', LEVEL[verdict], {
          stage: 'smoke', index: 1, of: 1, result: verdict, weight: 0,
          requests: m.requests, errorRatio: m.errorRatio, p95Ms: m.p95Ms
        });
        if (verdict === 'successful') {
          this.promote(obs, act, emit, false);
        } else {
          this.abort(obs, act, emit, 'smokeFailed', { requests: m.requests, errorRatio: m.errorRatio, p95Ms: m.p95Ms });
        }
      }
      return;
    }
    if (this.phase === 'postAnalysis') {
      var st = this.run.tick(obs, emit);
      if (st === 'successful') {
        this.result = 'promoted';
        this.settledAt = now;
        this.phase = 'warm';
        emit('controller', 'complete', 'ok', { result: 'promoted', version: CANDIDATE, warmUntil: this.promotedAt + B.scaleDownDelaySeconds });
      } else if (st === 'failed') {
        this.switchBack(obs, act, emit, 'analysisFailed', {
          requests: this.run.last.requests, errorRatio: this.run.last.errorRatio, p95Ms: this.run.last.p95Ms
        });
      } else if (st === 'inconclusive') {
        this.phase = 'paused';
        emit('controller', 'paused', 'warn', { weight: 100, requests: this.run.last.requests });
      }
      return;
    }
    if (this.phase === 'warm') {
      if (now - this.promotedAt >= B.scaleDownDelaySeconds) {
        var down = act.scale(STABLE, 0);
        this.phase = this.result;
        emit('controller', 'scale', 'info', { changes: [down], retired: true });
      }
      return;
    }
    if (this.phase === 'undo') {
      rs = obs.replicaSet(STABLE);
      if (rs.available >= n) {
        act.setWeights(0);
        this.result = 'rolledBack';
        this.settledAt = now;
        this.phase = 'rolledBack';
        this.cleanupAt = now + B.abortScaleDownDelaySeconds;
        emit('controller', 'complete', 'ok', { result: 'rolledBack', version: STABLE });
      }
      return;
    }
    if (this.cleanupAt !== null && now >= this.cleanupAt) {
      this.cleanupAt = null;
      if (obs.replicaSet(CANDIDATE).pods > 0) {
        emit('controller', 'scale', 'info', { changes: [act.scale(CANDIDATE, 0)], retired: true });
      }
    }
  };

  BlueGreenController.prototype.command = function (name, obs, act, emit) {
    var n = ASSUMPTIONS.replicas;
    var ph = this.phase;
    if (name === 'rollback') {
      if (ph === 'preview' || ph === 'smoke') {
        this.abort(obs, act, emit, 'human');
        return true;
      }
      if (ph === 'postAnalysis' || ph === 'warm' || ph === 'paused') {
        this.switchBack(obs, act, emit, 'human');
        return true;
      }
      if (ph === 'promoted' || ph === 'rolledForward') {
        this.result = null;
        this.reason = 'human';
        this.phase = 'undo';
        emit('controller', 'scale', 'info', { changes: [act.scale(STABLE, n)], preview: true });
        return true;
      }
      return false;
    }
    if (name === 'rollForward') {
      if (ph === 'preview') { this.force = true; return true; }
      if (ph === 'smoke') { this.promote(obs, act, emit, true); return true; }
      return false;
    }
    if (name === 'resume' && ph === 'paused') {
      this.result = 'promoted';
      this.settledAt = obs.now();
      this.phase = 'warm';
      return true;
    }
    return false;
  };

  BlueGreenController.prototype.status = function () {
    var w = (this.promotedAt !== null && this.result !== 'switchedBack' && this.result !== 'rolledBack') ? 100 : 0;
    return {
      phase: this.phase, weight: w, result: this.result, reason: this.reason, settledAt: this.settledAt,
      terminal: !!this.result, paused: this.phase === 'paused', stalled: false
    };
  };

  /* ---- Canary: weighted steps with live analysis ------------------- */

  function CanaryController() {
    this.phase = 'baseline';
    this.result = null;
    this.reason = null;
    this.settledAt = null;
    this.step = -1;
    this.weight = 0;
    this.want = 0;
    this.waitSince = 0;
    this.run = null;
    this.full = false;
    this.cleanupAt = null;
    this.cleanupVersion = null;
  }

  CanaryController.prototype.init = function (act) {
    act.setWeights(0);
  };

  CanaryController.prototype.beginStep = function (index, obs, act, emit) {
    var steps = ASSUMPTIONS.canary.steps;
    var n = ASSUMPTIONS.replicas;
    this.step = index;
    this.want = Math.ceil(n * steps[index] / 100);
    this.waitSince = obs.now();
    this.phase = this.full ? 'rollForward' : 'scaling';
    var have = obs.replicaSet(CANDIDATE).pods;
    if (have < this.want) {
      emit('controller', 'scale', 'info', { changes: [act.scale(CANDIDATE, this.want)], forWeight: steps[index] });
    }
  };

  CanaryController.prototype.abort = function (obs, act, emit, reason, data) {
    var now = obs.now();
    var d = { reason: reason, weight: this.weight };
    if (data) { Object.keys(data).forEach(function (k) { d[k] = data[k]; }); }
    act.setWeights(0);
    this.weight = 0;
    this.result = 'aborted';
    this.reason = reason;
    this.settledAt = now;
    this.phase = 'aborted';
    this.cleanupAt = now + ASSUMPTIONS.canary.abortScaleDownDelaySeconds;
    this.cleanupVersion = CANDIDATE;
    emit('controller', 'abort', 'fail', d);
  };

  CanaryController.prototype.reconcile = function (obs, act, emit) {
    var C = ASSUMPTIONS.canary;
    var n = ASSUMPTIONS.replicas;
    var now = obs.now();
    var rs;
    if (this.phase === 'baseline') {
      emit('controller', 'deploy', 'info', { version: CANDIDATE });
      this.beginStep(0, obs, act, emit);
      return;
    }
    if (this.phase === 'scaling' || this.phase === 'rollForward') {
      rs = obs.replicaSet(CANDIDATE);
      if (rs.available >= this.want) {
        var w = C.steps[this.step];
        act.setWeights(w / 100);
        this.weight = w;
        emit('controller', 'weight', 'info', { weight: w, pods: rs.available, forced: this.full });
        if (w >= 100) {
          this.result = this.full ? 'rolledForward' : 'promoted';
          if (this.full) { this.reason = 'human'; }
          this.settledAt = now;
          this.phase = this.result;
          this.cleanupAt = now + C.scaleDownDelaySeconds;
          this.cleanupVersion = STABLE;
          emit('controller', 'complete', 'ok', { result: this.result, version: CANDIDATE });
        } else {
          this.run = new AnalysisRun(CANDIDATE, now, 'step', w);
          this.phase = 'analysis';
        }
      } else if (now - this.waitSince >= C.progressDeadlineSeconds) {
        this.abort(obs, act, emit, 'deadline', { seconds: C.progressDeadlineSeconds, ready: rs.ready, desired: this.want });
      }
      return;
    }
    if (this.phase === 'analysis') {
      var st = this.run.tick(obs, emit);
      if (st === 'successful') {
        this.beginStep(this.step + 1, obs, act, emit);
      } else if (st === 'failed') {
        this.abort(obs, act, emit, 'analysisFailed', {
          requests: this.run.last.requests, errorRatio: this.run.last.errorRatio, p95Ms: this.run.last.p95Ms
        });
      } else if (st === 'inconclusive') {
        this.phase = 'paused';
        emit('controller', 'paused', 'warn', { weight: this.weight, requests: this.run.last.requests });
      }
      return;
    }
    if (this.phase === 'undo') {
      rs = obs.replicaSet(STABLE);
      if (rs.available >= n) {
        act.setWeights(0);
        this.weight = 0;
        this.result = 'rolledBack';
        this.settledAt = now;
        this.phase = 'rolledBack';
        this.cleanupAt = now + C.abortScaleDownDelaySeconds;
        this.cleanupVersion = CANDIDATE;
        emit('controller', 'complete', 'ok', { result: 'rolledBack', version: STABLE });
      }
      return;
    }
    if (this.cleanupAt !== null && now >= this.cleanupAt) {
      this.cleanupAt = null;
      if (obs.replicaSet(this.cleanupVersion).pods > 0) {
        emit('controller', 'scale', 'info', { changes: [act.scale(this.cleanupVersion, 0)], retired: true });
      }
    }
  };

  CanaryController.prototype.command = function (name, obs, act, emit) {
    var steps = ASSUMPTIONS.canary.steps;
    var n = ASSUMPTIONS.replicas;
    if (name === 'rollback') {
      if (!this.result) {
        this.abort(obs, act, emit, 'human');
        return true;
      }
      if (this.result === 'promoted' || this.result === 'rolledForward') {
        this.result = null;
        this.reason = 'human';
        this.cleanupAt = null;
        this.phase = 'undo';
        if (obs.replicaSet(STABLE).pods < n) {
          emit('controller', 'scale', 'info', { changes: [act.scale(STABLE, n)] });
        }
        return true;
      }
      return false;
    }
    if (name === 'rollForward' && !this.result) {
      this.full = true;
      this.run = null;
      this.beginStep(steps.length - 1, obs, act, emit);
      return true;
    }
    if (name === 'resume' && this.phase === 'paused') {
      this.beginStep(this.step + 1, obs, act, emit);
      return true;
    }
    return false;
  };

  CanaryController.prototype.status = function () {
    return {
      phase: this.phase, weight: this.weight, result: this.result, reason: this.reason, settledAt: this.settledAt,
      terminal: !!this.result, paused: this.phase === 'paused', stalled: false,
      nextWeight: this.step >= 0 ? ASSUMPTIONS.canary.steps[this.step] : 0
    };
  };

  /* ---- Alerting: rules over user-facing signals -------------------- */

  function AlertManager() {
    this.rules = {
      HighErrorRate: { pendingSince: null, firing: false },
      HighLatencyP95: { pendingSince: null, firing: false },
      RolloutStalled: { pendingSince: null, firing: false }
    };
  }

  AlertManager.prototype.check = function (name, active, observed, threshold, forSeconds, now, emit, fired) {
    var r = this.rules[name];
    if (!active) {
      if (r.firing) { emit('alert', 'alertResolved', 'ok', { rule: name }); }
      r.pendingSince = null;
      r.firing = false;
      return;
    }
    if (r.pendingSince === null) { r.pendingSince = now; }
    if (!r.firing && now - r.pendingSince >= forSeconds) {
      r.firing = true;
      fired.push(name);
      emit('alert', 'alert', 'fail', { rule: name, observed: observed, threshold: threshold, forSeconds: forSeconds });
    }
  };

  AlertManager.prototype.evaluate = function (obs, status, emit) {
    var AL = ASSUMPTIONS.alerts;
    var now = obs.now();
    var fired = [];
    var m = obs.query(null, AL.windowSeconds);
    this.check('HighErrorRate', m.requests > 0 && m.errorRatio > AL.errorRatio, m.errorRatio, AL.errorRatio, AL.forSeconds, now, emit, fired);
    this.check('HighLatencyP95', m.p95Ms !== null && m.p95Ms > AL.p95Ms, m.p95Ms, AL.p95Ms, AL.forSeconds, now, emit, fired);
    this.check('RolloutStalled', !!status.stalled, null, ASSUMPTIONS.rolling.progressDeadlineSeconds, 0, now, emit, fired);
    return fired;
  };

  /* ---- The on-call human: reads the dashboard, then decides -------- */

  function HumanOperator() {
    this.attendAt = null;
    this.sawPause = false;
    this.actions = [];
    this.rolledBack = false;
  }

  HumanOperator.prototype.diagnose = function (obs, status) {
    var H = ASSUMPTIONS.human;
    var S = ASSUMPTIONS.analysis;
    var cand = obs.query(CANDIDATE, H.reviewWindowSeconds);
    var stab = obs.query(STABLE, H.reviewWindowSeconds);
    function bad(m) {
      return m.requests >= S.minRequests && (m.errorRatio > S.maxErrorRatio || (m.p95Ms !== null && m.p95Ms > S.maxP95Ms));
    }
    var candBad = bad(cand);
    var stabBad = bad(stab);
    var candProven = cand.requests >= S.minRequests && !candBad;
    var decision = 'none';
    if (this.rolledBack) {
      decision = 'none';
    } else if (candBad) {
      decision = 'rollback';
    } else if (stabBad && candProven && !status.terminal) {
      /* The old version is the broken one. Going back would make it worse. */
      decision = 'rollForward';
    } else if (status.stalled) {
      decision = 'rollback';
    } else if (status.paused) {
      decision = candProven ? 'resume' : 'wait';
    }
    return { decision: decision, candidate: cand, stable: stab };
  };

  HumanOperator.prototype.tick = function (obs, controller, act, emit, fired) {
    var H = ASSUMPTIONS.human;
    var now = obs.now();
    var status = controller.status();
    var trigger = fired.length > 0;
    if (status.paused && !this.sawPause) { trigger = true; }
    this.sawPause = status.paused;
    if (trigger && this.attendAt === null) {
      this.attendAt = now + H.responseSeconds;
    }
    if (this.attendAt === null || now < this.attendAt) { return; }
    this.attendAt = null;
    var d = this.diagnose(obs, status);
    var acts = d.decision !== 'none' && d.decision !== 'wait';
    /* Log the decision first, then let the controller react to it. */
    var entry = emit('human', 'human', acts ? 'warn' : 'info', {
      decision: d.decision, weight: status.weight,
      candidate: { requests: d.candidate.requests, errorRatio: d.candidate.errorRatio, p95Ms: d.candidate.p95Ms },
      stable: { requests: d.stable.requests, errorRatio: d.stable.errorRatio, p95Ms: d.stable.p95Ms }
    });
    if (acts && !controller.command(d.decision, obs, act, emit)) {
      entry.decision = 'none';
      entry.level = 'info';
      return;
    }
    if (d.decision === 'wait') { this.attendAt = now + H.recheckSeconds; }
    if (d.decision === 'rollback') { this.rolledBack = true; }
    if (acts) { this.actions.push({ t: now, decision: d.decision }); }
  };

  function makeController(strategy) {
    if (strategy === 'rolling') { return new RollingController(); }
    if (strategy === 'bluegreen') { return new BlueGreenController(); }
    return new CanaryController();
  }

  /* @layer3-end */

  /* ================================================================== */
  /* RUN LOOP AND EVALUATION                                             */
  /* The evaluator sees everything; it only reports, it never steers.    */
  /* ================================================================== */

  function normalizeConfig(cfg) {
    cfg = cfg || {};
    var out = {
      strategy: STRATEGIES.indexOf(cfg.strategy) >= 0 ? cfg.strategy : 'canary',
      scenario: SCENARIOS.indexOf(cfg.scenario) >= 0 ? cfg.scenario : 'errors',
      traffic: TRAFFIC_LEVELS.indexOf(cfg.traffic) >= 0 ? cfg.traffic : 'normal',
      drain: cfg.drain !== false,
      seed: (cfg.seed == null ? 42 : cfg.seed) >>> 0
    };
    if (cfg.whatIf && typeof cfg.whatIf.at === 'number') {
      out.whatIf = { command: cfg.whatIf.command || 'rollback', at: cfg.whatIf.at };
    }
    return out;
  }

  function configKey(cfg) {
    var c = normalizeConfig(cfg);
    return c.strategy + '.' + c.scenario + '.' + c.traffic + '.' + (c.drain ? 'drain' : 'nodrain') +
      (c.whatIf ? '.whatif-' + c.whatIf.command + '-' + c.whatIf.at : '') + '#' + c.seed;
  }

  function pct(n, d) {
    return d > 0 ? 100 * n / d : null;
  }

  function buildPods(world, n) {
    var P = ASSUMPTIONS.pod;
    var tick = ASSUMPTIONS.tickSeconds;
    var horizon = n * tick;
    var rows = { v41: ASSUMPTIONS.replicas, v42: ASSUMPTIONS.replicas };
    var out = [];
    for (var i = 0; i < world.pods.length; i++) {
      var p = world.pods[i];
      var from = Math.max(0, p.createdAt);
      var to = p.goneAt === null ? horizon : Math.min(horizon, p.goneAt);
      var segs = [];
      var cur = null;
      for (var t = from; t < to; t += tick) {
        var s = world.samples[t / tick];
        var state;
        if (p.deletedAt !== null && t >= p.deletedAt) {
          state = 'terminating';
        } else if (t >= p.readyAt) {
          state = s.req[p.version] - 0 > 0 ? 'serving' : 'idle';
        } else if (p.readyAt === Infinity && t - p.createdAt >= P.startSeconds) {
          state = 'unready';
        } else {
          state = 'starting';
        }
        if (cur && cur.state === state) {
          cur.to = t + tick;
        } else {
          cur = { from: t, to: t + tick, state: state };
          segs.push(cur);
        }
      }
      rows[p.version] = Math.max(rows[p.version], p.slot + 1);
      out.push({ id: p.id, version: p.version, slot: p.slot, segments: segs });
    }
    return { pods: out, rows: rows };
  }

  function run(input) {
    return simulate(normalizeConfig(input), null);
  }

  /*
   * Run against a hand-written fault profile instead of a named scenario.
   * The scenario name in the config is then only a label; nothing reads it.
   */
  function runWithProfile(input, profile) {
    return simulate(normalizeConfig(input), profile || {});
  }

  function simulate(cfg, customProfile) {
    var A = ASSUMPTIONS;
    var tick = A.tickSeconds;
    var n = Math.round(A.horizonSeconds / tick);
    var world = new World(cfg, customProfile || FAULT_PROFILES[cfg.scenario]);
    var obs = makeObservability(world);
    var act = makeActuators(world);
    var controller = makeController(cfg.strategy);
    var alerts = new AlertManager();
    var human = new HumanOperator();
    var emit = function (actor, kind, level, data) { return world.emit(actor, kind, level, data); };
    var phaseLog = [];
    var flags = { stalled: false, paused: false, pages: 0, whatIfApplied: false };
    var i;

    controller.init(act);
    for (i = 0; i < n; i++) {
      world.now = i * tick;
      world.tickIndex = i;
      world.advance();
      if (world.now >= A.deployAtSeconds) {
        controller.reconcile(obs, act, emit);
      }
      var fired = alerts.evaluate(obs, controller.status(), emit);
      flags.pages += fired.length;
      if (cfg.whatIf) {
        /* What-if runs replace the on-call human by one forced command. */
        if (!flags.whatIfApplied && world.now >= cfg.whatIf.at) {
          flags.whatIfApplied = true;
          var forced = emit('human', 'human', 'warn', { decision: cfg.whatIf.command, forced: true, weight: controller.status().weight });
          forced.applied = controller.command(cfg.whatIf.command, obs, act, emit);
        }
      } else {
        human.tick(obs, controller, act, emit, fired);
      }
      var st = controller.status();
      if (st.stalled) { flags.stalled = true; }
      if (st.paused) { flags.paused = true; }
      phaseLog.push({ id: st.phase, weight: st.phase === 'scaling' ? st.nextWeight : st.weight });
      world.sample();
    }

    /* ---- series -------------------------------------------------- */
    var S = world.samples;
    var series = {
      t: [], rps41: [], rps42: [], rpsSyn: [], err41: [], err42: [], errTotal: [],
      p9541: [], p9542: [], p95Total: [], saturation: [], ready41: [], ready42: [], pods41: [], pods42: [],
      share42: [], load41: [], load42: [], requests: [], failed: []
    };
    var m = {
      totalRequests: 0, failedRequests: 0, failed502: 0, slowRequests: 0, impactSeconds: 0,
      maxCandidateShare: 0, minReady: Infinity, peakSaturation: 0, peakPods: 0,
      firstImpactAt: null, lastImpactAt: null
    };
    for (i = 0; i < n; i++) {
      var s = S[i];
      var users = s.req.v41 + s.req.v42 + s.unrouted;
      series.t.push(s.t);
      series.rps41.push(s.req.v41 / tick);
      series.rps42.push(s.req.v42 / tick);
      series.rpsSyn.push((s.syn.v41 + s.syn.v42) / tick);
      series.err41.push(pct(s.err.v41 + s.synErr.v41, s.req.v41 + s.syn.v41));
      series.err42.push(pct(s.err.v42 + s.synErr.v42, s.req.v42 + s.syn.v42));
      series.errTotal.push(pct(s.failed, users));
      series.p9541.push(s.p95.v41);
      series.p9542.push(s.p95.v42);
      series.p95Total.push(s.p95Total);
      series.saturation.push(100 * s.saturation);
      series.ready41.push(s.ready.v41);
      series.ready42.push(s.ready.v42);
      series.pods41.push(s.pods.v41);
      series.pods42.push(s.pods.v42);
      series.share42.push(users > 0 ? s.req.v42 / users : 0);
      series.load41.push(s.load.v41);
      series.load42.push(s.load.v42);
      series.requests.push(users);
      series.failed.push(s.failed);

      m.totalRequests += users;
      m.failedRequests += s.failed;
      m.failed502 += s.blip;
      m.slowRequests += s.slow;
      m.maxCandidateShare = Math.max(m.maxCandidateShare, users > 0 ? s.req.v42 / users : 0);
      m.minReady = Math.min(m.minReady, s.ready.v41 + s.ready.v42);
      m.peakSaturation = Math.max(m.peakSaturation, s.saturation);
      m.peakPods = Math.max(m.peakPods, s.pods.v41 + s.pods.v42);
      var violated = (users > 0 && s.failed / users > A.slo.errorRatio) || (s.p95Total !== null && s.p95Total > A.slo.p95Ms);
      if (violated) {
        m.impactSeconds += tick;
        if (m.firstImpactAt === null) { m.firstImpactAt = s.t; }
        m.lastImpactAt = s.t + tick;
      }
    }

    /* ---- phases (run-length) -------------------------------------- */
    var phases = [];
    var cur = null;
    for (i = 0; i < n; i++) {
      var ph = phaseLog[i];
      if (cur && cur.id === ph.id && cur.weight === ph.weight) {
        cur.to = (i + 1) * tick;
      } else {
        cur = { from: i * tick, to: (i + 1) * tick, id: ph.id, weight: ph.weight };
        phases.push(cur);
      }
    }

    /* ---- outcome -------------------------------------------------- */
    var status = controller.status();
    var last = S[n - 1];
    var lastUsers = last.req.v41 + last.req.v42;
    var finalVersion = lastUsers > 0 && last.req.v42 / lastUsers > 0.5 ? CANDIDATE : STABLE;
    var cand = world.profile.candidate || {};
    var candidateDefect = !!(cand.errorRatio || cand.slowAboveRpsPerPod != null);
    var decisions = human.actions.map(function (a) { return a.decision; });
    var abortEvent = null;
    var maxWeight = 0;
    world.events.forEach(function (e) {
      if (e.kind === 'weight' || e.kind === 'promote') { maxWeight = Math.max(maxWeight, e.weight); }
      if (e.kind === 'abort' || e.kind === 'switchBack') { abortEvent = e; }
    });
    var outcome = {
      result: status.result || 'incomplete',
      reason: status.reason,
      by: (status.reason === 'human' || decisions.length > 0 && (status.result === 'rolledBack' || status.result === 'rolledForward')) ? 'human' : 'controller',
      at: status.settledAt,
      finalVersion: finalVersion,
      abortWeight: abortEvent ? abortEvent.weight : null,
      maxWeight: maxWeight,
      stalled: flags.stalled,
      pausedInconclusive: flags.paused,
      humanSignOff: decisions.indexOf('resume') >= 0,
      humanDecisions: decisions,
      pages: flags.pages,
      latentDefect: finalVersion === CANDIDATE && candidateDefect && world.truth.defectUserRequests === 0,
      defectInProduction: finalVersion === CANDIDATE && candidateDefect,
      stableCompromised: world.flags.migrated
    };
    m.humanActions = decisions.length;
    m.secondsToSettle = status.settledAt === null ? null : status.settledAt - A.deployAtSeconds;
    m.failedRatio = m.totalRequests > 0 ? m.failedRequests / m.totalRequests : 0;
    m.impactRequests = m.failedRequests + m.slowRequests;

    /* ---- view window ---------------------------------------------- */
    var lastChange = status.settledAt || 0;
    world.events.forEach(function (e) { lastChange = Math.max(lastChange, e.t); });
    world.pods.forEach(function (p) {
      if (p.goneAt !== null && p.goneAt <= A.horizonSeconds) { lastChange = Math.max(lastChange, p.goneAt); }
      if (p.availableAt !== Infinity && p.availableAt <= A.horizonSeconds) { lastChange = Math.max(lastChange, p.availableAt); }
    });
    var viewEnd = Math.min(A.horizonSeconds, Math.max(180, Math.ceil((lastChange + 40) / 60) * 60));

    var built = buildPods(world, n);
    return {
      config: cfg,
      key: configKey(cfg),
      tickSeconds: tick,
      ticks: n,
      viewEnd: viewEnd,
      series: series,
      phases: phases,
      pods: built.pods,
      rows: built.rows,
      events: world.events,
      outcome: outcome,
      metrics: m
    };
  }

  /* All three strategies against the same fault, traffic and drain setting. */
  function compare(input) {
    var cfg = normalizeConfig(input);
    var out = {};
    STRATEGIES.forEach(function (s) {
      out[s] = run({ strategy: s, scenario: cfg.scenario, traffic: cfg.traffic, drain: cfg.drain, seed: cfg.seed });
    });
    return out;
  }

  /* The same run, but someone forces a rollback at a given second. */
  function whatIfRollback(input, atSeconds) {
    var cfg = normalizeConfig(input);
    cfg.whatIf = { command: 'rollback', at: atSeconds };
    return run(cfg);
  }

  function allConfigs() {
    var out = [];
    STRATEGIES.forEach(function (strategy) {
      SCENARIOS.forEach(function (scenario) {
        TRAFFIC_LEVELS.forEach(function (traffic) {
          [true, false].forEach(function (drain) {
            out.push({ strategy: strategy, scenario: scenario, traffic: traffic, drain: drain });
          });
        });
      });
    });
    return out;
  }

  return {
    VERSION: '1.0.0',
    STABLE: STABLE,
    CANDIDATE: CANDIDATE,
    STRATEGIES: STRATEGIES,
    SCENARIOS: SCENARIOS,
    TRAFFIC_LEVELS: TRAFFIC_LEVELS,
    ASSUMPTIONS: ASSUMPTIONS,
    FAULT_PROFILES: FAULT_PROFILES,
    mulberry32: mulberry32,
    mixtureP95: mixtureP95,
    normalizeConfig: normalizeConfig,
    configKey: configKey,
    run: run,
    runWithProfile: runWithProfile,
    compare: compare,
    whatIfRollback: whatIfRollback,
    allConfigs: allConfigs
  };
}));
