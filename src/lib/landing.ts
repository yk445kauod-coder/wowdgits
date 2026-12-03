import { defaults, embedUrl } from './doc';
import { KITS } from './kits.generated';
import { kitCss } from './kit-css';
import { WIDGET_MAP } from './registry';

export interface LandingSection {
  eyebrow?: string;
  heading: string;
  copy?: string;
  widgets: string[];
  columns?: 1 | 2 | 3;
}

export interface LandingPage {
  id: string;
  name: string;
  blurb: string;
  kit: string;
  sections: LandingSection[];
}

export const PAGES: LandingPage[] = [
  {
    id: 'saas-launch',
    name: 'SaaS launch',
    blurb: 'A full launch page: ambient hero, pricing table, social proof, FAQ and a closing CTA.',
    kit: 'shadcn-zinc',
    sections: [
      { eyebrow: 'Launch', heading: 'Ship the product, not the page', copy: 'Five widgets, one kit, no build step.', widgets: ['fx-particles-hero'] },
      { eyebrow: 'Pricing', heading: 'Two plans, no surprises', copy: 'Monthly or yearly, cancel anytime.', widgets: ['bs-pricing', 'dai-stats'] },
      { eyebrow: 'Proof', heading: 'Teams already shipping', widgets: ['gen-quote', 'b3-marquee'] },
      { eyebrow: 'Questions', heading: 'Before you start', widgets: ['b3-accordion'] },
      { eyebrow: 'Next', heading: 'Start free today', widgets: ['fx-repulse-cta'] },
    ],
  },
  {
    id: 'portfolio',
    name: 'Portfolio',
    blurb: 'A quiet personal site: masked hero, two project cards and a newsletter signup.',
    kit: 'apple',
    sections: [
      { eyebrow: 'Studio', heading: 'Design that holds up close', copy: 'Interface, motion and type for small teams.', widgets: ['kin-split-reveal'] },
      { eyebrow: 'Work', heading: 'Selected projects', widgets: ['b3-holo-foil', 'b3-noise-card'], columns: 2 },
      { eyebrow: 'Contact', heading: 'Get the occasional note', widgets: ['gen-newsletter'] },
    ],
  },
  {
    id: 'product',
    name: 'Product page',
    blurb: 'A conversion page: sticky nav, live metrics, one pricing card and a short FAQ.',
    kit: 'stripe',
    sections: [
      { heading: 'The widget library your agent can call', copy: '206 widgets, 225 kits, one MCP endpoint.', widgets: ['glass-nav'] },
      { eyebrow: 'Numbers', heading: 'What it does to a build', widgets: ['b3-kpi-strip', 'dat-live'] },
      { eyebrow: 'Price', heading: 'One price', widgets: ['glass-pricing'] },
      { eyebrow: 'FAQ', heading: 'Short answers', widgets: ['gen-accordion'] },
    ],
  },
  {
    id: 'waitlist',
    name: 'Waitlist',
    blurb: 'A single-purpose page: 3D hero, one field, and a live signup counter.',
    kit: 'daisy-dark',
    sections: [
      { heading: 'Early access opens in March', copy: 'One field. No spam, one email when it ships.', widgets: ['fx-three-stars'] },
      { eyebrow: 'Join', heading: 'Save your place', widgets: ['gen-newsletter'] },
      { eyebrow: 'Traction', heading: 'Where we are', widgets: ['b3-count-up'] },
    ],
  },
  {
    id: 'dashboard',
    name: 'Dashboard tour',
    blurb: 'A data-heavy page that explains a dashboard with real charts, not screenshots.',
    kit: 'carbon',
    sections: [
      { heading: 'Every number, in one screen', copy: 'KPI strip, funnel, cohort grid and a bar chart — all live.', widgets: ['b3-kpi-strip'] },
      { eyebrow: 'Acquisition', heading: 'Where people drop off', widgets: ['b3-funnel', 'dat-bar'], columns: 2 },
      { eyebrow: 'Retention', heading: 'Who comes back', widgets: ['b3-cohort'] },
    ],
  },
  {
    id: 'event',
    name: 'Event page',
    blurb: 'A ticketed event: countdown, ticket stub and the run-of-show timeline.',
    kit: '98css',
    sections: [
      { heading: 'Studio night · Hall B', copy: 'Doors at 19:30. Tickets are free.', widgets: ['gen-countdown'] },
      { eyebrow: 'Admission', heading: 'Your ticket', widgets: ['b3-ticket-stub'] },
      { eyebrow: 'Running order', heading: 'The night', widgets: ['b3-gantt'] },
    ],
  },
  {
    id: 'docs',
    name: 'Docs landing',
    blurb: 'A documentation front page: breadcrumb, shortcut sheet and keyboard reference.',
    kit: 'primer',
    sections: [
      { heading: 'wowdgits docs', copy: 'Everything is copy-paste. Nothing is required.', widgets: ['gen-breadcrumb'] },
      { eyebrow: 'Shortcuts', heading: 'Work without the mouse', widgets: ['b3-keyboard-hints', 'gen-kbd'], columns: 2 },
    ],
  },
  {
    id: 'agent',
    name: 'Agent landing',
    blurb: 'A page aimed at agents: terminal, command palette, kinetic headline and an edge-lit card.',
    kit: 'linear',
    sections: [
      { heading: 'Point an agent at one endpoint', copy: '206 widgets and 225 kits over MCP, no key.', widgets: ['b3-type-loop'] },
      { eyebrow: 'Protocol', heading: 'What it can call', widgets: ['b3-command-palette', 'b3-crt-monitor'], columns: 2 },
      { eyebrow: 'Design', heading: 'Compose when nothing fits', widgets: ['b3-spotlight-border'] },
    ],
  },
];

