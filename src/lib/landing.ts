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

/** Four document shapes, so two pages on different kits do not read as the same site. */
export type LandingLayout = 'stack' | 'split' | 'magazine' | 'terminal';

export interface LandingPage {
  id: string;
  name: string;
  blurb: string;
  kit: string;
  layout?: LandingLayout;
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
  {
    id: 'newsletter',
    name: 'Newsletter',
    blurb: 'A friendly signup page: split hero, one field, archive strip and a testimonial.',
    kit: 'daisy-cupcake',
    layout: 'split',
    sections: [
      { eyebrow: 'Weekly', heading: 'One letter, every Friday', copy: 'Interface notes, no growth hacks.', widgets: ['gen-newsletter'] },
      { eyebrow: 'Archive', heading: 'Recent issues', widgets: ['b3-reveal-stack', 'gen-quote'], columns: 2 },
      { eyebrow: 'Join', heading: 'Save your place', widgets: ['b3-count-up'] },
    ],
  },
  {
    id: 'agency',
    name: 'Agency',
    blurb: 'A studio front page: editorial hero, numbered case list, services and a contact card.',
    kit: 'figma',
    layout: 'magazine',
    sections: [
      { eyebrow: 'Studio', heading: 'Brand, product, motion', copy: 'Six people, twelve years, no account managers.', widgets: ['kin-split-reveal'] },
      { eyebrow: 'Work', heading: 'Selected', widgets: ['b3-holo-foil', 'b3-noise-card', 'b3-spotlight-border'], columns: 3 },
      { eyebrow: 'Services', heading: 'What we do', widgets: ['gen-accordion'] },
    ],
  },
  {
    id: 'app',
    name: 'Mobile app',
    blurb: 'An app store page: device mock, feature list, rating row and a download strip.',
    kit: 'ionic',
    sections: [
      { heading: 'Your day, in one screen', copy: 'iOS and Android, same code, same tokens.', widgets: ['fx-three-orb'] },
      { eyebrow: 'Features', heading: 'Small things that add up', widgets: ['b3-stepper-vertical', 'gen-rating'], columns: 2 },
      { eyebrow: 'Get it', heading: 'Free to start', widgets: ['gen-badges'] },
    ],
  },
  {
    id: 'pricing-page',
    name: 'Pricing',
    blurb: 'A pricing page that is only pricing: plan switcher, comparison table and an FAQ.',
    kit: 'bootstrap',
    layout: 'split',
    sections: [
      { eyebrow: 'Plans', heading: 'Pay for what you ship', widgets: ['b3-plan-switcher'] },
      { eyebrow: 'Compare', heading: 'Every difference', widgets: ['b3-threeway-compare'] },
      { eyebrow: 'FAQ', heading: 'Before you buy', widgets: ['bs-accordion'] },
    ],
  },
  {
    id: 'changelog',
    name: 'Changelog',
    blurb: 'A release log: dated timeline, version badges and a marquee of what shipped.',
    kit: 'primer',
    layout: 'magazine',
    sections: [
      { eyebrow: 'v2.0', heading: 'What changed', copy: 'Every release, in the order it landed.', widgets: ['dai-timeline'] },
      { eyebrow: 'Shipped', heading: 'This month', widgets: ['b3-marquee', 'gen-badges'], columns: 2 },
    ],
  },
  {
    id: 'blog',
    name: 'Blog',
    blurb: 'A reading-first page: serif headings, a wide lede, two article cards and a subscribe row.',
    kit: 'notion',
    layout: 'magazine',
    sections: [
      { eyebrow: 'Essay', heading: 'The interface is the argument', copy: 'Long form, set for reading.', widgets: ['kin-stroke-fill'] },
      { eyebrow: 'More', heading: 'Elsewhere', widgets: ['b3-noise-card', 'gen-quote'], columns: 2 },
      { eyebrow: 'Subscribe', heading: 'Get the next one', widgets: ['gen-newsletter'] },
    ],
  },
  {
    id: 'community',
    name: 'Community',
    blurb: 'A community page: member stack, live counter, rules accordion and a join CTA.',
    kit: 'discord',
    sections: [
      { heading: '12,400 people building in public', copy: 'Channels, office hours, and a monthly demo night.', widgets: ['gen-avatar-stack'] },
      { eyebrow: 'Live', heading: 'Right now', widgets: ['dat-live', 'b3-count-up'], columns: 2 },
      { eyebrow: 'Rules', heading: 'Keep it useful', widgets: ['gen-accordion'] },
      { eyebrow: 'Join', heading: 'Doors are open', widgets: ['fx-repulse-cta'] },
    ],
  },
  {
    id: 'hiring',
    name: 'Hiring',
    blurb: 'A jobs page: role list, process timeline, benefits and an apply card.',
    kit: 'atlassian',
    layout: 'split',
    sections: [
      { eyebrow: 'Careers', heading: 'Six open roles', copy: 'Remote-first, four-day weeks in August.', widgets: ['b3-filter-chips'] },
      { eyebrow: 'Process', heading: 'How hiring works', widgets: ['tri-steps'] },
      { eyebrow: 'Apply', heading: 'One form, no cover letter', widgets: ['gen-newsletter'] },
    ],
  },
];

