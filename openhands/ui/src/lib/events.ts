import { pretty, textOf } from './format';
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

export const toRow = (event: RawEvent): Row | null => {
  // the model streams a delta per token; the finished message is the row
  if (String(event.kind ?? '').includes('Delta')) return null;
  const id = String(event.id ?? `${event.kind}-${event.timestamp ?? Math.random()}`);
  const at = event.timestamp;

  if (event.kind === 'MessageEvent') {
    const role = event.llm_message?.role;
    const text = textOf(event.llm_message?.content);
    if (!text) return null;
    if (role === 'user') return NUDGE.test(text) ? { type: 'note', id, at, text } : { type: 'prompt', id, at, text };
    return role === 'assistant' ? { type: 'say', id, at, text } : null;
  }

  if (event.kind === 'ActionEvent' && event.action) {
    const action = event.action;
    const name = String(action.kind ?? event.tool_name ?? 'action').replace(/Action$/, '');
    return {
      type: 'tool',
      id,
      at,
      name,
      detail: actionDetail(action),
      body: pretty(action),
      ok: null
    };
  }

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
