import { getCollection } from 'astro:content';
import { byExperienceDateDesc } from './content';
import type { Locale } from './i18n';
import { getSite } from './site';

export interface V6Logo {
  src: string;
  alt: string;
  tone: 'auto' | 'invert-dark' | 'invert-light' | 'bright-dark';
  w: number;
  h: number;
}

export interface V6ProjectLocale {
  title: string;
  category: string;
  status: string;
  technologies: string[];
  lessons: string[];
  description: string;
  problem: string;
  context: string;
  role: string;
  constraints: string[];
  approach: string[];
  solution: string;
  result: string;
  impact: string;
  confidentialNote: string;
  body: string[];
}

export interface V6Project {
  key: string;
  slug: string;
  de: V6ProjectLocale;
  en: V6ProjectLocale;
}

export interface V6ExperienceLocale {
  role: string;
  company: string;
  location: string;
  summary: string;
  highlights: string[];
  technologies: string[];
}

export interface V6Experience {
  key: string;
  startDate: string;
  endDate: string | null;
  current: boolean;
  logo: V6Logo;
  de: V6ExperienceLocale;
  en: V6ExperienceLocale;
}

const PROJECT_ORDER = [
  'network-source-of-truth-idoit',
  'network-automation-ansible',
  'virtual-network-lab',
];

const EXPERIENCE_LOGOS: Record<string, V6Logo> = {
  'eos-devops': { src: 'eos-technology-solutions.svg', alt: 'EOS Logo', tone: 'auto', w: 120, h: 48 },
  'wunschgutschein-it': { src: 'wunschgutschein.png', alt: 'Wunschgutschein Logo', tone: 'auto', w: 48, h: 48 },
  'hammelsprung-automation': { src: 'hammelsprung.png', alt: 'HAMMELSPRUNG Logo', tone: 'invert-light', w: 120, h: 12 },
  'maxconvert-founder': { src: 'maxconvert.svg', alt: 'maxconvert Logo', tone: 'invert-dark', w: 132, h: 40 },
  'myboom-developer': { src: 'myboom.png', alt: 'MYBOOM Logo', tone: 'bright-dark', w: 120, h: 20 },
};

