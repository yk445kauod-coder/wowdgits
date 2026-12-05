import { PALETTE, type BlockKind } from './compose';
import { PAGES } from './landing';
import { SKILLS } from './skills';
import { TEMPLATES } from './templates.generated';
import { SITES } from './sites';
import { KITS } from './kits.generated';
import { WIDGETS } from './registry';
import { FAMILIES } from './types';

export const SERVER_NAME = 'wowdgits';
export const SERVER_VERSION = '2.0.0';
export const ORIGIN = 'https://wowdgits.pages.dev';
export const LATEST_PROTOCOL = '2025-06-18';
export const SUPPORTED_PROTOCOLS = ['2025-06-18', '2025-03-26', '2024-11-05'];

export type JsonSchema = Record<string, unknown>;

export interface ToolSpec {
  name: string;
  title: string;
  description: string;
  inputSchema: JsonSchema;
  outputSchema?: JsonSchema;
  annotations: {
    title: string;
    readOnlyHint: boolean;
    destructiveHint: boolean;
    idempotentHint: boolean;
    openWorldHint: boolean;
  };
}

const str = (description: string, extra: JsonSchema = {}) => ({ type: 'string', description, ...extra });
const num = (description: string, extra: JsonSchema = {}) => ({ type: 'number', description, ...extra });
const int = (description: string, extra: JsonSchema = {}) => ({ type: 'integer', description, ...extra });

const FAMILY_IDS = FAMILIES.map((f) => f.id);

const WIDGET_SHAPE = {
  type: 'object',
  properties: {
    id: str('Stable id, e.g. "glass-pricing".'),
    name: str('Human name.'),
    family: str('Family id.'),
    familyName: str('Family display name.'),
    blurb: str('One sentence on what it does.'),
    tags: { type: 'array', items: { type: 'string' } },
    height: int('Suggested iframe height in px.'),
    deps: { type: 'array', items: { type: 'string' }, description: 'CDN libraries it loads.' },
    url: str('Page URL.'),
    embed: str('Ready iframe URL.'),
    score: num('Relevance score; only present when the search had a query.'),
  },
  required: ['id', 'name', 'family', 'url', 'embed'],
};

