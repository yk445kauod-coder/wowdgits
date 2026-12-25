import * as api from './api';
import { span, toRow, toolCount } from './events';
import type { Conversation, RawEvent, Row } from './types';

const byNewest = (a: Conversation, b: Conversation) => (b.created_at ?? '').localeCompare(a.created_at ?? '');

const NAMES = 'harness.names';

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
  link = $state<'connecting' | 'open' | 'closed'>('closed');
  apiOk = $state(true);
  busy = $state(false);
  error = $state<string | null>(null);
  diff = $state('');
  showFacts = $state(true);
  names = $state<Record<string, string>>(readNames());

  #events = new Map<string, RawEvent>();
  #socketOff: (() => void) | null = null;
  #poll: ReturnType<typeof setInterval> | null = null;

  get active(): Conversation | null {
    return this.conversations.find((c) => c.id === this.activeId) ?? null;
  }

  get status(): string {
    return (this.active?.execution_status ?? 'new').toLowerCase();
  }

  get running(): boolean {
    return this.status === 'running' || this.status === 'waiting';
  }

  get facts() {
    return {
      events: this.rows.length,
      tools: toolCount(this.rows),
      span: span(this.rows)
    };
  }

  async boot() {
    await this.refresh();
    if (!this.activeId && this.conversations[0]) this.open(this.conversations[0].id);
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
      if (this.activeId && !list.some((c) => c.id === this.activeId)) {
        this.activeId = null;
        this.rows = [];
        this.#events.clear();
        this.#socketOff?.();
      }
      const live = list.find((c) => c.id === this.activeId);
      if (live?.execution_status && this.status !== live.execution_status.toLowerCase()) {
        const previous = this.status;
        this.#patchActive(live);
        if (previous === 'running' && !this.running) void this.loadDiff();
      }
    } catch (err) {
      this.apiOk = false;
      this.error = err instanceof Error ? err.message : String(err);
    }
  }

  #patchActive(next: Conversation) {
    this.conversations = this.conversations.map((c) => (c.id === next.id ? { ...c, ...next } : c));
  }

  open(id: string) {
    if (this.activeId === id) return;
    this.#socketOff?.();
    this.activeId = id;
    this.#events.clear();
    this.rows = [];
    this.diff = '';
    this.error = null;

    const conversation = this.active;
    if (!conversation) return;

    this.link = 'connecting';
    void api
      .loadEvents(conversation)
      .then((events) => {
        events.forEach((e) => this.#ingest(e));
        this.#flush();
      })
      .catch(() => void 0);

    this.#socketOff = api.watchEvents(
      conversation,
      (event) => {
        this.#ingest(event);
        this.#scheduled ||= Promise.resolve().then(() => {
          this.#scheduled = null;
          this.#flush();
        });
      },
      (status) => {
        this.link = status;
      }
    );
    void this.loadDiff();
  }

  #scheduled: Promise<void> | null = null;

  #ingest(event: RawEvent) {
    const key = String(event.id ?? `${event.kind}:${event.timestamp}`);
    this.#events.set(key, event);
  }

  #flush() {
    const rows: Row[] = [];
    for (const event of this.#events.values()) {
      const row = toRow(event);
      if (row) rows.push(row);
    }
    rows.sort((a, b) => (a.at ?? '').localeCompare(b.at ?? ''));
    this.rows = rows;
  }

  async create(task: string, repository?: string, branch?: string) {
    this.busy = true;
    this.error = null;
    try {
      const id = await api.startConversation({ task, repository, branch });
      this.names = { ...this.names, [id]: task.replace(/\s+/g, ' ').slice(0, 72) };
      localStorage.setItem(NAMES, JSON.stringify(this.names));
      await this.refresh();
      this.open(id);
      await this.refresh();
    } catch (err) {
      this.error = err instanceof Error ? err.message : String(err);
    } finally {
      this.busy = false;
    }
  }

  async send(text: string) {
    const conversation = this.active;
    if (!conversation) return;
    this.error = null;
    try {
      await api.sendMessage(conversation, text);
      this.#patchActive({ ...conversation, execution_status: 'running' });
    } catch (err) {
      this.error = err instanceof Error ? err.message : String(err);
    }
  }

  async stop() {
    const conversation = this.active;
    if (!conversation) return;
    try {
      await api.interrupt(conversation);
      this.#patchActive({ ...conversation, execution_status: 'paused' });
    } catch (err) {
      this.error = err instanceof Error ? err.message : String(err);
    }
  }

  async remove(id: string) {
    const conversation = this.conversations.find((c) => c.id === id);
    if (!conversation) return;
    await api.removeConversation(conversation);
    if (this.activeId === id) this.activeId = null;
    await this.refresh();
    if (!this.activeId && this.conversations[0]) this.open(this.conversations[0].id);
  }

  async loadDiff() {
    const conversation = this.active;
    if (!conversation) return;
    try {
      this.diff = await api.loadDiff(conversation);
    } catch {
      this.diff = '';
    }
  }
}

export const harness = new Harness();