const STATIC_COPY = {
  techAliases: {
    'rest apis': 'rest',
    almalinux: 'linux',
  },
  images: {
    hero: { src: '/images/tedd-schreiner-hero.jpg', w: 1600, h: 1600 },
    profile: { src: '/images/profile.jpg', w: 1200, h: 1223 },
    drk: { src: '/images/drk-engagement.jpg', w: 1122, h: 1402 },
    logos: '/images/logos/',
  },
  skillClusters: {
    de: [
      {
        title: 'AWS Cloud & Infrastructure',
        description: 'AWS-Infrastruktur, Linux, Container und belastbare Plattformgrundlagen im Betrieb.',
        note: 'Ich betreibe Linux-Systeme und automatisiere sie heute mit AlmaLinux, Foreman und Ansible. AWS-Umgebungen habe ich als Gründer und für Webprojekte administriert; mit Containern arbeite ich seit den Development- und Staging-Umgebungen mit Vagrant und Docker.',
        items: ['AWS', 'Linux', 'Docker', 'Kubernetes', 'Cloud Infrastructure', 'Infrastructure Operations'],
      },
      {
        title: 'CI/CD & Deployment Automation',
        description: 'Build-, Test- und Release-Pipelines mit prüfbaren Abläufen und klarer Übergabe.',
        note: 'Ich baue Deployment-Abläufe, in denen jeder Schritt prüfbar bleibt: von Development über Staging bis Produktion, mit Git, Ansible und Docker. Für Pipelines arbeite ich mit GitHub Actions, GitLab CI und Jenkins.',
        items: ['GitHub Actions', 'GitLab CI', 'Jenkins', 'Git', 'Deployment Automation', 'Release Workflows'],
      },
      {
        title: 'Automation & ITSM Workflows',
        description: 'Skript- und API-gestützte Prozessautomation zwischen Betrieb, ITSM und Engineering.',
        note: 'Ich automatisiere Abläufe zwischen Betrieb, ITSM und Engineering. Bei Wunschgutschein waren das ITSM-Prozesse mit Jira Service Management, PowerShell und CI-Workflows, bei HAMMELSPRUNG Kampagnenauswertungen mit Python und APIs.',
        items: ['Ansible', 'Python', 'PowerShell', 'Jira Service Management', 'REST APIs', 'Workflow Automation'],
      },
      {
        title: 'Network Automation & NSoT',
        description: 'Strukturierte Netzwerkdaten, REST-Schnittstellen und prüfbare Netzautomation.',
        note: 'Ich automatisiere Netzwerkbetrieb mit Ansible und REST und pflege mit i-doit eine Network Source of Truth als Datenbasis dafür. Annahmen prüfe ich vorab in einem virtuellen Lab mit EVE-NG und GNS3; die Grundlagen mit NetBox und NAPALM habe ich bei Wunschgutschein gelegt.',
        items: ['Ansible', 'i-doit', 'NetBox', 'NSoT', 'REST APIs', 'Network Automation'],
      },
      {
        title: 'AI-assisted Engineering',
        description: 'AI-gestützte Entwicklung, technische Analyse und automatisierte Workflows.',
        note: 'Ich setze AI-Werkzeuge in Entwicklung, technischer Analyse und Code Review ein und baue daraus automatisierte Workflows und Developer Tooling.',
        items: ['AI-assisted Development', 'AI Workflows', 'Code Review', 'Automation', 'Developer Tooling'],
      },
    ],
    en: [
      {
        title: 'AWS Cloud & Infrastructure',
        description: 'AWS infrastructure, Linux, containers and dependable platform foundations in operations.',
        note: 'I run Linux systems and automate them today with AlmaLinux, Foreman and Ansible. I administered AWS environments as a founder and for web projects; I have worked with containers since the development and staging environments built on Vagrant and Docker.',
        items: ['AWS', 'Linux', 'Docker', 'Kubernetes', 'Cloud Infrastructure', 'Infrastructure Operations'],
      },
      {
        title: 'CI/CD & Deployment Automation',
        description: 'Build, test and release pipelines with verifiable flows and clean handoffs.',
        note: 'I build deployment workflows in which every step stays verifiable: from development through staging to production, with Git, Ansible and Docker. For pipelines I work with GitHub Actions, GitLab CI and Jenkins.',
        items: ['GitHub Actions', 'GitLab CI', 'Jenkins', 'Git', 'Deployment Automation', 'Release Workflows'],
      },
      {
        title: 'Automation & ITSM Workflows',
        description: 'Scripted and API-driven workflow automation across operations, ITSM and engineering.',
        note: 'I automate the workflows between operations, ITSM and engineering. At Wunschgutschein that meant ITSM processes with Jira Service Management, PowerShell and CI workflows; at HAMMELSPRUNG, campaign evaluation with Python and APIs.',
        items: ['Ansible', 'Python', 'PowerShell', 'Jira Service Management', 'REST APIs', 'Workflow Automation'],
      },
      {
        title: 'Network Automation & NSoT',
        description: 'Structured network data, REST interfaces and verifiable network automation.',
        note: 'I automate network operations with Ansible and REST, and maintain a Network Source of Truth in i-doit as the data foundation for it. I test assumptions first in a virtual lab with EVE-NG and GNS3; I laid the groundwork with NetBox and NAPALM at Wunschgutschein.',
        items: ['Ansible', 'i-doit', 'NetBox', 'NSoT', 'REST APIs', 'Network Automation'],
      },
      {
        title: 'AI-assisted Engineering',
        description: 'AI-assisted development, technical analysis and automated engineering workflows.',
        note: 'I use AI tools in development, technical analysis and code review, and turn them into automated workflows and developer tooling.',
        items: ['AI-assisted Development', 'AI Workflows', 'Code Review', 'Automation', 'Developer Tooling'],
      },
    ],
  },
  education: {
    de: [
      {
        title: 'IHK-zertifizierter Fachinformatiker für Anwendungsentwicklung',
        institution: 'MyBOOM Internet GmbH',
        date: '2012 - 2015',
      },
      {
        title: 'IHK-zertifizierter Ausbilder für Fachinformatiker Systemintegration',
        institution: 'IHK Arnsberg',
        date: '2022',
      },
    ],
    en: [
      {
        title: 'Certified Specialist in Application Development',
        institution: 'MyBOOM Internet GmbH',
        date: '2012 - 2015',
      },
      {
        title: 'Certified Trainer for IT Specialists in Systems Integration',
        institution: 'IHK Arnsberg',
        date: '2022',
      },
    ],
  },
  languages: {
    de: [
      { name: 'Deutsch', level: 'Muttersprache' },
      { name: 'Englisch', level: 'Verhandlungssicher' },
    ],
    en: [
      { name: 'German', level: 'Native' },
      { name: 'English', level: 'Professional working proficiency' },
    ],
  },
  home: {
    de: {
      titleLines: ['Systeme bauen,', 'die im Betrieb tragen.'],
      intro:
        'Ich bin Tedd Schreiner, DevOps Engineer. Ich automatisiere Infrastruktur, Deployments und Netzwerkbetrieb so, dass Änderungen prüfbar bleiben und der Betrieb ruhig läuft.',
      facts: [
        { label: 'Rolle', values: ['DevOps Engineer', 'Cloud & Automation'] },
        { label: 'Stack', values: ['AWS', 'Linux', 'Ansible', 'CI/CD'] },
        { label: 'Fokus', values: ['Netzwerkautomation', 'NSoT', 'AI Engineering'] },
      ],
      work: 'Zur Praxis',
      contact: 'Kontakt aufnehmen',
      portraitAlt: 'Portrait von Tedd Schreiner auf einer Treppe',
    },
    en: {
      titleLines: ['Systems built', 'to hold in operations.'],
      intro:
        'I’m Tedd Schreiner, a DevOps engineer. I automate infrastructure, deployments and network operations so that changes stay verifiable and operations stay calm.',
      facts: [
        { label: 'Role', values: ['DevOps Engineer', 'Cloud & Automation'] },
        { label: 'Stack', values: ['AWS', 'Linux', 'Ansible', 'CI/CD'] },
        { label: 'Focus', values: ['Network automation', 'NSoT', 'AI Engineering'] },
      ],
      work: 'See the work',
      contact: 'Get in touch',
      portraitAlt: 'Portrait of Tedd Schreiner on a staircase',
    },
  },
  system: {
    de: {
      title: 'Fünf Domänen. Ein System.',
      lede: 'Was ich in jeder Domäne tatsächlich baue und betreibe. Die Belege dahinter sind Stationen und Case Studies mit denselben Technologien.',
      leverageLabel: 'Wofür Teams mich holen',
      leverageTitle: 'Drei Dinge, die ich mitbringe.',
    },
    en: {
      title: 'Five domains. One system.',
      lede: 'What I actually build and operate in each domain. The proof behind it: stations and case studies that share the same technologies.',
      leverageLabel: 'Where I bring leverage',
      leverageTitle: 'Three things I bring.',
    },
  },
  leverage: [
    {
      proof: { type: 'case' as const, key: 'network-source-of-truth-idoit' },
      de: {
        title: 'Netzwerkdaten, denen man trauen kann',
        text: 'Ich modelliere Geräte, Beziehungen und Verantwortlichkeiten so, dass Dokumentation und Automatisierung auf derselben Datenbasis arbeiten.',
      },
      en: {
        title: 'Network data you can trust',
        text: 'I model devices, relationships and ownership so that documentation and automation work from the same data.',
      },
    },
    {
      proof: { type: 'case' as const, key: 'network-automation-ansible' },
      de: {
        title: 'Änderungen in kleinen, prüfbaren Schritten',
        text: 'Ich zerlege wiederkehrende Netzwerk- und Deployment-Aufgaben in kleine Playbooks mit Vorabprüfung und klaren Guardrails.',
      },
      en: {
        title: 'Changes in small, verifiable steps',
        text: 'I break recurring network and deployment tasks into small playbooks with pre-checks and clear guardrails.',
      },
    },
    {
      proof: { type: 'station' as const, key: 'wunschgutschein-it' },
      de: {
        title: 'Abläufe zwischen Betrieb und ITSM',
        text: 'Ich automatisiere wiederkehrende Betriebs- und ITSM-Aufgaben mit Skripten, APIs und CI-Workflows, statt sie von Hand zu wiederholen.',
      },
      en: {
        title: 'Workflows between operations and ITSM',
        text: 'I automate recurring operations and ITSM tasks with scripts, APIs and CI workflows instead of repeating them by hand.',
      },
    },
  ],
  work: {
    de: {
      title: 'Drei Fälle aus dem Betrieb.',
      lede: 'Drei anonymisierte Beispiele aus meiner Arbeit im Netzwerk- und Infrastrukturbetrieb: Ausgangslage, mein Beitrag, Vorgehen und was ich daraus gelernt habe.',
    },
    en: {
      title: 'Three cases from operations.',
      lede: 'Three anonymized examples from my work in network and infrastructure operations: the starting point, my contribution, the approach and what I learned.',
    },
  },
  career: {
    de: {
      title: 'Verstehen. Ordnen. Automatisieren.',
      lede: 'Ich komme aus der Softwareentwicklung und bin über die Systemadministration in den DevOps-Betrieb gewachsen. Fünf Stationen, ein roter Faden.',
    },
    en: {
      title: 'Understand. Structure. Automate.',
      lede: 'I started in software development and grew through systems administration into DevOps. Five stations, one thread.',
    },
  },
  background: {
    de: {
      label: 'Hintergrund & DRK Dortmund',
      title: 'Vom Code in den Betrieb.',
      story: [
        'Mein Weg begann in der Softwareentwicklung und führte über Webprojekte, E-Commerce, Online-Marketing-Automation und Systemadministration immer stärker zu Infrastruktur, DevOps und Automatisierung.',
        'Deshalb sehe ich technische Arbeit nicht nur als Betrieb, sondern als Gestaltung von Abläufen: Ein gutes System muss verständlich, wartbar und erklärbar sein. Entscheidend ist für mich nicht das einzelne Tool, sondern ob daraus robuste und praktikable Lösungen für den Betrieb entstehen.',
      ],
      portraitAlt: 'Portrait von Tedd Schreiner',
      portraitCaption: 'Portrait',
      drkLabel: 'Ehrenamt',
      drkTitle: 'Ehrenamt beim DRK Dortmund',
      drk: [
        'Neben meiner technischen Arbeit engagiere ich mich seit Juni 2025 beim Deutschen Roten Kreuz in Dortmund. Seit Dezember 2025 bin ich Sanitätshelfer und unterstütze Sanitätsdienste bei Fußballspielen, Festivals und Konzerten.',
        'Dabei geht es um Teamarbeit, ruhige Entscheidungen und praktische Hilfe vor Ort, wenn viele Dinge gleichzeitig passieren.',
      ],
      drkFacts: [
        { label: 'Organisation', value: 'DRK Dortmund' },
        { label: 'Aktiv seit', value: 'Juni 2025' },
        { label: 'Qualifikation', value: 'Sanitätshelfer seit Dezember 2025' },
      ],
      drkAlt: 'Tedd Schreiner in DRK-Einsatzkleidung vor einem Einsatzfahrzeug',
      drkCaption: 'DRK Dortmund',
    },
    en: {
      label: 'Background & DRK Dortmund',
      title: 'From code into operations.',
      story: [
        'My path started in software development and moved through web projects, e-commerce, online marketing automation and systems administration increasingly toward infrastructure, DevOps and automation.',
        'That is why I do not see technical work as operations alone, but as the design of workflows: a good system needs to be understandable, maintainable and explainable. What matters to me is not any single tool, but whether it leads to robust and practical solutions for operations.',
      ],
      portraitAlt: 'Portrait of Tedd Schreiner',
      portraitCaption: 'Portrait',
      drkLabel: 'Volunteering',
      drkTitle: 'Volunteering with DRK Dortmund',
      drk: [
        'Alongside my technical work, I have been volunteering with the German Red Cross in Dortmund since June 2025. Since December 2025, I have served as a medical assistant and support medical service teams at football matches, festivals and concerts.',
        'The work is about teamwork, calm decisions and practical help on site when many things are happening at once.',
      ],
      drkFacts: [
        { label: 'Organization', value: 'DRK Dortmund' },
        { label: 'Active since', value: 'June 2025' },
        { label: 'Qualification', value: 'Medical assistant since December 2025' },
      ],
      drkAlt: 'Tedd Schreiner wearing German Red Cross gear in front of an emergency vehicle',
      drkCaption: 'DRK Dortmund',
    },
  },
  cv: {
    de: {
      profile:
        'DevOps Engineer für AWS Cloud, CI/CD, Kubernetes, Netzwerkautomatisierung, ITSM-Workflows und AI-gestütztes Engineering.',
      technicalTitle: 'Technisches Profil',
      experienceTitle: 'Berufserfahrung',
      print: 'Lebenslauf drucken oder als PDF sichern',
      printNote: 'Eine A4-Fassung mit Stationen, technischem Profil, Ausbildung und Sprachen.',
      chartLabel: 'Zeitachse der Stationen',
      chartNote: 'Jede Zeile führt zur jeweiligen Station. Überlappende Balken sind parallele Tätigkeiten.',
      filterLabel: 'Eine Technologie durch die Stationen verfolgen',
      statusAll: 'Alle {total} Stationen sichtbar.',
      statusOne: '{label}: {count} von {total} Stationen.',
      statusMany: '{label}: {count} von {total} Stationen.',
      education: 'Ausbildung',
      languages: 'Sprachen',
      volunteering: 'Ehrenamt',
      volunteeringText:
        'Seit Juni 2025 freiwillig beim DRK Dortmund aktiv; seit Dezember 2025 als Sanitätshelfer bei Sanitätsdiensten rund um Fußballspiele, Festivals und Konzerte.',
    },
    en: {
      profile:
        'DevOps Engineer for AWS Cloud, CI/CD, Kubernetes, network automation, ITSM workflows and AI-assisted engineering.',
      technicalTitle: 'Technical profile',
      experienceTitle: 'Professional experience',
      print: 'Print the CV or save it as PDF',
      printNote: 'An A4 version with stations, technical profile, education and languages.',
      chartLabel: 'Timeline of career stations',
      chartNote: 'Each row leads to its station. Overlapping bars are roles held in parallel.',
      filterLabel: 'Trace one technology through the stations',
      statusAll: 'All {total} stations shown.',
      statusOne: '{label}: {count} of {total} stations.',
      statusMany: '{label}: {count} of {total} stations.',
      education: 'Education',
      languages: 'Languages',
      volunteering: 'Volunteering',
      volunteeringText:
        'Volunteering with the German Red Cross in Dortmund since June 2025; supporting medical service teams at football matches, festivals and concerts as a medical assistant since December 2025.',
    },
  },
  contact: {
    de: {
      title: 'Sprechen wir über Systeme.',
      invitation:
        'Schreiben Sie mir, wenn Sie über Infrastruktur, Automatisierung oder Netzwerkbetrieb sprechen möchten. Ich melde mich zeitnah zurück.',
      direct: 'Direkt per E-Mail',
      copyEmail: 'Adresse kopieren',
      copied: 'Kopiert',
      copyFailed: 'Kopieren nicht möglich',
      profiles: 'Profile',
      name: 'Name',
      email: 'E-Mail',
      organization: 'Organisation',
      subject: 'Betreff',
      message: 'Nachricht',
      topicsLabel: 'Worum geht es?',
      topics: ['Netzwerkautomatisierung', 'Source of Truth', 'CI/CD & Deployments', 'Fachlicher Austausch'],
      privacyLabel: 'Datenschutzerklärung',
    },
    en: {
      title: 'Let’s talk systems.',
      invitation:
        'Write to me if you would like to talk about infrastructure, automation or network operations. I will get back to you shortly.',
      direct: 'Directly by email',
      copyEmail: 'Copy address',
      copied: 'Copied',
      copyFailed: 'Copying is not available',
      profiles: 'Profiles',
      name: 'Name',
      email: 'Email',
      organization: 'Organization',
      subject: 'Subject',
      message: 'Message',
      topicsLabel: 'What is it about?',
      topics: ['Network automation', 'Source of truth', 'CI/CD & deployments', 'Technical exchange'],
      privacyLabel: 'Privacy Policy',
    },
  },
  projectLabels: {
    de: {
      parent: 'Praxis',
      status: 'Status',
      impact: 'Wirkung:',
      cta: 'Über ein ähnliches Vorhaben sprechen',
      sections: {
        problem: { id: 'problem', nav: 'Problem', title: 'Problem' },
        context: { id: 'kontext', nav: 'Kontext', title: 'Kontext' },
        role: { id: 'beitrag', nav: 'Beitrag', title: 'Mein Beitrag' },
        constraints: { id: 'rahmenbedingungen', nav: 'Rahmen', title: 'Rahmenbedingungen' },
        approach: { id: 'vorgehen', nav: 'Vorgehen', title: 'Vorgehen' },
        solution: { id: 'loesung', nav: 'Lösung', title: 'Lösung' },
        result: { id: 'ergebnis', nav: 'Ergebnis', title: 'Ergebnis' },
        lessons: { id: 'lessons-learned', nav: 'Lessons', title: 'Lessons Learned' },
      },
    },
    en: {
      parent: 'Practice',
      status: 'Status',
      impact: 'Impact:',
      cta: 'Talk about a similar project',
      sections: {
        problem: { id: 'problem', nav: 'Problem', title: 'Problem' },
        context: { id: 'context', nav: 'Context', title: 'Context' },
        role: { id: 'contribution', nav: 'Contribution', title: 'My contribution' },
        constraints: { id: 'constraints', nav: 'Constraints', title: 'Constraints' },
        approach: { id: 'approach', nav: 'Approach', title: 'Approach' },
        solution: { id: 'solution', nav: 'Solution', title: 'Solution' },
        result: { id: 'result', nav: 'Result', title: 'Result' },
        lessons: { id: 'lessons-learned', nav: 'Lessons', title: 'Lessons Learned' },
      },
    },
  },
} as const;

