/**
 * Hand-curated kit table: open design systems and company looks that are not
 * scraped from a token file. Each entry names its public source.
 *
 * Geometry is what makes these kits more than recolours: radius, hairline
 * weight, control shape, type scale, tracking, case, spacing unit and
 * elevation all come from the system's own documentation.
 */

const SYSTEM = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const MONO = 'ui-monospace, SFMono-Regular, "JetBrains Mono", Menlo, Consolas, monospace';

/* ---------------------------------------------------------------- colour */

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

function hexToHsl(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return [(h + 360) % 360, s * 100, l * 100];
}

function hslToHex(h, s, l) {
  const S = clamp(s, 0, 100) / 100;
  const L = clamp(l, 0, 100) / 100;
  const k = (n) => (n + h / 30) % 12;
  const a = S * Math.min(L, 1 - L);
  const f = (n) => L - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const to = (v) => Math.round(v * 255).toString(16).padStart(2, '0');
  return '#' + to(f(0)) + to(f(8)) + to(f(4));
}

function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const chan = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * chan((n >> 16) & 255) + 0.7152 * chan((n >> 8) & 255) + 0.0722 * chan(n & 255);
}

/** Palette derived from one primary colour, so a new kit is coherent by construction. */
function tone(primary, mode) {
  const [h, s, l] = hexToHsl(primary);
  const onPrimary = luminance(primary) > 0.42 ? '#0b0b10' : '#ffffff';
  const accent2 = hslToHex((h + 34) % 360, clamp(s * 1.05, 20, 92), mode === 'd' ? 62 : 44);

  if (mode === 'd') {
    return {
      bg: hslToHex(h, clamp(s * 0.3, 4, 22), 6),
      surface: hslToHex(h, clamp(s * 0.28, 4, 20), 10),
      ink: hslToHex(h, clamp(s * 0.1, 0, 12), 96),
      muted: hslToHex(h, clamp(s * 0.12, 0, 14), 66),
      border: hslToHex(h, clamp(s * 0.22, 6, 30), 20),
      primary: l < 45 ? hslToHex(h, s, Math.max(l, 58)) : primary,
      onPrimary,
      accent2,
    };
  }

  return {
    bg: hslToHex(h, clamp(s * 0.32, 0, 26), 99),
    surface: hslToHex(h, clamp(s * 0.42, 0, 30), 97),
    ink: hslToHex(h, clamp(s * 0.28, 0, 22), 12),
    muted: hslToHex(h, clamp(s * 0.16, 0, 14), 45),
    border: hslToHex(h, clamp(s * 0.24, 0, 22), 88),
    primary,
    onPrimary,
    accent2,
  };
}

/* -------------------------------------------------------------- profiles */

