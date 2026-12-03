import { escapeHtml as esc } from './doc';
import { themeById, themeVars } from './tokens';
import type { Source, Widget } from './types';

export type BlockKind =
  | 'heading'
  | 'text'
  | 'actions'
  | 'badge'
  | 'avatars'
  | 'input'
  | 'toggle'
  | 'divider'
  | 'stats'
  | 'progress'
  | 'image'
  | 'tags'
  | 'features'
  | 'quote';

export interface Block {
  id: string;
  kind: BlockKind;
  text?: string;
  label?: string;
  primary?: string;
  secondary?: string;
  value?: number;
  seed?: string;
  items?: string;
  on?: boolean;
}

export interface Design {
  name: string;
  theme: string;
  layout: 'card' | 'panel' | 'bare';
  direction: 'column' | 'row';
  align: 'start' | 'center';
  gap: number;
  padding: number;
  width: number;
  height: number;
  blocks: Block[];
}

let seq = 0;
const uid = () => `b${Date.now().toString(36)}${(seq++).toString(36)}`;

export const PALETTE: { kind: BlockKind; label: string; hint: string }[] = [
  { kind: 'heading', label: 'Heading', hint: 'Display serif title' },
  { kind: 'text', label: 'Paragraph', hint: 'Muted body copy' },
  { kind: 'actions', label: 'Buttons', hint: 'Primary + ghost pair' },
  { kind: 'badge', label: 'Badge', hint: 'Status pill with dot' },
  { kind: 'avatars', label: 'Avatars', hint: 'Overlapping faces + count' },
  { kind: 'input', label: 'Input', hint: 'Labelled text field' },
  { kind: 'toggle', label: 'Switch', hint: 'Label + on/off switch' },
  { kind: 'divider', label: 'Divider', hint: 'Hairline rule' },
  { kind: 'stats', label: 'Stats', hint: 'Three KPI tiles' },
  { kind: 'progress', label: 'Progress', hint: 'Label + meter' },
  { kind: 'image', label: 'Image', hint: 'Picsum photo, 720×400' },
  { kind: 'tags', label: 'Tags', hint: 'Three chips' },
  { kind: 'features', label: 'Checklist', hint: 'Three checked lines' },
  { kind: 'quote', label: 'Quote', hint: 'Testimonial + author' },
];

export function newBlock(kind: BlockKind): Block {
  const base: Block = { id: uid(), kind };
  switch (kind) {
    case 'heading':
      return { ...base, text: 'A component, composed.' };
    case 'text':
      return {
        ...base,
        text: 'Pick micro-components on the left, edit them on the right. Every change is real code you can copy.',
      };
    case 'actions':
      return { ...base, primary: 'Get started', secondary: 'See pricing' };
    case 'badge':
      return { ...base, text: 'New release' };
    case 'avatars':
      return { ...base, items: 'Layla Hassan,Mona Adel,Sami Karim,Jana Diaz', value: 12 };
    case 'input':
      return { ...base, label: 'Work email', text: 'you@company.com' };
    case 'toggle':
      return { ...base, label: 'Weekly digest', on: true };
    case 'divider':
      return base;
    case 'stats':
      return { ...base, items: '12.8k|Visitors,3.8%|Conversion,$8.6k|Revenue' };
    case 'progress':
      return { ...base, label: 'Storage used', value: 68 };
    case 'image':
      return { ...base, seed: 'wowdgits' };
    case 'tags':
      return { ...base, items: 'Design,Motion,Systems' };
    case 'features':
      return { ...base, items: 'Unlimited projects,Every update included,Source code and embeds' };
    case 'quote':
      return {
        ...base,
        text: 'We shipped a landing page in an afternoon and it looked like a month of design.',
        label: 'Layla Hassan, Studio North',
      };
    default:
      return base;
  }
}

export function defaultDesign(): Design {
  return {
    name: 'Untitled component',
    theme: 'noir',
    layout: 'card',
    direction: 'column',
    align: 'start',
    gap: 16,
    padding: 28,
    width: 520,
    height: 480,
    blocks: [
      { ...newBlock('badge'), text: 'Component studio' },
      { ...newBlock('heading'), text: 'Compose it. Ship it.' },
      { ...newBlock('text') },
      { ...newBlock('actions') },
      { ...newBlock('divider') },
      { ...newBlock('stats') },
    ],
  };
}

