import { KITS } from '../../src/lib/kits.generated';
import type { Kit } from '../../src/lib/kits';
import {
  designWidget,
  newBlock,
  renderDesign,
  type Block,
  type BlockKind,
  type Design,
} from '../../src/lib/compose';
import { defaults, embedUrl, iframeSnippet, resolveProps, sourceOf } from '../../src/lib/doc';
import { kitCss, kitRules } from '../../src/lib/kit-css';
import { BLOCK_CATALOGUE, BLOCK_KINDS, ORIGIN, PROMPTS, RESOURCES } from '../../src/lib/mcp-spec';
import { PAGES, landingDoc, pageWidgetCount } from '../../src/lib/landing';
import { SITES, siteById, siteDoc } from '../../src/lib/sites';
import { SKILLS, skillById, skillPrompt } from '../../src/lib/skills';
import { TEMPLATES, templateById } from '../../src/lib/templates.generated';
import { WIDGETS, WIDGET_MAP, familyOf } from '../../src/lib/registry';
import { llmsTxt, skillMarkdown } from '../../src/lib/agent-docs';
import { themeById } from '../../src/lib/tokens';
import { FAMILIES, type Props, type Widget } from '../../src/lib/types';

export type ToolContent =
  | { type: 'text'; text: string }
  | { type: 'resource_link'; uri: string; name: string; description?: string; mimeType?: string };

export interface ToolResult {
  content: ToolContent[];
  structuredContent?: Record<string, unknown>;
  isError?: boolean;
}

const text = (t: string): ToolContent => ({ type: 'text', text: t });
const link = (uri: string, name: string, description?: string, mimeType = 'text/html'): ToolContent => ({
  type: 'resource_link',
  uri,
  name,
  description,
  mimeType,
});

/** Tool arguments were unusable — a JSON-RPC -32602, not a tool error. */
export class InvalidParams extends Error {}

const enc = (value: unknown): string => {
  const json = JSON.stringify(value);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const dec = (raw: string): unknown => {
  const b64 = raw.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64.padEnd(Math.ceil(b64.length / 4) * 4, '='));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
};

const encodeCursor = (offset: number) => enc({ o: offset });
const decodeCursor = (cursor: unknown): number => {
  if (typeof cursor !== 'string' || !cursor) return 0;
  try {
    const v = dec(cursor) as { o?: number };
    return Math.max(0, Math.min(Number(v.o ?? 0) || 0, 10000));
  } catch {
    throw new InvalidParams('cursor is not a cursor returned by this server');
  }
};

const int = (v: unknown, fallback: number, min: number, max: number): number => {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(Math.trunc(n), max));
};

const strArg = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');

/* ---------------------------------------------------------------- search */

const SYNONYMS: Record<string, string[]> = {
  pricing: ['price', 'plan', 'tier', 'subscription'],
  price: ['pricing', 'plan'],
  chart: ['graph', 'plot', 'bar', 'line', 'donut', 'spark'],
  graph: ['chart', 'plot'],
  nav: ['navbar', 'navigation', 'menu', 'header'],
  menu: ['nav', 'dropdown', 'command'],
  toast: ['notification', 'snackbar', 'alert'],
  notification: ['toast', 'bell', 'alert'],
  loader: ['spinner', 'skeleton', 'shimmer', 'progress'],
  spinner: ['loader', 'loading'],
  toggle: ['switch'],
  form: ['input', 'field', 'validation'],
  hero: ['banner', 'landing', 'header'],
  table: ['grid', 'rows', 'list'],
  card: ['tile', 'panel'],
  avatar: ['profile', 'user', 'faces'],
  tabs: ['segmented', 'switcher'],
  modal: ['dialog', 'sheet', 'drawer', 'popover'],
  badge: ['pill', 'chip', 'status'],
  slider: ['range', 'carousel'],
  glass: ['glassify', 'blur', 'frosted'],
  retro: ['classic', 'vintage'],
  typography: ['type', 'kinetic', 'text'],
  data: ['stats', 'metric', 'kpi', 'chart'],
  animation: ['motion', 'kinetic', 'effect'],
  login: ['signin', 'auth', 'account'],
  checkout: ['payment', 'cart', 'billing'],
};

/** Filler words carry no information about which widget is wanted. */
const STOP = new Set(
  `a an the for of to in on at by and or with without my your our their me we i you it is are
   be been do does did have has had need want wants like make makes build create add some any this
   that these those there here what which who how when where why page pages site website section
   widget widgets block blocks component components please can could would should will just also
   more most very new best good great nice simple clean modern using use used onto into from about`
    .split(/\s+/)
    .filter(Boolean),
);

const words = (s: string) =>
  s
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 1 && !STOP.has(t));

function scoreWidget(w: Widget, term: string, weight: number): number {
  const name = w.name.toLowerCase();
  const nameWords = words(name);
  const id = w.id.toLowerCase();
  const blurb = w.blurb.toLowerCase();
  const tags = w.tags.map((t) => t.toLowerCase());
  const fam = familyOf(w).name.toLowerCase();

  let best = 0;
  if (nameWords.includes(term)) best = Math.max(best, 8);
  else if (name.includes(term)) best = Math.max(best, 5);
  if (tags.includes(term)) best = Math.max(best, 4);
  else if (tags.some((t) => t.startsWith(term))) best = Math.max(best, 3);
  else if (tags.some((t) => t.includes(term))) best = Math.max(best, 2.5);
  if (id.includes(term)) best = Math.max(best, 2);
  if (blurb.includes(term)) best = Math.max(best, 1.5);
  if (fam.includes(term)) best = Math.max(best, 1.2);
  return best * weight;
}

function rank(query: string, family: string): { widget: Widget; score: number; why: string[] }[] {
  const terms = [...new Set(words(query))];
  const scored: { widget: Widget; score: number; why: string[] }[] = [];
  for (const w of WIDGETS) {
    if (family && family !== 'all' && w.family !== family) continue;
    if (terms.length === 0) {
      scored.push({ widget: w, score: 1, why: [] });
      continue;
    }
    let score = 0;
    let best = 0;
    const why: string[] = [];
    for (const term of terms) {
      const own = scoreWidget(w, term, 1);
      const viaSynonym = (SYNONYMS[term] ?? []).reduce((acc, s) => Math.max(acc, scoreWidget(w, s, 0.55)), 0);
      const hit = Math.max(own, viaSynonym);
      if (hit >= 2 && why.length < 3) why.push(own >= 2 ? term : `${term}~`);
      best = Math.max(best, hit);
      score += hit;
    }
    // A blurb or family word alone is not a match — that is what made every query return the library.
    if (best < 2) continue;
    scored.push({ widget: w, score: Math.round(score * 100) / 100, why });
  }
  scored.sort((a, b) => b.score - a.score || a.widget.name.localeCompare(b.widget.name));
  return scored;
}

