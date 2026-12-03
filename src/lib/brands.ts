import { KITS } from './kits.generated';
import type { Kit } from './kits';
import { kitCss } from './kit-css';

export type BrandKit = Kit;

/** Every kit: company looks and open design systems alike. */
export const BRANDS: Kit[] = KITS;

export const brandById = (id: string) => BRANDS.find((b) => b.id === id);

export function brandCss(b: Kit): string {
  return kitCss(b);
}
