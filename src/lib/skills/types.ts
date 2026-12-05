export type Track = 'frontend' | 'uiux' | 'motion';

export interface Skill {
  /** URL slug: /skills/<id> */
  id: string;
  name: string;
  category: string;
  /** The situation that should make an agent load this skill. */
  when: string;
  rules: string[];
  avoid: string[];
  snippet?: string;
  tags: string[];
  track: Track;
}

export const TRACKS: { id: Track; name: string; blurb: string }[] = [
  {
    id: 'frontend',
    name: 'Frontend',
    blurb: 'Layout, CSS, HTML, performance and the browser details that decide whether a page holds up.',
  },
  {
    id: 'uiux',
    name: 'UI / UX',
    blurb: 'Hierarchy, states, forms, navigation, copy and the decisions that make an interface make sense.',
  },
  {
    id: 'motion',
    name: 'Motion',
    blurb: 'Timing, easing, choreography and the discipline that keeps animation from getting in the way.',
  },
];
