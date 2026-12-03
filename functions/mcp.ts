import { KITS } from '../src/lib/kits.generated';
import type { Kit } from '../src/lib/kits';
import { designWidget, renderDesign, newBlock, type Block, type Design } from '../src/lib/compose';
import { embedUrl, iframeSnippet, sourceOf, defaults, resolveProps } from '../src/lib/doc';
import { WIDGETS, WIDGET_MAP, familyOf } from '../src/lib/registry';
import { FAMILIES } from '../src/lib/types';
import { skillMarkdown } from '../src/lib/agent-docs';
import { themeById } from '../src/lib/tokens';
import { kitCss, kitRules } from '../src/lib/kit-css';
import type { Props, Widget } from '../src/lib/types';

const ORIGIN = 'https://wowdgits.pages.dev';
const VERSION = '1.0.0';

type Json = Record<string, unknown>;

const text = (s: string) => ({ content: [{ type: 'text', text: s }] });
const json = (v: unknown) => text(JSON.stringify(v, null, 2));

function widgetCard(w: Widget) {
  const fam = familyOf(w);
  return {
    id: w.id,
    name: w.name,
    family: fam.id,
    family_name: fam.name,
    blurb: w.blurb,
    tags: w.tags,
    height: w.height ?? 320,
    deps: (w.deps ?? []).map((d) => d.name),
    url: `${ORIGIN}/#/w/${w.id}`,
    embed: embedUrl(w, defaults(w), ORIGIN),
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
    font: k.font,
    source: k.source,
    license: k.license,
  };
}

function kitDocs(k: Kit) {
  return `# ${k.name} (${k.kind === 'ds' ? 'design system' : 'brand look'})

${k.note}

Tokens
- background ${k.bg} · surface ${k.surface} · border ${k.border}
- text ${k.ink} · muted ${k.muted}
- primary ${k.primary} on ${k.onPrimary} · secondary ${k.accent2}
- radius ${k.radius}px · border ${k.borderWidth}px · pill ${k.pill} · spacing unit ${k.space}px
- type scale ${k.typeScale.join(' / ')}rem · tracking ${k.tracking}em · uppercase labels ${k.uppercase ? 'yes' : 'no'}
- font ${k.font}
- shadow ${k.shadow}

Source: ${k.source}
Licence: ${k.license}

## CSS variables
\`\`\`css
${kitCss(k)}
\`\`\`

## Rules that make it look like ${k.name}
${kitRules(k)}`;
}

function parseBlocks(input: unknown): Block[] {
  if (!Array.isArray(input) || input.length === 0) {
    return [newBlock('heading'), newBlock('text'), newBlock('actions')];
  }
  return input.slice(0, 24).map((raw) => {
    const r = (raw ?? {}) as Json;
    const kind = String(r.kind ?? 'text') as Block['kind'];
    const b = newBlock(kind);
    return {
      ...b,
      ...(r as Partial<Block>),
      id: b.id,
      kind: b.kind,
    };
  });
}

function designFrom(args: Json): Design {
  const kitId = String(args.kit ?? 'tailwind');
  const theme = themeById(kitId);
  const layout = (args.layout === 'panel' || args.layout === 'bare' ? args.layout : 'card') as Design['layout'];
  return {
    name: String(args.name ?? 'Composed section'),
    theme: theme.id,
    layout,
    direction: args.direction === 'row' ? 'row' : 'column',
    align: args.align === 'center' ? 'center' : 'start',
    gap: Number(args.gap ?? 16),
    padding: Number(args.padding ?? 28),
    width: Number(args.width ?? 520),
    height: Number(args.height ?? 360),
    blocks: parseBlocks(args.blocks),
  };
}

