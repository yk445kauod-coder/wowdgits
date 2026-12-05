/**
 * One place that decides what a URL says about itself: title, description, canonical, social
 * cards and JSON-LD. The worker uses it to render <head> server-side (crawlers that never run
 * JS still see the page), and the SPA uses it to keep the tab in sync after client navigation.
 */
import { FAQ } from './faq';
import { PAGES, pageById } from './landing';
import { KITS } from './kits.generated';
import { WIDGETS, WIDGET_MAP } from './registry';
import { SITES, siteById } from './sites';
import { TEMPLATES, templateById } from './templates.generated';
import { SKILLS, SKILL_CATEGORIES, skillById } from './skills';
import { FAMILIES } from './types';

export const ORIGIN = 'https://wowdgits.pages.dev';

const clip = (s: string, n: number) => {
  if (s.length <= n) return s;
  return `${s.slice(0, n - 1).replace(/[\s,;:.-]+$/, '')}…`;
};

const familyOf = (id: string) => FAMILIES.find((f) => f.id === id);

export interface PageMeta {
  path: string;
  title: string;
  description: string;
  canonical: string;
  image: string;
  type: 'website' | 'article';
  keywords: string[];
  jsonLd: Record<string, unknown>[];
  /** markdown twin of this page, for LLM crawlers */
  markdown?: string;
  noindex?: boolean;
}

const abs = (path: string) => `${ORIGIN}${path}`;

const site = {
  '@type': 'WebSite',
  '@id': `${ORIGIN}/#website`,
  url: `${ORIGIN}/`,
  name: 'wowdgits',
  description: 'A library of hand-built web widgets, ready pages and open-source landing templates.',
  inLanguage: 'en',
  publisher: { '@id': `${ORIGIN}/#org` },
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${ORIGIN}/?q={search_term_string}` },
    'query-input': 'required name=search_term_string',
  },
};

const org = {
  '@type': 'Organization',
  '@id': `${ORIGIN}/#org`,
  name: 'wowdgits',
  url: `${ORIGIN}/`,
  logo: { '@type': 'ImageObject', url: `${ORIGIN}/og/home.jpg`, width: 1200, height: 630 },
  description:
    'wowdgits publishes free, dependency-free web widgets and landing page templates with copy-paste source and one-line embeds.',
};

const crumbs = (items: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.name,
    item: abs(item.path),
  })),
});

const OG: Record<string, string> = {
  home: '/og/home.jpg',
  widgets: '/og/widgets.jpg',
  templates: '/og/templates.jpg',
  sites: '/og/sites.jpg',
  systems: '/og/systems.jpg',
  mcp: '/og/mcp.jpg',
  skills: '/og/skills.jpg',
  faq: '/og/faq.jpg',
  how: '/og/how.jpg',
};