export const pageById = (id: string) => PAGES.find((p) => p.id === id);

/** A standalone, copy-pasteable document: kit tokens, sections, and one iframe per widget. */
const LAYOUT_CSS: Record<LandingLayout, string> = {
  stack: '',
  split: `.pg-split .pg-sec:first-of-type{display:grid;grid-template-columns:1.05fr .95fr;gap:44px;align-items:center}
.pg-split .pg-sec:first-of-type .pg-sec-head{grid-column:1;margin:0}
.pg-split .pg-sec:first-of-type .pg-grid{grid-column:2}
.pg-split .pg-sec+.pg-sec{border-top:1px solid var(--wk-border);padding-top:40px}
@media (max-width:820px){.pg-split .pg-sec:first-of-type{grid-template-columns:1fr;gap:24px}.pg-split .pg-sec:first-of-type .pg-grid{grid-column:1}}`,
  magazine: `body{counter-reset:sec}
.pg-magazine .pg-sec-head{position:relative;border-top:1px solid var(--wk-border);padding-top:16px;max-width:70ch}
.pg-magazine .pg-sec-head::after{counter-increment:sec;content:counter(sec,decimal-leading-zero);position:absolute;right:0;top:6px;font:400 54px/1 Georgia,serif;opacity:.14}
.pg-magazine h2{font-size:calc(var(--wk-h2) * 1.3);letter-spacing:calc(var(--wk-tracking) - .01em)}
.pg-magazine .pg-eyebrow{letter-spacing:.34em}
.pg-magazine .pg-sub{font-size:calc(var(--wk-body) * 1.05);max-width:56ch}
.pg-magazine .pg{max-width:980px}`,
  terminal: `body{background-image:linear-gradient(var(--wk-border) 1px,transparent 1px),linear-gradient(90deg,var(--wk-border) 1px,transparent 1px);background-size:28px 28px;background-blend-mode:normal}
.pg-terminal .pg-eyebrow::before{content:'> '}
.pg-terminal h2{text-transform:uppercase;letter-spacing:.02em}
.pg-terminal .pg-sec-head{border-left:2px solid var(--wk-primary);padding-left:14px}
.pg-terminal .pg-grid{border:1px dashed var(--wk-border);padding:14px}`,
};

export function landingDoc(page: LandingPage, origin: string): string {
  const kit = KITS.find((k) => k.id === page.kit) ?? KITS[0];
  const layout = page.layout ?? 'stack';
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
.pg-kitmark{margin:0;font:600 10px ui-monospace,monospace;letter-spacing:.18em;text-transform:uppercase;color:var(--wk-muted)}
${LAYOUT_CSS[layout]}
</style>
</head>
<body class="pg-body pg-${layout}">
<main class="pg">
<p class="pg-kitmark">${page.name} · ${kit.name}</p>
${frames}
<footer>Built with <a href="${origin}">wowdgits</a> — ${page.sections.reduce((n, s) => n + s.widgets.length, 0)} widgets, kit <b>${kit.name}</b>.</footer>
</main>
</body>
</html>`;
}

export function pageWidgetCount(page: LandingPage): number {
  return page.sections.reduce((n, s) => n + s.widgets.length, 0);
}
