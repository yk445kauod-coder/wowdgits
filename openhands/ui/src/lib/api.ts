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

// a sandbox that was reaped takes its event store with it; the proxy keeps a
// copy of what it left on disk so the run still opens
export const loadArchive = async (conversationId: string): Promise<RawEvent[]> => {
  const body = await json<{ items?: RawEvent[] }>(
    await fetch(`/api/archive/conversations/${conversationId}/events`, { headers: { Accept: 'application/json' } })
  );
  return body.items ?? [];
};

// the sandbox is also the deploy target and the chat is the point; both facts
// belong in the run, not in a settings field the agent never reads
export const RUNTIME_BRIEF = [
  '[harness] Runtime notes for this sandbox (do not repeat them back):',
  '- Long-lived servers must be detached: nohup <cmd> >/tmp/<name>.log 2>&1 & and bind 0.0.0.0, port 3000-9999.',
  '- Publish with the shell command `expose <port>`; `expose --list` shows what is listening. No skill is needed to publish, and the preview also picks up a new server on its own.',
  '- The browser tool is unreliable here: check a page with curl and by reading the HTML, and do not retry it.',
  '- If a repository was requested, you are already inside its checkout. If `git status` does not work, stop and say the repository did not attach instead of reviewing other directories.',
  '- Talk to me in the chat as you work: one short sentence about what you are about to do, then what came back.',
  '- Finish in prose: what you built, where it lives, what you checked yourself, and the port it is served on.'
].join('\n');

export type WorkMode = 'ask' | 'plan' | 'auto';

const MODE_NOTE: Record<WorkMode, string> = {
  ask: '[mode: ask] Tell me what you are about to change before you change it, in one line, then do it.',
  plan: '[mode: plan] Do not edit files, install anything, or run a command that changes state. Inspect only what the plan needs (at most a handful of reads), then answer with a short numbered implementation plan, name the files you would touch, and stop.',
  auto: '[mode: auto] Make the edits and run the commands you need without asking. Keep each change small and say what changed as you go.'
};

export const modeNote = (mode: WorkMode): string => MODE_NOTE[mode];

export const startConversation = async (
  opts: { task: string; repository?: string; branch?: string; mode?: WorkMode },
  onProgress?: (note: string) => void
): Promise<string> => {
  const mode = opts.mode ?? 'auto';
  const prompt = `${opts.task}\n\n${modeNote(mode)}\n\n${RUNTIME_BRIEF}`;
  // ask mode is a real gate: the conversation is started idle, the sandbox is
  // told to confirm every action, and only then is the first prompt sent
  const gated = mode === 'ask';
  const started = await json<{ id: string }>(
    await fetch('/api/v1/app-conversations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        initial_message: gated ? null : { role: 'user', content: [{ type: 'text', text: prompt }], run: true },
        title: opts.task.replace(/\s+/g, ' ').slice(0, 72),
        ...(opts.repository ? { selected_repository: opts.repository } : {}),
        ...(opts.branch ? { selected_branch: opts.branch } : {})
      })
    })
  );

  type StartTask = { app_conversation_id?: string; status?: string; detail?: string };

  onProgress?.(opts.repository ? `cloning ${opts.repository}…` : 'starting the sandbox…');

  for (let i = 0; i < 120; i++) {
    if (i === 8) onProgress?.('still bringing the sandbox up…');
    const body = await json<StartTask[] | { items?: StartTask[] }>(
      await fetch(`/api/v1/app-conversations/start-tasks?ids=${started.id}`, { headers: { Accept: 'application/json' } })
    );
    const tasks = Array.isArray(body) ? body : (body.items ?? []);
    const done = tasks.find((task) => task.app_conversation_id);
    if (done?.app_conversation_id) {
      if (gated) {
        await setGate(done.app_conversation_id, 'AlwaysConfirm');
        await postMessage(done.app_conversation_id, prompt);
      }
      return done.app_conversation_id;
    }
    const failed = tasks.find((task) => task.status === 'ERROR');
    if (failed) throw new Error(failed.detail || 'the sandbox failed to start');
    await new Promise((r) => setTimeout(r, 700));
  }
  throw new Error('the sandbox never came up');
};

