import { KITS } from '../src/lib/kits.generated';
import { PAGES } from '../src/lib/landing';
import { WIDGETS } from '../src/lib/registry';
import { SITES } from '../src/lib/sites';
import { SKILLS } from '../src/lib/skills';
import { TEMPLATES } from '../src/lib/templates.generated';
import { FAMILIES } from '../src/lib/types';

const ORIGIN = 'https://wowdgits.pages.dev';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

interface Entry {
  loc: string;
  priority: string;
  changefreq: string;
}

/** Real paths, not fragments: every widget, template, site page and kit is its own URL. */
export const onRequest = async (): Promise<Response> => {
  const today = new Date().toISOString().slice(0, 10);
  const urls: Entry[] = [
    { loc: `${ORIGIN}/`, priority: '1.0', changefreq: 'weekly' },
    { loc: `${ORIGIN}/templates`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${ORIGIN}/skills`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${ORIGIN}/sites`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${ORIGIN}/pages`, priority: '0.8', changefreq: 'weekly' },
    { loc: `${ORIGIN}/systems`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${ORIGIN}/agents`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${ORIGIN}/how`, priority: '0.7', changefreq: 'monthly' },
    { loc: `${ORIGIN}/faq`, priority: '0.7', changefreq: 'monthly' },
    { loc: `${ORIGIN}/credits`, priority: '0.3', changefreq: 'yearly' },
    ...FAMILIES.map((f) => ({ loc: `${ORIGIN}/family/${f.id}`, priority: '0.7', changefreq: 'monthly' })),
    ...TEMPLATES.map((t) => ({ loc: `${ORIGIN}/templates/${t.id}`, priority: '0.8', changefreq: 'monthly' })),
    ...SKILLS.map((k) => ({ loc: `${ORIGIN}/skills/${k.id}`, priority: '0.6', changefreq: 'monthly' })),
    ...SITES.flatMap((s) =>
      s.pages.map((p) => ({
        loc: `${ORIGIN}/sites/${s.id}/${p.id}`,
        priority: p.id === s.pages[0].id ? '0.8' : '0.7',
        changefreq: 'monthly',
      })),
    ),
    ...PAGES.map((p) => ({ loc: `${ORIGIN}/pages/${p.id}`, priority: '0.7', changefreq: 'monthly' })),
    ...WIDGETS.map((w) => ({ loc: `${ORIGIN}/w/${w.id}`, priority: '0.6', changefreq: 'monthly' })),
    ...KITS.map((k) => ({ loc: `${ORIGIN}/systems/${k.id}`, priority: '0.4', changefreq: 'monthly' })),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url><loc>${esc(u.loc)}</loc><lastmod>${today}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`,
  )
  .join('\n')}
</urlset>`;

  return new Response(body, {
    headers: {
      'content-type': 'application/xml; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  });
};
