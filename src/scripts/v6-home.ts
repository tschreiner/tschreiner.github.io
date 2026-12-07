/*
 * v6-home.ts — Strictly typed home-only 5-act studio runtime for teddschreiner.de.
 *
 * Dynamically imported exclusively on / and /en/ by v6-chrome.ts.
 * Preserves SSR Act 01 (#intro) untouched in the DOM (zero hero/LCP replacement),
 * upgrades Acts 02-05 in-place, loads Three.js (v6-webgl.ts) conditionally only when
 * live motion is active and Save-Data is off, and submits contact inquiries via Resend (/api/contact).
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ATTACHMENT_ACCEPT, validateAttachmentFiles } from '../lib/contact-attachments';
import { TSCaseVisuals } from '../lib/v6-case-visuals';
import type { V6ExperienceLogo } from '../lib/v6-data';
import type {
  V6ChapterId,
  V6ChromeBridge,
  V6Motion,
  V6SceneCentre,
  V6SceneInstance,
  V6SceneLabel,
  V6ScenePose,
  V6SceneStats,
  V6StepId,
} from './v6-types';

gsap.registerPlugin(ScrollTrigger);

interface NetworkInformationLike {
  saveData?: boolean;
}

interface CaseFigure {
  svg: string;
  title: string;
  parts: Array<{ label: string }>;
}

interface V6SceneModuleApi {
  supported(): boolean;
  create(
    canvas: HTMLCanvasElement,
    options: {
      theme: 'dark' | 'light';
      motion: boolean;
      anchor?: V6ScenePose['anchor'];
      onFrame?: (labels: V6SceneLabel[], centre: V6SceneCentre) => void;
      onStats?: (stats: V6SceneStats) => void;
      onContextLost?: () => void;
      onContextRestored?: () => void;
    },
  ): V6SceneInstance | null;
  stop(id: string, wide: boolean): V6ScenePose;
}

interface DerivedStation {
  index: number;
  key: string;
  logo: V6ExperienceLogo;
  current: boolean;
  startDate: string;
  endDate: string | null;
  role: string;
  company: string;
  location: string;
  summary: string;
  highlights: readonly string[];
  technologies: readonly string[];
  keys: string[];
  from: number;
  span: number;
}

interface DerivedProject {
  index: number;
  key: string;
  slug: string;
  title: string;
  category: string;
  status: string;
  technologies: readonly string[];
  lessons: readonly string[];
  description: string;
  problem: string;
  context: string;
  role: string;
  constraints: readonly string[];
  approach: readonly string[];
  solution: string;
  result: string;
  impact: string;
  confidentialNote: string;
  body: readonly string[];
  keys: string[];
}

interface DerivedCluster {
  index: number;
  id: string;
  icon: string;
  short: string;
  title: string;
  description: string;
  note: string;
  items: readonly string[];
  keys: string[];
  stations: Array<{ entry: DerivedStation; shared: string[] }>;
  projects: Array<{ entry: DerivedProject; shared: string[] }>;
  sharedItems: string[];
}

interface TechTally {
  key: string;
  label: string;
  count: number;
}

interface DerivedModel {
  clusters: DerivedCluster[];
  stations: DerivedStation[];
  projects: DerivedProject[];
  stationTech: TechTally[];
  projectTech: TechTally[];
  ticks: Array<{ at: number; label: string }>;
}

const FIELD_LIMITS: Record<string, number> = {
  name: 120,
  email: 180,
  organization: 160,
  subject: 180,
  message: 4000,
};
const REQUIRED_FIELDS = ['name', 'email', 'subject', 'message', 'privacy'] as const;
const MORPH_PHASES: readonly V6StepId[] = ['problem', 'solution'];
const NODE_LAYOUT = [
  { x: -0.69, y: -0.39 },
  { x: 0.63, y: -0.45 },
  { x: 0.78, y: 0.24 },
  { x: 0.04, y: 0.63 },
  { x: -0.78, y: 0.27 },
] as const;

export function mountV6Home(chrome: V6ChromeBridge) {
  const {
    D,
    root,
    query,
    UI,
    STORE,
    reducedMotion,
    wideQuery,
    state,
    dom,
    hooks,
    $,
    $$,
    byId,
    pad,
    t,
    track,
    legalHref,
    projectHref,
    esc,
    fmt,
    icon,
    save,
    announce,
    profileLinks,
    motionButton,
    copyText,
    openDialog,
    closeDialog,
    anyDialogOpen,
    syncControls,
    setProgress,
  } = chrome;

  let sceneApi: V6SceneModuleApi | null = null;
  let scene: V6SceneInstance | null = null;
  let sceneLoading = false;
  let lenis: Lenis | null = null;
  let lenisTick: ((time: number) => void) | null = null;
  let mm: gsap.MatchMedia | null = null;
  let entranceDone = false;
  let pickFrame = 0;
  let resizeTimer = 0;
  let blurAnnounceTimer = 0;
  let litPart = '';
  let stageMemo: { id: string; fig: CaseFigure | null } = { id: '', fig: null };
  let titleBeforePrint = '';
  let formSubmitting = false;
  let selectedFiles: File[] = [];
  const touchedFields = new Set<string>();
  const lastLabelTransforms: string[] = [];

  const canAnimate = () => state.motion === 'full';
  const canMove = () => canAnimate() && !reducedMotion.matches;

  function techKey(label: string): string {
    const key = label.trim().toLowerCase();
    return D.techAliases[key] || key;
  }

  function monthYear(value: string): string {
    const parts = value.split('-');
    return `${parts[1]}.${parts[0]}`;
  }

  function periodOf(station: { startDate: string; endDate: string | null }): string {
    return `${monthYear(station.startDate)} – ${station.endDate ? monthYear(station.endDate) : t().career.present}`;
  }

  function monthIndex(value: string): number {
    const parts = value.split('-');
    return Number(parts[0]) * 12 + Number(parts[1]) - 1;
  }

  // ------------------------------------------------------------------ derived model (single-locale)

  let cachedModel: DerivedModel | null = null;

  function model(): DerivedModel {
    if (cachedModel) return cachedModel;

    const stations: DerivedStation[] = D.experience.map((entry, index) => ({
      index,
      key: entry.key,
      logo: entry.logo,
      current: entry.current,
      startDate: entry.startDate,
      endDate: entry.endDate,
      role: entry.role,
      company: entry.company,
      location: entry.location,
      summary: entry.summary,
      highlights: entry.highlights,
      technologies: entry.technologies,
      keys: entry.technologies.map(techKey),
      from: 0,
      span: 0,
    }));

    const projects: DerivedProject[] = D.projects.map((entry, index) => ({
      index,
      key: entry.key,
      slug: entry.slug,
      title: entry.title,
      category: entry.category,
      status: entry.status,
      technologies: entry.technologies,
      lessons: entry.lessons,
      description: entry.description,
      problem: entry.problem,
      context: entry.context,
      role: entry.role,
      constraints: entry.constraints,
      approach: entry.approach,
      solution: entry.solution,
      result: entry.result,
      impact: entry.impact,
      confidentialNote: entry.confidentialNote,
      body: entry.body,
      keys: entry.technologies.map(techKey),
    }));

    const sharedLabels = (clusterKeys: string[], entry: { technologies: readonly string[]; keys: string[] }) =>
      entry.technologies.filter((_, position) => clusterKeys.includes(entry.keys[position]));

    const clusters: DerivedCluster[] = D.skillClusters.map((cluster, index) => {
      const domainMeta = UI.domains[index];
      const keys = cluster.items.map(techKey);
      const linkedStations = stations
        .map((entry) => ({ entry, shared: sharedLabels(keys, entry) }))
        .filter((link) => link.shared.length > 0);
      const linkedProjects = projects
        .map((entry) => ({ entry, shared: sharedLabels(keys, entry) }))
        .filter((link) => link.shared.length > 0);
      const hit: Record<string, boolean> = {};
      linkedStations.forEach((link) => link.entry.keys.forEach((k) => { hit[k] = true; }));
      const sharedItems = cluster.items.filter((_, position) => Boolean(hit[keys[position]]));

      return {
        index,
        id: domainMeta.id,
        icon: domainMeta.icon,
        short: domainMeta.short,
        title: cluster.title,
        description: cluster.description,
        note: cluster.note,
        items: cluster.items,
        keys,
        stations: linkedStations,
        projects: linkedProjects,
        sharedItems,
      };
    });

    const tally = (entries: Array<{ technologies: readonly string[]; keys: string[] }>): TechTally[] => {
      const map = new Map<string, TechTally>();
      entries.forEach((entry) => {
        const seen: Record<string, boolean> = {};
        entry.technologies.forEach((label, position) => {
          const key = entry.keys[position];
          const row = map.get(key) || { key, label, count: 0 };
          if (label.toLowerCase() === key) row.label = label;
          if (!seen[key]) row.count += 1;
          seen[key] = true;
          map.set(key, row);
        });
      });
      return Array.from(map.values());
    };

    const start = Math.min(...stations.map((entry) => monthIndex(entry.startDate)));
    const today = new Date();
    const end = today.getFullYear() * 12 + today.getMonth() + 1;
    const total = Math.max(end - start, 1);
    stations.forEach((entry) => {
      const from = monthIndex(entry.startDate);
      const to = entry.endDate ? monthIndex(entry.endDate) + 1 : end;
      entry.from = ((from - start) / total) * 100;
      entry.span = ((to - from) / total) * 100;
    });

    const ticks: Array<{ at: number; label: string }> = [{ at: 0, label: String(Math.floor(start / 12)) }];
    for (let year = Math.floor(start / 12) + 1; year * 12 < end; year += 1) {
      const at = ((year * 12 - start) / total) * 100;
      if ((year - Math.floor(start / 12)) % 3 === 0 && at > 9 && at < 88) {
        ticks.push({ at, label: String(year) });
      }
    }
    ticks.push({ at: 100, label: String(today.getFullYear()) });

    cachedModel = {
      clusters,
      stations,
      projects,
      stationTech: tally(stations).filter((row) => row.count >= 2),
      projectTech: tally(projects).sort((a, b) => b.count - a.count),
      ticks,
    };
    return cachedModel;
  }

  // ------------------------------------------------------------------ rendering: acts 02–05 (act 01 stays SSR)

  function renderRail(): string {
    const u = t();
    return (
      UI.chapters
        .map((id, index) => {
          const num = pad(index + 1);
          const label = u.chapters[id];
          return `<a class="rail-item" href="#${esc(id)}" data-rail="${esc(id)}" aria-label="${esc(`${num} ${label}`)}" title="${esc(label)}"><span>${num}</span><span class="rail-tick" aria-hidden="true"></span></a>`;
        })
        .join('') + '<div class="rail-progress" data-rail-progress aria-hidden="true">00 %</div>'
    );
  }

  function plate(
    image: { readonly src: string; readonly w: number; readonly h: number },
    alt: string,
    number: string,
    caption: string,
    mask: string,
  ): string {
    return `
      <div class="plate-frame"><img class="plate-img" data-parallax src="${esc(image.src)}" alt="${esc(alt)}" width="${image.w}" height="${image.h}" decoding="async" loading="lazy" /></div>
      <figcaption class="plate-cap" data-mask-cap="${esc(mask)}"><span>${esc(number)}</span><span>${esc(caption)}</span></figcaption>`;
  }

  function latticeSvg(interactive: boolean): string {
    const points = NODE_LAYOUT.map((node) => [50 + node.x * 42, 50 + node.y * 42]);
    const polygon = (count: number, radius: number, rotation: number) =>
      Array.from({ length: count }, (_, index) => {
        const angle = rotation + (index / count) * Math.PI * 2;
        return (50 + Math.cos(angle) * radius).toFixed(2) + ',' + (50 + Math.sin(angle) * radius).toFixed(2);
      }).join(' ');
    let arcs = '';
    for (let a = 0; a < points.length; a += 1) {
      for (let b = a + 1; b < points.length; b += 1) {
        const mx = (points[a][0] + points[b][0]) / 2;
        const my = (points[a][1] + points[b][1]) / 2;
        const length = Math.hypot(mx - 50, my - 50) || 1;
        const cx = mx + ((mx - 50) / length) * 9;
        const cy = my + ((my - 50) / length) * 9;
        arcs += `<path class="l-arc" data-arc="${a}-${b}" d="M${points[a][0].toFixed(2)} ${points[a][1].toFixed(2)} Q${cx.toFixed(2)} ${cy.toFixed(2)} ${points[b][0].toFixed(2)} ${points[b][1].toFixed(2)}"/>`;
      }
    }
    const nodes = points
      .map(
        (point, index) =>
          `<rect class="l-node" data-fnode="${index}" x="${(point[0] - 1.6).toFixed(2)}" y="${(point[1] - 1.6).toFixed(2)}" width="3.2" height="3.2" transform="rotate(45 ${point[0].toFixed(2)} ${point[1].toFixed(2)})"/>`,
      )
      .join('');
    return `
      <svg class="lattice-svg" viewBox="0 0 100 100" preserveAspectRatio="${interactive ? 'none' : 'xMidYMid meet'}" aria-hidden="true" focusable="false">
        <ellipse class="l-hair" cx="50" cy="50" rx="45" ry="15" transform="rotate(-18 50 50)"/>
        <ellipse class="l-hair" cx="50" cy="50" rx="46" ry="11" transform="rotate(34 50 50)"/>
        <ellipse class="l-hair" cx="50" cy="50" rx="43" ry="30" transform="rotate(72 50 50)"/>
        <polygon class="l-hair" points="${polygon(5, 31, -Math.PI / 2)}"/>
        <polygon class="l-hair" points="${polygon(10, 21, 0.2)}"/>
        ${arcs}
        <polygon class="l-core" points="${polygon(6, 12, Math.PI / 6)}"/>
        <polygon class="l-hair" points="${polygon(3, 12, Math.PI / 6)}"/>
        <polygon class="l-hair" points="${polygon(3, 12, Math.PI / 6 + Math.PI)}"/>
        ${nodes}
      </svg>`;
  }

  function renderSystem(): string {
    const u = t();
    const system = D.system;
    const m = model();
    const labels = m.clusters
      .map((cluster, index) => {
        const node = NODE_LAYOUT[index];
        const length = Math.hypot(node.x, node.y) || 1;
        const sx = 50 + node.x * 42 + (node.x / length) * 8;
        const sy = 50 + node.y * 42 + (node.y / length) * 8;
        return `<button type="button" class="node-label" tabindex="-1" data-node="${index}" style="--fx:${(4 + sx * 0.92).toFixed(2)}%;--fy:${(6 + sy * 0.84).toFixed(2)}%">${icon(cluster.icon)}${esc(cluster.short)}</button>`;
      })
      .join('');
    const tabs = m.clusters
      .map(
        (cluster, index) =>
          `<button type="button" role="tab" class="domain-tab" id="domain-tab-${index}" data-domain="${index}" aria-controls="domain-panel"><span class="tab-num" aria-hidden="true">${pad(index + 1)}</span>${icon(cluster.icon)}<span class="tab-full">${esc(cluster.title)}</span><span class="tab-short">${esc(cluster.short)}</span></button>`,
      )
      .join('');
    const leverage = D.leverage
      .map((entry, index) => {
        let proof = '';
        if (entry.proof.type === 'case') {
          const project = m.projects.find((item) => item.key === entry.proof.key);
          if (project) {
            proof = `<button type="button" class="proof-link" data-open-case="${project.index}">${icon('file-text')}<span><span class="proof-kind">${esc(u.system.proofCase)}</span>${esc(project.title)}</span>${icon('arrow-right')}</button>`;
          }
        } else {
          const station = m.stations.find((item) => item.key === entry.proof.key);
          if (station) {
            proof = `<button type="button" class="proof-link" data-goto-station="${esc(station.key)}">${icon('briefcase')}<span><span class="proof-kind">${esc(u.system.proofStation)}</span>${esc(station.company)}</span>${icon('arrow-right')}</button>`;
          }
        }
        return `<li class="leverage-card"><span class="label" aria-hidden="true">${pad(index + 1)}</span><h4>${esc(entry.title)}</h4><p>${esc(entry.text)}</p>${proof}</li>`;
      })
      .join('');
    const metric = (key: string, label: string, wide?: boolean) =>
      `<div${wide ? ' class="tm-wide"' : ''}><dt>${esc(label)}</dt><dd data-tm="${esc(key)}">–</dd></div>`;
    return `
      <section class="chapter chapter-system" id="system" data-chapter="system" aria-labelledby="system-title">
        <div class="wrap">
          <header class="chapter-head">
            <p class="eyebrow"><span class="eyebrow-num">02</span><span>${esc(u.chapters.system)}</span></p>
            <h2 class="chapter-title" id="system-title" data-chapter-title tabindex="-1">${esc(system.title)}</h2>
            <p class="lede">${esc(system.lede)}</p>
          </header>
          <div class="stage">
            <div class="stage-left">
              <div class="stage-window" data-stage>
                <div class="stage-gl" data-gl-anchor="system" aria-hidden="true"></div>
                <div class="stage-fallback" aria-hidden="true" data-fallback>${latticeSvg(true)}</div>
                <div class="stage-labels" aria-hidden="true">${labels}</div>
                <p class="stage-hint">${icon('mouse-pointer-click')}<span data-stage-hint>${esc(u.system.hint)}</span></p>
                <div class="stage-hud">
                  <dl class="telemetry" aria-hidden="true">
                    ${metric('act', u.telemetry.chapter, true)}${metric('api', u.telemetry.renderer)}${metric('calls', u.telemetry.calls, true)}${metric('points', u.telemetry.points, true)}${metric('fps', u.telemetry.fps)}${metric('mode', u.telemetry.mode)}
                  </dl>
                  ${motionButton('stage', '')}
                </div>
              </div>
              <p class="stage-note" data-stage-note hidden>${esc(u.system.webglOff)}</p>
            </div>
            <div class="stage-panel">
              <div class="domain-rail" role="tablist" aria-label="${esc(u.system.rail)}">
                <button type="button" role="tab" class="domain-tab" id="domain-tab-all" data-domain="-1" aria-controls="domain-panel">${icon('layers')}<span>${esc(u.system.overview)}</span></button>
                ${tabs}
              </div>
              <div class="domain-panel" id="domain-panel" role="tabpanel" tabindex="0" data-domain-panel></div>
            </div>
          </div>
          <div class="leverage">
            <div class="leverage-head" data-reveal>
              <p class="label">${esc(system.leverageLabel)}</p>
              <h3 class="leverage-title">${esc(system.leverageTitle)}</h3>
            </div>
            <ol class="leverage-list">${leverage}</ol>
          </div>
        </div>
      </section>`;
  }

  function domainPanelHtml(): string {
    const u = t();
    const m = model();
    if (state.domain < 0) {
      const list = m.clusters
        .map(
          (cluster) =>
            `<li><button type="button" data-pick-domain="${cluster.index}">${icon(cluster.icon)}<span class="ov-text"><span class="ov-title">${esc(cluster.title)}</span><span class="ov-desc">${esc(cluster.description)}</span></span>${icon('chevron-right')}</button></li>`,
        )
        .join('');
      return `
        <p class="label">${esc(u.system.overview)}</p>
        <h3 class="domain-title">${esc(u.system.overviewTitle)}</h3>
        <ul class="overview-list">${list}</ul>`;
    }
    const cluster = m.clusters[state.domain];
    const chips = cluster.items.map((item) => `<li class="chip">${esc(item)}</li>`).join('');
    const stations = cluster.stations
      .map(
        (link) =>
          `<li><button type="button" data-goto-station="${esc(link.entry.key)}">${esc(link.entry.company)} · ${esc(link.entry.role)}</button><span class="meta">${esc(link.shared.join(' · '))}</span></li>`,
      )
      .join('');
    const cases = cluster.projects
      .map(
        (link) =>
          `<li><button type="button" data-open-case="${link.entry.index}">${esc(link.entry.title)}</button><span class="meta">${esc(link.shared.join(' · '))}</span></li>`,
      )
      .join('');
    const links =
      stations || cases
        ? `${stations ? `<div class="domain-block"><h4 class="label">${esc(u.system.stations)}</h4><ul class="link-list">${stations}</ul></div>` : ''}
           ${cases ? `<div class="domain-block"><h4 class="label">${esc(u.system.cases)}</h4><ul class="link-list">${cases}</ul></div>` : ''}
           <p class="muted-note">${esc(u.system.derived)}</p>`
        : `<div class="domain-block"><p class="muted-note">${esc(u.system.none)}</p></div>`;
    return `
      <p class="label"><span class="eyebrow-num">${pad(state.domain + 1)}</span>${pad(m.clusters.length)}</p>
      <h3 class="domain-title">${esc(cluster.title)}</h3>
      <div class="domain-note"><h4 class="label">${esc(u.system.note)}</h4><p>${esc(cluster.note)}</p></div>
      <div class="domain-block"><h4 class="label">${esc(u.system.topics)}</h4><ul class="chips">${chips}</ul></div>
      ${links}
      ${stations ? `<button type="button" class="btn" data-trace-domain="${state.domain}">${icon('waypoints')}${esc(u.system.trace)}</button>` : ''}`;
  }

  function renderWork(): string {
    const u = t();
    const work = D.work;
    const m = model();
    const pills = m.projectTech
      .map((row) => `<button type="button" class="pill" data-case-tech="${esc(row.key)}" data-label="${esc(row.label)}">${esc(row.label)}</button>`)
      .join('');
    const tabs = m.projects
      .map(
        (project, index) =>
          `<button type="button" role="tab" class="case-tab" id="case-tab-${index}" data-case="${index}" aria-controls="case-stage"><span class="case-num" aria-hidden="true">${pad(index + 1)}</span><span class="case-title">${esc(project.title)}</span><span class="case-cat">${esc(project.category)}</span></button>`,
      )
      .join('');
    const labels = D.projectLabels.sections;
    const steps = UI.steps
      .map(
        (key, index) =>
          `<button type="button" role="tab" class="step-tab" id="step-tab-${index}" data-step="${index}" aria-controls="step-panel"><span class="step-n">${icon(UI.stepIcons[key])}${pad(index + 1)}</span><span class="step-l">${esc(labels[key].nav)}</span></button>`,
      )
      .join('');
    return `
      <section class="chapter chapter-work" id="work" data-chapter="work" aria-labelledby="work-title">
        <div class="wrap">
          <header class="chapter-head">
            <p class="eyebrow"><span class="eyebrow-num">03</span><span>${esc(u.chapters.work)}</span></p>
            <h2 class="chapter-title" id="work-title" data-chapter-title tabindex="-1">${esc(work.title)}</h2>
            <p class="lede">${esc(work.lede)}</p>
          </header>
          <details class="filter-disclosure" data-work-filter-disclosure>
            <summary class="filter-summary">
              <span class="filter-summary-main">${icon('filter')}<span>${esc(u.work.filter)}</span></span>
              <span class="filter-summary-meta" role="status" data-work-status></span>
            </summary>
            <div class="filter" role="group" aria-label="${esc(u.work.filter)}">
              <button type="button" class="pill" data-case-tech="">${esc(u.work.all)}</button>
              ${pills}
            </div>
          </details>
          <div class="cinema">
            <div class="case-tabs" role="tablist" aria-label="${esc(u.work.choose)}">${tabs}</div>
            <div class="case-stage" id="case-stage" role="tabpanel" data-case-stage>
              <div class="case-head" data-case-head></div>
              <div class="steps" role="tablist" aria-label="${esc(u.work.sections)}">${steps}</div>
              <div class="step-panel" id="step-panel" role="tabpanel" tabindex="0" data-step-panel>
                <header class="step-head" data-step-head></header>
                <figure class="plan" data-step-plan hidden>
                  <div class="plan-head">
                    <p class="label plan-sheet" data-plan-sheet></p>
                    <div class="seg plan-flip" role="group" aria-label="${esc(u.work.flip)}">
                      <button type="button" data-flip="problem">${esc(labels.problem.nav)}</button>
                      <button type="button" data-flip="solution">${esc(labels.solution.nav)}</button>
                    </div>
                  </div>
                  <div class="plan-canvas" data-plan-canvas></div>
                  <figcaption class="plan-foot">
                    <p class="plan-title" data-plan-title></p>
                    <ul class="plan-legend">
                      <li><span class="plan-swatch" aria-hidden="true"></span>${esc(u.work.legendSolid)}</li>
                      <li><span class="plan-swatch is-dashed" aria-hidden="true"></span>${esc(u.work.legendDashed)}</li>
                      <li>${icon('lock')}${esc(u.work.abstract)}</li>
                    </ul>
                  </figcaption>
                </figure>
                <div class="step-body" data-step-body></div>
              </div>
              <div class="step-controls">
                <button type="button" class="tool tool-icon" data-step-dir="-1" aria-label="${esc(u.work.prev)}">${icon('arrow-left')}</button>
                <button type="button" class="tool tool-icon" data-step-dir="1" aria-label="${esc(u.work.next)}">${icon('arrow-right')}</button>
                <span class="step-count" data-step-count aria-hidden="true"></span>
                <div class="step-progress" aria-hidden="true"><span data-step-progress></span></div>
                <span class="keys-hint">${icon('keyboard')}${esc(u.work.keys)}</span>
              </div>
              <div class="case-foot" data-case-foot></div>
            </div>
          </div>
        </div>
      </section>`;
  }

  const paragraphs = (items: readonly string[]) => items.map((text) => `<p>${esc(text)}</p>`).join('');
  const checkList = (items: readonly string[]) =>
    `<ul class="check-list">${items.map((text) => `<li>${icon('check')}<span>${esc(text)}</span></li>`).join('')}</ul>`;
  const numList = (items: readonly string[]) =>
    `<ol class="num-list">${items.map((text) => `<li><span>${esc(text)}</span></li>`).join('')}</ol>`;

  type ProjectSectionKey = 'problem' | 'context' | 'role' | 'constraints' | 'approach' | 'solution' | 'result' | 'lessons';

  function stepBody(project: DerivedProject, key: ProjectSectionKey): string {
    const labels = D.projectLabels;
    if (key === 'constraints') return checkList(project.constraints);
    if (key === 'approach') return numList(project.approach);
    if (key === 'lessons') return checkList(project.lessons);
    if (key === 'result') {
      return `<p>${esc(project.result)}</p><p class="impact"><strong>${esc(labels.impact)}</strong> ${esc(project.impact)}</p>`;
    }
    return `<p>${esc(project[key])}</p>`;
  }

  const caseFigure = (project: DerivedProject, phase: string): CaseFigure | null =>
    TSCaseVisuals ? (TSCaseVisuals.figure(project.key, phase, state.locale) as CaseFigure | null) : null;

  function planKey(items: readonly string[], linked: number, short: boolean): string {
    const rows = items
      .map((text, index) => {
        const n = index + 1;
        return `<li${n <= linked ? ` data-part-ref="${n}"` : ''}><span class="plan-key-n" aria-hidden="true">${n}</span><span>${esc(text)}</span></li>`;
      })
      .join('');
    return `<ol class="plan-key${short ? ' is-short' : ''}">${rows}</ol>`;
  }

  function phaseBody(project: DerivedProject, phase: V6StepId, fig: CaseFigure | null): string {
    const u = t();
    const labels = D.projectLabels;
    const parts = fig ? fig.parts : [];
    const legend = parts.length
      ? `<div class="step-sub"><h5 class="label">${esc(u.work.inPlan)}</h5>${planKey(parts.map((part) => part.label), parts.length, true)}</div>`
      : '';
    if (phase === 'approach') {
      const list = fig ? planKey(project.approach, parts.length, false) : numList(project.approach);
      return `<div class="step-sub"><h5 class="label">${esc(labels.sections.role.title)}</h5><p>${esc(project.role)}</p></div><div class="step-sub"><h5 class="label">${esc(labels.sections.approach.title)}</h5>${list}</div>`;
    }
    if (phase === 'result') {
      const list = fig ? planKey(project.lessons, parts.length, false) : checkList(project.lessons);
      return `${stepBody(project, 'result')}<div class="step-sub"><h5 class="label">${esc(labels.sections.lessons.title)}</h5>${list}</div>`;
    }
    return `<p>${esc(project[phase])}</p>${legend}`;
  }

  function readerFigure(project: DerivedProject, phase: V6StepId, label: string): string {
    const fig = caseFigure(project, phase);
    if (!fig) return '';
    return `<figure class="plan reader-plan"><div class="plan-head"><p class="label plan-sheet">${icon(UI.stepIcons[phase])}<span>${esc(label)}</span></p></div><div class="plan-canvas">${fig.svg}</div><figcaption class="plan-foot"><p class="plan-title">${esc(fig.title)}</p></figcaption></figure>`;
  }

  function lightPart(scope: Element | null, n: string) {
    if (!scope) return;
    $$('.is-lit', scope).forEach((node) => node.classList.remove('is-lit'));
    if (!n) return;
    $$('[data-part="' + n + '"], [data-part-ref="' + n + '"]', scope).forEach((node) => node.classList.add('is-lit'));
  }

  function renderCareer(): string {
    const u = t();
    const career = D.career;
    const bg = D.background;
    const cv = D.cv;
    const m = model();
    const domainPills = m.clusters
      .map((cluster, index) => `<button type="button" class="pill" data-career-domain="${index}">${icon(cluster.icon)}${esc(cluster.short)}</button>`)
      .join('');
    const techPills = m.stationTech
      .map((row) => `<button type="button" class="pill" data-career-tech="${esc(row.key)}" data-label="${esc(row.label)}">${esc(row.label)}</button>`)
      .join('');
    const rows = m.stations
      .map(
        (station) =>
          `<button type="button" class="chart-row${station.current ? ' is-current' : ''}" data-goto-station="${esc(station.key)}" data-chart-row="${esc(station.key)}"><span>${esc(station.company)}<span class="sr-only">, ${esc(periodOf(station))}</span></span><span class="chart-track" aria-hidden="true"><span class="chart-bar" style="--from:${station.from.toFixed(2)}%;--span:${station.span.toFixed(2)}%"></span></span></button>`,
      )
      .join('');
    const ticks = m.ticks.map((tick) => `<span style="--at:${tick.at.toFixed(2)}%">${esc(tick.label)}</span>`).join('');
    const techChips = (labels: readonly string[]) =>
      labels
        .map((label) => `<li><button type="button" class="chip" data-tech="${esc(techKey(label))}" data-label="${esc(label)}" aria-pressed="false">${esc(label)}</button></li>`)
        .join('');
    const stations = m.stations
      .map((station) => {
        const open = Boolean(state.expanded[station.key]);
        const safeKey = esc(station.key);
        return `
          <li class="station${station.current ? ' is-current' : ''}" id="station-${safeKey}" data-station="${safeKey}" tabindex="-1">
            <div class="station-side">
              <p class="station-period">${icon('calendar')}<span>${esc(periodOf(station))}</span>${station.current ? `<span class="now">${esc(u.career.current)}</span>` : ''}</p>
              <div class="station-logo tone-${esc(station.logo.tone)}"><img src="${esc(D.images.logos + station.logo.src)}" alt="${esc(station.logo.alt)}" width="${station.logo.w}" height="${station.logo.h}" loading="lazy" decoding="async" /></div>
            </div>
            <div class="station-main">
              <div>
                <h4 class="station-role">${esc(station.role)}</h4>
                <p class="station-company">${esc(station.company)} · ${esc(station.location)}</p>
              </div>
              <p class="station-summary">${esc(station.summary)}</p>
              <ul class="chips">${techChips(station.technologies)}</ul>
              <button type="button" class="disclosure" data-toggle-station="${safeKey}" aria-expanded="${open}" aria-controls="hl-${safeKey}">${icon(open ? 'minus' : 'plus')}<span>${esc(open ? u.career.collapse : u.career.expand)}</span></button>
              <ul class="highlights" id="hl-${safeKey}"${open ? '' : ' hidden'}>${station.highlights.map((text) => `<li><span>${esc(text)}</span></li>`).join('')}</ul>
            </div>
          </li>`;
      })
      .join('');
    const education = D.education
      .map((entry) => `<li><strong>${esc(entry.title)}</strong>${esc(entry.institution)} · ${esc(entry.date)}</li>`)
      .join('');
    const languages = D.languages.map((entry) => `<li><strong>${esc(entry.name)}</strong>${esc(entry.level)}</li>`).join('');
    const story = bg.story.map((text, index) => `<p${index === 0 ? ' class="prose-lead"' : ''}>${esc(text)}</p>`).join('');
    const facts = bg.drkFacts.map((fact) => `<div><dt class="label">${esc(fact.label)}</dt><dd>${esc(fact.value)}</dd></div>`).join('');
    return `
      <section class="chapter chapter-career" id="career" data-chapter="career" aria-labelledby="career-title">
        <div class="wrap">
          <header class="chapter-head">
            <p class="eyebrow"><span class="eyebrow-num">04</span><span>${esc(u.chapters.career)}</span></p>
            <h2 class="chapter-title" id="career-title" data-chapter-title tabindex="-1">${esc(career.title)}</h2>
            <p class="lede">${esc(career.lede)}</p>
          </header>
          <details class="filter-disclosure career-filter-disclosure" data-career-filter-disclosure>
            <summary class="filter-summary">
              <span class="filter-summary-main">${icon('filter')}<span>${esc(u.career.domainFilter)}</span></span>
              <span class="filter-summary-meta" role="status" data-career-status></span>
            </summary>
            <div class="career-tools">
              <div class="filter" role="group" aria-labelledby="career-domain-label">
                <span class="label filter-label" id="career-domain-label">${icon('filter')}${esc(u.career.domainFilter)}</span>
                <button type="button" class="pill" data-career-domain="-1">${esc(u.career.all)}</button>
                ${domainPills}
              </div>
              <div class="filter" role="group" aria-labelledby="career-tech-label">
                <span class="label filter-label" id="career-tech-label">${icon('waypoints')}${esc(cv.filterLabel)}</span>
                ${techPills}
              </div>
              <div class="tools-foot">
                <button type="button" class="tool" data-career-clear hidden>${icon('rotate-ccw')}${esc(u.career.clear)}</button>
              </div>
            </div>
          </details>
          <div class="chart" role="group" aria-labelledby="chart-label" data-reveal>
            <p class="label" id="chart-label">${esc(cv.chartLabel)}</p>
            <div class="chart-rows">${rows}</div>
            <div class="chart-axis" aria-hidden="true">${ticks}</div>
            <p class="chart-note">${esc(cv.chartNote)}</p>
          </div>
          <div class="timeline">
            <h3 class="col-title">${esc(cv.experienceTitle)}</h3>
            <ol class="station-list">${stations}</ol>
          </div>
          <div class="background" id="background" tabindex="-1">
            <header class="background-head" data-reveal>
              <p class="label">${esc(bg.label)}</p>
              <h3 class="background-title">${esc(bg.title)}</h3>
            </header>
            <div class="background-grid">
              <figure class="portrait" data-mask>${plate(D.images.profile, bg.portraitAlt, '02', bg.portraitCaption, 'scroll')}</figure>
              <div class="prose" data-reveal>${story}</div>
            </div>
            <div class="drk">
              <div class="prose" data-reveal>
                <p class="label">${esc(bg.drkLabel)}</p>
                <h3>${esc(bg.drkTitle)}</h3>
                ${paragraphs(bg.drk)}
                <dl class="drk-facts">${facts}</dl>
              </div>
              <figure class="drk-figure" data-mask>${plate(D.images.drk, bg.drkAlt, '03', bg.drkCaption, 'scroll')}</figure>
            </div>
            <div class="more-grid">
              <div class="more-block"><h4 class="label">${esc(cv.education)}</h4><ul>${education}</ul></div>
              <div class="more-block"><h4 class="label">${esc(cv.languages)}</h4><ul>${languages}</ul></div>
              <div class="more-block more-print">
                <h4 class="label">${esc(u.print.page)}</h4>
                <p>${esc(cv.printNote)}</p>
                <button type="button" class="btn btn-primary" data-action="print" data-magnetic>${icon('printer')}${esc(cv.print)}</button>
              </div>
            </div>
          </div>
        </div>
      </section>`;
  }

  function renderContact(): string {
    const u = t();
    const contact = D.contact;
    return `
      <section class="chapter chapter-contact" id="contact" data-chapter="contact" aria-labelledby="contact-title">
        <div class="wrap">
          <header class="chapter-head">
            <p class="eyebrow"><span class="eyebrow-num">05</span><span>${esc(u.chapters.contact)}</span></p>
            <h2 class="chapter-title" id="contact-title" data-chapter-title tabindex="-1">${esc(contact.title)}</h2>
            <p class="lede">${esc(contact.invitation)}</p>
          </header>
          <div class="direct" data-reveal>
            <div class="direct-block">
              <p class="label">${esc(contact.direct)}</p>
              <div class="direct-mail">
                <a href="mailto:${esc(D.site.email)}">${esc(D.site.email)}</a>
                <button type="button" class="tool" data-action="copy-email">${icon('copy')}<span data-copy-label>${esc(contact.copyEmail)}</span></button>
              </div>
            </div>
            <div class="direct-block">
              <p class="label">${esc(contact.profiles)}</p>
              <ul class="profile-links">${profileLinks()}</ul>
            </div>
          </div>
          <div class="composer" data-reveal>
            <div data-contact-main></div>
            <aside class="draft" aria-labelledby="draft-title">
              <div class="draft-head">
                <h3 class="label" id="draft-title">${esc(u.contact.draft)}</h3>
                <span class="draft-count" data-draft-count aria-hidden="true"></span>
              </div>
              <dl class="preview-meta">
                <div><dt class="label">${esc(u.contact.to)}</dt><dd>${esc(D.site.email)}</dd></div>
                <div><dt class="label">${esc(u.contact.from)}</dt><dd data-draft-from></dd></div>
                <div><dt class="label">${esc(contact.subject)}</dt><dd data-draft-subject></dd></div>
                <div data-draft-files-row hidden><dt class="label">${esc(u.contact.attachmentsLabel)}</dt><dd data-draft-files></dd></div>
              </dl>
              <pre class="preview-body" tabindex="0" role="region" aria-label="${esc(u.contact.draft)}" data-draft-body></pre>
            </aside>
          </div>
        </div>
      </section>`;
  }

  type TextFieldName = 'name' | 'email' | 'organization' | 'subject' | 'message';

  function fieldHtml(
    name: TextFieldName,
    label: string,
    options: { autocomplete?: string; type?: string; inputmode?: string; area?: boolean; hint?: boolean; required?: boolean },
  ): string {
    const u = t();
    const error = state.formErrors[name];
    const value = state.form[name] || '';
    const isRequired = options.required !== false;
    const describedBy = [options.hint ? `hint-${name}` : '', error ? `err-${name}` : ''].filter(Boolean).join(' ');
    const attrs =
      `id="f-${name}" name="${name}" maxlength="${FIELD_LIMITS[name]}"` +
      (isRequired ? ` required aria-required="true"` : '') +
      ` aria-invalid="${error ? 'true' : 'false'}"` +
      (options.autocomplete ? ` autocomplete="${options.autocomplete}"` : '') +
      (describedBy ? ` aria-describedby="${describedBy}"` : '');
    const control = options.area
      ? `<textarea ${attrs} rows="7">${esc(value)}</textarea>`
      : `<input ${attrs} type="${options.type || 'text'}"${options.inputmode ? ` inputmode="${options.inputmode}"` : ''} value="${esc(value)}" />`;
    return `
      <div class="field" data-field="${name}">
        <label for="f-${name}"><span>${esc(label)}</span><span class="req">${esc(isRequired ? u.contact.required : u.contact.optional)}</span></label>
        ${control}
        ${options.hint ? `<p class="field-hint" id="hint-${name}" data-counter>${esc(fmt(u.contact.count, { n: value.length, max: FIELD_LIMITS[name] }))}</p>` : ''}
        <p class="field-error" id="err-${name}"${error ? '' : ' hidden'}>${error ? icon('circle-alert') + '<span>' + esc(error) + '</span>' : ''}</p>
      </div>`;
  }

  function mailDraft(): { body: string } {
    const form = state.form;
    const senderLines = [form.name.trim(), form.organization.trim(), form.email.trim()].filter(Boolean);
    const lines = [form.message.trim(), '', '—', ...senderLines];
    return { body: lines.join('\n') };
  }

  function contactMainHtml(): string {
    const u = t();
    const contact = D.contact;
    const count = Object.keys(state.formErrors).length;
    const privacyError = state.formErrors.privacy;
    const attachError = state.formErrors.attachments;
    const topics = contact.topics
      .map((topic) => `<button type="button" class="pill" data-topic="${esc(topic)}" aria-pressed="${state.form.subject === topic}">${esc(topic)}</button>`)
      .join('');
    return `
      <form class="form" action="/api/contact" method="post" enctype="multipart/form-data" novalidate data-contact-form aria-labelledby="compose-title">
        <label class="form-honeypot" aria-hidden="true">
          Website
          <input type="text" name="website" tabindex="-1" autocomplete="off" />
        </label>
        <input type="hidden" name="locale" value="${esc(state.locale)}" />
        <h3 class="form-title" id="compose-title">${esc(u.contact.compose)}</h3>
        <div class="error-summary" role="alert" tabindex="-1" data-error-summary${count ? '' : ' hidden'}>${count ? icon('circle-alert') + '<span>' + esc(count === 1 ? u.contact.summaryOne : fmt(u.contact.summaryMany, { count })) + '</span>' : ''}</div>
        <div class="filter topics" role="group" aria-labelledby="topics-label">
          <span class="label filter-label" id="topics-label">${esc(contact.topicsLabel)}</span>
          ${topics}
        </div>
        <div class="form-row">
          ${fieldHtml('name', contact.name, { autocomplete: 'name' })}
          ${fieldHtml('email', contact.email, { autocomplete: 'email', type: 'email', inputmode: 'email' })}
        </div>
        <div class="form-row">
          ${fieldHtml('organization', contact.organization, { autocomplete: 'organization', required: false })}
          ${fieldHtml('subject', contact.subject, {})}
        </div>
        ${fieldHtml('message', contact.message, { area: true, hint: true })}
        <div class="field field-file" data-field="attachments">
          <label for="f-attachments"><span>${esc(u.contact.files)}</span><span class="req">${esc(u.contact.optional)}</span></label>
          <input id="f-attachments" type="file" name="attachments" multiple accept="${esc(ATTACHMENT_ACCEPT)}" aria-invalid="${attachError ? 'true' : 'false'}" aria-describedby="hint-attachments${attachError ? ' err-attachments' : ''}" data-contact-attachments />
          <p class="field-hint" id="hint-attachments">${esc(u.contact.filesHint)}</p>
          <div class="attachment-bar" data-attachment-bar hidden>
            <ul class="attachment-list" data-attachment-list></ul>
            <button type="button" class="tool" data-action="clear-files">${icon('x')}<span>${esc(u.contact.clearFiles)}</span></button>
          </div>
          <p class="field-error" id="err-attachments"${attachError ? '' : ' hidden'}>${attachError ? icon('circle-alert') + '<span>' + esc(attachError) + '</span>' : ''}</p>
        </div>
        <div class="field field-checkbox" data-field="privacy">
          <label class="form-checkbox" for="f-privacy">
            <input id="f-privacy" type="checkbox" name="privacy" value="accepted" required aria-required="true" aria-invalid="${privacyError ? 'true' : 'false'}"${privacyError ? ' aria-describedby="err-privacy"' : ''}${state.form.privacy ? ' checked' : ''} />
            <span>${esc(u.contact.privacy)} <a href="${esc(legalHref('datenschutz'))}">${esc(contact.privacyLabel)}</a></span>
          </label>
          <p class="field-error" id="err-privacy"${privacyError ? '' : ' hidden'}>${privacyError ? icon('circle-alert') + '<span>' + esc(privacyError) + '</span>' : ''}</p>
        </div>
        <p class="form-status" data-contact-status role="status" aria-live="polite" tabindex="-1" hidden></p>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary" data-magnetic data-contact-submit>${icon('send')}<span data-submit-label>${esc(u.contact.submit)}</span></button>
          <button type="button" class="btn" data-action="copy-draft">${icon('copy')}<span data-copy-label>${esc(u.contact.copyText)}</span></button>
        </div>
        <p class="form-note">${icon('lock')}<span>${esc(u.contact.hint)} <a href="${esc(legalHref('datenschutz'))}">${esc(contact.privacyLabel)}</a></span></p>
      </form>`;
  }

  function renderPrint(): string {
    const u = t();
    const cv = D.cv;
    const m = model();
    const today = new Date();
    const entries = m.stations
      .map(
        (station) => `
          <div class="ps-entry">
            <p class="ps-period">${esc(periodOf(station))}</p>
            <div>
              <h3>${esc(station.role)}</h3>
              <p class="ps-company">${esc(station.company)} · ${esc(station.location)}</p>
              <p>${esc(station.summary)}</p>
              <ul>${station.highlights.map((text) => `<li>${esc(text)}</li>`).join('')}</ul>
              <p class="ps-tech">${esc(station.technologies.join(' · '))}</p>
            </div>
          </div>`,
      )
      .join('');
    const clusters = m.clusters.map((cluster) => `<div><h3>${esc(cluster.title)}</h3><p>${esc(cluster.items.join(' · '))}</p></div>`).join('');
    const education = D.education
      .map((entry) => `<div><h3>${esc(entry.title)}</h3><p>${esc(entry.institution)} · ${esc(entry.date)}</p></div>`)
      .join('');
    const languages = D.languages.map((entry) => `<div><h3>${esc(entry.name)}</h3><p>${esc(entry.level)}</p></div>`).join('');
    return `
      <div class="ps-head">
        <div><p class="ps-name">${esc(D.site.name)}</p><p class="ps-role">${esc(D.site.jobTitle)}</p></div>
        <p class="ps-contact">${esc(D.site.email)}<br />${esc(D.site.domain)}<br />${esc(D.site.social.linkedin.replace(/^https:\/\/(www\.)?/, ''))}</p>
      </div>
      <div class="ps-section"><h2>${esc(u.print.profile)}</h2><p>${esc(cv.profile)}</p></div>
      <div class="ps-section"><h2>${esc(cv.experienceTitle)}</h2>${entries}</div>
      <div class="ps-section"><h2>${esc(cv.technicalTitle)}</h2><div class="ps-cols">${clusters}</div></div>
      <div class="ps-section"><h2>${esc(cv.education)}</h2><div class="ps-cols">${education}</div></div>
      <div class="ps-section"><h2>${esc(cv.languages)}</h2><div class="ps-cols">${languages}</div></div>
      <div class="ps-section"><h2>${esc(cv.volunteering)}</h2><p>${esc(cv.volunteeringText)}</p></div>
      <p class="ps-foot">${esc(u.print.asOf)} ${pad(today.getMonth() + 1)}.${today.getFullYear()} · ${esc(D.site.domain)}</p>`;
  }

  // ------------------------------------------------------------------ painters (state → DOM)

  function paintTelemetry() {
    const u = t();
    const stats = state.stats;
    const number = new Intl.NumberFormat(state.locale === 'de' ? 'de-DE' : 'en-US');
    const act = `${pad(UI.chapters.indexOf(state.chapter) + 1)} / ${pad(UI.chapters.length)}`;
    const values: Record<string, string> = state.webgl
      ? {
          act,
          api: stats ? stats.api : '–',
          calls: stats ? number.format(stats.calls) : '–',
          points: stats ? number.format(stats.points) : '–',
          fps: stats && stats.live ? String(stats.fps) : '–',
          mode: state.motion === 'full' ? u.telemetry.modeLive : u.telemetry.modeEco,
        }
      : { act, api: u.telemetry.none, calls: '–', points: '–', fps: '–', mode: u.telemetry.modeFallback };
    Object.keys(values).forEach((key) => {
      const cell = $<HTMLElement>('[data-tm="' + key + '"]');
      if (cell && cell.textContent !== values[key]) cell.textContent = values[key];
    });
  }

  function syncChapterUi() {
    $$<HTMLElement>('[data-chapter-link]').forEach((link) => {
      if (link.dataset.chapterLink === state.chapter) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    $$<HTMLElement>('[data-rail]').forEach((item) => {
      const active = item.dataset.rail === state.chapter;
      item.classList.toggle('is-active', active);
      if (active) item.setAttribute('aria-current', 'location');
      else item.removeAttribute('aria-current');
    });
    if (dom.stage) dom.stage.classList.toggle('is-live', state.chapter === 'system' && state.webgl);
  }

  function paintDomain(animate: boolean) {
    const selected = state.domain;
    $$<HTMLElement>('[data-domain]').forEach((tab) => {
      const on = Number(tab.dataset.domain) === selected;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    const panel = $<HTMLElement>('[data-domain-panel]');
    if (!panel) return;
    panel.setAttribute('aria-labelledby', selected < 0 ? 'domain-tab-all' : 'domain-tab-' + selected);
    panel.innerHTML = domainPanelHtml();
    dom.labels.forEach((label, index) => label.classList.toggle('is-selected', index === selected));
    $$<HTMLElement>('[data-fallback] [data-arc]').forEach((arc) =>
      arc.classList.toggle('is-active', selected >= 0 && (arc.dataset.arc || '').split('-').includes(String(selected))),
    );
    $$<HTMLElement>('[data-fallback] [data-fnode]').forEach((node) =>
      node.classList.toggle('is-selected', Number(node.dataset.fnode) === selected),
    );
    if (animate && canAnimate()) {
      gsap.fromTo(
        panel.children,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.05, overwrite: true, clearProps: 'opacity,transform' },
      );
    }
  }

  function selectDomain(index: number, options?: { focusTab?: boolean }) {
    const opts = options || {};
    state.domain = index;
    paintDomain(true);
    if (scene) scene.select(index);
    announce(index < 0 ? t().system.cleared : fmt(t().system.selected, { label: model().clusters[index].title }));
    if (opts.focusTab) {
      const tab = $<HTMLElement>('[data-domain="' + index + '"]');
      if (tab) tab.focus({ preventScroll: true });
    }
  }

  const caseMatches = (project: DerivedProject) => !state.caseTech || project.keys.includes(state.caseTech);

  function paintCaseTabs() {
    const u = t();
    const m = model();
    $$<HTMLButtonElement>('[data-case]').forEach((tab) => {
      const index = Number(tab.dataset.case);
      const on = index === state.caseIndex;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      tab.disabled = !caseMatches(m.projects[index]);
    });
    $$<HTMLElement>('[data-case-tech]').forEach((pill) =>
      pill.setAttribute('aria-pressed', String(pill.dataset.caseTech === state.caseTech)),
    );
    const status = $<HTMLElement>('[data-work-status]');
    if (status) {
      const total = m.projects.length;
      const count = m.projects.filter(caseMatches).length;
      const active = $<HTMLElement>('[data-case-tech="' + state.caseTech + '"]');
      const text = state.caseTech
        ? fmt(u.work.statusSome, { label: active?.dataset.label || state.caseTech, count, total })
        : fmt(u.work.statusAll, { total });
      if (status.textContent !== text) status.textContent = text;
    }
  }

  function paintCaseShell() {
    const u = t();
    const project = model().projects[state.caseIndex];
    const labels = D.projectLabels;
    const stage = $<HTMLElement>('[data-case-stage]');
    if (!stage) return;
    stage.setAttribute('aria-labelledby', 'case-tab-' + state.caseIndex);
    const head = $<HTMLElement>('[data-case-head]');
    if (head) {
      head.innerHTML = `
        <p class="case-meta"><span class="label">${esc(project.category)}</span><span class="label">${esc(labels.status)}: ${esc(project.status)}</span></p>
        <h3 class="case-name">${esc(project.title)}</h3>
        <p class="case-desc">${esc(project.description)}</p>`;
    }
    const chips = project.technologies
      .map((label, position) => `<li class="chip${state.caseTech && project.keys[position] === state.caseTech ? ' is-match' : ''}">${esc(label)}</li>`)
      .join('');
    const foot = $<HTMLElement>('[data-case-foot]');
    if (foot) {
      foot.innerHTML = `
        <div><h4 class="label">${esc(u.work.technologies)}</h4><ul class="chips">${chips}</ul></div>
        <div><h4 class="label">${esc(u.work.confidential)}</h4><p class="case-conf">${icon('lock')}<span>${esc(project.confidentialNote)}</span></p></div>
        <div class="case-foot-actions">
          <a class="btn btn-primary" href="${esc(projectHref(project.slug))}">${icon('arrow-up-right')}${esc(u.work.openPage)}</a>
          <button type="button" class="btn" data-open-case="${project.index}">${icon('maximize-2')}${esc(u.work.deepRead)}</button>
        </div>`;
    }
  }

  function paintStepTabs() {
    const total = UI.steps.length;
    $$<HTMLElement>('[data-step]').forEach((tab) => {
      const on = Number(tab.dataset.step) === state.stepIndex;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    const count = $<HTMLElement>('[data-step-count]');
    if (count) count.textContent = `${pad(state.stepIndex + 1)} / ${pad(total)}`;
    const bar = $<HTMLElement>('[data-step-progress]');
    if (bar) bar.style.setProperty('--p', ((state.stepIndex + 1) / total).toFixed(4));
    const phase = UI.steps[state.stepIndex];
    $$<HTMLElement>('[data-flip]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.flip === phase)));
  }

  function stageFigure(): CaseFigure | null {
    const project = model().projects[state.caseIndex];
    const phase = UI.steps[state.stepIndex];
    const id = `${project.key}:${phase}:${state.locale}`;
    if (stageMemo.id !== id) stageMemo = { id, fig: caseFigure(project, phase) };
    return stageMemo.fig;
  }

  function paintStepText() {
    const fig = stageFigure();
    const project = model().projects[state.caseIndex];
    const phase = UI.steps[state.stepIndex];
    const labels = D.projectLabels.sections;
    const panel = $<HTMLElement>('[data-step-panel]');
    if (!panel) return;
    panel.setAttribute('aria-labelledby', 'step-tab-' + state.stepIndex);
    const stepHead = $<HTMLElement>('[data-step-head]', panel);
    if (stepHead) {
      stepHead.innerHTML = `
        <p class="label step-kicker">${pad(state.stepIndex + 1)} / ${pad(UI.steps.length)}</p>
        <h4 class="step-title">${esc(labels[phase].title)}</h4>`;
    }
    const bodyEl = $<HTMLElement>('[data-step-body]', panel);
    if (bodyEl) bodyEl.innerHTML = phaseBody(project, phase, fig);
  }

  function paintPlan(previous?: unknown) {
    const fig = stageFigure();
    const u = t();
    const phase = UI.steps[state.stepIndex];
    const plan = $<HTMLElement>('[data-step-plan]');
    if (!plan) return;
    litPart = '';
    plan.hidden = !fig;
    if (!fig) return;
    const canvas = $<HTMLElement>('[data-plan-canvas]', plan);
    if (!canvas) return;
    canvas.innerHTML = fig.svg;
    const sheet = $<HTMLElement>('[data-plan-sheet]', plan);
    if (sheet) {
      sheet.innerHTML = `${icon(UI.stepIcons[phase])}<span>${esc(fmt(u.work.sheet, { n: pad(state.stepIndex + 1), total: pad(UI.steps.length) }))}</span>`;
    }
    const titleEl = $<HTMLElement>('[data-plan-title]', plan);
    if (titleEl) titleEl.textContent = fig.title;
    if (previous !== undefined && canMove()) TSCaseVisuals.enter(canvas, previous, gsap);
  }

  function paintStepPanel() {
    paintStepText();
    paintPlan();
  }

  function enterStepPanel() {
    paintStepText();
    paintPlan(null);
  }

  function swap(targets: Array<HTMLElement | null>, paint: () => void, direction: number) {
    const list = targets.filter((el): el is HTMLElement => Boolean(el));
    if (!canAnimate() || !list.length) {
      paint();
      return;
    }
    gsap.killTweensOf(list);
    gsap.to(list, {
      opacity: 0,
      x: -20 * direction,
      duration: 0.18,
      ease: 'power2.in',
      onComplete: () => {
        paint();
        gsap.fromTo(
          list,
          { opacity: 0, x: 28 * direction },
          { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out', stagger: 0.04, clearProps: 'opacity,transform' },
        );
        const items = $$('[data-step-body] li');
        if (items.length) {
          gsap.from(items, { opacity: 0, y: 10, duration: 0.5, ease: 'power3.out', stagger: 0.05, delay: 0.12, clearProps: 'opacity,transform' });
        }
      },
    });
  }

  function setStep(index: number, options?: { direction?: number; focusTab?: boolean; announce?: boolean }) {
    const opts = options || {};
    const total = UI.steps.length;
    const next = ((index % total) + total) % total;
    if (next === state.stepIndex) return;
    const direction = opts.direction || (next > state.stepIndex ? 1 : -1);
    const from = UI.steps[state.stepIndex];
    state.stepIndex = next;
    paintStepTabs();
    const canvas = $<HTMLElement>('[data-plan-canvas]');
    if (stageFigure() && canvas && canMove() && MORPH_PHASES.includes(from) && MORPH_PHASES.includes(UI.steps[next])) {
      paintPlan(TSCaseVisuals.snapshot(canvas));
      paintStepText();
      const textTargets = [$<HTMLElement>('[data-step-head]'), $<HTMLElement>('[data-step-body]')].filter(
        (el): el is HTMLElement => Boolean(el),
      );
      gsap.killTweensOf(textTargets);
      gsap.fromTo(
        textTargets,
        { opacity: 0, x: 14 * direction },
        { opacity: 1, x: 0, duration: 0.32, ease: 'power3.out', clearProps: 'opacity,transform' },
      );
    } else {
      swap([$<HTMLElement>('[data-step-panel]')], enterStepPanel, direction);
    }
    if (opts.focusTab) {
      const tab = $<HTMLElement>('[data-step="' + next + '"]');
      if (tab) tab.focus({ preventScroll: true });
    }
    if (opts.announce) {
      const key = UI.steps[next];
      announce(fmt(t().work.step, { n: next + 1, total, label: D.projectLabels.sections[key].title }));
    }
  }

  function setCase(index: number, options?: { force?: boolean }) {
    const opts = options || {};
    if (index === state.caseIndex && !opts.force) return;
    const direction = index >= state.caseIndex ? 1 : -1;
    state.caseIndex = index;
    state.stepIndex = 0;
    paintCaseTabs();
    paintStepTabs();
    swap(
      [$<HTMLElement>('[data-case-head]'), $<HTMLElement>('[data-step-panel]'), $<HTMLElement>('[data-case-foot]')],
      () => {
        paintCaseShell();
        enterStepPanel();
      },
      direction,
    );
  }

  function setCaseTech(key: string) {
    state.caseTech = key === state.caseTech ? '' : key;
    const m = model();
    if (!caseMatches(m.projects[state.caseIndex])) {
      const first = m.projects.find(caseMatches);
      if (first) {
        setCase(first.index);
        return;
      }
    }
    paintCaseTabs();
    paintCaseShell();
  }

  function paintCareer() {
    const u = t();
    const cv = D.cv;
    const m = model();
    const cluster = state.careerDomain >= 0 ? m.clusters[state.careerDomain] : null;
    const tech = state.careerTech;
    const active = Boolean(cluster || tech);
    const keyOn = (key: string) => (cluster ? cluster.keys.includes(key) : tech ? key === tech : false);
    const mark = (element: Element | null, match: boolean) => {
      if (!element) return;
      element.classList.toggle('is-match', match);
      element.classList.toggle('is-dim', active && !match);
    };
    let count = 0;
    m.stations.forEach((station) => {
      const match = active && station.keys.some(keyOn);
      if (match) count += 1;
      mark(byId('station-' + station.key), match);
      mark($('[data-chart-row="' + station.key + '"]'), match);
    });
    $$<HTMLElement>('#career [data-tech]').forEach((chip) => {
      const tk = chip.dataset.tech || '';
      chip.classList.toggle('is-match', active && keyOn(tk));
      chip.setAttribute('aria-pressed', String(Boolean(tech) && tk === tech));
    });
    $$<HTMLElement>('[data-career-domain]').forEach((pill) =>
      pill.setAttribute('aria-pressed', String(Number(pill.dataset.careerDomain) === state.careerDomain && !tech)),
    );
    $$<HTMLElement>('[data-career-tech]').forEach((pill) =>
      pill.setAttribute('aria-pressed', String(pill.dataset.careerTech === tech)),
    );
    const total = m.stations.length;
    let text = fmt(cv.statusAll, { total });
    if (cluster) {
      text = count
        ? fmt(u.career.statusDomain, { label: cluster.title, count, total, tags: cluster.sharedItems.join(', ') })
        : fmt(u.career.statusDomainNone, { label: cluster.title });
    } else if (tech) {
      text = fmt(count === 1 ? cv.statusOne : cv.statusMany, { label: state.careerTechLabel || tech, count, total });
    }
    const status = $<HTMLElement>('[data-career-status]');
    if (status && status.textContent !== text) status.textContent = text;
    const clear = $<HTMLElement>('[data-career-clear]');
    if (clear) clear.hidden = !active;
    paintCareerLinks();
  }

  function paintCareerLinks() {
    const key = state.hoverTech;
    $$<HTMLElement>('#career [data-tech]').forEach((chip) => chip.classList.toggle('is-linked', Boolean(key) && chip.dataset.tech === key));
    $$<HTMLElement>('#career .station').forEach((card) => {
      const escaped = key && window.CSS && CSS.escape ? CSS.escape(key) : key;
      card.classList.toggle('is-linked', Boolean(key) && Boolean(card.querySelector('[data-tech="' + escaped + '"]')));
    });
  }

  function setCareerDomain(index: number) {
    state.careerDomain = index === state.careerDomain ? -1 : index;
    state.careerTech = '';
    state.careerTechLabel = '';
    paintCareer();
  }

  function setCareerTech(key: string, label: string) {
    const same = key === state.careerTech;
    state.careerTech = same ? '' : key;
    state.careerTechLabel = same ? '' : label;
    state.careerDomain = -1;
    paintCareer();
  }

  function toggleStation(key: string) {
    state.expanded[key] = !state.expanded[key];
    const open = state.expanded[key];
    const button = $<HTMLElement>('[data-toggle-station="' + key + '"]');
    const list = byId('hl-' + key);
    if (!button || !list) return;
    button.setAttribute('aria-expanded', String(open));
    button.innerHTML = icon(open ? 'minus' : 'plus') + '<span>' + esc(open ? t().career.collapse : t().career.expand) + '</span>';
    list.hidden = !open;
    if (open && canAnimate()) {
      gsap.from(list.children, { opacity: 0, y: 8, duration: 0.45, ease: 'power3.out', stagger: 0.05, clearProps: 'opacity,transform' });
    }
    ScrollTrigger.refresh();
  }

  function gotoStation(key: string) {
    const target = byId('station-' + key);
    if (!target) return;
    scrollToElement(target, { offset: 24 });
    target.focus({ preventScroll: true });
  }

  function gotoBackground() {
    const target = byId('background');
    if (!target) return;
    scrollToElement(target, { offset: 24 });
    target.focus({ preventScroll: true });
  }

  function paintContact() {
    const main = $<HTMLElement>('[data-contact-main]');
    if (main) main.innerHTML = contactMainHtml();
    paintAttachments();
    paintDraft();
    const redirectState = query.get('kontakt');
    if (redirectState === 'sent') setContactStatus('success', t().contact.success);
    else if (redirectState === 'error') setContactStatus('error', t().contact.error);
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
    const summary = `<li class="attachment-list-summary">${esc(fmt(u.attachmentCount, { count: selectedFiles.length }))}</li>`;
    const items = selectedFiles.map((file) => `<li>${esc(file.name)}</li>`).join('');
    list.innerHTML = summary + items;
    bar.hidden = false;
  }

  function paintDraft() {
    const u = t().contact;
    const form = state.form;
    const fill = (selector: string, value: string, placeholder: string) => {
      const cell = $<HTMLElement>(selector);
      if (!cell) return;
      const text = value || placeholder;
      if (cell.textContent !== text) cell.textContent = text;
      cell.classList.toggle('is-empty', !value);
    };
    const sender = [
      form.name.trim(),
      form.organization.trim() ? `(${form.organization.trim()})` : '',
      form.email.trim() ? `<${form.email.trim()}>` : '',
    ]
      .filter(Boolean)
      .join(' ');
    fill('[data-draft-from]', sender, u.draftSender);
    fill('[data-draft-subject]', form.subject.trim(), u.draftSubject);
    fill('[data-draft-body]', form.message.trim() ? mailDraft().body : '', u.draftEmpty);
    const filesRow = $<HTMLElement>('[data-draft-files-row]');
    const filesCell = $<HTMLElement>('[data-draft-files]');
    if (filesRow && filesCell) {
      filesRow.hidden = selectedFiles.length === 0;
      filesCell.textContent = selectedFiles.map((file) => file.name).join(', ');
    }
    const count = $<HTMLElement>('[data-draft-count]');
    if (count) count.textContent = fmt(u.count, { n: form.message.length, max: FIELD_LIMITS.message });
    $$<HTMLElement>('[data-topic]').forEach((pill) => pill.setAttribute('aria-pressed', String(pill.dataset.topic === form.subject)));
  }

  // ------------------------------------------------------------------ contact composer (Resend /api/contact)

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
    if (name === 'privacy') return state.form.privacy ? '' : u.privacy;
    if (name === 'attachments') return validateAttachmentFiles(selectedFiles, state.locale) || '';
    if (name === 'organization') return '';
    if (name === 'name' || name === 'email' || name === 'subject' || name === 'message') {
      const value = state.form[name].trim();
      if (!value) return u[name];
      if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return u.emailFormat;
    }
    return '';
  }

  function showFieldError(name: string) {
    const field = $<HTMLElement>('[data-field="' + name + '"]');
    if (!field) return;
    const error = state.formErrors[name];
    const control = field.querySelector<HTMLElement>('input, textarea');
    const slot = field.querySelector<HTMLElement>('.field-error');
    const hint = field.querySelector<HTMLElement>('.field-hint');
    const describedBy = [hint && hint.id ? hint.id : '', error ? 'err-' + name : ''].filter(Boolean).join(' ');

    if (error) {
      if (control) {
        control.setAttribute('aria-invalid', 'true');
        if (describedBy) control.setAttribute('aria-describedby', describedBy);
      }
      if (slot) {
        slot.innerHTML = icon('circle-alert') + '<span>' + esc(error) + '</span>';
        slot.hidden = false;
      }
    } else {
      if (control) {
        control.setAttribute('aria-invalid', 'false');
        if (describedBy) control.setAttribute('aria-describedby', describedBy);
        else control.removeAttribute('aria-describedby');
      }
      if (slot) {
        slot.hidden = true;
        slot.textContent = '';
      }
    }
  }

  function showErrorSummary() {
    const u = t().contact;
    const summary = $<HTMLElement>('[data-error-summary]');
    if (!summary) return;
    const count = Object.keys(state.formErrors).length;
    summary.hidden = !count;
    summary.innerHTML = count
      ? icon('circle-alert') + '<span>' + esc(count === 1 ? u.summaryOne : fmt(u.summaryMany, { count })) + '</span>'
      : '';
  }

  function checkFields(names: readonly string[]): boolean {
    state.formTried = true;
    names.forEach((name) => {
      touchedFields.add(name);
      const error = validateField(name);
      if (error) state.formErrors[name] = error;
      else delete state.formErrors[name];
      showFieldError(name);
    });
    showErrorSummary();
    const invalid = names.filter((name) => Boolean(state.formErrors[name]));
    if (invalid.length) {
      const first = byId('f-' + invalid[0]);
      if (first) first.focus();
    }
    return invalid.length === 0;
  }

  async function submitForm(form: HTMLFormElement) {
    if (formSubmitting) return;
    if (!checkFields([...REQUIRED_FIELDS, 'attachments'])) return;

    const u = t().contact;
    const submitButton = $<HTMLButtonElement>('[data-contact-submit]', form);
    const submitLabel = $<HTMLElement>('[data-submit-label]', form);
    formSubmitting = true;
    if (submitButton) submitButton.disabled = true;
    if (submitLabel) submitLabel.textContent = u.sending;
    setContactStatus('pending', u.pending);
    track('contact_form_submit', { form_name: 'contact' });

    try {
      const response = await fetch(form.action || '/api/contact', {
        method: 'POST',
        body: new FormData(form),
        headers: {
          Accept: 'application/json',
        },
      });
      const result = (await response.json().catch(() => ({}))) as { ok?: boolean; message?: string };
      if (!response.ok || !result.ok) {
        throw new Error(result.message || u.error);
      }

      form.reset();
      state.form = { name: '', email: '', organization: '', subject: '', message: '', privacy: false };
      state.formErrors = {};
      state.formTried = false;
      selectedFiles = [];
      touchedFields.clear();
      [...REQUIRED_FIELDS, 'organization', 'attachments'].forEach(showFieldError);
      showErrorSummary();
      paintAttachments();
      paintDraft();
      const counter = $<HTMLElement>('[data-counter]', form);
      if (counter) counter.textContent = fmt(u.count, { n: 0, max: FIELD_LIMITS.message });

      const message = result.message || u.success;
      setContactStatus('success', message);
      announce(message);
      const statusEl = $<HTMLElement>('[data-contact-status]', form);
      if (statusEl) statusEl.focus({ preventScroll: true });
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
    copyText(mailDraft().body, button);
  }

  function clearFiles() {
    const input = $<HTMLInputElement>('[data-contact-attachments]');
    if (input) input.value = '';
    selectedFiles = [];
    delete state.formErrors.attachments;
    showFieldError('attachments');
    showErrorSummary();
    paintAttachments();
    paintDraft();
  }

  function onAttachmentsChange(input: HTMLInputElement) {
    selectedFiles = input.files ? Array.from(input.files) : [];
    const error = validateAttachmentFiles(selectedFiles, state.locale);
    if (error) state.formErrors.attachments = error;
    else delete state.formErrors.attachments;
    showFieldError('attachments');
    if (state.formTried) showErrorSummary();
    paintAttachments();
    paintDraft();
    const status = $<HTMLElement>('[data-contact-status]');
    if (status && status.dataset.state === 'error') setContactStatus('', '');
  }

  function setTopic(topic: string) {
    state.form.subject = state.form.subject === topic ? '' : topic;
    const input = byId('f-subject') as HTMLInputElement | null;
    if (input) input.value = state.form.subject;
    if ((state.formTried || touchedFields.has('subject')) && state.formErrors.subject) {
      const error = validateField('subject');
      if (error) state.formErrors.subject = error;
      else delete state.formErrors.subject;
      showFieldError('subject');
      showErrorSummary();
    }
    paintDraft();
  }

  function onFormInput(control: HTMLInputElement | HTMLTextAreaElement) {
    const name = control.name;
    if (name === 'privacy' && control instanceof HTMLInputElement) {
      state.form.privacy = control.checked;
      touchedFields.add('privacy');
      if (state.formTried || state.formErrors.privacy) {
        const error = validateField('privacy');
        if (error) state.formErrors.privacy = error;
        else delete state.formErrors.privacy;
        showFieldError('privacy');
        showErrorSummary();
      }
      return;
    }
    if (name !== 'name' && name !== 'email' && name !== 'organization' && name !== 'subject' && name !== 'message') return;
    state.form[name] = control.value;
    touchedFields.add(name);
    const counter = control.closest('.field')?.querySelector<HTMLElement>('[data-counter]');
    if (counter) counter.textContent = fmt(t().contact.count, { n: control.value.length, max: FIELD_LIMITS[name] });
    if ((state.formTried || touchedFields.has(name)) && state.formErrors[name]) {
      const error = validateField(name);
      if (error) state.formErrors[name] = error;
      else delete state.formErrors[name];
      showFieldError(name);
      showErrorSummary();
    }
    paintDraft();
  }

  function onFormBlur(control: HTMLInputElement | HTMLTextAreaElement) {
    const name = control.name;
    if ((name !== 'name' && name !== 'email' && name !== 'subject' && name !== 'message') || !touchedFields.has(name)) return;
    const prevError = state.formErrors[name] || '';
    const error = validateField(name);
    if (error) state.formErrors[name] = error;
    else delete state.formErrors[name];
    showFieldError(name);
    if (state.formTried) showErrorSummary();
    if (error && error !== prevError) {
      const label = D.contact[name];
      window.clearTimeout(blurAnnounceTimer);
      blurAnnounceTimer = window.setTimeout(() => announce(`${label}: ${error}`), 450);
    }
  }

  // ------------------------------------------------------------------ case study dialog

  function caseDialogHtml(): string {
    const u = t();
    const m = model();
    const project = m.projects[state.dialogCase];
    const labels = D.projectLabels;
    const total = m.projects.length;
    const order: readonly ProjectSectionKey[] = ['problem', 'context', 'role', 'constraints', 'approach', 'solution', 'result', 'lessons'];
    const before = readerFigure(project, 'problem', labels.sections.problem.title);
    const after = readerFigure(project, 'solution', labels.sections.solution.title);
    const compare =
      before && after
        ? `<section class="case-section reader-compare" id="rd-compare" tabindex="-1" aria-labelledby="rd-compare-title"><p class="label">${icon('scale')}<span>${esc(u.work.figure)}</span></p><h3 id="rd-compare-title">${esc(u.work.compare)}</h3><div class="compare-grid">${before}<span class="compare-arrow" aria-hidden="true">${icon('arrow-right')}</span>${after}</div></section>`
        : '';
    const inlinePhases: Partial<Record<ProjectSectionKey, V6StepId>> = { approach: 'approach', result: 'result' };
    const sections = order
      .map((key, index) => {
        const inlineStep = inlinePhases[key];
        return `<section class="case-section" id="rd-${key}" tabindex="-1" aria-labelledby="rd-${key}-title"><p class="label">${pad(index + 1)}</p><h3 id="rd-${key}-title">${esc(labels.sections[key].title)}</h3>${stepBody(project, key)}${inlineStep ? readerFigure(project, inlineStep, labels.sections[key].title) : ''}</section>`;
      })
      .join('');
    const toc =
      (compare
        ? `<li><button type="button" data-reader-target="rd-compare"><span class="toc-num" aria-hidden="true">${icon('scale')}</span>${esc(u.work.compareNav)}</button></li>`
        : '') +
      order
        .map(
          (key, index) =>
            `<li><button type="button" data-reader-target="rd-${key}"><span class="toc-num" aria-hidden="true">${pad(index + 1)}</span>${esc(labels.sections[key].nav)}</button></li>`,
        )
        .join('');
    const chips = project.technologies.map((label) => `<li class="chip">${esc(label)}</li>`).join('');
    const prev = m.projects[(state.dialogCase - 1 + total) % total];
    const next = m.projects[(state.dialogCase + 1) % total];
    return `
      <div class="reader">
        <div class="dialog-head reader-bar">
          <p class="label"><span class="eyebrow-num">${pad(state.dialogCase + 1)}</span>${pad(total)} · ${esc(labels.parent)} / ${esc(project.category)}</p>
          <div style="display:flex;align-items:center;gap:8px;">
            <a class="tool" href="${esc(projectHref(project.slug))}">${icon('arrow-up-right')}<span class="tool-label">${esc(u.work.openPage)}</span></a>
            <button type="button" class="tool tool-icon dialog-close" data-close-dialog aria-label="${esc(u.work.dialogClose)}">${icon('x')}</button>
          </div>
        </div>
        <div class="dialog-body reader-body" tabindex="0" role="region" aria-labelledby="case-dialog-title" data-reader-body>
          <div class="reader-grid">
            <aside class="reader-aside">
              <nav aria-label="${esc(u.work.contents)}">
                <p class="label">${esc(u.work.contents)}</p>
                <ol class="reader-toc">${toc}</ol>
              </nav>
              <div class="reader-meta"><p class="label">${esc(u.work.technologies)}</p><ul class="chips">${chips}</ul></div>
              <div class="reader-meta"><p class="label">${esc(u.work.confidential)}</p><p class="case-conf">${icon('lock')}<span>${esc(project.confidentialNote)}</span></p></div>
            </aside>
            <article class="reader-article">
              <header class="case-head">
                <p class="case-meta"><span class="label">${esc(project.category)}</span><span class="label">${esc(labels.status)}: ${esc(project.status)}</span></p>
                <h2 class="case-dialog-title" id="case-dialog-title">${esc(project.title)}</h2>
                <p class="lede">${esc(project.description)}</p>
              </header>
              ${compare}
              ${sections}
              <section class="case-section"><p class="label">${esc(u.work.note)}</p>${paragraphs(project.body)}</section>
              <footer class="reader-foot">
                <button type="button" class="btn btn-primary" data-action="case-cta">${esc(labels.cta)}${icon('arrow-right')}</button>
                <div class="reader-nav">
                  <button type="button" class="btn btn-quiet" data-reader-case="${prev.index}" aria-label="${esc(u.work.readerPrev)}: ${esc(prev.title)}">${icon('arrow-left')}<span>${esc(prev.title)}</span></button>
                  <button type="button" class="btn btn-quiet" data-reader-case="${next.index}" aria-label="${esc(u.work.readerNext)}: ${esc(next.title)}"><span>${esc(next.title)}</span>${icon('arrow-right')}</button>
                </div>
              </footer>
            </article>
          </div>
        </div>
      </div>`;
  }

  function openCase(index: number) {
    const project = model().projects[index];
    if (!project) return;
    if (!dom.caseDialog) {
      window.location.assign(projectHref(project.slug));
      return;
    }
    track('select_content', { content_type: 'project_case_study', item_id: projectHref(project.slug) });
    const wasOpen = dom.caseDialog.open;
    state.dialogCase = index;
    dom.caseDialog.setAttribute('aria-labelledby', 'case-dialog-title');
    dom.caseDialog.innerHTML = caseDialogHtml();
    openDialog(dom.caseDialog);
    const body = $<HTMLElement>('[data-reader-body]', dom.caseDialog);
    if (!body) return;
    body.scrollTop = 0;
    if (wasOpen) body.focus({ preventScroll: true });
  }

  function readerJump(id: string) {
    const section = byId(id);
    if (!section) return;
    section.scrollIntoView({ block: 'start', behavior: canAnimate() ? 'smooth' : 'auto' });
    section.focus({ preventScroll: true });
  }

  // ------------------------------------------------------------------ motion & conditional WebGL scene bridge

  function shouldLoadWebgl(forceByUser = false): boolean {
    if (!dom.canvas || query.get('webgl') === 'off') return false;
    if (state.motion !== 'full') return false;
    if (forceByUser || query.get('webgl') === 'on') return true;
    const conn = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
    if (conn?.saveData) return false;
    return true;
  }

  function setMotion(mode: V6Motion, options?: { fromStorage?: boolean; silent?: boolean }) {
    const opts = options || {};
    if (mode === state.motion) return;
    state.motion = mode;
    root.dataset.motion = mode;
    if (mode === 'full') root.dataset.motionOverride = 'full';
    else delete root.dataset.motionOverride;
    if (!opts.fromStorage) save(STORE.motion, mode);
    if (scene) {
      scene.setMotion(mode === 'full');
    } else if (mode === 'full' && shouldLoadWebgl(true)) {
      void initScene(true);
    }
    setupScroll();
    syncControls();
    if (!opts.silent) {
      announce(fmt(t().live.motion, { name: mode === 'full' ? t().controls.motionOn : t().controls.motionEco }));
    }
  }

  function poseFor(key: V6ChapterId): V6ScenePose | null {
    if (!sceneApi) return null;
    const pose = sceneApi.stop(key, wideQuery.matches);
    if (pose.anchor.dom) pose.anchor.el = $('[data-gl-anchor="' + pose.anchor.dom + '"]');
    return pose;
  }

  function applyPose(immediate: boolean) {
    if (!scene || !sceneApi) return;
    const key = state.chapter;
    const pose = poseFor(key);
    if (!pose) return;
    scene.setPose(pose, { immediate });
    scene.setFocusEnabled(key === 'system', immediate);
  }

  function measureLabels() {
    dom.labelWidths = dom.labels.map((label) => label.offsetWidth);
    const hint = dom.stage ? $<HTMLElement>('.stage-hint', dom.stage) : null;
    const hud = dom.stage ? $<HTMLElement>('.stage-hud', dom.stage) : null;
    const top = (hint ? hint.offsetTop + hint.offsetHeight : 34) + 22;
    const bottom = (hud ? hud.offsetHeight : 48) + 22;
    const changed = top !== dom.labelTop || bottom !== dom.labelBottom;
    dom.labelTop = top;
    dom.labelBottom = bottom;
    if (changed && scene) scene.invalidate();
  }

  const stageObserver = 'ResizeObserver' in window ? new ResizeObserver(() => measureLabels()) : null;

  function watchStage() {
    if (!stageObserver) return;
    stageObserver.disconnect();
    if (!dom.stage) return;
    $$('.stage-hint, .stage-hud', dom.stage).forEach((element) => stageObserver.observe(element));
    dom.labels.forEach((label) => stageObserver.observe(label));
  }

  function onSceneFrame(labels: V6SceneLabel[], centre: V6SceneCentre) {
    const stage = dom.stage;
    if (!stage || !stage.classList.contains('is-live')) return;
    const rect = stage.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    for (let index = 0; index < dom.labels.length; index += 1) {
      const label = labels[index];
      const element = dom.labels[index];
      const dx = label.x - centre.x;
      const dy = label.y - centre.y;
      const length = Math.hypot(dx, dy) || 1;
      const half = (dom.labelWidths[index] || 80) / 2 + 6;
      let x = label.x + (dx / length) * 30 - rect.left;
      let y = label.y + (dy / length) * 30 - rect.top;
      x = Math.max(half, Math.min(rect.width - half, x));
      y = Math.max(dom.labelTop, Math.min(rect.height - dom.labelBottom, y));
      const transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%)`;
      if (lastLabelTransforms[index] !== transform) {
        lastLabelTransforms[index] = transform;
        element.style.transform = transform;
      }
      element.classList.toggle('is-back', label.back && index !== state.domain);
    }
  }

  function onSceneStats(stats: V6SceneStats) {
    state.stats = stats;
    paintTelemetry();
  }

  function setHoverNode(index: number) {
    if (index === state.hoverNode) return;
    state.hoverNode = index;
    if (scene) scene.setHover(index);
    dom.labels.forEach((label, position) => label.classList.toggle('is-hover', position === index));
    if (dom.stage) dom.stage.classList.toggle('is-pointing', index >= 0);
  }

  function applyWebglState() {
    root.classList.toggle('no-webgl', !state.webgl);
    const note = $<HTMLElement>('[data-stage-note]');
    if (note) note.hidden = state.webgl || state.motion === 'eco';
    const hint = $<HTMLElement>('[data-stage-hint]');
    if (hint) hint.textContent = state.webgl ? t().system.hint : t().system.hintStatic;
    paintTelemetry();
    syncChapterUi();
  }

  async function initScene(forceByUser = false) {
    if (scene || sceneLoading || !dom.canvas) return;
    if (!shouldLoadWebgl(forceByUser)) {
      state.webgl = false;
      applyWebglState();
      return;
    }
    sceneLoading = true;
    try {
      const mod = await import('./v6-webgl');
      sceneApi = mod.TSScene as unknown as V6SceneModuleApi;
      if (sceneApi && sceneApi.supported()) {
        const initialPose = poseFor(state.chapter || 'intro');
        scene = sceneApi.create(dom.canvas, {
          theme: state.theme,
          motion: state.motion === 'full',
          anchor: initialPose ? initialPose.anchor : undefined,
          onFrame: onSceneFrame,
          onStats: onSceneStats,
          onContextLost: () => {
            state.webgl = false;
            applyWebglState();
          },
          onContextRestored: () => {
            state.webgl = true;
            applyWebglState();
            applyPose(true);
          },
        });
      }
    } catch {
      scene = null;
    } finally {
      sceneLoading = false;
    }
    state.webgl = Boolean(scene);
    applyWebglState();
    if (scene) {
      applyPose(true);
      scene.setPaused(Boolean(dom.caseDialog && dom.caseDialog.open));
      scene.reveal(!canAnimate());
    }
  }

  function scheduleSceneInit() {
    if (!shouldLoadWebgl(false)) {
      state.webgl = false;
      applyWebglState();
      return;
    }
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(() => {
        void initScene(false);
      }, { timeout: 180 });
    } else {
      window.requestAnimationFrame(() => {
        void initScene(false);
      });
    }
  }

  // ------------------------------------------------------------------ scroll & GSAP matchMedia choreography

  function headerOffset(): number {
    return (dom.header && dom.header.offsetHeight) || 64;
  }

  function scrollToY(y: number, immediate: boolean) {
    const top = Math.max(0, Math.round(y));
    if (lenis) lenis.scrollTo(top, { immediate, duration: 1.15, force: true });
    else window.scrollTo({ top, behavior: immediate || state.motion !== 'full' ? 'auto' : 'smooth' });
  }

  function scrollToElement(element: Element | null, options?: { immediate?: boolean; offset?: number }) {
    if (!element) return;
    const opts = options || {};
    const y = element.getBoundingClientRect().top + window.scrollY - headerOffset() - (opts.offset || 0);
    scrollToY(y, Boolean(opts.immediate) || state.motion !== 'full');
  }

  function navigateToChapter(id: V6ChapterId, options?: { focus?: boolean; immediate?: boolean }) {
    const opts = options || {};
    if (id === 'intro') {
      scrollToY(0, Boolean(opts.immediate));
    } else {
      const section = byId(id);
      if (section) scrollToElement(section, { immediate: Boolean(opts.immediate), offset: -1 });
    }
    if (opts.focus) {
      const section = byId(id);
      const title = section ? $<HTMLElement>('[data-chapter-title]', section) : null;
      if (title) title.focus({ preventScroll: true });
    }
  }

  function setChapter(id: V6ChapterId) {
    if (state.chapter === id) return;
    state.chapter = id;
    syncChapterUi();
    paintTelemetry();
    applyPose(false);
  }

  function teardownScroll() {
    if (mm) {
      mm.revert();
      mm = null;
    }
    if (lenis) {
      if (lenisTick) gsap.ticker.remove(lenisTick);
      lenis.destroy();
      lenis = null;
      lenisTick = null;
      gsap.ticker.lagSmoothing(500, 33);
    }
  }

  function setupScroll() {
    teardownScroll();
    const full = state.motion === 'full';

    if (full && Lenis) {
      lenis = new Lenis({ lerp: 0.115, wheelMultiplier: 1, anchors: false, autoRaf: false });
      lenis.on('scroll', ScrollTrigger.update);
      lenisTick = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(lenisTick);
      gsap.ticker.lagSmoothing(0);
      if (anyDialogOpen()) lenis.stop();
    }

    mm = gsap.matchMedia();
    mm.add(
      {
        all: 'all',
        finePointer: '(hover: hover) and (pointer: fine)',
      },
      (context) => {
        const finePointer = Boolean(context.conditions?.finePointer);

        ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: (self) => {
            setProgress(self.progress);
            if (scene && state.motion !== 'full') scene.invalidate();
          },
        });

        UI.chapters.forEach((id) => {
          ScrollTrigger.create({
            trigger: '#' + id,
            start: 'top 55%',
            end: 'bottom 55%',
            onToggle: (self) => {
              if (self.isActive) setChapter(id);
            },
          });
        });

        if (!full) return undefined;

        const reveal = (trigger: Element, targets: ArrayLike<Element | null>, vars?: gsap.TweenVars) => {
          const list = Array.from(targets).filter((el): el is Element => Boolean(el));
          if (!list.length) return;
          gsap.from(
            list,
            Object.assign(
              {
                y: 28,
                opacity: 0,
                duration: 0.95,
                ease: 'power3.out',
                stagger: 0.07,
                clearProps: 'opacity,transform',
                scrollTrigger: { trigger, start: 'top 86%', once: true },
              },
              vars || {},
            ),
          );
        };

        $$('.chapter:not(.chapter-intro) .chapter-head').forEach((head) => reveal(head, head.children));
        $$('[data-reveal]').forEach((block) => reveal(block, [block]));
        const stage = $('.stage-window');
        if (stage) reveal(stage, [stage, $('.stage-panel')], { y: 36, duration: 1.2, stagger: 0.12 });
        (
          [
            ['.leverage-list', '.leverage-card'],
            ['.case-tabs', '.case-tab'],
            ['.more-grid', '.more-block'],
          ] as const
        ).forEach(([parent, child]) => {
          const holder = $(parent);
          if (holder) reveal(holder, $$(child, holder), { y: 22, stagger: 0.06 });
        });
        const caseStage = $('.case-stage');
        if (caseStage) reveal(caseStage, [caseStage], { y: 40, duration: 1.1 });
        $$('.station').forEach((station) => reveal(station, [station], { y: 30 }));

        $$('[data-mask]').forEach((figure) => {
          const frame = $('.plate-frame', figure);
          const image = $('.plate-img', figure);
          const trigger = { trigger: figure, start: 'top 84%', once: true };
          if (frame) {
            gsap.fromTo(
              frame,
              { clipPath: 'inset(100% 0% 0% 0%)' },
              { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.out', clearProps: 'clipPath', scrollTrigger: trigger },
            );
          }
          if (image) {
            gsap.fromTo(image, { scale: 1.3 }, { scale: 1.1, duration: 1.8, ease: 'expo.out', scrollTrigger: trigger });
            gsap.fromTo(
              image,
              { yPercent: -4 },
              { yPercent: 4, ease: 'none', scrollTrigger: { trigger: figure, start: 'top bottom', end: 'bottom top', scrub: 0.6 } },
            );
          }
          const cap = $('.plate-cap', figure);
          if (cap) gsap.from(cap, { opacity: 0, duration: 0.8, delay: 0.5, scrollTrigger: trigger });
        });

        const heroImage = $('.hero-plate .plate-img');
        if (heroImage) {
          gsap.fromTo(
            heroImage,
            { yPercent: -3 },
            { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.chapter-intro', start: 'top top', end: 'bottom top', scrub: 0.6 } },
          );
        }

        const cleanups: Array<() => void> = [];
        if (finePointer) {
          $$<HTMLElement>('[data-magnetic]').forEach((button) => {
            const xTo = gsap.quickTo(button, 'x', { duration: 0.5, ease: 'power3.out' });
            const yTo = gsap.quickTo(button, 'y', { duration: 0.5, ease: 'power3.out' });
            const move = (event: PointerEvent) => {
              const rect = button.getBoundingClientRect();
              xTo((event.clientX - (rect.left + rect.width / 2)) * 0.26);
              yTo((event.clientY - (rect.top + rect.height / 2)) * 0.38);
            };
            const leave = () => {
              xTo(0);
              yTo(0);
            };
            button.addEventListener('pointermove', move);
            button.addEventListener('pointerleave', leave);
            cleanups.push(() => {
              button.removeEventListener('pointermove', move);
              button.removeEventListener('pointerleave', leave);
            });
          });
        }

        return () => cleanups.forEach((cleanup) => cleanup());
      },
    );

    setProgress(ScrollTrigger.maxScroll(window) > 0 ? window.scrollY / ScrollTrigger.maxScroll(window) : 0);
  }

  function playEntrance() {
    if (entranceDone) return;
    entranceDone = true;
    if (!canAnimate()) {
      if (scene) scene.reveal(true);
      return;
    }
    if (scene) scene.reveal(false);
    gsap
      .timeline({ defaults: { ease: 'expo.out' } })
      .from('.site-header', { opacity: 0, y: -14, duration: 1, clearProps: 'opacity,transform' }, 0.1)
      .from('.chapter-intro .eyebrow', { opacity: 0, x: -18, duration: 0.9, clearProps: 'opacity,transform' }, 0.1)
      .from('.hero-title .wi', { yPercent: 120, duration: 1.3, stagger: 0.032, clearProps: 'transform' }, 0.15)
      .from('.hero-intro, .hero-actions, .hero-facts', { opacity: 0, y: 24, duration: 1.05, stagger: 0.09, clearProps: 'opacity,transform' }, 0.6)
      .fromTo('.hero-plate .plate-frame', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, clearProps: 'clipPath' }, 0.6)
      .fromTo('.hero-plate .plate-img', { scale: 1.32 }, { scale: 1.1, duration: 2 }, 0.6)
      .from('.hero-plate .plate-cap, .scroll-cue', { opacity: 0, duration: 0.9, clearProps: 'opacity' }, 1.3);
  }

  function isChapterId(value: string): value is V6ChapterId {
    return (UI.chapters as readonly string[]).includes(value);
  }

  function handleInitialHash() {
    if (!window.location.hash) return;
    const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0].replace(/\/+$/, '');
    if (!raw || raw === 'intro') return;
    const target = byId(raw);
    if (target) {
      scrollToElement(target, { immediate: true, offset: raw.startsWith('station-') ? 24 : -1 });
      if (isChapterId(raw)) {
        state.chapter = raw;
        syncChapterUi();
      }
    }
  }

  // ------------------------------------------------------------------ connect chrome hooks

  hooks.onThemeChange = (theme) => {
    if (scene) scene.setTheme(theme, state.motion !== 'full');
  };
  hooks.onMotionToggle = (nextMode, opts) => setMotion(nextMode, opts);
  hooks.onDialogChange = (anyOpen, caseOpen) => {
    if (lenis) {
      if (anyOpen) lenis.stop();
      else lenis.start();
    }
    if (scene) scene.setPaused(caseOpen);
  };
  hooks.onNavigateChapter = navigateToChapter;
  hooks.onOpenCase = openCase;
  hooks.onSelectDomain = selectDomain;
  hooks.onGotoStation = gotoStation;
  hooks.onGotoBackground = gotoBackground;
  hooks.onScrollTop = () => scrollToY(0, false);
  hooks.onPaintTelemetry = paintTelemetry;

  // ------------------------------------------------------------------ home events

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const brand = target.closest('[data-brand-link]');
    if (brand) {
      event.preventDefault();
      closeDialog(brand.closest('dialog'));
      navigateToChapter('intro', { focus: true });
      return;
    }

    const hashLink = target.closest<HTMLAnchorElement>('a[href^="#"]');
    if (hashLink) {
      const raw = (hashLink.getAttribute('href') || '').replace(/^#\/?/, '');
      if (raw && (isChapterId(raw) || byId(raw))) {
        event.preventDefault();
        closeDialog(hashLink.closest('dialog'));
        if (isChapterId(raw)) {
          navigateToChapter(raw, { focus: true });
        } else {
          const el = byId(raw);
          if (el) {
            scrollToElement(el, { offset: 24 });
            el.focus({ preventScroll: true });
          }
        }
        return;
      }
    }

    const control = target.closest<HTMLButtonElement>('button');
    if (control) {
      const data = control.dataset;
      if (data.action === 'print') {
        track('view_cv', { link_text: 'print_cv' });
        window.print();
      } else if (data.action === 'copy-email') {
        track('contact_email_click', { link_text: 'copy_email' });
        copyText(D.site.email, control);
      } else if (data.action === 'copy-draft') copyDraft(control);
      else if (data.action === 'clear-files') clearFiles();
      else if (data.action === 'case-cta') {
        closeDialog(dom.caseDialog);
        navigateToChapter('contact', { focus: true });
      } else if (data.domain != null) selectDomain(Number(data.domain));
      else if (data.pickDomain != null) selectDomain(Number(data.pickDomain), { focusTab: true });
      else if (data.node != null) {
        const index = Number(data.node);
        selectDomain(index === state.domain ? -1 : index);
      } else if (data.case != null) setCase(Number(data.case));
      else if (data.step != null) setStep(Number(data.step));
      else if (data.flip) {
        const index = (UI.steps as readonly string[]).indexOf(data.flip);
        if (index >= 0) setStep(index, { announce: true });
      } else if (data.stepDir != null) {
        const direction = Number(data.stepDir);
        setStep(state.stepIndex + direction, { direction, announce: true });
      } else if (data.caseTech != null) setCaseTech(data.caseTech);
      else if (data.openCase != null) openCase(Number(data.openCase));
      else if (data.gotoStation) gotoStation(data.gotoStation);
      else if (data.traceDomain != null) {
        state.careerDomain = -1;
        setCareerDomain(Number(data.traceDomain));
        const careerDisclosure = $<HTMLDetailsElement>('[data-career-filter-disclosure]');
        if (careerDisclosure) careerDisclosure.open = true;
        navigateToChapter('career', { focus: true });
      } else if (data.careerDomain != null) {
        const index = Number(data.careerDomain);
        if (index < 0) {
          state.careerDomain = -1;
          state.careerTech = '';
          paintCareer();
        } else setCareerDomain(index);
      } else if (data.careerTech != null) setCareerTech(data.careerTech, data.label || data.careerTech);
      else if (data.careerClear != null) {
        state.careerDomain = -1;
        state.careerTech = '';
        paintCareer();
        const all = $<HTMLElement>('[data-career-domain="-1"]');
        if (all) all.focus({ preventScroll: true });
      } else if (data.tech != null) setCareerTech(data.tech, data.label || data.tech);
      else if (data.toggleStation) toggleStation(data.toggleStation);
      else if (data.topic != null) setTopic(data.topic);
      else if (data.readerTarget) readerJump(data.readerTarget);
      else if (data.readerCase != null) openCase(Number(data.readerCase));
      return;
    }

    if (scene && target.closest('[data-stage]')) {
      const index = scene.pick(event.clientX, event.clientY);
      if (index >= 0) selectDomain(index === state.domain ? -1 : index);
    }
  });

  document.addEventListener('pointermove', (event) => {
    if (!scene || event.pointerType === 'touch') return;
    const target = event.target instanceof Element ? event.target : null;
    const label = target ? target.closest<HTMLElement>('[data-node]') : null;
    if (label) {
      setHoverNode(Number(label.dataset.node));
      return;
    }
    if (!target || !target.closest('[data-stage]') || target.closest('.stage-hud')) {
      setHoverNode(-1);
      return;
    }
    if (pickFrame) return;
    const x = event.clientX;
    const y = event.clientY;
    pickFrame = window.requestAnimationFrame(() => {
      pickFrame = 0;
      if (scene) setHoverNode(scene.pick(x, y));
    });
  });

  function linkTech(event: Event, on: boolean) {
    const target = event.target instanceof Element ? event.target : null;
    const chip = target ? target.closest<HTMLElement>('#career [data-tech]') : null;
    const next = on && chip ? chip.dataset.tech || '' : '';
    if (!chip && on) return;
    if (next === state.hoverTech) return;
    state.hoverTech = next;
    paintCareerLinks();
  }
  document.addEventListener('pointerover', (event) => linkTech(event, true));
  document.addEventListener('pointerover', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const panel = target && event.pointerType !== 'touch' ? target.closest('[data-step-panel]') : null;
    const hit = panel && target ? target.closest('[data-part], [data-part-ref]') : null;
    const next = hit ? hit.getAttribute('data-part') || hit.getAttribute('data-part-ref') || '' : '';
    if (next === litPart) return;
    litPart = next;
    lightPart(panel || $('[data-step-panel]'), next);
  });
  document.addEventListener('pointerout', (event) => {
    if (event.target instanceof Element && event.target.closest('#career [data-tech]')) linkTech(event, false);
  });
  document.addEventListener('focusin', (event) => linkTech(event, true));
  document.addEventListener('focusout', (event) => {
    if (event.target instanceof Element && event.target.closest('#career [data-tech]')) linkTech(event, false);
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
    if (target.matches('[data-contact-attachments]')) {
      onAttachmentsChange(target);
    } else if (target.name === 'privacy' && target.closest('[data-contact-form]')) {
      onFormInput(target);
    }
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

  document.addEventListener(
    'toggle',
    (event) => {
      if (event.target instanceof HTMLDetailsElement && event.target.classList.contains('filter-disclosure')) {
        ScrollTrigger.refresh();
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

  function tabKey(event: KeyboardEvent, tab: HTMLElement): boolean {
    const list = tab.closest('[role="tablist"]');
    if (!list) return false;
    const tabs = $$<HTMLButtonElement>('[role="tab"]', list).filter((item) => !item.disabled);
    const index = tabs.indexOf(tab as HTMLButtonElement);
    let next = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    if (next < 0) return false;
    event.preventDefault();
    tabs[next].focus({ preventScroll: false });
    tabs[next].click();
    return true;
  }

  document.addEventListener('keydown', (event) => {
    if (dom.palette && dom.palette.open) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target || event.ctrlKey || event.metaKey || event.altKey) return;
    const tab = target.closest<HTMLElement>('[role="tab"]');
    if (tab && tabKey(event, tab)) return;
    if (target.closest('[data-case-stage]') && !target.closest('input, textarea, [role="tab"]')) {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        const flipBtn = target.closest<HTMLButtonElement>('[data-flip]');
        if (flipBtn && flipBtn.parentElement) {
          event.preventDefault();
          const flips = $$<HTMLButtonElement>('[data-flip]', flipBtn.parentElement);
          const nextFlip = flips[(flips.indexOf(flipBtn) + (event.key === 'ArrowRight' ? 1 : -1) + flips.length) % flips.length];
          if (nextFlip) {
            nextFlip.focus({ preventScroll: true });
            nextFlip.click();
          }
          return;
        }
        event.preventDefault();
        const direction = event.key === 'ArrowRight' ? 1 : -1;
        setStep(state.stepIndex + direction, { direction, announce: true });
      }
      return;
    }
    const inStage = Boolean(target.closest('.stage'));
    const unfocused = target === document.body || target === dom.main;
    const onBody = unfocused && state.chapter === 'system';
    if (event.key === 'Escape' && state.domain >= 0 && !anyDialogOpen() && (inStage || onBody)) {
      selectDomain(-1, { focusTab: inStage });
    }
  });

  window.addEventListener('hashchange', handleInitialHash);

  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      measureLabels();
      applyPose(true);
    }, 160);
  });

  reducedMotion.addEventListener?.('change', (event) => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(STORE.motion);
    } catch {
      saved = null;
    }
    if (saved) return;
    setMotion(event.matches ? 'eco' : 'full', { fromStorage: true, silent: true });
  });

  window.addEventListener('beforeprint', () => {
    titleBeforePrint = document.title;
    document.title = `${D.site.name} – ${t().print.page}`;
  });
  window.addEventListener('afterprint', () => {
    if (titleBeforePrint) document.title = titleBeforePrint;
  });

  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return;
    window.clearTimeout(resizeTimer);
    window.clearTimeout(blurAnnounceTimer);
    if (pickFrame) {
      window.cancelAnimationFrame(pickFrame);
      pickFrame = 0;
    }
    if (stageObserver) stageObserver.disconnect();
    teardownScroll();
    if (scene) {
      scene.dispose();
      scene = null;
    }
  });

  // ------------------------------------------------------------------ boot home (preserve SSR Act 01 #intro!)

  if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  if (dom.rail) dom.rail.innerHTML = renderRail();
  if (dom.homeDynamic) {
    dom.homeDynamic.innerHTML = renderSystem() + renderWork() + renderCareer() + renderContact();
  }
  if (dom.print) dom.print.innerHTML = renderPrint();

  dom.stage = $<HTMLElement>('[data-stage]');
  dom.labels = $$<HTMLElement>('[data-node]');
  measureLabels();
  watchStage();

  paintDomain(false);
  paintCaseTabs();
  paintCaseShell();
  paintStepTabs();
  paintStepPanel();
  paintCareer();
  paintContact();
  applyWebglState();
  syncControls();
  setupScroll();
  handleInitialHash();
  playEntrance();
  scheduleSceneInit();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      measureLabels();
      ScrollTrigger.refresh();
      if (scene) scene.invalidate();
    });
  }
}