export function metaFor(path: string): PageMeta | null {
  const clean = path.replace(/\/+$/, '') || '/';

  if (clean === '/') {
    return {
      path: '/',
      title: `${WIDGETS.length} free web widgets with copy-paste code — wowdgits`,
      description: `Browse ${WIDGETS.length} hand-built web widgets (glass, kinetic type, tri-state toggles, retro, data) plus ${TEMPLATES.length} open-source landing pages. Live preview, copy the HTML/CSS/JS, or embed in one line.`,
      canonical: abs('/'),
      image: abs(OG.home),
      type: 'website',
      keywords: ['web widgets', 'css widgets', 'html widgets', 'free ui components', 'embed widget', 'kinetic typography'],
      markdown: '/llms.txt',
      jsonLd: [
        site,
        org,
        {
          '@type': 'CollectionPage',
          '@id': `${ORIGIN}/#library`,
          name: 'wowdgits widget library',
          isPartOf: { '@id': `${ORIGIN}/#website` },
          about: { '@id': `${ORIGIN}/#org` },
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: WIDGETS.length,
            itemListElement: WIDGETS.slice(0, 40).map((w, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              url: abs(`/w/${w.id}`),
              name: w.name,
            })),
          },
        },
      ],
    };
  }

  const widget = clean.match(/^\/w\/([a-z0-9-]+)$/i)?.[1];
  if (widget) {
    const w = WIDGET_MAP.get(widget);
    if (!w) return null;
    const family = familyOf(w.family);
    const deps = w.deps?.length ? ` Loads ${w.deps.map((d) => d.name).join(', ')}.` : ' Zero dependencies.';
    return {
      path: `/w/${w.id}`,
      title: `${w.name} — ${family?.name ?? 'web'} widget, free HTML/CSS/JS`,
      description: clip(`${w.blurb}${deps} Preview it, copy the source, or embed it with one iframe.`, 158),
      canonical: abs(`/w/${w.id}`),
      image: abs(OG.widgets),
      type: 'article',
      keywords: [w.name, ...w.tags, family?.name ?? '', 'web widget', 'html css', 'copy paste', 'embed'].filter(Boolean),
      markdown: `/w/${w.id}.md`,
      jsonLd: [
        {
          '@type': 'SoftwareSourceCode',
          '@id': `${abs(`/w/${w.id}`)}#source`,
          name: w.name,
          description: w.blurb,
          url: abs(`/w/${w.id}`),
          codeSampleType: 'full',
          programmingLanguage: ['HTML', 'CSS', ...(w.deps?.length ? ['JavaScript'] : [])],
          runtimePlatform: 'Web browser',
          license: 'https://opensource.org/licenses/MIT',
          isAccessibleForFree: true,
          keywords: [w.name, ...w.tags, family?.name ?? ''].filter(Boolean).join(', '),
          isPartOf: { '@id': `${ORIGIN}/#library` },
          author: { '@id': `${ORIGIN}/#org` },
        },
        crumbs([
          { name: 'Widgets', path: '/' },
          { name: family?.name ?? 'Family', path: `/family/${w.family}` },
          { name: w.name, path: `/w/${w.id}` },
        ]),
      ],
    };
  }

  const family = clean.match(/^\/family\/([a-z0-9-]+)$/i)?.[1];
  if (family) {
    const f = familyOf(family);
    if (!f) return null;
    const members = WIDGETS.filter((w) => w.family === f.id);
    return {
      path: `/family/${f.id}`,
      title: `${f.name} widgets — ${members.length} live examples, free to copy`,
      description: clip(`${f.tagline} ${members.length} ${f.name} widgets you can preview, copy or embed. No build step, no dependencies.`, 158),
      canonical: abs(`/family/${f.id}`),
      image: abs(OG.widgets),
      type: 'website',
      keywords: [`${f.name.toLowerCase()} widgets`, ...members.slice(0, 8).map((w) => w.name)],
      jsonLd: [
        {
          '@type': 'CollectionPage',
          name: `${f.name} widgets`,
          url: abs(`/family/${f.id}`),
          isPartOf: { '@id': `${ORIGIN}/#website` },
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: members.length,
            itemListElement: members.map((w, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/w/${w.id}`), name: w.name })),
          },
        },
        crumbs([
          { name: 'Widgets', path: '/' },
          { name: f.name, path: `/family/${f.id}` },
        ]),
      ],
    };
  }

  if (clean === '/templates') {
    return {
      path: '/templates',
      title: `${TEMPLATES.length} free landing page templates (MIT) — wowdgits`,
      description: `Complete, open-source landing pages frozen into one HTML file each: SaaS, restaurant, law firm, portfolio, real estate and more. Preview, copy the source, ship it. MIT licensed.`,
      canonical: abs('/templates'),
      image: abs(OG.templates),
      type: 'website',
      keywords: ['free landing page templates', 'html templates', 'open source templates', 'saas landing page', 'restaurant website template'],
      markdown: '/templates.md',
      jsonLd: [
        {
          '@type': 'CollectionPage',
          name: 'Open-source landing page templates',
          url: abs('/templates'),
          isPartOf: { '@id': `${ORIGIN}/#website` },
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: TEMPLATES.length,
            itemListElement: TEMPLATES.map((t, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              url: abs(`/templates/${t.id}`),
              name: `${t.name} — ${t.category} landing page`,
            })),
          },
        },
        crumbs([
          { name: 'Templates', path: '/templates' },
        ]),
      ],
    };
  }

  const template = clean.match(/^\/templates\/([a-z0-9-]+)$/i)?.[1];
  if (template) {
    const t = templateById(template);
    if (!t) return null;
    return {
      path: `/templates/${t.id}`,
      title: `${t.name} — free ${t.category} landing page template`,
      description: clip(`${t.blurb} One self-contained HTML file, ${t.kb} kB, MIT licensed. Preview on desktop or phone, copy the source or download it.`, 158),
      canonical: abs(`/templates/${t.id}`),
      image: abs(`/templates/shots/${t.id}.jpg`),
      type: 'article',
      keywords: [t.name, ...t.tags, ...t.keywords, `${t.category.toLowerCase()} template`, 'landing page'],
      markdown: `/templates/${t.id}.md`,
      jsonLd: [
        {
          '@type': 'CreativeWork',
          '@id': `${abs(`/templates/${t.id}`)}#work`,
          name: `${t.name} — ${t.category} landing page`,
          description: t.blurb,
          url: abs(`/templates/${t.id}`),
          genre: t.category,
          keywords: [...t.tags, ...t.keywords].join(', '),
          license: 'https://opensource.org/licenses/MIT',
          isAccessibleForFree: true,
          encodingFormat: 'text/html',
          isBasedOn: t.source,
          image: abs(`/templates/shots/${t.id}.jpg`),
          author: { '@id': `${ORIGIN}/#org` },
        },
        crumbs([
          { name: 'Templates', path: '/templates' },
          { name: t.name, path: `/templates/${t.id}` },
        ]),
      ],
    };
  }

  if (clean === '/skills') {
    return {
      path: '/skills',
      title: `${SKILLS.length} frontend, UI/UX and motion skills for AI agents — wowdgits`,
      description: `${SKILLS.length} agent-ready design skills across ${SKILL_CATEGORIES.length} categories: layout, CSS, accessibility, forms, hierarchy, states, motion timing and choreography. Each states when to use it, the rules and what to avoid.`,
      canonical: abs('/skills'),
      image: abs(OG.skills ?? OG.home),
      type: 'website',
      keywords: [
        'ai agent skills',
        'frontend skills',
        'ui ux guidelines',
        'motion design rules',
        'design system rules for llm',
        'claude skills',
      ],
      markdown: '/skills.md',
      jsonLd: [
        {
          '@type': 'CollectionPage',
          '@id': `${ORIGIN}/skills#collection`,
          name: 'Agent skills library',
          description: 'Frontend, UI/UX and motion skills written for AI agents.',
          url: abs('/skills'),
          isPartOf: { '@id': `${ORIGIN}/#website` },
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: SKILLS.length,
            itemListElement: SKILLS.map((s, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              url: abs(`/skills/${s.id}`),
              name: s.name,
            })),
          },
        },
        crumbs([{ name: 'Skills', path: '/skills' }]),
      ],
    };
  }

  const skill = clean.match(/^\/skills\/([a-z0-9-]+)$/i)?.[1];
  if (skill) {
    const k = skillById(skill);
    if (!k) return null;
    const track = k.track === 'uiux' ? 'UI/UX' : k.track === 'motion' ? 'motion' : 'frontend';
    return {
      path: `/skills/${k.id}`,
      title: `${k.name} — ${track} skill for AI agents`,
      description: clip(`${k.when} Rules: ${k.rules.join(' ')}`, 158),
      canonical: abs(`/skills/${k.id}`),
      image: abs(OG.skills ?? OG.home),
      type: 'article',
      keywords: [k.name, ...k.tags, k.category.toLowerCase(), `${track} skill`, 'ai agent', 'design guidelines'],
      markdown: `/skills/${k.id}.md`,
      jsonLd: [
        {
          '@type': 'TechArticle',
          '@id': `${abs(`/skills/${k.id}`)}#skill`,
          headline: k.name,
          description: k.when,
          url: abs(`/skills/${k.id}`),
          articleSection: k.category,
          keywords: k.tags.join(', '),
          proficiencyLevel: 'Expert',
          isAccessibleForFree: true,
          isPartOf: { '@id': `${ORIGIN}/skills#collection` },
          author: { '@id': `${ORIGIN}/#org` },
          publisher: { '@id': `${ORIGIN}/#org` },
        },
        crumbs([
          { name: 'Skills', path: '/skills' },
          { name: k.name, path: `/skills/${k.id}` },
        ]),
      ],
    };
  }

  if (clean === '/sites') {
    return {
      path: '/sites',
      title: `${SITES.length} complete multi-page site templates — wowdgits`,
      description: 'Six multi-page sites — studio, SaaS, café, app, store, blog — built from the widget library on one design system. Every page is a separate document you can download.',
      canonical: abs('/sites'),
      image: abs(OG.sites),
      type: 'website',
      keywords: ['multi-page website template', 'html site template', 'small business website'],
      markdown: '/sites.md',
      jsonLd: [
        {
          '@type': 'CollectionPage',
          name: 'Complete site templates',
          url: abs('/sites'),
          isPartOf: { '@id': `${ORIGIN}/#website` },
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: SITES.length,
            itemListElement: SITES.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/sites/${s.id}`), name: s.name })),
          },
        },
        crumbs([{ name: 'Sites', path: '/sites' }]),
      ],
    };
  }

  const siteMatch = clean.match(/^\/sites\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/i);
  if (siteMatch) {
    const s = siteById(siteMatch[1]);
    if (!s) return null;
    const page = siteMatch[2] ? s.pages.find((p) => p.id === siteMatch[2]) : s.pages[0];
    if (!page) return null;
    const path = `/sites/${s.id}/${page.id}`;
    return {
      path,
      title: page.id === s.pages[0].id ? `${page.title} — ${s.kind} site template` : `${page.name} — ${s.name}, ${s.kind} site template`,
      description: clip(`${page.description} A free ${s.pages.length}-page ${s.kind.toLowerCase()} site you can preview and download as HTML.`, 158),
      canonical: abs(path),
      image: abs(`/sites/shots/${s.id}.jpg`),
      type: 'article',
      keywords: [s.name, s.kind, ...s.pages.map((p) => p.name), 'site template'],
      markdown: `/sites/${s.id}/${page.id}.md`,
      jsonLd: [
        {
          '@type': 'WebPage',
          '@id': `${abs(path)}#page`,
          name: page.title,
          description: page.description,
          url: abs(path),
          isPartOf: {
            '@type': 'CreativeWork',
            name: s.name,
            description: s.blurb,
            url: abs(`/sites/${s.id}`),
            hasPart: s.pages.map((p) => ({ '@type': 'WebPage', name: p.name, url: abs(`/sites/${s.id}/${p.id}`) })),
          },
          author: { '@id': `${ORIGIN}/#org` },
        },
        crumbs([
          { name: 'Sites', path: '/sites' },
          { name: s.name, path: `/sites/${s.id}` },
          { name: page.name, path },
        ]),
      ],
    };
  }

  if (clean === '/pages') {
    return {
      path: '/pages',
      title: `${PAGES.length} ready-made pages assembled from widgets — wowdgits`,
      description: 'Full page layouts — pricing, dashboard, marketing, docs — assembled from the widget library on one design kit, so you can lift the whole page or a single section.',
      canonical: abs('/pages'),
      image: abs(OG.home),
      type: 'website',
      keywords: ['ready made page layouts', 'pricing page', 'dashboard layout', 'html page template'],
      markdown: '/pages.md',
      jsonLd: [
        {
          '@type': 'CollectionPage',
          name: 'Ready-made pages',
          url: abs('/pages'),
          isPartOf: { '@id': `${ORIGIN}/#website` },
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: PAGES.length,
            itemListElement: PAGES.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/pages/${p.id}`), name: p.name })),
          },
        },
        crumbs([{ name: 'Pages', path: '/pages' }]),
      ],
    };
  }

  const pageId = clean.match(/^\/pages\/([a-z0-9-]+)$/i)?.[1];
  if (pageId) {
    const p = pageById(pageId);
    if (!p) return null;
    const count = p.sections.reduce((n, s) => n + s.widgets.length, 0);
    return {
      path: `/pages/${p.id}`,
      title: `${p.name} — a ready-made page with ${count} widgets`,
      description: clip(`${p.name} is a complete page assembled from ${count} widgets on the ${p.kit} kit. Preview it, copy the markup, or take the widgets you want.`, 158),
      canonical: abs(`/pages/${p.id}`),
      image: abs(OG.home),
      type: 'article',
      keywords: [p.name, ...p.sections.map((s) => s.heading), "page layout"],
      markdown: `/pages/${p.id}.md`,
      jsonLd: [
        {
          '@type': 'CreativeWork',
          '@id': `${abs(`/pages/${p.id}`)}#work`,
          name: p.name,
          url: abs(`/pages/${p.id}`),
          about: 'A complete web page layout assembled from widgets',
          isAccessibleForFree: true,
          author: { '@id': `${ORIGIN}/#org` },
        },
        crumbs([
          { name: 'Pages', path: '/pages' },
          { name: p.name, path: `/pages/${p.id}` },
        ]),
      ],
    };
  }

  if (clean === '/systems' || clean === '/brands') {
    return {
      path: '/systems',
      title: `${KITS.length} design systems and kits, previewed with real CSS`,
      description: `Design tokens and live CSS for ${KITS.length} systems — Tailwind, shadcn/ui, daisyUI, Bootstrap, Bulma, Pico, NES.css and more — so a widget can be dressed in the system you already use.`,
      canonical: abs('/systems'),
      image: abs(OG.systems),
      type: 'website',
      keywords: ['design systems', 'design tokens', 'tailwind', 'shadcn', 'daisyui', 'bootstrap', 'bulma', 'pico css'],
      markdown: '/systems.md',
      jsonLd: [
        {
          '@type': 'CollectionPage',
          name: 'Design systems',
          url: abs('/systems'),
          isPartOf: { '@id': `${ORIGIN}/#website` },
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: KITS.length,
            itemListElement: KITS.slice(0, 60).map((k, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/systems/${k.id}`), name: k.name })),
          },
        },
        crumbs([{ name: 'Systems', path: '/systems' }]),
      ],
    };
  }

  const kitId = clean.match(/^\/(?:systems|brands)\/([a-z0-9-]+)$/i)?.[1];
  if (kitId) {
    const k = KITS.find((x) => x.id === kitId);
    if (!k) return null;
    return {
      path: `/systems/${k.id}`,
      title: `${k.name} design tokens — colours, radii and a live widget preview`,
      description: clip(`${k.name}: ${k.note}. Copy the tokens or preview any widget in this system's real CSS.`, 158),
      canonical: abs(`/systems/${k.id}`),
      image: abs(OG.systems),
      type: 'article',
      keywords: [k.name, 'design tokens', 'css variables', 'color palette'],
      markdown: `/systems/${k.id}.md`,
      jsonLd: [
        {
          '@type': 'CreativeWork',
          '@id': `${abs(`/systems/${k.id}`)}#work`,
          name: `${k.name} design tokens`,
          url: abs(`/systems/${k.id}`),
          description: k.note,
          license: k.license,
          isAccessibleForFree: true,
          author: { '@id': `${ORIGIN}/#org` },
        },
        crumbs([
          { name: 'Systems', path: '/systems' },
          { name: k.name, path: `/systems/${k.id}` },
        ]),
      ],
    };
  }

  if (clean === '/agents') {
    return {
      path: '/agents',
      title: 'MCP server — give your agent the widget library',
      description:
        'wowdgits runs a public MCP server (JSON-RPC over HTTP, no auth) with 18 tools: search widgets, fetch source, compose pages, list templates and sites, load design skills.',
      canonical: abs('/agents'),
      image: abs(OG.mcp),
      type: 'article',
      keywords: ['mcp server', 'model context protocol', 'ai agent tools', 'claude mcp', 'cursor mcp'],
      markdown: '/skill.md',
      jsonLd: [
        {
          '@type': 'WebAPI',
          '@id': `${ORIGIN}/mcp#api`,
          name: 'wowdgits MCP server',
          description: 'JSON-RPC 2.0 MCP endpoint exposing the widget library, templates and sites to AI agents.',
          documentation: abs('/skill.md'),
          provider: { '@id': `${ORIGIN}/#org` },
          termsOfService: 'https://opensource.org/licenses/MIT',
        },
        crumbs([{ name: 'Agents', path: '/agents' }]),
      ],
    };
  }

  if (clean === '/how') {
    return {
      path: '/how',
      title: 'How to embed a widget — one iframe or copy the source',
      description:
        'Two ways to ship a wowdgits widget: paste the HTML/CSS/JS straight into your page, or drop in one iframe. No build step, no framework, no dependencies.',
      canonical: abs('/how'),
      image: abs(OG.how),
      type: 'article',
      keywords: ['embed widget html', 'iframe widget', 'copy html css', 'no dependencies widget'],
      jsonLd: [
        {
          '@type': 'HowTo',
          name: 'How to embed a wowdgits widget',
          description: 'Copy the source or use a one-line iframe embed.',
          totalTime: 'PT1M',
          step: [
            { '@type': 'HowToStep', name: 'Pick a widget', text: 'Open any widget page and preview it live.' },
            { '@type': 'HowToStep', name: 'Copy the code', text: 'Press Copy HTML to take the markup, styles and script.' },
            { '@type': 'HowToStep', name: 'Paste it in', text: 'Drop it into your page, or use the iframe embed URL instead.' },
          ],
        },
        crumbs([{ name: 'How to embed', path: '/how' }]),
      ],
    };
  }

  if (clean === '/faq') {
    return {
      path: '/faq',
      title: 'wowdgits FAQ — licence, cost, embedding, agents',
      description: 'Short answers: is wowdgits free, can I use widgets commercially, how do I embed, does it need a build step, what is the MCP server.',
      canonical: abs('/faq'),
      image: abs(OG.faq),
      type: 'article',
      keywords: ['wowdgits faq', 'widget licence', 'free commercial use widgets'],
      jsonLd: [
        {
          '@type': 'FAQPage',
          '@id': `${ORIGIN}/faq#questions`,
          mainEntity: FAQ.map((qa) => ({
            '@type': 'Question',
            name: qa.q,
            acceptedAnswer: { '@type': 'Answer', text: qa.a },
          })),
        },
        crumbs([{ name: 'FAQ', path: '/faq' }]),
      ],
    };
  }

  if (clean === '/credits') {
    return {
      path: '/credits',
      title: 'Credits and licences',
      description: 'Every library, template and font wowdgits builds on, with its licence and source link.',
      canonical: abs('/credits'),
      image: abs(OG.home),
      type: 'article',
      keywords: ['credits', 'licences', 'open source'],
      jsonLd: [crumbs([{ name: 'Credits', path: '/credits' }])],
    };
  }

  if (clean === '/studio' || clean === '/system' || clean === '/motion') {
    const label = clean === '/studio' ? 'Studio' : clean === '/system' ? 'Design system' : 'Motion studio';
    return {
      path: clean,
      title: `${label} — build a widget in the browser`,
      description: 'Compose, restyle and export a widget without leaving the browser. Every change is reflected in the copyable source.',
      canonical: abs(clean),
      image: abs(OG.home),
      type: 'article',
      keywords: ['widget builder', 'css playground'],
      jsonLd: [],
      noindex: true,
    };
  }

  const saved = clean.match(/^\/d\/([a-z0-9]{6,16})$/i);
  if (saved) {
    return {
      path: clean,
      title: 'A saved design — wowdgits',
      description: 'A shared design made in the wowdgits studio.',
      canonical: abs(clean),
      image: abs(OG.home),
      type: 'article',
      keywords: [],
      jsonLd: [],
      noindex: true,
    };
  }

  return null;
}

const escAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The block that replaces the placeholder head tags in dist/index.html. */
export function renderHead(meta: PageMeta): string {
  const tags = [
    `<title>${escText(meta.title)}</title>`,
    `<meta name="description" content="${escAttr(meta.description)}" />`,
    meta.keywords.length ? `<meta name="keywords" content="${escAttr(meta.keywords.join(', '))}" />` : '',
    `<link rel="canonical" href="${escAttr(meta.canonical)}" />`,
    `<meta name="robots" content="${meta.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large,max-snippet:-1'}" />`,
    `<meta property="og:type" content="${meta.type}" />`,
    `<meta property="og:site_name" content="wowdgits" />`,
    `<meta property="og:title" content="${escAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escAttr(meta.description)}" />`,
    `<meta property="og:url" content="${escAttr(meta.canonical)}" />`,
    `<meta property="og:image" content="${escAttr(meta.image)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escAttr(meta.title)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escAttr(meta.title)}" />`,
    `<meta name="twitter:description" content="${escAttr(meta.description)}" />`,
    `<meta name="twitter:image" content="${escAttr(meta.image)}" />`,
    meta.markdown ? `<link rel="alternate" type="text/markdown" href="${escAttr(meta.markdown)}" title="Markdown version" />` : '',
    meta.jsonLd.length
      ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': meta.jsonLd }).replace(/</g, '\\u003c')}</script>`
      : '',
  ];
  return tags.filter(Boolean).join('\n    ');
}
