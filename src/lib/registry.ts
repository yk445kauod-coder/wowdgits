import { classic } from '../widgets/classic';
import { generic } from '../widgets/generic';
import { glassify } from '../widgets/glassify';
import { kinetic } from '../widgets/kinetic';
import { tricheck } from '../widgets/tricheck';
import { FAMILIES, type Family, type FamilyId, type Widget } from './types';

export const WIDGETS: Widget[] = [...glassify, ...classic, ...tricheck, ...generic, ...kinetic];

export const WIDGET_MAP = new Map(WIDGETS.map((w) => [w.id, w]));

export function familyOf(w: Widget): Family {
  return FAMILIES.find((f) => f.id === w.family) ?? FAMILIES[0];
}

export function countOf(id: FamilyId): number {
  return WIDGETS.filter((w) => w.family === id).length;
}

export function indexOf(w: Widget): number {
  return WIDGETS.indexOf(w) + 1;
}

export function searchWidgets(query: string, family: FamilyId | 'all'): Widget[] {
  const q = query.trim().toLowerCase();
  return WIDGETS.filter((w) => {
    if (family !== 'all' && w.family !== family) return false;
    if (!q) return true;
    const fam = familyOf(w);
    return [w.name, w.blurb, w.id, w.family, fam.name, ...w.tags]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });
}
