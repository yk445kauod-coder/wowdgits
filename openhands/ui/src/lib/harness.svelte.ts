import * as api from './api';
import type { Repo, WorkMode } from './api';
import { span, toRows, toolCount } from './events';
import type { Conversation, RawEvent, Row } from './types';
import { listCommand, parseCheckpoints, restoreCommand, saveCommand, type Checkpoint, validSha } from './checkpoints';
import type { Command } from './commands';

const byNewest = (a: Conversation, b: Conversation) => (b.created_at ?? '').localeCompare(a.created_at ?? '');

const raw = (err: unknown) => (err instanceof Error ? err.message : String(err));

const gone = (err: unknown) =>
  /sandbox not found|no sandbox|conversation not found|410\b/i.test(raw(err));

const transport = (err: unknown) =>
  /sandbox unreachable|not answering|ECONNREFUSED|Failed to fetch|NetworkError/i.test(raw(err));

const describe = (err: unknown): string => {
  const text = raw(err);
  if (gone(err)) return "this run's sandbox is gone. the transcript is archived; start a new run to keep working.";
  if (/sandbox unreachable|not answering|ECONNREFUSED|Failed to fetch|NetworkError/i.test(text))
    return "the sandbox isn't answering. it may still be starting — try again in a moment.";
  if (/never came up|failed to start|did not start/i.test(text)) return 'the sandbox did not start. check the model key, then try again.';
  const status = text.match(/^(\d{3})\b/);
  if (status) return `the harness answered ${status[1]}. nothing was lost — try again.`;
  return text;
};

const NAMES = 'harness.names';
const MODE_KEY = 'hairless.mode';
// v2: earlier builds cached transcripts keyed only by run id, so events from
// the run that held the sandbox before could land in another run's copy
const LOG = (id: string) => `harness.log.v7.${id}`;
const SHELL = (id: string) => `harness.shell.${id}`;

const readShell = (id: string): Row[] => {
  try {
    const rows = JSON.parse(localStorage.getItem(SHELL(id)) ?? '[]') as unknown[];
    return Array.isArray(rows) ? rows.filter(usable) : [];
  } catch {
    return [];
  }
};

const writeShell = (id: string, rows: Row[]) => {
  try {
    localStorage.setItem(SHELL(id), JSON.stringify(rows.slice(-60)));
  } catch {
    void 0;
  }
};
const LOG_LIMIT = 400;

// transcripts live inside the sandbox: once it is reaped the server returns
// nothing, so the last view of a run is kept here
const KINDS = new Set(['prompt', 'say', 'tool', 'output', 'note', 'raw']);

// a cached row written by an older build can miss fields the view reads,
// and one bad row used to take the whole tape (and the composer) down with it
const usable = (row: unknown): row is Row => {
  if (!row || typeof row !== 'object') return false;
  const record = row as Record<string, unknown>;
  if (typeof record.type !== 'string' || !KINDS.has(record.type)) return false;
  if (typeof record.id !== 'string' || !record.id) return false;
  if ('text' in record && typeof record.text !== 'string') return false;
  if ('name' in record && typeof record.name !== 'string') return false;
  return true;
};

const readLog = (id: string): Row[] => {
  try {
    const rows = JSON.parse(localStorage.getItem(LOG(id)) ?? '[]') as unknown[];
    return Array.isArray(rows) ? rows.filter(usable) : [];
  } catch {
    return [];
  }
};

const writeLog = (id: string, rows: Row[]) => {
  try {
    const trimmed = rows.slice(-LOG_LIMIT).map((row) => ({
      ...row,
      ...('text' in row && typeof row.text === 'string' ? { text: row.text.slice(0, 4000) } : {}),
      ...('body' in row && typeof row.body === 'string' ? { body: row.body.slice(0, 4000) } : {})
    }));
    localStorage.setItem(LOG(id), JSON.stringify(trimmed));
  } catch {
    void 0;
  }
};

