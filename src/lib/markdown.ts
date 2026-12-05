/**
 * Markdown twins of the HTML pages. Answer engines read these instead of guessing at a React
 * bundle: same facts, no chrome, code included.
 */
import { defaults, embedUrl, sourceOf } from './doc';
import { PAGES, pageById } from './landing';
import { KITS } from './kits.generated';
import { WIDGETS, WIDGET_MAP } from './registry';
import { ORIGIN } from './seo';
import { SITES, siteById } from './sites';
import { TEMPLATES, templateById } from './templates.generated';
import { SKILLS, SKILL_CATEGORIES, SKILL_SOURCES, skillById, skillPrompt } from './skills';
import { FAMILIES } from './types';

const familyName = (id: string) => FAMILIES.find((f) => f.id === id)?.name ?? id;

const fence = (lang: string, code: string) => {
  const ticks = code.includes('```') ? '````' : '```';
  return `${ticks}${lang}\n${code.trim()}\n${ticks}`;
};

const header = (title: string, description: string) =>
  `# ${title}\n\n> ${description}\n\nSource: ${ORIGIN} · Licence: MIT (widgets and templates) · Free to use.\n`;

export function widgetMarkdown(id: string): string | null {
  const w = WIDGET_MAP.get(id);
  if (!w) return null;
  const src = sourceOf(w, defaults(w));
  const url = `${ORIGIN}/w/${w.id}`;
  const embed = embedUrl(w, defaults(w), ORIGIN);
  const deps = (w.deps ?? []).map((d) => `- ${d.name} — ${d.kind}, ${d.license} (${d.repo})`).join('\n');
  const credits = (w.credits ?? []).map((c) => `- ${c.name} — ${c.license}${c.note ? `, ${c.note}` : ''}`).join('\n');

  return [
    header(w.name, w.blurb),
    `- Page: ${url}`,
    `- Family: ${familyName(w.family)}`,
    `- Tags: ${w.tags.join(', ')}`,
    `- Embed URL: ${embed}`,
    `- Dependencies: ${w.deps?.length ? w.deps.map((d) => d.name).join(', ') : 'none'}`,
    '',
    '## Embed',
    '',
    fence('html', `<iframe src="${embed}" width="100%" height="${w.height ?? 320}" style="border:0" loading="lazy" title="${w.name}"></iframe>`),
    '',
    '## HTML',
    '',
    fence('html', src.html),
    '',
    '## CSS',
    '',
    fence('css', src.css),
    ...(src.js ? ['', '## JavaScript', '', fence('js', src.js)] : []),
    ...(deps ? ['', '## Dependencies', '', deps] : []),
    ...(credits ? ['', '## Credits', '', credits] : []),
    '',
  ].join('\n');
}

export function templateMarkdown(id: string, html?: string): string | null {
  const t = templateById(id);
  if (!t) return null;
  return [
    header(`${t.name} — ${t.category} landing page`, t.blurb),
    `- Preview: ${ORIGIN}/templates/${t.id}`,
    `- One-file HTML: ${ORIGIN}${t.file}`,
    `- Category: ${t.category}`,
    `- Tags: ${[...t.tags, ...t.keywords].join(', ')}`,
    `- Size: ${t.kb} kB, self-contained`,
    `- Licence: MIT · Upstream: ${t.source}`,
    '',
    html ? ['## Source', '', fence('html', html)].join('\n') : '_Run a GET on the one-file HTML URL for the full source._',
    '',
  ].join('\n');
}