export const pageById = (id: string) => PAGES.find((p) => p.id === id);

/** A standalone, copy-pasteable document: kit tokens, sections, and one iframe per widget. */
export function landingDoc(page: LandingPage, origin: string): string {
  const kit = KITS.find((k) => k.id === page.kit) ?? KITS[0];
  const frames = page.sections
    .map((s) => {
      const cols = s.columns ?? 1;
      const inner = s.widgets
        .map((id) => {
          const w = WIDGET_MAP.get(id);
          if (!w) return '';
          const src = embedUrl(w, defaults(w), origin);
          return `<iframe class="wdg" src="${src}" title="${w.name}" height="${w.height ?? 320}" loading="lazy" style="border:0;width:100%;border-radius:var(--wk-radius)"></iframe>`;
        })
        .join('\n');
      return `<section class="pg-sec">
  <div class="pg-sec-head">
    ${s.eyebrow ? `<p class="pg-eyebrow">${s.eyebrow}</p>` : ''}
    <h2>${s.heading}</h2>
    ${s.copy ? `<p class="pg-sub">${s.copy}</p>` : ''}
  </div>
  <div class="pg-grid" style="--cols:${cols}">
${inner}
  </div>
</section>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${page.name} — wowdgits</title>
<style>
${kitCss(kit)}
*,*::before,*::after{box-sizing:border-box}
body{margin:0;background:var(--wk-bg);color:var(--wk-ink);font-family:var(--wk-font);font-size:var(--wk-body);line-height:1.6}
.pg{width:min(100%,1080px);margin:0 auto;padding:56px 20px 72px;display:flex;flex-direction:column;gap:56px}
.pg-sec-head{max-width:62ch;margin-bottom:22px}
.pg-eyebrow{font:600 10.5px ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;color:var(--wk-muted);margin:0 0 8px}
.pg-sec h2{font-size:var(--wk-h2);letter-spacing:var(--wk-tracking);margin:0 0 6px}
.pg-sub{color:var(--wk-muted);margin:0}
.pg-grid{display:grid;gap:20px;grid-template-columns:repeat(var(--cols,1),minmax(0,1fr))}
@media (max-width:760px){.pg-grid{grid-template-columns:1fr}}
.wdg{display:block;background:transparent}
footer{color:var(--wk-muted);font-size:12px;border-top:1px solid var(--wk-border);padding-top:18px}
footer a{color:var(--wk-primary)}
</style>
</head>
<body>
<main class="pg">
${frames}
<footer>Built with <a href="${origin}">wowdgits</a> — ${page.sections.reduce((n, s) => n + s.widgets.length, 0)} widgets, kit <b>${kit.name}</b>.</footer>
</main>
</body>
</html>`;
}

export function pageWidgetCount(page: LandingPage): number {
  return page.sections.reduce((n, s) => n + s.widgets.length, 0);
}
