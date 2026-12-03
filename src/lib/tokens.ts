import { KITS } from './kits.generated';
import type { Kit } from './kits';

export interface Theme {
  id: string;
  name: string;
  blurb: string;
  dark: boolean;
  bg: string;
  surface: string;
  surfaceAlt: string;
  ink: string;
  muted: string;
  line: string;
  accent: string;
  accentInk: string;
  radius: number;
  shadow: string;
  glow: string;
}

export const THEMES: Theme[] = [
  {
    id: 'noir',
    name: 'Noir Lime',
    blurb: 'Near-black, one acid accent, editorial serif.',
    dark: true,
    bg: '#0a0a0b',
    surface: '#111114',
    surfaceAlt: '#17171b',
    ink: '#ece9dd',
    muted: '#9a978c',
    line: 'rgba(236,233,221,.14)',
    accent: '#d8ff4a',
    accentInk: '#0a0a0b',
    radius: 14,
    shadow: '0 24px 60px -30px rgba(0,0,0,.9)',
    glow: '0 0 60px -12px rgba(216,255,74,.45)',
  },
  {
    id: 'ivory',
    name: 'Ivory Editorial',
    blurb: 'Warm paper, ink text, burnt-orange accent.',
    dark: false,
    bg: '#f4efe3',
    surface: '#fffdf7',
    surfaceAlt: '#f8f2e4',
    ink: '#1d1a15',
    muted: '#6f6a5e',
    line: 'rgba(29,26,21,.14)',
    accent: '#c2410c',
    accentInk: '#fff8f2',
    radius: 8,
    shadow: '0 18px 40px -28px rgba(60,40,20,.55)',
    glow: '0 0 0 0 rgba(0,0,0,0)',
  },
  {
    id: 'cobalt',
    name: 'Cobalt',
    blurb: 'Deep navy with an electric blue accent.',
    dark: true,
    bg: '#070b1a',
    surface: '#0d1428',
    surfaceAlt: '#111a33',
    ink: '#e6ecff',
    muted: '#93a0c4',
    line: 'rgba(230,236,255,.14)',
    accent: '#5b8cff',
    accentInk: '#04102b',
    radius: 16,
    shadow: '0 26px 70px -34px rgba(0,0,0,.95)',
    glow: '0 0 70px -16px rgba(91,140,255,.55)',
  },
  {
    id: 'terracotta',
    name: 'Terracotta',
    blurb: 'Clay tones, small radii, printed feel.',
    dark: false,
    bg: '#f1e5d8',
    surface: '#fbf3e9',
    surfaceAlt: '#f5e8da',
    ink: '#2b1d16',
    muted: '#7a6455',
    line: 'rgba(43,29,22,.16)',
    accent: '#b4462b',
    accentInk: '#fff4ec',
    radius: 4,
    shadow: '0 14px 34px -26px rgba(70,35,20,.6)',
    glow: '0 0 0 0 rgba(0,0,0,0)',
  },
  {
    id: 'mono',
    name: 'Mono',
    blurb: 'Grayscale, 2px corners, nothing decorative.',
    dark: true,
    bg: '#0b0b0b',
    surface: '#141414',
    surfaceAlt: '#1a1a1a',
    ink: '#f4f4f4',
    muted: '#9c9c9c',
    line: 'rgba(244,244,244,.16)',
    accent: '#ffffff',
    accentInk: '#0b0b0b',
    radius: 2,
    shadow: 'none',
    glow: '0 0 0 0 rgba(0,0,0,0)',
  },
  {
    id: 'arcade',
    name: 'Neon Arcade',
    blurb: 'Purple void, hot magenta, generous radii.',
    dark: true,
    bg: '#0a0614',
    surface: '#150b28',
    surfaceAlt: '#1c0f36',
    ink: '#f4ecff',
    muted: '#a68fc9',
    line: 'rgba(244,236,255,.16)',
    accent: '#ff2fb9',
    accentInk: '#1a0014',
    radius: 22,
    shadow: '0 30px 80px -30px rgba(0,0,0,1)',
    glow: '0 0 70px -10px rgba(255,47,185,.55)',
  },
  {
    id: 'sand',
    name: 'Sand',
    blurb: 'Oat background, olive accent, calm spacing.',
    dark: false,
    bg: '#e9e2d0',
    surface: '#f8f3e6',
    surfaceAlt: '#efe7d5',
    ink: '#232019',
    muted: '#6d6758',
    line: 'rgba(35,32,25,.16)',
    accent: '#4d7c0f',
    accentInk: '#f8fff0',
    radius: 12,
    shadow: '0 16px 36px -28px rgba(50,45,30,.55)',
    glow: '0 0 0 0 rgba(0,0,0,0)',
  },
  {
    id: 'glacier',
    name: 'Glacier',
    blurb: 'Cool off-white, teal accent, soft depth.',
    dark: false,
    bg: '#eaf1f6',
    surface: '#ffffff',
    surfaceAlt: '#f2f7fb',
    ink: '#0f1b23',
    muted: '#5d7382',
    line: 'rgba(15,27,35,.12)',
    accent: '#0e7490',
    accentInk: '#f0fdff',
    radius: 18,
    shadow: '0 20px 44px -30px rgba(15,45,60,.45)',
    glow: '0 0 0 0 rgba(0,0,0,0)',
  },
];

/** Turn a design kit into a studio theme, so 118 systems drive the composer. */
export function kitTheme(k: Kit): Theme {
  const dark = contrastOn(k.bg) > 0.55;
  return {
    id: k.id,
    name: k.name,
    blurb: k.note,
    dark,
    bg: k.bg,
    surface: k.surface,
    surfaceAlt: k.border,
    ink: k.ink,
    muted: k.muted,
    line: withAlpha(k.ink, 0.14),
    accent: k.primary,
    accentInk: k.onPrimary,
    radius: k.radius,
    shadow: k.shadow,
    glow: `0 0 60px -12px ${withAlpha(k.primary, 0.45)}`,
  };
}

export const KIT_THEMES: Theme[] = KITS.map(kitTheme);
export const ALL_THEMES: Theme[] = [...THEMES, ...KIT_THEMES];

function rgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** 0 = black, 1 = white. Decides whether a kit paints a dark surface. */
function contrastOn(hex: string): number {
  const [r, g, b] = rgb(hex).map((v) => v / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function withAlpha(hex: string, a: number): string {
  const [r, g, b] = rgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

export function themeById(id: string): Theme {
  return ALL_THEMES.find((t) => t.id === id) ?? THEMES[0];
}

/** CSS custom properties shared by the composer, the motion studio and exports. */
export function themeVars(t: Theme): string {
  return [
    `--a:${t.accent}`,
    `--ai:${t.accentInk}`,
    `--bg:${t.bg}`,
    `--sur:${t.surface}`,
    `--sur2:${t.surfaceAlt}`,
    `--ink:${t.ink}`,
    `--mu:${t.muted}`,
    `--ln:${t.line}`,
    `--r:${t.radius}px`,
    `--sh:${t.shadow}`,
    `--glow:${t.glow}`,
  ].join(';');
}

export const SPACING = [4, 8, 12, 16, 24, 32, 48, 64];

export const EASINGS = [
  { label: 'Power 2 out', value: 'power2.out' },
  { label: 'Power 3 out', value: 'power3.out' },
  { label: 'Expo out', value: 'expo.out' },
  { label: 'Back out (overshoot)', value: 'back.out(1.7)' },
  { label: 'Elastic out', value: 'elastic.out(1,0.5)' },
  { label: 'Linear', value: 'none' },
];
