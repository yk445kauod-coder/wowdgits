import type { Skill, Track } from './types';
import { FRONTEND } from './frontend';
import { UIUX } from './uiux';
import { MOTION } from './motion';

export type { Skill, Track } from './types';
export { TRACKS } from './types';

export const SKILLS: Skill[] = [
  ...FRONTEND.map((s) => ({ ...s, track: 'frontend' as Track })),
  ...UIUX.map((s) => ({ ...s, track: 'uiux' as Track })),
  ...MOTION.map((s) => ({ ...s, track: 'motion' as Track })),
];

export const skillById = (id: string) => SKILLS.find((s) => s.id === id);

export const skillsByTrack = (track: Track) => SKILLS.filter((s) => s.track === track);

export const SKILL_CATEGORIES = Array.from(new Set(SKILLS.map((s) => s.category))).sort();

/** Ranked search: id/name hits first, then tags, then body text. */
export function searchSkills(query: string, track?: Track | 'all'): Skill[] {
  const q = query.trim().toLowerCase();
  const pool = track && track !== 'all' ? skillsByTrack(track) : SKILLS;
  if (!q) return pool;
  const words = q.split(/\s+/);
  return pool
    .map((s) => {
      const name = `${s.name} ${s.id} ${s.category}`.toLowerCase();
      const tags = s.tags.join(' ').toLowerCase();
      const body = `${s.when} ${s.rules.join(' ')} ${s.avoid.join(' ')}`.toLowerCase();
      let score = 0;
      for (const w of words) {
        if (name.includes(w)) score += 6;
        if (tags.includes(w)) score += 3;
        if (body.includes(w)) score += 1;
      }
      return { s, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.s);
}

/** The text an agent pastes into a system prompt. */
export function skillPrompt(s: Skill): string {
  const lines = [
    `# ${s.name}`,
    '',
    `Use when: ${s.when}`,
    '',
    '## Rules',
    ...s.rules.map((r) => `- ${r}`),
    '',
    '## Avoid',
    ...s.avoid.map((a) => `- ${a}`),
  ];
  if (s.snippet) lines.push('', '## Example', '```', s.snippet, '```');
  lines.push('', `Tags: ${s.tags.join(', ')}`);
  return lines.join('\n');
}