const parseBodyParagraphs = (rawBody?: string): string[] =>
  (rawBody ?? '')
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);

export async function getV6Data() {
  const [projectsDe, projectsEn, experienceAll] = await Promise.all([
    getCollection('projects'),
    getCollection('projectsEn'),
    getCollection('experience'),
  ]);

  const projectEnByKey = new Map(projectsEn.map((entry) => [entry.data.translationKey, entry]));
  const projects: V6Project[] = projectsDe
    .toSorted((a, b) => {
      const ia = PROJECT_ORDER.indexOf(a.data.translationKey);
      const ib = PROJECT_ORDER.indexOf(b.data.translationKey);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    })
    .map((deEntry) => {
      const enEntry = projectEnByKey.get(deEntry.data.translationKey);
      if (!enEntry) {
        throw new Error(`Missing English project translation for translationKey "${deEntry.data.translationKey}".`);
      }
      const toLocale = (entry: (typeof projectsDe)[number] | (typeof projectsEn)[number]): V6ProjectLocale => ({
        title: entry.data.title,
        category: entry.data.category,
        status: entry.data.status,
        technologies: entry.data.technologies,
        lessons: entry.data.lessons,
        description: entry.data.description,
        problem: entry.data.problem,
        context: entry.data.context ?? '',
        role: entry.data.role ?? '',
        constraints: entry.data.constraints,
        approach: entry.data.approach,
        solution: entry.data.solution,
        result: entry.data.result,
        impact: entry.data.impact ?? '',
        confidentialNote: entry.data.confidentialNote ?? '',
        body: parseBodyParagraphs(entry.body),
      });
      return {
        key: deEntry.data.translationKey,
        slug: deEntry.data.slug,
        de: toLocale(deEntry),
        en: toLocale(enEntry),
      };
    });

  const expDe = experienceAll.filter((e) => e.data.locale === 'de').sort(byExperienceDateDesc);
  const expEnByKey = new Map(
    experienceAll.filter((e) => e.data.locale === 'en').map((e) => [e.data.translationKey, e]),
  );

  const experience: V6Experience[] = expDe.map((deEntry) => {
    const key = deEntry.data.translationKey;
    const enEntry = expEnByKey.get(key);
    if (!enEntry) {
      throw new Error(`Missing English experience translation for translationKey "${key}".`);
    }
    const logo = EXPERIENCE_LOGOS[key];
    if (!logo) {
      throw new Error(`Missing logo metadata in EXPERIENCE_LOGOS for station "${key}".`);
    }
    const toLocale = (entry: typeof deEntry): V6ExperienceLocale => ({
      role: entry.data.role,
      company: entry.data.company,
      location: entry.data.location,
      summary: entry.data.summary,
      highlights: entry.data.highlights,
      technologies: entry.data.technologies,
    });
    return {
      key,
      startDate: deEntry.data.startDate,
      endDate: deEntry.data.endDate ?? null,
      current: deEntry.data.current,
      logo,
      de: toLocale(deEntry),
      en: toLocale(enEntry),
    };
  });

  const siteDe = getSite('de');
  const siteEn = getSite('en');

  return {
    site: {
      name: siteDe.name,
      domain: siteDe.domain,
      url: siteDe.url,
      email: siteDe.email,
      address: siteDe.address,
      social: siteDe.social,
      de: {
        title: siteDe.title,
        description: siteDe.description,
        jobTitle: siteDe.jobTitle,
      },
      en: {
        title: siteEn.title,
        description: siteEn.description,
        jobTitle: siteEn.jobTitle,
      },
    },
    ...STATIC_COPY,
    projects,
    experience,
  };
}

