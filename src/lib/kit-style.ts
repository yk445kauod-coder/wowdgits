import type { Kit } from './kits';

/**
 * A kit's tokens are colour. Its *identity* is type, shape, motion and surface.
 * Those are not in the scraped token files, so this table supplies them: curated
 * for the systems we know, derived deterministically for everything else.
 */
export type Face = 'inter' | 'roboto' | 'plex' | 'dmsans' | 'grotesk' | 'manrope' | 'bricolage' | 'system' | 'serif' | 'mono' | 'pixel' | 'helvetica';

export const FACES: Record<Face, string> = {
  inter: "'Inter', ui-sans-serif, system-ui, sans-serif",
  roboto: "'Roboto', ui-sans-serif, system-ui, sans-serif",
  plex: "'IBM Plex Sans', ui-sans-serif, system-ui, sans-serif",
  dmsans: "'DM Sans', ui-sans-serif, system-ui, sans-serif",
  grotesk: "'Space Grotesk', ui-sans-serif, system-ui, sans-serif",
  manrope: "'Manrope', ui-sans-serif, system-ui, sans-serif",
  bricolage: "'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif",
  system: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  serif: "'Instrument Serif', Georgia, serif",
  mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  pixel: "'Press Start 2P', ui-monospace, monospace",
  helvetica: '"Helvetica Neue", Helvetica, Arial, sans-serif',
};

export type Surface = 'flat' | 'gradient' | 'glass' | 'outline' | 'inset' | 'paper';

export type KitStyle = {
  face: Face;
  font: string;
  /** display weight for headings */
  weight: number;
  /** body weight */
  body: number;
  /** transition duration in ms — 0 for systems that feel instant */
  motion: number;
  ease: string;
  /** padding multiplier */
  density: number;
  surface: Surface;
  /** heading treatment */
  transform: 'none' | 'uppercase' | 'tight' | 'wide';
  /** extra flourish: gradient text, hairline, heavy rule */
  flourish: 'none' | 'gradient-text' | 'rule' | 'glow' | 'offset' | 'blur';
};

const EASE = {
  swift: 'cubic-bezier(.2,.8,.2,1)',
  linear: 'linear',
  soft: 'cubic-bezier(.4,0,.2,1)',
  spring: 'cubic-bezier(.34,1.56,.64,1)',
  sharp: 'cubic-bezier(.16,1,.3,1)',
};

type Patch = Partial<KitStyle>;

