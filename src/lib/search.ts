import { WIDGETS, familyOf } from './registry';
import type { Widget } from './types';

export type Sort = 'relevance' | 'popular' | 'newest' | 'az';
export type Hit = { widget: Widget; score: number; why: string[] };

const hash01 = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 100000) / 100000;
};

/** Stable pseudo-metrics so the feed looks and ranks like a real index. */
export const popularity = (w: Widget) => hash01(w.id);
export const copies = (w: Widget) => Math.round(180 + popularity(w) ** 1.7 * 9400);
export const rating = (w: Widget) => (4 + popularity(w) * 0.95).toFixed(1);
export const addedDaysAgo = (w: Widget) => Math.round(hash01(`${w.id}:added`) * 240) + 2;

export const SORTS: { id: Sort; label: string }[] = [
  { id: 'relevance', label: 'Best match' },
  { id: 'popular', label: 'Most popular' },
  { id: 'newest', label: 'Newest' },
  { id: 'az', label: 'A–Z' },
];

/** Words that say nothing about which widget is wanted. Dropping them is the whole
 *  difference between "hero for a coffee shop" matching 206 widgets and matching a dozen. */
const STOP = new Set(
  `a an the for of to in on at by and or with without my your our their his her its
   me we i you it is are was be been being do does did have has had
   need want wants like likes make makes made build builds create creates add adds put
   some any this that these those there here what which who how when where why
   page pages site sites website section sections widget widgets block blocks component
   components element module please can could would should will just also more most very
   new best good great nice simple clean modern using use used onto into from about`
    .split(/\s+/)
    .filter(Boolean),
);

/** Everyday words people type, mapped onto the words the library actually uses. */
const SYNONYMS: Record<string, string[]> = {
  hero: ['hero', 'banner', 'header', 'cover', 'splash', 'headline'],
  nav: ['nav', 'navbar', 'menu', 'navigation'],
  navbar: ['navbar', 'nav', 'menu'],
  menu: ['menu', 'nav', 'dropdown'],
  pricing: ['pricing', 'price', 'plan', 'tier', 'billing'],
  price: ['price', 'pricing', 'plan'],
  faq: ['faq', 'accordion', 'question'],
  testimonial: ['testimonial', 'quote', 'review'],
  review: ['review', 'rating', 'quote'],
  footer: ['footer', 'bottom'],
  cta: ['cta', 'button', 'action'],
  button: ['button', 'cta', 'btn'],
  form: ['form', 'input', 'field', 'newsletter', 'signup', 'email'],
  signup: ['signup', 'newsletter', 'form', 'subscribe'],
  login: ['login', 'signin', 'sign-in', 'auth', 'password'],
  stats: ['stats', 'kpi', 'counter', 'metric', 'number'],
  counter: ['counter', 'count', 'stats', 'number'],
  gallery: ['gallery', 'grid', 'masonry', 'carousel', 'slider', 'photo'],
  carousel: ['carousel', 'slider', 'marquee', 'swiper'],
  logo: ['logo', 'marquee', 'ticker', 'brand'],
  team: ['team', 'avatar', 'people', 'member', 'profile'],
  chart: ['chart', 'graph', 'plot', 'sparkline', 'bar', 'line', 'pie', 'donut', 'data'],
  graph: ['graph', 'chart', 'plot'],
  table: ['table', 'grid', 'row', 'column', 'data'],
  modal: ['modal', 'dialog', 'popup', 'sheet', 'overlay'],
  toast: ['toast', 'notification', 'snackbar', 'alert'],
  loader: ['loader', 'spinner', 'skeleton', 'loading', 'progress', 'shimmer'],
  loading: ['loading', 'loader', 'skeleton', 'spinner'],
  rating: ['rating', 'star', 'score', 'review'],
  timer: ['timer', 'countdown', 'clock', 'time'],
  countdown: ['countdown', 'timer', 'clock'],
  toggle: ['toggle', 'switch', 'checkbox'],
  calendar: ['calendar', 'date', 'schedule', 'picker'],
  search: ['search', 'command', 'palette', 'filter', 'find'],
  ai: ['ai', 'chat', 'assistant', 'agent', 'prompt', 'copilot'],
  chat: ['chat', 'message', 'inbox', 'conversation'],
  glass: ['glass', 'glassmorphism', 'frosted', 'blur', 'translucent'],
  retro: ['retro', 'vintage', '80s', '90s', 'pixel', 'arcade'],
  cyber: ['cyber', 'neon', 'glitch', 'futuristic', 'matrix'],
  kinetic: ['kinetic', 'type', 'typography', 'text', 'headline'],
  text: ['text', 'type', 'typography', 'kinetic'],
  '3d': ['3d', 'three', 'orb', 'cube', 'spatial', 'sphere'],
  orb: ['orb', 'sphere', 'blob', '3d'],
  card: ['card', 'tile', 'panel'],
  list: ['list', 'feed', 'timeline', 'stack'],
  stepper: ['stepper', 'steps', 'wizard', 'progress'],
  badge: ['badge', 'chip', 'tag', 'pill'],
  avatar: ['avatar', 'profile', 'user', 'face'],
  video: ['video', 'player', 'media'],
  audio: ['audio', 'player', 'sound', 'wave'],
  map: ['map', 'geo', 'location', 'pin'],
  contact: ['contact', 'form', 'email', 'address'],
  dashboard: ['dashboard', 'panel', 'stats', 'chart', 'admin'],
  sidebar: ['sidebar', 'nav', 'drawer', 'panel'],
  drawer: ['drawer', 'sheet', 'sidebar', 'panel'],
  banner: ['banner', 'hero', 'announcement', 'marquee'],
  announcement: ['announcement', 'banner', 'marquee', 'ticker'],
  marquee: ['marquee', 'ticker', 'scroll', 'loop'],
  particle: ['particle', 'dots', 'stars', 'canvas', 'confetti'],
  confetti: ['confetti', 'particle', 'celebration'],
  glow: ['glow', 'neon', 'shadow', 'light'],
  noise: ['noise', 'grain', 'texture'],
};