function pageDocument(kitId: string, title: string, subtitle: string, sections: { title: string; design: Design }[]): string {
  const k = KITS.find((x) => x.id === kitId);
  const theme = themeById(kitId);
  const head = `<header class="pg-head">
  <p class="pg-eyebrow">${k ? k.name : theme.name}</p>
  <h1>${title}</h1>
  <p class="pg-sub">${subtitle}</p>
</header>`;
  const body = sections
    .map((s) => `<section class="pg-sec">
  <h2>${s.title}</h2>
  ${renderDesign({ ...s.design, theme: theme.id }).html}
</section>`)
    .join('\n');
  const css = sections.map((s) => renderDesign({ ...s.design, theme: theme.id }).css).join('\n');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
<style>
${k ? kitCss(k) : ''}
*,*::before,*::after{box-sizing:border-box}
body{margin:0;background:var(--wk-bg,#0b0b10);color:var(--wk-ink,#f1efe6);font-family:var(--wk-font,system-ui)}
.pg{width:min(100%,1080px);margin:0 auto;padding:48px 20px 64px;display:flex;flex-direction:column;gap:32px}
.pg-head h1{font-size:var(--wk-display,2.25rem);letter-spacing:var(--wk-tracking,-.02em);margin:6px 0 10px}
.pg-eyebrow{font-family:ui-monospace,monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--wk-muted,#9a978c);margin:0}
.pg-sub{color:var(--wk-muted,#9a978c);margin:0;max-width:60ch;line-height:1.6}
.pg-sec h2{font-size:var(--wk-h2,1.5rem);letter-spacing:var(--wk-tracking,-.02em);margin:0 0 12px}
${css}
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

const TOOLS = [
  {
    name: 'list_families',
    description: 'List the widget families in the wowdgits library with their counts.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'search_widgets',
    description: 'Search the widget library by text and/or family. Returns ids you can pass to get_widget.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Free text: name, tag, or what it does.' },
        family: { type: 'string', description: 'Family id, or "all".' },
        limit: { type: 'number', description: 'Max results (default 12).' },
      },
    },
  },
  {
    name: 'get_widget',
    description: 'Return the full HTML, CSS and JS for one widget, plus its embed URL and controls.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        props: { type: 'object', description: 'Optional control overrides (colour, text, numbers).' },
      },
      required: ['id'],
    },
  },
  {
    name: 'list_kits',
    description:
      'List design kits: 118 brand looks and open design systems (Tailwind, shadcn, daisyUI, Material 3, Fluent, Primer, Carbon, Polaris, Apple, Stripe…).',
    inputSchema: {
      type: 'object',
      properties: {
        kind: { type: 'string', enum: ['brand', 'ds'] },
        query: { type: 'string' },
        limit: { type: 'number' },
      },
    },
  },
  {
    name: 'get_kit',
    description: 'Return the tokens, CSS variables and shape rules for one design kit.',
    inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] },
  },
  {
    name: 'compose_design',
    description:
      'Build one component (card, panel or bare block) from blocks, styled by a design kit. Use this when no existing widget fits.',
    inputSchema: {
      type: 'object',
      properties: {
        kit: { type: 'string', description: 'Kit id from list_kits.' },
        name: { type: 'string' },
        layout: { type: 'string', enum: ['card', 'panel', 'bare'] },
        direction: { type: 'string', enum: ['column', 'row'] },
        align: { type: 'string', enum: ['start', 'center'] },
        gap: { type: 'number' },
        padding: { type: 'number' },
        width: { type: 'number' },
        height: { type: 'number' },
        blocks: {
          type: 'array',
          description:
            'Blocks: heading, text, actions, badge, avatars, input, toggle, divider, stats, progress, image, tags, features, quote.',
          items: { type: 'object' },
        },
      },
      required: ['kit'],
    },
  },
  {
    name: 'compose_page',
    description: 'Assemble a full responsive HTML page from several composed sections and one kit.',
    inputSchema: {
      type: 'object',
      properties: {
        kit: { type: 'string' },
        title: { type: 'string' },
        subtitle: { type: 'string' },
        sections: {
          type: 'array',
          items: {
            type: 'object',
            properties: { title: { type: 'string' }, design: { type: 'object' } },
          },
        },
      },
      required: ['kit', 'title'],
    },
  },
  {
    name: 'create_widget',
    description:
      'Design a brand-new widget when the library has nothing suitable: give a kit, a name and blocks, and get a self-contained widget back.',
    inputSchema: {
      type: 'object',
      properties: {
        kit: { type: 'string' },
        name: { type: 'string' },
        layout: { type: 'string', enum: ['card', 'panel', 'bare'] },
        blocks: { type: 'array', items: { type: 'object' } },
      },
      required: ['kit', 'name'],
    },
  },
  {
    name: 'get_skill',
    description: 'Return the wowdgits agent skill (markdown) so an agent can install it and follow the house rules.',
    inputSchema: { type: 'object', properties: {} },
  },
];

