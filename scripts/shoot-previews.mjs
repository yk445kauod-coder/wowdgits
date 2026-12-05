#!/usr/bin/env node
/**
 * Renders every widget and every composed page once and keeps the still in
 * public/{widgets,pages}/shots/. Cards then show the real thing instead of a
 * typographic stand-in, at the cost of one cached JPEG per item.
 *
 *   node --experimental-strip-types scripts/shoot-previews.mjs [--only=widgets|pages] [--id=a,b]
 */
import { createServer } from 'node:http';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';
import { docFor, defaults } from '../src/lib/doc.ts';
import { WIDGETS, WIDGET_MAP } from '../src/lib/registry.ts';
import { PAGES, landingDoc } from '../src/lib/landing.ts';

const PORT = 8897;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const args = process.argv.slice(2);
const only = args.find((a) => a.startsWith('--only='))?.slice(7);
const ids = args.find((a) => a.startsWith('--id='))?.slice(5).split(',');

const widgets = (only === 'pages' ? [] : WIDGETS).filter((w) => !ids || ids.includes(w.id));
const pages = (only === 'widgets' ? [] : PAGES).filter((p) => !ids || ids.includes(p.id));

mkdirSync('public/widgets/shots', { recursive: true });
mkdirSync('public/pages/shots', { recursive: true });

const pageDocs = new Map(pages.map((p) => [p.id, landingDoc(p, ORIGIN)]));

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', ORIGIN);
  if (url.pathname === '/embed') {
    const w = WIDGET_MAP.get(url.searchParams.get('id') ?? '');
    if (!w) return res.writeHead(404).end('no widget');
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(docFor(w, defaults(w)));
    return;
  }
  const id = url.pathname.match(/^\/page\/([a-z0-9-]+)\.html$/)?.[1];
  const doc = id ? pageDocs.get(id) : undefined;
  if (!doc) return res.writeHead(404).end('nope');
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(doc);
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/chromium',
  headless: true,
  protocolTimeout: 180000,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars'],
});
const tab = await browser.newPage();

for (const w of widgets) {
  const height = Math.min(760, Math.max(420, (w.height ?? 320) + 160));
  await tab.setViewport({ width: 1200, height, deviceScaleFactor: 1 });
  await tab.goto(`${ORIGIN}/embed?id=${w.id}`, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 450));
  // Crop to the widget plus a little stage, so small blocks do not float in space.
  const box = await (await tab.$('body > *'))?.boundingBox();
  const pad = 22;
  const clip = box
    ? {
        x: Math.max(0, Math.floor(box.x - pad)),
        y: Math.max(0, Math.floor(box.y - pad)),
        width: Math.min(1200, Math.ceil(box.width + pad * 2)),
        height: Math.min(height, Math.ceil(box.height + pad * 2)),
      }
    : undefined;
  await tab.screenshot({ path: join('public/widgets/shots', `${w.id}.jpg`), type: 'jpeg', quality: 76, clip });
  console.log(`  ✓ widget ${w.id}`);
}

for (const p of pages) {
  await tab.setViewport({ width: 1200, height: 820, deviceScaleFactor: 1 });
  await tab.goto(`${ORIGIN}/page/${p.id}.html`, { waitUntil: 'networkidle2', timeout: 90000 });
  await new Promise((r) => setTimeout(r, 900));
  await tab.screenshot({ path: join('public/pages/shots', `${p.id}.jpg`), type: 'jpeg', quality: 74 });
  console.log(`  ✓ page ${p.id}`);
}

await browser.close();
server.close();
console.log(`\n${widgets.length} widgets, ${pages.length} pages`);
