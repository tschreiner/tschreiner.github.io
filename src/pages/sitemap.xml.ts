import { getCollection } from 'astro:content';
import { site } from '@lib/site';

export async function GET() {
  const projects = await getCollection('projects');
  const projectsEn = await getCollection('projectsEn');
  const enSlugs = new Set(projectsEn.map((project) => project.data.slug));

  const pairs: Array<{ de: string; en?: string }> = [
    { de: '/', en: '/en/' },
    ...projects.map((project) => {
      const slug = project.data.slug;
      return {
        de: `/projects/${slug}/`,
        en: enSlugs.has(slug) ? `/en/projects/${slug}/` : undefined,
      };
    }),
  ];

  const entries: string[] = [];
  for (const pair of pairs) {
    const deHref = new URL(pair.de, site.url).toString();
    const enHref = pair.en ? new URL(pair.en, site.url).toString() : null;
    const links = enHref
      ? [
          `    <xhtml:link rel="alternate" hreflang="de" href="${deHref}" />`,
          `    <xhtml:link rel="alternate" hreflang="en" href="${enHref}" />`,
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${deHref}" />`,
        ].join('\n')
      : '';

    entries.push(`  <url>\n    <loc>${deHref}</loc>${links ? `\n${links}` : ''}\n  </url>`);
    if (enHref) {
      entries.push(`  <url>\n    <loc>${enHref}</loc>\n${links}\n  </url>`);
    }
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
}