function callTool(name: string, args: Json): unknown {
  switch (name) {
    case 'list_families':
      return json(
        FAMILIES.map((f) => ({
          id: f.id,
          name: f.name,
          tagline: f.tagline,
          count: WIDGETS.filter((w) => w.family === f.id).length,
        })),
      );

    case 'search_widgets': {
      const q = String(args.query ?? '').trim().toLowerCase();
      const fam = String(args.family ?? 'all');
      const limit = Math.min(Number(args.limit ?? 12) || 12, 50);
      const hits = WIDGETS.filter((w) => {
        if (fam !== 'all' && w.family !== fam) return false;
        if (!q) return true;
        return (
          w.name.toLowerCase().includes(q) ||
          w.blurb.toLowerCase().includes(q) ||
          w.id.includes(q) ||
          w.tags.some((t) => t.includes(q))
        );
      }).slice(0, limit);
      return json({ count: hits.length, total: WIDGETS.length, widgets: hits.map(widgetCard) });
    }

    case 'get_widget': {
      const w = WIDGET_MAP.get(String(args.id ?? ''));
      if (!w) return text(`No widget with id "${args.id}". Call search_widgets first.`);
      const props = (args.props ?? {}) as Props;
      const src = sourceOf(w, props);
      const url = embedUrl(w, resolveProps(w, props), ORIGIN);
      return text(`# ${w.name}
${w.blurb}

Family: ${familyOf(w).name} · height ${w.height ?? 320}px
Page: ${ORIGIN}/#/w/${w.id}
Embed: ${url}

## HTML
\`\`\`html
${src.html}
\`\`\`

## CSS
\`\`\`css
${src.css}
\`\`\`
${src.js ? `\n## JS\n\`\`\`js\n${src.js}\n\`\`\`\n` : ''}
## Controls
${(w.controls ?? []).map((c) => `- ${c.key}: ${c.label} (${c.type})`).join('\n') || '- none'}

## Iframe
${iframeSnippet(url, w)}
`);
    }

    case 'list_kits': {
      const kind = String(args.kind ?? '');
      const q = String(args.query ?? '').toLowerCase();
      const limit = Math.min(Number(args.limit ?? 40) || 40, 200);
      const hits = KITS.filter(
        (k) => (!kind || k.kind === kind) && (!q || k.name.toLowerCase().includes(q) || k.note.toLowerCase().includes(q)),
      ).slice(0, limit);
      return json({ count: hits.length, total: KITS.length, kits: hits.map(kitCard) });
    }

    case 'get_kit': {
      const k = KITS.find((x) => x.id === String(args.id ?? ''));
      if (!k) return text(`No kit with id "${args.id}". Call list_kits first.`);
      return text(kitDocs(k));
    }

    case 'compose_design': {
      const d = designFrom(args);
      const src = renderDesign(d);
      return text(`# ${d.name}

Theme: ${themeById(d.theme).name}

## HTML
\`\`\`html
${src.html}
\`\`\`

## CSS
\`\`\`css
${src.css}
\`\`\`

Open it in the studio: ${ORIGIN}/#/studio
`);
    }

    case 'compose_page': {
      const kitId = String(args.kit ?? 'tailwind');
      const rawSections = Array.isArray(args.sections) ? (args.sections as Json[]) : [];
      const sections = rawSections.slice(0, 10).map((s, i) => ({
        title: String(s.title ?? `Section ${i + 1}`),
        design: designFrom((s.design ?? {}) as Json),
      }));
      const html = pageDocument(kitId, String(args.title ?? 'Page'), String(args.subtitle ?? ''), sections);
      return text(`Complete page, ${sections.length} sections, kit "${kitId}".\n\n\`\`\`html\n${html}\n\`\`\``);
    }

    case 'create_widget': {
      const d = designFrom({ ...args, name: args.name });
      const w = designWidget(d);
      const src = sourceOf(w, defaults(w));
      return text(`# ${d.name}

Kit: ${themeById(d.theme).name}
Height: ${d.height}px

## HTML
\`\`\`html
${src.html}
\`\`\`

## CSS
\`\`\`css
${src.css}
\`\`\`

This widget is new — it is not in the library yet. Keep the class names if you edit it.
`);
    }

    case 'get_skill':
      return text(skillMarkdown());

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type, mcp-session-id, mcp-protocol-version, authorization',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Expose-Headers': 'mcp-session-id',
};

function rpc(id: unknown, result: unknown) {
  return new Response(JSON.stringify({ jsonrpc: '2.0', id: id ?? null, result }), {
    headers: { 'content-type': 'application/json', ...CORS },
  });
}

function rpcError(id: unknown, code: number, message: string) {
  return new Response(JSON.stringify({ jsonrpc: '2.0', id: id ?? null, error: { code, message } }), {
    status: 200,
    headers: { 'content-type': 'application/json', ...CORS },
  });
}

export const onRequest = async (context: { request: Request }): Promise<Response> => {
  const { request } = context;
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });

  if (request.method === 'GET') {
    return new Response(
      JSON.stringify({
        name: 'wowdgits',
        version: VERSION,
        transport: 'streamable-http',
        protocol: '2025-06-18',
        tools: TOOLS.map((t) => t.name),
        widgets: WIDGETS.length,
        kits: KITS.length,
        skill: `${ORIGIN}/skill.md`,
      }),
      { headers: { 'content-type': 'application/json', ...CORS } },
    );
  }

  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: CORS });
  }

  let body: Json;
  try {
    body = (await request.json()) as Json;
  } catch {
    return rpcError(null, -32700, 'Parse error');
  }

  const method = String(body.method ?? '');
  const id = body.id;
  const params = (body.params ?? {}) as Json;

  try {
    switch (method) {
      case 'initialize':
        return rpc(id, {
          protocolVersion: '2025-06-18',
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: 'wowdgits', version: VERSION },
          instructions:
            'wowdgits serves live web widgets and design kits. Search first, fetch the widget, and use the kit tokens for anything new.',
        });

      case 'notifications/initialized':
      case 'notifications/cancelled':
        return new Response(null, { status: 202, headers: CORS });

      case 'ping':
        return rpc(id, {});

      case 'tools/list':
        return rpc(id, { tools: TOOLS });

      case 'tools/call': {
        const name = String(params.name ?? '');
        const args = (params.arguments ?? {}) as Json;
        try {
          return rpc(id, callTool(name, args));
        } catch (err) {
          return rpc(id, {
            content: [{ type: 'text', text: `Tool ${name} failed: ${(err as Error).message}` }],
            isError: true,
          });
        }
      }

      default:
        return rpcError(id, -32601, `Method not found: ${method}`);
    }
  } catch (err) {
    return rpcError(id, -32603, (err as Error).message);
  }
};
