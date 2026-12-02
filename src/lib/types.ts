export type FamilyId = 'glassify' | 'classic' | 'tricheck' | 'generic' | 'kinetic';

export type Props = Record<string, string | number | boolean>;

export interface Source {
  html: string;
  css: string;
  js?: string;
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
  controls?: Control[];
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
];
