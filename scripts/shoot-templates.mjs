/**
 * Screenshots every vendored template into public/templates/shots/<id>.jpg so the grid
 * can show a real thumbnail instead of a grey box, without mounting 21 iframes.
 *
 *   node scripts/shoot-templates.mjs [--only=id,id]
 */
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import puppeteer from 'puppeteer-core';
import { TEMPLATES } from '../src/lib/templates.generated.ts';

const OUT = 'public/templates/shots';
const PORT = 8899;
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };

const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
const list = only ? TEMPLATES.filter((t) => only.includes(t.id)) : TEMPLATES;

mkdirSync(OUT, { recursive: true });

const server = createServer((req, res) => {
  const path = join('public', decodeURIComponent((req.url || '/').split('?')[0]));
  if (!existsSync(path)) {
    res.writeHead(404).end('nope');
    return;
  }
  res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' });
  res.end(readFileSync(path));
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/chromium',
  headless: true,
  protocolTimeout: 120000,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars'],
});

const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });

for (const t of list) {
  await page.goto(`http://127.0.0.1:${PORT}/${t.file}`, { waitUntil: 'networkidle2', timeout: 60000 });
  // Vendored pages pull photography from jsDelivr, mostly with loading="lazy", so force
  // eager loading and walk the page once before shooting.
  await page.evaluate(async () => {
    document.querySelectorAll('img[loading="lazy"]').forEach((i) => i.setAttribute('loading', 'eager'));
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await new Promise((r) => setTimeout(r, 1500));
  await page.screenshot({ path: join(OUT, `${t.id}.jpg`), type: 'jpeg', quality: 72 });
  console.log(`  ✓ ${t.id}`);
}

await browser.close();
server.close();
console.log(`\n${list.length} shots → ${OUT}`);