export function siteMarkdown(id: string, pageId?: string): string | null {
  const s = siteById(id);
  if (!s) return null;
  const page = pageId ? s.pages.find((p) => p.id === pageId) : s.pages[0];
  if (!page) return null;

  const blocks = page.blocks.map((b) => {
    switch (b.k) {
      case 'hero':
        return `## ${b.title}\n\n${b.copy}${b.eyebrow ? `\n\n_${b.eyebrow}_` : ''}`;
      case 'features':
        return [`## ${b.title ?? 'Features'}`, b.copy ?? '', ...b.items.map((i) => `- **${i.h}** — ${i.p}`)].join('\n');
      case 'split':
        return [`## ${b.title}`, b.copy, ...(b.bullets ?? []).map((x) => `- ${x}`)].join('\n');
      case 'stats':
        return ['## By the numbers', ...b.items.map((i) => `- ${i.v} ${i.l}`)].join('\n');
      case 'pricing':
        return [
          `## ${b.title ?? 'Pricing'}`,
          b.copy ?? '',
          ...b.plans.map((p) => `- **${p.name}** — ${p.price}${p.per ?? ''}: ${p.points.join('; ')}`),
        ].join('\n');
      case 'faq':
        return [`## ${b.title ?? 'FAQ'}`, ...b.items.map((i) => `### ${i.q}\n\n${i.a}`)].join('\n\n');
      case 'quote':
        return `> ${b.text}\n>\n> — ${b.who}${b.role ? `, ${b.role}` : ''}`;
      case 'gallery':
      case 'list':
        return [`## ${b.title ?? 'Items'}`, b.copy ?? '', ...b.items.map((i) => `- **${i.h}** — ${i.p}${i.meta ? ` (${i.meta})` : ''}`)].join('\n');
      case 'prose':
        return [`## ${b.title}`, ...b.paras].join('\n\n');
      case 'widget': {
        const w = WIDGET_MAP.get(b.id);
        return [`## ${b.title ?? w?.name ?? 'Widget'}`, b.copy ?? '', w ? `Embedded widget: ${w.name} — ${ORIGIN}/w/${w.id}` : ''].join('\n');
      }
      case 'cta':
        return `## ${b.title}\n\n${b.copy ?? ''}\n\nCall to action: **${b.button}**`;
      case 'contact':
        return [`## ${b.title}`, b.copy ?? '', `Fields: ${b.fields.join(', ')}`].join('\n');
      default:
        return '';
    }
  });

  return [
    header(`${s.name} — ${page.name}`, page.description),
    `- Page: ${ORIGIN}/sites/${s.id}/${page.id}`,
    `- Site: ${s.name} (${s.kind}), ${s.pages.length} pages, kit: ${s.kit}`,
    `- All pages: ${s.pages.map((p) => `${p.name} (${ORIGIN}/sites/${s.id}/${p.id})`).join(' · ')}`,
    '',
    blocks.filter(Boolean).join('\n\n'),
    '',
  ].join('\n');
}

export function pageMarkdown(id: string): string | null {
  const p = pageById(id);
  if (!p) return null;
  return [
    header(p.name, `A complete page assembled from ${p.sections.reduce((n, s) => n + s.widgets.length, 0)} widgets on the ${p.kit} kit.`),
    `- Page: ${ORIGIN}/pages/${p.id}`,
    `- Kit: ${p.kit}`,
    '',
    ...p.sections.map((s) =>
      [`## ${s.heading}`, s.copy ?? '', ...s.widgets.map((wid) => `- ${WIDGET_MAP.get(wid)?.name ?? wid} — ${ORIGIN}/w/${wid}`)].join('\n'),
    ),
    '',
  ].join('\n');
}

export function kitMarkdown(id: string): string | null {
  const k = KITS.find((x) => x.id === id);
  if (!k) return null;
  return [
    header(`${k.name} design tokens`, k.note),
    `- Page: ${ORIGIN}/systems/${k.id}`,
    `- Kind: ${k.kind === 'ds' ? 'design system' : 'theme'}`,
    `- Licence: ${k.license}`,
    '',
    '| token | value |',
    '| --- | --- |',
    `| bg | ${k.bg} |`,
    `| surface | ${k.surface} |`,
    `| ink | ${k.ink} |`,
    `| muted | ${k.muted} |`,
    `| border | ${k.border} |`,
    `| primary | ${k.primary} |`,
    `| radius | ${k.radius}px |`,
    '',
  ].join('\n');
}

