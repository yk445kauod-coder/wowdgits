import type { Row } from './types';

export type Step = { text: string; done: boolean };

export type Artifacts = {
  steps: Step[];
  files: Array<{ path: string; edits: number }>;
  commands: number;
  failures: number;
  failed: string[];
  lastSay: string;
  plan: string;
  askedForPlan: boolean;
};

const STEP = /^\s*[-*]\s*\[( |x|X)\]\s+(.+)$/;
const PATH = /^[\w./@-]+$|^\//;

const looksLikePath = (detail: string): string => {
  const first = detail.split(/\s+/)[0] ?? '';
  return PATH.test(first) ? first : '';
};

// The artifacts pane is a read of what the run already produced: the plan the
// agent kept, the files it touched, the commands it ran and which of them came
// back non-zero. Nothing here is invented for display.
export const readArtifacts = (rows: Row[]): Artifacts => {
  const steps: Step[] = [];
  const seen = new Set<string>();
  const files = new Map<string, number>();
  let commands = 0;
  let failures = 0;
  const failed: string[] = [];
  let lastSay = '';
  let plan = '';

  for (const row of rows) {
    if (row.type === 'say') {
      lastSay = row.text;
      continue;
    }
    if (row.type !== 'tool') continue;
    const name = row.name.toLowerCase();
    const body = `${row.body}\n${row.output ?? ''}`;

    if (name.includes('tasktracker') || name.includes('task tracker')) {
      let list: Array<Record<string, string>> = [];
      try {
        list = JSON.parse(row.body).task_list ?? [];
      } catch {
        list = [];
      }
      for (const item of list) {
        const text = String(item.title ?? item.content ?? '').trim();
        if (!text || seen.has(text)) continue;
        seen.add(text);
        const state = String(item.status ?? '').toLowerCase();
        steps.push({ text, done: state === 'done' || state === 'completed' });
      }
      for (const line of row.body.split('\n')) {
        const match = line.match(STEP);
        if (!match) continue;
        const text = match[2].trim();
        if (seen.has(text)) continue;
        seen.add(text);
        steps.push({ text, done: match[1].toLowerCase() === 'x' });
      }
      continue;
    }

    if (name.includes('terminal') || name.includes('bash')) {
      commands++;
      if (row.ok === false) {
        failures++;
        failed.push(row.detail || row.name);
      }
      continue;
    }

    if (name.includes('editor') || name.includes('file') || name.includes('write')) {
      let path = '';
      try {
        path = String(JSON.parse(row.body).path ?? '');
      } catch {
        path = looksLikePath(row.detail);
      }
      if (path) files.set(path, (files.get(path) ?? 0) + 1);
    }
  }

  // the plan is the latest answer that reads like one, not an early aside;
  // models open with "Plan:" or a heading about as often as with "1."
  const looksLikePlan = (text: string) =>
    /^\s*(1\.|##|\d\))/.test(text) || /^plan\b/i.test(text.trim()) || /\n\s*1\.\s/.test(text);
  for (let i = rows.length - 1; i >= 0; i--) {
    const row = rows[i];
    if (row.type === 'say' && looksLikePlan(row.text)) {
      plan = row.text;
      break;
    }
  }
  let askedForPlan = false;
  for (let i = rows.length - 1; i >= 0; i--) {
    const row = rows[i];
    if (row.type !== 'prompt') continue;
    askedForPlan = row.mode === 'plan' || /\[mode: plan\]/.test(row.text);
    break;
  }

  return {
    steps,
    files: [...files].map(([path, edits]) => ({ path, edits })).sort((a, b) => b.edits - a.edits),
    commands,
    failures,
    failed,
    lastSay,
    plan,
    askedForPlan
  };
};