/* ---------------------------------------------------------------- shapes */

function widgetCard(w: Widget, origin: string, score?: number) {
  const fam = familyOf(w);
  return {
    id: w.id,
    name: w.name,
    family: fam.id,
    familyName: fam.name,
    blurb: w.blurb,
    tags: w.tags,
    height: w.height ?? 320,
    deps: (w.deps ?? []).map((d) => d.name),
    url: `${origin}/w/${w.id}`,
    embed: embedUrl(w, defaults(w), origin),
    ...(score !== undefined ? { score } : {}),
  };
}

function widgetPayload(w: Widget, props: Props, origin: string) {
  const controls = (w.controls ?? []).map((c) => ({ key: c.key, label: c.label, type: c.type }));
  const allowed = new Set((w.controls ?? []).map((c) => c.key));
  const ignoredProps = Object.keys(props).filter((k) => !allowed.has(k));
  const clean: Props = {};
  for (const [k, v] of Object.entries(props)) if (allowed.has(k)) clean[k] = v;
  const effective = resolveProps(w, clean);
  const src = sourceOf(w, effective);
  const url = embedUrl(w, effective, origin);
  const fam = familyOf(w);
  return {
    id: w.id,
    name: w.name,
    family: fam.id,
    familyName: fam.name,
    blurb: w.blurb,
    tags: w.tags,
    height: w.height ?? 320,
    deps: (w.deps ?? []).map((d) => d.name),
    controls,
    props: effective as Record<string, string | number | boolean>,
    ignoredProps,
    html: src.html,
    css: src.css,
    js: src.js ?? '',
    embedUrl: url,
    pageUrl: `${origin}/w/${w.id}`,
    snippet: iframeSnippet(url, w),
  };
}

function kitCard(k: Kit) {
  return {
    id: k.id,
    name: k.name,
    kind: k.kind,
    note: k.note,
    primary: k.primary,
    bg: k.bg,
    radius: k.radius,
    source: k.source,
    license: k.license,
  };
}

function kitPayload(k: Kit) {
  return {
    id: k.id,
    name: k.name,
    kind: k.kind,
    note: k.note,
    source: k.source,
    license: k.license,
    tokens: {
      bg: k.bg,
      surface: k.surface,
      ink: k.ink,
      muted: k.muted,
      border: k.border,
      primary: k.primary,
      onPrimary: k.onPrimary,
      accent2: k.accent2,
      radius: k.radius,
      borderWidth: k.borderWidth,
      pill: k.pill,
      space: k.space,
      tracking: k.tracking,
      uppercase: k.uppercase,
      font: k.font,
      shadow: k.shadow,
      typeScale: k.typeScale,
    },
    css: kitCss(k),
    rules: kitRules(k),
  };
}


/* ------------------------------------------------------------- kit lookup */

const KIT_ALIASES: Record<string, string> = {
  shadcn: 'shadcn-zinc',
  'shadcn-ui': 'shadcn-zinc',
  shadcnui: 'shadcn-zinc',
  daisyui: 'daisy-light',
  daisy: 'daisy-light',
  'daisy-ui': 'daisy-light',
  material: 'material-3',
  material3: 'material-3',
  'material-design': 'material-3',
  m3: 'material-3',
  materialyou: 'material-you',
  tailwindcss: 'tailwind',
  'tailwind-css': 'tailwind',
  'material-ui': 'mui',
  materialui: 'mui',
  fluent: 'fluent-2',
  'fluent-ui': 'fluent-ui-react',
  fluentui: 'fluent-ui-react',
  antd: 'ant-design',
  'ibm-carbon': 'carbon',
  shopify: 'polaris',
  github: 'primer',
  lightning: 'salesforce',
  slds: 'salesforce',
  'gov.uk': 'govuk',
  win98: '98css',
  windows98: '98css',
  nes: 'nescss',
  'nes-css': 'nescss',
  picocss: 'pico',
  bs5: 'bootstrap',
  adobe: 'spectrum',
  openprops: 'open-props',
  ios: 'apple',
  'ios-hig': 'apple',
  'apple-hig': 'apple',
  macos: 'apple',
  windows: 'fluent-2',
  comfy: 'comfyui',
  'comfy-ui': 'comfyui',
  'radix': 'radix-indigo',
  'radix-ui': 'radix-indigo',
  catppuccin: 'catppuccin-mocha',
  solarized: 'solarized-dark',
  tokyo: 'tokyo-night',
  'chakra-ui': 'chakra',
  'design-system': 'atlassian',
  uswds: 'govuk',
  dsfr: 'govuk',
};

export function resolveKit(raw: string): { kit?: Kit; suggestions: string[] } {
  const wanted = raw.trim();
  const lower = wanted.toLowerCase();

  const exact = KITS.find((k) => k.id === wanted);
  if (exact) return { kit: exact, suggestions: [] };

  const alias = KIT_ALIASES[lower];
  if (alias) {
    const kit = KITS.find((k) => k.id === alias);
    if (kit) return { kit, suggestions: [] };
  }

  const byId = KITS.find((k) => k.id.toLowerCase() === lower);
  if (byId) return { kit: byId, suggestions: [] };

  const byName = KITS.find((k) => k.name.toLowerCase() === lower);
  if (byName) return { kit: byName, suggestions: [] };

  const prefixed = KITS.filter((k) => k.id.startsWith(lower) || k.name.toLowerCase().startsWith(lower));
  if (prefixed.length === 1) return { kit: prefixed[0], suggestions: [] };

  const loose = KITS.filter((k) => k.id.includes(lower) || k.name.toLowerCase().includes(lower));
  if (prefixed.length > 1) return { kit: undefined, suggestions: prefixed.slice(0, 5).map((k) => k.id) };
  if (loose.length) return { kit: undefined, suggestions: loose.slice(0, 5).map((k) => k.id) };

  // No substring match: rank by shared opening letters so a typo still lands somewhere useful.
  const scored = KITS.map((k) => {
    let i = 0;
    while (i < lower.length && i < k.id.length && k.id[i] === lower[i]) i++;
    return { id: k.id, score: i };
  })
    .filter((x) => x.score >= 3)
    .sort((a, b) => b.score - a.score);
  return { kit: undefined, suggestions: scored.slice(0, 5).map((x) => x.id) };
}