const postMessage = async (id: string, body: string): Promise<void> => {
  await json(
    await fetch(`/api/v1/app-conversations/${id}/send-message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'user', content: [{ type: 'text', text: body }], run: true })
    })
  );
};

export const sendMessage = async (
  conversation: Conversation,
  text: string,
  mode: WorkMode = 'auto'
): Promise<void> => postMessage(conversation.id, `${text}\n\n${modeNote(mode)}`);

/** Ask the sandbox to stop and wait before every action (or not). */
export const setGate = async (conversationId: string, policy: 'AlwaysConfirm' | 'NeverConfirm'): Promise<void> => {
  for (let attempt = 0; ; attempt++) {
    try {
      await json(
        await fetch(`/api/workspace/${conversationId}/gate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ policy })
        })
      );
      return;
    } catch (err) {
      const text = err instanceof Error ? err.message : String(err);
      if (attempt >= 4 || !/^(404|409|425|502|503)\b/.test(text)) throw err;
      await new Promise((r) => setTimeout(r, 800));
    }
  }
};

/** Accept or reject the action the run is waiting on. */
export const answerGate = async (conversationId: string, accept: boolean, reason?: string): Promise<void> => {
  await json(
    await fetch(`/api/workspace/${conversationId}/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accept, reason })
    })
  );
};

export const interrupt = async (conversation: Conversation): Promise<void> => {
  await fetch(`/api/conversations/${conversation.id}/interrupt`, { method: 'POST' });
};

export const renameConversation = async (conversation: Conversation, title: string): Promise<void> => {
  const res = await fetch(`/api/v1/app-conversations/${conversation.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title })
  });
  if (!res.ok) throw new Error(`rename failed (${res.status})`);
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

export type DirEntry = { name: string; dir: boolean; size: number; at: number };

// a repo run that silently fell back to a scratch directory reads as a review of
// somebody else's files; check the checkout really exists before trusting a run
export const repoAttached = async (conversationId: string, repository: string): Promise<boolean> => {
  try {
    const root = await listDir(conversationId, '.');
    const name = repository.split('/').pop() ?? '';
    if (!root.items.some((item) => item.dir && item.name === name)) return false;
    const inside = await listDir(conversationId, name);
    return inside.items.some((item) => item.name === '.git');
  } catch {
    return false;
  }
};

export const listDir = async (conversationId: string, path: string): Promise<{ path: string; items: DirEntry[] }> =>
  json<{ path: string; items: DirEntry[] }>(
    await fetch(`/api/workspace/${conversationId}/files?path=${encodeURIComponent(path)}`, {
      headers: { Accept: 'application/json' }
    })
  );

export const readFile = async (
  conversationId: string,
  path: string
): Promise<{ text: string; truncated: boolean }> =>
  json<{ text: string; truncated: boolean }>(
    await fetch(`/api/workspace/${conversationId}/file?path=${encodeURIComponent(path)}`, {
      headers: { Accept: 'application/json' }
    })
  );

/** A run answers a beat before its sandbox does; a first miss is not a failure. */
export const runBash = async (
  conversationId: string,
  command: string,
  cwd?: string
): Promise<{ stdout: string; stderr: string; exit_code: number | null }> => {
  for (let attempt = 0; ; attempt++) {
    try {
      return await json<{ stdout: string; stderr: string; exit_code: number | null }>(
        await fetch(`/api/workspace/${conversationId}/bash`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ command, cwd: cwd ?? null })
        })
      );
    } catch (err) {
      const text = err instanceof Error ? err.message : String(err);
      if (attempt >= 5 || !/^(404|409|425|502|503|504)\b/.test(text)) throw err;
      await new Promise((r) => setTimeout(r, 800 + attempt * 600));
    }
  }
};

export type SandboxApp = { port: number; pid: number; cwd: string; command: string };
export type AppList = { apps: SandboxApp[]; sandbox: string; preview: string };

