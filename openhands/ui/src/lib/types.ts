export type Conversation = {
  id: string;
  title?: string | null;
  created_at: string;
  updated_at?: string | null;
  execution_status?: string | null;
  sandbox_status?: string | null;
  selected_repository?: string | null;
  selected_branch?: string | null;
  llm_model?: string | null;
  session_api_key?: string | null;
  metrics?: {
    accumulated_cost?: number;
    accumulated_token_usage?: { prompt_tokens?: number; completion_tokens?: number };
  } | null;
};

export type RawEvent = {
  id?: string;
  kind?: string;
  timestamp?: string;
  source?: string;
  llm_message?: { role?: string; content?: Array<Record<string, unknown>> };
  action?: Record<string, unknown>;
  observation?: Record<string, unknown>;
  key?: string;
  value?: unknown;
  tool_name?: string;
  tool_call?: Record<string, unknown>;
  [k: string]: unknown;
};

export type Row =
  | { type: 'prompt'; id: string; at?: string; text: string }
  | { type: 'say'; id: string; at?: string; text: string }
  | { type: 'tool'; id: string; at?: string; name: string; detail: string; body: string; ok: boolean | null; actionId?: string }
  | { type: 'output'; id: string; at?: string; text: string; ok: boolean | null }
  | { type: 'note'; id: string; at?: string; text: string }
  | { type: 'raw'; id: string; at?: string; label: string; body: string };

export const TERMINAL = new Set(['finished', 'error', 'stuck', 'idle']);
