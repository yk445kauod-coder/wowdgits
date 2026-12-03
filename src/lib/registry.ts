import { batch } from '../widgets/batch';
import { batch2 } from '../widgets/batch2';
import { batch3 } from '../widgets/batch3';
import { batch4 } from '../widgets/batch4';
import { batch5 } from '../widgets/batch5';
import { batch6 } from '../widgets/batch6';
import { classic } from '../widgets/classic';
import { data } from '../widgets/data';
import { effects } from '../widgets/effects';
import { frameworks } from '../widgets/frameworks';
import { generic } from '../widgets/generic';
import { glassify } from '../widgets/glassify';
import { kinetic } from '../widgets/kinetic';
import { motion } from '../widgets/motion';
import { retro } from '../widgets/retro';
import { tricheck } from '../widgets/tricheck';
import type { Credit, Dep, Family, FamilyId, Widget } from './types';
import { FAMILIES } from './types';

export const WIDGETS: Widget[] = [
  ...glassify,
  ...classic,
  ...tricheck,
  ...generic,
  ...kinetic,
  ...motion,
  ...retro,
  ...data,
  ...effects,
  ...frameworks,
  ...batch,
  ...batch2,
  ...batch3,
  ...batch4,
  ...batch5,
  ...batch6,
];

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
    const libs = (w.deps ?? []).map((d) => d.name).join(' ');
    return [w.name, w.blurb, w.id, w.family, fam.name, libs, ...w.tags]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });
}

export interface LibraryUse {
  dep: Dep;
  widgets: Widget[];
}

export function librariesUsed(): LibraryUse[] {
  const map = new Map<string, LibraryUse>();
  for (const w of WIDGETS) {
    for (const dep of w.deps ?? []) {
      const entry = map.get(dep.url) ?? { dep, widgets: [] };
      if (!entry.widgets.includes(w)) entry.widgets.push(w);
      map.set(dep.url, entry);
    }
  }
  return [...map.values()].sort((a, b) => b.widgets.length - a.widgets.length);
}

export interface CreditUse {
  credit: Credit;
  widgets: Widget[];
}

export function creditsUsed(): CreditUse[] {
  const map = new Map<string, CreditUse>();
  for (const w of WIDGETS) {
    for (const c of w.credits ?? []) {
      const entry = map.get(c.url) ?? { credit: c, widgets: [] };
      if (!entry.widgets.includes(w)) entry.widgets.push(w);
      map.set(c.url, entry);
    }
  }
  return [...map.values()];
}

export const LIBRARY_COUNT = librariesUsed().length;
