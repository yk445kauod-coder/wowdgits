export type FamilyId =
  | 'glassify'
  | 'classic'
  | 'tricheck'
  | 'generic'
  | 'kinetic'
  | 'motion'
  | 'retro'
  | 'data'
  | 'effects'
  | 'frameworks';

export type Props = Record<string, string | number | boolean>;

export interface Source {
  html: string;
  css: string;
  js?: string;
}

/** A third-party library the widget loads from a CDN. */
export interface Dep {
  name: string;
  url: string;
  kind: 'js' | 'css';
  license: string;
  repo: string;
}

/** Something the widget was adapted from or inspired by. */
export interface Credit {
  name: string;
  url: string;
  license: string;
  note?: string;
}

export type Control =
  | { key: string; label: string; type: 'text' | 'textarea'; value: string; placeholder?: string }
  | { key: string; label: string; type: 'color'; value: string }
  | {
      key: string;
      label: string;
      type: 'range';
      value: number;
      min: number;
      max: number;
      step?: number;
      unit?: string;
    }
  | {
      key: string;
      label: string;
      type: 'select';
      value: string;
      options: { label: string; value: string }[];
    }
  | { key: string; label: string; type: 'toggle'; value: boolean };

export interface Widget {
  id: string;
  name: string;
  family: FamilyId;
  blurb: string;
  tags: string[];
  /** preview height in px */
  height?: number;
  /** stage tone the widget is designed for */
  bg?: 'dark' | 'light';
  /** exact stage colour, overrides bg */
  stage?: string;
  controls?: Control[];
  /** libraries loaded from a CDN before the widget runs */
  deps?: Dep[];
  credits?: Credit[];
  build(p: Props): Source;
}

export interface Family {
  id: FamilyId;
  name: string;
  tagline: string;
  accent: string;
  numeral: string;
}

export const FAMILIES: Family[] = [
  {
    id: 'glassify',
    name: 'Glassify',
    tagline: 'Frosted surfaces, blurred light, depth without weight.',
    accent: '#8fd8ff',
    numeral: '01',
  },
  {
    id: 'classic',
    name: 'Classic',
    tagline: 'Physical controls — bevels, brass, ticking things.',
    accent: '#f0b866',
    numeral: '02',
  },
  {
    id: 'tricheck',
    name: 'Tri-check',
    tagline: 'Three states, one control. On, off, and the honest middle.',
    accent: '#b9a2ff',
    numeral: '03',
  },
  {
    id: 'generic',
    name: 'Generic',
    tagline: 'The quiet workhorses, built properly.',
    accent: '#d8ff4a',
    numeral: '04',
  },
  {
    id: 'kinetic',
    name: 'Kinetic',
    tagline: 'Type that moves, breathes and refuses to sit still.',
    accent: '#ff8a6b',
    numeral: '05',
  },
  {
    id: 'motion',
    name: 'Motion',
    tagline: 'Real timelines, springs and physics — powered by GSAP.',
    accent: '#86efac',
    numeral: '06',
  },
  {
    id: 'retro',
    name: 'Retro',
    tagline: 'Windows 98, pixel for pixel — powered by 98.css.',
    accent: '#c9c9c9',
    numeral: '07',
  },
  {
    id: 'data',
    name: 'Data',
    tagline: 'Charts that ship — powered by Chart.js.',
    accent: '#7dd3fc',
    numeral: '08',
  },
  {
    id: 'effects',
    name: 'Effects',
    tagline: 'Particles and WebGL — powered by tsParticles and three.js.',
    accent: '#f472b6',
    numeral: '09',
  },
  {
    id: 'frameworks',
    name: 'Frameworks',
    tagline: 'Production UI kits — daisyUI, Bootstrap and friends.',
    accent: '#38bdf8',
    numeral: '10',
  },
];
