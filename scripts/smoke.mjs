#!/usr/bin/env node
/**
 * End-to-end smoke test.
 *   node scripts/smoke.mjs [baseUrl] [--all|--sample] [--quiet]
 *
 * Checks the endpoints, every route, and the widget embeds. `--all` walks all
 * widgets (a few minutes); the default walks a sample of 24.
 */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const BASE = (args.find((a) => !a.startsWith('--')) || 'http://127.0.0.1:8788').replace(/\/$/, '');
const ALL = args.includes('--all');
const QUIET = args.includes('--quiet');

const ids = (() => {
  const dir = path.join(process.cwd(), 'src/widgets');
  const out = [];
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.ts'))) {
    const src = readFileSync(path.join(dir, file), 'utf8');
    for (const m of src.matchAll(/id: '([a-z0-9-]+)'/g)) out.push(m[1]);
  }
  return [...new Set(out)];
})();

const PAGES = (() => {
  const src = readFileSync(path.join(process.cwd(), 'src/lib/landing.ts'), 'utf8');
  return [...src.matchAll(/^    id: '([a-z0-9-]+)',$/gm)].map((m) => m[1]);
})();

let passed = 0;
const failures = [];
const ok = (name, condition, detail = '') => {
  if (condition) {
    passed++;
    if (!QUIET) process.stdout.write(`  ✓ ${name}\n`);
  } else {
    failures.push(`${name}${detail ? ` — ${detail}` : ''}`);
    process.stdout.write(`  ✗ ${name}${detail ? ` — ${detail}` : ''}\n`);
  }
};
const group = (t) => !QUIET && process.stdout.write(`\n${t}\n`);

async function get(url) {
  const res = await fetch(url, { redirect: 'follow' });
  return { res, text: await res.text() };
}

/* ------------------------------------------------------------- endpoints */

console.log(`wowdgits smoke — ${BASE}\n`);

group('Endpoints');
{
  const health = await get(`${BASE}/health`);
  const body = JSON.parse(health.text);
  ok('/health is ok', health.res.status === 200 && body.status === 'ok');
  ok('/health reports the library', body.widgets > 0 && body.kits > 0 && body.pages > 0, `${body.widgets}/${body.kits}/${body.pages}`);

  const robots = await get(`${BASE}/robots.txt`);
  ok('/robots.txt allows crawling', robots.res.status === 200 && robots.text.includes('Allow: /'));
  ok('/robots.txt points at the sitemap', robots.text.includes('Sitemap:'));

  const sitemap = await get(`${BASE}/sitemap.xml`);
  const urls = (sitemap.text.match(/<loc>/g) || []).length;
  ok('/sitemap.xml is XML', sitemap.res.status === 200 && sitemap.text.startsWith('<?xml'));
  ok('/sitemap.xml lists every url', urls >= body.widgets + body.kits + body.pages, String(urls));

  const llms = await get(`${BASE}/llms.txt`);
  ok('/llms.txt is markdown', llms.res.status === 200 && llms.text.startsWith('# wowdgits'));

  const skill = await get(`${BASE}/skill.md`);
  ok('/skill.md has frontmatter', skill.res.status === 200 && skill.text.startsWith('---'));

  const mcp = await get(`${BASE}/mcp`);
  ok('/mcp discovery answers', mcp.res.status === 200 && JSON.parse(mcp.text).name === 'wowdgits');

  const headers = await fetch(`${BASE}/`);
  ok('security headers are set', headers.headers.get('x-content-type-options') === 'nosniff');
  ok('referrer policy is set', (headers.headers.get('referrer-policy') ?? '').length > 0);
  const appCsp = headers.headers.get('content-security-policy') ?? '';
  ok('no duplicate frame-ancestors (a merged directive is ignored)', !/frame-ancestors[^;]*frame-ancestors/.test(appCsp));

  const embedHeaders = await fetch(`${BASE}/embed?id=${ids[0]}`);
  ok('embeds stay frameable', (embedHeaders.headers.get('content-security-policy') ?? '').includes('frame-ancestors *'));
}

/* ---------------------------------------------------------------- routes */

const { default: puppeteer } = await import('puppeteer-core');
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
  headless: true,
  protocolTimeout: 120_000,
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    // Headless CI has no GPU; SwiftShader gives WebGL pages a real context.
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
  ],
});

