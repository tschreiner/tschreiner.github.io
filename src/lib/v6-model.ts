/*
 * v6-model.ts — Derived, single-locale view model for the Leitstand home page.
 *
 * Runs at build time only. Links between domains, stations and case studies are derived from
 * identical technology tags (normalised through techAliases), never assigned by hand.
 */
import type { Locale } from './i18n';
import type { V6Dataset } from './v6-data';
import { V6_CASE_SHORT, V6_DOMAINS, V6_START_DOMAIN } from './v6-ui';

export interface V6Link {
  key: string;
  shared: string[];
}

export interface V6ModelCluster {
  index: number;
  id: string;
  short: string;
  title: string;
  description: string;
  note: string;
  items: readonly string[];
  keys: string[];
  stations: V6Link[];
  cases: V6Link[];
}

export interface V6ModelStation {
  key: string;
  current: boolean;
  startDate: string;
  endDate: string | null;
  period: string;
  short: string;
  keys: string[];
  /** Percent offsets on the timeline (0–100). */
  from: number;
  span: number;
}

export interface V6Model {
  clusters: V6ModelCluster[];
  startDomain: number;
  stations: V6ModelStation[];
  caseShort: string[];
  ticks: Array<{ year: number; at: number; odd: boolean }>;
  firstYear: number;
  recurringTech: Array<{ key: string; label: string; count: number }>;
}

export function techKeyOf(aliases: Record<string, string>, label: string): string {
  const key = label.trim().toLowerCase();
  return aliases[key] || key;
}

const monthIndex = (value: string): number => {
  const [year, month] = value.split('-').map(Number);
  return year * 12 + month - 1;
};

const monthYear = (value: string): string => {
  const [year, month] = value.split('-');
  return `${month}.${year}`;
};

/** Short company name for canvas labels: legal suffixes dropped. */
const shortCompany = (company: string): string =>
  company
    .replace(/\s+\(haftungsbeschränkt\)$/u, '')
    .replace(/\s+(GmbH|UG|Internet GmbH)$/u, '')
    .replace(/\s+Technology Solutions$/u, '')
    .replace(/\s+Internet$/u, '');

export function buildV6Model(data: V6Dataset, locale: Locale, now: Date = new Date()): V6Model {
  const aliases: Record<string, string> = { ...data.techAliases };
  const techKey = (label: string) => techKeyOf(aliases, label);
  const present = locale === 'en' ? 'present' : 'heute';

  const end = now.getFullYear() * 12 + now.getMonth() + 1;
  const start = Math.min(...data.experience.map((station) => monthIndex(station.startDate)));
  const total = Math.max(end - start, 1);

  const stations: V6ModelStation[] = data.experience.map((station) => {
    const from = monthIndex(station.startDate);
    const to = station.endDate ? monthIndex(station.endDate) + 1 : end;
    return {
      key: station.key,
      current: station.current,
      startDate: station.startDate,
      endDate: station.endDate,
      period: `${monthYear(station.startDate)} – ${station.endDate ? monthYear(station.endDate) : present}`,
      short: shortCompany(station[locale].company),
      keys: station[locale].technologies.map(techKey),
      from: ((from - start) / total) * 100,
      span: ((to - from) / total) * 100,
    };
  });

  const sharedLabels = (clusterKeys: string[], technologies: readonly string[]) =>
    technologies.filter((label) => clusterKeys.includes(techKey(label)));

  const clusters: V6ModelCluster[] = data.skillClusters[locale].map((cluster, index) => {
    const keys = cluster.items.map(techKey);
    return {
      index,
      id: V6_DOMAINS[index]?.id ?? `domain-${index}`,
      short: V6_DOMAINS[index]?.short ?? cluster.title,
      title: cluster.title,
      description: cluster.description,
      note: cluster.note,
      items: cluster.items,
      keys,
      stations: data.experience
        .map((station) => ({ key: station.key, shared: sharedLabels(keys, station[locale].technologies) }))
        .filter((link) => link.shared.length > 0),
      cases: data.projects
        .map((project) => ({ key: project.key, shared: sharedLabels(keys, project[locale].technologies) }))
        .filter((link) => link.shared.length > 0),
    };
  });

  // Recurring technologies: tags (normalised) that appear in at least two stations.
  const tally = new Map<string, { key: string; label: string; count: number }>();
  data.experience.forEach((station) => {
    const seen = new Set<string>();
    station[locale].technologies.forEach((label) => {
      const key = techKey(label);
      const row = tally.get(key) ?? { key, label, count: 0 };
      if (label.toLowerCase() === key) row.label = label;
      if (!seen.has(key)) row.count += 1;
      seen.add(key);
      tally.set(key, row);
    });
  });
  const recurringTech = [...tally.values()]
    .filter((row) => row.count >= 2)
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  const firstYear = Math.floor(start / 12);
  const ticks: V6Model['ticks'] = [];
  for (let year = firstYear + 1; year * 12 < end; year += 1) {
    ticks.push({ year, at: ((year * 12 - start) / total) * 100, odd: year % 2 === 1 });
  }

  const startDomain = Math.max(
    0,
    V6_DOMAINS.findIndex((domain) => domain.id === V6_START_DOMAIN),
  );

  return {
    clusters,
    startDomain,
    stations,
    caseShort: data.projects.map((project) => V6_CASE_SHORT[locale][project.key] ?? project[locale].title),
    ticks,
    firstYear,
    recurringTech,
  };
}
