/**
 * Vendors open-source landing pages as single self-contained HTML files.
 *
 *   node scripts/fetch-templates.mjs
 *
 * Each template is fetched from its own repository, its local CSS and JS inlined, and
 * its local images rewritten to jsDelivr so one file renders on its own. Licence and
 * source stay attached in src/lib/templates.generated.ts — nothing here is ours.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, relative } from 'node:path';

const OUT_DIR = 'public/templates';
const OUT_TS = 'src/lib/templates.generated.ts';

/** The collection: PaulleDemon/awesome-landing-pages (MIT) — one folder per page. */
const COLLECTION = {
  repo: 'PaulleDemon/awesome-landing-pages',
  branch: 'main',
  license: 'MIT',
  root: 'src',
  base: 'https://github.com/PaulleDemon/awesome-landing-pages',
};

const CATEGORY = {
  apps: 'App',
  law: 'Professional',
  ngo: 'Non-profit',
  others: 'Local business',
  portfolio: 'Portfolio',
  products: 'Product',
  realestate: 'Real estate',
  restaurant: 'Restaurant',
  saas: 'SaaS',
};

/** Name, one-line blurb and tags per folder — written by hand, not scraped. */
const META = {
  'apps/AISales': { name: 'AI Sales', blurb: 'An AI sales tool: dark hero, product shots, logo row and a pricing block.', tags: ['saas', 'dark', 'pricing'], keywords: ['ai', 'sales', 'crm', 'b2b', 'dashboard', 'pitch'] },
  'apps/chatorigin': { name: 'Chat Origin', blurb: 'A support-chat product page with a phone mock and a feature grid.', tags: ['app', 'chat', 'light'], keywords: ['chat', 'support', 'messaging', 'helpdesk', 'saas', 'customers'] },
  'apps/navigator': { name: 'Navigator', blurb: 'A navigation app landing page: map art, three steps, store badges.', tags: ['app', 'map', 'mobile'], keywords: ['navigation', 'maps', 'gps', 'driving', 'travel', 'mobile'] },
  'apps/traveler': { name: 'Traveler', blurb: 'A travel app page with a full-bleed photo hero and a testimonial row.', tags: ['app', 'travel', 'photo'], keywords: ['travel', 'trips', 'booking', 'holiday', 'tourism'] },
  'law/lawfire': { name: 'Lawfire', blurb: 'A law firm site: serif headings, practice areas, attorney cards.', tags: ['law', 'serif', 'corporate'], keywords: ['law', 'lawyer', 'attorney', 'legal', 'firm', 'consulting'] },
  'law/lawgroup': { name: 'Law Group', blurb: 'A corporate law practice page with a consultation form and case results.', tags: ['law', 'corporate', 'form'], keywords: ['law', 'lawyer', 'attorney', 'legal', 'firm', 'consulting', 'vegas'] },
  'ngo/project-africa': { name: 'Project Africa', blurb: 'A charity page: donation tiers, impact numbers and a story section.', tags: ['ngo', 'donation', 'impact'], keywords: ['charity', 'ngo', 'nonprofit', 'donation', 'cause', 'volunteer'] },
  'others/carwash': { name: 'Carwash', blurb: 'A local service page: booking form, price list and a photo strip.', tags: ['local', 'booking', 'services'], keywords: ['carwash', 'car', 'wash', 'detailing', 'local', 'service', 'booking'] },
  'portfolio/Jamie-portfolio': { name: 'Jamie', blurb: 'A designer portfolio: big type, project index, contact block.', tags: ['portfolio', 'type', 'minimal'], keywords: ['portfolio', 'designer', 'personal', 'freelance', 'resume', 'cv'] },
  'portfolio/bella': { name: 'Bella', blurb: 'A photographer portfolio: full-bleed gallery and a booking link.', tags: ['portfolio', 'photo', 'gallery'], keywords: ['portfolio', 'photographer', 'photos', 'personal', 'gallery'] },
  'portfolio/jrdev': { name: 'JR Dev', blurb: 'A developer portfolio: code-flavoured layout, stack list, project cards.', tags: ['portfolio', 'developer', 'dark'], keywords: ['portfolio', 'developer', 'engineer', 'resume', 'cv', 'personal'] },
  'portfolio/notion': { name: 'Notion Portfolio', blurb: 'A Notion-style personal site: projects and blog as separate pages.', tags: ['portfolio', 'editorial', 'multi-page'], keywords: ['portfolio', 'blog', 'notes', 'personal', 'writing', 'projects'] },
  'products/scooter': { name: 'Scooter', blurb: 'A product page for a scooter: spec table, colour switch, buy bar.', tags: ['product', 'ecommerce', 'specs'], keywords: ['product', 'scooter', 'ecommerce', 'shop', 'store', 'specs', 'buy'] },
  'realestate/brickproperty': { name: 'Brick Property', blurb: 'A real-estate agency page: listing cards, search bar, agent contact.', tags: ['realestate', 'listings', 'search'], keywords: ['realestate', 'property', 'houses', 'apartments', 'listings', 'agent'] },
  'restaurant/bistro': { name: 'Bistro', blurb: 'A restaurant page: menu, gallery, opening hours and a reservation block.', tags: ['restaurant', 'menu', 'booking'], keywords: ['restaurant', 'cafe', 'coffee', 'shop', 'bistro', 'food', 'menu', 'reservation', 'bar', 'bakery'] },
  'restaurant/nutrio': { name: 'Nutrio', blurb: 'A healthy-food delivery page with a plan chooser and a nutrition strip.', tags: ['restaurant', 'delivery', 'plans'], keywords: ['restaurant', 'food', 'delivery', 'healthy', 'menu', 'diet', 'meal'] },
  'saas/CelestialSaaS': { name: 'Celestial', blurb: 'A SaaS page with a gradient hero, feature grid and a three-plan table.', tags: ['saas', 'gradient', 'pricing'], keywords: ['saas', 'startup', 'software', 'gradient', 'pricing', 'landing'] },
  'saas/SaaS-AI': { name: 'SaaS AI', blurb: 'An AI product page: prompt demo, integrations row, FAQ.', tags: ['saas', 'ai', 'faq'], keywords: ['saas', 'ai', 'startup', 'software', 'automation', 'faq'] },
  'saas/SaaSyDark': { name: 'SaaSy Dark', blurb: 'A dark SaaS template: dashboard mock, brand logos, testimonial.', tags: ['saas', 'dark', 'dashboard'], keywords: ['saas', 'dark', 'startup', 'software', 'dashboard', 'analytics'] },
  'saas/finance': { name: 'Finance', blurb: 'A fintech page: numbers strip, security section, plan comparison.', tags: ['saas', 'finance', 'trust'], keywords: ['saas', 'fintech', 'finance', 'banking', 'money', 'security', 'payments'] },
  'saas/pixaai': { name: 'Pixa AI', blurb: 'An image-AI page: gallery of outputs, credits pricing, CTA.', tags: ['saas', 'ai', 'gallery'], keywords: ['saas', 'ai', 'images', 'generator', 'design', 'creative'] },
};

