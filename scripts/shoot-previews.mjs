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
  await tab.setViewport({ width: 1200, height: 900, deviceScaleFactor: 1 });
  await tab.goto(`${ORIGIN}/embed?id=${w.id}`, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 450));
  // Crop to the widget, expanded to the card's 1.55 ratio, so `object-fit: cover` never
  // slices a wide navbar or a tall block.
  const box = await (await tab.$('body > *'))?.boundingBox();
  let clip;
  if (box) {
    const pad = 22;
    let cw = box.width + pad * 2;
    let ch = box.height + pad * 2;
    const ratio = 1.55;
    if (cw / ch > ratio) ch = cw / ratio;
    else cw = ch * ratio;
    cw = Math.min(1200, Math.ceil(cw));
    ch = Math.min(900, Math.ceil(ch));
    clip = {
      x: Math.round(Math.min(Math.max(0, box.x + box.width / 2 - cw / 2), 1200 - cw)),
      y: Math.round(Math.min(Math.max(0, box.y + box.height / 2 - ch / 2), 900 - ch)),
      width: cw,
      height: ch,
    };
  }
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