/* ---------------------------------------------------------------- compose */

function blocksFrom(input: unknown): Block[] {
  if (input === undefined || input === null) {
    return [newBlock('heading'), newBlock('text'), newBlock('actions')];
  }
  if (!Array.isArray(input)) throw new InvalidParams('blocks must be an array');
  if (input.length === 0) throw new InvalidParams('blocks must contain at least one block');
  if (input.length > 24) throw new InvalidParams('blocks is limited to 24 items');

  return input.map((raw, i) => {
    if (!raw || typeof raw !== 'object') throw new InvalidParams(`blocks[${i}] must be an object`);
    const r = raw as Record<string, unknown>;
    const kind = String(r.kind ?? '');
    if (!BLOCK_KINDS.includes(kind as BlockKind)) {
      throw new InvalidParams(
        `blocks[${i}].kind "${kind}" is not a block. Valid kinds: ${BLOCK_KINDS.join(', ')}.`,
      );
    }
    const base = newBlock(kind as BlockKind);
    return {
      ...base,
      ...(typeof r.text === 'string' ? { text: r.text } : {}),
      ...(typeof r.label === 'string' ? { label: r.label } : {}),
      ...(typeof r.primary === 'string' ? { primary: r.primary } : {}),
      ...(typeof r.secondary === 'string' ? { secondary: r.secondary } : {}),
      ...(typeof r.value === 'number' ? { value: r.value } : {}),
      ...(typeof r.seed === 'string' ? { seed: r.seed } : {}),
      ...(typeof r.items === 'string' ? { items: r.items } : {}),
      ...(typeof r.on === 'boolean' ? { on: r.on } : {}),
    };
  });
}

function designFrom(args: Record<string, unknown>): Design {
  const requested = strArg(args.kit) || 'tailwind';
  const { kit, suggestions } = resolveKit(requested);
  if (!kit) {
    throw new InvalidParams(
      `kit "${requested}" does not exist.${suggestions.length ? ` Closest: ${suggestions.join(', ')}.` : ''} Call list_kits for the full list.`,
    );
  }
  const kitId = kit.id;
  const layout = args.layout === 'panel' || args.layout === 'bare' ? args.layout : 'card';
  const direction = args.direction === 'row' ? 'row' : 'column';
  const align = args.align === 'center' ? 'center' : 'start';
  return {
    name: strArg(args.name) || 'Composed component',
    theme: kitId,
    layout,
    direction,
    align,
    gap: int(args.gap, 16, 0, 64),
    padding: int(args.padding, 28, 0, 96),
    width: int(args.width, 520, 280, 900),
    height: int(args.height, 420, 120, 1200),
    blocks: blocksFrom(args.blocks),
  };
}

function previewUrl(payload: unknown, origin: string): string {
  return `${origin}/preview?d=${enc(payload)}`;
}

function pageDocument(kit: Kit, title: string, subtitle: string, sections: { title: string; design: Design }[]) {
  const theme = kit.id;
  const head = `<header class="pg-head">
  <p class="pg-eyebrow">${kit.name}</p>
  <h1>${title}</h1>
  ${subtitle ? `<p class="pg-sub">${subtitle}</p>` : ''}
</header>`;
  const rendered = sections.map((s) => ({
    title: s.title,
    html: renderDesign({ ...s.design, theme }).html,
    css: renderDesign({ ...s.design, theme }).css,
  }));
  const body = rendered
    .map((s) => `<section class="pg-sec">\n  <h2>${s.title}</h2>\n  ${s.html}\n</section>`)
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
<style>
${kitCss(kit)}
*,*::before,*::after{box-sizing:border-box}
body{margin:0;background:var(--wk-bg);color:var(--wk-ink);font-family:var(--wk-font);font-size:var(--wk-body);line-height:1.6}
.pg{width:min(100%,1080px);margin:0 auto;padding:48px 20px 64px;display:flex;flex-direction:column;gap:32px}
.pg-head h1{font-size:var(--wk-display);letter-spacing:var(--wk-tracking);margin:6px 0 10px}
.pg-eyebrow{font-family:ui-monospace,monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--wk-muted);margin:0}
.pg-sub{color:var(--wk-muted);margin:0;max-width:60ch}
.pg-sec h2{font-size:var(--wk-h2);letter-spacing:var(--wk-tracking);margin:0 0 12px}
${rendered.map((r) => r.css).join('\n')}
</style>
</head>
<body>
<main class="pg">
${head}
${body}
</main>
</body>
</html>`;
}

/* ---------------------------------------------------------------- tools */

function listFamilies(origin: string): ToolResult {
  const families = FAMILIES.map((f) => ({
    id: f.id,
    name: f.name,
    tagline: f.tagline,
    count: WIDGETS.filter((w) => w.family === f.id).length,
  }));
  const lines = families.map((f) => `- **${f.name}** (${f.id}) — ${f.count} widgets. ${f.tagline}`);
  return {
    content: [text(`# ${WIDGETS.length} widgets in ${families.length} families\n\n${lines.join('\n')}`)],
    structuredContent: { total: WIDGETS.length, families },
  };
}