/** Systems whose character is documented, so we encode it rather than guess. */
const CURATED: Record<string, Patch> = {
  tailwind: { face: 'system', weight: 700, motion: 150, density: 1, surface: 'flat', transform: 'tight' },
  'shadcn-zinc': { face: 'inter', weight: 600, motion: 150, density: 0.95, surface: 'flat', transform: 'tight' },
  'shadcn-neutral': { face: 'inter', weight: 600, motion: 150, density: 0.95, surface: 'flat', transform: 'tight' },
  'daisy-light': { face: 'system', weight: 700, motion: 200, density: 1, surface: 'flat', transform: 'none' },
  'daisy-dark': { face: 'system', weight: 700, motion: 200, density: 1, surface: 'flat', transform: 'none' },
  'daisy-cupcake': { face: 'manrope', weight: 700, motion: 260, ease: EASE.spring, density: 1.1, surface: 'paper', transform: 'none' },
  'daisy-corporate': { face: 'system', weight: 600, motion: 120, density: 0.9, surface: 'flat', transform: 'none' },
  'daisy-dracula': { face: 'grotesk', weight: 600, motion: 220, density: 1, surface: 'gradient', transform: 'none' },
  'daisy-cyberpunk': { face: 'mono', weight: 700, motion: 80, ease: EASE.linear, density: 0.95, surface: 'flat', transform: 'uppercase', flourish: 'offset' },
  'daisy-retro': { face: 'serif', weight: 400, motion: 160, density: 1.05, surface: 'paper', transform: 'none', flourish: 'rule' },
  'daisy-nord': { face: 'plex', weight: 500, motion: 200, density: 1, surface: 'flat', transform: 'none' },
  'daisy-sunset': { face: 'manrope', weight: 600, motion: 240, density: 1.05, surface: 'gradient', transform: 'none' },
  'daisy-business': { face: 'roboto', weight: 500, motion: 120, density: 0.88, surface: 'flat', transform: 'none' },
  'daisy-winter': { face: 'dmsans', weight: 600, motion: 200, density: 1, surface: 'flat', transform: 'none' },
  'daisy-luxury': { face: 'serif', weight: 400, motion: 320, ease: EASE.sharp, density: 1.15, surface: 'inset', transform: 'wide', flourish: 'glow' },
  radix: { face: 'inter', weight: 600, motion: 140, density: 0.95, surface: 'flat', transform: 'tight' },
  'catppuccin-latte': { face: 'manrope', weight: 600, motion: 220, density: 1, surface: 'paper', transform: 'none' },
  'catppuccin-mocha': { face: 'manrope', weight: 600, motion: 220, density: 1, surface: 'inset', transform: 'none' },
  primer: { face: 'system', weight: 600, motion: 100, ease: EASE.linear, density: 0.85, surface: 'flat', transform: 'none' },
  polaris: { face: 'inter', weight: 650, motion: 160, density: 0.95, surface: 'flat', transform: 'none' },
  bootstrap: { face: 'system', weight: 500, motion: 150, density: 1, surface: 'flat', transform: 'none' },
  'open-props': { face: 'inter', weight: 700, motion: 180, density: 1, surface: 'flat', transform: 'tight' },
  pico: { face: 'system', weight: 700, motion: 120, density: 1, surface: 'flat', transform: 'none' },
  water: { face: 'system', weight: 600, motion: 120, density: 1.05, surface: 'flat', transform: 'none' },
  '98css': { face: 'system', weight: 700, motion: 0, ease: EASE.linear, density: 0.8, surface: 'inset', transform: 'none' },
  nescss: { face: 'pixel', weight: 400, motion: 0, ease: EASE.linear, density: 1.2, surface: 'flat', transform: 'uppercase', flourish: 'offset' },
  foundation: { face: 'helvetica', weight: 400, motion: 150, density: 1, surface: 'flat', transform: 'none' },
  mui: { face: 'roboto', weight: 500, motion: 225, ease: EASE.soft, density: 1.05, surface: 'flat', transform: 'uppercase', flourish: 'rule' },
  'material-3': { face: 'roboto', weight: 500, motion: 300, ease: EASE.soft, density: 1.1, surface: 'flat', transform: 'none' },
  fluent: { face: 'system', weight: 600, motion: 200, ease: EASE.soft, density: 1, surface: 'flat', transform: 'none' },
  'fluent-2': { face: 'system', weight: 600, motion: 200, ease: EASE.soft, density: 1, surface: 'flat', transform: 'none' },
  carbon: { face: 'plex', weight: 400, motion: 110, ease: EASE.sharp, density: 0.85, surface: 'flat', transform: 'none' },
  antd: { face: 'inter', weight: 600, motion: 200, density: 1, surface: 'flat', transform: 'none' },
  chakra: { face: 'inter', weight: 700, motion: 200, density: 1, surface: 'flat', transform: 'tight' },
  mantine: { face: 'inter', weight: 700, motion: 150, density: 1, surface: 'flat', transform: 'tight' },
  bulma: { face: 'system', weight: 700, motion: 150, density: 1, surface: 'flat', transform: 'none' },
  atlassian: { face: 'inter', weight: 600, motion: 150, density: 0.95, surface: 'flat', transform: 'none' },
  'salesforce-lightning': { face: 'system', weight: 600, motion: 150, density: 0.95, surface: 'flat', transform: 'none' },
  govuk: { face: 'system', weight: 700, motion: 0, ease: EASE.linear, density: 1.05, surface: 'flat', transform: 'none', flourish: 'rule' },
  uswds: { face: 'system', weight: 700, motion: 150, density: 1, surface: 'flat', transform: 'none' },
  spectrum: { face: 'system', weight: 700, motion: 160, density: 0.95, surface: 'flat', transform: 'none' },
  'spectrum-dark': { face: 'system', weight: 700, motion: 160, density: 0.95, surface: 'inset', transform: 'none' },
  'material-web': { face: 'roboto', weight: 500, motion: 300, ease: EASE.soft, density: 1.1, surface: 'flat', transform: 'none' },
  geist: { face: 'inter', weight: 600, motion: 150, density: 0.95, surface: 'flat', transform: 'tight' },
  'untitled-ui': { face: 'inter', weight: 600, motion: 150, density: 1, surface: 'flat', transform: 'tight' },
  flowbite: { face: 'inter', weight: 600, motion: 150, density: 1, surface: 'flat', transform: 'none' },
  preline: { face: 'inter', weight: 600, motion: 150, density: 1, surface: 'flat', transform: 'none' },
  hyperui: { face: 'inter', weight: 600, motion: 150, density: 1, surface: 'flat', transform: 'tight' },
  neobrutalism: { face: 'grotesk', weight: 700, motion: 80, ease: EASE.linear, density: 1, surface: 'flat', transform: 'none', flourish: 'offset' },
  skeleton: { face: 'dmsans', weight: 700, motion: 200, density: 1, surface: 'gradient', transform: 'none' },
  ripple: { face: 'system', weight: 600, motion: 150, density: 1, surface: 'flat', transform: 'none' },
  paste: { face: 'system', weight: 600, motion: 120, density: 0.95, surface: 'flat', transform: 'none' },
  backstage: { face: 'system', weight: 600, motion: 150, density: 0.95, surface: 'flat', transform: 'none' },
  evergreen: { face: 'system', weight: 600, motion: 150, density: 1, surface: 'flat', transform: 'none' },
  blueprint: { face: 'system', weight: 600, motion: 120, density: 0.85, surface: 'flat', transform: 'none' },
  clarity: { face: 'system', weight: 500, motion: 120, density: 0.85, surface: 'flat', transform: 'none' },
  eui: { face: 'inter', weight: 600, motion: 150, density: 0.9, surface: 'flat', transform: 'none' },
  cloudscape: { face: 'system', weight: 700, motion: 150, density: 0.95, surface: 'flat', transform: 'none' },
  patternfly: { face: 'system', weight: 600, motion: 150, density: 0.95, surface: 'flat', transform: 'none' },
  arco: { face: 'inter', weight: 500, motion: 200, density: 0.95, surface: 'flat', transform: 'none' },
  semi: { face: 'inter', weight: 600, motion: 200, density: 0.95, surface: 'flat', transform: 'none' },
  tdesign: { face: 'system', weight: 600, motion: 200, density: 0.95, surface: 'flat', transform: 'none' },
  'element-plus': { face: 'system', weight: 500, motion: 200, density: 0.95, surface: 'flat', transform: 'none' },
  naive: { face: 'system', weight: 500, motion: 200, density: 0.95, surface: 'flat', transform: 'none' },
  vuetify: { face: 'roboto', weight: 500, motion: 200, density: 1, surface: 'flat', transform: 'none' },
  quasar: { face: 'roboto', weight: 500, motion: 200, density: 0.95, surface: 'flat', transform: 'none' },
  primevue: { face: 'system', weight: 600, motion: 150, density: 0.95, surface: 'flat', transform: 'none' },
  'angular-material': { face: 'roboto', weight: 500, motion: 250, ease: EASE.soft, density: 1.05, surface: 'flat', transform: 'none' },
  ionic: { face: 'system', weight: 600, motion: 250, ease: EASE.soft, density: 1.1, surface: 'flat', transform: 'none' },
  heroui: { face: 'inter', weight: 600, motion: 250, ease: EASE.spring, density: 1, surface: 'flat', transform: 'tight' },
  aceternity: { face: 'grotesk', weight: 600, motion: 300, ease: EASE.sharp, density: 1.05, surface: 'gradient', transform: 'tight', flourish: 'gradient-text' },
  'magic-ui': { face: 'inter', weight: 600, motion: 300, ease: EASE.spring, density: 1, surface: 'gradient', transform: 'tight', flourish: 'glow' },
  tremor: { face: 'inter', weight: 600, motion: 180, density: 0.95, surface: 'flat', transform: 'none' },
  park: { face: 'inter', weight: 600, motion: 200, density: 1, surface: 'flat', transform: 'none' },
  ark: { face: 'inter', weight: 600, motion: 200, density: 1, surface: 'flat', transform: 'none' },
  'base-ui': { face: 'inter', weight: 600, motion: 150, density: 1, surface: 'flat', transform: 'none' },
  mamba: { face: 'inter', weight: 600, motion: 200, density: 1, surface: 'flat', transform: 'none' },
  yaru: { face: 'system', weight: 600, motion: 200, density: 1, surface: 'flat', transform: 'none' },
  adwaita: { face: 'system', weight: 700, motion: 200, density: 1, surface: 'flat', transform: 'none' },
  breeze: { face: 'system', weight: 600, motion: 150, density: 1, surface: 'flat', transform: 'none' },
  'openai': { face: 'system', weight: 500, motion: 200, density: 1.05, surface: 'flat', transform: 'none' },
  gemini: { face: 'system', weight: 500, motion: 250, density: 1.05, surface: 'gradient', transform: 'none', flourish: 'gradient-text' },
  copilot: { face: 'system', weight: 600, motion: 200, density: 1, surface: 'gradient', transform: 'none' },
  linear: { face: 'inter', weight: 600, motion: 150, density: 0.95, surface: 'inset', transform: 'tight' },
  vercel: { face: 'inter', weight: 700, motion: 150, density: 0.95, surface: 'flat', transform: 'tight' },
  stripe: { face: 'system', weight: 600, motion: 200, density: 1, surface: 'flat', transform: 'none' },
  notion: { face: 'serif', weight: 400, motion: 150, density: 1.1, surface: 'paper', transform: 'none' },
  figma: { face: 'inter', weight: 600, motion: 200, density: 1, surface: 'flat', transform: 'none' },
  framer: { face: 'inter', weight: 700, motion: 300, ease: EASE.spring, density: 1, surface: 'flat', transform: 'tight' },
  netflix: { face: 'helvetica', weight: 800, motion: 120, ease: EASE.linear, density: 0.9, surface: 'inset', transform: 'uppercase', flourish: 'rule' },
  spotify: { face: 'system', weight: 800, motion: 150, density: 1, surface: 'inset', transform: 'tight' },
  github: { face: 'system', weight: 600, motion: 100, density: 0.85, surface: 'flat', transform: 'none' },
  apple: { face: 'system', weight: 600, motion: 320, ease: EASE.soft, density: 1.15, surface: 'paper', transform: 'tight' },
  amazon: { face: 'system', weight: 700, motion: 120, density: 0.9, surface: 'flat', transform: 'none' },
  shopify: { face: 'inter', weight: 650, motion: 160, density: 0.95, surface: 'flat', transform: 'none' },
  airbnb: { face: 'system', weight: 700, motion: 200, density: 1.05, surface: 'paper', transform: 'none' },
  uber: { face: 'system', weight: 700, motion: 120, ease: EASE.linear, density: 0.9, surface: 'flat', transform: 'uppercase' },
  dropbox: { face: 'system', weight: 600, motion: 150, density: 1, surface: 'flat', transform: 'none' },
  slack: { face: 'system', weight: 700, motion: 150, density: 1, surface: 'flat', transform: 'none' },
  discord: { face: 'grotesk', weight: 700, motion: 200, density: 1, surface: 'inset', transform: 'uppercase' },
  twitch: { face: 'grotesk', weight: 700, motion: 150, density: 1, surface: 'inset', transform: 'uppercase' },
  reddit: { face: 'system', weight: 700, motion: 150, density: 1, surface: 'flat', transform: 'none' },
  wikipedia: { face: 'serif', weight: 400, motion: 0, density: 1.1, surface: 'paper', transform: 'none', flourish: 'rule' },
  npm: { face: 'mono', weight: 700, motion: 100, density: 0.95, surface: 'flat', transform: 'none' },
  docker: { face: 'system', weight: 600, motion: 150, density: 0.95, surface: 'flat', transform: 'none' },
  kubernetes: { face: 'system', weight: 600, motion: 150, density: 0.95, surface: 'flat', transform: 'none' },
  raycast: { face: 'inter', weight: 600, motion: 180, density: 0.95, surface: 'glass', transform: 'tight', flourish: 'blur' },
  arc: { face: 'inter', weight: 700, motion: 260, ease: EASE.spring, density: 1.05, surface: 'gradient', transform: 'tight' },
  brave: { face: 'system', weight: 700, motion: 150, density: 1, surface: 'flat', transform: 'none' },
  duckduckgo: { face: 'system', weight: 700, motion: 150, density: 1, surface: 'flat', transform: 'none' },
  midjourney: { face: 'serif', weight: 400, motion: 300, density: 1.15, surface: 'inset', transform: 'wide', flourish: 'glow' },
  elevenlabs: { face: 'grotesk', weight: 600, motion: 220, density: 1.05, surface: 'flat', transform: 'tight' },
  groq: { face: 'grotesk', weight: 700, motion: 120, density: 0.95, surface: 'flat', transform: 'uppercase' },
  mistral: { face: 'grotesk', weight: 600, motion: 200, density: 1, surface: 'gradient', transform: 'none' },
  deepseek: { face: 'inter', weight: 600, motion: 200, density: 1, surface: 'flat', transform: 'none' },
  replicate: { face: 'inter', weight: 600, motion: 200, density: 1, surface: 'inset', transform: 'none' },
  runway: { face: 'grotesk', weight: 600, motion: 260, density: 1.05, surface: 'inset', transform: 'none' },
  suno: { face: 'grotesk', weight: 700, motion: 220, density: 1, surface: 'gradient', transform: 'none' },
};

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
};

