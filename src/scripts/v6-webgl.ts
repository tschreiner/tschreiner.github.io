// @ts-nocheck
import {
  AddEquation,
  BufferAttribute,
  BufferGeometry,
  CustomBlending,
  DodecahedronGeometry,
  EdgesGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  LineLoop,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  OctahedronGeometry,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  QuadraticBezierCurve3,
  Raycaster,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import gsap from 'gsap';

/*
 * webgl-scene.js — the architecture sculpture of Prototype 6.
 *
 * One Three.js scene, custom GLSL only (no lights, no textures):
 *   backdrop quad  → theme-synced glow, grain
 *   core           → faceted, slowly morphing icosahedron ("obsidian" / "porcelain")
 *   lattice, frame → geodesic and dodecahedral hairline shells
 *   orbits, stems  → hairline architecture around five domain nodes
 *   arcs           → signal packets travelling between the domain nodes
 *   dust           → particle shell
 *
 * The scene never decides what a node means: app.js owns content and labels.
 * The camera choreography of the five acts is defined once, in CAMERA_STOPS below; app.js only
 * adds the DOM element a stop is anchored to and hands the pose back through setPose().
 * Exposes export const TSScene = { supported(), create(canvas, options), layout(), chapters, stop(id, wide) }.
 * Classic script (no modules) so the prototype also runs from file://.
 */

  // Hand-placed so the five projected labels never collide in the overview pose.
  var NODE_POSITIONS = [
    [-2.3, 1.32, 0.55],
    [2.1, 1.52, -0.35],
    [2.62, -0.8, 0.85],
    [0.15, -2.12, 1.15],
    [-2.6, -0.92, -0.45],
  ];
  var FIT_RADIUS = 3.35; // world radius that has to fit into the anchor region
  var FOV = 34;
  var STILL_TIME = 14.0; // frozen clock for eco mode: a composed, static frame

  /*
   * Camera stops: one keyframe per act, in reading order, plus 'page' for the legal views.
   *   anchor  where the sculpture sits. { dom, pad } = fitted into the element app.js marks with
   *           data-gl-anchor="<dom>"; { fx, fy, fs } = fractions of the viewport (centre x/y, size).
   *   az/pol  orbit angles in radians. Azimuth only ever grows from act to act, so scrolling
   *           forward is one continuous turn around the model and never snaps back.
   *   dim     overall presence (1 = hero, lower = quiet backdrop behind dense text)
   *   glow    backdrop glow strength; osc = amplitude of the idle drift
   * 'narrow' overrides apply below 980px, where the text column spans the full width.
   */
  var CHAPTERS = ['intro', 'system', 'work', 'career', 'contact'];
  var CAMERA_STOPS = {
    intro: {
      wide: { anchor: { dom: 'intro', pad: 1.02 }, az: -0.3, pol: 0.16, zoom: 1, dim: 1, glow: 1, osc: 1 },
      narrow: { anchor: { fx: 0.86, fy: 0.17, fs: 0.98 }, az: -0.3, pol: 0.2, zoom: 1, dim: 0.42, glow: 0.7, osc: 1 },
    },
    system: {
      wide: { anchor: { dom: 'system', pad: 0.98 }, az: 0.12, pol: 0.12, zoom: 1, dim: 1, glow: 1, osc: 0.7 },
    },
    work: {
      wide: { anchor: { fx: 0.93, fy: 0.3, fs: 0.95 }, az: 0.95, pol: 0.32, zoom: 1, dim: 0.34, glow: 0.5, osc: 1 },
      narrow: { dim: 0.16 },
    },
    career: {
      wide: { anchor: { fx: 0.03, fy: 0.6, fs: 1.15 }, az: 1.9, pol: -0.1, zoom: 1, dim: 0.3, glow: 0.45, osc: 1 },
      narrow: { dim: 0.14 },
    },
    contact: {
      wide: { anchor: { fx: 0.5, fy: 0.42, fs: 1.3 }, az: 2.95, pol: 0.34, zoom: 1, dim: 0.3, glow: 0.7, osc: 1 },
      narrow: { dim: 0.16 },
    },
    page: {
      wide: { anchor: { fx: 0.92, fy: 0.26, fs: 0.92 }, az: 0.6, pol: 0.26, zoom: 1, dim: 0.3, glow: 0.5, osc: 1 },
      narrow: { dim: 0.15 },
    },
  };

  /** A fresh copy of the camera stop for an act id ('page' for anything unknown). */
  function cameraStop(id, wide) {
    var entry = CAMERA_STOPS[id] || CAMERA_STOPS.page;
    var pose = {};
    var copy = function (source) {
      Object.keys(source).forEach(function (key) {
        pose[key] = key === 'anchor' ? Object.assign({}, source.anchor) : source[key];
      });
    };
    copy(entry.wide);
    if (!wide && entry.narrow) copy(entry.narrow);
    return pose;
  }

  var PALETTE = {
    inkD: '#f3f0ea',
    inkL: '#0c0f15',
    brassD: '#d4a853',
    brassL: '#8c6214',
    blueD: '#6ca0ff',
    blueL: '#1e4fa3',
    bgD: '#06070a',
    bgL: '#f7f5f0',
  };

  function supported() {
    try {
      var probe = document.createElement('canvas');
      var gl = probe.getContext('webgl2') || probe.getContext('webgl') || probe.getContext('experimental-webgl');
      if (!gl) return false;
      var lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return true;
    } catch (error) {
      return false;
    }
  }

  function vec(hex) {
    var n = parseInt(hex.slice(1), 16);
    return new Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
  }

  // ------------------------------------------------------------------ GLSL

  var COMMON = [
    'uniform float uTime;',
    'uniform float uTheme;',
    'uniform float uDim;',
    'uniform float uReveal;',
    'uniform vec2 uRange;',
    'uniform vec3 uInkD;',
    'uniform vec3 uInkL;',
    'uniform vec3 uBrassD;',
    'uniform vec3 uBrassL;',
    'uniform vec3 uBlueD;',
    'uniform vec3 uBlueL;',
    'uniform vec3 uBgD;',
    'uniform vec3 uBgL;',
    'vec3 ink() { return mix(uInkD, uInkL, uTheme); }',
    'vec3 brass() { return mix(uBrassD, uBrassL, uTheme); }',
    'vec3 blue() { return mix(uBlueD, uBlueL, uTheme); }',
    'vec3 bg() { return mix(uBgD, uBgL, uTheme); }',
    // Premultiplied output with ONE / ONE_MINUS_SRC_ALPHA blending:
    // alpha 0 adds light on obsidian, alpha a covers like ink on alabaster. No blend-mode switch on theme change.
    'vec4 emit(vec3 c, float a) { a = clamp(a, 0.0, 1.0); return vec4(c * a, a * uTheme); }',
    'float depthFade(float d) { return 1.0 - smoothstep(uRange.x, uRange.y, d); }',
  ].join('\n');

  // Simplex noise by Ian McEwan / Ashima Arts and Stefan Gustavson (MIT), github.com/ashima/webgl-noise.
  var SNOISE = [
    'vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }',
    'vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }',
    'vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }',
    'vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }',
    'float snoise(vec3 v) {',
    '  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);',
    '  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);',
    '  vec3 i = floor(v + dot(v, C.yyy));',
    '  vec3 x0 = v - i + dot(i, C.xxx);',
    '  vec3 g = step(x0.yzx, x0.xyz);',
    '  vec3 l = 1.0 - g;',
    '  vec3 i1 = min(g.xyz, l.zxy);',
    '  vec3 i2 = max(g.xyz, l.zxy);',
    '  vec3 x1 = x0 - i1 + C.xxx;',
    '  vec3 x2 = x0 - i2 + C.yyy;',
    '  vec3 x3 = x0 - D.yyy;',
    '  i = mod289(i);',
    '  vec4 p = permute(permute(permute(',
    '    i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));',
    '  float n_ = 0.142857142857;',
    '  vec3 ns = n_ * D.wyz - D.xzx;',
    '  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);',
    '  vec4 x_ = floor(j * ns.z);',
    '  vec4 y_ = floor(j - 7.0 * x_);',
    '  vec4 x = x_ * ns.x + ns.yyyy;',
    '  vec4 y = y_ * ns.x + ns.yyyy;',
    '  vec4 h = 1.0 - abs(x) - abs(y);',
    '  vec4 b0 = vec4(x.xy, y.xy);',
    '  vec4 b1 = vec4(x.zw, y.zw);',
    '  vec4 s0 = floor(b0) * 2.0 + 1.0;',
    '  vec4 s1 = floor(b1) * 2.0 + 1.0;',
    '  vec4 sh = -step(h, vec4(0.0));',
    '  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;',
    '  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;',
    '  vec3 p0 = vec3(a0.xy, h.x);',
    '  vec3 p1 = vec3(a0.zw, h.y);',
    '  vec3 p2 = vec3(a1.xy, h.z);',
    '  vec3 p3 = vec3(a1.zw, h.w);',
    '  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));',
    '  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;',
    '  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);',
    '  m = m * m;',
    '  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));',
    '}',
  ].join('\n');

  var SHADERS = {
    backdropV: ['varying vec2 vUv;', 'void main() {', '  vUv = uv;', '  gl_Position = vec4(position.xy, 1.0, 1.0);', '}'].join('\n'),
    backdropF: [
      COMMON,
      'uniform vec2 uCenter;',
      'uniform float uAspect;',
      'uniform float uGlow;',
      'varying vec2 vUv;',
      'float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
      'void main() {',
      '  vec2 d = vUv - uCenter;',
      '  d.x *= uAspect;',
      '  float r2 = dot(d, d);',
      '  float tight = exp(-r2 * 7.0);',
      '  float wide = exp(-r2 * 1.6);',
      '  vec3 glowD = blue() * 0.095 * wide + brass() * 0.07 * tight;',
      '  vec3 glowL = vec3(-0.050, -0.046, -0.038) * wide + vec3(0.020, 0.012, -0.012) * tight;',
      '  vec3 col = bg() + mix(glowD, glowL, uTheme) * uGlow * (0.35 + 0.65 * uDim) * uReveal;',
      '  vec2 q = (vUv - 0.5) * vec2(uAspect, 1.0);',
      '  col *= 1.0 - 0.22 * smoothstep(0.45, 1.25, length(q)) * (1.0 - uTheme);',
      '  col += (hash(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5) * (1.5 / 255.0);',
      '  gl_FragColor = vec4(col, 1.0);',
      '}',
    ].join('\n'),

    coreV: [
      'uniform float uTime;',
      'uniform float uMorph;',
      'varying vec3 vView;',
      SNOISE,
      'void main() {',
      '  vec3 dir = normalize(position);',
      '  float n = snoise(dir * 1.25 + vec3(0.0, uTime * 0.06, uTime * 0.045));',
      '  float m = snoise(dir * 2.9 - vec3(uTime * 0.05));',
      '  vec3 p = position + dir * (n * 0.15 + m * 0.045) * uMorph;',
      '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
      '  vView = mv.xyz;',
      '  gl_Position = projectionMatrix * mv;',
      '}',
    ].join('\n'),
    coreF: [
      COMMON,
      'varying vec3 vView;',
      'void main() {',
      '  vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));',
      '  vec3 v = normalize(-vView);',
      '  float ndv = clamp(dot(n, v), 0.0, 1.0);',
      '  float fres = pow(1.0 - ndv, 2.4);',
      '  float key = clamp(dot(n, normalize(vec3(-0.45, 0.78, 0.44))), 0.0, 1.0);',
      '  float fill = clamp(dot(n, normalize(vec3(0.72, -0.25, 0.64))), 0.0, 1.0);',
      '  vec3 bodyD = mix(vec3(0.022, 0.026, 0.036), vec3(0.118, 0.134, 0.176), key * key);',
      '  vec3 bodyL = mix(vec3(0.800, 0.786, 0.752), vec3(1.0, 0.996, 0.986), key);',
      '  vec3 body = mix(bodyD, bodyL, uTheme);',
      '  vec3 rim = mix(brass(), blue(), smoothstep(-0.45, 0.85, n.x + n.y * 0.6));',
      '  vec3 col = mix(body, rim, fres * mix(0.92, 0.62, uTheme));',
      '  col += blue() * fill * fill * 0.07 * (1.0 - uTheme);',
      '  col = mix(bg(), col, uDim * (0.3 + 0.7 * uDim) * uReveal);',
      '  gl_FragColor = vec4(col, 1.0);',
      '}',
    ].join('\n'),

    lineV: [
      'varying float vDepth;',
      'varying vec3 vWorld;',
      'void main() {',
      '  vec4 w = modelMatrix * vec4(position, 1.0);',
      '  vWorld = w.xyz;',
      '  vec4 mv = viewMatrix * w;',
      '  vDepth = -mv.z;',
      '  gl_Position = projectionMatrix * mv;',
      '}',
    ].join('\n'),
    lineF: [
      COMMON,
      'uniform float uAlpha;',
      'uniform float uAccent;',
      'varying float vDepth;',
      'varying vec3 vWorld;',
      'void main() {',
      '  float wave = sin(dot(vWorld, vec3(0.45, 0.8, 0.35)) * 1.7 - uTime * 0.55) * 0.5 + 0.5;',
      '  float scan = smoothstep(0.9, 1.0, wave);',
      '  vec3 accent = mix(brass(), blue(), uAccent);',
      '  vec3 col = mix(ink(), accent, scan);',
      '  float a = uAlpha * (0.22 + 0.78 * depthFade(vDepth)) * (1.0 + scan * 1.7);',
      '  a *= mix(1.0, 1.3, uTheme) * uDim * uReveal;',
      '  gl_FragColor = emit(col, a);',
      '}',
    ].join('\n'),

    dustV: [
      'uniform float uTime;',
      'uniform float uPx;',
      'uniform float uDrift;',
      'attribute vec3 aSeed;',
      'attribute float aSize;',
      'varying float vAlpha;',
      'varying float vMix;',
      'void main() {',
      '  vec3 p = position;',
      '  float ang = uTime * 0.025 * (0.35 + aSeed.x) * uDrift;',
      '  float c = cos(ang);',
      '  float s = sin(ang);',
      '  p.xz = mat2(c, -s, s, c) * p.xz;',
      '  p.y += sin(uTime * 0.22 + aSeed.y * 6.2831) * 0.08 * uDrift;',
      '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
      '  gl_Position = projectionMatrix * mv;',
      '  float tw = 0.62 + 0.38 * sin(uTime * (0.5 + aSeed.z) + aSeed.y * 40.0);',
      '  gl_PointSize = max(aSize * uPx / max(-mv.z, 0.1), 1.0);',
      '  vAlpha = mix(1.0, tw, uDrift);',
      '  vMix = aSeed.z;',
      '}',
    ].join('\n'),
    dustF: [
      COMMON,
      'uniform float uOpacity;',
      'varying float vAlpha;',
      'varying float vMix;',
      'void main() {',
      '  float d = length(gl_PointCoord - 0.5);',
      '  float a = smoothstep(0.5, 0.08, d);',
      '  vec3 col = mix(ink(), mix(brass(), blue(), step(0.84, vMix)), step(0.62, vMix));',
      '  gl_FragColor = emit(col, a * vAlpha * uOpacity * mix(1.0, 1.35, uTheme) * uDim * uReveal);',
      '}',
    ].join('\n'),

    haloV: [
      'uniform float uPx;',
      'attribute float aState;',
      'varying float vState;',
      'void main() {',
      '  vState = aState;',
      '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
      '  gl_Position = projectionMatrix * mv;',
      '  gl_PointSize = (0.62 + 0.34 * aState) * uPx / max(-mv.z, 0.1);',
      '}',
    ].join('\n'),
    haloF: [
      COMMON,
      'varying float vState;',
      'void main() {',
      '  float d = length(gl_PointCoord - 0.5);',
      '  float glow = pow(smoothstep(0.5, 0.0, d), 2.6);',
      '  float pulse = 0.85 + 0.15 * sin(uTime * 1.6);',
      '  vec3 col = mix(brass(), blue(), smoothstep(1.2, 2.0, vState) * 0.35);',
      '  float a = glow * (0.34 + 0.3 * vState) * pulse * mix(1.0, 0.5, uTheme);',
      '  gl_FragColor = emit(col, a * (0.25 + 0.75 * uDim) * uReveal);',
      '}',
    ].join('\n'),

    nodeV: [
      'varying vec3 vView;',
      'void main() {',
      '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
      '  vView = mv.xyz;',
      '  gl_Position = projectionMatrix * mv;',
      '}',
    ].join('\n'),
    nodeF: [
      COMMON,
      'uniform float uState;',
      'varying vec3 vView;',
      'void main() {',
      '  vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));',
      '  float key = clamp(dot(n, normalize(vec3(-0.4, 0.8, 0.45))), 0.0, 1.0);',
      '  vec3 lit = mix(brass() * mix(0.62, 0.78, uTheme), mix(vec3(1.0, 0.95, 0.82), brass() * 1.25, uTheme), key);',
      '  vec3 col = mix(lit, mix(ink(), blue(), 0.35), smoothstep(1.2, 2.0, uState) * 0.0);',
      '  col = mix(bg(), col, uDim * (0.3 + 0.7 * uDim) * uReveal);',
      '  gl_FragColor = vec4(col, 1.0);',
      '}',
    ].join('\n'),

    arcV: [
      'uniform float uSel;',
      'uniform float uHover;',
      'attribute float aT;',
      'attribute vec2 aPair;',
      'attribute float aPhase;',
      'varying float vT;',
      'varying float vAct;',
      'varying float vPhase;',
      'varying float vDepth;',
      'void main() {',
      '  vT = aT;',
      '  vPhase = aPhase;',
      '  float sel = step(abs(aPair.x - uSel), 0.5) + step(abs(aPair.y - uSel), 0.5);',
      '  float hov = step(abs(aPair.x - uHover), 0.5) + step(abs(aPair.y - uHover), 0.5);',
      '  vAct = clamp(sel + hov * 0.55, 0.0, 1.0);',
      '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
      '  vDepth = -mv.z;',
      '  gl_Position = projectionMatrix * mv;',
      '}',
    ].join('\n'),
    arcF: [
      COMMON,
      'uniform float uSel;',
      'varying float vT;',
      'varying float vAct;',
      'varying float vPhase;',
      'varying float vDepth;',
      'void main() {',
      // Each arc carries one signal packet; odd arcs run in the opposite direction.
      '  float dir = step(0.5, fract(vPhase * 3.0)) * 2.0 - 1.0;',
      '  float p = fract(vPhase + uTime * 0.085 * dir);',
      '  float dt = abs(vT - p);',
      '  dt = min(dt, 1.0 - dt);',
      '  float packet = smoothstep(0.075, 0.0, dt);',
      '  float quiet = step(-0.5, uSel);',
      '  float base = mix(mix(0.15, 0.06, quiet), 0.62, vAct);',
      '  float ends = smoothstep(0.0, 0.06, vT) * smoothstep(1.0, 0.94, vT);',
      '  vec3 col = mix(mix(ink(), blue(), 0.6), brass(), packet);',
      '  float a = (base + packet * mix(0.55, 0.95, vAct) * mix(1.0, 0.45, quiet * (1.0 - vAct))) * ends;',
      '  a *= (0.35 + 0.65 * depthFade(vDepth)) * mix(1.0, 1.25, uTheme) * uDim;',
      // Arcs draw themselves from node to node while the scene reveals.
      '  a *= smoothstep(vT - 0.08, vT, uReveal * 1.1);',
      '  gl_FragColor = emit(col, a);',
      '}',
    ].join('\n'),
  };

  // ------------------------------------------------------------------ scene factory

  function create(canvas, options) {
    options = options || {};
    if (!supported()) return null;
    var renderer;
    try {
      renderer = new WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        stencil: false,
      });
    } catch (error) {
      return null;
    }

    var disposed = false;
    var running = false;
    var contextLost = false;
    var paused = false;
    var inViewport = true;
    var motion = options.motion !== false;
    var rafId = 0;
    var pendingFrame = 0;
    var width = 1;
    var height = 1;
    var pixelRatio = 1;
    var clock = STILL_TIME;
    var lastStamp = 0;
    var slowFrames = 0;
    var frameCount = 0;
    var fpsStamp = 0;
    var fps = 0;
    var tweens = [];

    var selected = -1;
    var hovered = -1;
    var focusEnabled = true;
    var highlight = [0, 0, 0, 0, 0];
    var pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    // Camera state tweened by GSAP. `focus` blends from the chapter pose to the selected-node pose.
    var cam = { az: -0.25, pol: 0.16, zoom: 1, dim: 1, glow: 1, osc: 1, focus: 0, blend: 1 };
    var anchorNow = normaliseAnchor(options.anchor);
    var anchorPrev = anchorNow;

    var uniforms = {
      uTime: { value: clock },
      uTheme: { value: options.theme === 'light' ? 1 : 0 },
      uDim: { value: 1 },
      uReveal: { value: 0 },
      uRange: { value: new Vector2(4, 16) },
      uPx: { value: 1 },
      uInkD: { value: vec(PALETTE.inkD) },
      uInkL: { value: vec(PALETTE.inkL) },
      uBrassD: { value: vec(PALETTE.brassD) },
      uBrassL: { value: vec(PALETTE.brassL) },
      uBlueD: { value: vec(PALETTE.blueD) },
      uBlueL: { value: vec(PALETTE.blueL) },
      uBgD: { value: vec(PALETTE.bgD) },
      uBgL: { value: vec(PALETTE.bgL) },
    };

    function shader(vertex, fragment, own, overlay) {
      var material = new ShaderMaterial({
        uniforms: Object.assign({}, uniforms, own || {}),
        vertexShader: vertex,
        fragmentShader: fragment,
        extensions: { derivatives: true },
      });
      if (overlay) {
        material.transparent = true;
        material.depthWrite = false;
        material.blending = CustomBlending;
        material.blendEquation = AddEquation;
        material.blendSrc = OneFactor;
        material.blendDst = OneMinusSrcAlphaFactor;
      }
      return material;
    }

    var scene = new Scene();
    var camera = new PerspectiveCamera(FOV, 1, 0.1, 200);
    var raycaster = new Raycaster();
    var ndc = new Vector2();

    // --- backdrop
    var backdropMaterial = shader(SHADERS.backdropV, SHADERS.backdropF, {
      uCenter: { value: new Vector2(0.5, 0.5) },
      uAspect: { value: 1 },
      uGlow: { value: 1 },
    });
    backdropMaterial.depthTest = false;
    backdropMaterial.depthWrite = false;
    var backdrop = new Mesh(new PlaneGeometry(2, 2), backdropMaterial);
    backdrop.frustumCulled = false;
    backdrop.renderOrder = -10;
    scene.add(backdrop);

    // --- rig: everything that belongs to the sculpture
    var rig = new Group();
    scene.add(rig);

    var coreGroup = new Group();
    rig.add(coreGroup);
    var coreMaterial = shader(SHADERS.coreV, SHADERS.coreF, { uMorph: { value: 1 } });
    var core = new Mesh(new IcosahedronGeometry(1, 4), coreMaterial);
    coreGroup.add(core);

    function lineMaterial(alpha, accent) {
      return shader(SHADERS.lineV, SHADERS.lineF, { uAlpha: { value: alpha }, uAccent: { value: accent } }, true);
    }

    var latticeSource = new IcosahedronGeometry(1.56, 1);
    var lattice = new LineSegments(new EdgesGeometry(latticeSource), lineMaterial(0.5, 0));
    coreGroup.add(lattice);

    var frameSource = new DodecahedronGeometry(2.2, 0);
    var frame = new LineSegments(new EdgesGeometry(frameSource), lineMaterial(0.3, 1));
    frameSource.dispose();
    rig.add(frame);

    // --- orbits: three hairline circles
    var orbitGroup = new Group();
    rig.add(orbitGroup);
    var orbitSpecs = [
      { r: 2.98, rx: 1.2, rz: 0.28 },
      { r: 3.2, rx: 1.5, rz: -0.55 },
      { r: 3.34, rx: 0.42, rz: 1.1 },
    ];
    var orbitMaterial = lineMaterial(0.2, 1);
    orbitSpecs.forEach(function (spec) {
      var points = [];
      for (var i = 0; i < 160; i += 1) {
        var a = (i / 160) * Math.PI * 2;
        points.push(new Vector3(Math.cos(a) * spec.r, 0, Math.sin(a) * spec.r));
      }
      var loop = new LineLoop(new BufferGeometry().setFromPoints(points), orbitMaterial);
      loop.rotation.set(spec.rx, 0, spec.rz);
      orbitGroup.add(loop);
    });

    // --- domain nodes, stems, hit targets
    var nodeVectors = NODE_POSITIONS.map(function (p) {
      return new Vector3(p[0], p[1], p[2]);
    });
    var nodeGeometry = new OctahedronGeometry(0.095, 0);
    var hitGeometry = new SphereGeometry(0.46, 12, 10);
    var hitMaterial = new MeshBasicMaterial({ visible: false });
    var nodes = [];
    var hits = [];
    var stemPoints = [];
    nodeVectors.forEach(function (position, index) {
      var material = shader(SHADERS.nodeV, SHADERS.nodeF, { uState: { value: 0 } });
      var mesh = new Mesh(nodeGeometry, material);
      mesh.position.copy(position);
      mesh.userData.scale = 1;
      rig.add(mesh);
      nodes.push(mesh);

      var hit = new Mesh(hitGeometry, hitMaterial);
      hit.position.copy(position);
      hit.userData.index = index;
      rig.add(hit);
      hits.push(hit);

      stemPoints.push(position.clone().multiplyScalar(0.6), position.clone().multiplyScalar(0.95));
    });
    var stems = new LineSegments(new BufferGeometry().setFromPoints(stemPoints), lineMaterial(0.42, 0));
    rig.add(stems);

    var haloGeometry = new BufferGeometry().setFromPoints(nodeVectors);
    var haloState = new Float32Array(nodeVectors.length);
    haloGeometry.setAttribute('aState', new BufferAttribute(haloState, 1));
    var halos = new Points(haloGeometry, shader(SHADERS.haloV, SHADERS.haloF, null, true));
    halos.frustumCulled = false;
    rig.add(halos);

    // Selection ring: two hairline circles that always face the camera.
    var ringPoints = [];
    for (var ri = 0; ri < 64; ri += 1) {
      var ra = (ri / 64) * Math.PI * 2;
      ringPoints.push(new Vector3(Math.cos(ra), Math.sin(ra), 0));
    }
    var ringGeometry = new BufferGeometry().setFromPoints(ringPoints);
    var ringMaterial = lineMaterial(0.95, 0);
    var ring = new Group();
    var ringInner = new LineLoop(ringGeometry, ringMaterial);
    var ringOuter = new LineLoop(ringGeometry, ringMaterial);
    ring.add(ringInner, ringOuter);
    ring.visible = false;
    scene.add(ring);

    // --- signal arcs between every pair of domains
    var arcPositions = [];
    var arcT = [];
    var arcPair = [];
    var arcPhase = [];
    var ARC_SEGMENTS = 44;
    var pairIndex = 0;
    for (var a = 0; a < nodeVectors.length; a += 1) {
      for (var b = a + 1; b < nodeVectors.length; b += 1) {
        var from = nodeVectors[a];
        var to = nodeVectors[b];
        var mid = from.clone().add(to).multiplyScalar(0.5);
        var lift = mid.length() < 0.6 ? new Vector3(0, 0, 1) : mid.clone().normalize();
        // Lift the control point so the arc clears the core instead of cutting through it.
        var control = lift.multiplyScalar(Math.max(mid.length(), 1.2) + from.distanceTo(to) * 0.34);
        var curve = new QuadraticBezierCurve3(from, control, to);
        var samples = curve.getPoints(ARC_SEGMENTS);
        var phase = (pairIndex * 0.37) % 1;
        for (var s = 0; s < ARC_SEGMENTS; s += 1) {
          arcPositions.push(samples[s].x, samples[s].y, samples[s].z, samples[s + 1].x, samples[s + 1].y, samples[s + 1].z);
          arcT.push(s / ARC_SEGMENTS, (s + 1) / ARC_SEGMENTS);
          arcPair.push(a, b, a, b);
          arcPhase.push(phase, phase);
        }
        pairIndex += 1;
      }
    }
    var arcGeometry = new BufferGeometry();
    arcGeometry.setAttribute('position', new Float32BufferAttribute(arcPositions, 3));
    arcGeometry.setAttribute('aT', new Float32BufferAttribute(arcT, 1));
    arcGeometry.setAttribute('aPair', new Float32BufferAttribute(arcPair, 2));
    arcGeometry.setAttribute('aPhase', new Float32BufferAttribute(arcPhase, 1));
    var arcMaterial = shader(SHADERS.arcV, SHADERS.arcF, { uSel: { value: -1 }, uHover: { value: -1 } }, true);
    var arcs = new LineSegments(arcGeometry, arcMaterial);
    arcs.frustumCulled = false;
    rig.add(arcs);

    // --- dust shell and lattice joints (deterministic pseudo random, so every visit looks the same)
    var seed = 20261202;
    function random() {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    }
    var coarse = window.matchMedia && window.matchMedia('(max-width: 720px), (pointer: coarse)').matches;
    var dustCount = coarse ? 900 : 1900;
    var dustPositions = new Float32Array(dustCount * 3);
    var dustSeeds = new Float32Array(dustCount * 3);
    var dustSizes = new Float32Array(dustCount);
    for (var d = 0; d < dustCount; d += 1) {
      var u = random() * 2 - 1;
      var theta = random() * Math.PI * 2;
      var radius = 2.5 + Math.pow(random(), 1.7) * 4.6;
      var flat = Math.sqrt(1 - u * u);
      dustPositions[d * 3] = Math.cos(theta) * flat * radius;
      dustPositions[d * 3 + 1] = u * radius * 0.62;
      dustPositions[d * 3 + 2] = Math.sin(theta) * flat * radius;
      dustSeeds[d * 3] = random();
      dustSeeds[d * 3 + 1] = random();
      dustSeeds[d * 3 + 2] = random();
      dustSizes[d] = 0.014 + Math.pow(random(), 3) * 0.05;
    }
    var dustGeometry = new BufferGeometry();
    dustGeometry.setAttribute('position', new BufferAttribute(dustPositions, 3));
    dustGeometry.setAttribute('aSeed', new BufferAttribute(dustSeeds, 3));
    dustGeometry.setAttribute('aSize', new BufferAttribute(dustSizes, 1));
    var dust = new Points(
      dustGeometry,
      shader(SHADERS.dustV, SHADERS.dustF, { uOpacity: { value: 0.6 }, uDrift: { value: 1 } }, true),
    );
    dust.frustumCulled = false;
    scene.add(dust);

    // Joints: one point per unique lattice vertex.
    var jointMap = {};
    var latticeAttr = latticeSource.getAttribute('position');
    var jointList = [];
    for (var j = 0; j < latticeAttr.count; j += 1) {
      var jx = latticeAttr.getX(j);
      var jy = latticeAttr.getY(j);
      var jz = latticeAttr.getZ(j);
      var key = jx.toFixed(3) + '|' + jy.toFixed(3) + '|' + jz.toFixed(3);
      if (!jointMap[key]) {
        jointMap[key] = true;
        jointList.push(jx, jy, jz);
      }
    }
    latticeSource.dispose();
    var jointCount = jointList.length / 3;
    var jointSeeds = new Float32Array(jointCount * 3);
    var jointSizes = new Float32Array(jointCount);
    for (var jc = 0; jc < jointCount; jc += 1) {
      jointSeeds[jc * 3 + 2] = jc % 6 === 0 ? 0.7 : 0.1; // every sixth joint is brass, the rest ink
      jointSizes[jc] = 0.05;
    }
    var jointGeometry = new BufferGeometry();
    jointGeometry.setAttribute('position', new Float32BufferAttribute(jointList, 3));
    jointGeometry.setAttribute('aSeed', new BufferAttribute(jointSeeds, 3));
    jointGeometry.setAttribute('aSize', new BufferAttribute(jointSizes, 1));
    var joints = new Points(
      jointGeometry,
      shader(SHADERS.dustV, SHADERS.dustF, { uOpacity: { value: 0.95 }, uDrift: { value: 0 } }, true),
    );
    coreGroup.add(joints);

    // ------------------------------------------------------------------ helpers

    var tmpA = new Vector3();
    var tmpB = new Vector3();
    var tmpC = new Vector3();
    var target = new Vector3();
    var nodeWorld = nodeVectors.map(function () {
      return new Vector3();
    });
    var labels = nodeVectors.map(function () {
      return { x: 0, y: 0, visible: false, back: false };
    });

    function normaliseAnchor(anchor) {
      anchor = anchor || {};
      return {
        el: anchor.el || null,
        fx: anchor.fx == null ? 0.5 : anchor.fx,
        fy: anchor.fy == null ? 0.5 : anchor.fy,
        fs: anchor.fs == null ? 0.8 : anchor.fs, // size as a fraction of the shorter viewport side
        pad: anchor.pad == null ? 0.84 : anchor.pad,
      };
    }

    function resolveAnchor(anchor, out) {
      if (anchor.el && anchor.el.isConnected) {
        var rect = anchor.el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          out.x = rect.left + rect.width / 2;
          out.y = rect.top + rect.height / 2;
          out.size = Math.min(rect.width, rect.height) * anchor.pad;
          return out;
        }
      }
      out.x = anchor.fx * width;
      out.y = anchor.fy * height;
      out.size = Math.min(width, height) * anchor.fs;
      return out;
    }

    function tween(targetObject, vars, immediate) {
      if (!gsap || immediate || !motion) {
        Object.keys(vars).forEach(function (key) {
          if (key !== 'duration' && key !== 'ease' && key !== 'onComplete' && key !== 'delay') targetObject[key] = vars[key];
        });
        if (vars.onComplete) vars.onComplete();
        invalidate();
        return null;
      }
      var instance = gsap.to(targetObject, Object.assign({ overwrite: 'auto' }, vars));
      tweens.push(instance);
      if (tweens.length > 24) tweens = tweens.filter(function (item) { return item.isActive(); });
      return instance;
    }

    var resolvedNow = { x: 0, y: 0, size: 1 };
    var resolvedPrev = { x: 0, y: 0, size: 1 };
    var centre = { x: 0, y: 0, size: 1, ready: false };

    function updateCamera() {
      resolveAnchor(anchorNow, resolvedNow);
      resolveAnchor(anchorPrev, resolvedPrev);
      var t = cam.blend;
      var cx = resolvedPrev.x + (resolvedNow.x - resolvedPrev.x) * t;
      var cy = resolvedPrev.y + (resolvedNow.y - resolvedPrev.y) * t;
      var size = resolvedPrev.size + (resolvedNow.size - resolvedPrev.size) * t;
      centre.x = cx;
      centre.y = cy;
      centre.size = size;
      centre.ready = true;

      var tanHalf = Math.tan((FOV * Math.PI) / 360);
      var distance = (FIT_RADIUS * height) / (Math.max(size, 80) * tanHalf);
      distance = Math.min(Math.max(distance * cam.zoom, 3.2), 90);

      var az = cam.az + pointer.x * 0.1;
      var pol = cam.pol - pointer.y * 0.06;
      tmpA.set(Math.sin(az) * Math.cos(pol), Math.sin(pol), Math.cos(az) * Math.cos(pol));

      var focus = selected >= 0 ? cam.focus : 0;
      target.set(0, 0, 0);
      if (focus > 0.0001) {
        tmpB.copy(nodeWorld[selected]);
        target.copy(tmpB).multiplyScalar(0.6 * focus);
        tmpC.copy(tmpB).normalize();
        tmpA.lerp(tmpC, 0.5 * focus).normalize();
        distance *= 1 - 0.36 * focus;
      }

      camera.position.copy(target).addScaledVector(tmpA, distance);
      camera.up.set(0, 1, 0);
      camera.lookAt(target);
      camera.setViewOffset(width, height, width / 2 - cx, height / 2 - cy, width, height);
      camera.updateMatrixWorld();

      uniforms.uRange.value.set(Math.max(distance - FIT_RADIUS * 1.05, 0.5), distance + FIT_RADIUS * 1.25);
      uniforms.uDim.value = cam.dim;
      backdropMaterial.uniforms.uGlow.value = cam.glow;
      backdropMaterial.uniforms.uCenter.value.set(cx / width, 1 - cy / height);
    }

    function updateObjects(delta) {
      var time = clock;
      rig.rotation.y = Math.sin(time * 0.11) * 0.14 * cam.osc + pointer.x * 0.05;
      rig.rotation.x = Math.sin(time * 0.083 + 1.3) * 0.045 * cam.osc + pointer.y * 0.03;
      var scale = 0.86 + 0.14 * uniforms.uReveal.value;
      rig.scale.setScalar(scale);
      coreGroup.rotation.y = time * 0.045;
      coreGroup.rotation.x = time * 0.021;
      frame.rotation.y = -time * 0.03;
      frame.rotation.z = time * 0.017;
      orbitGroup.rotation.y = time * 0.012;
      rig.updateMatrixWorld(true);

      var ease = delta > 0 ? 1 - Math.exp(-delta * 9) : 1;
      for (var i = 0; i < nodes.length; i += 1) {
        nodes[i].getWorldPosition(nodeWorld[i]);
        var state = i === selected ? 2 : i === hovered ? 1.2 : highlight[i] ? 0.9 : 0;
        haloState[i] += (state - haloState[i]) * ease;
        var wanted = i === selected ? 1.75 : i === hovered ? 1.4 : 1;
        nodes[i].userData.scale += (wanted - nodes[i].userData.scale) * ease;
        nodes[i].scale.setScalar(nodes[i].userData.scale);
        nodes[i].rotation.y = time * 0.5 + i;
        nodes[i].rotation.x = time * 0.31 + i * 0.7;
      }
      haloGeometry.attributes.aState.needsUpdate = true;
    }

    function updateRing() {
      if (selected < 0) {
        ring.visible = false;
        return;
      }
      ring.visible = true;
      ring.position.copy(nodeWorld[selected]);
      ring.quaternion.copy(camera.quaternion);
      var breathe = 0.5 + 0.5 * Math.sin(clock * 1.5);
      ringInner.scale.setScalar(0.3);
      ringOuter.scale.setScalar(0.42 + breathe * 0.06);
    }

    function updateLabels() {
      for (var i = 0; i < nodeWorld.length; i += 1) {
        tmpA.copy(nodeWorld[i]).project(camera);
        var label = labels[i];
        label.x = (tmpA.x * 0.5 + 0.5) * width;
        label.y = (-tmpA.y * 0.5 + 0.5) * height;
        label.visible = tmpA.z > -1 && tmpA.z < 1;
        // A node counts as "behind" when the sight line passes through the core before reaching it.
        tmpB.copy(nodeWorld[i]).sub(camera.position);
        var reach = tmpB.length();
        tmpB.normalize();
        var along = -camera.position.dot(tmpB);
        tmpC.copy(camera.position).addScaledVector(tmpB, along);
        label.back = along > 0 && along < reach && tmpC.length() < 1.12;
      }
    }

    function render(delta) {
      if (disposed || contextLost) return;
      uniforms.uTime.value = clock;
      updateObjects(delta);
      updateCamera();
      updateRing();
      renderer.render(scene, camera);
      updateLabels();
      if (options.onFrame) options.onFrame(labels, centre);
    }

    function reportStats(force) {
      if (!options.onStats) return;
      var info = renderer.info.render;
      options.onStats({
        api: renderer.capabilities.isWebGL2 ? 'WebGL2' : 'WebGL1',
        calls: info.calls,
        points: info.points,
        lines: info.lines,
        triangles: info.triangles,
        fps: running ? Math.round(fps) : 0,
        dpr: pixelRatio,
        live: running,
        forced: !!force,
      });
    }

    function tick(stamp) {
      if (!running) return;
      rafId = window.requestAnimationFrame(tick);
      var delta = lastStamp ? Math.min((stamp - lastStamp) / 1000, 0.1) : 0.016;
      lastStamp = stamp;
      clock += delta;
      pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-delta * 4));
      pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-delta * 4));
      render(delta);

      frameCount += 1;
      if (!fpsStamp) fpsStamp = stamp;
      if (stamp - fpsStamp >= 500) {
        fps = (frameCount * 1000) / (stamp - fpsStamp);
        frameCount = 0;
        fpsStamp = stamp;
        reportStats(false);
        // Adaptive quality: step the pixel ratio down when the device cannot hold the frame budget.
        slowFrames = fps < 34 ? slowFrames + 1 : 0;
        if (slowFrames >= 5 && pixelRatio > 1) {
          slowFrames = 0;
          pixelRatio = Math.max(1, pixelRatio - 0.5);
          applySize();
        }
      }
    }

    function shouldRun() {
      return motion && !paused && inViewport && !disposed && !contextLost && !document.hidden;
    }

    function start() {
      if (running || !shouldRun()) return;
      running = true;
      lastStamp = 0;
      fpsStamp = 0;
      frameCount = 0;
      rafId = window.requestAnimationFrame(tick);
    }

    function stop() {
      running = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
    }

    // Eco mode renders on demand: one frame whenever something actually changed.
    function invalidate() {
      if (running || paused || !inViewport || disposed || contextLost || document.hidden || pendingFrame) return;
      pendingFrame = window.requestAnimationFrame(function () {
        pendingFrame = 0;
        if (running || paused || !inViewport || disposed || contextLost || document.hidden) return;
        pointer.x = pointer.tx = 0;
        pointer.y = pointer.ty = 0;
        render(0);
        reportStats(true);
      });
    }

    function applySize() {
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      backdropMaterial.uniforms.uAspect.value = width / height;
      uniforms.uPx.value = (height * pixelRatio * 0.5) / Math.tan((FOV * Math.PI) / 360);
      invalidate();
    }

    function resize() {
      var w = Math.max(1, canvas.clientWidth || window.innerWidth);
      var h = Math.max(1, canvas.clientHeight || window.innerHeight);
      if (w === width && h === height) return;
      width = w;
      height = h;
      var cap = coarse || Math.min(w, h) < 720 ? 1.5 : 2;
      pixelRatio = Math.min(window.devicePixelRatio || 1, cap, pixelRatio > 1 || slowFrames === 0 ? cap : 1);
      applySize();
    }

    // ------------------------------------------------------------------ events

    function syncRunning() {
      if (shouldRun()) start();
      else {
        stop();
        if (!motion && !paused && inViewport && !disposed && !contextLost && !document.hidden) invalidate();
      }
    }

    function onVisibility() {
      syncRunning();
    }

    function onPointerMove(event) {
      if (!motion || paused || !inViewport || event.pointerType === 'touch') return;
      pointer.tx = (event.clientX / width) * 2 - 1;
      pointer.ty = (event.clientY / height) * 2 - 1;
    }

    function onContextLost(event) {
      event.preventDefault();
      contextLost = true;
      if (pendingFrame) {
        window.cancelAnimationFrame(pendingFrame);
        pendingFrame = 0;
      }
      stop();
      if (options.onContextLost) options.onContextLost();
    }

    function onContextRestored() {
      contextLost = false;
      applySize();
      syncRunning();
      if (options.onContextRestored) options.onContextRestored();
    }

    function onPageHide(event) {
      if (event.persisted) stop();
      else dispose();
    }

    function onPageShow(event) {
      if (event.persisted) syncRunning();
    }

    var resizeObserver = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
    if (resizeObserver) resizeObserver.observe(canvas);
    var intersectionObserver =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            function (entries) {
              var entry = entries[entries.length - 1];
              if (!entry) return;
              inViewport = entry.isIntersecting;
              syncRunning();
            },
            { rootMargin: '120px' },
          )
        : null;
    if (intersectionObserver) intersectionObserver.observe(canvas);
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', onPageShow);

    function pick(clientX, clientY) {
      ndc.set((clientX / width) * 2 - 1, -(clientY / height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      var found = raycaster.intersectObjects(hits, false);
      return found.length ? found[0].object.userData.index : -1;
    }

    function dispose() {
      if (disposed) return;
      disposed = true;
      stop();
      if (pendingFrame) {
        window.cancelAnimationFrame(pendingFrame);
        pendingFrame = 0;
      }
      tweens.forEach(function (item) {
        item.kill();
      });
      tweens = [];
      if (resizeObserver) resizeObserver.disconnect();
      if (intersectionObserver) intersectionObserver.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('pageshow', onPageShow);
      var geometries = new Set();
      var materials = new Set();
      scene.traverse(function (object) {
        if (object.geometry) geometries.add(object.geometry);
        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach(function (mat) {
              if (mat) materials.add(mat);
            });
          } else {
            materials.add(object.material);
          }
        }
      });
      geometries.forEach(function (geometry) {
        geometry.dispose();
      });
      materials.forEach(function (material) {
        material.dispose();
      });
      renderer.dispose();
      if (!contextLost && typeof renderer.forceContextLoss === 'function') {
        renderer.forceContextLoss();
      }
    }

    // ------------------------------------------------------------------ public API

    var api = {
      setTheme: function (theme, immediate) {
        tween(uniforms.uTheme, { value: theme === 'light' ? 1 : 0, duration: 0.7, ease: 'power2.inOut' }, immediate);
      },
      setMotion: function (on) {
        motion = !!on;
        if (motion) {
          start();
        } else {
          stop();
          // Finish every running camera move so the still frame shows the final pose.
          tweens.forEach(function (item) {
            if (item.isActive()) item.progress(1);
          });
          tweens = [];
          clock = STILL_TIME;
          invalidate();
        }
        reportStats(true);
      },
      /** Plays the reveal once: lattice scales in, arcs draw from node to node. */
      reveal: function (immediate) {
        tween(uniforms.uReveal, { value: 1, duration: 2.6, ease: 'expo.out' }, immediate);
      },
      /** Chapter pose: where the sculpture sits and how the camera looks at it. */
      setPose: function (pose, opts) {
        opts = opts || {};
        var immediate = !!opts.immediate;
        var duration = opts.duration == null ? 1.5 : opts.duration;
        if (pose.anchor) {
          var next = normaliseAnchor(pose.anchor);
          var same = next.el === anchorNow.el && next.fx === anchorNow.fx && next.fy === anchorNow.fy && next.fs === anchorNow.fs;
          if (!same) {
            // Freeze the current blended position as the new start, then blend towards the new anchor.
            if (centre.ready && height > 0) {
              anchorPrev = {
                el: null,
                fx: centre.x / width,
                fy: centre.y / height,
                fs: centre.size / Math.min(width, height),
                pad: 1,
              };
            } else {
              anchorPrev = next;
            }
            anchorNow = next;
            cam.blend = 0;
            tween(cam, { blend: 1, duration: duration, ease: 'power3.inOut' }, immediate);
          }
        }
        var vars = { duration: duration, ease: 'power3.inOut' };
        ['az', 'pol', 'zoom', 'dim', 'glow', 'osc'].forEach(function (key) {
          if (pose[key] != null) vars[key] = pose[key];
        });
        tween(cam, vars, immediate);
      },
      /** Re-binds the anchor element after a re-render without animating. */
      rebindAnchor: function (el) {
        if (anchorNow.el || el) anchorNow.el = el;
        invalidate();
      },
      select: function (index, opts) {
        opts = opts || {};
        selected = index == null ? -1 : index;
        arcMaterial.uniforms.uSel.value = selected;
        var wantFocus = selected >= 0 && focusEnabled ? 1 : 0;
        tween(cam, { focus: wantFocus, duration: 1.35, ease: 'power3.inOut' }, !!opts.immediate);
        tween(cam, { osc: selected >= 0 ? 0.25 : 1, duration: 1.2, ease: 'power2.out' }, !!opts.immediate);
        invalidate();
      },
      /** The fly-to only applies while the stage chapter is on screen. */
      setFocusEnabled: function (enabled, immediate) {
        focusEnabled = !!enabled;
        tween(cam, { focus: selected >= 0 && focusEnabled ? 1 : 0, duration: 1.2, ease: 'power3.inOut' }, immediate);
      },
      setHover: function (index) {
        var next = index == null ? -1 : index;
        if (next === hovered) return;
        hovered = next;
        arcMaterial.uniforms.uHover.value = hovered;
        invalidate();
      },
      setHighlight: function (indices) {
        for (var i = 0; i < highlight.length; i += 1) highlight[i] = indices && indices.indexOf(i) >= 0 ? 1 : 0;
        invalidate();
      },
      setPaused: function (nextPaused) {
        var flag = !!nextPaused;
        if (flag === paused) return;
        paused = flag;
        syncRunning();
      },
      pick: pick,
      invalidate: invalidate,
      resize: resize,
      start: start,
      stop: stop,
      dispose: dispose,
      isRunning: function () {
        return running;
      },
      nodeCount: nodeVectors.length,
    };

    resize();
    render(0);
    if (motion) start();
    reportStats(true);
    return api;
  }

  /** Orthographic front view of the node layout, used by the static 2D fallback in app.js. */
  function layout() {
    return NODE_POSITIONS.map(function (p) {
      return { x: p[0] / FIT_RADIUS, y: -p[1] / FIT_RADIUS };
    });
  }

  export const TSScene = { supported: supported, create: create, layout: layout, chapters: CHAPTERS.slice(), stop: cameraStop };
  export default TSScene;