function searchWidgets(args: Record<string, unknown>, origin: string): ToolResult {
  const query = strArg(args.query);
  const family = strArg(args.family) || 'all';
  if (family !== 'all' && !FAMILIES.some((f) => f.id === family)) {
    throw new InvalidParams(`family "${family}" does not exist. Use one of: ${FAMILIES.map((f) => f.id).join(', ')}, all.`);
  }
  const limit = int(args.limit, 12, 1, 50);
  const offset = decodeCursor(args.cursor);
  const ranked = rank(query, family);
  const sort = strArg(args.sort) || (query ? 'relevance' : 'name');
  if (sort === 'name') ranked.sort((a, b) => a.widget.name.localeCompare(b.widget.name));

  const page = ranked.slice(offset, offset + limit);
  const next = offset + limit < ranked.length ? encodeCursor(offset + limit) : null;
  const widgets = page.map((p) => ({
    ...widgetCard(p.widget, origin, query ? p.score : undefined),
    ...(p.why.length ? { match: p.why } : {}),
  }));

  const header = query
    ? `${ranked.length} match${ranked.length === 1 ? '' : 'es'} for “${query}”${family !== 'all' ? ` in ${family}` : ''}`
    : `${ranked.length} widget${ranked.length === 1 ? '' : 's'}${family !== 'all' ? ` in ${family}` : ''}`;

  if (query && ranked.length === 0) {
    const near = rank('', family).slice(0, 5).map((p) => p.widget);
    return {
      content: [
        text(
          `# Nothing matches “${query}”${family !== 'all' ? ` in ${family}` : ''}\n\n` +
            `The library has no widget for that exact idea. Either search a different word (list_families shows the ten families), ` +
            `or use a ready-made template: call list_templates with q="${query}".\n\n` +
            `**Popular starting points:** ${near.map((w) => `\`${w.id}\``).join(', ')}`,
        ),
      ],
      structuredContent: { total: 0, count: 0, nextCursor: null, widgets: [], suggestions: near.map((w) => w.id) },
    };
  }
  const body = widgets
    .map((w) => `- **${w.name}** \`${w.id}\` — ${w.blurb} _(${w.familyName}, ${w.height}px)_`)
    .join('\n');

  return {
    content: [
      text(`# ${header}\n\n${body || '_Nothing matched. Try a broader word, or list_families._'}${next ? `\n\n_More results: pass cursor "${next}"._` : ''}`),
      ...widgets.slice(0, 5).map((w) => link(w.url, w.name, w.blurb)),
    ],
    structuredContent: { total: ranked.length, count: widgets.length, nextCursor: next, widgets },
  };
}

function getWidget(args: Record<string, unknown>, origin: string): ToolResult {
  const id = strArg(args.id);
  const w = WIDGET_MAP.get(id);
  if (!w) {
    const near = rank(id, 'all').slice(0, 3).map((r) => r.widget.id);
    return {
      content: [
        text(
          `No widget with id "${id}".${near.length ? ` Closest: ${near.map((n) => `\`${n}\``).join(', ')}.` : ''} Call search_widgets first.`,
        ),
      ],
      isError: true,
    };
  }
  const props = (args.props && typeof args.props === 'object' ? args.props : {}) as Props;
  const p = widgetPayload(w, props, origin);
  const format = strArg(args.format) || 'all';

  if (format !== 'all') {
    const body =
      format === 'html' ? p.html : format === 'css' ? p.css : format === 'js' ? p.js : p.snippet;
    const lang = format === 'snippet' ? 'html' : format;
    if (format === 'js' && !p.js) {
      return {
        content: [text(`\`${w.id}\` ships no JavaScript — the HTML and CSS are enough.`)],
        structuredContent: p,
      };
    }
    return {
      content: [
        text(`\`\`\`${lang}\n${body}\n\`\`\``),
        link(p.pageUrl, w.name, w.blurb),
        link(p.embedUrl, `${w.name} (live)`, 'Iframe URL', 'text/html'),
      ],
      structuredContent: p,
    };
  }

  const controls = p.controls.length
    ? p.controls.map((c) => `- \`${c.key}\` (${c.type}) — ${c.label}`).join('\n')
    : '- none';
  const md = `# ${w.name}

${w.blurb}

**Family** ${p.familyName} · **height** ${p.height}px · **deps** ${p.deps.length ? p.deps.join(', ') : 'none'}
**Page** ${p.pageUrl}
**Embed** ${p.embedUrl}
${p.ignoredProps.length ? `\n_Ignored props (not controls of this widget): ${p.ignoredProps.join(', ')}_\n` : ''}
## HTML
\`\`\`html
${p.html}
\`\`\`

## CSS
\`\`\`css
${p.css}
\`\`\`
${p.js ? `\n## JS\n\`\`\`js\n${p.js}\n\`\`\`\n` : ''}
## Props
${controls}

## Iframe
\`\`\`html
${p.snippet}
\`\`\``;

  return {
    content: [
      text(md),
      link(p.pageUrl, w.name, w.blurb),
      link(p.embedUrl, `${w.name} (live)`, 'Iframe URL', 'text/html'),
    ],
    structuredContent: p,
  };
}

function listKits(args: Record<string, unknown>, origin: string): ToolResult {
  const kind = strArg(args.kind);
  if (kind && kind !== 'ds' && kind !== 'brand') throw new InvalidParams('kind must be "ds" or "brand"');
  const q = strArg(args.query).toLowerCase();
  const limit = int(args.limit, 40, 1, 100);
  const offset = decodeCursor(args.cursor);

  const hits = KITS.filter(
    (k) =>
      (!kind || k.kind === kind) &&
      (!q || k.name.toLowerCase().includes(q) || k.note.toLowerCase().includes(q) || k.id.includes(q)),
  );
  const page = hits.slice(offset, offset + limit);
  const next = offset + limit < hits.length ? encodeCursor(offset + limit) : null;
  const kits = page.map(kitCard);
  const body = kits
    .map((k) => `- **${k.name}** \`${k.id}\` — ${k.note} _(${k.kind === 'ds' ? 'system' : 'brand'}, ${k.radius}px, ${k.license})_`)
    .join('\n');

  return {
    content: [
      text(
        `# ${hits.length} kit${hits.length === 1 ? '' : 's'}${kind ? ` (${kind})` : ''}${q ? ` matching “${q}”` : ''}\n\n${body || '_Nothing matched._'}${next ? `\n\n_More: cursor "${next}"._'` : ''}`,
      ),
      ...kits.slice(0, 5).map((k) => link(`${origin}/systems/${k.id}`, k.name, k.note)),
    ],
    structuredContent: { total: hits.length, count: kits.length, nextCursor: next, kits },
  };
}

function getKit(args: Record<string, unknown>, origin: string): ToolResult {
  const id = strArg(args.id);
  const { kit: k, suggestions } = resolveKit(id);
  if (!k) {
    return {
      content: [
        text(
          `No kit with id "${id}".${suggestions.length ? ` Did you mean ${suggestions.map((n) => `\`${n}\``).join(', ')}?` : ''} Call list_kits.`,
        ),
      ],
      isError: true,
    };
  }
  const p = kitPayload(k);
  const md = `# ${k.name} (${k.kind === 'ds' ? 'design system' : 'brand'})

${k.note}

**Source** ${k.source} · **licence** ${k.license}

## Tokens
- background ${k.bg} · surface ${k.surface} · border ${k.border}
- ink ${k.ink} · muted ${k.muted}
- primary ${k.primary} on ${k.onPrimary} · secondary ${k.accent2}
- radius ${k.radius}px · controls ${k.pill > 0.6 ? 'pill' : `${Math.max(2, Math.round(k.radius * 0.75))}px`} · hairline ${k.borderWidth}px
- type ${k.typeScale.join(' / ')}rem · tracking ${k.tracking}em · ${k.uppercase ? 'uppercase labels' : 'sentence case'}
- spacing unit ${k.space}px · font ${k.font}
- shadow ${k.shadow}

## Rules
${kitRules(k)}

## CSS
\`\`\`css
${kitCss(k)}
\`\`\``;

  return {
    content: [text(md), link(`${origin}/systems/${k.id}`, k.name, k.note)],
    structuredContent: p,
  };
}

function listBlocks(origin: string): ToolResult {
  const body = BLOCK_CATALOGUE.map((b) => {
    const fields = b.fields.length
      ? b.fields.map((f) => `\`${f.name}\` (${f.type})`).join(', ')
      : 'no fields';
    return `- **${b.kind}** — ${b.hint}. ${fields}`;
  }).join('\n');
  return {
    content: [
      text(
        `# ${BLOCK_CATALOGUE.length} blocks for compose_design and create_widget\n\n${body}\n\nEvery block also takes \`kind\`. Order matters: they render top to bottom (or left to right when direction is row).`,
      ),
    ],
    structuredContent: { blocks: BLOCK_CATALOGUE },
  };
}

function composeDesign(args: Record<string, unknown>, origin: string): ToolResult {
  const d = designFrom(args);
  const src = renderDesign(d);
  const url = previewUrl(d, origin);
  return {
    content: [
      text(
        `# ${d.name}\n\n**Kit** ${d.theme} · **${d.blocks.length} blocks** · ${d.layout}, ${d.direction}, ${d.width}×${d.height}\n**Preview** ${url}\n\n## HTML\n\`\`\`html\n${src.html}\n\`\`\`\n\n## CSS\n\`\`\`css\n${src.css}\n\`\`\``,
      ),
      link(url, `${d.name} (preview)`, 'Renders this composition'),
      link(`${origin}/studio`, 'Open in the studio', 'Edit it by hand'),
    ],
    structuredContent: {
      name: d.name,
      kit: d.theme,
      html: src.html,
      css: src.css,
      previewUrl: url,
      studioUrl: `${origin}/studio`,
      blockCount: d.blocks.length,
    },
  };
}

function composePage(args: Record<string, unknown>, origin: string): ToolResult {
  const requested = strArg(args.kit);
  const { kit, suggestions } = resolveKit(requested);
  if (!kit) {
    throw new InvalidParams(
      `kit "${requested}" does not exist.${suggestions.length ? ` Closest: ${suggestions.join(', ')}.` : ''} Call list_kits for ids.`,
    );
  }
  const kitId = kit.id;
  const title = strArg(args.title);
  if (!title) throw new InvalidParams('title is required');
  const subtitle = strArg(args.subtitle);
  const raw = Array.isArray(args.sections) ? (args.sections as Record<string, unknown>[]) : [];
  if (raw.length > 10) throw new InvalidParams('sections is limited to 10');

  const sections = raw.map((s, i) => {
    if (!s || typeof s !== 'object') throw new InvalidParams(`sections[${i}] must be an object`);
    const design = designFrom({ ...(s.design as Record<string, unknown>), kit: kitId, name: strArg(s.title) || `Section ${i + 1}` });
    return { title: strArg(s.title) || `Section ${i + 1}`, design };
  });
  if (sections.length === 0) {
    sections.push({ title: 'Overview', design: designFrom({ kit: kitId, blocks: undefined }) });
  }

  const html = pageDocument(kit, title, subtitle, sections);
  const url = previewUrl({ kit: kitId, title, subtitle, sections }, origin);
  return {
    content: [
      text(`# ${title}\n\n**Kit** ${kit.name} · **${sections.length} sections**\n**Preview** ${url}\n\n\`\`\`html\n${html}\n\`\`\``),
      link(url, `${title} (preview)`, 'Renders the page'),
    ],
    structuredContent: { title, kit: kitId, sections: sections.length, html, previewUrl: url },
  };
}

function createWidget(args: Record<string, unknown>, origin: string): ToolResult {
  const name = strArg(args.name);
  if (!name) throw new InvalidParams('name is required');
  const d = designFrom({ ...args, name });
  const w = designWidget(d);
  const src = sourceOf(w, defaults(w));
  const url = previewUrl(d, origin);
  return {
    content: [
      text(
        `# ${name}\n\n**Kit** ${d.theme} · ${d.height}px · new widget, not in the library\n**Preview** ${url}\n\n## HTML\n\`\`\`html\n${src.html}\n\`\`\`\n\n## CSS\n\`\`\`css\n${src.css}\n\`\`\`${src.js ? `\n\n## JS\n\`\`\`js\n${src.js}\n\`\`\`` : ''}\n\nKeep the class names if you edit it; they are scoped and will not collide.`,
      ),
      link(url, `${name} (preview)`, 'Renders the widget'),
    ],
    structuredContent: {
      name,
      kit: d.theme,
      height: d.height,
      html: src.html,
      css: src.css,
      js: src.js ?? '',
      previewUrl: url,
    },
  };
}


function listPages(origin: string): ToolResult {
  const pages = PAGES.map((p) => ({
    id: p.id,
    name: p.name,
    blurb: p.blurb,
    kit: p.kit,
    widgets: pageWidgetCount(p),
    sections: p.sections.map((s) => s.heading),
  }));
  const body = pages.map((p) => `- **${p.name}** \`${p.id}\` — ${p.widgets} widgets on kit \`${p.kit}\`. ${p.blurb}`).join('\n');
  return {
    content: [
      text(`# ${pages.length} ready pages\n\n${body}\n\nCall get_page for the full document.`),
      ...pages.slice(0, 4).map((p) => link(`${origin}/pages/${p.id}`, p.name, p.blurb)),
    ],
    structuredContent: { pages },
  };
}

function getPage(args: Record<string, unknown>, origin: string): ToolResult {
  const id = strArg(args.id);
  const page = PAGES.find((p) => p.id === id);
  if (!page) {
    return {
      content: [
        text(`No page "${id}". Available: ${PAGES.map((p) => `\`${p.id}\``).join(', ')}.`),
      ],
      isError: true,
    };
  }
  const html = landingDoc(page, origin);
  return {
    content: [
      text(`# ${page.name}\n\n${page.blurb}\n\n**Kit** ${page.kit} · **${pageWidgetCount(page)} widgets**\n\n\`\`\`html\n${html}\n\`\`\``),
      link(`${origin}/pages/${page.id}`, page.name, 'Live page'),
    ],
    structuredContent: {
      id: page.id,
      name: page.name,
      kit: page.kit,
      widgets: pageWidgetCount(page),
      html,
      previewUrl: `${origin}/pages/${page.id}`,
    },
  };
}

function getSkill(origin: string): ToolResult {
  return {
    content: [text(skillMarkdown()), link(`${origin}/skill.md`, 'skill.md', 'Hosted copy', 'text/markdown')],
    structuredContent: {
      markdown: skillMarkdown(),
      installPath: '.agents/skills/wowdgits/SKILL.md',
      url: `${origin}/skill.md`,
    },
  };
}


/* ------------------------------------------------------ templates & sites */

function listTemplates(args: Record<string, unknown>, origin: string): ToolResult {
  const q = strArg(args.q).toLowerCase();
  const category = strArg(args.category).toLowerCase();
  const limit = int(args.limit, 20, 1, 50);

  const terms = q.split(/[^a-z0-9]+/).filter((w) => w.length > 1);
  const scored = TEMPLATES.map((t) => {
    const hay = `${t.name} ${t.blurb} ${t.category} ${t.tags.join(' ')} ${t.keywords.join(' ')}`.toLowerCase();
    const hits = terms.filter((w) => hay.includes(w)).length;
    const strong = terms.filter((w) => `${t.keywords.join(' ')} ${t.tags.join(' ')}`.toLowerCase().includes(w)).length;
    return { t, score: hits + strong };
  });
  const rows = scored
    .filter((r) => (!category || r.t.category.toLowerCase() === category) && (!terms.length || r.score > 0))
    .sort((a, b) => b.score - a.score || a.t.name.localeCompare(b.t.name))
    .map((r) => r.t);

  const page = rows.slice(0, limit).map((t) => ({
    id: t.id,
    name: t.name,
    category: t.category,
    blurb: t.blurb,
    tags: t.tags,
    license: t.license,
    source: t.source,
    previewUrl: `${origin}/templates/${t.id}`,
    fileUrl: `${origin}/t/${t.id}`,
    kb: t.kb,
  }));

  const body = page
    .map((t) => `- **${t.name}** \`${t.id}\` — ${t.blurb} _(${t.category}, ${t.kb} kB, ${t.license})_`)
    .join('\n');

  return {
    content: [
      text(
        `# ${rows.length} template${rows.length === 1 ? '' : 's'}${q ? ` for “${args.q}”` : ''}${category ? ` in ${category}` : ''}\n\n` +
          `${body || '_Nothing matched._'}\n\nCall get_template with an id to get the whole HTML file.`,
      ),
      ...page.slice(0, 5).map((t) => link(t.previewUrl, t.name, t.blurb)),
    ],
    structuredContent: { total: rows.length, templates: page },
  };
}

async function getTemplate(args: Record<string, unknown>, origin: string): Promise<ToolResult> {
  const id = strArg(args.id);
  const t = templateById(id);
  if (!t) {
    const near = TEMPLATES.filter((x) => x.id.includes(id.slice(0, 4))).slice(0, 3).map((x) => `\`${x.id}\``);
    return {
      content: [text(`No template "${id}".${near.length ? ` Closest: ${near.join(', ')}.` : ''} Call list_templates.`)],
      isError: true,
    };
  }
  const format = strArg(args.format) || 'html';
  const previewUrl = `${origin}/templates/${t.id}`;
  const fileUrl = `${origin}/t/${t.id}`;
  const meta = {
    id: t.id,
    name: t.name,
    category: t.category,
    license: t.license,
    source: t.source,
    previewUrl,
    fileUrl,
  };

  if (format === 'url' || format === 'info') {
    return {
      content: [
        text(
          `# ${t.name}\n\n${t.blurb}\n\n**File** ${fileUrl}\n**Preview** ${previewUrl}\n**Licence** ${t.license} — ${t.source}`,
        ),
        link(previewUrl, t.name, 'Preview'),
      ],
      structuredContent: meta,
    };
  }

  const res = await fetch(fileUrl);
  if (!res.ok) {
    return {
      content: [text(`Could not read ${fileUrl} (HTTP ${res.status}). Use the URL directly.`)],
      structuredContent: meta,
      isError: true,
    };
  }
  const html = await res.text();
  const cap = 60000;
  const cut = html.length > cap;
  const body = cut ? `${html.slice(0, cap)}\n<!-- truncated; full file at ${fileUrl} -->` : html;

  return {
    content: [
      text(`# ${t.name}\n\n${t.blurb}\n\n**Licence** ${t.license} · ${t.source}${cut ? `\n\n_The file is ${Math.round(html.length / 1024)} kB — truncated below. Full copy: ${fileUrl}_` : ''}\n\n\`\`\`html\n${body}\n\`\`\``),
      link(fileUrl, `${t.id}.html`, 'The file'),
    ],
    structuredContent: { ...meta, html: body, truncated: cut },
  };
}

function listSites(_args: Record<string, unknown>, origin: string): ToolResult {
  const sites = SITES.map((s) => ({
    id: s.id,
    name: s.name,
    kind: s.kind,
    kit: s.kit,
    blurb: s.blurb,
    pages: s.pages.map((p) => p.id),
    previewUrl: `${origin}/sites/${s.id}`,
  }));
  return {
    content: [
      text(
        `# ${sites.length} complete sites\n\n${sites.map((s) => `- **${s.name}** \`${s.id}\` — ${s.blurb} _(${s.kind}, pages: ${s.pages.join(', ')})_`).join('\n')}`,
      ),
    ],
    structuredContent: { sites },
  };
}

function getSite(args: Record<string, unknown>, origin: string): ToolResult {
  const id = strArg(args.id);
  const site = siteById(id);
  if (!site) {
    return {
      content: [text(`No site "${id}". Sites: ${SITES.map((s) => s.id).join(', ')}.`)],
      isError: true,
    };
  }
  const wanted = strArg(args.page) || site.pages[0].id;
  const page = site.pages.find((p) => p.id === wanted);
  if (!page) {
    return {
      content: [text(`"${site.name}" has no page "${wanted}". Pages: ${site.pages.map((p) => p.id).join(', ')}.`)],
      isError: true,
    };
  }
  const html = siteDoc(site, page.id, origin);
  return {
    content: [
      text(`# ${site.name} — ${page.name}\n\n${page.description}\n\n**Kit** ${site.kit} · **pages** ${site.pages.map((p) => p.id).join(', ')}\n\n\`\`\`html\n${html}\n\`\`\``),
      link(`${origin}/sites/${site.id}/${page.id}`, `${site.name} / ${page.name}`, 'Preview'),
    ],
    structuredContent: {
      id: site.id,
      name: site.name,
      page: page.id,
      kit: site.kit,
      pages: site.pages.map((p) => p.id),
      html,
    },
  };
}

