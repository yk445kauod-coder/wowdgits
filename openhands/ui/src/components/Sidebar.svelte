<script lang="ts">
  import { ago, oneLine } from '../lib/format';
  import { harness } from '../lib/harness.svelte';
  import { settings } from '../lib/settings.svelte';

  let {
    onNew,
    onPickRepo,
    open = false,
    onClose
  }: { onNew: () => void; onPickRepo: (repo: string) => void; open?: boolean; onClose?: () => void } = $props();

  let query = $state('');
  let reposOpen = $state(false);
  let repoQuery = $state('');

  const title = (id: string, fallback?: string | null) => {
    const conversation = harness.conversations.find((c) => c.id === id);
    const named = conversation?.title ?? fallback ?? '';
    if (named && !/^Conversation \w+$/.test(named)) return named;
    return harness.names[id] ?? id.slice(0, 8);
  };

  const statusClass = (status?: string | null) => {
    const value = (status ?? '').toLowerCase();
    if (value === 'running' || value === 'waiting') return 'busy';
    if (value === 'finished') return 'live';
    if (value === 'error' || value === 'stuck') return 'bad';
    return '';
  };

  const matches = (id: string) => {
    if (!query.trim()) return true;
    const needle = query.trim().toLowerCase();
    const conversation = harness.conversations.find((c) => c.id === id);
    return [title(id), conversation?.selected_repository ?? '', id].join(' ').toLowerCase().includes(needle);
  };

  const dayKey = (iso?: string | null) => {
    const date = new Date(iso ?? 0);
    const today = new Date();
    const yesterday = new Date(Date.now() - 86400000);
    if (date.toDateString() === today.toDateString()) return 'today';
    if (date.toDateString() === yesterday.toDateString()) return 'yesterday';
    return 'earlier';
  };

  const groups = $derived.by(() => {
    const buckets: Array<{ label: string; items: typeof harness.conversations }> = [
      { label: 'today', items: [] },
      { label: 'yesterday', items: [] },
      { label: 'earlier', items: [] }
    ];
    for (const conversation of harness.conversations) {
      if (!matches(conversation.id)) continue;
      const key = dayKey(conversation.created_at);
      buckets.find((b) => b.label === key)?.items.push(conversation);
    }
    return buckets.filter((bucket) => bucket.items.length > 0);
  });

  const repos = $derived(
    harness.repos
      .filter((repo) => !repoQuery.trim() || repo.full_name.toLowerCase().includes(repoQuery.trim().toLowerCase()))
      .slice(0, reposOpen ? 60 : 6)
  );
</script>