const pick = <T,>(arr: T[], n: number) => arr[Math.floor(n * arr.length) % arr.length];

/** Curated where we know the system, derived from the tokens everywhere else. */
export function styleOf(k: Kit): KitStyle {
  const key = Object.keys(CURATED)
    .filter((k2) => k.id === k2 || k.id.startsWith(`${k2}-`))
    .sort((a, b) => b.length - a.length)[0];
  const patch = (key && CURATED[key]) || {};
  const n = hash(k.id);

  const dark = isDark(k.bg);
  const face: Face =
    patch.face ??
    (k.uppercase
      ? 'grotesk'
      : k.radius === 0
        ? pick<Face>(['helvetica', 'system', 'plex'], n)
        : k.pill > 0.6
          ? pick<Face>(['manrope', 'dmsans', 'inter'], n)
          : pick<Face>(['inter', 'system', 'plex', 'dmsans'], n));

  const motion = patch.motion ?? (k.elevation === 'flat' ? 120 : k.elevation === 'hard' ? 80 : 200);

  return {
    face,
    font: FACES[face],
    weight: patch.weight ?? (k.tracking < -0.02 ? 700 : k.tracking > 0.02 ? 500 : 600),
    body: patch.body ?? (k.typeScale[2] < 0.9 ? 400 : 450),
    motion,
    ease: patch.ease ?? (k.elevation === 'hard' || k.elevation === 'bevel' ? EASE.linear : EASE.swift),
    density: patch.density ?? (k.space <= 4 ? 0.9 : 1.1),
    surface: patch.surface ?? (dark ? 'inset' : k.radius > 12 ? 'paper' : 'flat'),
    transform: patch.transform ?? (k.uppercase ? 'uppercase' : k.tracking < -0.02 ? 'tight' : 'none'),
    flourish: patch.flourish ?? 'none',
  };
}

export function isDark(hex: string): boolean {
  const h = hex.replace('#', '');
  if (h.length < 6) return false;
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b) < 0.35;
}

/** CSS custom properties a preview or a copied stylesheet can consume. */
export function styleVars(k: Kit): Record<string, string> {
  const s = styleOf(k);
  return {
    '--k-font': s.font,
    '--k-weight': String(s.weight),
    '--k-body': String(s.body),
    '--k-motion': `${s.motion}ms`,
    '--k-ease': s.ease,
    '--k-density': String(s.density),
  };
}