/* ---------------------------------------------------------- design skills */

function listDesignSkills(args: Record<string, unknown>, origin: string): ToolResult {
  const q = strArg(args.q).toLowerCase();
  const category = strArg(args.category);
  const limit = int(args.limit, 20, 1, 120);

  const terms = q.split(/[^a-z0-9]+/).filter((w) => w.length > 1);
  const pool = SKILLS.filter((k) => !category || category === 'all' || k.category.toLowerCase() === category.toLowerCase());
  const ranked = pool
    .map((k) => {
      const head = `${k.name} ${k.title} ${k.category}`.toLowerCase();
      const desc = k.description.toLowerCase();
      const body = k.body.toLowerCase();
      const score = terms.reduce((n, t) => n + (head.includes(t) ? 6 : 0) + (desc.includes(t) ? 3 : 0) + (body.includes(t) ? 1 : 0), 0);
      return { k, score };
    })
    .filter((x) => (terms.length ? x.score > 0 : true))
    .sort((a, b) => b.score - a.score || a.k.title.localeCompare(b.k.title));

  const picked = ranked.slice(0, limit).map((x) => x.k);
  const body = picked.map((k) => `- **${k.title}** \`${k.id}\` — ${k.category}: ${k.description.split('. ')[0]}`).join('\n');
  const cats = Array.from(new Set(SKILLS.map((k) => k.category))).join(', ');

  return {
    content: [
      text(
        `# ${picked.length} of ${pool.length} design skills${q ? ` matching "${q}"` : ''}\n\n${body || `_Nothing matched. Try "critique", "tokens", "research", "handoff" or list all._`}\n\nCategories: ${cats}.\n\nRead one with get_design_skill, or fetch everything at ${origin}/skills-full.md`,
      ),
    ],
    structuredContent: {
      total: ranked.length,
      skills: picked.map((k) => ({
        id: k.id,
        name: k.title,
        category: k.category,
        description: k.description,
        source: k.source.repo,
        url: `${origin}/skills/${k.id}`,
      })),
    },
  };
}

