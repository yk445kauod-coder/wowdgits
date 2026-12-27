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

type RowBase = { id: string; at?: string; key?: string };

export type Row =
  | (RowBase & { type: 'prompt'; text: string; mode?: 'ask' | 'plan' | 'auto'; shell?: boolean })
  | (RowBase & { type: 'say'; text: string })
  | (RowBase & {
      type: 'tool';
      name: string;
      detail: string;
      body: string;
      ok: boolean | null;
      actionId?: string;
      summary?: string;
      output?: string;
      endedAt?: string;
    })
  | (RowBase & { type: 'output'; text: string; ok: boolean | null })
  | (RowBase & { type: 'note'; text: string })
  | (RowBase & { type: 'raw'; label: string; body: string });

export const TERMINAL = new Set(['finished', 'error', 'stuck', 'idle']);