<aside class="side" class:open>
  <div class="top">
    <span class="eyebrow">sessions</span>
    <div class="acts">
      <button class="new" onclick={onNew} aria-label="New chat" title="New chat">+</button>
      <button class="new shut" onclick={() => onClose?.()} aria-label="Close sessions">×</button>
    </div>
  </div>

  <label class="search">
    <span class="mono">⌕</span>
    <input bind:value={query} placeholder="search runs" aria-label="Search runs" />
    {#if query}<button class="clear" onclick={() => (query = '')} aria-label="Clear">✕</button>{/if}
  </label>

  <nav class="list scroll">
    {#each groups as group (group.label)}
      <p class="group mono">{group.label}</p>
      {#each group.items as conversation (conversation.id)}
        <button class="item" class:active={conversation.id === harness.activeId} onclick={() => harness.open(conversation.id)}>
          <span class="row">
            <span class="dot {statusClass(conversation.execution_status)}"></span>
            <span class="title">{oneLine(title(conversation.id), 64)}</span>
          </span>
          <span class="sub mono">
            {conversation.selected_repository ? oneLine(conversation.selected_repository.split('/').slice(-1)[0], 18) : 'no repo'}
            · {ago(conversation.created_at)}
            {#if conversation.llm_model}· {oneLine(conversation.llm_model.replace('text-completion-openai/', ''), 18)}{/if}
          </span>
        </button>
      {/each}
    {:else}
      <p class="empty soft">{query ? 'nothing matches that.' : 'no runs yet.'}</p>
    {/each}
  </nav>

  <section class="repos">
    <button class="head" onclick={() => (reposOpen = !reposOpen)} aria-expanded={reposOpen}>
      <span class="eyebrow">repositories</span>
      <span class="mono count">{harness.repos.length || '—'}</span>
    </button>
    {#if reposOpen}
      <label class="search tight">
        <span class="mono">⌕</span>
        <input bind:value={repoQuery} placeholder="filter repositories" aria-label="Filter repositories" />
      </label>
      <div class="repolist scroll">
        {#each repos as repo (repo.full_name)}
          <button class="repo" onclick={() => onPickRepo(repo.full_name)} title={repo.full_name}>
            <span class="mono">{oneLine(repo.full_name, 30)}</span>
            <span class="mono br">{repo.main_branch ?? ''}</span>
          </button>
        {:else}
          <p class="empty soft">{harness.repos.length ? 'no match.' : 'no repositories — connect github in settings.'}</p>
        {/each}
      </div>
    {/if}
  </section>

  <div class="foot">
    <button class="link mono" class:on={settings.githubTokenSet} onclick={() => settings.show('github')}>
      <span class="dot {settings.githubTokenSet ? 'live' : 'bad'}"></span>
      {settings.githubTokenSet ? 'github' : 'connect github'}
    </button>
    <button class="link mono" onclick={() => settings.show('model')}>settings</button>
    <a class="link mono" href="/classic" target="_blank" rel="noreferrer">classic ↗</a>
  </div>
</aside>

<style>
  .side { width: var(--rail); flex: none; border-right: 1px solid var(--line); display: flex; flex-direction: column; background: var(--bg); min-height: 0; }
  .acts { display: flex; gap: 6px; align-items: center; }
  .new.shut { display: none; }
  .top { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px 8px; }
  .new {
    width: 26px; height: 26px; border-radius: 6px; border: 1px solid var(--line-strong);
    display: grid; place-items: center; font-size: 15px; line-height: 1; color: var(--ink-soft); background: var(--panel);
  }
  .new:hover { background: var(--accent); border-color: var(--accent); color: #1a0a03; }
  .search {
    display: flex; align-items: center; gap: 7px; margin: 0 12px 8px; padding: 0 9px;
    border: 1px solid var(--line); border-radius: 6px; background: var(--panel); color: var(--ink-faint);
  }
  .search:focus-within { border-color: var(--line-strong); }
  .search input { flex: 1; min-width: 0; border: 0; background: none; padding: 7px 0; font-size: 12px; color: var(--ink); }
  .search input::placeholder { color: var(--ink-faint); }
  .search.tight { margin: 0 12px 6px; }
  .clear { color: var(--ink-faint); font-size: 10px; }
  .list { flex: 1; min-height: 0; padding: 0 8px 8px; }
  .group { margin: 10px 0 4px; padding: 0 8px; font-size: 9.5px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-faint); }
  .item {
    display: flex; flex-direction: column; gap: 4px; width: 100%; text-align: left;
    padding: 9px 10px 9px 11px; border-radius: 7px; border-left: 2px solid transparent; margin-bottom: 2px;
  }
  .item:hover { background: var(--panel); }
  .item.active { background: var(--panel); border-left-color: var(--accent); box-shadow: inset 0 0 0 1px var(--line); }
  .row { display: flex; align-items: center; gap: 7px; }
  .title {
    font-size: 12.5px; font-weight: 600; line-height: 1.35; color: var(--ink);
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .sub { display: flex; align-items: center; gap: 5px; font-size: 10px; color: var(--ink-faint); padding-left: 13px; }
  .repos { border-top: 1px solid var(--line); padding: 8px 0 6px; }
  .head { display: flex; align-items: center; justify-content: space-between; width: 100%; padding: 4px 16px; }
  .count { font-size: 10px; color: var(--ink-faint); }
  .repolist { max-height: 190px; padding: 0 8px; }
  .repo {
    display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%;
    padding: 6px 8px; border-radius: 6px; font-size: 11px; color: var(--ink-soft); text-align: left;
  }
  .repo:hover { background: var(--panel); color: var(--ink); }
  .br { font-size: 9.5px; color: var(--ink-faint); }
  .empty { padding: 8px; font-size: 11.5px; }
  .foot { border-top: 1px solid var(--line); padding: 9px 14px; display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
  .link { display: inline-flex; align-items: center; gap: 5px; font-size: 10.5px; color: var(--ink-faint); text-decoration: none; }
  .link:hover, .link.on { color: var(--ink); }
  @media (max-width: 900px) {
    .side {
      position: fixed; z-index: 40; top: 0; bottom: 0; left: 0; width: min(86vw, 330px);
      border-right: 1px solid var(--line-strong); transform: translateX(-102%);
      transition: transform .22s cubic-bezier(.32, .72, 0, 1); box-shadow: 0 0 60px rgba(0, 0, 0, .6);
      padding-top: env(safe-area-inset-top); padding-bottom: env(safe-area-inset-bottom);
    }
    .side.open { transform: translateX(0); }
    .new.shut { display: grid; font-size: 17px; }
    .item { padding: 12px 10px; }
    .title { font-size: 13.5px; }
    .search input { font-size: 16px; }
  }
</style>
