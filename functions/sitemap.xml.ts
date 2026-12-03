import { KITS } from '../src/lib/kits.generated';
import { PAGES } from '../src/lib/landing';
import { WIDGETS } from '../src/lib/registry';

const ORIGIN = 'https://wowdgits.pages.dev';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Hash routes are what the app actually serves, so they go in the sitemap as-is. */
export const onRequest = async (): Promise<Response> => {
  const today = new Date().toISOString().slice(0, 10);
  const urls: { loc: string; priority: string; changefreq: string }[] = [
    { loc: `${ORIGIN}/`, priority: '1.0', changefreq: 'weekly' },
    { loc: `${ORIGIN}/#/pages`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${ORIGIN}/#/brands`, priority: '0.9', changefreq: 'monthly' },
    { loc: `${ORIGIN}/#/how`, priority: '0.7', changefreq: 'monthly' },
    { loc: `${ORIGIN}/#/mcp`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${ORIGIN}/#/studio`, priority: '0.6', changefreq: 'monthly' },
    { loc: `${ORIGIN}/#/credits`, priority: '0.3', changefreq: 'yearly' },
    ...PAGES.map((p) => ({ loc: `${ORIGIN}/#/pages/${p.id}`, priority: '0.8', changefreq: 'monthly' })),
    ...WIDGETS.map((w) => ({ loc: `${ORIGIN}/#/w/${w.id}`, priority: '0.7', changefreq: 'monthly' })),
    ...KITS.map((k) => ({ loc: `${ORIGIN}/#/brands/${k.id}`, priority: '0.5', changefreq: 'monthly' })),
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