const readNames = (): Record<string, string> => {
  try {
    return JSON.parse(localStorage.getItem(NAMES) ?? '{}') as Record<string, string>;
  } catch {
    return {};
  }
};

class Harness {
  conversations = $state<Conversation[]>([]);
  activeId = $state<string | null>(null);
  rows = $state<Row[]>([]);
  // lines the person ran in the sandbox shell; they live beside the transcript
  // because no event stream carries them
  local = $state<Row[]>([]);
  link = $state<'connecting' | 'open' | 'closed'>('closed');
  apiOk = $state(true);
  busy = $state(false);
  error = $state<string | null>(null);
  // a banner about an unreachable sandbox is only true until the next event
  #transport = false;
  diff = $state('');
  showFacts = $state(true);
  names = $state<Record<string, string>>(readNames());
  cached = $state(false);
  ready = $state(false);
  repos = $state<Repo[]>([]);
  diffOpen = $state(false);
  panel = $state<'run' | 'files' | 'term' | 'apps' | 'plan'>('run');
  mode = $state<WorkMode>((localStorage.getItem(MODE_KEY) as WorkMode) || 'auto');
  checkpoints = $state<Checkpoint[]>([]);
  draft = $state(false);
  dead = $state(false);
  starting = $state<string | null>(null);
  warning = $state<string | null>(null);
  draftRepo = $state('');
  draftPrompt = $state('');
  rail = $state(false);
  sheet = $state(false);

  #events = new Map<string, RawEvent>();
  #socketOff: (() => void) | null = null;
  #poll: ReturnType<typeof setInterval> | null = null;

  // these three are plain state, not getters: templates that branched on a getter
  // kept rendering the pre-open view after a refresh swapped the list underneath
  active = $state<Conversation | null>(null);
  status = $state('new');
  running = $state(false);
  // wall clock of the newest event: a run can sit for minutes waiting on the
  // model, and a spinner alone cannot tell that apart from a wedged harness
  lastAt = $state(0);
  // usage travels in the state update stream; a released sandbox leaves no other
  // copy behind, which is why old runs used to show no tokens at all
  usage = $state<{ prompt: number; completion: number; cost: number } | null>(null);

  get tokens(): number {
    if (this.usage) return this.usage.prompt + this.usage.completion;
    const used = this.active?.metrics?.accumulated_token_usage;
    return (used?.prompt_tokens ?? 0) + (used?.completion_tokens ?? 0);
  }

  get cost(): number {
    return this.usage?.cost ?? this.active?.metrics?.accumulated_cost ?? 0;
  }