export const listApps = async (conversationId: string): Promise<AppList> =>
  json<AppList>(
    await fetch(`/api/workspace/${conversationId}/apps`, { headers: { Accept: 'application/json' } })
  );

export const openApp = async (
  conversationId: string,
  port: number
): Promise<{ origin: string; port: number }> =>
  json<{ origin: string; port: number }>(
    await fetch(`/api/workspace/${conversationId}/apps/open`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ port })
    })
  );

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

export type SettingsScalars = {
  language?: string | null;
  max_budget_per_task?: number | null;
  git_user_name?: string | null;
  git_user_email?: string | null;
  disabled_skills?: string[] | null;
  provider_tokens_set?: Record<string, string | null> | null;
  agent_settings?: { llm?: LlmSettings; mcp_config?: Record<string, unknown> | null } | null;
  v1_enabled?: boolean | null;
};

export const loadSettings = async (): Promise<SettingsScalars> =>
  json<SettingsScalars>(await fetch('/api/v1/settings', { headers: { Accept: 'application/json' } }));

export const saveScalars = async (patch: Record<string, unknown>): Promise<void> => {
  await json(
    await fetch('/api/v1/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch)
    })
  );
};

export type Secret = { name: string; description?: string | null };

export const listSecrets = async (): Promise<Secret[]> => {
  const body = await json<{ items?: Secret[] }>(
    await fetch('/api/v1/secrets/search?limit=100', { headers: { Accept: 'application/json' } })
  );
  return body.items ?? [];
};

export const addSecret = async (name: string, value: string, description: string): Promise<void> => {
  await json(
    await fetch('/api/v1/secrets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, value, description: description || null })
    })
  );
};

// the API addresses a secret by its name, not by a generated id
export const renameSecret = async (id: string, name: string, description: string): Promise<void> => {
  await json(
    await fetch(`/api/v1/secrets/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description: description || null })
    })
  );
};

export const deleteSecret = async (name: string): Promise<void> => {
  const response = await fetch(`/api/v1/secrets/${encodeURIComponent(name)}`, { method: 'DELETE' });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
};

export const setProviderToken = async (provider: string, token: string): Promise<void> => {
  await json(
    await fetch('/api/v1/secrets/git-providers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider_tokens: { [provider]: token } })
    })
  );
};

export const clearProviderTokens = async (): Promise<void> => {
  const response = await fetch('/api/v1/secrets/git-providers', { method: 'DELETE' });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
};

export type Profile = { name: string; model?: string | null; base_url?: string | null; api_key_set?: boolean };

export const listProfiles = async (): Promise<{ profiles: Profile[]; active: string | null }> => {
  const body = await json<{ profiles?: Profile[]; active_profile?: string | null }>(
    await fetch('/api/v1/settings/profiles', { headers: { Accept: 'application/json' } })
  );
  return { profiles: body.profiles ?? [], active: body.active_profile ?? null };
};

export const saveProfile = async (name: string, llm: LlmSettings): Promise<void> => {
  await json(
    await fetch(`/api/v1/settings/profiles/${encodeURIComponent(name)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        llm: { model: llm.model ?? '', base_url: llm.base_url ?? null, native_tool_calling: llm.native_tool_calling ?? false },
        include_secrets: false,
        preserve_existing_api_key: true
      })
    })
  );
};

export const activateProfile = async (name: string): Promise<void> => {
  await json(
    await fetch(`/api/v1/settings/profiles/${encodeURIComponent(name)}/activate`, { method: 'POST' })
  );
};

export const deleteProfile = async (name: string): Promise<void> => {
  const response = await fetch(`/api/v1/settings/profiles/${encodeURIComponent(name)}`, { method: 'DELETE' });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
};

export type Skill = { name: string; description?: string | null; source?: string | null };

export const listSkills = async (): Promise<Skill[]> => {
  const body = await json<{ items?: Skill[] }>(
    await fetch('/api/v1/skills/search?limit=100', { headers: { Accept: 'application/json' } })
  );
  return body.items ?? [];
};