const slugOf = (folder) => folder.replace(/\//g, '-').toLowerCase();

const isLocal = (url) => !/^(https?:|\/\/|data:|#|mailto:|tel:|javascript:)/i.test(url);

function rewriteAssets(html, folder, cdnBase) {
  const rel = (p) => `${cdnBase}/${folder}/${p.replace(/^\.?\//, '')}`;
  const asset = /\.(png|jpe?g|svg|webp|gif|ico|mp4|webm|woff2?|ttf)$/i;
  return html
    .replace(/(src|href)="([^"]+)"/gi, (m, attr, p) => (isLocal(p) && asset.test(p) ? `${attr}="${rel(p)}"` : m))
    .replace(/url\((['"]?)([^)'"]+\.(png|jpe?g|svg|webp|gif|woff2?))\)/gi, (m, q, p) =>
      isLocal(p) ? `url(${rel(p)})` : m,
    );
}

function inlineLinks(html, dir, folder, cdnBase, baseDir) {
  return html.replace(/<link[^>]+rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/gi, (m, href) => {
    if (!isLocal(href)) return m;
    const file = join(dir, href.replace(/^\.\//, ''));
    if (!existsSync(file)) return m;
    const css = readFileSync(file, 'utf8').replace(/url\((['"]?)(\.\/|\.\.\/)?([^)'"]+)\1\)/gi, (mm, q, _d, p) => {
      if (!isLocal(p) || p.startsWith('data:')) return mm;
      const abs = join(dirname(file), p);
      const relPath = relative(baseDir, abs).replace(/\\/g, '/');
      return `url(${cdnBase}/${folder}/${relPath})`;
    });
    return `<style>/* ${href} */\n${css}\n</style>`;
  });
}

function inlineScripts(html, dir) {
  return html.replace(/<script[^>]+src="([^"]+)"[^>]*><\/script>/gi, (m, src) => {
    if (!isLocal(src)) return m;
    const file = join(dir, src.replace(/^\.\//, ''));
    if (!existsSync(file)) return m;
    return `<script>/* ${src} */\n${readFileSync(file, 'utf8')}\n</script>`;
  });
}

const run = async () => {
  const zip = join(tmpdir(), 'awesome-landing-pages.zip');
  const work = join(process.cwd(), 'tmp-tpl');
  if (!existsSync(zip)) {
    const url = `https://codeload.github.com/${COLLECTION.repo}/zip/refs/heads/${COLLECTION.branch}`;
    console.log('downloading', url);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`download failed: ${res.status}`);
    writeFileSync(zip, Buffer.from(await res.arrayBuffer()));
  }
  mkdirSync(work, { recursive: true });
  execFileSync('python3', ['-m', 'zipfile', '-e', zip, work], { stdio: 'inherit' });
  const root = readdirSync(work).find((d) => statSync(join(work, d)).isDirectory());
  if (!root) throw new Error('empty archive');
  const src = join(work, root, COLLECTION.root);
  const cdnBase = `https://cdn.jsdelivr.net/gh/${COLLECTION.repo}@${COLLECTION.branch}/${COLLECTION.root}`;

  mkdirSync(OUT_DIR, { recursive: true });
  const out = [];
  let n = 0;

  for (const [folder, meta] of Object.entries(META)) {
    const dir = join(src, folder);
    const index = join(dir, 'index.html');
    if (!existsSync(index)) {
      console.warn('skip (no index.html)', folder);
      continue;
    }
    let html = readFileSync(index, 'utf8');
    html = inlineLinks(html, dir, folder, cdnBase, src);
    html = inlineScripts(html, dir);
    html = rewriteAssets(html, folder, cdnBase);

    const slug = slugOf(folder);
    writeFileSync(join(OUT_DIR, `${slug}.html`), html);
    const kb = Math.round(Buffer.byteLength(html) / 1024);
    out.push(
      `  { id: '${slug}', name: ${JSON.stringify(meta.name)}, category: ${JSON.stringify(CATEGORY[folder.split('/')[0]] ?? 'Page')}, ` +
        `blurb: ${JSON.stringify(meta.blurb)}, tags: ${JSON.stringify(meta.tags)}, keywords: ${JSON.stringify(meta.keywords)}, file: 'templates/${slug}.html', kb: ${kb}, ` +
        `source: '${COLLECTION.base}/tree/${COLLECTION.branch}/${COLLECTION.root}/${folder}', license: '${COLLECTION.license}' },`,
    );
    n += 1;
    console.log(`  ✓ ${slug.padEnd(28)} ${String(kb).padStart(4)} kB`);
  }

  const ts = `// Generated by scripts/fetch-templates.mjs — do not edit by hand.
export interface Template {
  id: string;
  name: string;
  category: string;
  blurb: string;
  tags: string[];
  keywords: string[];
  file: string;
  kb: number;
  source: string;
  license: string;
}

export const TEMPLATES: Template[] = [
${out.join('\n')}
];

export const templateById = (id: string) => TEMPLATES.find((t: Template) => t.id === id);
`;
  writeFileSync(OUT_TS, ts);
  console.log(`\n${n} templates → ${OUT_DIR}, metadata → ${OUT_TS}`);
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
