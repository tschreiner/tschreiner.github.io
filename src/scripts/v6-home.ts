/*
 * v6-home.ts — Enhancement layer for the Leitstand home page (/ and /en/).
 *
 * Dynamically imported by v6-chrome.ts. The server-rendered markup is complete without it; this module
 * only adds behaviour: domain tabs with the Canvas-2D evidence network, the case-study master-detail,
 * career filters, the 2-minute reading mode folds and the Resend contact form flow (/api/contact).
 * No animation libraries, no WebGL: the canvas draws only while visible and never under reduced motion.
 */
import { validateAttachmentFiles } from '../lib/contact-attachments';
import { V6_STEPS } from '../lib/v6-ui';
import type { V6ChapterId, V6ChromeBridge } from './v6-types';

type TextFieldName = 'name' | 'email' | 'organization' | 'subject' | 'message';

const FIELD_LIMITS: Record<TextFieldName, number> = {
  name: 120,
  email: 180,
  organization: 160,
  subject: 180,
  message: 4000,
};
const TEXT_FIELDS: readonly TextFieldName[] = ['name', 'email', 'organization', 'subject', 'message'];
const REQUIRED_FIELDS = ['name', 'email', 'subject', 'message', 'privacy'] as const;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const isTextField = (name: string): name is TextFieldName => (TEXT_FIELDS as readonly string[]).includes(name);

