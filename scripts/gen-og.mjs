/**
 * Renders the social cards in public/og/. 1200×630, JPEG, one per section.
 * Re-run when the counts change: npm run shots:og (needs the dev server? no — plain HTML).
 */
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import { KITS } from '../src/lib/kits.generated.ts';
import { PAGES } from '../src/lib/landing.ts';
import { WIDGETS } from '../src/lib/registry.ts';
import { SITES } from '../src/lib/sites.ts';
import { TEMPLATES } from '../src/lib/templates.generated.ts';

const OUT = 'public/og';
mkdirSync(OUT, { recursive: true });

const cards = [
  {
    id: 'home',
    kicker: 'wowdgits',
    title: 'Web widgets you can actually copy',
    sub: 'Live preview, copy the HTML/CSS/JS, or embed in one line.',
    chips: [`${WIDGETS.length} widgets`, `${TEMPLATES.length} templates`, `${SITES.length} sites`, `${KITS.length} kits`],
  },
  {
    id: 'widgets',
    kicker: 'widget library',
    title: `${WIDGETS.length} hand-built web widgets`,
    sub: 'Glass, kinetic type, tri-state toggles, retro, data. Zero dependencies.',
    chips: ['copy the source', 'one-line embed', 'free'],
  },
  {
    id: 'templates',
    kicker: 'templates',
    title: `${TEMPLATES.length} open-source landing pages`,
    sub: 'Complete pages, one self-contained HTML file each. MIT licensed.',
    chips: ['SaaS', 'restaurant', 'portfolio', 'law firm', 'real estate'],
  },
  {
    id: 'skills',
    kicker: 'for agents',
    title: `${SKILLS.length} design skills an agent can follow`,
    sub: 'Frontend, UI/UX and motion — when to use each, the rules, what to avoid.',
    chips: ['layout', 'accessibility', 'forms', 'easing', 'choreography'],
  },
  {
    id: 'sites',
    kicker: 'sites',
    title: `${SITES.length} complete multi-page sites`,
    sub: 'Home, work, pricing, contact — assembled from the widget library.',
    chips: SITES.map((s) => s.kind),
  },
  {
    id: 'systems',
    kicker: 'systems',
    title: `${KITS.length} design systems, previewed live`,
    sub: 'Tokens and real CSS for the system you already use.',
    chips: ['Tailwind', 'shadcn/ui', 'daisyUI', 'Bootstrap', 'Bulma'],
  },
  {
    id: 'mcp',
    kicker: 'for agents',
    title: 'An MCP server with the whole library',
    sub: '18 tools: search widgets, fetch source, compose pages, load design skills.',
    chips: ['JSON-RPC', 'no auth', 'Cursor · Claude · VS Code'],
  },
  {
    id: 'faq',
    kicker: 'faq',
    title: 'Free, MIT, no build step',
    sub: 'Licence, cost, embedding and agent questions — answered in one line each.',
    chips: ['free', 'commercial use', 'no dependencies'],
  },
  {
    id: 'how',
    kicker: 'how to embed',
    title: 'Paste the source, or use one iframe',
    sub: 'Two ways to ship a widget. Neither needs a build step.',
    chips: ['copy HTML', 'iframe embed', '1 minute'],
  },
];

const page = (c) => `<!doctype html>
<html><head><meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet" />
<style>
  *{box-sizing:border-box;margin:0}
  body{width:1200px;height:630px;background:#0a0a0c;color:#ece9dd;font-family:'Bricolage Grotesque',system-ui,sans-serif;overflow:hidden;position:relative}
  .glow{position:absolute;inset:-30% -10% auto -10%;height:700px;background:
    radial-gradient(60% 60% at 22% 18%,rgba(216,255,74,.20),transparent 62%),
    radial-gradient(55% 55% at 78% 6%,rgba(139,108,255,.30),transparent 64%),
    radial-gradient(45% 45% at 62% 82%,rgba(72,220,255,.18),transparent 66%)}
  .grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px);background-size:64px 64px;mask-image:radial-gradient(70% 70% at 50% 40%,#000 45%,transparent 100%)}
  .wrap{position:relative;padding:64px 72px;height:100%;display:flex;flex-direction:column;justify-content:space-between}
  .brand{display:flex;align-items:center;gap:14px;font-size:30px;font-weight:800;letter-spacing:-.03em}
  .brand svg{width:34px;height:34px}
  .kicker{font-family:'JetBrains Mono',monospace;font-size:15px;letter-spacing:.22em;text-transform:uppercase;color:#d8ff4a}
  h1{font-size:74px;line-height:1.02;letter-spacing:-.035em;font-weight:800;max-width:1010px;margin:18px 0 20px}
  p{font-size:26px;line-height:1.35;color:#b9b5aa;max-width:900px}
  .chips{display:flex;gap:10px;flex-wrap:wrap}
  .chip{border:1px solid rgba(236,233,221,.22);border-radius:999px;padding:9px 16px;font-size:17px;color:#ece9dd;background:rgba(255,255,255,.04)}
  .foot{display:flex;justify-content:space-between;align-items:flex-end;gap:24px}
  .url{font-family:'JetBrains Mono',monospace;font-size:17px;color:#8f8b81}
</style></head>
<body>
  <div class="glow"></div><div class="grid"></div>
  <div class="wrap">
    <div>
      <div class="brand">
        <svg viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0b0b0d"/><path d="M12 22l7 22 6-15 6 15 7-22" stroke="#d8ff4a" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
        wowdgits
      </div>
      <div style="margin-top:52px">
        <div class="kicker">${c.kicker}</div>
        <h1>${c.title}</h1>
        <p>${c.sub}</p>
      </div>
    </div>
    <div class="foot">
      <div class="chips">${c.chips.map((x) => `<span class="chip">${x}</span>`).join('')}</div>
      <div class="url">wowdgits.pages.dev</div>
    </div>
  </div>
</body></html>`;

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/chromium',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--font-render-hinting=none'],
});
const tab = await browser.newPage();
await tab.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });

const tmp = 'public/og/__card.html';
for (const card of cards) {
  writeFileSync(tmp, page(card));
  await tab.goto(`file://${process.cwd()}/${tmp}`, { waitUntil: 'networkidle0', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 400));
  await tab.screenshot({ path: `${OUT}/${card.id}.jpg`, type: 'jpeg', quality: 82 });
  console.log(`  ✓ ${card.id}.jpg`);
}
rmSync(tmp, { force: true });
await browser.close();
console.log(`\n${cards.length} cards → ${OUT}`);
