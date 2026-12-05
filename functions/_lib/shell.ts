/**
 * Every page is a real URL, and every URL ships its own <head> from the server: title,
 * description, canonical, social card and JSON-LD. The React app then takes over on the client.
 * Crawlers that never run JavaScript (most AI bots) still get the whole answer in the HTML.
 */
import { markdownFor } from '../../src/lib/markdown';
import { metaFor, renderHead } from '../../src/lib/seo';
import { templateById } from '../../src/lib/templates.generated';

interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
}

const REDIRECTS: Record<string, string> = {
  '/brands': '/systems',
};

const mdHeaders = {
  'content-type': 'text/markdown; charset=utf-8',
  'cache-control': 'public, max-age=600',
  'x-robots-tag': 'noindex',
  'access-control-allow-origin': '*',
};

export const handlePage = async (context: {
  request: Request;
  env: Env;
  next: () => Promise<Response>;
}): Promise<Response> => {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const path = decodeURIComponent(url.pathname);

  if (request.method !== 'GET' && request.method !== 'HEAD') return next();

  if (path.endsWith('.md')) {
    const md = markdownFor(path);
    if (md) return new Response(request.method === 'HEAD' ? null : md, { headers: mdHeaders });
    return next();
  }

  // Raw template documents. /t/<id> keeps the iframe and the download on one stable URL,
  // while /templates/<id> stays the page that explains the template.
  const raw = path.match(/^\/t\/([a-z0-9-]+)$/i)?.[1];
  if (raw && templateById(raw)) {
    const asset = await env.ASSETS.fetch(new Request(new URL(`/templates/${raw}.html`, url).toString()));
    if (asset.status === 200) {
      return new Response(request.method === 'HEAD' ? null : asset.body, {
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'public, max-age=3600',
          'content-security-policy': 'frame-ancestors *',
          'x-robots-tag': 'noindex',
        },
      });
    }
  }

  // /embed is a static document served through Cloudflare's clean-URL rewrite; leave it alone.
  if (path === '/embed' || path === '/embed.html') return next();

  // Anything that looks like a file is an asset: /templates/x.html, /og/home.jpg, /_headers.
  if (/\.[a-z0-9]+$/i.test(path)) return next();

  if (path.length > 1 && path.endsWith('/')) {
    return Response.redirect(`${url.origin}${path.replace(/\/+$/, '')}${url.search}`, 301);
  }

  const legacy = path.match(/^\/brands(\/.*)?$/);
  if (legacy) {
    const to = REDIRECTS['/brands'] + (legacy[1] ?? '');
    return Response.redirect(`${url.origin}${to}${url.search}`, 301);
  }

  const meta = metaFor(path);
  const shell = await env.ASSETS.fetch(new Request(new URL('/', url).toString(), { headers: request.headers }));
  const html = (await shell.text())
    .replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, renderHead(meta ?? notFoundHead(path)))
    .replace('<div id="root"></div>', `<div id="root"></div>\n    ${renderNoscript(path)}`);

  const headers = new Headers();
  for (const key of ['content-security-policy', 'cross-origin-opener-policy', 'permissions-policy', 'referrer-policy', 'x-content-type-options']) {
    const value = shell.headers.get(key);
    if (value) headers.set(key, value);
  }
  headers.set('content-type', 'text/html; charset=utf-8');
  headers.set('cache-control', 'public, max-age=0, must-revalidate');
  if (meta) {
    headers.set('link', `<${meta.canonical}>; rel="canonical"`);
  } else {
    headers.set('x-robots-tag', 'noindex');
  }

  return new Response(request.method === 'HEAD' ? null : html, { status: meta ? 200 : 404, headers });
};

function notFoundHead(path: string): ReturnType<typeof metaFor> {
  return {
    path,
    title: 'Not found — wowdgits',
    description: 'That page does not exist. Browse the widget library instead.',
    canonical: `https://wowdgits.pages.dev${path}`,
    image: 'https://wowdgits.pages.dev/og/home.jpg',
    type: 'website' as const,
    keywords: [],
    jsonLd: [],
    noindex: true,
  };
}

/** What a no-JS visitor (and a non-rendering crawler) sees: the same facts, as plain links. */
function renderNoscript(path: string): string {
  const links = [
    ['/', 'All widgets'],
    ['/templates', 'Landing page templates'],
    ['/sites', 'Complete sites'],
    ['/systems', 'Design systems'],
    ['/pages', 'Ready-made pages'],
    ['/agents', 'MCP server for agents'],
    ['/how', 'How to embed'],
    ['/faq', 'FAQ'],
  ]
    .map(([href, label]) => `<li><a href="${href}">${label}</a></li>`)
    .join('');

  return `<noscript>
      <h1>wowdgits — web widgets you can copy, embed or hand to an agent</h1>
      <p>The interactive library needs JavaScript. The full catalogue is also available as text at
      <a href="/llms.txt">/llms.txt</a>, and every page has a Markdown twin (append <code>.md</code>).</p>
      <ul>${links}</ul>
      <p>Requested path: <code>${path.replace(/[<>&]/g, '')}</code></p>
    </noscript>`;
}
