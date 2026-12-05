/**
 * Renders each site's home page to public/sites/shots/<id>.jpg so the grid shows a real
 * poster without loading six documents of iframes.
 */
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';
import { SITES, siteDoc } from '../src/lib/sites.ts';

const OUT = 'public/sites/shots';
// Serve the page from the dev server so the widget iframes stay same-origin and actually load.
const BASE = process.env.POSTER_BASE ?? 'http://127.0.0.1:8788';

mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/chromium',
  headless: true,
  protocolTimeout: 120000,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars'],
});

const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });

for (const site of SITES) {
  const tmp = `dist/__poster-${site.id}.html`;
  writeFileSync(tmp, siteDoc(site, site.pages[0].id, BASE));
  await page.goto(`${BASE}/__poster-${site.id}.html`, { waitUntil: 'load', timeout: 60000 });
  await page.evaluate(() => {
    for (const f of document.querySelectorAll('iframe[loading="lazy"]')) f.loading = 'eager';
  });
  await new Promise((r) => setTimeout(r, 3500));
  await page.screenshot({ path: join(OUT, `${site.id}.jpg`), type: 'jpeg', quality: 72 });
  rmSync(tmp, { force: true });
  console.log(`  ✓ ${site.id}`);
}

await browser.close();
console.log(`\n${SITES.length} shots → ${OUT}`);