export type V6Dataset = Awaited<ReturnType<typeof getV6Data>>;

export interface V6ChromePayload {
  kind: 'subpage';
  locale: Locale;
  site: {
    name: string;
    domain: string;
    email: string;
    social: V6Dataset['site']['social'];
  };
  contact: {
    copyEmail: string;
    copied: string;
    copyFailed: string;
  };
  backgroundLabel: string;
  skillClusters: Array<{ title: string; items: readonly string[] }>;
  projects: Array<{ key: string; slug: string; title: string; category: string; technologies: readonly string[] }>;
  experience: Array<{ key: string; role: string; company: string; location: string; technologies: readonly string[] }>;
}

export type V6ExperienceLogo = V6Experience['logo'];

export interface V6HomePayload {
  kind: 'home';
  locale: Locale;
  site: {
    name: string;
    domain: string;
    url: string;
    email: string;
    jobTitle: string;
    social: V6Dataset['site']['social'];
  };
  images: V6Dataset['images'];
  techAliases: Record<string, string>;
  home: (typeof STATIC_COPY)['home'][Locale];
  system: (typeof STATIC_COPY)['system'][Locale];
  work: (typeof STATIC_COPY)['work'][Locale];
  career: (typeof STATIC_COPY)['career'][Locale];
  background: (typeof STATIC_COPY)['background'][Locale];
  cv: (typeof STATIC_COPY)['cv'][Locale];
  contact: (typeof STATIC_COPY)['contact'][Locale];
  projectLabels: (typeof STATIC_COPY)['projectLabels'][Locale];
  skillClusters: (typeof STATIC_COPY)['skillClusters'][Locale];
  leverage: Array<{
    title: string;
    text: string;
    proof: (typeof STATIC_COPY)['leverage'][number]['proof'];
  }>;
  education: (typeof STATIC_COPY)['education'][Locale];
  languages: (typeof STATIC_COPY)['languages'][Locale];
  projects: Array<{ key: string; slug: string } & V6ProjectLocale>;
  experience: Array<
    {
      key: string;
      startDate: string;
      endDate: string | null;
      current: boolean;
      logo: V6ExperienceLogo;
    } & V6ExperienceLocale
  >;
}