export const TOOLS: ToolSpec[] = [
  {
    name: 'list_families',
    title: 'List widget families',
    description:
      'List the ten families the library is organised into, with how many widgets each holds. Call this when you want the shape of the library before searching, or when the user asks what is available.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    outputSchema: {
      type: 'object',
      properties: {
        total: int('Widgets in the library.'),
        families: {
          type: 'array',
          items: {
            type: 'object',
            properties: { id: str('Family id.'), name: str('Family name.'), tagline: str('One line.'), count: int('Widgets in this family.') },
            required: ['id', 'name', 'count'],
          },
        },
      },
      required: ['total', 'families'],
    },
    annotations: { title: 'List widget families', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'search_widgets',
    title: 'Search widgets',
    description:
      'Search the widget library. Call this first for any UI request: pricing card, hero, chart, toast, nav, form, loader, table. Matches names, tags and descriptions, and expands common synonyms (chart→graph, menu→nav, toast→notification). Returns ids for get_widget. Paginate with the returned nextCursor.',
    inputSchema: {
      type: 'object',
      properties: {
        query: str('What the user wants, in their words. Empty returns everything in the family.'),
        family: str('Restrict to one family.', { enum: [...FAMILY_IDS, 'all'], default: 'all' }),
        limit: int('Results per page, 1–50.', { minimum: 1, maximum: 50, default: 12 }),
        cursor: str('nextCursor from a previous call.'),
        sort: str('relevance (default when query is set) or name.', { enum: ['relevance', 'name'] }),
      },
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        total: int('Matches before pagination.'),
        count: int('Items in this page.'),
        nextCursor: { type: ['string', 'null'], description: 'Pass back to get the next page.' },
        widgets: { type: 'array', items: WIDGET_SHAPE },
      },
      required: ['total', 'count', 'widgets'],
    },
    annotations: { title: 'Search widgets', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'get_widget',
    title: 'Get a widget',
    description:
      'Fetch one widget: its HTML, CSS and JS, its embed URL, its iframe snippet, and the props you can change. Use format "snippet" when the user only needs to embed it, "html"/"css"/"js" for one file, "all" (default) for everything. Props override the defaults and change the returned code.',
    inputSchema: {
      type: 'object',
      properties: {
        id: str('Widget id from search_widgets.'),
        props: { type: 'object', description: 'Control overrides: colours as hex, text, numbers, booleans.', additionalProperties: true },
        format: str('all (default), html, css, js, or snippet.', { enum: ['all', 'html', 'css', 'js', 'snippet'], default: 'all' }),
      },
      required: ['id'],
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        id: str('Widget id.'),
        name: str('Widget name.'),
        family: str('Family id.'),
        familyName: str('Family name.'),
        blurb: str('What it does.'),
        tags: { type: 'array', items: { type: 'string' } },
        height: int('Suggested height in px.'),
        deps: { type: 'array', items: { type: 'string' } },
        controls: {
          type: 'array',
          items: {
            type: 'object',
            properties: { key: str('Prop name.'), label: str('What it changes.'), type: str('text, color, range, select or toggle.') },
            required: ['key', 'label', 'type'],
          },
        },
        props: { type: 'object', description: 'Effective props after overrides.' },
        ignoredProps: { type: 'array', items: { type: 'string' }, description: 'Overrides that are not controls of this widget.' },
        html: str('Markup.'),
        css: str('Styles, scoped by class.'),
        js: str('Script, empty when the widget needs none.'),
        embedUrl: str('Iframe URL with props applied.'),
        pageUrl: str('Human page for this widget.'),
        snippet: str('Ready iframe element.'),
      },
      required: ['id', 'name', 'html', 'css', 'embedUrl', 'pageUrl'],
    },
    annotations: { title: 'Get a widget', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'list_kits',
    title: 'List design kits',
    description: `List the ${KITS.length} design kits: open systems (Tailwind, shadcn, daisyUI, Material 3, Fluent, Primer, Carbon, Polaris, Radix…) and company looks (Apple, Stripe, Linear, Vercel…). Each kit carries colour, radius, border weight, type scale, tracking and spacing. Filter by kind, search by name. Paginate with nextCursor.`,
    inputSchema: {
      type: 'object',
      properties: {
        kind: str('ds for open design systems, brand for company looks.', { enum: ['ds', 'brand'] }),
        query: str('Name or mood, e.g. "fluent", "dark", "editorial".'),
        limit: int('Kits per page, 1–100.', { minimum: 1, maximum: 100, default: 40 }),
        cursor: str('nextCursor from a previous call.'),
      },
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        total: int('Matches before pagination.'),
        count: int('Items in this page.'),
        nextCursor: { type: ['string', 'null'] },
        kits: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: str('Kit id, pass to get_kit or compose_design.'),
              name: str('Kit name.'),
              kind: str('ds or brand.'),
              note: str('One line on the look.'),
              primary: str('Primary colour.'),
              bg: str('Background colour.'),
              radius: num('Base radius in px.'),
              source: str('Where the values come from.'),
              license: str('Licence.'),
            },
            required: ['id', 'name', 'kind'],
          },
        },
      },
      required: ['total', 'count', 'kits'],
    },
    annotations: { title: 'List design kits', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'get_kit',
    title: 'Get a design kit',
    description:
      'Return one kit in full: tokens, ready CSS variables plus three starter components (card, button, input), and the shape rules that make the result read as that system instead of a recolour. Call this before writing any custom CSS for a design system.',
    inputSchema: {
      type: 'object',
      properties: { id: str('Kit id from list_kits.') },
      required: ['id'],
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        id: str('Kit id.'),
        name: str('Kit name.'),
        kind: str('ds or brand.'),
        note: str('One line.'),
        source: str('Source URL.'),
        license: str('Licence.'),
        tokens: {
          type: 'object',
          properties: {
            bg: str('Background.'),
            surface: str('Surface.'),
            ink: str('Text.'),
            muted: str('Muted text.'),
            border: str('Border colour.'),
            primary: str('Primary.'),
            onPrimary: str('Text on primary.'),
            accent2: str('Secondary accent.'),
            radius: num('Base radius px.'),
            borderWidth: num('Hairline px.'),
            pill: num('0 square, 1 pill.'),
            space: num('Spacing unit px.'),
            tracking: num('Heading tracking em.'),
            uppercase: { type: 'boolean' },
            font: str('Font stack.'),
            shadow: str('Shadow.'),
            typeScale: { type: 'array', items: { type: 'number' } },
          },
          required: ['bg', 'ink', 'primary', 'radius'],
        },
        css: str('CSS variables and starter components.'),
        rules: str('Shape rules, one per line.'),
      },
      required: ['id', 'name', 'tokens', 'css', 'rules'],
    },
    annotations: { title: 'Get a design kit', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'list_blocks',
    title: 'List composition blocks',
    description:
      'The building blocks for compose_design and create_widget: 14 block kinds, each with the fields it accepts. Call this when no widget fits and you are about to design something yourself.',
    inputSchema: {
      type: 'object',
      properties: { layout: str('card, panel or bare — affects nothing here, kept for symmetry.', { enum: ['card', 'panel', 'bare'] }) },
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        blocks: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              kind: str('Block kind.'),
              label: str('Display name.'),
              hint: str('What it renders.'),
              fields: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: { name: str('Field.'), type: str('string, number or boolean.'), example: {} },
                  required: ['name', 'type'],
                },
              },
            },
            required: ['kind', 'label', 'fields'],
          },
        },
      },
      required: ['blocks'],
    },
    annotations: { title: 'List composition blocks', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'compose_design',
    title: 'Compose a component',
    description:
      'Build one component from blocks, styled by a kit. Use this when no widget in the library fits. Returns HTML and CSS plus a preview URL you can open or hand to the user. Blocks are ordered; unknown kinds are rejected with the list of valid ones.',
    inputSchema: {
      type: 'object',
      properties: {
        kit: str('Kit id from list_kits.', { default: 'tailwind' }),
        name: str('Component name, used in the heading of the brief.'),
        layout: str('card (default) draws a surface, panel adds a border, bare is transparent.', { enum: ['card', 'panel', 'bare'] }),
        direction: str('column (default) or row.', { enum: ['column', 'row'] }),
        align: str('start (default) or center.', { enum: ['start', 'center'] }),
        gap: num('Gap in px.'),
        padding: num('Padding in px.'),
        width: num('Width in px, 280–760.'),
        height: num('Height in px, 240–820.'),
        blocks: {
          type: 'array',
          description: 'Ordered blocks. See list_blocks for kinds and fields.',
          items: {
            type: 'object',
            properties: {
              kind: str('heading, text, actions, badge, avatars, input, toggle, divider, stats, progress, image, tags, features or quote.'),
              text: str('Main copy.'),
              label: str('Secondary copy, or the author for quote.'),
              primary: str('Primary button label.'),
              secondary: str('Secondary button label.'),
              value: num('Progress 0–100, or avatar overflow count.'),
              seed: str('Image seed.'),
              items: str('Comma separated items; use pipe for stats (value|label).'),
              on: { type: 'boolean', description: 'Toggle state.' },
            },
            required: ['kind'],
          },
        },
      },
      required: ['kit'],
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        name: str('Component name.'),
        kit: str('Kit used.'),
        html: str('Markup.'),
        css: str('Styles.'),
        previewUrl: str('Open this to see the result.'),
        studioUrl: str('Loads the same thing in the studio.'),
        blockCount: int('Blocks rendered.'),
      },
      required: ['html', 'css', 'previewUrl'],
    },
    annotations: { title: 'Compose a component', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'compose_page',
    title: 'Compose a page',
    description:
      'Assemble a full responsive HTML page from one kit and up to ten sections. Each section is a composed design with its own heading. Returns a complete document and a preview URL. Use this for landing pages, dashboards and docs pages.',
    inputSchema: {
      type: 'object',
      properties: {
        kit: str('Kit id from list_kits.'),
        title: str('Page title, also the H1.'),
        subtitle: str('One or two sentences under the title.'),
        sections: {
          type: 'array',
          description: 'Up to 10 sections.',
          items: {
            type: 'object',
            properties: {
              title: str('Section heading.'),
              design: {
                type: 'object',
                description: 'Same shape as compose_design input, minus kit.',
                properties: {
                  name: str('Section name.'),
                  layout: str('card, panel or bare.', { enum: ['card', 'panel', 'bare'] }),
                  direction: str('column or row.', { enum: ['column', 'row'] }),
                  align: str('start or center.', { enum: ['start', 'center'] }),
                  gap: num('Gap px.'),
                  padding: num('Padding px.'),
                  width: num('Width px.'),
                  height: num('Height px.'),
                  blocks: { type: 'array', items: { type: 'object' } },
                },
              },
            },
          },
        },
      },
      required: ['kit', 'title'],
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        title: str('Page title.'),
        kit: str('Kit used.'),
        sections: int('Sections rendered.'),
        html: str('Complete HTML document.'),
        previewUrl: str('Open this to see the page.'),
      },
      required: ['html', 'previewUrl'],
    },
    annotations: { title: 'Compose a page', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'create_widget',
    title: 'Design a new widget',
    description:
      'Design a brand-new widget when the library has nothing suitable: give a kit, a name and blocks, and get back self-contained HTML, CSS and JS plus a preview URL. This is the escape hatch — prefer search_widgets and compose_design first.',
    inputSchema: {
      type: 'object',
      properties: {
        kit: str('Kit id from list_kits.'),
        name: str('Widget name.'),
        layout: str('card, panel or bare.', { enum: ['card', 'panel', 'bare'] }),
        direction: str('column or row.', { enum: ['column', 'row'] }),
        blocks: { type: 'array', items: { type: 'object' }, description: 'Ordered blocks; see list_blocks.' },
      },
      required: ['kit', 'name'],
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        name: str('Widget name.'),
        kit: str('Kit used.'),
        height: int('Suggested height in px.'),
        html: str('Markup.'),
        css: str('Styles.'),
        js: str('Script.'),
        previewUrl: str('Open this to see the widget.'),
      },
      required: ['name', 'html', 'css', 'previewUrl'],
    },
    annotations: { title: 'Design a new widget', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'list_templates',
    title: 'List open-source templates',
    description:
      `The ${TEMPLATES.length} complete landing pages vendored from open-source repositories (MIT), each frozen into one HTML file. Call this when the user wants a finished page rather than a set of blocks: "make me a landing page for a coffee shop", "I need a SaaS pricing page", "show me a portfolio template". Filter with q or category.`,
    inputSchema: {
      type: 'object',
      properties: {
        q: str('Free text — "restaurant", "dark saas", "portfolio".'),
        category: str('One of: SaaS, App, Restaurant, Portfolio, Product, Real estate, Law/Professional, Non-profit, Local business.'),
        limit: int('Max results (default 20, max 50).'),
      },
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        total: int('Templates after filtering.'),
        templates: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: str('Template id for get_template.'),
              name: str('Template name.'),
              category: str('Category.'),
              blurb: str('What the page contains.'),
              tags: { type: 'array', items: { type: 'string' } },
              license: str('Licence — credit the author.'),
              source: str('Upstream repository folder.'),
              previewUrl: str('Live preview URL.'),
              fileUrl: str('The single HTML file.'),
              kb: int('File size.'),
            },
            required: ['id', 'name', 'previewUrl', 'fileUrl'],
          },
        },
      },
      required: ['templates'],
    },
    annotations: { title: 'List open-source templates', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'get_template',
    title: 'Get an open-source template',
    description:
      'Return one template as a single self-contained HTML document (CSS inlined, images absolute). Use format "info" to get the URL and licence without the body when the file is large.',
    inputSchema: {
      type: 'object',
      properties: {
        id: str('Template id from list_templates.'),
        format: str('"html" (default), "info" or "url".', { enum: ['html', 'info', 'url'] }),
      },
      required: ['id'],
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        id: str('Template id.'),
        name: str('Template name.'),
        license: str('Licence.'),
        source: str('Upstream repository.'),
        previewUrl: str('Live preview.'),
        html: str('The full document when format is html.'),
        truncated: { type: 'boolean' },
      },
      required: ['id', 'name', 'previewUrl'],
    },
    annotations: { title: 'Get an open-source template', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
  },
  {
    name: 'list_sites',
    title: 'List complete sites',
    description:
      `The ${SITES.length} multi-page sites built from the library — each has a home, plus work, pricing, menu or contact pages on one kit. Use it when the user wants a whole small website, not a single landing page.`,
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    outputSchema: {
      type: 'object',
      properties: {
        sites: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: str('Site id.'),
              name: str('Site name.'),
              kind: str('What kind of business.'),
              kit: str('Kit id.'),
              pages: { type: 'array', items: { type: 'string' } },
            },
            required: ['id', 'name', 'pages'],
          },
        },
      },
      required: ['sites'],
    },
    annotations: { title: 'List complete sites', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'get_site',
    title: 'Get a site page',
    description:
      'Return one page of a complete site as a single HTML document: shared nav and footer, the page blocks, and live widget iframes. Call list_sites first to see the page ids.',
    inputSchema: {
      type: 'object',
      properties: {
        id: str('Site id from list_sites.'),
        page: str('Page id — home, work, pricing, menu, visit… Defaults to the first page.'),
      },
      required: ['id'],
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        id: str('Site id.'),
        name: str('Site name.'),
        page: str('Page id.'),
        kit: str('Kit id.'),
        pages: { type: 'array', items: { type: 'string' } },
        html: str('The full document.'),
      },
      required: ['id', 'page', 'html'],
    },
    annotations: { title: 'Get a site page', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'list_pages',
    title: 'List ready pages',
    description:
      `The ${PAGES.length} landing pages assembled from the library — SaaS launch, portfolio, product, waitlist, dashboard tour, event, docs and an agent page. Each names the kit it uses and the widgets inside, so you can copy the structure or fetch the whole document with get_page.`,
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    outputSchema: {
      type: 'object',
      properties: {
        pages: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: str('Page id.'),
              name: str('Page name.'),
              blurb: str('What it is for.'),
              kit: str('Kit id.'),
              widgets: int('Widgets on the page.'),
              sections: { type: 'array', items: { type: 'string' } },
            },
            required: ['id', 'name', 'kit'],
          },
        },
      },
      required: ['pages'],
    },
    annotations: { title: 'List ready pages', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'get_page',
    title: 'Get a ready page',
    description:
      'Return a complete landing page as one HTML document: kit tokens, sections and one iframe per widget. Use it when the user wants a whole page rather than a single block.',
    inputSchema: {
      type: 'object',
      properties: { id: str('Page id from list_pages.') },
      required: ['id'],
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        id: str('Page id.'),
        name: str('Page name.'),
        kit: str('Kit id.'),
        widgets: int('Widgets on the page.'),
        html: str('Complete HTML document.'),
        previewUrl: str('Renders the page.'),
      },
      required: ['id', 'html', 'previewUrl'],
    },
    annotations: { title: 'Get a ready page', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'get_skill',
    title: 'Get the wowdgits skill',
    description:
      'The installable agent skill: when to reach for wowdgits, how to call it, and the house rules. Call this once per session when you start using the library, or when the user asks how an agent should use it.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    outputSchema: {
      type: 'object',
      properties: {
        markdown: str('The skill file.'),
        installPath: str('Where to save it.'),
        url: str('Hosted copy.'),
      },
      required: ['markdown', 'url'],
    },
    annotations: { title: 'Get the wowdgits skill', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'list_design_skills',
    title: 'List frontend, UI/UX and motion skills',
    description:
      `The ${SKILLS.length} design skills written for agents: layout, CSS, accessibility, forms, hierarchy, states, motion timing and choreography. Each states when to use it, the rules to follow and what to avoid. Call this before writing UI code so the result follows a house standard, or when the user asks "what are the rules for X".`,
    inputSchema: {
      type: 'object',
      properties: {
        q: str('Free text — "focus", "easing", "empty state", "rtl", "grid".'),
        track: str('"frontend", "uiux" or "motion".', { enum: ['frontend', 'uiux', 'motion', 'all'] }),
        limit: int('Max results (default 20, max 120).'),
      },
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        total: int('Matches after filtering.'),
        skills: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: str('Skill id for get_design_skill.'),
              name: str('Skill name.'),
              track: str('frontend, uiux or motion.'),
              category: str('Category.'),
              when: str('When to apply it.'),
              tags: { type: 'array', items: { type: 'string' } },
              url: str('Page URL.'),
            },
            required: ['id', 'name', 'track', 'when'],
          },
        },
      },
      required: ['skills'],
    },
    annotations: { title: 'List design skills', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'get_design_skill',
    title: 'Get one design skill',
    description:
      'The full text of one skill: when to use it, the rules, what to avoid and an example. Use it as a checklist while building, or paste it into a system prompt.',
    inputSchema: {
      type: 'object',
      properties: { id: str('Skill id from list_design_skills.') },
      required: ['id'],
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        id: str('Skill id.'),
        name: str('Skill name.'),
        when: str('When to apply it.'),
        rules: { type: 'array', items: { type: 'string' } },
        avoid: { type: 'array', items: { type: 'string' } },
        markdown: str('The skill as a prompt.'),
        url: str('Page URL.'),
      },
      required: ['id', 'markdown', 'url'],
    },
    annotations: { title: 'Get one design skill', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
];

