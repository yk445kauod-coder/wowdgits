#!/usr/bin/env node
/**
 * Reproducible generator for src/lib/kits.generated.ts.
 *
 * Colours are pulled from public design-system repositories (daisyUI, Radix,
 * Catppuccin, Primer, Polaris, Bootstrap, Open Props, Pico, Water.css,
 * 98.css, NES.css, Tailwind, Mantine, MUI, Chakra, Foundation).
 * Sources that publish prose/spec values instead of machine-readable tokens
 * (Spectrum, Ant Design, Bulma, Atlassian, SLDS, GOV.UK, Carbon g100) are
 * curated from their documented palettes. Brand kits are curated from the
 * companies' published brand pages and product UI, with that page as source.
 *
 * Usage: node scripts/fetch-kits.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { EXTRA_BRANDS, EXTRA_DS } from './kits-extra.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src/lib/kits.generated.ts');

const SYSTEM = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

const RAW = {
  daisy: (t) => `https://raw.githubusercontent.com/saadeghi/daisyui/master/packages/daisyui/src/themes/${t}.css`,
  radix: 'https://raw.githubusercontent.com/radix-ui/colors/main/src/light.ts',
  catppuccin: 'https://raw.githubusercontent.com/catppuccin/palette/main/palette.json',
  primer: 'https://raw.githubusercontent.com/primer/primitives/main/src/tokens/base/color/light/light.json5',
  polaris: 'https://raw.githubusercontent.com/Shopify/polaris-tokens/main/dist/colors.json',
  bootstrap: 'https://raw.githubusercontent.com/twbs/bootstrap/v5.3.3/scss/_variables.scss',
  openprops: 'https://raw.githubusercontent.com/argyleink/open-props/main/src/props.colors.css',
  pico: 'https://raw.githubusercontent.com/picocss/pico/main/css/pico.css',
  water: 'https://raw.githubusercontent.com/kognise/water.css/master/dist/light.css',
  win98: 'https://raw.githubusercontent.com/jdan/98.css/main/style.css',
  nes: 'https://raw.githubusercontent.com/nostalgic-css/NES.css/develop/scss/base/variables.scss',
  tailwind: 'https://raw.githubusercontent.com/tailwindlabs/tailwindcss/main/packages/tailwindcss/theme.css',
  mantine: 'https://raw.githubusercontent.com/mantinedev/mantine/master/packages/%40mantine/core/src/core/MantineProvider/default-colors.ts',
  muiBlue: 'https://raw.githubusercontent.com/mui/material-ui/master/packages/mui-material/src/colors/blue.ts',
  muiGrey: 'https://raw.githubusercontent.com/mui/material-ui/master/packages/mui-material/src/colors/grey.ts',
  chakra: 'https://raw.githubusercontent.com/chakra-ui/chakra-ui/main/packages/react/src/theme/tokens/colors.ts',
  foundation: 'https://raw.githubusercontent.com/foundation/yeti/develop/src/tokens/color.css',
};

/* ------------------------------------------------------------------ */
/* colour helpers                                                      */
/* ------------------------------------------------------------------ */

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

function rgbToHex(r, g, b) {
  const h = (n) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, '0');
  return '#' + h(r) + h(g) + h(b);
}

function oklchToHex(L, C, h) {
  const hr = (h * Math.PI) / 180;
  const a = C * Math.cos(hr);
  const b = C * Math.sin(hr);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const enc = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(Math.max(x, 0), 1 / 2.4) - 0.055);
  const [r, g, bl] = lin.map((x) => Math.round(clamp(enc(x), 0, 1) * 255));
  return rgbToHex(r, g, bl);
}

/** #rgb, #rrggbb, rgb()/rgba(), oklch() -> #rrggbb (null when unsupported). */
function cssColorToHex(value) {
  if (!value) return null;
  const v = String(value).trim().replace(/\s*!important$/i, '');
  if (/^#[0-9a-f]{3}$/i.test(v)) {
    return '#' + v.slice(1).split('').map((c) => c + c).join('').toLowerCase();
  }
  if (/^#[0-9a-f]{6}$/i.test(v)) return v.toLowerCase();
  if (/^#[0-9a-f]{8}$/i.test(v)) return v.slice(0, 7).toLowerCase();
  const rgb = v.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (rgb) return rgbToHex(+rgb[1], +rgb[2], +rgb[3]);
  const ok = v.match(/^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*(?:\/\s*[\d.]+%?)?\s*\)$/i);
  if (ok) {
    const L = parseFloat(ok[1]) / (ok[2] === '%' ? 100 : 1);
    return oklchToHex(L, +ok[3], +ok[4]);
  }
  return null;
}

function mix(a, b, t) {
  const ch = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [ar, ag, ab] = ch(a);
  const [br, bg, bb] = ch(b);
  return rgbToHex(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const contrastOn = (hex) => (luminance(hex) > 0.45 ? '#111111' : '#ffffff');

function remToPx(value) {
  if (!value) return 0;
  const v = String(value).trim();
  if (v.endsWith('rem')) return Math.round(parseFloat(v) * 16);
  if (v.endsWith('px')) return Math.round(parseFloat(v));
  return Math.round(parseFloat(v));
}

function need(value, label) {
  if (value === null || value === undefined || value === '') throw new Error('missing value: ' + label);
  return value;
}

/* ------------------------------------------------------------------ */
/* parsing helpers                                                     */
/* ------------------------------------------------------------------ */

async function get(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'wowdges-kits/1.0' } });
  if (!res.ok) throw new Error(res.status + ' ' + url);
  return res.text();
}

function parseCssVars(css) {
  const map = {};
  for (const m of css.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) map[m[1]] = m[2].trim();
  return map;
}

function firstVar(css, name) {
  const m = css.match(new RegExp('--' + name + '\\s*:\\s*([^;]+);'));
  return m ? m[1].trim() : null;
}

