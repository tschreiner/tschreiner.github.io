export const locales = ['de', 'en'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'de';
export const localeStorageKey = 'ts_locale';

export const localeMeta: Record<Locale, { lang: string; ogLocale: string; label: string; languageName: string }> = {
  de: {
    lang: 'de',
    ogLocale: 'de_DE',
    label: 'DE',
    languageName: 'Deutsch',
  },
  en: {
    lang: 'en',
    ogLocale: 'en_US',
    label: 'EN',
    languageName: 'English',
  },
};

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}

export function getLocaleFromPath(pathname: string): Locale {
  return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'de';
}

export function stripLocaleFromPath(pathname: string) {
  if (pathname === '/en') return '/';
  if (pathname.startsWith('/en/')) return pathname.slice(3);
  return pathname || '/';
}

export function withLocalePath(locale: Locale, pathname: string) {
  const normalizedPath = pathname === '' ? '/' : pathname;

  if (locale === 'de') {
    return normalizedPath;
  }

  if (normalizedPath === '/') {
    return '/en/';
  }

  return `/en${normalizedPath}`;
}

// Routes whose slug differs per locale. Keys are locale-neutral identifiers.
const localizedRoutes: Record<string, Record<Locale, string>> = {
  contactSent: { de: '/kontakt/gesendet/', en: '/en/contact/sent/' },
  contactError: { de: '/kontakt/fehler/', en: '/en/contact/error/' },
};

const withTrailingSlash = (pathname: string) => (pathname.endsWith('/') ? pathname : `${pathname}/`);

function findLocalizedRoute(pathname: string) {
  const normalizedPath = withTrailingSlash(pathname);
  return Object.values(localizedRoutes).find((paths) => locales.some((locale) => paths[locale] === normalizedPath));
}

// 404 pages have no counterpart in the other language, so switching leads to that language's home page.
function isNotFoundPath(pathname: string) {
  return /^(\/en)?\/404(\.html|\/)?$/.test(pathname);
}

export function switchLocalePath(pathname: string, locale: Locale) {
  if (isNotFoundPath(pathname)) {
    return withLocalePath(locale, '/');
  }

  const localizedRoute = findLocalizedRoute(pathname);
  if (localizedRoute) {
    return localizedRoute[locale];
  }

  return withLocalePath(locale, stripLocaleFromPath(pathname));
}

export function alternateLocale(locale: Locale): Locale {
  return locale === 'de' ? 'en' : 'de';
}
