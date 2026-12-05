import { SKILLS, SKILL_SOURCES } from './skills.generated';

export interface SkillSource {
  repo: string;
  path: string;
  license: string;
  commit: string;
  url: string;
}

export interface Skill {
  /** Slug taken from the skill's folder name: /skills/<id> */
  id: string;
  /** Frontmatter `name`. */
  name: string;
  /** First `# heading` in the file — the human title. */
  title: string;
  /** Frontmatter `description`: what it does and when to reach for it. */
  description: string;
  category: string;
  /** The upstream SKILL.md body, verbatim. */
  body: string;
  source: SkillSource;
}

export { SKILLS, SKILL_SOURCES };

export const skillById = (id: string) => SKILLS.find((s) => s.id === id);

export const skillsByCategory = (category: string) => SKILLS.filter((s) => s.category === category);

const CATEGORY_BLURBS: Record<string, string> = {
  'Design ops': 'Running design as a function: review, handoff, debt and the paperwork around the work.',
  'Design research': 'Learning from people before drawing: interviews, synthesis, usability and evidence.',
  'Design systems': 'Tokens, components, theming and the rules that keep a system coherent as it grows.',
  'Designer toolkit': 'The everyday craft moves that sit between an idea and a file you can ship.',
  'Interaction design': 'States, feedback, flows and the behaviour that makes an interface feel considered.',
  'Prototyping & testing': 'Turning a sketch into something you can put in front of a person and measure.',
  'UI design': 'Type, colour, layout, imagery and the visual decisions that carry a screen.',
  'UX strategy': 'Framing the problem: positioning, journeys, priorities and what is worth building.',
  'Visual critique': 'Looking at work honestly — what is wrong, why it reads that way, and what to change.',
};

export interface Category {
  id: string;
  name: string;
  blurb: string;
  count: number;
}

export const SKILL_CATEGORIES: Category[] = Array.from(new Set(SKILLS.map((s) => s.category)))
  .sort()
  .map((name) => ({
    id: name,
    name,
    blurb: CATEGORY_BLURBS[name] ?? '',
    count: SKILLS.filter((s) => s.category === name).length,
  }));

/** Ranked search: name and title first, then description, then the body text. */
export function searchSkills(query: string, category: string | 'all' = 'all'): Skill[] {
  const q = query.trim().toLowerCase();
  const pool = category === 'all' ? SKILLS : skillsByCategory(category);
  if (!q) return pool;
  const words = q.split(/\s+/).filter(Boolean);
  return pool
    .map((s) => {
      const head = `${s.name} ${s.title} ${s.category}`.toLowerCase();
      const desc = s.description.toLowerCase();
      const body = s.body.toLowerCase();
      let score = 0;
      for (const w of words) {
        if (head.includes(w)) score += 6;
        if (desc.includes(w)) score += 3;
        if (body.includes(w)) score += 1;
      }
      return { s, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.s);
}

/** The text an agent pastes into a prompt: the upstream file plus its provenance. */
export function skillPrompt(s: Skill): string {
  return `${s.body}\n\n---\nSource: ${s.source.repo}/${s.source.path} (${s.source.license}, ${s.source.commit})\n${s.source.url}\n`;
}