function getDesignSkill(args: Record<string, unknown>, origin: string): ToolResult {
  const id = strArg(args.id);
  const k = skillById(id);
  if (!k) {
    const near = SKILLS.filter((x) => x.id.includes(id) || x.title.toLowerCase().includes(id.toLowerCase()))
      .slice(0, 3)
      .map((x) => `\`${x.id}\``);
    return {
      content: [text(`No skill "${id}".${near.length ? ` Closest: ${near.join(', ')}.` : ''} Call list_design_skills first.`)],
      isError: true,
    };
  }
  return {
    content: [text(skillPrompt(k)), link(k.source.url, k.title, `Upstream (${k.source.license})`), link(`${origin}/skills/${k.id}`, k.title, 'Open in the library')],
    structuredContent: { ...k, markdown: skillPrompt(k), url: `${origin}/skills/${k.id}` },
  };
}

export const TOOL_HANDLERS: Record<string, (args: Record<string, unknown>, origin: string) => ToolResult | Promise<ToolResult>> = {
  list_families: listFamilies,
  search_widgets: searchWidgets,
  get_widget: getWidget,
  list_kits: listKits,
  get_kit: getKit,
  list_blocks: listBlocks,
  compose_design: composeDesign,
  compose_page: composePage,
  create_widget: createWidget,
  list_pages: listPages,
  get_page: getPage,
  list_templates: listTemplates,
  get_template: getTemplate,
  list_sites: listSites,
  get_site: getSite,
  get_skill: getSkill,
  list_design_skills: listDesignSkills,
  get_design_skill: getDesignSkill,
};