export function mountV6Home(chrome: V6ChromeBridge) {
  const { D, locale, reducedMotion, hooks, t, track, fmt, icon, announce, copyText, getReading } = chrome;

  const $ = <T extends Element = HTMLElement>(selector: string, scope?: ParentNode | null): T | null =>
    (scope || document).querySelector<T>(selector);
  const $$ = <T extends Element = HTMLElement>(selector: string, scope?: ParentNode | null): T[] =>
    Array.from((scope || document).querySelectorAll<T>(selector));
  const byId = (id: string): HTMLElement | null => document.getElementById(id);
  const scrollBehavior = (): ScrollBehavior => (reducedMotion.matches ? 'auto' : 'smooth');

  /** Scrolls a target into view (scroll-margin in CSS clears the sticky header) and moves focus there. */
  function jumpTo(target: Element | null, focusEl?: HTMLElement | null) {
    if (!target) return;
    const revealHost = target.closest<HTMLElement>('[data-reveal]');
    if (revealHost) revealHost.dataset.reveal = 'in';
    $$<HTMLElement>('[data-reveal]', target).forEach((el) => {
      el.dataset.reveal = 'in';
    });
    target.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    const focus = focusEl || (target as HTMLElement);
    if (!focus.matches('a, button, input, textarea, select, summary, [tabindex]')) focus.setAttribute('tabindex', '-1');
    focus.focus({ preventScroll: true });
  }

  // ------------------------------------------------------------------ reading mode (2-minute summary)

  function setExpanded(scope: HTMLElement, open: boolean) {
    if (open) scope.dataset.briefOpen = '';
    else delete scope.dataset.briefOpen;
    $$<HTMLButtonElement>('[data-brief-expand]', scope).forEach((button) => {
      if (button.closest('[data-brief-scope]') !== scope) return;
      button.setAttribute('aria-expanded', String(open));
      button.innerHTML = icon(open ? 'chevron-down' : 'chevron-down', open ? 'is-flipped' : '') + '<span>' + chrome.esc(open ? t().reading.hideAll : t().reading.showAll) + '</span>';
    });
  }

  /** Opens the folded details of the scope around an element, so jumps never land on hidden content. */
  function revealInBrief(element: Element | null) {
    if (!element || getReading() !== 'brief') return;
    const scope = element.closest<HTMLElement>('[data-brief-scope]');
    if (scope && element.closest('[data-brief-secondary]')) setExpanded(scope, true);
  }

  hooks.onReadingChange = () => {
    $$<HTMLElement>('[data-brief-scope]').forEach((scope) => setExpanded(scope, false));
    topo?.refresh();
  };

  // ------------------------------------------------------------------ 02 System: domain tabs

  const domainsRoot = $<HTMLElement>('[data-domains]');
  const domainTabs = $$<HTMLButtonElement>('[data-dom-tab]');
  const domainPanels = $$<HTMLElement>('[data-dom-panel]');
  let domain = Math.max(0, Math.min(domainPanels.length - 1, Number(domainsRoot?.dataset.start) || 0));

  function selectDomain(index: number, options?: { focus?: boolean }) {
    if (index < 0 || index >= domainPanels.length) return;
    domain = index;
    domainTabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      if (on && options?.focus) tab.focus();
    });
    domainPanels.forEach((panel, i) => {
      panel.hidden = i !== index;
    });
    topo?.select(index);
  }

  domainPanels.forEach((panel, i) => {
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', 'dom-tab-' + i);
  });

  // ------------------------------------------------------------------ 02 System: evidence network (Canvas 2D, pseudo-3D)

  interface TopoNode {
    kind: 'dom' | 'st' | 'case';
    index: number;
    key: string;
    label: string;
    x: number;
    y: number;
    z: number;
  }
  interface Projected {
    x: number;
    y: number;
    z: number;
    s: number;
  }
  interface Box {
    x: number;
    y: number;
    w: number;
    h: number;
  }

  let topo: { select(index: number): void; recolor(): void; refresh(): void } | null = null;

  /**
   * Resolves a colour token (including light-dark()) to a concrete colour for canvas drawing.
   * transition:none — under the reduced-motion rule a synchronous read would otherwise return an in-flight value.
   */
  let colorProbe: HTMLSpanElement | null = null;
  function resolveColor(token: string): string {
    if (!colorProbe) {
      colorProbe = document.createElement('span');
      colorProbe.setAttribute('aria-hidden', 'true');
      colorProbe.style.cssText =
        'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;transition:none !important';
      document.body.appendChild(colorProbe);
    }
    colorProbe.style.color = `var(${token})`;
    return getComputedStyle(colorProbe).color;
  }

  function initTopology(canvas: HTMLCanvasElement, pauseButton: HTMLButtonElement | null) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const graph = D.graph;
    const nodes: TopoNode[] = [];
    const domainCount = graph.domains.length;
    graph.domains.forEach((entry, i) => {
      const a = (i / domainCount) * Math.PI * 2;
      nodes.push({ kind: 'dom', index: i, key: String(i), label: entry.short, x: Math.cos(a), y: 0.05, z: Math.sin(a) });
    });
    graph.stations.forEach((entry, i) => {
      const a = (i / graph.stations.length) * Math.PI * 2 + Math.PI / 5;
      nodes.push({ kind: 'st', index: i, key: entry.key, label: entry.short, x: Math.cos(a) * 0.62, y: -0.68, z: Math.sin(a) * 0.62 });
    });
    graph.cases.forEach((entry, i) => {
      const a = (i / graph.cases.length) * Math.PI * 2 + 0.4;
      nodes.push({ kind: 'case', index: i, key: entry.key, label: entry.short, x: Math.cos(a) * 0.5, y: 0.72, z: Math.sin(a) * 0.5 });
    });
    const nodeIndex = (kind: TopoNode['kind'], key: string) => nodes.findIndex((n) => n.kind === kind && n.key === key);
    const edges: Array<{ dom: number; to: number; weight: number }> = [];
    graph.domains.forEach((entry, di) => {
      entry.stations.forEach((link) => edges.push({ dom: di, to: nodeIndex('st', link.key), weight: link.shared.length }));
      entry.cases.forEach((link) => edges.push({ dom: di, to: nodeIndex('case', link.key), weight: link.shared.length }));
    });
    const liveEdges = edges.filter((edge) => edge.to >= 0);

    let colors = { ink: '', ink2: '', line: '', acc: '', s1: '' };
    const readColors = () => {
      colors = {
        ink: resolveColor('--ink'),
        ink2: resolveColor('--ink-2'),
        line: resolveColor('--line-strong'),
        acc: resolveColor('--acc'),
        s1: resolveColor('--s1'),
      };
    };

    let w = 0;
    let h = 0;
    let dpr = 1;
    let theta = 0.35;
    let target: number | null = null;
    let selected = -1;
    let paused = false;
    let visible = false;
    let hoveringNode = false;
    let settleHold = 0;
    let raf = 0;
    let last = 0;
    let pulse = 0;
    const tilt = 0.42;
    const projected: Projected[] = [];

    const project = (n: { x: number; y: number; z: number }): Projected => {
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      const x1 = n.x * ct - n.z * st;
      const z1 = n.x * st + n.z * ct;
      const y2 = n.y * Math.cos(tilt) - z1 * Math.sin(tilt);
      const z2 = n.y * Math.sin(tilt) + z1 * Math.cos(tilt);
      const f = 3.4;
      const s = f / (f + z2);
      const scale = Math.min(w * 0.38, h * 0.43);
      return { x: w / 2 + x1 * s * scale, y: h / 2 + y2 * s * scale * 0.92, z: z2, s };
    };

    const linkedTo = (domainIndex: number) => new Set(liveEdges.filter((e) => e.dom === domainIndex).map((e) => e.to));
    const radius = (n: TopoNode, p: Projected) => Math.max(n.kind === 'dom' ? 11 : 8, (n.kind === 'dom' ? 11 : 8) * p.s);

    function draw() {
      if (!w || !h || !ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      nodes.forEach((n, i) => {
        projected[i] = project(n);
      });

      // Orbit rings for orientation.
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 5]);
      ctx.strokeStyle = colors.line;
      ctx.globalAlpha = 0.35;
      (
        [
          [0.05, 1],
          [-0.68, 0.62],
          [0.72, 0.5],
        ] as const
      ).forEach(([y, r]) => {
        ctx.beginPath();
        for (let k = 0; k <= 64; k += 1) {
          const a = (k / 64) * Math.PI * 2;
          const p = project({ x: Math.cos(a) * r, y, z: Math.sin(a) * r });
          if (k === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      });
      ctx.setLineDash([]);

      const moving = !paused && !reducedMotion.matches;
      liveEdges.forEach((edge) => {
        const a = projected[edge.dom];
        const b = projected[edge.to];
        const on = selected === edge.dom;
        const depth = Math.max(0.25, 1 - (a.z + b.z + 2) / 5);
        ctx.globalAlpha = selected < 0 ? depth * 0.72 : on ? 1 : 0.42;
        ctx.strokeStyle = on ? colors.acc : colors.line;
        ctx.lineWidth = on ? 1.6 + edge.weight * 0.4 : 1;
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2 - 12;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(mx, my, b.x, b.y);
        ctx.stroke();
        if (on && moving) {
          const tt = (pulse + edge.to * 0.13) % 1;
          const qx = (1 - tt) * (1 - tt) * a.x + 2 * (1 - tt) * tt * mx + tt * tt * b.x;
          const qy = (1 - tt) * (1 - tt) * a.y + 2 * (1 - tt) * tt * my + tt * tt * b.y;
          ctx.save();
          ctx.globalAlpha = 0.24;
          ctx.fillStyle = colors.acc;
          ctx.beginPath();
          ctx.arc(qx, qy, 6.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.arc(qx, qy, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });

      // Nodes back to front. One accent only: the open domain and its edges. Node kinds differ by shape.
      const linked = linkedTo(selected);
      const isActive = (n: TopoNode, i: number) => selected < 0 || (n.kind === 'dom' ? n.index === selected : linked.has(i));
      nodes
        .map((_, i) => i)
        .sort((i, j) => projected[j].z - projected[i].z)
        .forEach((i) => {
          const n = nodes[i];
          const p = projected[i];
          const r = radius(n, p);
          ctx.globalAlpha = isActive(n, i) ? 1 : 0.5;
          ctx.lineWidth = n.kind === 'dom' ? 1.8 : 1.6;
          if (n.kind === 'dom') {
            const on = n.index === selected;
            ctx.fillStyle = on ? colors.acc : colors.s1;
            ctx.strokeStyle = on ? colors.acc : colors.ink;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            if (on) {
              const breath = moving ? Math.sin(pulse * Math.PI * 2) : 0;
              ctx.save();
              ctx.globalAlpha = moving ? 0.15 + breath * 0.04 : 0.14;
              ctx.fillStyle = colors.acc;
              ctx.beginPath();
              ctx.arc(p.x, p.y, r * 2.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
              ctx.beginPath();
              ctx.arc(p.x, p.y, r + 6 + breath * 2.2, 0, Math.PI * 2);
              ctx.strokeStyle = colors.acc;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
            return;
          }
          const half = r * 0.8;
          const isLinked = selected < 0 || linked.has(i);
          ctx.fillStyle = linked.has(i) ? colors.ink : colors.s1;
          ctx.strokeStyle = isLinked ? colors.ink2 : colors.line;
          if (n.kind === 'st') {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(Math.PI / 4);
            ctx.fillRect(-half, -half, half * 2, half * 2);
            ctx.strokeRect(-half, -half, half * 2, half * 2);
            ctx.restore();
          } else {
            ctx.fillRect(p.x - half, p.y - half, half * 2, half * 2);
            ctx.strokeRect(p.x - half, p.y - half, half * 2, half * 2);
          }
        });
      ctx.globalAlpha = 1;
      drawLabels(isActive);
    }

    /**
     * Greedy, collision-free label placement: the open domain first, then other domains, then linked nodes.
     * Each label tries six slots around its node and takes the first that overlaps neither a placed label
     * nor a node. With a domain open, unlinked station and case labels are omitted.
     * Labels sit on an opaque surface plate; dimmed labels use --ink-2 so they keep text contrast.
     */
    function drawLabels(isActive: (n: TopoNode, i: number) => boolean) {
      if (!ctx) return;
      const nodeBoxes: Box[] = nodes.map((n, i) => {
        const p = projected[i];
        const r = radius(n, p) + 2;
        return { x: p.x - r, y: p.y - r, w: r * 2, h: r * 2 };
      });
      const hits = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
      const rank = (n: TopoNode, i: number) => (n.kind === 'dom' ? (n.index === selected ? 0 : 1) : isActive(n, i) ? 2 : 3);
      const placed: Box[] = [];
      nodes
        .map((_, i) => i)
        .filter((i) => selected < 0 || nodes[i].kind === 'dom' || isActive(nodes[i], i))
        .sort((a, b) => rank(nodes[a], a) - rank(nodes[b], b) || projected[a].z - projected[b].z)
        .forEach((i) => {
          const n = nodes[i];
          const p = projected[i];
          const isDom = n.kind === 'dom';
          const isOpenDom = isDom && n.index === selected;
          const labelText = isDom ? n.label : n.label.toUpperCase();
          const size = isDom ? 12.5 : 10.5;
          ctx.font = `${isDom ? 600 : 500} ${size}px "JetBrains Mono", ui-monospace, monospace`;
          const tw = ctx.measureText(labelText).width + 10;
          const th = size + 7;
          const r = radius(n, p) + 5;
          const slots: Box[] = (
            [
              [p.x - tw / 2, p.y + r],
              [p.x - tw / 2, p.y - r - th],
              [p.x + r, p.y - th / 2],
              [p.x - r - tw, p.y - th / 2],
              [p.x - tw / 2, p.y + r + th],
              [p.x - tw / 2, p.y - r - th * 2],
            ] as Array<[number, number]>
          ).map(([x, y]) => ({
            x: Math.min(Math.max(x, 2), w - tw - 2),
            y: Math.min(Math.max(y, 2), h - th - 2),
            w: tw,
            h: th,
          }));
          const cost = (b: Box) =>
            placed.filter((o) => hits(b, o)).length * 10 + nodeBoxes.filter((o, k) => k !== i && hits(b, o)).length;
          let best = slots[0];
          let bestCost = Infinity;
          for (const slot of slots) {
            const c = cost(slot);
            if (c < bestCost) {
              best = slot;
              bestCost = c;
            }
            if (c === 0) break;
          }
          placed.push(best);
          ctx.globalAlpha = 1;
          ctx.fillStyle = colors.s1;
          ctx.fillRect(best.x, best.y, best.w, best.h);
          if (isOpenDom) {
            ctx.strokeStyle = colors.acc;
            ctx.lineWidth = 1;
            ctx.strokeRect(best.x + 0.5, best.y + 0.5, best.w - 1, best.h - 1);
          }
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = isActive(n, i) ? colors.ink : colors.ink2;
          ctx.fillText(labelText, best.x + best.w / 2, best.y + best.h / 2 + 0.5);
        });
    }

    // Calm orbital drift + edge signal pulses while visible and unpaused; pauses cleanly on toggle,
    // reduced motion, tab switch, or off-screen. Hovering a node holds rotation so clicks stay effortless.
    const animating = () =>
      visible && !document.hidden && !reducedMotion.matches && (!paused || target !== null);

    function frame(time: number) {
      raf = 0;
      const dt = last ? Math.min(time - last, 64) : 16;
      last = time;
      if (target !== null) {
        let d = target - theta;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        if (Math.abs(d) < 0.002 || reducedMotion.matches || paused) {
          theta = target;
          target = null;
          settleHold = 1600;
        } else theta += d * Math.min(1, dt / 220);
      } else if (!paused && !drag && !hoveringNode) {
        if (settleHold > 0) settleHold = Math.max(0, settleHold - dt);
        else theta += dt * 0.00018;
      }
      if (!paused) pulse = (pulse + dt * 0.00042) % 1;
      draw();
      if (animating()) raf = window.requestAnimationFrame(frame);
      else last = 0;
    }
    const kick = () => {
      if (!raf && animating()) raf = window.requestAnimationFrame(frame);
    };
    const stop = () => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      draw();
    };

    const syncPause = () => {
      if (!pauseButton) return;
      if (reducedMotion.matches) {
        pauseButton.hidden = true;
        return;
      }
      pauseButton.hidden = false;
      const label = paused ? t().system.resume : t().system.pause;
      pauseButton.innerHTML = icon(paused ? 'play' : 'pause') + '<span>' + chrome.esc(label) + '</span>';
      pauseButton.setAttribute('aria-pressed', String(paused));
    };
    pauseButton?.addEventListener('click', () => {
      paused = !paused;
      syncPause();
      if (paused) {
        if (target !== null) {
          theta = target;
          target = null;
        }
        stop();
      } else {
        settleHold = 0;
      }
      draw();
      kick();
    });
    reducedMotion.addEventListener('change', () => {
      syncPause();
      if (reducedMotion.matches) {
        if (target !== null) theta = target;
        target = null;
        stop();
      }
      draw();
      kick();
    });

    // Pointer: click picks a node, horizontal drag rotates. The domain tabs stay the accessible route.
    const hit = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      let best = -1;
      let bestD = 20;
      projected.forEach((p, i) => {
        const d = Math.hypot(p.x - x, p.y - y);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      return best;
    };
    let drag: { x: number; theta: number; moved: boolean } | null = null;
    canvas.addEventListener('pointerdown', (event) => {
      drag = { x: event.clientX, theta, moved: false };
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', (event) => {
      if (drag) {
        const dx = event.clientX - drag.x;
        if (Math.abs(dx) > 3) drag.moved = true;
        if (drag.moved) {
          theta = drag.theta - dx * 0.008;
          target = null;
          draw();
        }
        return;
      }
      if (event.pointerType !== 'touch') {
        const overNode = hit(event) >= 0;
        hoveringNode = overNode;
        canvas.style.cursor = overNode ? 'pointer' : 'grab';
      }
    });
    canvas.addEventListener('pointerleave', () => {
      hoveringNode = false;
    });
    const endDrag = (event: PointerEvent, pick: boolean) => {
      const moved = Boolean(drag && drag.moved);
      drag = null;
      if (moved) settleHold = 1600;
      if (!pick || moved) return;
      const i = hit(event);
      if (i < 0) return;
      const n = nodes[i];
      if (n.kind === 'dom') selectDomain(n.index);
      else if (n.kind === 'st') gotoStation(n.key);
      else openCase(n.index);
    };
    canvas.addEventListener('pointerup', (event) => endDrag(event, true));
    canvas.addEventListener('pointercancel', (event) => endDrag(event, false));

    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) kick();
      else stop();
    }).observe(canvas);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else kick();
    });

    readColors();
    syncPause();
    resize();

    topo = {
      select(index: number) {
        selected = index;
        // Bring the chosen domain to the front of the ring; jump straight there when paused or under reduced motion.
        const pose = -Math.PI / 2 - (index / domainCount) * Math.PI * 2;
        if (reducedMotion.matches || paused || !visible) {
          theta = pose;
          target = null;
        } else target = pose;
        draw();
        kick();
      },
      recolor() {
        readColors();
        draw();
      },
      refresh() {
        resize();
      },
    };
  }

  // ------------------------------------------------------------------ 03 Praxis: case master-detail

  const caseTabs = $$<HTMLButtonElement>('[data-case-tab]');
  const caseViews = $$<HTMLElement>('[data-case]');
  const caseState = caseViews.map(() => ({ step: 0, all: false }));
  let caseIndex = 0;

  function paintSteps(ci: number) {
    const view = caseViews[ci];
    const st = caseState[ci];
    if (!view || !st) return;
    const u = t().work;
    const tabs = $$<HTMLButtonElement>('[data-step-tab]', view);
    const phases = $$<HTMLElement>('[data-phase]', view);
    const tablist = $<HTMLElement>('.rb-steps', view);
    if (tablist) tablist.hidden = st.all;
    tabs.forEach((tab, k) => {
      const on = k === st.step;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      tab.classList.toggle('is-done', k < st.step);
    });
    phases.forEach((phase, k) => {
      if (st.all) {
        phase.removeAttribute('role');
        phase.setAttribute('aria-labelledby', phase.id.replace(/-(\w+)$/, '-h-$1'));
        phase.hidden = false;
      } else {
        phase.setAttribute('role', 'tabpanel');
        phase.setAttribute('aria-labelledby', tabs[k] ? tabs[k].id : phase.id);
        phase.hidden = k !== st.step;
      }
    });
    view.classList.toggle('is-all', st.all);
    const progress = $<HTMLElement>('[data-step-progress]', view);
    if (progress) progress.style.setProperty('--p', st.all ? '1' : String((st.step + 1) / V6_STEPS.length));
    const readAll = $<HTMLButtonElement>('[data-read-all]', view);
    if (readAll) readAll.setAttribute('aria-pressed', String(st.all));
    const pos = $<HTMLElement>('[data-step-pos]', view);
    if (pos) {
      pos.textContent = st.all
        ? fmt(u.allVisible, { total: V6_STEPS.length })
        : fmt(u.step, { n: st.step + 1, total: V6_STEPS.length, label: u.steps[V6_STEPS[st.step]] });
    }
    const prev = $<HTMLButtonElement>('[data-step-dir="-1"]', view);
    const next = $<HTMLButtonElement>('[data-step-dir="1"]', view);
    if (prev) {
      prev.hidden = st.all;
      prev.disabled = st.step === 0;
    }
    if (next) next.hidden = st.all;
    const nextLabel = $<HTMLElement>('[data-step-next-label]', view);
    if (nextLabel) nextLabel.textContent = st.step < V6_STEPS.length - 1 ? u.next : u.nextCase;
  }

  function selectCase(index: number, options?: { focus?: boolean }) {
    if (index < 0 || index >= caseViews.length) return;
    caseIndex = index;
    caseTabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      if (on && options?.focus) tab.focus();
    });
    caseViews.forEach((view, i) => {
      view.hidden = i !== index;
    });
  }

  function setStep(ci: number, step: number, options?: { focus?: boolean }) {
    const st = caseState[ci];
    if (!st) return;
    st.step = Math.max(0, Math.min(V6_STEPS.length - 1, step));
    paintSteps(ci);
    if (options?.focus) {
      const tab = $<HTMLButtonElement>(`[data-step-tab="${st.step}"]`, caseViews[ci]);
      if (tab) tab.focus();
    }
  }

  function openCase(index: number) {
    selectCase(index);
    const tab = caseTabs[index];
    // The case list collapses above the article on narrow screens: land on the article itself there.
    const narrow = !tab || tab.offsetParent === null || window.matchMedia('(max-width: 860px)').matches;
    jumpTo(narrow ? caseViews[index] : byId('work'), narrow ? caseViews[index] : tab);
  }

  caseViews.forEach((view, i) => {
    view.setAttribute('role', 'tabpanel');
    view.setAttribute('aria-labelledby', 'case-tab-' + i);
    paintSteps(i);
  });

  // ------------------------------------------------------------------ 04 Werdegang: filters and stations

  const rows = $$<HTMLElement>('[data-station]');
  const careerStatus = $<HTMLElement>('[data-career-status]');
  let careerDomain = -1;
  let careerTech = '';

  function paintCareer() {
    const u = t().career;
    const total = rows.length;
    $$<HTMLButtonElement>('[data-career-domain]').forEach((button) =>
      button.setAttribute('aria-pressed', String(!careerTech && Number(button.dataset.careerDomain) === careerDomain)),
    );
    $$<HTMLButtonElement>('[data-career-tech]').forEach((button) =>
      button.setAttribute('aria-pressed', String(button.dataset.careerTech === careerTech)),
    );
    const clear = () => {
      rows.forEach((row) => row.classList.remove('is-match', 'is-dim'));
      $$<HTMLElement>('#career .chip.is-hit').forEach((chip) => chip.classList.remove('is-hit'));
    };
    clear();
    if (careerTech) {
      let count = 0;
      rows.forEach((row) => {
        const chips = $$<HTMLElement>('[data-tech]', row);
        const match = chips.some((chip) => chip.dataset.tech === careerTech);
        chips.forEach((chip) => chip.classList.toggle('is-hit', chip.dataset.tech === careerTech));
        if (match) count += 1;
        row.classList.toggle('is-match', match);
        row.classList.toggle('is-dim', !match);
      });
      const label = $<HTMLElement>(`[data-career-tech="${CSS.escape(careerTech)}"]`)?.textContent?.trim() || careerTech;
      if (careerStatus) careerStatus.textContent = fmt(u.statusTech, { label, count, total });
      return;
    }
    if (careerDomain < 0) {
      if (careerStatus) careerStatus.textContent = fmt(u.statusAll, { total });
      return;
    }
    const entry = D.graph.domains[careerDomain];
    const share = new Map(entry.stations.map((link) => [link.key, link.shared]));
    rows.forEach((row) => {
      const shared = share.get(row.dataset.station || '');
      row.classList.toggle('is-match', Boolean(shared));
      row.classList.toggle('is-dim', !shared);
      $$<HTMLElement>('[data-tech]', row).forEach((chip) =>
        chip.classList.toggle('is-hit', Boolean(shared && shared.includes((chip.textContent || '').trim()))),
      );
    });
    const tags = [...new Set(entry.stations.flatMap((link) => link.shared))];
    if (careerStatus) {
      careerStatus.textContent = share.size
        ? fmt(u.statusDomain, { label: entry.short, count: share.size, total, tags: tags.join(', ') })
        : fmt(u.statusDomainNone, { label: entry.short });
    }
  }

  function gotoStation(key: string) {
    const row = byId('station-' + key);
    if (!row) return;
    revealInBrief(row);
    const details = $<HTMLDetailsElement>('details', row);
    if (details) details.open = true;
    jumpTo(row, $<HTMLElement>('summary', row));
  }

  function traceDomain(index: number) {
    careerTech = '';
    careerDomain = index;
    paintCareer();
    const gantt = $<HTMLElement>('[data-gantt]');
    if (gantt && getReading() === 'brief') setExpanded(gantt, true);
    jumpTo(byId('career'), $<HTMLElement>(`[data-career-domain="${index}"]`));
  }

  // ------------------------------------------------------------------ 05 Kontakt: Resend form flow

  const form = $<HTMLFormElement>('[data-contact-form]');
  const formState = { name: '', email: '', organization: '', subject: '', message: '', privacy: false };
  const formErrors: Record<string, string> = {};
  const touchedFields = new Set<string>();
  let formTried = false;
  let formSubmitting = false;
  let selectedFiles: File[] = [];
  let blurAnnounceTimer = 0;

  function readFormFromDom() {
    if (!form) return;
    TEXT_FIELDS.forEach((name) => {
      const control = form.elements.namedItem(name);
      if (control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement) formState[name] = control.value;
    });
    const privacy = form.elements.namedItem('privacy');
    if (privacy instanceof HTMLInputElement) formState.privacy = privacy.checked;
    const files = $<HTMLInputElement>('[data-contact-attachments]', form);
    selectedFiles = files && files.files ? Array.from(files.files) : [];
  }

  function mailDraft(): string {
    const senderLines = [formState.name.trim(), formState.organization.trim(), formState.email.trim()].filter(Boolean);
    return [formState.message.trim(), '', '—', ...senderLines].join('\n');
  }

  function setContactStatus(kind: '' | 'pending' | 'success' | 'error', message: string) {
    const status = $<HTMLElement>('[data-contact-status]');
    if (!status) return;
    if (!message) {
      status.textContent = '';
      status.hidden = true;
      delete status.dataset.state;
      return;
    }
    status.textContent = message;
    status.dataset.state = kind;
    status.hidden = false;
  }

  function validateField(name: string): string {
    const u = t().contact.errors;
    if (name === 'privacy') return formState.privacy ? '' : u.privacy;
    if (name === 'attachments') return validateAttachmentFiles(selectedFiles, locale) || '';
    if (name === 'name' || name === 'email' || name === 'subject' || name === 'message') {
      const value = formState[name].trim();
      if (!value) return u[name];
      if (name === 'email' && !EMAIL_PATTERN.test(value)) return u.emailFormat;
    }
    return '';
  }

  function showFieldError(name: string) {
    const field = $<HTMLElement>(`[data-field="${name}"]`);
    if (!field) return;
    const error = formErrors[name];
    const control = field.querySelector<HTMLElement>('input, textarea');
    const slot = field.querySelector<HTMLElement>('.field-error');
    const hint = field.querySelector<HTMLElement>('.field-hint');
    const describedBy = [hint && hint.id ? hint.id : '', error ? 'err-' + name : ''].filter(Boolean).join(' ');
    if (control) {
      control.setAttribute('aria-invalid', error ? 'true' : 'false');
      if (describedBy) control.setAttribute('aria-describedby', describedBy);
      else control.removeAttribute('aria-describedby');
    }
    if (slot) {
      if (error) {
        slot.innerHTML = icon('circle-alert') + '<span>' + chrome.esc(error) + '</span>';
        slot.hidden = false;
      } else {
        slot.hidden = true;
        slot.textContent = '';
      }
    }
  }

  function showErrorSummary() {
    const u = t().contact;
    const summary = $<HTMLElement>('[data-error-summary]');
    if (!summary) return;
    const count = Object.keys(formErrors).length;
    summary.hidden = !count;
    summary.innerHTML = count
      ? icon('circle-alert') + '<span>' + chrome.esc(count === 1 ? u.summaryOne : fmt(u.summaryMany, { count })) + '</span>'
      : '';
  }

  function updateError(name: string) {
    const error = validateField(name);
    if (error) formErrors[name] = error;
    else delete formErrors[name];
    showFieldError(name);
  }

  function checkFields(names: readonly string[]): boolean {
    formTried = true;
    names.forEach((name) => {
      touchedFields.add(name);
      updateError(name);
    });
    showErrorSummary();
    const invalid = names.filter((name) => Boolean(formErrors[name]));
    if (invalid.length) byId('f-' + invalid[0])?.focus();
    return invalid.length === 0;
  }

  function paintAttachments() {
    const u = t().contact;
    const bar = $<HTMLElement>('[data-attachment-bar]');
    const list = $<HTMLElement>('[data-attachment-list]');
    if (!bar || !list) return;
    if (!selectedFiles.length) {
      list.replaceChildren();
      bar.hidden = true;
      return;
    }
    const summary = document.createElement('li');
    summary.className = 'attachment-list-summary';
    summary.textContent = fmt(u.attachmentCount, { count: selectedFiles.length });
    const items = selectedFiles.map((file) => {
      const li = document.createElement('li');
      li.textContent = file.name;
      return li;
    });
    list.replaceChildren(summary, ...items);
    bar.hidden = false;
  }

  function paintDraft() {
    const u = t().contact;
    const fill = (selector: string, value: string, placeholder: string) => {
      const cell = $<HTMLElement>(selector);
      if (!cell) return;
      const text = value || placeholder;
      if (cell.textContent !== text) cell.textContent = text;
      cell.classList.toggle('is-empty', !value);
    };
    const sender = [
      formState.name.trim(),
      formState.organization.trim() ? `(${formState.organization.trim()})` : '',
      formState.email.trim() ? `<${formState.email.trim()}>` : '',
    ]
      .filter(Boolean)
      .join(' ');
    fill('[data-draft-from]', sender, u.draftSender);
    fill('[data-draft-subject]', formState.subject.trim(), u.draftSubject);
    fill('[data-draft-body]', formState.message.trim() ? mailDraft() : '', u.draftEmpty);
    const filesRow = $<HTMLElement>('[data-draft-files-row]');
    const filesCell = $<HTMLElement>('[data-draft-files]');
    if (filesRow && filesCell) {
      filesRow.hidden = selectedFiles.length === 0;
      filesCell.textContent = selectedFiles.map((file) => file.name).join(', ');
    }
    const count = $<HTMLElement>('[data-draft-count]');
    if (count) count.textContent = fmt(u.count, { n: formState.message.length, max: FIELD_LIMITS.message });
    const counter = $<HTMLElement>('[data-counter]');
    if (counter) counter.textContent = fmt(u.count, { n: formState.message.length, max: FIELD_LIMITS.message });
    $$<HTMLElement>('[data-topic]').forEach((pill) => pill.setAttribute('aria-pressed', String(pill.dataset.topic === formState.subject)));
  }

  async function submitForm(target: HTMLFormElement) {
    if (formSubmitting) return;
    if (!checkFields([...REQUIRED_FIELDS, 'attachments'])) return;

    const u = t().contact;
    const submitButton = $<HTMLButtonElement>('[data-contact-submit]', target);
    const submitLabel = $<HTMLElement>('[data-submit-label]', target);
    formSubmitting = true;
    if (submitButton) submitButton.disabled = true;
    if (submitLabel) submitLabel.textContent = u.sending;
    setContactStatus('pending', u.pending);
    track('contact_form_submit', { form_name: 'contact' });

    try {
      const response = await fetch(target.action || '/api/contact', {
        method: 'POST',
        body: new FormData(target),
        headers: { Accept: 'application/json' },
      });
      const result = (await response.json().catch(() => ({}))) as { ok?: boolean; message?: string };
      if (!response.ok || !result.ok) throw new Error(result.message || u.error);

      target.reset();
      readFormFromDom();
      Object.keys(formErrors).forEach((key) => delete formErrors[key]);
      formTried = false;
      touchedFields.clear();
      [...REQUIRED_FIELDS, 'organization', 'attachments'].forEach(showFieldError);
      showErrorSummary();
      paintAttachments();
      paintDraft();

      const message = result.message || u.success;
      setContactStatus('success', message);
      announce(message);
      $<HTMLElement>('[data-contact-status]', target)?.focus({ preventScroll: true });
      track('generate_lead', { form_name: 'contact', lead_source: 'website_contact_form' });
    } catch (error) {
      const message = error instanceof Error && error.message ? error.message : u.error;
      setContactStatus('error', message);
      announce(message);
      track('contact_form_error', { form_name: 'contact' });
    } finally {
      formSubmitting = false;
      if (submitButton) submitButton.disabled = false;
      if (submitLabel) submitLabel.textContent = u.submit;
    }
  }

  function copyDraft(button: HTMLElement | null) {
    if (!checkFields(['message'])) return;
    copyText(mailDraft(), button);
  }

  function clearFiles() {
    const input = $<HTMLInputElement>('[data-contact-attachments]');
    if (input) input.value = '';
    selectedFiles = [];
    delete formErrors.attachments;
    showFieldError('attachments');
    showErrorSummary();
    paintAttachments();
    paintDraft();
  }

  function onAttachmentsChange(input: HTMLInputElement) {
    selectedFiles = input.files ? Array.from(input.files) : [];
    updateError('attachments');
    if (formTried) showErrorSummary();
    paintAttachments();
    paintDraft();
    const status = $<HTMLElement>('[data-contact-status]');
    if (status && status.dataset.state === 'error') setContactStatus('', '');
  }

  function setTopic(topic: string) {
    formState.subject = formState.subject === topic ? '' : topic;
    const input = byId('f-subject');
    if (input instanceof HTMLInputElement) input.value = formState.subject;
    if ((formTried || touchedFields.has('subject')) && formErrors.subject) {
      updateError('subject');
      showErrorSummary();
    }
    paintDraft();
  }

  function onFormInput(control: HTMLInputElement | HTMLTextAreaElement) {
    const name = control.name;
    if (name === 'privacy' && control instanceof HTMLInputElement) {
      formState.privacy = control.checked;
      touchedFields.add('privacy');
      if (formTried || formErrors.privacy) {
        updateError('privacy');
        showErrorSummary();
      }
      return;
    }
    if (!isTextField(name)) return;
    formState[name] = control.value;
    touchedFields.add(name);
    // Live re-validation only clears or updates an error that is already shown; new errors wait for blur or submit.
    if ((formTried || touchedFields.has(name)) && formErrors[name]) {
      updateError(name);
      showErrorSummary();
    }
    paintDraft();
  }

  function onFormBlur(control: HTMLInputElement | HTMLTextAreaElement) {
    const name = control.name;
    if ((name !== 'name' && name !== 'email' && name !== 'subject' && name !== 'message') || !touchedFields.has(name)) return;
    const prevError = formErrors[name] || '';
    updateError(name);
    if (formTried) showErrorSummary();
    const error = formErrors[name];
    if (error && error !== prevError) {
      const label = D.fieldLabels[name];
      window.clearTimeout(blurAnnounceTimer);
      blurAnnounceTimer = window.setTimeout(() => announce(`${label}: ${error}`), 450);
    }
  }

  if (form) {
    // With JavaScript the form validates inline; without it the native constraints and the static status pages apply.
    form.noValidate = true;
    readFormFromDom();
    paintAttachments();
    paintDraft();
  }

  // ------------------------------------------------------------------ chapter scroll spy

  const chapterLinks = $$<HTMLAnchorElement>('[data-chapter-link]');
  if (chapterLinks.length && 'IntersectionObserver' in window) {
    const mark = (id: string) => {
      document.documentElement.dataset.chapter = id;
      chapterLinks.forEach((link) => {
        if (link.dataset.chapterLink === id) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    };
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) mark(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    $$<HTMLElement>('[data-chapter]').forEach((section) => spy.observe(section));
  }

  function navigateToChapter(id: V6ChapterId) {
    const section = byId(id);
    if (!section) return;
    jumpTo(section, $<HTMLElement>('h1, h2', section));
  }

  // ------------------------------------------------------------------ chrome hooks

  hooks.onThemeChange = () => topo?.recolor();
  hooks.onNavigateChapter = navigateToChapter;
  hooks.onOpenCase = openCase;
  hooks.onSelectDomain = (index) => {
    selectDomain(index);
    jumpTo(byId('system'), domainTabs[index] || null);
  };
  hooks.onGotoStation = gotoStation;
  hooks.onGotoBackground = () => {
    const bg = byId('background');
    revealInBrief(bg && $('[data-brief-secondary]', bg));
    jumpTo(bg);
  };

  // ------------------------------------------------------------------ events

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const caseLink = target.closest<HTMLElement>('[data-open-case]');
    if (caseLink) {
      event.preventDefault();
      openCase(Number(caseLink.dataset.openCase));
      return;
    }
    const stationLink = target.closest<HTMLElement>('[data-goto-station]');
    if (stationLink) {
      event.preventDefault();
      gotoStation(stationLink.dataset.gotoStation || '');
      return;
    }

    const control = target.closest<HTMLButtonElement>('button');
    if (!control) return;
    const data = control.dataset;
    if (data.domTab != null) selectDomain(Number(data.domTab));
    else if (data.caseTab != null) selectCase(Number(data.caseTab));
    else if (data.stepTab != null) {
      const view = control.closest<HTMLElement>('[data-case]');
      if (view) setStep(Number(view.dataset.case), Number(data.stepTab));
    } else if (data.stepDir != null) {
      const view = control.closest<HTMLElement>('[data-case]');
      if (!view) return;
      const ci = Number(view.dataset.case);
      const st = caseState[ci];
      const dir = Number(data.stepDir);
      if (dir > 0 && st.step >= V6_STEPS.length - 1) {
        const nextCase = (ci + 1) % caseViews.length;
        setStep(nextCase, 0);
        openCase(nextCase);
      } else setStep(ci, st.step + dir);
    } else if (data.readAll != null) {
      const view = control.closest<HTMLElement>('[data-case]');
      if (!view) return;
      const ci = Number(view.dataset.case);
      caseState[ci].all = !caseState[ci].all;
      paintSteps(ci);
    } else if (data.briefExpand != null) {
      const scope = control.closest<HTMLElement>('[data-brief-scope]');
      if (scope) setExpanded(scope, scope.dataset.briefOpen == null);
    } else if (data.traceDomain != null) traceDomain(Number(data.traceDomain));
    else if (data.careerDomain != null) {
      careerTech = '';
      careerDomain = Number(data.careerDomain);
      paintCareer();
    } else if (data.careerTech != null) {
      careerTech = careerTech === data.careerTech ? '' : data.careerTech;
      careerDomain = -1;
      paintCareer();
    } else if (data.topic != null) setTopic(data.topic);
    else if (data.action === 'copy-email') {
      track('contact_email_click', { link_text: 'copy_email' });
      copyText(D.site.email, control);
    } else if (data.action === 'copy-draft') copyDraft(control);
    else if (data.action === 'clear-files') clearFiles();
  });

  /** Roving focus for the three tablists (domains, cases, case sections). */
  document.addEventListener('keydown', (event) => {
    const target = event.target instanceof HTMLElement ? event.target : null;
    if (!target || event.ctrlKey || event.metaKey || event.altKey) return;
    const tab = target.closest<HTMLButtonElement>('[role="tab"]');
    const list = tab ? tab.closest<HTMLElement>('[role="tablist"]') : null;
    if (!tab || !list || !list.closest('#main')) return;
    const tabs = $$<HTMLButtonElement>('[role="tab"]', list);
    const index = tabs.indexOf(tab);
    let next = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    if (next < 0) return;
    event.preventDefault();
    tabs[next].click();
    tabs[next].focus();
  });

  document.addEventListener('input', (event) => {
    const target = event.target;
    if (
      (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) &&
      target.closest('[data-contact-form]') &&
      target.type !== 'file'
    ) {
      onFormInput(target);
    }
  });

  document.addEventListener('change', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    if (target.matches('[data-contact-attachments]')) onAttachmentsChange(target);
    else if (target.name === 'privacy' && target.closest('[data-contact-form]')) onFormInput(target);
  });

  document.addEventListener(
    'blur',
    (event) => {
      const target = event.target;
      if (
        (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) &&
        target.closest('[data-contact-form]') &&
        target.type !== 'file' &&
        target.type !== 'checkbox'
      ) {
        onFormBlur(target);
      }
    },
    true,
  );

  document.addEventListener('submit', (event) => {
    if (event.target instanceof HTMLFormElement && event.target.matches('[data-contact-form]')) {
      event.preventDefault();
      void submitForm(event.target);
    }
  });

  let titleBeforePrint = '';
  window.addEventListener('beforeprint', () => {
    titleBeforePrint = document.title;
    document.title = `${D.site.name} – ${t().print.page}`;
  });
  window.addEventListener('afterprint', () => {
    if (titleBeforePrint) document.title = titleBeforePrint;
  });

  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return;
    window.clearTimeout(blurAnnounceTimer);
  });

  // ------------------------------------------------------------------ deep links (#case-…, #station-…, #domain-…)

  function handleHash() {
    const id = decodeURIComponent(window.location.hash.replace(/^#/, ''));
    if (!id) return;
    const target = byId(id);
    if (!target) return;
    const view = target.closest<HTMLElement>('[data-case]');
    if (view) {
      selectCase(Number(view.dataset.case));
      jumpTo(target);
      return;
    }
    if (target.matches('[data-station]')) {
      revealInBrief(target);
      const details = $<HTMLDetailsElement>('details', target);
      if (details) details.open = true;
      jumpTo(target);
      return;
    }
    if (target.matches('[data-dom-panel]')) {
      selectDomain(Number(target.dataset.domPanel));
      jumpTo(byId('system'));
    }
  }
  window.addEventListener('hashchange', handleHash);

  // ------------------------------------------------------------------ boot

  selectCase(caseIndex);
  const canvas = $<HTMLCanvasElement>('[data-topo]');
  if (canvas) initTopology(canvas, $<HTMLButtonElement>('[data-topo-pause]'));
  selectDomain(domain);
  paintCareer();
  handleHash();

  if (document.fonts && document.fonts.ready) {
    void document.fonts.ready.then(() => topo?.refresh());
  }
}