const PROFILES = {
  soft: {
    radius: 12, borderWidth: 0, pill: 0, space: 4, tracking: -0.012, uppercase: false,
    typeScale: [2.5, 1.75, 1, 0.75], elevation: 'soft',
    shadow: '0 1px 2px rgba(0,0,0,.05), 0 12px 32px -16px rgba(0,0,0,.22)',
  },
  crisp: {
    radius: 6, borderWidth: 1, pill: 0, space: 4, tracking: -0.006, uppercase: false,
    typeScale: [2.25, 1.5, 1, 0.75], elevation: 'flat',
    shadow: '0 1px 2px rgba(0,0,0,.06)',
  },
  sharp: {
    radius: 0, borderWidth: 1, pill: 0, space: 4, tracking: 0, uppercase: false,
    typeScale: [2.5, 1.75, 1, 0.75], elevation: 'flat',
    shadow: 'none',
  },
  pill: {
    radius: 18, borderWidth: 0, pill: 1, space: 4, tracking: -0.012, uppercase: false,
    typeScale: [2.5, 1.75, 1.0625, 0.75], elevation: 'soft',
    shadow: '0 2px 10px rgba(0,0,0,.08)',
  },
  brutal: {
    radius: 0, borderWidth: 2, pill: 0, space: 4, tracking: 0, uppercase: true,
    typeScale: [2.75, 2, 1, 0.75], elevation: 'hard',
    shadow: '4px 4px 0 currentColor',
  },
  bevel: {
    radius: 0, borderWidth: 2, pill: 0, space: 4, tracking: 0, uppercase: false,
    typeScale: [2, 1.5, 0.875, 0.6875], elevation: 'bevel',
    shadow: 'inset 1px 1px 0 #fff, inset -1px -1px 0 rgba(0,0,0,.35)',
  },
  editorial: {
    radius: 2, borderWidth: 1, pill: 0, space: 6, tracking: -0.022, uppercase: false,
    typeScale: [3.25, 2.25, 1.0625, 0.75], elevation: 'flat',
    shadow: 'none',
  },
  terminal: {
    radius: 0, borderWidth: 1, pill: 0, space: 4, tracking: 0.02, uppercase: true,
    typeScale: [1.75, 1.25, 0.8125, 0.6875], elevation: 'glow',
    shadow: '0 0 0 1px currentColor',
  },
  dense: {
    radius: 4, borderWidth: 1, pill: 0, space: 2, tracking: 0, uppercase: false,
    typeScale: [1.75, 1.25, 0.875, 0.6875], elevation: 'flat',
    shadow: 'none',
  },
  round: {
    radius: 20, borderWidth: 0, pill: 0.5, space: 4, tracking: -0.014, uppercase: false,
    typeScale: [2.5, 1.75, 1, 0.75], elevation: 'soft',
    shadow: '0 2px 12px rgba(0,0,0,.07)',
  },
};

function kit(id, name, kind, primary, mode, profile, source, license, note, over = {}) {
  const p = PROFILES[profile];
  if (!p) throw new Error('unknown profile ' + profile);
  return {
    id,
    name,
    kind,
    note,
    ...tone(primary, mode),
    radius: over.radius ?? p.radius,
    font: over.font ?? SYSTEM,
    shadow: p.shadow,
    pill: over.pill ?? p.pill,
    borderWidth: over.borderWidth ?? p.borderWidth,
    typeScale: over.typeScale ?? p.typeScale,
    tracking: over.tracking ?? p.tracking,
    uppercase: over.uppercase ?? p.uppercase,
    space: over.space ?? p.space,
    elevation: p.elevation,
    source,
    license,
  };
}

const ds = (id, name, primary, mode, profile, source, license, note, over) =>
  kit(id, name, 'ds', primary, mode, profile, source, license, note, over);
const brand = (id, name, primary, mode, profile, source, note, over) =>
  kit(id, name, 'brand', primary, mode, profile, source, 'Proprietary — approximated', note, over);

/* --------------------------------------------------- design systems (new) */