export function skillMarkdown(id: string): string | null {
  const k = skillById(id);
  if (!k) return null;
  return [
    header(`${k.title} — ${k.category} skill`, k.description),
    `- Page: ${ORIGIN}/skills/${k.id}`,
    `- Category: ${k.category}`,
    `- Source: ${k.source.repo}/${k.source.path} (${k.source.license}, ${k.source.commit})`,
    '',
    k.body,
    '',
    `Source: ${k.source.url}`,
    '',
  ].join('\n');
}

export function skillsMarkdown(): string {
  const source = SKILL_SOURCES[0];
  return [
    header(
      `${SKILLS.length} agent skills`,
      `Design skills vendored verbatim from ${source.repo} (${source.license}, pinned at ${source.commit}).`,
    ),
    'Each file is the upstream SKILL.md, unedited. Read one as text at /skills/<id>.md, or fetch the whole library at /skills-full.md.',
    '',
    ...SKILL_CATEGORIES.flatMap((c) => [
      `## ${c.name}`,
      '',
      ...SKILLS.filter((k) => k.category === c.id).map(
        (k) => `- [${k.title}](${ORIGIN}/skills/${k.id}.md) — ${k.description.split('. ')[0]}`,
      ),
      '',
    ]),
  ].join('\n');
}

export function skillsFullMarkdown(): string {
  const source = SKILL_SOURCES[0];
  return [
    header(
      `${SKILLS.length} agent skills`,
      `The complete library in one file, vendored from ${source.repo} (${source.license}, ${source.commit}).`,
    ),
    ...SKILLS.map((k) => `---\n\n${skillPrompt(k)}`),
    '',
  ].join('\n');
}

export function indexMarkdown(what: 'templates' | 'sites' | 'pages' | 'systems'): string {
  if (what === 'templates') {
    return [
      header(`${TEMPLATES.length} open-source landing page templates`, 'Complete pages, one HTML file each, MIT licensed.'),
      ...TEMPLATES.map((t) => `- [${t.name}](${ORIGIN}/templates/${t.id}.md) — ${t.category}: ${t.blurb} (${t.kb} kB, ${t.source})`),
      '',
    ].join('\n');
  }
  if (what === 'sites') {
    return [
      header(`${SITES.length} complete multi-page sites`, 'Full sites built from the widget library, page by page.'),
      ...SITES.map((s) => `- [${s.name}](${ORIGIN}/sites/${s.id}/${s.pages[0].id}.md) — ${s.kind}: ${s.blurb} (pages: ${s.pages.map((p) => p.name).join(', ')})`),
      '',
    ].join('\n');
  }
  if (what === 'pages') {
    return [
      header(`${PAGES.length} ready-made pages`, 'Whole layouts assembled from widgets on one kit.'),
      ...PAGES.map((p) => `- [${p.name}](${ORIGIN}/pages/${p.id}.md) — ${p.sections.reduce((n, s) => n + s.widgets.length, 0)} widgets on ${p.kit}`),
      '',
    ].join('\n');
  }
  return [
    header(`${KITS.length} design systems`, 'Tokens and real CSS for the systems people already use.'),
    ...KITS.map((k) => `- [${k.name}](${ORIGIN}/systems/${k.id}.md) — ${k.note} (${k.license})`),
    '',
  ].join('\n');
}

export function widgetsMarkdown(): string {
  return [
    header(`${WIDGETS.length} web widgets`, 'Every widget, one line each, with its page and family.'),
    ...WIDGETS.map((w) => `- [${w.name}](${ORIGIN}/w/${w.id}.md) — ${w.blurb} (${familyName(w.family)})`),
    '',
  ].join('\n');
}