export interface ResourceSpec {
  uri: string;
  name: string;
  title: string;
  description: string;
  mimeType: string;
}

export const RESOURCES: ResourceSpec[] = [
  {
    uri: 'wowdgits://index',
    name: 'index',
    title: 'Library index',
    description: `Every widget and kit in one markdown file — ${WIDGETS.length} widgets, ${KITS.length} kits.`,
    mimeType: 'text/markdown',
  },
  {
    uri: 'wowdgits://families',
    name: 'families',
    title: 'Families',
    description: 'The ten families with counts, as JSON.',
    mimeType: 'application/json',
  },
  {
    uri: 'wowdgits://blocks',
    name: 'blocks',
    title: 'Composition blocks',
    description: 'The 14 block kinds and their fields, as JSON.',
    mimeType: 'application/json',
  },
  {
    uri: 'wowdgits://skill',
    name: 'skill',
    title: 'Agent skill',
    description: 'The wowdgits skill in markdown.',
    mimeType: 'text/markdown',
  },
];

export const RESOURCE_TEMPLATES = [
  {
    uriTemplate: 'wowdgits://widget/{id}',
    name: 'widget',
    title: 'One widget',
    description: 'Full source, props and embed URL for a widget, as JSON.',
    mimeType: 'application/json',
  },
  {
    uriTemplate: 'wowdgits://kit/{id}',
    name: 'kit',
    title: 'One design kit',
    description: 'Tokens, CSS and rules for a kit, as JSON.',
    mimeType: 'application/json',
  },
];

