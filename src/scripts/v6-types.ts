import type { Locale } from '../lib/i18n';
import type { V6ChromePayload, V6ClientPayload, V6HomePayload } from '../lib/v6-data';
import type { V6_CHAPTERS, V6UiCopy } from '../lib/v6-ui';

export type V6ChapterId = (typeof V6_CHAPTERS)[number];
export type V6Theme = 'dark' | 'light';
export type V6Reading = 'full' | 'brief';

export type { V6ChromePayload, V6ClientPayload, V6HomePayload };

/** Hooks the home enhancement layer registers so palette, menu and chrome controls reach into the page. */
export interface V6ChromeHooks {
  onThemeChange: ((theme: V6Theme) => void) | null;
  onReadingChange: ((reading: V6Reading) => void) | null;
  onNavigateChapter: ((id: V6ChapterId) => void) | null;
  onOpenCase: ((index: number) => void) | null;
  onSelectDomain: ((index: number) => void) | null;
  onGotoStation: ((key: string) => void) | null;
  onGotoBackground: (() => void) | null;
}

export interface V6ChromeBridge {
  D: V6HomePayload;
  locale: Locale;
  reducedMotion: MediaQueryList;
  hooks: V6ChromeHooks;
  t: () => V6UiCopy;
  track: (name: string, params?: Record<string, string | number | boolean>) => void;
  esc: (value: unknown) => string;
  fmt: (template: string, vars?: Record<string, string | number>) => string;
  icon: (name: string, className?: string) => string;
  announce: (message: string) => void;
  copyText: (text: string, button: HTMLElement | null) => void;
  getReading: () => V6Reading;
  setReading: (reading: V6Reading) => void;
}
