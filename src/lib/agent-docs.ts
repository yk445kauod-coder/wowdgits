import { PAGES } from './landing';
import { SITES } from './sites';
import { SKILLS, SKILL_CATEGORIES, SKILL_SOURCES } from './skills';
import { TEMPLATES } from './templates.generated';
import { KITS } from './kits.generated';
import { WIDGETS, familyOf } from './registry';
import { FAMILIES } from './types';

export const ORIGIN = 'https://wowdgits.pages.dev';

export function skillMarkdown(): string {
  return `---
name: wowdgits
description: Build interfaces with the wowdgits widget library — ${WIDGETS.length} live widgets, ${KITS.length} design kits (Tailwind, shadcn, daisyUI, Material 3, Fluent, Primer, Carbon, Polaris, Apple, Stripe…), ${TEMPLATES.length} open-source landing pages and ${SKILLS.length} design skills vendored from an open-source repository. Use when a task needs a ready-made UI block, a design system's tokens, a finished page, or the rules for building one well.
---

# wowdgits

A library of live web widgets plus the design kits that style them. Everything is copy-paste
HTML/CSS/JS — no build step, no account.

## When to use it
- The user wants a card, pricing table, hero, chart, toast, nav, form, loader or any UI block.
- The user names a design system (shadcn, Tailwind, Material 3, Fluent, daisyUI, Primer…) and wants its tokens.
- No existing widget fits: compose one from blocks instead of inventing markup.

## Tools (MCP)
Endpoint: ${ORIGIN}/mcp — streamable HTTP, JSON-RPC 2.0, no auth.

1. \`search_widgets {query, family}\` — find candidates.
2. \`get_widget {id, props}\` — HTML/CSS/JS plus the embed URL.
3. \`list_kits {kind}\` / \`get_kit {id}\` — design tokens and shape rules.
4. \`compose_design {kit, blocks}\` — one component when no widget fits.
5. \`compose_page {kit, title, sections}\` — a full page.
6. \`create_widget {kit, name, blocks}\` — a brand-new widget.
7. \`list_templates {q, category}\` / \`get_template {id}\` — ${TEMPLATES.length} finished landing pages vendored from MIT repos.
8. \`list_sites\` / \`get_site {id, page}\` — ${SITES.length} complete multi-page sites.
9. \`list_design_skills {q, category}\` / \`get_design_skill {id}\` — ${SKILLS.length} design skills (UI, interaction, research, systems, ops) with sources. Load the relevant ones before writing UI code.

## Rules
- Before writing interface code, load the matching design skills (\`list_design_skills\`): focus states, touch targets, motion timing, empty and error states.
- Prefer a library widget over a composed one; prefer a composed one over hand-written markup.
- Style with the kit's tokens (\`--wk-*\` variables) instead of new colours.
- Keep the class names; change copy and props only.
- Tell the user which kit and which widget you used, with the page URL.

## Browse
${ORIGIN}/ — search ${WIDGETS.length} widgets
${ORIGIN}/systems — ${KITS.length} design systems
${ORIGIN}/templates — ${TEMPLATES.length} open-source landing pages (MIT)
${ORIGIN}/skills — ${SKILLS.length} agent skills (design craft, research, systems)
${ORIGIN}/skills-full.md — the whole skills library as one prompt
${ORIGIN}/sites — ${SITES.length} complete multi-page sites
${ORIGIN}/pages — ${PAGES.length} landing pages composed from widgets
${ORIGIN}/llms.txt — compact index for agents
`;
}

export function llmsTxt(): string {
  const families = FAMILIES.map((f) => `- ${f.name} (${f.id}): ${f.tagline}`).join('\n');
  const widgets = WIDGETS.map(
    (w) => `- [${w.name}](${ORIGIN}/w/${w.id}): ${w.blurb} (${familyOf(w).name})`,
  ).join('\n');
  const kits = KITS.map((k) => `- [${k.name}](${k.source}): ${k.note} — ${k.license}`).join('\n');

  return `# wowdgits

> ${WIDGETS.length} live web widgets and ${KITS.length} design kits for agents and developers.
> Every widget ships as copy-paste HTML/CSS/JS with no dependencies unless listed.
> Style with a kit's tokens; compose a new block when nothing fits.

## MCP
- Endpoint: ${ORIGIN}/mcp (POST, JSON-RPC 2.0, no auth)
- Tools: list_families, search_widgets, get_widget, list_kits, get_kit, compose_design, compose_page,
  create_widget, list_templates, get_template, list_sites, get_site, list_pages, get_page, list_blocks,
  list_design_skills, get_design_skill, get_skill
- Skill: ${ORIGIN}/skill.md

## Families
${families}

## Templates (open source, MIT)
${TEMPLATES.map((t) => `- [${t.name}](${ORIGIN}/templates/${t.id}): ${t.blurb} (${t.category}, ${t.kb} kB)`).join('\n')}

## Skills (${SKILLS.length})
Vendored verbatim from ${SKILL_SOURCES[0].repo} (${SKILL_SOURCES[0].license}, ${SKILL_SOURCES[0].commit}).
${SKILL_CATEGORIES.map((c) => `${c.name}: ${SKILLS.filter((k) => k.category === c.id).map((k) => k.id).join(', ')}`).join('\n')}
- Read one: ${ORIGIN}/skills/<id>.md · all: ${ORIGIN}/skills-full.md

## Sites
${SITES.map((s) => `- ${s.id} — ${s.name}: ${s.blurb} (pages: ${s.pages.map((p) => p.id).join(', ')})`).join('\n')}

## Pages
${PAGES.map((p) => `- ${p.id} — ${p.name}, ${p.sections.reduce((n, s) => n + s.widgets.length, 0)} widgets on kit ${p.kit}`).join('\n')}

## Widgets
${widgets}

## Design kits
${kits}
`;
}