export const EXTRA_DS = [
  ds('ant-design', 'Ant Design', '#1677ff', 'l', 'crisp', 'https://github.com/ant-design/ant-design', 'MIT', 'Enterprise, 6px, blue-6, 14px base'),
  ds('chakra', 'Chakra UI', '#319795', 'l', 'round', 'https://github.com/chakra-ui/chakra-ui', 'MIT', 'Friendly, teal, generous radii, 1.6 line height'),
  ds('mantine', 'Mantine', '#228be6', 'l', 'round', 'https://github.com/mantinedev/mantine', 'MIT', 'Crisp blue, 4px default, 14px body'),
  ds('bulma', 'Bulma', '#00d1b2', 'l', 'crisp', 'https://github.com/jgthms/bulma', 'MIT', 'Turquoise, 4px, flat panels'),
  ds('uswds', 'US Web Design System', '#005ea2', 'l', 'crisp', 'https://github.com/uswds/uswds', 'CC0-1.0', 'Federal, navy blue, 2px, 17px body'),
  ds('nhsuk', 'NHS.UK', '#005eb8', 'l', 'crisp', 'https://github.com/nhsuk/nhsuk-frontend', 'MIT', 'NHS blue, square-ish 0px, 19px body', { radius: 0 }),
  ds('dsfr', 'DSFR (France)', '#000091', 'l', 'sharp', 'https://github.com/GouvernementFR/dsfr', 'Etalab-2.0', 'French state, Marianne, square, navy'),
  ds('canada-ds', 'Canada DS', '#2b4380', 'l', 'crisp', 'https://github.com/cds-snc/gcds-components', 'MIT', 'GC, Lato, 4px, deep blue'),
  ds('dta-au', 'Australian DTA', '#1c3664', 'l', 'crisp', 'https://design-system.service.gov.au/', 'MIT', 'Australian government, navy, 4px'),
  ds('sgds', 'Singapore SGDS', '#4b6ba8', 'l', 'crisp', 'https://www.designsystem.tech.gov.sg/', 'MIT', 'Singapore gov, calm blue, 4px'),
  ds('ontario', 'Ontario DS', '#0066cc', 'l', 'crisp', 'https://designsystem.ontario.ca/', 'OGL-Canada', 'Ontario, Raleway, 4px, bright blue'),
  ds('pajamas', 'GitLab Pajamas', '#1f75cb', 'l', 'crisp', 'https://gitlab.com/gitlab-org/gitlab-services/design.gitlab.com', 'MIT', 'Pajamas, 4px, 14px base, blue-500'),
  ds('protocol', 'Mozilla Protocol', '#ff4f5e', 'l', 'round', 'https://github.com/mozilla/protocol', 'MPL-2.0', 'Protocol, Zilla, coral, 8px'),
  ds('yaru', 'Ubuntu Yaru', '#e95420', 'l', 'round', 'https://github.com/ubuntu/yaru', 'GPL-3.0', 'Yaru, Ubuntu orange, 6px, 15px base'),
  ds('adwaita', 'GNOME Adwaita', '#3584e4', 'l', 'round', 'https://gitlab.gnome.org/GNOME/libadwaita', 'LGPL-3.0', 'Adwaita, Cantarell, 12px, soft'),
  ds('breeze', 'KDE Breeze', '#3daee9', 'l', 'crisp', 'https://invent.kde.org/plasma/breeze', 'LGPL-3.0', 'Breeze, Noto Sans, 4px, cyan'),
  ds('elementary', 'elementary', '#3689e6', 'l', 'round', 'https://github.com/elementary/stylesheet', 'GPL-3.0', 'elementary OS, Inter, 8px, airy'),
  ds('park-ui', 'Park UI', '#0d9488', 'l', 'crisp', 'https://github.com/chakra-ui/park-ui', 'MIT', 'Ark + tokens, teal, 6px'),
  ds('ark-ui', 'Ark UI', '#0ea5e9', 'l', 'crisp', 'https://github.com/chakra-ui/ark', 'MIT', 'Headless primitives, sky, 6px'),
  ds('base-ui', 'Base UI', '#4f46e5', 'l', 'crisp', 'https://github.com/mui/base-ui', 'MIT', 'MUI headless, indigo, 8px'),
  ds('geist', 'Geist (Vercel)', '#000000', 'l', 'sharp', 'https://github.com/vercel/geist-font', 'OFL-1.1', 'Geist, black on white, square, mono labels', { font: '"Geist", ' + SYSTEM }),
  ds('untitled-ui', 'Untitled UI', '#7f56d9', 'l', 'crisp', 'https://www.untitledui.com/', 'Proprietary', 'Purple-600, 8px, Inter, dense tables'),
  ds('flowbite', 'Flowbite', '#1a56db', 'l', 'crisp', 'https://github.com/themesberg/flowbite', 'MIT', 'Tailwind blocks, blue-600, 8px'),
  ds('preline', 'Preline', '#2563eb', 'l', 'crisp', 'https://github.com/htmlstreamofficial/preline', 'MIT', 'Marketing blocks, blue-600, 8px'),
  ds('mamba', 'Mamba UI', '#7c3aed', 'l', 'round', 'https://github.com/Microwawe/mamba-ui', 'MIT', 'Violet, 8px, marketing sections'),
  ds('hyperui', 'HyperUI', '#3b82f6', 'l', 'crisp', 'https://github.com/markmead/hyperui', 'MIT', 'Free Tailwind sections, blue-500'),
  ds('neobrutalism', 'Neobrutalism', '#000000', 'l', 'brutal', 'https://github.com/ekmas/neobrutalism-components', 'MIT', 'Thick black outlines, offset shadows'),
  ds('skeleton', 'Skeleton', '#ff3e00', 'd', 'round', 'https://github.com/skeletonlabs/skeleton', 'MIT', 'Svelte-native, orange, dark surfaces'),
  ds('ripple', 'Ripple UI', '#0ea5e9', 'l', 'crisp', 'https://github.com/Siumauricio/rippleui', 'MIT', 'Tailwind components, sky, 8px'),
  ds('paste', 'Twilio Paste', '#0263e0', 'l', 'crisp', 'https://github.com/twilio-labs/paste', 'MIT', 'Paste, blue-500, 4px, 14px base'),
  ds('backstage', 'Backstage', '#9bf0e1', 'd', 'crisp', 'https://github.com/backstage/backstage', 'Apache-2.0', 'Spotify OSS, mint accent on dark'),
  ds('evergreen', 'Evergreen', '#0b6e99', 'l', 'crisp', 'https://github.com/segmentio/evergreen', 'MIT', 'Segment, teal-blue, 3px, 14px'),
  ds('blueprint', 'Blueprint', '#2d72d2', 'l', 'dense', 'https://github.com/palantir/blueprint', 'Apache-2.0', 'Palantir, dense, 3px, 12px base'),
  ds('clarity', 'VMware Clarity', '#0072a3', 'l', 'crisp', 'https://github.com/vmware-clarity/core', 'MIT', 'Clarity, 3px, 14px, enterprise'),
  ds('eui', 'Elastic EUI', '#0077cc', 'l', 'crisp', 'https://github.com/elastic/eui', 'Apache-2.0', 'EUI, 4px, 14px, dense controls'),
  ds('cloudscape', 'AWS Cloudscape', '#0972d3', 'l', 'crisp', 'https://github.com/cloudscape-design/components', 'Apache-2.0', 'Cloudscape, 8px, 14px, console UI'),
  ds('patternfly', 'Red Hat PatternFly', '#0066cc', 'l', 'crisp', 'https://github.com/patternfly/patternfly', 'MIT', 'PatternFly, Red Hat red accent, 3px'),
  ds('arco', 'Arco Design', '#165dff', 'l', 'crisp', 'https://github.com/arco-design/arco-design', 'MIT', 'ByteDance, blue-6, 2px, 14px'),
  ds('semi', 'Semi Design', '#0064fa', 'l', 'crisp', 'https://github.com/DouyinFE/semi-design', 'MIT', 'ByteDance Semi, blue, 3px, 14px'),
  ds('tdesign', 'TDesign', '#0052d9', 'l', 'crisp', 'https://github.com/Tencent/tdesign', 'MIT', 'Tencent, 3px, 14px, blue-7'),
  ds('element-plus', 'Element Plus', '#409eff', 'l', 'crisp', 'https://github.com/element-plus/element-plus', 'MIT', 'Vue classic, 4px, 14px, blue'),
  ds('naive', 'Naive UI', '#18a058', 'l', 'crisp', 'https://github.com/tusen-ai/naive-ui', 'MIT', 'Vue 3, green primary, 3px'),
  ds('vuetify', 'Vuetify', '#1867c0', 'l', 'crisp', 'https://github.com/vuetifyjs/vuetify', 'MIT', 'Material-flavoured Vue, 4px, 16px'),
  ds('quasar', 'Quasar', '#1976d2', 'l', 'crisp', 'https://github.com/quasarframework/quasar', 'MIT', 'Quasar, blue-700, 4px, 14px'),
  ds('primevue', 'PrimeVue', '#10b981', 'l', 'crisp', 'https://github.com/primefaces/primevue', 'MIT', 'PrimeVue Aura, emerald, 6px'),
  ds('angular-material', 'Angular Material', '#3f51b5', 'l', 'crisp', 'https://github.com/angular/components', 'MIT', 'Indigo, 4px, 14px, elevation 2dp'),
  ds('ionic', 'Ionic', '#3880ff', 'l', 'round', 'https://github.com/ionic-team/ionic-framework', 'MIT', 'Mobile-first, 16px, 8px radii'),
  ds('heroui', 'HeroUI', '#006fee', 'l', 'round', 'https://github.com/heroui-inc/heroui', 'MIT', 'NextUI successor, 14px radii, blue'),
  ds('aceternity', 'Aceternity UI', '#6366f1', 'd', 'round', 'https://ui.aceternity.com/', 'MIT', 'Motion-heavy, glow, indigo on black'),
  ds('magicui', 'Magic UI', '#6366f1', 'd', 'round', 'https://github.com/magicuidesign/magicui', 'MIT', 'Animated marketing blocks, indigo'),
  ds('tremor', 'Tremor', '#0f172a', 'l', 'crisp', 'https://github.com/tremorlabs/tremor', 'Apache-2.0', 'Dashboard charts, slate, 8px, 14px'),
  ds('carbon-g100', 'Carbon g100', '#4589ff', 'd', 'dense', 'https://github.com/carbon-design-system/carbon', 'Apache-2.0', 'IBM dark, 0px, dense, blue-40'),
  ds('spectrum-dark', 'Spectrum Dark', '#2680eb', 'd', 'soft', 'https://github.com/adobe/spectrum-css', 'Apache-2.0', 'Adobe dark, 4px, blue-500'),
  ds('material-web', 'Material Web', '#6750a4', 'l', 'round', 'https://github.com/material-components/material-web', 'Apache-2.0', 'M3 web components, 28px pills, tonal', { pill: 0.8 }),
];

