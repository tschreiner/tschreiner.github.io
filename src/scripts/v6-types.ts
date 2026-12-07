import type { Locale } from '../lib/i18n';
import type { V6ChromePayload, V6ClientPayload, V6HomePayload } from '../lib/v6-data';
import type { V6_CHAPTERS, V6_DOMAINS, V6_STEP_ICONS, V6_STEPS, V6_UI, V6UiCopy } from '../lib/v6-ui';

export type V6ChapterId = (typeof V6_CHAPTERS)[number];
export type V6StepId = (typeof V6_STEPS)[number];
export type V6Theme = 'dark' | 'light';
export type V6Motion = 'full' | 'eco';

export interface V6SceneStats {
  api: string;
  calls: number;
  points: number;
  lines: number;
  triangles: number;
  fps: number;
  dpr: number;
  live: boolean;
  forced: boolean;
}

export interface V6SceneLabel {
  x: number;
  y: number;
  visible: boolean;
  back: boolean;
}

export interface V6SceneCentre {
  x: number;
  y: number;
  size: number;
  ready: boolean;
}

export interface V6SceneAnchor {
  dom?: string;
  el?: Element | null;
  fx?: number;
  fy?: number;
  fs?: number;
  pad?: number;
}

export interface V6ScenePose {
  anchor: V6SceneAnchor;
  az?: number;
  pol?: number;
  zoom?: number;
  dim?: number;
  glow?: number;
  osc?: number;
}

export interface V6SceneInstance {
  setTheme(theme: V6Theme, immediate?: boolean): void;
  setMotion(on: boolean): void;
  reveal(immediate?: boolean): void;
  setPose(pose: V6ScenePose, opts?: { immediate?: boolean; duration?: number }): void;
  rebindAnchor(el: Element | null): void;
  select(index: number | null, opts?: { immediate?: boolean }): void;
  setFocusEnabled(enabled: boolean, immediate?: boolean): void;
  setHover(index: number | null): void;
  setHighlight(indices: number[] | null): void;
  setPaused(paused: boolean): void;
  pick(clientX: number, clientY: number): number;
  invalidate(): void;
  resize(): void;
  start(): void;
  stop(): void;
  dispose(): void;
  isRunning(): boolean;
  nodeCount: number;
}

export interface V6FormState {
  name: string;
  email: string;
  organization: string;
  subject: string;
  message: string;
  privacy: boolean;
}

export interface V6RuntimeState {
  locale: Locale;
  theme: V6Theme;
  motion: V6Motion;
  chapter: V6ChapterId;
  domain: number;
  hoverNode: number;
  caseIndex: number;
  stepIndex: number;
  caseTech: string;
  dialogCase: number;
  careerDomain: number;
  careerTech: string;
  careerTechLabel: string;
  hoverTech: string;
  expanded: Record<string, boolean>;
  form: V6FormState;
  formErrors: Record<string, string>;
  formTried: boolean;
  paletteQuery: string;
  paletteActive: number;
  webgl: boolean;
  stats: V6SceneStats | null;
}

export interface V6DomRefs {
  header: HTMLElement | null;
  rail: HTMLElement | null;
  footer: HTMLElement | null;
  print: HTMLElement | null;
  progress: HTMLElement | null;
  live: HTMLElement | null;
  main: HTMLElement | null;
  homeView: HTMLElement | null;
  homeDynamic: HTMLElement | null;
  canvas: HTMLCanvasElement | null;
  menu: HTMLDialogElement | null;
  palette: HTMLDialogElement | null;
  caseDialog: HTMLDialogElement | null;
  stage: HTMLElement | null;
  labels: HTMLElement[];
  labelWidths: number[];
  labelTop: number;
  labelBottom: number;
}

export interface V6ChromeHooks {
  onThemeChange: ((theme: V6Theme) => void) | null;
  onMotionToggle: ((nextMode: V6Motion, opts?: { fromStorage?: boolean; silent?: boolean }) => void) | null;
  onDialogChange: ((anyOpen: boolean, caseOpen: boolean) => void) | null;
  onNavigateChapter: ((id: V6ChapterId, opts?: { focus?: boolean; immediate?: boolean }) => void) | null;
  onOpenCase: ((index: number) => void) | null;
  onSelectDomain: ((index: number, opts?: { focusTab?: boolean }) => void) | null;
  onGotoStation: ((key: string) => void) | null;
  onGotoBackground: (() => void) | null;
  onScrollTop: (() => void) | null;
  onPaintTelemetry: (() => void) | null;
}

export interface V6UiBundle {
  domains: typeof V6_DOMAINS;
  chapters: typeof V6_CHAPTERS;
  steps: typeof V6_STEPS;
  stepIcons: typeof V6_STEP_ICONS;
  de: typeof V6_UI.de;
  en: typeof V6_UI.en;
}

export interface V6ChromeBridge {
  D: V6HomePayload;
  root: HTMLElement;
  isHome: boolean;
  query: URLSearchParams;
  UI: V6UiBundle;
  STORE: { readonly theme: string; readonly locale: string; readonly motion: string };
  reducedMotion: MediaQueryList;
  wideQuery: MediaQueryList;
  state: V6RuntimeState;
  dom: V6DomRefs;
  hooks: V6ChromeHooks;
  $<T extends Element = HTMLElement>(selector: string, scope?: ParentNode | null): T | null;
  $$<T extends Element = HTMLElement>(selector: string, scope?: ParentNode | null): T[];
  byId(id: string): HTMLElement | null;
  pad(n: number): string;
  t(): V6UiCopy;
  track(name: string, params?: Record<string, string | number | boolean>): void;
  homeBase(loc?: Locale): string;
  chapterHref(id: V6ChapterId): string;
  legalHref(kind: 'impressum' | 'datenschutz'): string;
  projectHref(slug: string): string;
  esc(value: unknown): string;
  fmt(template: string, vars?: Record<string, string | number>): string;
  icon(name: string, className?: string): string;
  save(key: string, value: string): void;
  announce(message: string): void;
  profileLinks(): string;
  motionButton(scope: string, extra?: string): string;
  copyText(text: string, button: HTMLElement | null): void;
  openDialog(dialog: HTMLDialogElement | null): void;
  closeDialog(dialog: HTMLDialogElement | null): void;
  anyDialogOpen(): boolean;
  syncControls(): void;
  setProgress(progress: number): void;
}

export type { V6ChromePayload, V6ClientPayload, V6HomePayload };
