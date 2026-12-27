// The slash menu. Each entry sets a work mode, writes a prompt into the box,
// moves the interface, or uses a real harness feature (gate, checkpoints).

export type Mode = 'ask' | 'plan' | 'auto';

export type Command = {
  name: string;
  hint: string;
  mode?: Mode;
  text?: string;
  custom?: boolean;
  action?: 'new' | 'stop' | 'diff' | 'files' | 'term' | 'apps' | 'plan' | 'keys' | 'model' | 'skills' | 'runs' | 'facts' | 'undo';
};

export const MODE_LABEL: Record<Mode, string> = {
  ask: 'ask',
  plan: 'plan',
  auto: 'auto'
};

export const MODE_HINT: Record<Mode, string> = {
  ask: 'every action waits for your approval',
  plan: 'read only — come back with a plan',
  auto: 'edit and run without stopping'
};

export const COMMANDS: Command[] = [
  { name: 'plan', hint: 'read only, then a numbered plan', mode: 'plan' },
  { name: 'build', hint: 'leave plan mode and make the change', mode: 'auto' },
  { name: 'ask', hint: 'talk it through before editing', mode: 'ask' },
  { name: 'auto', hint: 'edit and run without stopping', mode: 'auto' },
  {
    name: 'review',
    hint: 'review the working diff for problems',
    text: 'Review the uncommitted changes in this checkout: read `git diff`, look for real defects and risks, and list them by severity. Change nothing.'
  },
  {
    name: 'verify',
    hint: 'build and drive the app, do not trust tests alone',
    text: 'Start the app the way a user would (install what is missing, run the dev or build command), then prove the change works against the running process. Report the exact commands and what came back.'
  },
  {
    name: 'init',
    hint: 'write an AGENTS.md for this repository',
    text: 'Write an AGENTS.md at the repository root with: how to build, test and lint, the layout that matters, and the conventions a newcomer would get wrong. Keep it under 60 lines. Change nothing else.'
  },
  {
    name: 'compact',
    hint: 'summarise the run so far, then continue',
    text: 'Summarise this run in a short checkpoint: what you changed, what is verified, what is open. Then keep working from that summary.'
  },
  {
    name: 'btw',
    hint: 'side question, no edits',
    text: 'Side question — answer from what you already know about this checkout, change nothing: '
  },
  { name: 'recap', hint: 'what happened so far', text: 'Recap this run in three lines: what was asked, what you did, what is left.' },
  { name: 'diff', hint: 'open the changes panel', action: 'diff' },
  { name: 'checkpoints', hint: 'open the rewind history', action: 'diff', },
  { name: 'rewind', hint: 'back to a stored checkpoint', action: 'diff' },
  { name: 'files', hint: 'browse the workspace', action: 'files' },
  { name: 'shell', hint: 'open the sandbox shell', action: 'term' },
  { name: 'apps', hint: 'open the published apps', action: 'apps' },
  { name: 'artifacts', hint: 'plan, steps and touched files', action: 'plan' },
  { name: 'new', hint: 'start a new run', action: 'new' },
  { name: 'runs', hint: 'search past runs', action: 'runs' },
  { name: 'context', hint: 'tokens, cost and where the run stands', action: 'facts' },
  { name: 'model', hint: 'change the model', action: 'model' },
  { name: 'skills', hint: 'what this agent can reach for', action: 'skills' },
  { name: 'stop', hint: 'stop this run', action: 'stop' },
  { name: 'keys', hint: 'keyboard shortcuts', action: 'keys' },
  { name: 'help', hint: 'what the harness can do', action: 'keys' }
];

// only a bare `/word` opens the menu; once there is a space it is prose again.
// commands a repository ships come first: a project that defines `review`
// means its own
export const suggestCommands = (input: string, extra: Command[] = []): Command[] => {
  if (!input.startsWith('/') || /\s/.test(input)) return [];
  const word = input.slice(1).toLowerCase();
  const mine = extra.filter((command) => command.name.startsWith(word));
  const names = new Set(mine.map((command) => command.name));
  const builtin = COMMANDS.filter((command) => !names.has(command.name) && command.name.startsWith(word));
  return [...mine, ...builtin];
};