async function visit(url, { waitFor = 1500 } = {}) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  try {
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30_000 });
    await new Promise((r) => setTimeout(r, waitFor));
    const info = await page.evaluate(() => ({
      text: (document.querySelector('#main')?.innerText || document.body.innerText || '').trim(),
      overflow: document.documentElement.scrollWidth > window.innerWidth + 2,
      title: document.title,
      main: !!document.querySelector('#main'),
      h1: document.querySelectorAll('h1').length,
    }));
    return { ...info, errors };
  } catch (err) {
    return { text: '', overflow: false, title: '', main: false, h1: 0, errors: [String(err.message)] };
  } finally {
    await page.close();
  }
}

group('Routes');
const routes = [
  ['#/', 'gallery'],
  ['#/pages', 'ready pages'],
  ['#/templates', 'open-source templates'],
  ['#/templates/restaurant-bistro', 'template detail'],
  ['#/sites', 'complete sites'],
  ['#/sites/cafe-luna/menu', 'site page'],
  ['#/brands', 'design kits'],
  ['#/skills', 'agent skills'],
  ['#/skills/focus-visible', 'skill detail'],
  ['#/mcp', 'mcp'],
  ['#/how', 'embed guide'],
  ['#/credits', 'credits'],
  ['#/studio', 'studio'],
  ['#/motion', 'motion studio'],
  ['#/system', 'design system'],
  ...PAGES.map((p) => [`#/pages/${p}`, p]),
];

for (const [route, label] of routes) {
  const r = await visit(`${BASE}/${route}`, { waitFor: route === '#/' ? 2500 : 1500 });
  ok(`${route} renders (${label})`, r.main && r.text.length > 40 && r.h1 <= 2, `${r.text.length} chars, h1=${r.h1}`);
  ok(`${route} has no horizontal overflow`, !r.overflow);
  ok(`${route} logs no errors`, r.errors.length === 0, r.errors[0] ?? '');
}

group('404');
{
  const r = await visit(`${BASE}/#/definitely-not-a-route`, { waitFor: 800 });
  ok('unknown route says 404', /Nothing at|404/.test(r.text), r.text.slice(0, 40));
  ok('404 keeps the site usable', r.main && r.text.includes('All widgets'));

  const w = await visit(`${BASE}/#/w/not-a-widget`, { waitFor: 800 });
  ok('unknown widget id says 404', /Nothing at|404/.test(w.text));
}

group('Widgets');
const sample = ALL ? ids : ids.filter((_, i) => i % Math.ceil(ids.length / 24) === 0).slice(0, 24);
console.log(`  (${sample.length} of ${ids.length} widgets)`);
{
  const queue = [...sample];
  const results = [];
  const worker = async () => {
    while (queue.length) {
      const id = queue.shift();
      const page = await browser.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      try {
        await page.goto(`${BASE}/embed?id=${id}`, { waitUntil: 'networkidle2', timeout: 20_000 });
        await new Promise((r) => setTimeout(r, 350));
        const info = await page.evaluate(() => ({
          nodes: document.body.querySelectorAll('*').length,
          text: (document.body.innerText || '').trim().length,
          overflow: document.documentElement.scrollWidth > window.innerWidth + 2,
        }));
        results.push({ id, ...info, errors });
      } catch (err) {
        results.push({ id, nodes: 0, text: 0, overflow: false, errors: [String(err.message)] });
      } finally {
        await page.close();
      }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);

  const broken = results.filter((r) => r.nodes < 3 || r.errors.length);
  const overflowing = results.filter((r) => r.overflow);
  ok('every sampled widget renders', broken.length === 0, broken.map((b) => `${b.id}: ${b.errors[0] ?? 'empty'}`).join('; '));
  ok('no sampled widget overflows', overflowing.length === 0, overflowing.map((b) => b.id).join(', '));
}

group('Widget detail pages');
{
  const pick = sample.slice(0, 4);
  for (const id of pick) {
    const r = await visit(`${BASE}/#/w/${id}`, { waitFor: 2000 });
    ok(`#/w/${id} renders`, r.text.length > 100 && r.h1 === 1, `${r.text.length} chars`);
    ok(`#/w/${id} logs no errors`, r.errors.length === 0, r.errors[0] ?? '');
  }
}

await browser.close();

const total = passed + failures.length;
console.log(`\n${failures.length === 0 ? 'PASS' : 'FAIL'} — ${passed}/${total} checks`);
if (failures.length) {
  console.log('\nFailures:');
  for (const f of failures) console.log(`  · ${f}`);
  process.exit(1);
}