export async function callTool(name: string, args: unknown, origin = ORIGIN): Promise<ToolResult> {
  const handler = TOOL_HANDLERS[name];
  if (!handler) throw new InvalidParams(`Unknown tool: ${name}`);
  const a = args && typeof args === 'object' ? (args as Record<string, unknown>) : {};
  return await handler(a, origin);
}

/* ------------------------------------------------------------ resources */

export function readResource(uri: string, origin = ORIGIN): { contents: { uri: string; mimeType: string; text: string }[] } {
  const one = (mimeType: string, text: string) => ({ contents: [{ uri, mimeType, text }] });

  if (uri === 'wowdgits://index') return one('text/markdown', llmsTxt());
  if (uri === 'wowdgits://skill') return one('text/markdown', skillMarkdown());
  if (uri === 'wowdgits://families') {
    return one(
      'application/json',
      JSON.stringify(
        FAMILIES.map((f) => ({
          id: f.id,
          name: f.name,
          tagline: f.tagline,
          count: WIDGETS.filter((w) => w.family === f.id).length,
        })),
        null,
        2,
      ),
    );
  }
  if (uri === 'wowdgits://blocks') return one('application/json', JSON.stringify(BLOCK_CATALOGUE, null, 2));

  const widgetMatch = /^wowdgits:\/\/widget\/(.+)$/.exec(uri);
  if (widgetMatch) {
    const w = WIDGET_MAP.get(decodeURIComponent(widgetMatch[1]));
    if (!w) throw new InvalidParams(`No widget "${widgetMatch[1]}".`);
    return one('application/json', JSON.stringify(widgetPayload(w, {}, origin), null, 2));
  }

  const kitMatch = /^wowdgits:\/\/kit\/(.+)$/.exec(uri);
  if (kitMatch) {
    const k = KITS.find((x) => x.id === decodeURIComponent(kitMatch[1]));
    if (!k) throw new InvalidParams(`No kit "${kitMatch[1]}".`);
    return one('application/json', JSON.stringify(kitPayload(k), null, 2));
  }

  throw new InvalidParams(`Unknown resource "${uri}". See resources/list.`);
}