export const TEMPLATES: { id: string; name: string; blurb: string; make: () => Design }[] = [
  {
    id: 'hero',
    name: 'Hero card',
    blurb: 'Badge, title, buttons, checklist.',
    make: () => ({
      ...defaultDesign(),
      name: 'Hero card',
      blocks: [
        { ...newBlock('badge'), text: 'Now in beta' },
        { ...newBlock('heading'), text: 'Widgets that make people stop scrolling.' },
        { ...newBlock('text'), text: 'A short, confident line about what this product does and who it is for.' },
        { ...newBlock('actions'), primary: 'Start free', secondary: 'Book a demo' },
        { ...newBlock('features'), items: 'No build step,Every widget is source code,Embeds in one line' },
      ],
    }),
  },
  {
    id: 'pricing',
    name: 'Pricing card',
    blurb: 'Plan badge, price stats, CTA.',
    make: () => ({
      ...defaultDesign(),
      name: 'Pricing card',
      blocks: [
        { ...newBlock('badge'), text: 'Most popular' },
        { ...newBlock('heading'), text: 'Studio — $24 / month' },
        { ...newBlock('text'), text: 'Everything you need to ship polished work, billed monthly.' },
        { ...newBlock('stats'), items: 'Unlimited|Projects,1 year|Updates,Source|Files' },
        { ...newBlock('actions'), primary: 'Start free trial', secondary: 'Compare plans' },
        { ...newBlock('divider') },
        { ...newBlock('features'), items: 'Cancel any time,No credit card required' },
      ],
    }),
  },
  {
    id: 'profile',
    name: 'Profile card',
    blurb: 'Avatars, name, tags, follow.',
    make: () => ({
      ...defaultDesign(),
      name: 'Profile card',
      blocks: [
        { ...newBlock('avatars'), items: 'Layla Hassan,Mona Adel,Sami Karim', value: 8 },
        { ...newBlock('heading'), text: 'Layla Hassan' },
        { ...newBlock('text'), text: 'Designing small interfaces with unreasonable care. Currently in Cairo.' },
        { ...newBlock('tags'), items: 'Product design,Motion,Systems' },
        { ...newBlock('actions'), primary: 'Follow', secondary: 'Message' },
      ],
    }),
  },
  {
    id: 'signup',
    name: 'Sign-up form',
    blurb: 'Field, switch, submit.',
    make: () => ({
      ...defaultDesign(),
      name: 'Sign-up form',
      blocks: [
        { ...newBlock('badge'), text: 'Create account' },
        { ...newBlock('heading'), text: 'Start in 30 seconds.' },
        { ...newBlock('input'), label: 'Work email' },
        { ...newBlock('toggle'), label: 'Send me product updates', on: true },
        { ...newBlock('actions'), primary: 'Create account', secondary: 'Sign in' },
        { ...newBlock('text'), text: 'No credit card. No sales call. Just the editor.' },
      ],
    }),
  },
  {
    id: 'dashboard',
    name: 'Metric panel',
    blurb: 'Stats, progress, tags.',
    make: () => ({
      ...defaultDesign(),
      name: 'Metric panel',
      layout: 'panel',
      blocks: [
        { ...newBlock('badge'), text: 'Last 7 days' },
        { ...newBlock('heading'), text: 'Store performance' },
        { ...newBlock('stats'), items: '12.8k|Visitors,3.8%|Conversion,$8.6k|Revenue' },
        { ...newBlock('progress'), label: 'Monthly target', value: 68 },
        { ...newBlock('tags'), items: 'Organic,Paid,Referral' },
      ],
    }),
  },
  {
    id: 'testimonial',
    name: 'Testimonial',
    blurb: 'Quote, author, avatar row.',
    make: () => ({
      ...defaultDesign(),
      name: 'Testimonial',
      layout: 'bare',
      blocks: [
        {
          ...newBlock('quote'),
          text: 'We shipped a landing page in an afternoon and it looked like a month of design.',
          label: 'Layla Hassan, Studio North',
        },
        { ...newBlock('avatars'), items: 'Layla Hassan,Mona Adel,Sami Karim,Jana Diaz', value: 24 },
      ],
    }),
  },
  {
    id: 'media',
    name: 'Media card',
    blurb: 'Photo, title, tags, CTA.',
    make: () => ({
      ...defaultDesign(),
      name: 'Media card',
      padding: 18,
      blocks: [
        { ...newBlock('image'), seed: 'wowdgits-media' },
        { ...newBlock('badge'), text: 'Case study' },
        { ...newBlock('heading'), text: 'A quieter dashboard for a louder brand' },
        { ...newBlock('tags'), items: 'Product,Web,2026' },
        { ...newBlock('actions'), primary: 'Read the story', secondary: 'Share' },
      ],
    }),
  },
  {
    id: 'cta',
    name: 'Centered CTA',
    blurb: 'Big centred ask, one button.',
    make: () => ({
      ...defaultDesign(),
      name: 'Centered CTA',
      align: 'center',
      layout: 'panel',
      blocks: [
        { ...newBlock('badge'), text: 'Ready when you are' },
        { ...newBlock('heading'), text: 'Build the thing.' },
        { ...newBlock('text'), text: 'One file, no dependencies, no lock-in. Copy it and own it.' },
        { ...newBlock('actions'), primary: 'Open the studio', secondary: 'Browse widgets' },
      ],
    }),
  },
  {
    id: 'checkout',
    name: 'Checkout summary',
    blurb: 'Line items, totals, pay button.',
    make: () => ({
      ...defaultDesign(),
      name: 'Checkout summary',
      blocks: [
        { ...newBlock('badge'), text: 'Secure checkout' },
        { ...newBlock('heading'), text: 'Order #4182' },
        { ...newBlock('text'), text: 'Three items · ships in 2 days · free returns within 30.' },
        { ...newBlock('stats'), items: '$148|Subtotal,$0|Shipping,$12|Tax' },
        { ...newBlock('divider') },
        { ...newBlock('heading'), text: '$160.00' },
        { ...newBlock('actions'), primary: 'Pay now', secondary: 'Keep shopping' },
      ],
    }),
  },
  {
    id: 'newsletter',
    name: 'Newsletter signup',
    blurb: 'Email field, consent switch, CTA.',
    make: () => ({
      ...defaultDesign(),
      name: 'Newsletter',
      blocks: [
        { ...newBlock('badge'), text: 'Weekly' },
        { ...newBlock('heading'), text: 'One good idea, every Friday.' },
        { ...newBlock('text'), text: 'Craft notes on interfaces, motion and the small details that make software feel alive.' },
        { ...newBlock('input'), label: 'Your email', text: 'you@studio.com' },
        { ...newBlock('toggle'), text: 'Send me the occasional case study' },
        { ...newBlock('actions'), primary: 'Subscribe', secondary: 'Read the archive' },
      ],
    }),
  },
  {
    id: 'changelog',
    name: 'Changelog entry',
    blurb: 'Version badge, notes, tags.',
    make: () => ({
      ...defaultDesign(),
      name: 'Changelog',
      blocks: [
        { ...newBlock('badge'), text: 'v2.4.0' },
        { ...newBlock('heading'), text: 'Poster-first previews' },
        { ...newBlock('text'), text: 'The gallery now renders a static cover until you point at a card, so a page of 82 widgets opens without 82 iframes.' },
        { ...newBlock('features'), items: 'Hover to mount the live frame,Keyboard focus counts as intent,Global live-previews toggle' },
        { ...newBlock('tags'), items: 'performance,previews,release' },
        { ...newBlock('divider') },
        { ...newBlock('text'), text: 'Shipped 12 December · 3 min read' },
      ],
    }),
  },
  {
    id: 'team',
    name: 'Team card',
    blurb: 'Avatars, roles, tags.',
    make: () => ({
      ...defaultDesign(),
      name: 'Team',
      blocks: [
        { ...newBlock('badge'), text: 'The studio' },
        { ...newBlock('avatars'), items: 'Layla Hassan,Mona Adel,Sami Karim,Yara Fouad', value: 4 },
        { ...newBlock('heading'), text: 'Four people, one obsession.' },
        { ...newBlock('text'), text: 'Designers and engineers who ship in the open and argue about easing curves.' },
        { ...newBlock('tags'), items: 'Interface,Motion,Type,Engineering' },
        { ...newBlock('actions'), primary: 'Meet the team', secondary: 'Open roles' },
      ],
    }),
  },
  {
    id: 'kpi',
    name: 'KPI strip',
    blurb: 'Three metrics with a trend bar.',
    make: () => ({
      ...defaultDesign(),
      name: 'KPI strip',
      layout: 'panel',
      blocks: [
        { ...newBlock('badge'), text: 'Last 30 days' },
        { ...newBlock('heading'), text: 'Traffic that compounds' },
        { ...newBlock('stats'), items: '128k|Sessions,+34%|Week over week,2m 14s|Avg. time' },
        { ...newBlock('progress'), label: 'Goal completion', value: 72 },
        { ...newBlock('divider') },
        { ...newBlock('text'), text: 'Organic search is now the largest channel, up from third place in October.' },
      ],
    }),
  },
  {
    id: 'onboarding',
    name: 'Onboarding step',
    blurb: 'Progress, choice cards, continue.',
    make: () => ({
      ...defaultDesign(),
      name: 'Onboarding',
      blocks: [
        { ...newBlock('badge'), text: 'Step 2 of 3' },
        { ...newBlock('heading'), text: 'What are you building?' },
        { ...newBlock('text'), text: 'We use this to pick sensible defaults for your workspace.' },
        { ...newBlock('progress'), label: 'Setup', value: 66 },
        { ...newBlock('tags'), items: 'Marketing site,Dashboard,Store,Portfolio' },
        { ...newBlock('actions'), primary: 'Continue', secondary: 'Skip for now' },
      ],
    }),
  },
];