  #sync() {
    this.active = this.conversations.find((c) => c.id === this.activeId) ?? null;
    // a reaped run reports nothing; keep what the transcript already told us
    const reported = (this.active?.execution_status ?? '').toLowerCase();
    if (reported) this.status = reported;
    this.running = this.status === 'running' || this.status === 'waiting';
  }

  get facts() {
    return {
      events: this.rows.length,
      tools: toolCount(this.rows),
      span: span(this.rows)
    };
  }

  async reloadRepos() {
    try {
      this.repos = await api.loadRepos();
    } catch {
      this.repos = [];
    }
  }

  async boot() {
    await this.refresh();
    void this.reloadRepos();
    // land on the newest run this browser still has a transcript for, not on
    // whatever empty conversation was created last
    const withHistory = this.conversations.find((c) => readLog(c.id).length > 0);
    if (!this.activeId && (withHistory ?? this.conversations[0])) {
      try {
        this.open((withHistory ?? this.conversations[0]).id);
      } catch (err) {
        this.error = describe(err);
      }
    }
    this.ready = true;
    this.#sync();
    this.#poll = setInterval(() => void this.refresh(), 6000);
  }

  halt() {
    if (this.#poll) clearInterval(this.#poll);
    this.#socketOff?.();
  }

  async refresh() {
    try {
      const list = (await api.listConversations()).sort(byNewest);
      this.conversations = list;
      this.apiOk = true;
      this.ready = true;
      if (this.activeId && list.length > 0 && !list.some((c) => c.id === this.activeId)) {
        // deleted elsewhere: land on a new chat, not on somebody else's run
        this.startDraft();
      }
      const live = list.find((c) => c.id === this.activeId);
      if (live?.execution_status && this.status !== live.execution_status.toLowerCase()) {
        const previous = this.status;
        this.#patchActive(live);
        if (previous === 'running' && !this.running) void this.loadDiff();
      }
    } catch (err) {
      this.apiOk = false;
      this.error = describe(err);
    }
    this.#sync();
  }

  #patchActive(next: Conversation) {
    this.conversations = this.conversations.map((c) => (c.id === next.id ? { ...c, ...next } : c));
    this.#sync();
  }

  startDraft(repo = '') {
    this.rail = false;
    this.sheet = false;
    this.#socketOff?.();
    this.#socketOff = null;
    this.activeId = null;
    this.active = null;
    this.rows = [];
    this.#events.clear();
    this.lastAt = 0;
    this.usage = null;
    this.cached = false;
    this.diff = '';
    this.error = null;
    void this.loadCheckpoints();
    this.dead = false;
    this.draft = true;
    if (typeof history !== 'undefined' && !location.pathname.startsWith('/welcome')) {
      history.replaceState(null, '', '/');
    }
    this.draftRepo = repo;
    this.link = 'closed';
    this.status = 'new';
    this.running = false;
  }

  // a released sandbox cannot be resumed, so the next run is told where this
  // one stopped instead of pretending the conversation continues
  continueRun() {
    const prompts = this.rows.filter((row) => row.type === 'prompt').map((row) => row.text);
    const replies = this.rows.filter((row) => row.type === 'say').map((row) => row.text);
    const tools = this.rows.filter((row) => row.type === 'tool').map((row) => row.name);
    const last = (list: string[]) => (list.length ? list[list.length - 1].replace(/\s+/g, ' ').trim().slice(0, 600) : '');

    const parts = ['Continue the work from an earlier run of this repository.'];
    const asked = last(prompts);
    const answered = last(replies);
    if (asked) parts.push(`The earlier task was: "${asked}"`);
    if (answered) parts.push(`The last thing the agent said was: "${answered}"`);
    if (tools.length) parts.push(`It had already used: ${[...new Set(tools)].slice(0, 12).join(', ')}.`);
    parts.push('Check the current state of the files first, then carry on from there. Do not start over.');

    this.startDraft(this.active?.selected_repository ?? '');
    this.draftPrompt = parts.join('\n\n');
  }

  // an example on the first screen: put the words in the box so they can be
  // edited before anything starts
  suggest(text: string, withRepo = false) {
    const last = this.conversations.find((c) => c.selected_repository)?.selected_repository ?? '';
    this.startDraft(withRepo ? last : '');
    this.draftPrompt = text;
  }

  // a run whose sandbox is gone but which has a transcript ran to the end;
  // the app server reports those as "new" after it restarts
  get done() {
    return this.status === 'finished' || (this.dead && this.status === 'new');
  }

  async rename(id: string, title: string) {
    const conversation = this.conversations.find((c) => c.id === id);
    const clean = title.trim();
    if (!conversation || !clean || clean === conversation.title) return;
    const before = conversation.title;
    conversation.title = clean;
    try {
      await api.renameConversation(conversation, clean);
    } catch (error) {
      conversation.title = before;
      this.error = describe(error);
    }
  }

  exportTranscript() {
    const conversation = this.active;
    const name = (conversation && (this.names[conversation.id] ?? conversation.title)) || 'run';
    const lines = [`# ${name}`, ''];
    if (conversation) {
      lines.push(
        `- run: ${conversation.id}`,
        `- repo: ${conversation.selected_repository ?? 'none'}`,
        `- model: ${(conversation.llm_model ?? '').replace('text-completion-openai/', '') || 'unset'}`,
        `- started: ${conversation.created_at}`,
        ''
      );
    }
    for (const row of this.rows) {
      if (row.type === 'prompt') lines.push(`## you · ${row.at ?? ''}`, '', row.text, '');
      else if (row.type === 'say') lines.push(`## agent · ${row.at ?? ''}`, '', row.text, '');
      else if (row.type === 'tool') lines.push(`### ${row.name} ${row.ok === false ? '(failed)' : ''}`, '', '```', row.body || row.detail, '```', '');
      else if (row.type === 'output') lines.push('```', row.text, '```', '');
      else if (row.type === 'note') lines.push(`> ${row.text}`, '');
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'run'}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  reopen() {
    if (this.activeId) this.open(this.activeId, true);
  }

  async open(id: string, force = false) {
    if (this.activeId === id && !force) return;
    this.rail = false;
    this.draft = false;
    this.dead = false;
    this.#socketOff?.();
    this.activeId = id;
    this.status = 'new';
    this.#sync();
    this.#events.clear();
    this.local = readShell(id);
    this.rows = readLog(id);
    this.#readMode(this.rows);
    this.cached = this.rows.length > 0;
    this.diff = '';
    this.error = null;
    void this.loadCheckpoints();
    // keep the address bar on the run being read so a refresh lands here too
    if (typeof history !== 'undefined' && !location.pathname.startsWith('/welcome')) {
      history.replaceState(null, '', `/conversations/${id}`);
    }

    // a deep link arrives before the first refresh has landed, so the run is
    // not in the list yet; wait for it instead of opening nothing
    let conversation = this.active;
    if (!conversation) {
      await this.refresh();
      conversation = this.active;
    }
    if (!conversation) {
      this.error = 'That run is not in this workspace.';
      return;
    }

    this.link = 'connecting';
    // events only belong to the run that asked for them: a socket can outlive a
    // switch and a slow archive reply can land after one
    const ingest = (event: RawEvent) => {
      if (this.activeId !== conversation.id) return;
      this.#ingest(event);
    };

    // a fresh sandbox answers "not found" for the first seconds; only call a run
    // archived once a few tries and the archive both came up empty
    void (async () => {
      const tries = this.status === 'running' || this.status === 'waiting' ? 5 : 2;
      let unreachable: unknown = null;
      for (let i = 0; i < tries; i++) {
        if (this.activeId !== conversation.id) return;
        try {
          const events = await api.loadEvents(conversation);
          if (events.length) {
            events.forEach(ingest);
            this.#flush();
            this.dead = false;
            this.#clearTransport();
            return;
          }
        } catch (err) {
          // a reaped sandbox and one that stopped answering both leave the copy
          // on disk as the only witness, so neither is worth giving up for
          if (!gone(err) && !transport(err)) {
            this.error = describe(err);
            return;
          }
          if (transport(err)) unreachable = err;
        }
        if (i < tries - 1) await new Promise((resolve) => setTimeout(resolve, 2500));
      }
      if (this.activeId !== conversation.id) return;
      const archived = await api.loadArchive(conversation.id).catch(() => [] as RawEvent[]);
      if (archived.length) {
        archived.forEach(ingest);
        this.#flush();
        this.cached = true;
        this.#clearTransport();
      } else if (unreachable) {
        this.error = describe(unreachable);
        this.#transport = true;
      }
      // a run the server still calls running may simply be slow to answer
      if (!this.running) this.dead = true;
    })();

    this.#socketOff = api.watchEvents(
      conversation,
      (event) => {
        this.dead = false;
        this.#clearTransport();
        ingest(event);
        this.#scheduled ||= Promise.resolve().then(() => {
          this.#scheduled = null;
          this.#flush();
        });
      },
      (status) => {
        this.link = status;
      }
    );
    // only a run that is still executing has a tree worth diffing; asking for
    // an archived one answers 422 and fills the console with noise
    if (this.running) void this.loadDiff();
  }

  #scheduled: Promise<void> | null = null;

  #clearTransport() {
    if (!this.#transport) return;
    this.#transport = false;
    this.error = null;
  }

  #ingest(event: RawEvent) {
    this.lastAt = Date.now();
    const key = String(event.id ?? `${event.kind}:${event.timestamp}`);
    this.#events.set(key, event);
  }

  #readUsage(value: unknown) {
    const metrics = (value as { usage_to_metrics?: Record<string, unknown> })?.usage_to_metrics;
    const agent = metrics?.agent as
      | { accumulated_cost?: number; accumulated_token_usage?: { prompt_tokens?: number; completion_tokens?: number } }
      | undefined;
    const used = agent?.accumulated_token_usage;
    if (!used) return;
    this.usage = {
      prompt: used.prompt_tokens ?? 0,
      completion: used.completion_tokens ?? 0,
      cost: agent?.accumulated_cost ?? 0
    };
  }

  #flush() {
    const events = [...this.#events.values()];
    for (const event of events) {
      if (event.kind === 'ConversationStateUpdateEvent' && event.key === 'stats') this.#readUsage(event.value);
    }
    const rows = toRows(events);
    rows.sort((a, b) => (a.at ?? '').localeCompare(b.at ?? ''));
    // the tape is a keyed list; an undefined or repeated key collapses the run
    // into a single row, so every row gets a stable unique one
    this.rows = this.#compose(rows);
    this.#readMode(this.rows);
    // a reaped run reports no status; the transcript is the better witness
    const failed = rows.some(
      (row) => (row.type === 'raw' && /error/i.test(row.label)) || (row.type === 'note' && /error/i.test(row.text))
    );
    if (this.status === 'new' && failed) {
      this.status = 'error';
    }
    if (rows.length) {
      this.cached = false;
      if (this.activeId) writeLog(this.activeId, this.rows);
    }
  }

  #compose(rows: Row[]): Row[] {
    const all = this.local.length ? [...rows, ...this.local] : rows;
    all.sort((a, b) => (a.at ?? '').localeCompare(b.at ?? ''));
    return all.map((row, index) => ({ ...row, key: row.key || `${row.type}:${row.at ?? 'x'}:${index}` }));
  }

  // `!command` runs in the sandbox directly; the agent is not asked and the
  // output lands in the tape as the person's own step
  async shell(command: string) {
    const id = this.activeId;
    if (!id || this.dead) {
      this.error = 'open a live run before using ! in the composer';
      return;
    }
    const at = new Date().toISOString();
    const call: Row = { type: 'prompt', id: `shell-${at}`, at, text: `! ${command}`, shell: true, key: `shell-${at}` };
    this.local = [...this.local, call];
    writeShell(id, this.local);
    this.rows = [...this.rows, call];
    try {
      const result = await api.runBash(id, command);
      const text = [result.stdout, result.stderr].filter(Boolean).join('\n').trim() || '(no output)';
      const answer: Row = {
        type: 'output',
        id: `shell-out-${at}`,
        at: new Date().toISOString(),
        text,
        ok: result.exit_code === 0,
        key: `shell-out-${at}`
      };
      this.local = [...this.local, answer];
      writeShell(id, this.local);
      this.rows = [...this.rows, answer];
    } catch (err) {
      const note: Row = { type: 'note', id: `shell-err-${at}`, at: new Date().toISOString(), text: describe(err), key: `shell-err-${at}` };
      this.local = [...this.local, note];
      writeShell(id, this.local);
      this.rows = [...this.rows, note];
    }
  }

  // checkpoints: the workspace as it was before each prompt, kept in the sandbox
  async loadCheckpoints() {
    const id = this.activeId;
    if (!id || this.dead) {
      this.checkpoints = [];
      return;
    }
    try {
      const res = await api.runBash(id, listCommand);
      this.checkpoints = res.exit_code === 0 ? parseCheckpoints(res.stdout) : [];
    } catch {
      this.checkpoints = [];
    }
  }

  async checkpoint(label: string) {
    const id = this.activeId;
    if (!id || this.dead) return;
    try {
      const res = await api.runBash(id, saveCommand(label));
      if (res.exit_code === 0) await this.loadCheckpoints();
    } catch {
      // a sandbox without git keeps no checkpoints; nothing else breaks
    }
  }

  async restore(sha: string) {
    const id = this.activeId;
    if (!id || this.dead || !validSha(sha)) return;
    this.error = null;
    try {
      const res = await api.runBash(id, restoreCommand(sha));
      if (res.exit_code !== 0) this.error = res.stderr.trim() || 'could not rewind to that checkpoint';
      await this.loadCheckpoints();
      void this.loadDiff();
    } catch (err) {
      this.error = describe(err);
    }
  }

  async undoLast() {
    const target = this.checkpoints[0];
    if (!target) {
      this.error = 'no checkpoint to rewind to yet — one is taken before every prompt';
      return;
    }
    await this.restore(target.sha);
  }

  // file paths for @ mentions; one walk of the workspace, never fatal
  async workspaceFiles(): Promise<string[]> {
    const id = this.activeId;
    if (!id || this.dead) return [];
    try {
      const result = await api.runBash(
        id,
        "find /workspace -maxdepth 4 \\( -name .git -o -name node_modules -o -name .venv \\) -prune -o -type f -print 2>/dev/null | sed 's|^/workspace/||' | head -400",
        '/workspace'
      );
      return result.stdout
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
    } catch {
      return [];
    }
  }

  // slash commands a repository ships: .agents/commands/*.md and the Claude Code
  // layout under .claude/commands. One shell call reads them from the checkout
  // and the workspace root, since the agent's cwd depends on what was attached
  async customCommands(): Promise<Command[]> {
    const id = this.activeId;
    if (!id || this.dead) return [];
    const repo = this.active?.selected_repository?.split('/').pop() ?? '';
    const script = `python3 - ${JSON.stringify(repo)} <<'PY'
import json, pathlib, re, sys
repo = sys.argv[1] if len(sys.argv) > 1 else ''
roots = [pathlib.Path('/workspace')]
if repo:
    roots.insert(0, pathlib.Path('/workspace') / repo)
seen, out = set(), []
for root in roots:
    for folder in ('.agents/commands', '.claude/commands'):
        for file in sorted((root / folder).glob('*.md'))[:40]:
            name = file.stem.lower()
            if name in seen:
                continue
            text = file.read_text(errors='replace').strip()
            if not text:
                continue
            seen.add(name)
            title = re.search(r'^#\\s+(.+)$', text, re.M)
            hint = title.group(1) if title else text.split('\\n')[0]
            out.append({'name': name, 'hint': hint[:80], 'text': text[:6000]})
print(json.dumps(out))
PY`;
    try {
      const result = await api.runBash(id, script, '/workspace');
      const line = result.stdout.trim().split('\n').pop() ?? '[]';
      const found = JSON.parse(line) as Array<{ name: string; hint: string; text: string }>;
      return found.map((item) => ({ ...item, custom: true }));
    } catch {
      return [];
    }
  }

  // the transcript says which mode each prompt was sent in, so a reopened run
  // shows the mode it is actually using
  #readMode(rows: Row[]) {
    for (let i = rows.length - 1; i >= 0; i--) {
      const row = rows[i];
      if (row.type !== 'prompt') continue;
      const found = row.mode ?? row.text.match(/\[mode: (ask|plan|auto)\]/)?.[1];
      if (found) {
        if (this.mode !== found) this.setMode(found as WorkMode);
        return;
      }
    }
  }

  // a run in ask mode stops before each action and waits for an answer
  get waiting() {
    return this.status === 'waiting_for_confirmation';
  }

  get pending(): { name: string; detail: string } | null {
    for (let i = this.rows.length - 1; i >= 0; i--) {
      const row = this.rows[i];
      if (row.type === 'tool') return { name: String(row.name || 'an action'), detail: String(row.detail || '') };
    }
    return null;
  }

  async answer(accept: boolean) {
    const id = this.activeId;
    if (!id) return;
    this.error = null;
    try {
      this.status = accept ? 'running' : 'waiting';
      await api.answerGate(id, accept);
      void this.refresh();
    } catch (err) {
      this.status = 'waiting_for_confirmation';
      this.error = describe(err);
    }
  }

  // the mode is enforced, not only written into the prompt: ask gates the sandbox
  async #enforceGate(mode: WorkMode) {
    const id = this.activeId;
    if (!id || this.dead) return;
    try {
      if (mode === 'ask') {
        await api.setGate(id, 'AlwaysConfirm');
      } else {
        await api.setGate(id, 'NeverConfirm');
        // leaving ask releases whatever was waiting on the gate
        if (this.waiting) await api.answerGate(id, true);
      }
    } catch {
      // a sandbox that is gone cannot be gated; the mode note still applies
    }
  }

  setMode(mode: WorkMode) {
    this.mode = mode;
    localStorage.setItem(MODE_KEY, mode);
    void this.#enforceGate(mode);
  }

  async create(task: string, repository?: string, branch?: string) {
    this.busy = true;
    this.error = null;
    this.starting = 'creating the conversation…';
    try {
      const id = await api.startConversation({ task, repository, branch, mode: this.mode }, (note) => (this.starting = note));
      if (repository) {
        const attached = await api.repoAttached(id, repository);
        this.warning = attached
          ? null
          : `the checkout of ${repository} did not appear in this sandbox — the run is working in a scratch directory`;
      } else if (/\bthis (repo|repository)\b|\bthe repositor(y|ies)\b|\brepository's\b/i.test(task)) {
        // the task talks about a checkout nobody attached; say so before the
        // agent starts reading empty directories and calls it a review
        this.warning = 'no repository was attached, so this run works in an empty sandbox — start it again with a repository if the task is about one';
      } else {
        this.warning = null;
      }
      this.names = { ...this.names, [id]: task.replace(/\s+/g, ' ').slice(0, 72) };
      localStorage.setItem(NAMES, JSON.stringify(this.names));
      this.starting = 'connecting to the sandbox…';
      await this.refresh();
      this.open(id, true);
      this.draftRepo = '';
      await this.refresh();
    } catch (err) {
      this.error = describe(err);
      this.draft = true;
    } finally {
      this.starting = null;
      this.busy = false;
    }
  }

  async send(text: string) {
    const conversation = this.active;
    if (!conversation) return;
    this.error = null;
    try {
      // the files as they are now, so this turn can be rewound; capped so a slow
      // sandbox never holds up the prompt
      await Promise.race([this.checkpoint(`before: ${text.replace(/\s+/g, ' ').slice(0, 60)}`), new Promise((r) => setTimeout(r, 3000))]);
      await api.sendMessage(conversation, text, this.mode);
      this.#patchActive({ ...conversation, execution_status: 'running' });
    } catch (err) {
      if (gone(err)) {
        this.dead = true;
        this.error = null;
      } else {
        this.error = describe(err);
      }
    }
  }

  async stop() {
    const conversation = this.active;
    if (!conversation) return;
    try {
      await api.interrupt(conversation);
      this.#patchActive({ ...conversation, execution_status: 'paused' });
    } catch (err) {
      this.error = describe(err);
    }
  }

  async remove(id: string) {
    const conversation = this.conversations.find((c) => c.id === id);
    if (!conversation) return;
    try {
      await api.removeConversation(conversation);
    } catch (err) {
      this.error = describe(err);
      return;
    }
    try {
      localStorage.removeItem(LOG(id));
    } catch {
      void 0;
    }
    if (this.activeId === id) this.startDraft();
    await this.refresh();
  }

  async loadDiff() {
    const conversation = this.active;
    // a released sandbox cannot answer for a diff; asking only leaves a 422 in
    // the console and a panel that looks broken
    const live = conversation?.sandbox_status && conversation.sandbox_status !== 'MISSING';
    if (!conversation || this.dead || !live || !conversation.selected_repository) {
      this.diff = '';
      return;
    }
    try {
      this.diff = await api.loadDiff(conversation);
    } catch {
      this.diff = '';
    }
  }
}

export const harness = new Harness();