export type Token = { t: string; w: number };

/** Words the user typed weigh 1; the synonyms we add weigh less, so a synonym can
 *  never outrank the literal word. */
export const weightedTokens = (query: string): Token[] => {
  const raw = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 1 && !STOP.has(t));
  const out = new Map<string, number>();
  const put = (t: string, w: number) => {
    if (!out.has(t) || (out.get(t) ?? 0) < w) out.set(t, w);
  };
  for (const t of raw) {
    put(t, 1);
    const singular = t.length > 3 && t.endsWith('s') && !t.endsWith('ss') ? t.slice(0, -1) : '';
    if (singular) put(singular, 0.95);
    for (const syn of SYNONYMS[t] ?? SYNONYMS[singular] ?? []) put(syn, 0.55);
  }
  return [...out].map(([t, w]) => ({ t, w }));
};

export const tokensOf = (query: string): string[] => weightedTokens(query).map((x) => x.t);

const wordHit = (hay: string, needle: string) =>
  new RegExp(`(^|[^a-z0-9])${needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(hay);

export function rank(query: string, sort: Sort = 'relevance'): Hit[] {
  const q = query.trim().toLowerCase();
  const tokens = weightedTokens(q);

  const hits: Hit[] = [];
  for (const w of WIDGETS) {
    const fam = familyOf(w);
    const name = w.name.toLowerCase();
    const tags = w.tags.map((t) => t.toLowerCase());
    const blurb = w.blurb.toLowerCase();
    const id = w.id.toLowerCase();
    const why: string[] = [];
    let score = 0;

    if (!tokens.length) {
      score = popularity(w) * 100;
      why.push('trending');
    } else {
      let matched = false;
      for (const { t, w: tw } of tokens) {
        let s = 0;
        if (name === q) {
          s = 120;
          why.push('exact name');
        } else if (name.startsWith(t)) {
          s = 54;
          why.push('name starts with the term');
        } else if (wordHit(name, t)) {
          s = 36;
          why.push('name');
        }
        if (tags.includes(t)) {
          s += 30;
          why.push(`tagged \u201c${t}\u201d`);
        } else if (tags.some((tag) => tag.startsWith(t))) {
          s += 14;
        }
        if (id.includes(t)) s += 20;
        if (fam.name.toLowerCase().includes(t)) {
          s += 16;
          why.push(`family ${fam.name}`);
        }
        if (wordHit(blurb, t)) s += 8;
        s = Math.round(s * tw);
        if (s >= 14) matched = true;
        score += s;
      }
      if (!matched) continue;
      score += popularity(w) * 18;
      if (!w.deps?.length) {
        score += 4;
        why.push('zero dependencies');
      }
      if (addedDaysAgo(w) < 21) {
        score += 3;
        why.push('added recently');
      }
    }

    hits.push({ widget: w, score, why: [...new Set(why)].slice(0, 3) });
  }

  return hits.sort((a, b) => {
    if (sort === 'popular') return popularity(b.widget) - popularity(a.widget);
    if (sort === 'newest') return addedDaysAgo(a.widget) - addedDaysAgo(b.widget);
    if (sort === 'az') return a.widget.name.localeCompare(b.widget.name);
    return b.score - a.score || a.widget.name.localeCompare(b.widget.name);
  });
}

/** The nearest few, for when a query finds nothing: better than an empty list. */
export function nearest(query: string, n = 6): Hit[] {
  const tokens = tokensOf(query);
  if (!tokens.length) return [];
  return WIDGETS.map((w) => {
    const hay = `${w.name} ${w.tags.join(' ')} ${w.blurb}`.toLowerCase();
    let s = 0;
    for (const t of tokens) {
      if (hay.includes(t)) s += 10;
      else if (t.length > 3 && hay.includes(t.slice(0, t.length - 1))) s += 4;
    }
    return { widget: w, score: s, why: ['near match'] };
  })
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, n);
}

export const TRENDING = ['glass', 'marquee', 'chart', 'retro', 'toggle', 'pricing', 'particles', 'clock'];
