/** One source for the FAQ copy: the page renders it and the JSON-LD quotes it verbatim. */
export interface QA {
  q: string;
  a: string;
}

export const FAQ: QA[] = [
  {
    q: 'What is wowdgits?',
    a: 'wowdgits is a library of 206 hand-built web widgets, 21 open-source landing page templates and 6 complete multi-page sites. Every widget ships as plain HTML, CSS and JavaScript you can copy into any page, or as a one-line iframe embed. There is no build step, no framework and no dependency unless a widget says so.',
  },
  {
    q: 'Is wowdgits free?',
    a: 'Yes. Widgets, templates and sites are free to use, including in commercial work. The widget library and the vendored templates are MIT licensed; each template page names its upstream repository and licence.',
  },
  {
    q: 'Can I use a widget or template in a commercial project?',
    a: 'Yes. MIT allows commercial use, modification and redistribution. Keep the copyright notice if you redistribute the code itself; you do not need to credit wowdgits inside the finished product.',
  },
  {
    q: 'How do I embed a widget?',
    a: 'Two ways. Copy the HTML, CSS and JS from the widget page and paste it into your markup, or use the embed URL in an iframe: <iframe src="https://wowdgits.pages.dev/embed?id=glass-pricing-card" width="100%" height="420" style="border:0" loading="lazy"></iframe>. The iframe route is framable from any origin.',
  },
  {
    q: 'Do widgets need a build step or a framework?',
    a: 'No. Widgets are plain HTML, CSS and JavaScript. Some preview third-party libraries from a CDN (Bootstrap, daisyUI, Chart.js, anime.js); the widget page lists every dependency with its licence, and the plain-HTML widgets have none.',
  },
  {
    q: 'What are the landing page templates?',
    a: 'Twenty-one complete landing pages adapted from open-source repositories — SaaS, restaurant, law firm, portfolio, real estate, charity, product and app pages. Each one is frozen into a single self-contained HTML file with its CSS inlined, so you can download one file and open it.',
  },
  {
    q: 'What is the difference between templates, sites and pages?',
    a: 'Templates are finished third-party landing pages (one page, MIT). Sites are multi-page websites assembled from the wowdgits widget library on one design system. Pages are single ready-made layouts — pricing, dashboard, docs — built from widgets so you can lift a section or the whole page.',
  },
  {
    q: 'Does wowdgits have an MCP server for AI agents?',
    a: 'Yes. https://wowdgits.pages.dev/mcp is a public MCP endpoint (JSON-RPC 2.0 over HTTP, no auth) with 18 tools: search_widgets, get_widget, list_templates, get_template, list_sites, get_site, compose_page, list_design_skills and more. It works in Claude, Cursor, VS Code and any MCP client.',
  },
  {
    q: 'How do AI agents read the library without a browser?',
    a: 'Every page has a Markdown twin: append .md to any URL (for example /w/glass-pricing-card.md or /templates/restaurant-bistro.md). The whole catalogue is at /llms.txt, the full text dump at /llms-full.txt, and the agent guide at /skill.md.',
  },
  {
    q: 'Are the widgets accessible and responsive?',
    a: 'Widgets are responsive by default and use semantic markup with visible focus states. Interactive widgets are keyboard operable and respect prefers-reduced-motion for their animation. Accessibility is checked per widget rather than promised globally — if you find one that fails, the source is one file and easy to fix.',
  },
  {
    q: 'Can I change the colours and text of a widget?',
    a: 'Yes. Widgets are built on CSS custom properties, so the fastest path is overriding the tokens (--accent, --surface, --ink, --radius). The Studio page lets you restyle and export without editing code, and every widget exposes its controls for the copy-paste source.',
  },
  {
    q: 'How often is the library updated?',
    a: 'Continuously. The sitemap and the widget pages carry the build date; new widgets and templates are added in batches and every page is a plain file you can diff.',
  },
];
