/** One design system: tokens + the shape rules that make it recognisable. */
export type Kit = {
  id: string;
  name: string;
  /** brand = a company's public look; ds = an open design system or theme */
  kind: 'brand' | 'ds';
  note: string;
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  border: string;
  primary: string;
  onPrimary: string;
  accent2: string;
  radius: number;
  font: string;
  shadow: string;
  /** component shape: 0 = square corners everywhere, 1 = pills */
  pill: number;
  /** border weight in px — 0 for borderless systems */
  borderWidth: number;
  /** type scale, rem */
  typeScale: [number, number, number, number];
  /** letter spacing for headings, em */
  tracking: number;
  /** uppercase labels? */
  uppercase: boolean;
  /** spacing unit in px */
  space: number;
  /** how surfaces sit on the page — the biggest tell after radius */
  elevation?: 'flat' | 'soft' | 'hard' | 'bevel' | 'glow';
  /** where the values come from */
  source: string;
  license: string;
};