function extractBlock(text, key) {
  const esc = key.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
  const re = new RegExp('(?:^|[\\s,{])' + esc + '\\s*:\\s*([\\[{])', 'm');
  const m = re.exec(text);
  if (!m) return '';
  const open = m[1];
  const close = open === '{' ? '}' : ']';
  const start = m.index + m[0].length - 1;
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    if (text[i] === open) depth++;
    else if (text[i] === close) {
      depth--;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  return '';
}

const hexesIn = (text) => [...text.matchAll(/(#[0-9a-f]{6})\b/gi)].map((m) => m[1].toLowerCase());

/* ------------------------------------------------------------------ */
/* kit factory                                                         */
/* ------------------------------------------------------------------ */

function makeKit(p) {
  const primary = need(p.primary, 'primary of ' + p.id);
  return {
    id: p.id,
    name: p.name,
    kind: p.kind || 'ds',
    note: p.note,
    bg: need(p.bg, 'bg of ' + p.id),
    surface: need(p.surface, 'surface of ' + p.id),
    ink: need(p.ink, 'ink of ' + p.id),
    muted: need(p.muted, 'muted of ' + p.id),
    border: need(p.border, 'border of ' + p.id),
    primary,
    onPrimary: p.onPrimary || contrastOn(primary),
    accent2: need(p.accent2, 'accent2 of ' + p.id),
    radius: p.radius ?? 8,
    font: p.font || SYSTEM,
    shadow: p.shadow || '0 1px 2px rgba(0,0,0,.08)',
    pill: p.pill ?? 0,
    borderWidth: p.borderWidth ?? 1,
    typeScale: p.typeScale || [2.25, 1.5, 1, 0.75],
    tracking: p.tracking ?? 0,
    uppercase: p.uppercase ?? false,
    space: p.space ?? 4,
    source: need(p.source, 'source of ' + p.id),
    license: p.license || 'MIT',
  };
}

function brand(id, name, p) {
  return makeKit({ id, name, kind: 'brand', license: 'Proprietary — approximated', ...p });
}

/* ------------------------------------------------------------------ */
/* design systems                                                      */
/* ------------------------------------------------------------------ */

async function designSystems() {
  const kits = [];

  // Tailwind CSS 4 default theme (oklch scales)
  {
    const vars = parseCssVars(await get(RAW.tailwind));
    const c = (n) => need(cssColorToHex(vars['color-' + n]), 'tailwind ' + n);
    kits.push(makeKit({
      id: 'tailwind', name: 'Tailwind CSS',
      note: 'Utility-first, airy, 4px radii, blue-600',
      bg: c('slate-50'), surface: '#ffffff', ink: c('slate-900'), muted: c('slate-500'),
      border: c('slate-200'), primary: c('blue-600'), accent2: c('indigo-500'),
      radius: 4, font: SYSTEM, shadow: '0 1px 3px rgba(0,0,0,.1), 0 1px 2px rgba(0,0,0,.06)',
      typeScale: [2.25, 1.5, 1, 0.75], tracking: -0.025, space: 4,
      source: 'https://tailwindcss.com/docs/colors', license: 'MIT',
    }));
  }

  // shadcn/ui zinc + neutral (oklch values from ui.shadcn.com/docs/theming)
  {
    const shad = (id, name, hue, note) => makeKit({
      id, name, kind: 'ds', note,
      bg: cssColorToHex('oklch(1 0 0)'),
      surface: cssColorToHex(`oklch(0.967 0.001 ${hue})`),
      ink: cssColorToHex(`oklch(0.141 0.005 ${hue})`),
      muted: cssColorToHex(`oklch(0.552 0.016 ${hue})`),
      border: cssColorToHex(`oklch(0.92 0.004 ${hue})`),
      primary: cssColorToHex(`oklch(0.21 0.006 ${hue})`),
      onPrimary: '#fafafa', accent2: cssColorToHex(`oklch(0.705 0.015 ${hue})`),
      radius: 10, font: SYSTEM, shadow: '0 1px 2px rgba(0,0,0,.05)',
      typeScale: [2.25, 1.5, 0.875, 0.75], tracking: -0.025, space: 4,
      source: 'https://ui.shadcn.com/docs/theming', license: 'MIT',
    });
    kits.push(shad('shadcn-zinc', 'shadcn/ui Zinc', 285.823, 'Neutral zinc, 10px radii, minimal'));
    kits.push(shad('shadcn-neutral', 'shadcn/ui Neutral', 0, 'Pure neutral, 10px radii, minimal'));
  }

  // daisyUI official themes
  {
    const themes = [
      ['light', 'Airy, neutral, soft 8px boxes'],
      ['dark', 'Low-glare dark, neutral, 8px boxes'],
      ['cupcake', 'Pastel, pill controls, soft and friendly'],
      ['corporate', 'Crisp, restrained, professional blue'],
      ['dracula', 'Purple-tinted dark, vivid, rounded'],
      ['cyberpunk', 'Neon, high-contrast, sharp and loud'],
      ['retro', 'Warm beige, square, vintage print'],
      ['nord', 'Cool arctic blue-grey, calm, rounded'],
      ['sunset', 'Warm orange dusk, soft, rounded'],
      ['business', 'Dark slate, compact, formal'],
      ['winter', 'Icy blue-white, airy, cool'],
      ['luxury', 'Near-black, plum accent, rounded'],
    ];
    for (const [theme, note] of themes) {
      const v = parseCssVars(await get(RAW.daisy(theme)));
      const c = (k) => cssColorToHex(v[k]);
      const bg = need(c('color-base-100'), 'daisy ' + theme + ' base-100');
      const ink = need(c('color-base-content'), 'daisy ' + theme + ' base-content');
      kits.push(makeKit({
        id: 'daisy-' + theme,
        name: 'daisyUI ' + theme.charAt(0).toUpperCase() + theme.slice(1),
        kind: 'ds', note,
        bg, surface: c('color-base-200') || bg, ink,
        muted: mix(ink, bg, 0.35),
        border: c('color-base-300') || mix(ink, bg, 0.2),
        primary: need(c('color-primary'), 'daisy ' + theme + ' primary'),
        onPrimary: c('color-primary-content'),
        accent2: need(c('color-accent'), 'daisy ' + theme + ' accent'),
        radius: theme === 'retro' ? 0 : remToPx(v['radius-box'] || '0.5rem'),
        font: SYSTEM, shadow: '0 1px 3px rgba(0,0,0,.12)',
        pill: remToPx(v['radius-field'] || '0') >= 32 ? 1 : 0,
        borderWidth: Math.max(0, Math.round(parseFloat(v['border'] || '1'))),
        typeScale: [2.25, 1.5, 1, 0.75], tracking: 0, space: 4,
        source: 'https://github.com/saadeghi/daisyui/blob/master/packages/daisyui/src/themes/' + theme + '.css',
        license: 'MIT',
      }));
    }
  }

  // Radix Colors light scales
  {
    const src = await get(RAW.radix);
    const scales = {};
    for (const m of src.matchAll(/export const (\w+) = \{([\s\S]*?)\n\};/g)) {
      const steps = {};
      for (const s of m[2].matchAll(/(\w+?)(\d{1,2}):\s*"(#[0-9a-f]{6})"/gi)) {
        steps[+s[2]] = s[3].toLowerCase();
      }
      if (Object.keys(steps).length >= 12) scales[m[1]] = steps;
    }
    const radix = [
      ['indigo', 'Indigo', 'Crisp cool indigo, 6px radii'],
      ['blue', 'Blue', 'Clear signal blue, crisp, 6px'],
      ['violet', 'Violet', 'Vivid violet, crisp, 6px'],
      ['teal', 'Teal', 'Cool teal, crisp, 6px'],
      ['plum', 'Plum', 'Rich plum, crisp, 6px'],
      ['amber', 'Amber', 'Warm amber, crisp, 6px'],
      ['crimson', 'Crimson', 'Deep crimson, crisp, 6px'],
      ['cyan', 'Cyan', 'Bright cyan, crisp, 6px'],
    ];
    for (const [key, label, note] of radix) {
      const s = need(scales[key], 'radix ' + key);
      kits.push(makeKit({
        id: 'radix-' + key, name: 'Radix ' + label, kind: 'ds', note,
        bg: s[1], surface: s[2], ink: s[12], muted: s[11], border: s[6],
        primary: s[9], accent2: s[10],
        radius: 6, font: SYSTEM, shadow: '0 1px 2px rgba(0,0,0,.06)',
        typeScale: [2.25, 1.5, 1, 0.75], tracking: -0.01, space: 4,
        source: 'https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale',
        license: 'MIT',
      }));
    }
  }

  // Catppuccin latte + mocha
  {
    const pal = JSON.parse(await get(RAW.catppuccin));
    const c = (flavour, name) => need(pal[flavour]?.colors?.[name]?.hex, 'catppuccin ' + flavour + ' ' + name);
    kits.push(makeKit({
      id: 'catppuccin-latte', name: 'Catppuccin Latte', kind: 'ds',
      note: 'Soft pastel light, low contrast, calm',
      bg: c('latte', 'base'), surface: c('latte', 'mantle'), ink: c('latte', 'text'),
      muted: c('latte', 'subtext0'), border: c('latte', 'surface0'),
      primary: c('latte', 'mauve'), onPrimary: c('latte', 'base'), accent2: c('latte', 'blue'),
      radius: 6, font: SYSTEM, shadow: '0 1px 3px rgba(0,0,0,.08)',
      typeScale: [2, 1.5, 1, 0.75], space: 4,
      source: 'https://catppuccin.com/palette/', license: 'MIT',
    }));
    kits.push(makeKit({
      id: 'catppuccin-mocha', name: 'Catppuccin Mocha', kind: 'ds',
      note: 'Soft pastel dark, low glare, muted',
      bg: c('mocha', 'base'), surface: c('mocha', 'mantle'), ink: c('mocha', 'text'),
      muted: c('mocha', 'subtext0'), border: c('mocha', 'surface0'),
      primary: c('mocha', 'mauve'), onPrimary: c('mocha', 'base'), accent2: c('mocha', 'blue'),
      radius: 6, font: SYSTEM, shadow: '0 2px 8px rgba(0,0,0,.35)',
      typeScale: [2, 1.5, 1, 0.75], space: 4,
      source: 'https://catppuccin.com/palette/', license: 'MIT',
    }));
  }

  // GitHub Primer (base colour scales, light)
  {
    const blue = hexesIn(extractBlock(await get(RAW.primer), 'blue'));
    kits.push(makeKit({
      id: 'primer', name: 'GitHub Primer', kind: 'ds',
      note: 'Dense, crisp, 6px corners, GitHub blue',
      bg: '#ffffff', surface: '#f6f8fa', ink: '#1f2328', muted: '#59636e', border: '#d1d9e0',
      primary: need(blue[5], 'primer blue-5'), onPrimary: '#ffffff', accent2: '#1a7f37',
      radius: 6, font: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif',
      shadow: '0 1px 0 rgba(31,35,40,.04)', typeScale: [2.5, 1.5, 1, 0.75],
      tracking: -0.01, space: 4,
      source: 'https://primer.style/foundations/color', license: 'MIT',
    }));
  }

  // Shopify Polaris
  {
    const json = JSON.parse(await get(RAW.polaris));
    const pick = (...keys) => {
      for (const k of keys) {
        if (!json[k]) continue;
        const m = String(json[k]).match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
        if (m) return rgbToHex(+m[1], +m[2], +m[3]);
        const hex = cssColorToHex(json[k]);
        if (hex) return hex;
      }
      return null;
    };
    kits.push(makeKit({
      id: 'polaris', name: 'Shopify Polaris', kind: 'ds',
      note: 'Airy commerce UI, 8px radii, blue',
      bg: pick('color-bg', 'color-bg-fill') || '#f1f2f3',
      surface: pick('color-bg-surface', 'color-bg-fill-secondary') || '#ffffff',
      ink: pick('color-text', 'color-text-primary') || '#212b36',
      muted: pick('color-text-secondary', 'color-text-subdued') || '#637381',
      border: pick('color-border', 'color-border-subdued') || '#dfe3e8',
      primary: pick('color-blue', 'color-bg-fill-info') || '#006fbb',
      onPrimary: '#ffffff',
      accent2: pick('color-green', 'color-bg-fill-success') || '#008060',
      radius: 8, font: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      shadow: '0 1px 0 rgba(0,0,0,.05)', typeScale: [2.5, 1.5, 0.875, 0.75], space: 4,
      source: 'https://polaris.shopify.com/design/colors', license: 'MIT',
    }));
  }

  // Bootstrap 5
  {
    const src = await get(RAW.bootstrap);
    const vars = {};
    for (const m of src.matchAll(/^\$([\w-]+):\s*([^;]+);/gm)) vars[m[1]] = m[2].replace(/\s*!default\s*$/, '').trim();
    const resolve = (name) => {
      let v = vars[name];
      for (let i = 0; i < 5 && v; i++) {
        const ref = v.match(/^\$([\w-]+)$/);
        if (!ref) break;
        v = vars[ref[1]];
      }
      return v;
    };
    const c = (name) => need(cssColorToHex(resolve(name)), 'bootstrap ' + name);
    kits.push(makeKit({
      id: 'bootstrap', name: 'Bootstrap 5', kind: 'ds',
      note: 'Familiar grid, 6px radii, system blue',
      bg: c('body-bg'), surface: c('gray-100'), ink: c('body-color'),
      muted: c('gray-600'), border: c('border-color'), primary: c('blue'),
      onPrimary: '#ffffff', accent2: c('purple'),
      radius: remToPx(resolve('border-radius')),
      font: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      shadow: '0 .125rem .25rem rgba(0,0,0,.075)',
      typeScale: [2.5, 2, 1, 0.875], space: 4,
      source: 'https://getbootstrap.com/docs/5.3/customize/color/', license: 'MIT',
    }));
  }

  // Open Props
  {
    const vars = parseCssVars(await get(RAW.openprops));
    const c = (n) => need(cssColorToHex(vars[n]), 'open-props ' + n);
    kits.push(makeKit({
      id: 'open-props', name: 'Open Props', kind: 'ds',
      note: 'Token-driven, airy, 4px radii, indigo',
      bg: c('gray-0'), surface: '#ffffff', ink: c('gray-9'), muted: c('gray-6'),
      border: c('gray-3'), primary: c('indigo-6'), onPrimary: '#ffffff', accent2: c('orange-6'),
      radius: 4, font: SYSTEM, shadow: '0 1px 2px rgba(0,0,0,.1)',
      typeScale: [2.25, 1.5, 1, 0.75], space: 4,
      source: 'https://open-props.style/#colors', license: 'MIT',
    }));
  }

  // Pico CSS
  {
    const css = await get(RAW.pico);
    const c = (n) => need(cssColorToHex(firstVar(css, n)), 'pico ' + n);
    kits.push(makeKit({
      id: 'pico', name: 'Pico CSS', kind: 'ds',
      note: 'Classless, compact, 4px radii, calm blue',
      bg: c('pico-background-color'), surface: '#ffffff',
      ink: c('pico-color'), muted: mix(c('pico-color'), '#ffffff', 0.35),
      border: c('pico-form-element-border-color'),
      primary: c('pico-primary'), onPrimary: '#ffffff',
      accent2: c('pico-secondary'),
      radius: remToPx(firstVar(css, 'pico-border-radius') || '0.25rem'),
      font: SYSTEM, shadow: '0 1px 2px rgba(0,0,0,.06)',
      typeScale: [2, 1.5, 1, 0.75], space: 4,
      source: 'https://picocss.com/docs/colors', license: 'MIT',
    }));
  }

  // Water.css
  {
    const css = await get(RAW.water);
    const body = (css.match(/body\s*\{([\s\S]*?)\}/) || [])[1] || '';
    const bodyColor = cssColorToHex((body.match(/color:\s*(#[0-9a-f]{3,6})/i) || [])[1]);
    const bodyBg = cssColorToHex((body.match(/background(?:-color)?:\s*(#[0-9a-f]{3,6})/i) || [])[1]);
    const link = cssColorToHex((css.match(/^a\s*\{[^}]*color:\s*(#[0-9a-f]{3,6})/m) || [])[1]) || '#0076d1';
    kits.push(makeKit({
      id: 'water', name: 'Water.css', kind: 'ds',
      note: 'Classless, quiet, 6px radii, one blue accent',
      bg: bodyBg || '#ffffff', surface: '#f7f7f7', ink: bodyColor || '#363636',
      muted: '#6b6b6b', border: '#dbdbdb', primary: link, onPrimary: '#ffffff', accent2: '#d32f2f',
      radius: 6, font: SYSTEM, shadow: 'none',
      typeScale: [2.2, 1.5, 1, 0.75], space: 4,
      source: 'https://watercss.kognise.dev/', license: 'MIT',
    }));
  }

  // 98.css
  {
    const vars = parseCssVars(await get(RAW.win98));
    const c = (n) => cssColorToHex(vars[n]);
    kits.push(makeKit({
      id: '98css', name: '98.css', kind: 'ds',
      note: 'Windows 98 chrome, bevels, square, navy',
      bg: c('surface') || '#c0c0c0', surface: c('surface') || '#c0c0c0',
      ink: c('text-color') || '#222222', muted: '#808080',
      border: c('button-shadow') || '#808080',
      primary: c('dialog-blue') || '#000080', onPrimary: '#ffffff',
      accent2: c('dialog-blue-light') || '#1084d0',
      radius: 0, font: '"Pixelated MS Sans Serif", "MS Sans Serif", Arial, sans-serif',
      shadow: 'inset -1px -1px #0a0a0a, inset 1px 1px #ffffff',
      borderWidth: 2, typeScale: [1.5, 1.25, 0.75, 0.625], space: 4,
      source: 'https://jdan.github.io/98.css/', license: 'MIT',
    }));
  }

  // NES.css
  {
    const src = await get(RAW.nes);
    const v = {};
    for (const m of src.matchAll(/^\$([\w-]+):\s*([^;]+);/gm)) v[m[1]] = m[2].replace(/\s*!default\s*$/, '').trim();
    const c = (n) => cssColorToHex(v[n]);
    kits.push(makeKit({
      id: 'nescss', name: 'NES.css', kind: 'ds',
      note: '8-bit pixel chrome, chunky borders, square',
      bg: '#ffffff', surface: '#ffffff', ink: c('color-black') || '#212529',
      muted: '#7c7c7c', border: c('color-black') || '#212529',
      primary: c('color-01') || '#0000fc', onPrimary: '#ffffff',
      accent2: c('color-02') || '#a80020',
      radius: 0, font: '"Press Start 2P", "Courier New", monospace',
      shadow: '4px 4px 0 #212529', borderWidth: 4,
      typeScale: [1.5, 1, 0.75, 0.625], space: 8,
      source: 'https://nostalgic-css.github.io/NES.css/', license: 'MIT',
    }));
  }

  // Foundation for Sites (Yeti token build)
  {
    const css = await get(RAW.foundation);
    const commentHex = (name) => {
      const m = css.match(new RegExp('--yeti-color-' + name + ':\\s*[^;]+;\\s*/\\*\\s*(#[0-9a-f]{6})\\s*\\*/', 'i'));
      return m ? m[1].toLowerCase() : null;
    };
    kits.push(makeKit({
      id: 'foundation', name: 'Foundation', kind: 'ds',
      note: 'Flexible grid, square, utilitarian, blue',
      bg: commentHex('canvas') || '#fcfcfc',
      surface: commentHex('surface') || '#f5f5f5',
      ink: commentHex('text') || '#0b0b0b',
      muted: commentHex('text-muted') || '#555555',
      border: '#dedede',
      primary: commentHex('primary') || '#006bbb', onPrimary: '#ffffff',
      accent2: '#cc4b37',
      radius: 0, font: '"Helvetica Neue", Helvetica, Roboto, Arial, sans-serif',
      shadow: '0 1px 2px rgba(0,0,0,.1)',
      typeScale: [2.5, 1.75, 1, 0.75], space: 8,
      source: 'https://get.foundation/sites/docs/global.html', license: 'MIT',
    }));
  }

  // MUI (Material UI)
  {
    const blue = [...(await get(RAW.muiBlue)).matchAll(/(\d+):\s*'(#[0-9a-f]{6})'/gi)].map((m) => m[2].toLowerCase());
    const grey = [...(await get(RAW.muiGrey)).matchAll(/(\d+):\s*'(#[0-9a-f]{6})'/gi)].map((m) => m[2].toLowerCase());
    kits.push(makeKit({
      id: 'mui', name: 'MUI (Material UI)', kind: 'ds',
      note: 'Material 2, 4px radii, uppercase buttons',
      bg: '#ffffff', surface: grey[2] || '#f5f5f5', ink: '#000000',
      muted: grey[5] || '#757575', border: grey[3] || '#e0e0e0',
      primary: need(blue[7], 'mui blue 700'), onPrimary: '#ffffff', accent2: '#9c27b0',
      radius: 4, font: '"Roboto", "Helvetica", "Arial", sans-serif',
      shadow: '0 3px 1px -2px rgba(0,0,0,.2), 0 2px 2px rgba(0,0,0,.14)',
      typeScale: [6, 3.75, 1, 0.75], tracking: 0.02857, uppercase: true, space: 8,
      source: 'https://mui.com/material-ui/customization/default-theme/', license: 'MIT',
    }));
  }

  // Chakra UI
  {
    const src = await get(RAW.chakra);
    const blue = hexesIn(extractBlock(src, 'blue'));
    const gray = hexesIn(extractBlock(src, 'gray'));
    kits.push(makeKit({
      id: 'chakra', name: 'Chakra UI', kind: 'ds',
      note: 'Accessible, airy, 6px radii, cool blue',
      bg: '#ffffff', surface: gray[0] || '#f7fafc', ink: gray[8] || '#1a202c',
      muted: gray[5] || '#718096', border: gray[2] || '#e2e8f0',
      primary: need(blue[5], 'chakra blue 500'), onPrimary: '#ffffff', accent2: '#805ad5',
      radius: 6, font: SYSTEM, shadow: '0 1px 3px rgba(0,0,0,.1)',
      typeScale: [3.75, 2.25, 1, 0.75], tracking: -0.01, space: 4,
      source: 'https://v2.chakra-ui.com/docs/styled-system/theme', license: 'MIT',
    }));
  }

  // Mantine
  {
    const src = await get(RAW.mantine);
    const blue = [...extractBlock(src, 'blue').matchAll(/'(#[0-9a-f]{6})'/gi)].map((m) => m[1].toLowerCase());
    const gray = [...extractBlock(src, 'gray').matchAll(/'(#[0-9a-f]{6})'/gi)].map((m) => m[1].toLowerCase());
    kits.push(makeKit({
      id: 'mantine', name: 'Mantine', kind: 'ds',
      note: 'Practical, compact, 4px radii, bright blue',
      bg: '#ffffff', surface: gray[0] || '#f8f9fa', ink: '#1a1b1e',
      muted: gray[6] || '#868e96', border: gray[3] || '#dee2e6',
      primary: need(blue[6], 'mantine blue 6'), onPrimary: '#ffffff', accent2: '#7950f2',
      radius: 4, font: SYSTEM, shadow: '0 1px 3px rgba(0,0,0,.05)',
      typeScale: [2.125, 1.625, 1, 0.75], space: 4,
      source: 'https://mantine.dev/theming/colors/', license: 'MIT',
    }));
  }

  // Carbon (IBM) — g100 dark theme
  kits.push(makeKit({
    id: 'carbon', name: 'Carbon (IBM)', kind: 'ds',
    note: 'Square, dense, 8px grid, IBM blue',
    bg: '#161616', surface: '#262626', ink: '#f4f4f4', muted: '#c6c6c6', border: '#393939',
    primary: '#0f62fe', onPrimary: '#ffffff', accent2: '#42be65',
    radius: 0, font: '"IBM Plex Sans", "Helvetica Neue", Arial, sans-serif',
    shadow: 'none', typeScale: [3.375, 2, 0.875, 0.75], space: 8,
    source: 'https://carbondesignsystem.com/elements/color/overview/', license: 'Apache-2.0',
  }));

  // Material 3
  kits.push(makeKit({
    id: 'material-3', name: 'Material 3', kind: 'ds',
    note: 'Tonal, airy, 12px radii, violet seed',
    bg: '#fffbfe', surface: '#f3edf7', ink: '#1c1b1f', muted: '#49454f', border: '#cac4d0',
    primary: '#6750a4', onPrimary: '#ffffff', accent2: '#7d5260',
    radius: 12, font: '"Roboto Flex", Roboto, "Helvetica Neue", Arial, sans-serif',
    shadow: '0 1px 3px rgba(0,0,0,.12), 0 4px 8px rgba(0,0,0,.08)',
    typeScale: [3.5625, 2, 1, 0.75], space: 4,
    source: 'https://m3.material.io/styles/color/roles', license: 'Apache-2.0',
  }));

  // Material You baseline
  kits.push(makeKit({
    id: 'material-you', name: 'Material You', kind: 'ds',
    note: 'Expressive tonal, 28px hero radii, pill',
    bg: '#fef7ff', surface: '#f3edf7', ink: '#1d1b20', muted: '#49454f', border: '#cac4d0',
    primary: '#6750a4', onPrimary: '#ffffff', accent2: '#625b71',
    radius: 28, font: '"Roboto", "Google Sans", sans-serif',
    shadow: '0 1px 3px rgba(0,0,0,.12)', pill: 1,
    typeScale: [3.5, 2.25, 1, 0.75], space: 4,
    source: 'https://m3.material.io/blog/building-with-m3-expressive', license: 'Apache-2.0',
  }));

  // Fluent 2
  kits.push(makeKit({
    id: 'fluent-2', name: 'Fluent 2', kind: 'ds',
    note: 'Soft depth, 4px radii, Segoe, Microsoft blue',
    bg: '#ffffff', surface: '#f5f5f5', ink: '#242424', muted: '#616161', border: '#d1d1d1',
    primary: '#0f6cbd', onPrimary: '#ffffff', accent2: '#2899f5',
    radius: 4, font: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif',
    shadow: '0 2px 4px rgba(0,0,0,.14), 0 0 2px rgba(0,0,0,.12)',
    typeScale: [2.5, 1.75, 1, 0.75], space: 4,
    source: 'https://fluent2.microsoft.design/', license: 'MIT',
  }));

  // Fluent UI React
  kits.push(makeKit({
    id: 'fluent-ui-react', name: 'Fluent UI React', kind: 'ds',
    note: 'Dense, 2px corners, Segoe UI, enterprise',
    bg: '#ffffff', surface: '#faf9f8', ink: '#323130', muted: '#605e5c', border: '#edebe9',
    primary: '#0078d4', onPrimary: '#ffffff', accent2: '#a4262c',
    radius: 2, font: '"Segoe UI", "Segoe UI Web (West European)", -apple-system, sans-serif',
    shadow: '0 1.6px 3.6px rgba(0,0,0,.13)', typeScale: [2.5, 1.75, 1, 0.75], space: 4,
    source: 'https://react.fluentui.dev/', license: 'MIT',
  }));

  // Adobe Spectrum
  kits.push(makeKit({
    id: 'spectrum', name: 'Adobe Spectrum', kind: 'ds',
    note: 'Pill controls, airy, Adobe blue',
    bg: '#ffffff', surface: '#f8f8f8', ink: '#222222', muted: '#6e6e6e', border: '#e1e1e1',
    primary: '#3b63fb', onPrimary: '#ffffff', accent2: '#d83790',
    radius: 8, font: '"Adobe Clean", "Source Sans Pro", -apple-system, sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.1)', pill: 1,
    typeScale: [3, 2, 1, 0.75], space: 8,
    source: 'https://spectrum.adobe.com/page/color/', license: 'Apache-2.0',
  }));

  // Atlassian Design System
  kits.push(makeKit({
    id: 'atlassian', name: 'Atlassian', kind: 'ds',
    note: 'Product-dense, 3px corners, Jira blue',
    bg: '#ffffff', surface: '#f4f5f7', ink: '#172b4d', muted: '#6b778c', border: '#dfe1e6',
    primary: '#0052cc', onPrimary: '#ffffff', accent2: '#00a3bf',
    radius: 3, font: SYSTEM, shadow: '0 1px 3px rgba(9,30,66,.08)',
    typeScale: [2.5, 1.75, 0.875, 0.75], space: 8,
    source: 'https://atlassian.design/foundations/color', license: 'Apache-2.0',
  }));

  // Salesforce Lightning
  kits.push(makeKit({
    id: 'salesforce', name: 'Salesforce Lightning', kind: 'ds',
    note: 'CRM-dense, 4px radii, Salesforce blue',
    bg: '#ffffff', surface: '#f3f3f3', ink: '#181818', muted: '#706e6b', border: '#c9c9c9',
    primary: '#0176d3', onPrimary: '#ffffff', accent2: '#fe9339',
    radius: 4, font: '"Salesforce Sans", Arial, sans-serif',
    shadow: '0 2px 2px rgba(0,0,0,.1)', typeScale: [2.5, 1.5, 0.875, 0.75], space: 8,
    source: 'https://www.lightningdesignsystem.com/design-tokens/', license: 'BSD-3-Clause',
  }));

  // GOV.UK
  kits.push(makeKit({
    id: 'govuk', name: 'GOV.UK', kind: 'ds',
    note: 'Square, high-contrast, plain, 2px borders',
    bg: '#ffffff', surface: '#f3f2f1', ink: '#0b0c0c', muted: '#505a5f', border: '#b1b4b6',
    primary: '#1d70b8', onPrimary: '#ffffff', accent2: '#ffdd00',
    radius: 0, font: '"GDS Transport", arial, sans-serif', shadow: 'none',
    borderWidth: 2, typeScale: [3, 1.5, 1.1875, 0.875], space: 5,
    source: 'https://design-system.service.gov.uk/styles/colour/', license: 'MIT',
  }));

  // Ant Design
  kits.push(makeKit({
    id: 'ant-design', name: 'Ant Design', kind: 'ds',
    note: 'Enterprise, 6px radii, vivid daybreak blue',
    bg: '#ffffff', surface: '#fafafa', ink: '#141414', muted: '#8c8c8c', border: '#d9d9d9',
    primary: '#1677ff', onPrimary: '#ffffff', accent2: '#52c41a',
    radius: 6, font: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    shadow: '0 6px 16px rgba(0,0,0,.08)',
    typeScale: [2.375, 1.875, 0.875, 0.75], space: 8,
    source: 'https://ant.design/docs/spec/colors', license: 'MIT',
  }));

  // Bulma
  kits.push(makeKit({
    id: 'bulma', name: 'Bulma', kind: 'ds',
    note: 'Light, friendly, 4px radii, turquoise',
    bg: '#ffffff', surface: '#f5f5f5', ink: '#363636', muted: '#7a7a7a', border: '#dbdbdb',
    primary: '#00d1b2', onPrimary: '#111111', accent2: '#485fc7',
    radius: 4, font: 'BlinkMacSystemFont, -apple-system, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Fira Sans", "Droid Sans", "Helvetica Neue", Helvetica, Arial, sans-serif',
    shadow: '0 2px 3px rgba(10,10,10,.1)',
    typeScale: [3, 1.75, 1, 0.75], space: 4,
    source: 'https://bulma.io/documentation/customize/concepts/', license: 'MIT',
  }));

  // Community themes
  kits.push(makeKit({
    id: 'nord', name: 'Nord', kind: 'ds',
    note: 'Arctic blue-grey, calm, low contrast',
    bg: '#2e3440', surface: '#3b4252', ink: '#eceff4', muted: '#d8dee9', border: '#4c566a',
    primary: '#88c0d0', onPrimary: '#2e3440', accent2: '#b48ead',
    radius: 4, font: '"Inter", system-ui, sans-serif', shadow: '0 2px 8px rgba(0,0,0,.3)',
    typeScale: [2, 1.5, 1, 0.75], space: 4,
    source: 'https://www.nordtheme.com/docs/colors-and-palettes', license: 'MIT',
  }));

  kits.push(makeKit({
    id: 'dracula', name: 'Dracula', kind: 'ds',
    note: 'Purple-dark, vivid accents, rounded',
    bg: '#282a36', surface: '#44475a', ink: '#f8f8f2', muted: '#6272a4', border: '#44475a',
    primary: '#bd93f9', onPrimary: '#282a36', accent2: '#ff79c6',
    radius: 6, font: '"Inter", system-ui, sans-serif', shadow: '0 4px 12px rgba(0,0,0,.35)',
    typeScale: [2, 1.5, 1, 0.75], space: 4,
    source: 'https://draculatheme.com/contribute', license: 'MIT',
  }));

  kits.push(makeKit({
    id: 'solarized-light', name: 'Solarized Light', kind: 'ds',
    note: 'Warm paper, low contrast, monospace',
    bg: '#fdf6e3', surface: '#eee8d5', ink: '#586e75', muted: '#93a1a1', border: '#eee8d5',
    primary: '#268bd2', onPrimary: '#fdf6e3', accent2: '#d33682',
    radius: 3, font: '"Source Code Pro", ui-monospace, monospace', shadow: 'none',
    typeScale: [2, 1.5, 1, 0.75], space: 4,
    source: 'https://ethanschoonover.com/solarized/', license: 'MIT',
  }));

  kits.push(makeKit({
    id: 'solarized-dark', name: 'Solarized Dark', kind: 'ds',
    note: 'Deep teal dark, low contrast, monospace',
    bg: '#002b36', surface: '#073642', ink: '#839496', muted: '#586e75', border: '#073642',
    primary: '#268bd2', onPrimary: '#002b36', accent2: '#b58900',
    radius: 3, font: '"Source Code Pro", ui-monospace, monospace', shadow: 'none',
    typeScale: [2, 1.5, 1, 0.75], space: 4,
    source: 'https://ethanschoonover.com/solarized/', license: 'MIT',
  }));

  kits.push(makeKit({
    id: 'gruvbox', name: 'Gruvbox', kind: 'ds',
    note: 'Retro warm dark, earthy, mono',
    bg: '#282828', surface: '#3c3836', ink: '#ebdbb2', muted: '#928374', border: '#504945',
    primary: '#fabd2f', onPrimary: '#282828', accent2: '#fb4934',
    radius: 4, font: '"IBM Plex Mono", ui-monospace, monospace', shadow: '0 2px 8px rgba(0,0,0,.3)',
    typeScale: [2, 1.5, 1, 0.75], space: 4,
    source: 'https://github.com/morhetz/gruvbox', license: 'MIT',
  }));

  kits.push(makeKit({
    id: 'tokyo-night', name: 'Tokyo Night', kind: 'ds',
    note: 'Neon city dark, blue-violet, mono',
    bg: '#1a1b26', surface: '#24283b', ink: '#c0caf5', muted: '#565f89', border: '#414868',
    primary: '#7aa2f7', onPrimary: '#1a1b26', accent2: '#bb9af7',
    radius: 6, font: '"JetBrains Mono", ui-monospace, monospace', shadow: '0 4px 12px rgba(0,0,0,.4)',
    typeScale: [2, 1.5, 1, 0.75], space: 4,
    source: 'https://github.com/folke/tokyonight.nvim', license: 'MIT',
  }));

  kits.push(makeKit({
    id: 'rose-pine', name: 'Rosé Pine', kind: 'ds',
    note: 'Muted rose light, soft, calm',
    bg: '#faf4ed', surface: '#fffaf3', ink: '#575279', muted: '#9893a5', border: '#f2e9e1',
    primary: '#286983', onPrimary: '#faf4ed', accent2: '#d7827e',
    radius: 6, font: '"Inter", system-ui, sans-serif', shadow: '0 2px 8px rgba(0,0,0,.06)',
    typeScale: [2, 1.5, 1, 0.75], space: 4,
    source: 'https://rosepinetheme.com/palette/', license: 'MIT',
  }));

  kits.push(makeKit({
    id: 'everforest', name: 'Everforest', kind: 'ds',
    note: 'Forest green dark, soft, earthy',
    bg: '#2d353b', surface: '#343f44', ink: '#d3c6aa', muted: '#859289', border: '#475258',
    primary: '#a7c080', onPrimary: '#2d353b', accent2: '#d699b6',
    radius: 4, font: '"IBM Plex Mono", ui-monospace, monospace', shadow: '0 2px 8px rgba(0,0,0,.3)',
    typeScale: [2, 1.5, 1, 0.75], space: 4,
    source: 'https://github.com/sainnhe/everforest', license: 'MIT',
  }));

  kits.push(makeKit({
    id: 'one-dark', name: 'One Dark', kind: 'ds',
    note: 'Atom dark, cool grey, blue accent',
    bg: '#282c34', surface: '#21252b', ink: '#abb2bf', muted: '#5c6370', border: '#3e4451',
    primary: '#61afef', onPrimary: '#282c34', accent2: '#c678dd',
    radius: 4, font: '"Fira Code", ui-monospace, monospace', shadow: '0 2px 8px rgba(0,0,0,.3)',
    typeScale: [2, 1.5, 1, 0.75], space: 4,
    source: 'https://github.com/atom/one-dark-syntax', license: 'MIT',
  }));

  return kits;
}

/* ------------------------------------------------------------------ */
/* brand looks                                                         */
/* ------------------------------------------------------------------ */

const BRANDS = [
  brand('apple', 'Apple', {
    note: 'Airy, SF Pro, 12px radii, soft shadows',
    bg: '#ffffff', surface: '#f5f5f7', ink: '#1d1d1f', muted: '#6e6e73', border: '#d2d2d7',
    primary: '#0071e3', accent2: '#bf4800', radius: 12, borderWidth: 0,
    font: '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',
    shadow: '0 4px 24px rgba(0,0,0,.08)', typeScale: [3.5, 2.5, 1.0625, 0.75],
    tracking: -0.015, space: 8,
    source: 'https://developer.apple.com/design/human-interface-guidelines/color',
  }),
  brand('google', 'Google', {
    note: 'Clean, Google Sans, 8px radii, primary blue',
    bg: '#ffffff', surface: '#f8f9fa', ink: '#202124', muted: '#5f6368', border: '#dadce0',
    primary: '#4285f4', accent2: '#ea4335', radius: 8,
    font: '"Google Sans", "Product Sans", Roboto, Arial, sans-serif',
    shadow: '0 1px 3px rgba(60,64,67,.3)', typeScale: [3, 1.75, 1, 0.75],
    tracking: -0.01, space: 8,
    source: 'https://about.google/brand-resource-center/',
  }),
  brand('microsoft', 'Microsoft', {
    note: 'Segoe, soft depth, 4px corners, Microsoft blue',
    bg: '#ffffff', surface: '#f3f2f1', ink: '#201f1e', muted: '#605e5c', border: '#edebe9',
    primary: '#0078d4', accent2: '#a4262c', radius: 4,
    font: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif',
    shadow: '0 1.6px 3.6px rgba(0,0,0,.13)', typeScale: [2.5, 1.75, 1, 0.75], space: 4,
    source: 'https://fluent2.microsoft.design/',
  }),
  brand('stripe', 'Stripe', {
    note: 'Airy fintech, 8px radii, indigo, soft shadows',
    bg: '#ffffff', surface: '#f6f9fc', ink: '#0a2540', muted: '#425466', border: '#e6ebf1',
    primary: '#635bff', accent2: '#00d4ff', radius: 8, borderWidth: 0,
    font: '"Sohne", "Helvetica Neue", Arial, sans-serif',
    shadow: '0 2px 5px rgba(0,0,0,.08)', typeScale: [3, 1.75, 1, 0.8125],
    tracking: -0.02, space: 8,
    source: 'https://stripe.com/newsroom/brand-assets',
  }),
  brand('vercel', 'Vercel', {
    note: 'Monochrome, crisp, 6px radii, Geist',
    bg: '#ffffff', surface: '#fafafa', ink: '#000000', muted: '#666666', border: '#eaeaea',
    primary: '#000000', accent2: '#0070f3', radius: 6,
    font: '"Geist", "Inter", system-ui, sans-serif',
    shadow: '0 0 0 1px rgba(0,0,0,.08)', typeScale: [3, 1.5, 1, 0.75],
    tracking: -0.04, space: 4,
    source: 'https://vercel.com/geist/colors',
  }),
  brand('linear', 'Linear', {
    note: 'Crisp UI, 8px radii, indigo, subtle',
    bg: '#ffffff', surface: '#f7f8f8', ink: '#282a30', muted: '#6b6f76', border: '#e6e6e6',
    primary: '#5e6ad2', accent2: '#26b5ce', radius: 8,
    font: '"Inter Variable", "Inter", system-ui, sans-serif',
    shadow: '0 1px 2px rgba(0,0,0,.06)', typeScale: [2.5, 1.5, 0.9375, 0.75],
    tracking: -0.02, space: 4,
    source: 'https://linear.app/method',
  }),
  brand('github', 'GitHub', {
    note: 'Dense, 6px corners, GitHub blue, monochrome',
    bg: '#ffffff', surface: '#f6f8fa', ink: '#1f2328', muted: '#59636e', border: '#d1d9e0',
    primary: '#0969da', accent2: '#1a7f37', radius: 6,
    font: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif',
    shadow: '0 1px 0 rgba(31,35,40,.04)', typeScale: [2.5, 1.5, 1, 0.75],
    tracking: -0.01, space: 4,
    source: 'https://primer.style/foundations/color',
  }),
  brand('notion', 'Notion', {
    note: 'Paper-like, 3px corners, warm neutral',
    bg: '#ffffff', surface: '#f7f6f3', ink: '#37352f', muted: '#787774', border: '#e9e9e7',
    primary: '#000000', accent2: '#2383e2', radius: 3,
    font: 'ui-sans-serif, -apple-system, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif',
    shadow: '0 1px 2px rgba(15,15,15,.1)', typeScale: [2.5, 1.5, 1, 0.75],
    tracking: -0.01, space: 4,
    source: 'https://www.notion.com/',
  }),
  brand('figma', 'Figma', {
    note: 'Crisp, 6px radii, Figma orange, flat',
    bg: '#ffffff', surface: '#f5f5f5', ink: '#1e1e1e', muted: '#757575', border: '#e6e6e6',
    primary: '#f24e1e', accent2: '#a259ff', radius: 6, borderWidth: 0,
    font: '"Inter", "Helvetica Neue", Arial, sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.1)', typeScale: [2.5, 1.5, 1, 0.75],
    tracking: -0.01, space: 4,
    source: 'https://www.figma.com/',
  }),
  brand('slack', 'Slack', {
    note: 'Friendly, aubergine, 8px radii, Lato',
    bg: '#ffffff', surface: '#f8f8f8', ink: '#1d1c1d', muted: '#616061', border: '#dddddd',
    primary: '#611f69', accent2: '#36c5f0', radius: 8,
    font: '"Lato", "Helvetica Neue", Helvetica, Arial, sans-serif',
    shadow: '0 1px 3px rgba(0,0,0,.08)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://slack.com/media-kit',
  }),
  brand('spotify', 'Spotify', {
    note: 'Dark, pill buttons, Spotify green',
    bg: '#121212', surface: '#181818', ink: '#ffffff', muted: '#b3b3b3', border: '#282828',
    primary: '#1db954', onPrimary: '#000000', accent2: '#1ed760', radius: 8, borderWidth: 0, pill: 1,
    font: '"Circular Sp", "Circular", Helvetica, Arial, sans-serif',
    shadow: '0 8px 24px rgba(0,0,0,.5)', typeScale: [2.5, 1.5, 1, 0.75],
    tracking: -0.01, space: 8,
    source: 'https://newsroom.spotify.com/',
  }),
  brand('netflix', 'Netflix', {
    note: 'Cinematic dark, red accent, 4px corners',
    bg: '#141414', surface: '#181818', ink: '#ffffff', muted: '#b3b3b3', border: '#2f2f2f',
    primary: '#e50914', accent2: '#f5f5f1', radius: 4, borderWidth: 0,
    font: '"Netflix Sans", "Helvetica Neue", Arial, sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.6)', typeScale: [2.5, 1.5, 1, 0.75],
    uppercase: false, space: 4,
    source: 'https://brand.netflix.com/',
  }),
  brand('airbnb', 'Airbnb', {
    note: 'Airy, 12px radii, coral, rounded',
    bg: '#ffffff', surface: '#f7f7f7', ink: '#222222', muted: '#717171', border: '#dddddd',
    primary: '#ff5a5f', accent2: '#00a699', radius: 12,
    font: '"Cereal", "Circular", -apple-system, sans-serif',
    shadow: '0 6px 16px rgba(0,0,0,.12)', typeScale: [3, 1.75, 1, 0.75],
    tracking: -0.01, space: 8,
    source: 'https://news.airbnb.com/',
  }),
  brand('shopify', 'Shopify', {
    note: 'Commerce, 8px radii, Shopify green',
    bg: '#f6f6f7', surface: '#ffffff', ink: '#1a1a1a', muted: '#6d7175', border: '#dcdcdc',
    primary: '#008060', accent2: '#5c6ac4', radius: 8,
    font: '"Inter", -apple-system, "Segoe UI", sans-serif',
    shadow: '0 1px 3px rgba(0,0,0,.08)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://www.shopify.com/brand-assets',
  }),
  brand('discord', 'Discord', {
    note: 'Dark chat UI, 8px radii, blurple',
    bg: '#313338', surface: '#2b2d31', ink: '#f2f3f5', muted: '#b5bac1', border: '#1e1f22',
    primary: '#5865f2', accent2: '#eb459e', radius: 8, borderWidth: 0,
    font: '"gg sans", "Noto Sans", Helvetica, sans-serif',
    shadow: '0 4px 12px rgba(0,0,0,.3)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://discord.com/branding',
  }),
  brand('twitch', 'Twitch', {
    note: 'Dark, 4px corners, Twitch purple',
    bg: '#0e0e10', surface: '#18181b', ink: '#efeff1', muted: '#adadb8', border: '#2a2a2d',
    primary: '#9146ff', accent2: '#00f0f0', radius: 4, borderWidth: 0,
    font: '"Roobert", "Inter", Helvetica, sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.4)', typeScale: [2.5, 1.5, 1, 0.75],
    uppercase: false, space: 4,
    source: 'https://brand.twitch.tv/',
  }),
  brand('reddit', 'Reddit', {
    note: 'Pill buttons, orange, compact, friendly',
    bg: '#ffffff', surface: '#f6f7f8', ink: '#1a1a1b', muted: '#576f76', border: '#d3d3d3',
    primary: '#ff4500', accent2: '#0079d3', radius: 8, pill: 1,
    font: '"IBM Plex Sans", "Noto Sans", Arial, sans-serif',
    shadow: '0 2px 6px rgba(0,0,0,.1)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://www.redditinc.com/brand',
  }),
  brand('x', 'X', {
    note: 'Monochrome, pill buttons, minimal, dark',
    bg: '#000000', surface: '#16181c', ink: '#e7e9ea', muted: '#71767b', border: '#2f3336',
    primary: '#1d9bf0', accent2: '#71767b', radius: 12, pill: 1,
    font: '"Chirp", "Helvetica Neue", Arial, sans-serif',
    shadow: 'none', typeScale: [2.5, 1.5, 1, 0.75], tracking: -0.02, space: 4,
    source: 'https://x.com/',
  }),
  brand('instagram', 'Instagram', {
    note: 'Gradient brand, 8px radii, clean white',
    bg: '#ffffff', surface: '#fafafa', ink: '#262626', muted: '#8e8e8e', border: '#dbdbdb',
    primary: '#e1306c', accent2: '#405de6', radius: 8,
    font: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.1)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://about.instagram.com/',
  }),
  brand('whatsapp', 'WhatsApp', {
    note: 'Friendly, green, 8px radii, light chat',
    bg: '#ffffff', surface: '#f0f2f5', ink: '#111b21', muted: '#667781', border: '#d1d7db',
    primary: '#25d366', onPrimary: '#111b21', accent2: '#128c7e', radius: 8,
    font: '"Segoe UI", Helvetica, Arial, sans-serif',
    shadow: '0 1px 3px rgba(0,0,0,.1)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://www.facebook.com/brand/resources/whatsapp/whatsapp-brand/',
  }),
  brand('telegram', 'Telegram', {
    note: 'Airy, 8px radii, Telegram blue',
    bg: '#ffffff', surface: '#f4f4f5', ink: '#000000', muted: '#707579', border: '#dadce0',
    primary: '#26a5e4', accent2: '#3390ec', radius: 8,
    font: '"Roboto", -apple-system, "Segoe UI", sans-serif',
    shadow: '0 1px 3px rgba(0,0,0,.1)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://telegram.org/press',
  }),
  brand('coinbase', 'Coinbase', {
    note: 'Pill buttons, Coinbase blue, clean',
    bg: '#ffffff', surface: '#f5f8ff', ink: '#0a0b0d', muted: '#5b616e', border: '#dfe1e6',
    primary: '#0052ff', accent2: '#4c6fff', radius: 8, pill: 1,
    font: '"Coinbase Sans", "Inter", sans-serif',
    shadow: '0 1px 3px rgba(0,0,0,.08)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://www.coinbase.com/press',
  }),
  brand('binance', 'Binance', {
    note: 'Dark trading UI, gold accent, 4px',
    bg: '#181a20', surface: '#1e2329', ink: '#eaecef', muted: '#848e9c', border: '#2b3139',
    primary: '#f0b90b', onPrimary: '#181a20', accent2: '#0ecb81', radius: 4, borderWidth: 0,
    font: '"BinancePlex", "Inter", sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.3)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://www.binance.com/en/brand',
  }),
  brand('wise', 'Wise', {
    note: 'Bright lime, pill buttons, playful',
    bg: '#ffffff', surface: '#f2f5f0', ink: '#163300', muted: '#454745', border: '#d7ded4',
    primary: '#9fe870', onPrimary: '#163300', accent2: '#163300', radius: 16, pill: 1,
    font: '"Inter", "Averta", sans-serif',
    shadow: '0 1px 3px rgba(0,0,0,.1)', typeScale: [3, 1.75, 1, 0.75],
    tracking: -0.02, space: 8,
    source: 'https://wise.com/',
  }),
  brand('revolut', 'Revolut', {
    note: 'Crisp fintech, 12px radii, blue',
    bg: '#ffffff', surface: '#f4f6f8', ink: '#191c1f', muted: '#6b7280', border: '#e2e6ea',
    primary: '#0075eb', accent2: '#191c1f', radius: 12,
    font: '"Aeonik", "Inter", sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.08)', typeScale: [2.5, 1.5, 1, 0.75],
    tracking: -0.01, space: 8,
    source: 'https://www.revolut.com/brand/',
  }),
  brand('monzo', 'Monzo', {
    note: 'Coral, pill buttons, friendly fintech',
    bg: '#ffffff', surface: '#f7f7f7', ink: '#14233c', muted: '#6b7280', border: '#e5e7eb',
    primary: '#ff4f40', accent2: '#14233c', radius: 8, pill: 1,
    font: '"Monzo Sans", "Inter", sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.08)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://monzo.com/',
  }),
  brand('klarna', 'Klarna', {
    note: 'Soft pink, 8px radii, minimal',
    bg: '#ffffff', surface: '#fff7f9', ink: '#17120f', muted: '#6b6b6b', border: '#f0d8de',
    primary: '#ffb3c7', onPrimary: '#17120f', accent2: '#17120f', radius: 8,
    font: '"Klarna Text", "Inter", sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.06)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://www.klarna.com/international/press/',
  }),
  brand('duolingo', 'Duolingo', {
    note: 'Chunky, uppercase, green, playful',
    bg: '#ffffff', surface: '#f7f7f7', ink: '#4b4b4b', muted: '#777777', border: '#e5e5e5',
    primary: '#58cc02', accent2: '#1cb0f6', radius: 12,
    font: '"din-round", "Nunito", sans-serif',
    shadow: '0 4px 0 #58a700', typeScale: [2.5, 1.75, 1, 0.75],
    tracking: 0.03, uppercase: true, space: 8,
    source: 'https://design.duolingo.com/',
  }),
  brand('headspace', 'Headspace', {
    note: 'Warm orange, pill buttons, calm',
    bg: '#ffffff', surface: '#fff8f3', ink: '#2d2d2d', muted: '#6f6f6f', border: '#f0e3d8',
    primary: '#f47d31', accent2: '#2b6cb0', radius: 12, pill: 1,
    font: '"Apercu", "Inter", sans-serif',
    shadow: '0 4px 16px rgba(0,0,0,.08)', typeScale: [2.5, 1.75, 1, 0.75], space: 8,
    source: 'https://www.headspace.com/',
  }),
  brand('calm', 'Calm', {
    note: 'Soft blue, pill buttons, airy, calm',
    bg: '#f7f9fb', surface: '#ffffff', ink: '#1e2a38', muted: '#5b6b7b', border: '#dbe4ec',
    primary: '#2a5c8a', accent2: '#7fb3d5', radius: 12, pill: 1,
    font: '"Avenir Next", "Inter", sans-serif',
    shadow: '0 4px 20px rgba(30,42,56,.08)', typeScale: [2.5, 1.75, 1, 0.75], space: 8,
    source: 'https://www.calm.com/about',
  }),
  brand('strava', 'Strava', {
    note: 'Athletic, 4px corners, Strava orange',
    bg: '#ffffff', surface: '#f7f7f7', ink: '#242428', muted: '#6b6b6b', border: '#e2e2e2',
    primary: '#fc4c02', accent2: '#007cc3', radius: 4,
    font: '"Inter", "Helvetica Neue", sans-serif',
    shadow: '0 1px 3px rgba(0,0,0,.1)', typeScale: [2.5, 1.5, 1, 0.75],
    uppercase: true, space: 4,
    source: 'https://www.strava.com/press',
  }),
  brand('uber', 'Uber', {
    note: 'Monochrome, square, uppercase, dense',
    bg: '#ffffff', surface: '#f6f6f6', ink: '#000000', muted: '#6b6b6b', border: '#e2e2e2',
    primary: '#000000', accent2: '#276ef1', radius: 4,
    font: '"Uber Move", "Uber Move Text", sans-serif',
    shadow: 'none', typeScale: [2.5, 1.5, 1, 0.75],
    tracking: 0.02, uppercase: true, space: 4,
    source: 'https://brand.uber.com/',
  }),
  brand('lyft', 'Lyft', {
    note: 'Pill buttons, Lyft pink, friendly',
    bg: '#ffffff', surface: '#f7f7f7', ink: '#000000', muted: '#6b6b6b', border: '#e2e2e2',
    primary: '#ff00bf', accent2: '#352384', radius: 8, pill: 1,
    font: '"Proxima Nova", "Inter", sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.1)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://www.lyft.com/press',
  }),
  brand('doordash', 'DoorDash', {
    note: 'Bold red, pill buttons, food delivery',
    bg: '#ffffff', surface: '#f7f7f7', ink: '#191919', muted: '#767676', border: '#e2e2e2',
    primary: '#ff3008', accent2: '#191919', radius: 8, pill: 1,
    font: '"TT Norms", "Inter", sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.1)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://about.doordash.com/',
  }),
  brand('booking', 'Booking.com', {
    note: 'Travel blue, 4px corners, dense',
    bg: '#ffffff', surface: '#f5f7fa', ink: '#1a1a1a', muted: '#6b7280', border: '#d9e0e8',
    primary: '#003a9a', accent2: '#febb02', radius: 4,
    font: 'BlinkMacSystemFont, "Segoe UI", Arial, sans-serif',
    shadow: '0 1px 3px rgba(0,0,0,.1)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://www.booking.com/content/about.en-gb.html',
  }),
  brand('ikea', 'IKEA', {
    note: 'Blue and yellow, flat, functional',
    bg: '#ffffff', surface: '#f5f5f5', ink: '#111111', muted: '#666666', border: '#dfdfdf',
    primary: '#0058a3', accent2: '#ffdb00', radius: 4,
    font: '"Noto IKEA", "Noto Sans", sans-serif',
    shadow: 'none', typeScale: [2.5, 1.5, 1, 0.75], uppercase: false, space: 4,
    source: 'https://www.ikea.com/',
  }),
  brand('nike', 'Nike', {
    note: 'Monochrome, uppercase, square, bold',
    bg: '#ffffff', surface: '#f5f5f5', ink: '#111111', muted: '#707072', border: '#e5e5e5',
    primary: '#111111', accent2: '#ff6b00', radius: 0,
    font: '"Helvetica Now", "Helvetica Neue", Arial, sans-serif',
    shadow: 'none', typeScale: [3, 2, 1, 0.75],
    tracking: 0.06, uppercase: true, space: 8,
    source: 'https://about.nike.com/en/newsroom/brand',
  }),
  brand('adidas', 'Adidas', {
    note: 'Monochrome, uppercase, square, sport',
    bg: '#ffffff', surface: '#f5f5f5', ink: '#000000', muted: '#767677', border: '#e5e5e5',
    primary: '#000000', accent2: '#e2001a', radius: 0,
    font: '"adineue PRO", "Helvetica Neue", Arial, sans-serif',
    shadow: 'none', typeScale: [2.5, 1.75, 1, 0.75], uppercase: true, space: 8,
    source: 'https://www.adidas-group.com/',
  }),
  brand('muji', 'Muji', {
    note: 'Muted, square, minimal, warm neutral',
    bg: '#f7f7f5', surface: '#ffffff', ink: '#333333', muted: '#777777', border: '#e0ded8',
    primary: '#7f0019', accent2: '#b08d57', radius: 0,
    font: '"Helvetica Neue", Arial, sans-serif',
    shadow: 'none', typeScale: [2, 1.5, 1, 0.75], space: 8,
    source: 'https://www.muji.us/',
  }),
  brand('uniqlo', 'Uniqlo', {
    note: 'Red, square, minimal, high contrast',
    bg: '#ffffff', surface: '#f7f7f7', ink: '#000000', muted: '#767676', border: '#e5e5e5',
    primary: '#ff0000', accent2: '#000000', radius: 0,
    font: '"Uniqlo Pro", "Helvetica Neue", Arial, sans-serif',
    shadow: 'none', typeScale: [2.5, 1.5, 1, 0.75], uppercase: false, space: 4,
    source: 'https://www.uniqlo.com/',
  }),
  brand('dropbox', 'Dropbox', {
    note: 'Airy, 6px radii, Dropbox blue',
    bg: '#ffffff', surface: '#f7f5f2', ink: '#1e1919', muted: '#736c64', border: '#e3ded8',
    primary: '#0061ff', accent2: '#ff8a00', radius: 6,
    font: '"Sharp Grotesk", "Atlas Grotesk", sans-serif',
    shadow: '0 1px 3px rgba(0,0,0,.1)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://www.dropbox.com/branding',
  }),
  brand('supabase', 'Supabase', {
    note: 'Dark, green accent, 6px radii, dev',
    bg: '#121212', surface: '#1c1c1c', ink: '#ededed', muted: '#a0a0a0', border: '#2e2e2e',
    primary: '#3ecf8e', onPrimary: '#121212', accent2: '#24b47e', radius: 6, borderWidth: 0,
    font: '"Inter", "Helvetica Neue", sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.4)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://supabase.com/brand-assets',
  }),
  brand('firebase', 'Firebase', {
    note: 'Warm amber, 8px radii, Google',
    bg: '#ffffff', surface: '#fff8e1', ink: '#1a1a1a', muted: '#6b6b6b', border: '#f0e0b0',
    primary: '#ffca28', onPrimary: '#1a1a1a', accent2: '#f57c00', radius: 8,
    font: '"Google Sans", "Roboto", sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.1)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://firebase.google.com/',
  }),
  brand('cloudflare', 'Cloudflare', {
    note: 'Orange, 8px radii, technical, clean',
    bg: '#ffffff', surface: '#f7f7f7', ink: '#1d1d1d', muted: '#6b6b6b', border: '#e2e2e2',
    primary: '#f38020', accent2: '#0051c3', radius: 8,
    font: '"Inter", "Open Sans", sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.1)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://www.cloudflare.com/',
  }),
  brand('netlify', 'Netlify', {
    note: 'Teal, 8px radii, dev-friendly',
    bg: '#ffffff', surface: '#f5fbfa', ink: '#0e1e25', muted: '#5b6b70', border: '#d7e8e5',
    primary: '#00c7b7', onPrimary: '#0e1e25', accent2: '#0e1e25', radius: 8,
    font: '"Inter", "Helvetica Neue", sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.08)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://www.netlify.com/press/',
  }),
  brand('framer', 'Framer', {
    note: 'Bold blue, 8px radii, motion-first',
    bg: '#ffffff', surface: '#f5f5f5', ink: '#000000', muted: '#666666', border: '#e5e5e5',
    primary: '#0055ff', accent2: '#ff3366', radius: 8, borderWidth: 0,
    font: '"Inter", "Helvetica Neue", sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.1)', typeScale: [3, 1.75, 1, 0.75],
    tracking: -0.03, space: 4,
    source: 'https://www.framer.com/brand/',
  }),
  brand('webflow', 'Webflow', {
    note: 'Blue, 6px radii, designer-focused',
    bg: '#ffffff', surface: '#f5f8ff', ink: '#1a1a1a', muted: '#6b7280', border: '#dfe6f5',
    primary: '#146ef5', accent2: '#4353ff', radius: 6,
    font: '"Graphik", "Inter", sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.08)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://webflow.com/',
  }),
  brand('squarespace', 'Squarespace', {
    note: 'Monochrome, uppercase, square, editorial',
    bg: '#ffffff', surface: '#f7f7f7', ink: '#000000', muted: '#6b6b6b', border: '#e5e5e5',
    primary: '#000000', accent2: '#666666', radius: 4,
    font: '"Clarkson", "Helvetica Neue", sans-serif',
    shadow: 'none', typeScale: [3, 1.75, 1, 0.75],
    tracking: 0.02, uppercase: true, space: 8,
    source: 'https://www.squarespace.com/brand-guidelines',
  }),
  brand('canva', 'Canva', {
    note: 'Teal, 8px radii, friendly, colorful',
    bg: '#ffffff', surface: '#f5f7f8', ink: '#0d1216', muted: '#5b6770', border: '#dde3e6',
    primary: '#00c4cc', onPrimary: '#0d1216', accent2: '#7d2ae8', radius: 8,
    font: '"Canva Sans", "Inter", sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.1)', typeScale: [3, 1.75, 1, 0.75], space: 4,
    source: 'https://www.canva.dev/',
  }),
  brand('dribbble', 'Dribbble', {
    note: 'Pill buttons, pink, playful, rounded',
    bg: '#ffffff', surface: '#f8f7f4', ink: '#0d0c22', muted: '#6e6d7a', border: '#e7e7e9',
    primary: '#ea4c89', accent2: '#0d0c22', radius: 8, pill: 1,
    font: '"Mona Sans", "Inter", sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.08)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://dribbble.com/',
  }),
  brand('behance', 'Behance', {
    note: 'Blue, 4px corners, portfolio clean',
    bg: '#ffffff', surface: '#f5f7ff', ink: '#000000', muted: '#6b7280', border: '#dfe5f5',
    primary: '#1769ff', accent2: '#000000', radius: 4,
    font: '"Adobe Clean", "Inter", sans-serif',
    shadow: '0 1px 3px rgba(0,0,0,.1)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://www.behance.net/',
  }),
  brand('pinterest', 'Pinterest', {
    note: 'Pill buttons, Pinterest red, visual',
    bg: '#ffffff', surface: '#f7f7f7', ink: '#111111', muted: '#767676', border: '#e2e2e2',
    primary: '#e60023', accent2: '#111111', radius: 8, pill: 1,
    font: '"Helvetica Neue", "Segoe UI", sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.1)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://business.pinterest.com/brand-guidelines/',
  }),
  brand('linkedin', 'LinkedIn', {
    note: 'Professional blue, 4px corners',
    bg: '#ffffff', surface: '#f4f2ee', ink: '#000000', muted: '#666666', border: '#e0dfdc',
    primary: '#0a66c2', accent2: '#000000', radius: 4,
    font: '-apple-system, system-ui, "Segoe UI", Roboto, sans-serif',
    shadow: '0 1px 3px rgba(0,0,0,.1)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://brand.linkedin.com/',
  }),
  brand('youtube', 'YouTube', {
    note: 'Dark, pill buttons, YouTube red',
    bg: '#0f0f0f', surface: '#212121', ink: '#ffffff', muted: '#aaaaaa', border: '#303030',
    primary: '#ff0000', accent2: '#3ea6ff', radius: 8, pill: 1, borderWidth: 0,
    font: '"Roboto", Arial, sans-serif',
    shadow: 'none', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://www.youtube.com/about/brand-resources/',
  }),
  brand('tiktok', 'TikTok', {
    note: 'Dark, cyan-red accents, square, bold',
    bg: '#000000', surface: '#121212', ink: '#ffffff', muted: '#a1a1a1', border: '#2f2f2f',
    primary: '#fe2c55', accent2: '#25f4ee', radius: 4, borderWidth: 0,
    font: '"TikTok Sans", "Proxima Nova", sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.5)', typeScale: [2.5, 1.5, 1, 0.75],
    tracking: -0.02, space: 4,
    source: 'https://newsroom.tiktok.com/',
  }),
  brand('snapchat', 'Snapchat', {
    note: 'Yellow, pill buttons, playful',
    bg: '#ffffff', surface: '#f7f7f7', ink: '#000000', muted: '#6b6b6b', border: '#e5e5e5',
    primary: '#fffc00', onPrimary: '#000000', accent2: '#000000', radius: 8, pill: 1,
    font: '"Avenir Next", "Helvetica Neue", sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.1)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://www.snap.com/',
  }),
  brand('comfyui', 'ComfyUI', {
    note: 'Monochrome, 8px radii, node editor',
    bg: '#ffffff', surface: '#f5f5f5', ink: '#000000', muted: '#666666', border: '#e5e5e5',
    primary: '#000000', accent2: '#4a90d9', radius: 8,
    font: '"Inter", system-ui, sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.1)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://github.com/comfyanonymous/ComfyUI',
  }),
  brand('huggingface', 'Hugging Face', {
    note: 'Yellow, pill buttons, playful ML',
    bg: '#ffffff', surface: '#fffbe6', ink: '#000000', muted: '#6b6b6b', border: '#f0e6b8',
    primary: '#ffd21e', onPrimary: '#000000', accent2: '#ff9d0b', radius: 8, pill: 1,
    font: '"IBM Plex Sans", "Source Sans Pro", sans-serif',
    shadow: '0 2px 8px rgba(0,0,0,.1)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://huggingface.co/brand',
  }),
  brand('openai', 'OpenAI', {
    note: 'Monochrome, 6px radii, minimal, calm',
    bg: '#ffffff', surface: '#f7f7f7', ink: '#000000', muted: '#6b6b6b', border: '#e5e5e5',
    primary: '#000000', accent2: '#10a37f', radius: 6,
    font: '"Sohne", "OpenAI Sans", -apple-system, sans-serif',
    shadow: 'none', typeScale: [2.5, 1.5, 1, 0.75], tracking: -0.01, space: 4,
    source: 'https://openai.com/brand/',
  }),
  brand('anthropic', 'Anthropic', {
    note: 'Warm paper, terracotta, 6px radii',
    bg: '#faf9f5', surface: '#ffffff', ink: '#191919', muted: '#6b6b6b', border: '#e8e6dc',
    primary: '#d97757', accent2: '#191919', radius: 6,
    font: '"Styrene B", "Inter", sans-serif',
    shadow: '0 1px 3px rgba(0,0,0,.06)', typeScale: [2.5, 1.5, 1, 0.75], space: 8,
    source: 'https://www.anthropic.com/',
  }),
  brand('perplexity', 'Perplexity', {
    note: 'Teal, 8px radii, editorial, calm',
    bg: '#fcfcf9', surface: '#ffffff', ink: '#13343b', muted: '#5b6b6e', border: '#e0e5e3',
    primary: '#20808d', accent2: '#13343b', radius: 8,
    font: '"FK Grotesk", "Inter", sans-serif',
    shadow: '0 1px 3px rgba(0,0,0,.06)', typeScale: [2.5, 1.5, 1, 0.75], space: 4,
    source: 'https://www.perplexity.ai/',
  }),
];

/* ------------------------------------------------------------------ */
/* validation + output                                                 */
/* ------------------------------------------------------------------ */

const HEX = /^#[0-9a-f]{6}$/;
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function validate(kits) {
  const ids = new Set();
  const names = new Set();
  for (const k of kits) {
    if (!ID.test(k.id)) throw new Error('bad id: ' + k.id);
    if (ids.has(k.id)) throw new Error('duplicate id: ' + k.id);
    ids.add(k.id);
    if (names.has(k.name)) throw new Error('duplicate name: ' + k.name);
    names.add(k.name);
    if (k.kind !== 'brand' && k.kind !== 'ds') throw new Error('bad kind: ' + k.id);
    if (!k.note || k.note.length > 64) throw new Error('bad note (' + (k.note || '').length + '): ' + k.id);
    for (const key of ['bg', 'surface', 'ink', 'muted', 'border', 'primary', 'onPrimary', 'accent2']) {
      if (!HEX.test(k[key])) throw new Error('bad ' + key + ' in ' + k.id + ': ' + k[key]);
    }
    if (!Array.isArray(k.typeScale) || k.typeScale.length !== 4 || !k.typeScale.every((n) => n > 0)) {
      throw new Error('bad typeScale: ' + k.id);
    }
    if (!/^https:\/\/\S+$/.test(k.source)) throw new Error('bad source: ' + k.id);
    for (const key of ['radius', 'pill', 'borderWidth', 'tracking', 'space']) {
      if (typeof k[key] !== 'number' || !Number.isFinite(k[key])) throw new Error('bad ' + key + ': ' + k.id);
    }
    if (k.pill < 0 || k.pill > 1) throw new Error('bad pill: ' + k.id);
  }
  const ds = kits.filter((k) => k.kind === 'ds').length;
  const brandCount = kits.filter((k) => k.kind === 'brand').length;
  if (kits.length < 200) throw new Error('need >= 200 kits, got ' + kits.length);
  if (ds < 100) throw new Error('need >= 100 ds kits, got ' + ds);
  if (brandCount < 100) throw new Error('need >= 100 brand kits, got ' + brandCount);
  return { ds, brandCount };
}

async function main() {
  const ds = await designSystems();
  const seen = new Set([...ds, ...BRANDS].map((k) => k.id));
  const extra = [...EXTRA_DS, ...EXTRA_BRANDS].filter((k) => {
    if (seen.has(k.id)) {
      console.warn('skip duplicate kit id: ' + k.id);
      return false;
    }
    seen.add(k.id);
    return true;
  });
  const kits = [...ds, ...extra, ...BRANDS];
  const counts = validate(kits);

  const body = kits.map((k) => '  ' + JSON.stringify(k) + ',').join('\n');
  const file =
    '// Generated by scripts/fetch-kits.mjs — do not edit by hand.\n' +
    '// Regenerate: node scripts/fetch-kits.mjs\n' +
    "import type { Kit } from './kits';\n\n" +
    'export const KITS: Kit[] = [\n' + body + '\n];\n';

  await mkdir(path.dirname(OUT), { recursive: true });
  await writeFile(OUT, file);
  console.log('wrote ' + OUT);
  console.log('kits: ' + kits.length + ' (ds ' + counts.ds + ', brand ' + counts.brandCount + ')');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});