const CHECK =
  '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
const ARROW =
  '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

function splitItems(items = ''): string[] {
  return items
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function blockHtml(b: Block): string {
  switch (b.kind) {
    case 'heading':
      return `<h2 class="wds-h">${esc(b.text ?? '')}</h2>`;
    case 'text':
      return `<p class="wds-p">${esc(b.text ?? '')}</p>`;
    case 'actions':
      return `<div class="wds-row"><button type="button" class="wds-btn wds-btn--primary">${esc(
        b.primary ?? '',
      )}${ARROW}</button>${
        b.secondary ? `<button type="button" class="wds-btn wds-btn--ghost">${esc(b.secondary)}</button>` : ''
      }</div>`;
    case 'badge':
      return `<span class="wds-badge"><i></i>${esc(b.text ?? '')}</span>`;
    case 'avatars': {
      const names = splitItems(b.items);
      const extra =
        b.value && b.value > names.length
          ? `<span class="wds-av wds-av--count">+${b.value - names.length}</span>`
          : '';
      return `<div class="wds-avs">${names
        .map((n, i) => `<span class="wds-av${i === 0 ? ' wds-av--a' : ''}" title="${esc(n)}">${esc(initials(n))}</span>`)
        .join('')}${extra}</div>`;
    }
    case 'input':
      return `<label class="wds-field"><span>${esc(b.label ?? '')}</span><input type="email" placeholder="${esc(
        b.text ?? '',
      )}" /></label>`;
    case 'toggle':
      return `<label class="wds-tog"><span>${esc(b.label ?? '')}</span><input type="checkbox"${
        b.on ? ' checked' : ''
      } /><i aria-hidden="true"></i></label>`;
    case 'divider':
      return '<hr class="wds-hr" />';
    case 'stats':
      return `<div class="wds-stats">${splitItems(b.items)
        .slice(0, 3)
        .map((pair) => {
          const [value, label] = pair.split('|');
          return `<div class="wds-stat"><b>${esc((value ?? '').trim())}</b><span>${esc(
            (label ?? '').trim(),
          )}</span></div>`;
        })
        .join('')}</div>`;
    case 'progress':
      return `<div class="wds-prog"><div class="wds-prog-top"><span>${esc(b.label ?? '')}</span><span>${
        b.value ?? 0
      }%</span></div><div class="wds-bar"><i style="width:${Math.max(
        0,
        Math.min(100, b.value ?? 0),
      )}%"></i></div></div>`;
    case 'image':
      return `<img class="wds-img" src="https://picsum.photos/seed/${encodeURIComponent(
        b.seed ?? 'wowdgits',
      )}/720/400" alt="" loading="lazy" />`;
    case 'tags':
      return `<div class="wds-tags">${splitItems(b.items)
        .map((t) => `<span class="wds-tag">${esc(t)}</span>`)
        .join('')}</div>`;
    case 'features':
      return `<ul class="wds-feat">${splitItems(b.items)
        .map((t) => `<li>${CHECK}<span>${esc(t)}</span></li>`)
        .join('')}</ul>`;
    case 'quote':
      return `<blockquote class="wds-quote">“${esc(b.text ?? '')}”<footer>${esc(b.label ?? '')}</footer></blockquote>`;
    default:
      return '';
  }
}

const CSS = `*{box-sizing:border-box}
.wds{position:relative;isolation:isolate;flex-direction:column;margin:0 auto;color:var(--ink);background:var(--sur);border:1px solid var(--ln);border-radius:var(--r);box-shadow:var(--sh);font-family:'Instrument Sans',system-ui,-apple-system,sans-serif;display:flex;padding:var(--pad);gap:var(--gap);align-items:var(--al);text-align:left;width:min(100%,var(--w))}
.wds--panel{background:linear-gradient(165deg,var(--sur2),var(--sur) 65%)}
.wds--bare{background:transparent;border-color:transparent;box-shadow:none;padding:0}
.wds-h{margin:0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(26px,6.4vw,40px);line-height:1.02;letter-spacing:-.02em}
.wds-p{margin:0;font-size:13.5px;line-height:1.65;color:var(--mu);max-width:48ch}
.wds-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.wds-btn{display:inline-flex;align-items:center;gap:8px;font:inherit;font-size:12.5px;font-weight:500;padding:10px 15px;border-radius:calc(var(--r)*.62);cursor:pointer;transition:transform .18s,box-shadow .25s,background .2s;border:1px solid transparent}
.wds-btn:hover{transform:translateY(-1px)}
.wds-btn:focus-visible{outline:2px solid var(--a);outline-offset:3px}
.wds-btn--primary{background:var(--a);color:var(--ai);box-shadow:var(--glow)}
.wds-btn--primary:hover{filter:brightness(1.06)}
.wds-btn--ghost{background:transparent;color:var(--ink);border-color:var(--ln)}
.wds-badge{display:inline-flex;align-items:center;gap:7px;align-self:flex-start;padding:4px 10px;border-radius:999px;border:1px solid var(--ln);font-family:'JetBrains Mono',monospace;font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:var(--mu)}
.wds-badge i{width:5px;height:5px;border-radius:50%;background:var(--a)}
.wds-avs{display:flex;align-items:center}
.wds-av{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-size:10.5px;font-weight:600;letter-spacing:.02em;margin-left:-8px;background:var(--sur2);color:var(--ink);border:2px solid var(--sur)}
.wds-av:first-child{margin-left:0}
.wds-av--a{background:var(--a);color:var(--ai)}
.wds-av--count{background:var(--sur2);color:var(--mu);font-size:9.5px}
.wds-field{display:flex;flex-direction:column;gap:6px;width:100%}
.wds-field span{font-family:'JetBrains Mono',monospace;font-size:8.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--mu)}
.wds-field input{font:inherit;font-size:13px;padding:10px 12px;border-radius:calc(var(--r)*.5);border:1px solid var(--ln);background:var(--sur2);color:var(--ink);width:100%}
.wds-field input:focus{outline:none;border-color:var(--a);box-shadow:0 0 0 3px color-mix(in srgb,var(--a) 22%,transparent)}
.wds-tog{display:flex;align-items:center;justify-content:space-between;gap:14px;width:100%;font-size:12.5px;cursor:pointer}
.wds-tog input{position:absolute;opacity:0;width:0;height:0}
.wds-tog i{flex:0 0 40px;height:23px;border-radius:999px;background:var(--sur2);border:1px solid var(--ln);position:relative;transition:background .2s,border-color .2s}
.wds-tog i::after{content:'';position:absolute;top:2px;left:2px;width:17px;height:17px;border-radius:50%;background:var(--mu);transition:transform .22s cubic-bezier(.22,1,.36,1),background .2s}
.wds-tog input:checked+i{background:var(--a);border-color:var(--a)}
.wds-tog input:checked+i::after{transform:translateX(17px);background:var(--ai)}
.wds-tog input:focus-visible+i{outline:2px solid var(--a);outline-offset:2px}
.wds-hr{width:100%;height:1px;border:0;background:var(--ln);margin:2px 0}
.wds-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;width:100%}
.wds-stat{padding:10px 12px;border:1px solid var(--ln);border-radius:calc(var(--r)*.55);background:var(--sur2);min-width:0}
.wds-stat b{display:block;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:22px;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wds-stat span{display:block;margin-top:2px;font-family:'JetBrains Mono',monospace;font-size:8px;letter-spacing:.12em;text-transform:uppercase;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wds-prog{width:100%}
.wds-prog-top{display:flex;justify-content:space-between;font-size:11px;color:var(--mu);margin-bottom:6px}
.wds-bar{height:6px;border-radius:999px;background:var(--sur2);border:1px solid var(--ln);overflow:hidden}
.wds-bar i{display:block;height:100%;background:var(--a);border-radius:999px;transition:width .4s ease}
.wds-img{display:block;width:100%;height:130px;object-fit:cover;border-radius:calc(var(--r)*.7);border:1px solid var(--ln)}
.wds-tags{display:flex;flex-wrap:wrap;gap:6px}
.wds-tag{font-size:10px;padding:3px 9px;border-radius:999px;border:1px solid var(--ln);color:var(--mu);white-space:nowrap}
.wds-feat{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px;width:100%}
.wds-feat li{display:flex;gap:8px;align-items:flex-start;font-size:12.5px;line-height:1.45;color:var(--ink)}
.wds-feat svg{flex:0 0 14px;margin-top:1px;color:var(--a)}
.wds-quote{margin:0;font-family:'Instrument Serif',Georgia,serif;font-size:19px;line-height:1.4;letter-spacing:-.01em}
.wds-quote footer{margin-top:10px;font-family:'Instrument Sans',system-ui,sans-serif;font-size:11px;letter-spacing:.02em;color:var(--mu)}
.wds--center{align-items:center;text-align:center}
.wds--center .wds-badge,.wds--center .wds-p,.wds--center .wds-quote{align-self:center}
.wds--row{flex-direction:row;align-items:center;flex-wrap:wrap}
.wds--row>*{flex:1 1 160px}
.wds--row .wds-avs,.wds--row .wds-badge{flex:0 0 auto}
@media (max-width:420px){.wds-stats{grid-template-columns:1fr 1fr}.wds-stat:nth-child(3){grid-column:span 2}}`;

export function renderDesign(d: Design): Source {
  const theme = themeById(d.theme);
  const vars = `${themeVars(theme)};--w:${d.width}px;--pad:${d.padding}px;--gap:${d.gap}px;--al:${
    d.align === 'center' ? 'center' : 'flex-start'
  }`;
  const cls = ['wds', `wds--${d.layout}`, d.direction === 'row' ? 'wds--row' : '', d.align === 'center' ? 'wds--center' : '']
    .filter(Boolean)
    .join(' ');
  return {
    html: `<div class="${cls}" style="${vars}">\n${d.blocks.map((b) => '  ' + blockHtml(b)).join('\n')}\n</div>`,
    css: CSS,
  };
}

export function designWidget(d: Design): Widget {
  const theme = themeById(d.theme);
  return {
    id: 'custom',
    name: d.name || 'Custom design',
    family: 'generic',
    blurb: 'A component composed in the wowdgits studio.',
    tags: ['studio', 'composed'],
    height: d.height,
    bg: theme.dark ? 'dark' : 'light',
    stage: theme.bg,
    credits: d.blocks.some((b) => b.kind === 'image')
      ? [{ name: 'Lorem Picsum', url: 'https://picsum.photos/', license: 'Unsplash photos' }]
      : undefined,
    build: () => renderDesign(d),
  };
}

export function encodeDesign(d: Design): string {
  const json = JSON.stringify(d);
  const b64 = btoa(String.fromCharCode(...new TextEncoder().encode(json)));
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeDesign(raw: string): Design | null {
  try {
    const b64 = raw.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64.padEnd(Math.ceil(b64.length / 4) * 4, '='));
    const json = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
    const d = JSON.parse(json) as Design;
    return Array.isArray(d.blocks) ? d : null;
  } catch {
    return null;
  }
}
