import { pretty, textOf, tidy } from './format';
import type { RawEvent, Row } from './types';

const NUDGE = /did not include a function call|continue|keep going/i;

const actionDetail = (action: Record<string, unknown>): string => {
  const pick = action.command ?? action.path ?? action.query ?? action.url ?? action.message ?? action.thought ?? '';
  const raw = Array.isArray(pick) ? pick.join(' ') : String(pick);
  return raw.replace(/\s+/g, ' ').trim();
};

const observationText = (observation: Record<string, unknown>): string => {
  const value = observation.content ?? observation.text ?? observation.output ?? '';
  const text = textOf(value);
  return text || (typeof value === 'string' ? value : pretty(observation));
};

const toolName = (event: RawEvent): string =>
  String(event.action?.kind ?? event.tool_name ?? 'action').replace(/Action$/, '');

const actionRow = (event: RawEvent): Row | null => {
  const action = event.action;
  if (!action) return null;
  const id = String(event.id ?? `${event.kind}-${event.timestamp ?? Math.random()}`);
  const name = toolName(event);
  // the finish message is the agent talking, not another box to read
  if (name.toLowerCase() === 'finish') {
    const text = textOf(action.message);
    return text ? { type: 'say', id, at: event.timestamp, text } : null;
  }
  const summary = typeof event.summary === 'string' ? event.summary.trim() : '';
  return {
    type: 'tool',
    id,
    at: event.timestamp,
    name,
    detail: actionDetail(action),
    body: pretty(action),
    ok: null,
    actionId: id,
    ...(summary ? { summary } : {})
  };
};

// observations belong to the call that caused them; pairing them here is what
// turns a wall of boxes into one line of work with its output behind it
const flat = (text: string) => text.replace(/\s+/g, ' ').trim();

export const toRows = (events: RawEvent[]): Row[] => {
  const rows: Row[] = [];
  const calls = new Map<string, Extract<Row, { type: 'tool' }>>();
  const finishes = new Set<string>();
  // the same sentence arrives as a finish action, an assistant message and an
  // observation; a person should read it once
  let lastSay = '';
  const say = (row: Extract<Row, { type: 'say' }>): void => {
    const text = flat(row.text);
    if (!text || text === lastSay) return;
    lastSay = text;
    rows.push(row);
  };
  for (const event of events) {
    if (event.kind === 'ActionEvent') {
      // a finish carries the answer as its message; its observation is the same
      // words again, so remember it and drop the echo
      if (event.id && /finish/i.test(String(event.action?.kind ?? ''))) finishes.add(String(event.id));
      const row = actionRow(event);
      if (!row) continue;
      // the model writes what it is about to do in ``thought``; showing it is
      // what makes the run read as a conversation instead of a command log
      const thought = textOf(event.thought);
      if (thought) say({ type: 'say', id: `${row.id}-thought`, at: event.timestamp, text: thought });
      if (row.type === 'say') say(row);
      else rows.push(row);
      if (row.type === 'tool') calls.set(row.id, row);
      continue;
    }
    if (event.kind === 'ObservationEvent' && event.observation) {
      // the archive leaves action_id empty, so a finish echo is identified by its
      // own observation kind instead
      if (/finish/i.test(String(event.observation.kind ?? ''))) continue;
      if (finishes.size && !calls.size) finishes.clear();
      const observation = event.observation;
      const ok = observation.is_error ? false : true;
      const text = observationText(observation);
      const target = calls.get(String(observation.action_id ?? ''));
      if (target) {
        target.output = text;
        target.ok = ok;
        target.endedAt = event.timestamp;
      } else {
        // a call the harness dropped still produced an answer; keep it with the
        // last step that has none rather than as a loose line of text
        const orphan = [...rows].reverse().find((row) => row.type === 'tool' && row.output === undefined);
        if (orphan && orphan.type === 'tool') {
          orphan.output = text;
          orphan.ok = ok;
          orphan.endedAt = event.timestamp;
          continue;
        }
        rows.push({
          type: 'output',
          id: String(event.id ?? `output-${event.timestamp}`),
          at: event.timestamp,
          text,
          ok
        });
      }
      continue;
    }
    const row = toRow(event);
    if (row && row.type === 'say') say(row);
    else if (row) rows.push(row);
  }
  return rows;
};

// the runtime brief rides along with the task so the agent actually sees it;
// the person's own words are what the transcript shows
export const withoutBrief = (text: string): string => text.split('\n\n[harness] Runtime notes')[0].trim();

const MODE_NOTE = /\[mode: (ask|plan|auto)\][^\n]*/;

// the mode preamble is instruction to the model; it is kept on the row so a
// reopened run still knows its mode, but it is not shown as the person's words
export const modeOf = (text: string): 'ask' | 'plan' | 'auto' | undefined =>
  text.match(MODE_NOTE)?.[1] as 'ask' | 'plan' | 'auto' | undefined;

const withoutMode = (text: string): string => text.replace(MODE_NOTE, '').trim();

export const toRow = (event: RawEvent): Row | null => {
  // the model streams a delta per token; the finished message is the row
  if (String(event.kind ?? '').includes('Delta')) return null;
  const id = String(event.id ?? `${event.kind}-${event.timestamp ?? Math.random()}`);
  const at = event.timestamp;

  if (event.kind === 'MessageEvent') {
    const role = event.llm_message?.role;
    const text = textOf(event.llm_message?.content);
    if (!text) return null;
    if (role === 'user') {
      if (NUDGE.test(text)) return { type: 'note', id, at, text };
      const said = withoutMode(withoutBrief(text));
      const mode = modeOf(text);
      return said ? { type: 'prompt', id, at, text: said, ...(mode ? { mode } : {}) } : null;
    }
    // a turn with nothing readable in it (empty, or nothing but tool markup) is
    // not something to show a person as speech
    if (role !== 'assistant') return null;
    const said = tidy(text);
    return said.text || said.stripped ? { type: 'say', id, at, text } : null;
  }

  if (event.kind === 'ActionEvent' && event.action) return actionRow(event);

  if (event.kind === 'ObservationEvent' && event.observation) {
    const observation = event.observation;
    return {
      type: 'output',
      id,
      at,
      text: observationText(observation),
      ok: observation.is_error ? false : true
    };
  }

  // the system prompt is setup, not a step: it reads as a wall of JSON in the tape
  if (event.kind === 'SystemPromptEvent' || event.kind === 'ConversationStateUpdateEvent') return null;
  if (event.system_prompt) return null;
  if (!event.kind) return null;

  const label = String(event.kind ?? 'event').replace(/Event$/, '').replace(/([a-z])([A-Z])/g, '$1 $2');
  return { type: 'raw', id, at, label, body: pretty(event) };
};

export const toolCount = (rows: Row[]): number => rows.filter((r) => r.type === 'tool').length;

export const span = (rows: Row[]): string => {
  const stamps = rows.map((r) => (r.at ? +new Date(r.at) : 0)).filter(Boolean);
  if (stamps.length < 2) return '';
  const seconds = (Math.max(...stamps) - Math.min(...stamps)) / 1000;
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  return `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`;
};
