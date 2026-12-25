import type { Conversation, RawEvent } from './types';

const json = async <T>(res: Response): Promise<T> => {
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${(await res.text()).slice(0, 200)}`);
  return res.json() as Promise<T>;
};

export const listConversations = async (): Promise<Conversation[]> => {
  const body = await json<{ items?: Conversation[] } | Conversation[]>(
    await fetch('/api/v1/app-conversations/search?limit=50', { headers: { Accept: 'application/json' } })
  );
  return Array.isArray(body) ? body : (body.items ?? []);
};

export const loadEvents = async (conversation: Conversation): Promise<RawEvent[]> => {
  const body = await json<{ items?: RawEvent[] } | RawEvent[]>(
    await fetch(`/api/v1/conversation/${conversation.id}/events/search?limit=100`, {
      headers: { Accept: 'application/json', 'X-Session-API-Key': conversation.session_api_key ?? '' }
    })
  );
  return Array.isArray(body) ? body : (body.items ?? []);
};

export const startConversation = async (opts: {
  task: string;
  repository?: string;
  branch?: string;
}): Promise<string> => {
  const started = await json<{ id: string }>(
    await fetch('/api/v1/app-conversations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        initial_message: { role: 'user', content: [{ type: 'text', text: opts.task }], run: true },
        title: opts.task.replace(/\s+/g, ' ').slice(0, 72),
        ...(opts.repository ? { selected_repository: opts.repository } : {}),
        ...(opts.branch ? { selected_branch: opts.branch } : {})
      })
    })
  );

  type StartTask = { app_conversation_id?: string; status?: string; detail?: string };

  for (let i = 0; i < 120; i++) {
    const body = await json<StartTask[] | { items?: StartTask[] }>(
      await fetch(`/api/v1/app-conversations/start-tasks?ids=${started.id}`, { headers: { Accept: 'application/json' } })
    );
    const tasks = Array.isArray(body) ? body : (body.items ?? []);
    const done = tasks.find((task) => task.app_conversation_id);
    if (done?.app_conversation_id) return done.app_conversation_id;
    const failed = tasks.find((task) => task.status === 'ERROR');
    if (failed) throw new Error(failed.detail || 'the sandbox failed to start');
    await new Promise((r) => setTimeout(r, 700));
  }
  throw new Error('the sandbox never came up');
};

export const sendMessage = async (conversation: Conversation, text: string): Promise<void> => {
  await json(
    await fetch(`/api/v1/app-conversations/${conversation.id}/send-message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'user', content: [{ type: 'text', text }], run: true })
    })
  );
};

export const interrupt = async (conversation: Conversation): Promise<void> => {
  await fetch(`/api/conversations/${conversation.id}/interrupt`, { method: 'POST' });
};

export const removeConversation = async (conversation: Conversation): Promise<void> => {
  await fetch(`/api/v1/app-conversations/${conversation.id}`, { method: 'DELETE' });
};

export const loadDiff = async (conversation: Conversation): Promise<string> => {
  const res = await fetch(`/api/v1/app-conversations/${conversation.id}/git/diff`, {
    headers: { Accept: 'application/json' }
  });
  if (!res.ok) return '';
  const body = (await res.json()) as { diff?: string } | string;
  return typeof body === 'string' ? body : (body.diff ?? '');
};

export type LlmSettings = {
  model?: string | null;
  base_url?: string | null;
  api_key?: string | null;
  native_tool_calling?: boolean | null;
};

export const loadLlm = async (): Promise<LlmSettings> => {
  const settings = await json<{ agent_settings?: { llm?: LlmSettings } }>(
    await fetch('/api/v1/settings', { headers: { Accept: 'application/json' } })
  );
  return settings.agent_settings?.llm ?? {};
};

export const saveLlm = async (patch: LlmSettings): Promise<void> => {
  await json(
    await fetch('/api/v1/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agent_settings_diff: { llm: patch } })
    })
  );
};

export type Repo = { full_name: string; main_branch?: string | null; git_provider?: string };

export const loadRepos = async (): Promise<Repo[]> => {
  try {
    const body = await json<{ items?: Repo[] }>(
      await fetch('/api/v1/git/repositories/search?provider=github&limit=100', { headers: { Accept: 'application/json' } })
    );
    return body.items ?? [];
  } catch {
    return [];
  }
};

export const watchEvents = (
  conversation: Conversation,
  onEvent: (event: RawEvent) => void,
  onStatus: (status: 'open' | 'closed') => void
): (() => void) => {
  const scheme = location.protocol === 'https:' ? 'wss' : 'ws';
  const url = `${scheme}://${location.host}/sockets/events/${conversation.id}?resend_all=true&session_api_key=${
    conversation.session_api_key ?? ''
  }`;
  let socket: WebSocket | null = null;
  let retry = 0;
  let stopped = false;

  const connect = () => {
    if (stopped) return;
    socket = new WebSocket(url);
    socket.onopen = () => {
      retry = 0;
      onStatus('open');
    };
    socket.onmessage = (msg) => {
      try {
        const payload = JSON.parse(msg.data as string);
        if (payload?.kind) onEvent(payload as RawEvent);
        else if (Array.isArray(payload)) payload.forEach((p) => p?.kind && onEvent(p));
      } catch {
        /* the stream carries more than events; ignore what we cannot read */
      }
    };
    socket.onclose = () => {
      onStatus('closed');
      if (stopped) return;
      retry = Math.min(retry + 1, 6);
      setTimeout(connect, 400 * 2 ** retry);
    };
    socket.onerror = () => socket?.close();
  };

  connect();
  return () => {
    stopped = true;
    socket?.close();
  };
};