export type V6ClientPayload = V6ChromePayload | V6HomePayload;

export async function getV6ClientPayload(locale: Locale, pageKind: 'home' | 'subpage'): Promise<V6ClientPayload> {
  const data = await getV6Data();
  if (pageKind === 'subpage') {
    return {
      kind: 'subpage',
      locale,
      site: {
        name: data.site.name,
        domain: data.site.domain,
        email: data.site.email,
        social: data.site.social,
      },
      contact: {
        copyEmail: data.contact[locale].copyEmail,
        copied: data.contact[locale].copied,
        copyFailed: data.contact[locale].copyFailed,
      },
      backgroundLabel: data.background[locale].label,
      skillClusters: data.skillClusters[locale].map((cluster) => ({
        title: cluster.title,
        items: cluster.items,
      })),
      projects: data.projects.map((project) => ({
        key: project.key,
        slug: project.slug,
        title: project[locale].title,
        category: project[locale].category,
        technologies: project[locale].technologies,
      })),
      experience: data.experience.map((station) => ({
        key: station.key,
        role: station[locale].role,
        company: station[locale].company,
        location: station[locale].location,
        technologies: station[locale].technologies,
      })),
    };
  }

  return {
    kind: 'home',
    locale,
    site: {
      name: data.site.name,
      domain: data.site.domain,
      url: data.site.url,
      email: data.site.email,
      jobTitle: data.site[locale].jobTitle,
      social: data.site.social,
    },
    images: data.images,
    techAliases: { ...data.techAliases },
    home: data.home[locale],
    system: data.system[locale],
    work: data.work[locale],
    career: data.career[locale],
    background: data.background[locale],
    cv: data.cv[locale],
    contact: data.contact[locale],
    projectLabels: data.projectLabels[locale],
    skillClusters: data.skillClusters[locale],
    leverage: data.leverage.map((item) => ({
      title: item[locale].title,
      text: item[locale].text,
      proof: item.proof,
    })),
    education: data.education[locale],
    languages: data.languages[locale],
    projects: data.projects.map((project) => ({
      key: project.key,
      slug: project.slug,
      ...project[locale],
    })),
    experience: data.experience.map((station) => ({
      key: station.key,
      startDate: station.startDate,
      endDate: station.endDate,
      current: station.current,
      logo: station.logo,
      ...station[locale],
    })),
  };
}

export function projectPath(locale: Locale, slug: string): string {
  return locale === 'en' ? `/en/projects/${slug}/` : `/projects/${slug}/`;
}
