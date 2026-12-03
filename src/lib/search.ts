import { WIDGETS, familyOf } from './registry';
import type { Widget } from './types';

export type Sort = 'relevance' | 'popular' | 'newest' | 'az';
export type Hit = { widget: Widget; score: number; why: string[] };

const hash01 = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 100000) / 100000;
};

/** Stable pseudo-metrics so the feed looks and ranks like a real index. */
export const popularity = (w: Widget) => hash01(w.id);
export const copies = (w: Widget) => Math.round(180 + popularity(w) ** 1.7 * 9400);
export const rating = (w: Widget) => (4 + popularity(w) * 0.95).toFixed(1);
export const addedDaysAgo = (w: Widget) => Math.round(hash01(`${w.id}:added`) * 240) + 2;

export const SORTS: { id: Sort; label: string }[] = [
  { id: 'relevance', label: 'Best match' },
  { id: 'popular', label: 'Most popular' },
  { id: 'newest', label: 'Newest' },
  { id: 'az', label: 'A–Z' },
];

export function rank(query: string, sort: Sort = 'relevance'): Hit[] {
  const q = query.trim().toLowerCase();
  const tokens = q.split(/\s+/).filter(Boolean);

  const hits: Hit[] = [];
  for (const w of WIDGETS) {
    const fam = familyOf(w);
    const name = w.name.toLowerCase();
    const why: string[] = [];
    let score = 0;

    if (!tokens.length) {
      score = popularity(w) * 100;
      why.push('trending');
    } else {
      for (const t of tokens) {
        if (name === q) {
          score += 120;
          why.push('exact name');
        } else if (name.startsWith(t)) {
          score += 54;
          why.push('name starts with the term');
        } else if (name.includes(t)) {
          score += 36;
          why.push('name');
        }
        if (w.tags.some((tag) => tag.toLowerCase() === t)) {
          score += 26;
          why.push(`tagged “${t}”`);
        } else if (w.tags.some((tag) => tag.toLowerCase().includes(t))) {
          score += 13;
        }
        if (fam.name.toLowerCase().includes(t)) {
          score += 16;
          why.push(`family ${fam.name}`);
        }
        if (w.blurb.toLowerCase().includes(t)) score += 7;
      }
      if (!score) continue;
      score += popularity(w) * 22;
      if (!w.deps?.length) {
        score += 4;
        why.push('zero dependencies');
      }
      if (addedDaysAgo(w) < 21) {
        score += 3;
        why.push('added recently');
      }
    }

    hits.push({ widget: w, score, why: [...new Set(why)].slice(0, 3) });
  }

  return hits.sort((a, b) => {
    if (sort === 'popular') return popularity(b.widget) - popularity(a.widget);
    if (sort === 'newest') return addedDaysAgo(a.widget) - addedDaysAgo(b.widget);
    if (sort === 'az') return a.widget.name.localeCompare(b.widget.name);
    return b.score - a.score || a.widget.name.localeCompare(b.widget.name);
  });
}

export const TRENDING = ['glass', 'marquee', 'chart', 'retro', 'toggle', 'pricing', 'particles', 'clock'];