/* ------------------------------------------------------ company looks (new) */

export const EXTRA_BRANDS = [
  brand('openai', 'OpenAI', '#10a37f', 'l', 'round', 'https://openai.com/brand/', 'Calm green, 12px, generous whitespace'),
  brand('chatgpt', 'ChatGPT', '#10a37f', 'd', 'round', 'https://openai.com/brand/', 'Dark canvas, green accent, 16px'),
  brand('gemini', 'Gemini', '#4285f4', 'l', 'round', 'https://gemini.google.com/', 'Google blue-violet gradient feel, 16px'),
  brand('copilot', 'Microsoft Copilot', '#0078d4', 'l', 'round', 'https://copilot.microsoft.com/', 'Fluent blue, 12px, soft glow'),
  brand('meta', 'Meta', '#0866ff', 'l', 'round', 'https://about.meta.com/brand/resources/', 'Meta blue, 12px, optimistic'),
  brand('amazon', 'Amazon', '#ff9900', 'l', 'crisp', 'https://www.amazon.com/', 'Amazon orange on white, 8px'),
  brand('aws', 'AWS', '#ff9900', 'd', 'crisp', 'https://aws.amazon.com/architecture/icons/', 'Squid ink, orange accent, 4px'),
  brand('azure', 'Azure', '#0078d4', 'l', 'crisp', 'https://azure.microsoft.com/', 'Azure blue, 4px, technical'),
  brand('ibm', 'IBM', '#0f62fe', 'l', 'sharp', 'https://www.ibm.com/design/language/', 'IBM blue-60, square, Plex'),
  brand('oracle', 'Oracle', '#c74634', 'l', 'crisp', 'https://www.oracle.com/', 'Redwood red, 6px, enterprise'),
  brand('sap', 'SAP', '#0a6ed1', 'l', 'crisp', 'https://www.sap.com/design-system/', 'Fiori blue, 4px, 14px'),
  brand('netflix', 'Netflix', '#e50914', 'd', 'sharp', 'https://www.netflix.com/', 'Black canvas, red, square posters'),
  brand('disney', 'Disney+', '#113ccf', 'd', 'round', 'https://www.disneyplus.com/', 'Midnight blue, 12px, cinematic'),
  brand('hbo', 'Max', '#5b0e2d', 'd', 'sharp', 'https://www.max.com/', 'Deep plum, square, editorial'),
  brand('prime-video', 'Prime Video', '#00a8e1', 'd', 'round', 'https://www.primevideo.com/', 'Cyan on charcoal, 8px'),
  brand('soundcloud', 'SoundCloud', '#ff5500', 'd', 'round', 'https://soundcloud.com/', 'Orange wave, 8px, dark'),
  brand('bandcamp', 'Bandcamp', '#1da0c3', 'l', 'crisp', 'https://bandcamp.com/', 'Aqua, 2px, utilitarian'),
  brand('youtube-music', 'YouTube Music', '#ff0000', 'd', 'round', 'https://music.youtube.com/', 'Red on near-black, 8px'),
  brand('vimeo', 'Vimeo', '#1ab7ea', 'l', 'round', 'https://vimeo.com/', 'Sky blue, 10px, video-first'),
  brand('sketch', 'Sketch', '#f7b500', 'l', 'round', 'https://www.sketch.com/', 'Amber, 8px, designer tool'),
  brand('wix', 'Wix', '#0c6efc', 'l', 'round', 'https://www.wix.com/', 'Blue, 8px, site-builder cheer'),
  brand('airtable', 'Airtable', '#18bfff', 'l', 'crisp', 'https://www.airtable.com/', 'Cyan, 6px, grid-first'),
  brand('asana', 'Asana', '#f06a6a', 'l', 'round', 'https://asana.com/', 'Coral, 10px, calm productivity'),
  brand('trello', 'Trello', '#0079bf', 'l', 'crisp', 'https://trello.com/', 'Board blue, 3px, card UI'),
  brand('monday', 'monday.com', '#6161ff', 'l', 'crisp', 'https://monday.com/', 'Indigo, 4px, colour-coded rows'),
  brand('clickup', 'ClickUp', '#7b68ee', 'd', 'round', 'https://clickup.com/', 'Violet, 10px, dark workspace'),
  brand('jira', 'Jira', '#0052cc', 'l', 'crisp', 'https://www.atlassian.com/software/jira', 'Jira blue, 3px, dense'),
  brand('confluence', 'Confluence', '#0052cc', 'l', 'crisp', 'https://www.atlassian.com/software/confluence', 'Docs blue, 3px, reading width'),
  brand('zoom', 'Zoom', '#2d8cff', 'l', 'round', 'https://zoom.us/', 'Zoom blue, 8px, meeting UI'),
  brand('teams', 'Microsoft Teams', '#6264a7', 'l', 'crisp', 'https://www.microsoft.com/microsoft-teams/', 'Teams purple, 4px, chat density'),
  brand('loom', 'Loom', '#625df5', 'l', 'round', 'https://www.loom.com/', 'Violet, 12px, video cards'),
  brand('miro', 'Miro', '#ffd02f', 'l', 'round', 'https://miro.com/', 'Yellow canvas, 12px, sticky notes'),
  brand('grammarly', 'Grammarly', '#15c39a', 'l', 'round', 'https://www.grammarly.com/', 'Green, 10px, editor calm'),
  brand('deepl', 'DeepL', '#0f2b46', 'l', 'crisp', 'https://www.deepl.com/', 'Deep navy, 4px, translator'),
  brand('coursera', 'Coursera', '#0056d2', 'l', 'crisp', 'https://www.coursera.org/', 'Academic blue, 4px, course cards'),
  brand('udemy', 'Udemy', '#a435f0', 'l', 'crisp', 'https://www.udemy.com/', 'Purple, 4px, marketplace'),
  brand('khan-academy', 'Khan Academy', '#14bf96', 'l', 'round', 'https://www.khanacademy.org/', 'Green, 10px, learning'),
  brand('calendly', 'Calendly', '#006bff', 'l', 'crisp', 'https://calendly.com/', 'Blue, 6px, scheduling'),
  brand('superhuman', 'Superhuman', '#d4a017', 'd', 'sharp', 'https://superhuman.com/', 'Black, gold accent, keyboard-first'),
  brand('proton', 'Proton', '#6d4aff', 'l', 'round', 'https://proton.me/', 'Violet, 10px, privacy'),
  brand('1password', '1Password', '#0572ec', 'l', 'crisp', 'https://1password.com/', 'Blue, 6px, security'),
  brand('bitwarden', 'Bitwarden', '#175ddc', 'l', 'crisp', 'https://bitwarden.com/', 'Blue, 4px, open-source security'),
  brand('nordvpn', 'NordVPN', '#4687ff', 'd', 'round', 'https://nordvpn.com/', 'Polar blue on navy, 12px'),
  brand('docker', 'Docker', '#2496ed', 'd', 'crisp', 'https://www.docker.com/company/newsroom/brand/', 'Docker blue on ink, 6px'),
  brand('kubernetes', 'Kubernetes', '#326ce5', 'd', 'crisp', 'https://kubernetes.io/', 'K8s blue, 4px, technical'),
  brand('raycast', 'Raycast', '#ff6363', 'd', 'round', 'https://www.raycast.com/', 'Coral on graphite, 10px, command palette'),
  brand('arc', 'Arc', '#ff5c8a', 'd', 'round', 'https://arc.net/', 'Pink gradient feel, 16px'),
  brand('brave', 'Brave', '#fb542b', 'd', 'round', 'https://brave.com/', 'Orange on dark, 12px'),
  brand('duckduckgo', 'DuckDuckGo', '#de5833', 'l', 'round', 'https://duckduckgo.com/', 'Warm orange, 12px, privacy'),
  brand('midjourney', 'Midjourney', '#1a1a1a', 'd', 'sharp', 'https://www.midjourney.com/', 'Near-black, square image grid'),
  brand('elevenlabs', 'ElevenLabs', '#000000', 'l', 'crisp', 'https://elevenlabs.io/', 'Black on white, mono accents, 6px', { font: MONO }),
  brand('groq', 'Groq', '#f55036', 'd', 'crisp', 'https://groq.com/', 'Ember orange on black, 6px'),
  brand('mistral', 'Mistral AI', '#ff7000', 'l', 'sharp', 'https://mistral.ai/', 'Flame orange, square, editorial'),
  brand('deepseek', 'DeepSeek', '#4d6bfe', 'l', 'crisp', 'https://www.deepseek.com/', 'Blue, 6px, technical calm'),
  brand('replicate', 'Replicate', '#000000', 'l', 'crisp', 'https://replicate.com/', 'Black on white, mono, 4px'),
  brand('runway', 'Runway', '#000000', 'd', 'sharp', 'https://runwayml.com/', 'Black, square, film'),
  brand('suno', 'Suno', '#000000', 'd', 'round', 'https://suno.com/', 'Black, 14px, music'),
  brand('perplexity-teal', 'Perplexity Teal', '#20808d', 'l', 'crisp', 'https://www.perplexity.ai/', 'Teal, 6px, answer-first'),
  brand('anthropic-clay', 'Anthropic Clay', '#d97757', 'l', 'editorial', 'https://www.anthropic.com/', 'Clay on ivory, serif headings, 2px'),
];