export function markdownFor(path: string): string | null {
  const clean = path.replace(/\/+$/, '');

  if (clean === '/widgets.md') return widgetsMarkdown();
  if (clean === '/templates.md') return indexMarkdown('templates');
  if (clean === '/sites.md') return indexMarkdown('sites');
  if (clean === '/pages.md') return indexMarkdown('pages');
  if (clean === '/systems.md') return indexMarkdown('systems');
  if (clean === '/skills.md') return skillsMarkdown();
  if (clean === '/skills-full.md') return skillsFullMarkdown();

  const w = clean.match(/^\/w\/([a-z0-9-]+)\.md$/i)?.[1];
  if (w) return widgetMarkdown(w);

  const t = clean.match(/^\/templates\/([a-z0-9-]+)\.md$/i)?.[1];
  if (t) return templateMarkdown(t);

  const s = clean.match(/^\/sites\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?\.md$/i);
  if (s) return siteMarkdown(s[1], s[2]);

  const p = clean.match(/^\/pages\/([a-z0-9-]+)\.md$/i)?.[1];
  if (p) return pageMarkdown(p);

  const k = clean.match(/^\/systems\/([a-z0-9-]+)\.md$/i)?.[1];
  if (k) return kitMarkdown(k);

  const sk = clean.match(/^\/skills\/([a-z0-9-]+)\.md$/i)?.[1];
  if (sk) return skillMarkdown(sk);

  return null;
}

/**
 * The whole catalogue as text: every widget, template, site page, kit and page, without the code.
 * One request for an agent that wants to know what exists; .md twins carry the source.
 */
export function fullText(): string {
  const widgetLines = WIDGETS.map(
    (w) =>
      `### ${w.name}\n${w.blurb}\nFamily: ${familyName(w.family)} · Tags: ${w.tags.join(', ')} · Code: ${ORIGIN}/w/${w.id}.md · Embed: ${embedUrl(w, defaults(w), ORIGIN)}`,
  );

  const templateLines = TEMPLATES.map(
    (t) =>
      `### ${t.name} (${t.category})\n${t.blurb}\nTags: ${[...t.tags, ...t.keywords].join(', ')} · ${t.kb} kB · MIT · Source: ${t.source}\nPreview: ${ORIGIN}/templates/${t.id} · Code: ${ORIGIN}/templates/${t.id}.md`,
  );

  const siteLines = SITES.flatMap((s) =>
    s.pages.map(
      (p) => `### ${s.name} — ${p.name}\n${p.description}\n${ORIGIN}/sites/${s.id}/${p.id} · text: ${ORIGIN}/sites/${s.id}/${p.id}.md`,
    ),
  );

  const kitLines = KITS.map((k) => `### ${k.name}\n${k.note}\nLicence: ${k.license} · Tokens: ${ORIGIN}/systems/${k.id}.md`);

  const pageLines = PAGES.map(
    (p) =>
      `### ${p.name}\n${p.sections.reduce((n, s) => n + s.widgets.length, 0)} widgets on the ${p.kit} kit · ${ORIGIN}/pages/${p.id}`,
  );

  return [
    header(
      `wowdgits — the full catalogue`,
      `${WIDGETS.length} web widgets, ${TEMPLATES.length} open-source landing templates, ${SITES.length} multi-page sites, ${KITS.length} design systems, ${PAGES.length} ready-made pages. Free, MIT, no build step.`,
    ),
    `Index: ${ORIGIN}/llms.txt · Agent guide: ${ORIGIN}/skill.md · MCP: ${ORIGIN}/mcp`,
    `Every page has a Markdown twin — append \`.md\` to its URL.`,
    '',
    '## Widgets',
    '',
    ...widgetLines,
    '',
    '## Landing page templates',
    '',
    ...templateLines,
    '',
    '## Complete sites',
    '',
    ...siteLines,
    '',
    '## Design systems',
    '',
    ...kitLines,
    '',
    '## Ready-made pages',
    '',
    ...pageLines,
    '',
  ].join('\n');
}