export interface PromptSpec {
  name: string;
  title: string;
  description: string;
  arguments: { name: string; description: string; required: boolean }[];
}

export const PROMPTS: PromptSpec[] = [
  {
    name: 'build-page',
    title: 'Build a page',
    description: 'Plan and build a page with wowdgits: search first, compose only what is missing.',
    arguments: [
      { name: 'goal', description: 'What the page is for.', required: true },
      { name: 'kit', description: 'Kit id to style it with.', required: false },
    ],
  },
  {
    name: 'pick-kit',
    title: 'Pick a design kit',
    description: 'Choose the kit that fits a brief, with reasons.',
    arguments: [
      { name: 'brief', description: 'The product and audience.', required: true },
      { name: 'mood', description: 'Words the user used: calm, bold, editorial, technical.', required: false },
    ],
  },
  {
    name: 'adapt-widget',
    title: 'Adapt a widget',
    description: 'Take a library widget and change it for a specific product without breaking it.',
    arguments: [
      { name: 'widget', description: 'Widget id.', required: true },
      { name: 'target', description: 'What it should become.', required: true },
    ],
  },
];

const BLOCK_FIELDS: Record<BlockKind, { name: string; type: string; example?: unknown }[]> = {
  heading: [{ name: 'text', type: 'string', example: 'A component, composed.' }],
  text: [{ name: 'text', type: 'string', example: 'One or two sentences of body copy.' }],
  actions: [
    { name: 'primary', type: 'string', example: 'Get started' },
    { name: 'secondary', type: 'string', example: 'See pricing' },
  ],
  badge: [{ name: 'text', type: 'string', example: 'New release' }],
  avatars: [
    { name: 'items', type: 'string', example: 'Layla Hassan,Mona Adel,Sami Karim' },
    { name: 'value', type: 'number', example: 12 },
  ],
  input: [
    { name: 'label', type: 'string', example: 'Work email' },
    { name: 'text', type: 'string', example: 'you@company.com' },
  ],
  toggle: [
    { name: 'label', type: 'string', example: 'Weekly digest' },
    { name: 'on', type: 'boolean', example: true },
  ],
  divider: [],
  stats: [{ name: 'items', type: 'string', example: '12.8k|Visitors,3.8%|Conversion,$8.6k|Revenue' }],
  progress: [
    { name: 'label', type: 'string', example: 'Storage used' },
    { name: 'value', type: 'number', example: 68 },
  ],
  image: [{ name: 'seed', type: 'string', example: 'wowdgits' }],
  tags: [{ name: 'items', type: 'string', example: 'Design,Motion,Systems' }],
  features: [{ name: 'items', type: 'string', example: 'Unlimited projects,Every update included' }],
  quote: [
    { name: 'text', type: 'string', example: 'We shipped a landing page in an afternoon.' },
    { name: 'label', type: 'string', example: 'Layla Hassan, Studio North' },
  ],
};

export const BLOCK_CATALOGUE = PALETTE.map((p) => ({
  kind: p.kind,
  label: p.label,
  hint: p.hint,
  fields: BLOCK_FIELDS[p.kind] ?? [],
}));

export const BLOCK_KINDS = PALETTE.map((p) => p.kind);