export function listResources() {
  return {
    resources: RESOURCES.map((r) => ({
      uri: r.uri,
      name: r.name,
      title: r.title,
      description: r.description,
      mimeType: r.mimeType,
    })),
  };
}

/* -------------------------------------------------------------- prompts */

export function getPrompt(name: string, args: Record<string, unknown>) {
  const spec = PROMPTS.find((p) => p.name === name);
  if (!spec) throw new InvalidParams(`Unknown prompt "${name}". See prompts/list.`);

  const need = (key: string) => {
    const v = strArg(args[key]);
    if (!v) throw new InvalidParams(`prompt "${name}" needs argument "${key}"`);
    return v;
  };

  let body = '';
  if (name === 'build-page') {
    const goal = need('goal');
    const kit = strArg(args.kit) || 'a kit you pick';
    body = `Build this page with wowdgits: ${goal}

Work in this order:
1. \`search_widgets\` for each block the page needs (hero, pricing, testimonial, footer…). Take the best id.
2. \`get_widget\` on the ids you chose and use the returned HTML/CSS/JS as-is.
3. Only for anything missing, call \`compose_design\` or \`create_widget\` with kit \`${kit}\`.
4. Assemble the page, keeping the kit's \`--wk-*\` variables at the root.

Style with ${kit}. Do not invent colours outside the kit tokens. When you finish, list the widget ids you used and paste the preview links.`;
  } else if (name === 'pick-kit') {
    const brief = need('brief');
    const mood = strArg(args.mood);
    body = `Pick the design kit for: ${brief}${mood ? ` (mood: ${mood})` : ''}

Call \`list_kits\` with a query built from that brief, then \`get_kit\` on the two or three that fit. Compare radius, border weight, type scale and tracking — shape, not just colour. Recommend one kit, say why in two sentences, and name one alternative you rejected and why.`;
  } else if (name === 'adapt-widget') {
    const widget = need('widget');
    const target = need('target');
    body = `Adapt the widget \`${widget}\` so that: ${target}

Call \`get_widget\` with id \`${widget}\` first. Then:
- change copy and props only; keep class names and the scoped CSS
- if a colour changes, take it from the kit tokens rather than a new hex
- if the structure no longer fits, say so and call \`create_widget\` with the same kit instead

Return the final code and the preview URL.`;
  }

  return {
    description: spec.description,
    messages: [{ role: 'user', content: { type: 'text', text: body } }],
  };
}

export function listPrompts() {
  return {
    prompts: PROMPTS.map((p) => ({
      name: p.name,
      title: p.title,
      description: p.description,
      arguments: p.arguments,
    })),
  };
}

/* ----------------------------------------------------------- completion */

export function complete(ref: Record<string, unknown>, argument: Record<string, unknown>) {
  const value = strArg(argument.value).toLowerCase();
  const name = strArg(argument.name);
  const type = strArg(ref.type);
  const target = strArg(ref.name ?? ref.uri);

  let pool: string[] = [];
  if (type === 'ref/resource' && target.includes('widget')) pool = WIDGETS.map((w) => w.id);
  else if (type === 'ref/resource' && target.includes('kit')) pool = KITS.map((k) => k.id);
  else if (name === 'id' && target === 'get_widget') pool = WIDGETS.map((w) => w.id);
  else if (name === 'id' && target === 'get_kit') pool = KITS.map((k) => k.id);
  else if (name === 'kit') pool = KITS.map((k) => k.id);
  else if (name === 'family') pool = [...FAMILIES.map((f) => f.id), 'all'];
  else if (name === 'widget') pool = WIDGETS.map((w) => w.id);
  else if (name === 'kind') pool = ['ds', 'brand'];

  const values = pool.filter((v) => v.toLowerCase().startsWith(value)).slice(0, 100);
  return {
    completion: {
      values,
      total: values.length,
      hasMore: false,
    },
  };
}

/* -------------------------------------------------------------- preview */

const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />`;

function designDocument(d: Design): string {
  const theme = themeById(d.theme);
  const src = renderDesign(d);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<title>${d.name} — wowdgits preview</title>
${FONTS}
<style>
*,*::before,*::after{box-sizing:border-box}
html,body{margin:0}
body{min-height:100vh;display:grid;place-items:center;padding:24px;background:${theme.bg};font-family:'Instrument Sans',system-ui,sans-serif;color:${theme.ink}}
${src.css}
</style>
</head>
<body>
${src.html}
</body>
</html>`;
}

/** Renders the payload an MCP tool put in a preview URL: a design or a page. */
export function renderPayload(payload: unknown): string {
  const p = payload as Record<string, unknown> | null;
  if (!p || typeof p !== 'object') throw new InvalidParams('preview payload must be an object');

  if (Array.isArray(p.sections)) {
    const kit = resolveKit(String(p.kit ?? '')).kit;
    if (!kit) throw new InvalidParams(`unknown kit "${String(p.kit)}"`);
    const sections = (p.sections as Record<string, unknown>[]).slice(0, 10).map((s, i) => ({
      title: String(s.title ?? `Section ${i + 1}`),
      design: s.design as Design,
    }));
    return pageDocument(kit, String(p.title ?? 'Page'), String(p.subtitle ?? ''), sections).replace(
      '</head>',
      `${FONTS}
</head>`,
    );
  }

  if (Array.isArray(p.blocks)) return designDocument(p as unknown as Design);
  throw new InvalidParams('preview payload needs "blocks" (a design) or "sections" (a page)');
}

export const decodePayload = dec;
