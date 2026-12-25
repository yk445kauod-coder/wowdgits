<script lang="ts">
  import { ago, oneLine } from '../lib/format';
  import { harness } from '../lib/harness.svelte';
  import { settings } from '../lib/settings.svelte';

  let { onNew }: { onNew: () => void } = $props();

  const label = (id: string) => {
    const conversation = harness.conversations.find((c) => c.id === id);
    const title = conversation?.title ?? '';
    if (title && !/^Conversation \w+$/.test(title)) return title;
    return harness.names[id] ?? id.slice(0, 8);
  };
</script>

<aside class="rail">
  <div class="head">
    <span class="eyebrow">runs</span>
    <button class="new" onclick={onNew} aria-label="New run">+</button>
  </div>

  <nav class="list scroll">
    {#each harness.conversations as conversation (conversation.id)}
      {@const status = (conversation.execution_status ?? '').toLowerCase()}
      <button class="item" class:active={conversation.id === harness.activeId} onclick={() => harness.open(conversation.id)}>
        <span class="title">{label(conversation.id)}</span>
        <span class="sub mono">
          <span class="dot {status === 'running' ? 'busy' : status === 'finished' ? 'live' : status === 'error' ? 'bad' : ''}"></span>
          {conversation.selected_repository ? oneLine(conversation.selected_repository.split('/').slice(-1)[0], 16) : 'no repo'}
          · {ago(conversation.created_at)}
        </span>
      </button>
    {:else}
      <p class="empty soft">No runs yet.</p>
    {/each}
  </nav>

  <div class="foot">
    <button class="link mono" onclick={() => settings.show('model')}>settings</button>
    <a class="link mono" href="/legacy" target="_blank" rel="noreferrer">legacy ↗</a>
  </div>
</aside>

<style>
  .rail { width: var(--rail); flex: none; border-right: 1px solid var(--line); display: flex; flex-direction: column; background: var(--bg); }
  .head { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px 10px; }
  .new {
    width: 26px; height: 26px; border-radius: 6px; border: 1px solid var(--line-strong);
    display: grid; place-items: center; font-size: 15px; line-height: 1; color: var(--ink-soft); background: var(--panel);
  }
  .new:hover { background: var(--accent); border-color: var(--accent); color: #1a0a03; }
  .list { flex: 1; min-height: 0; padding: 0 8px 8px; }
  .item {
    display: flex; flex-direction: column; gap: 4px; width: 100%; text-align: left;
    padding: 10px 10px 10px 12px; border-radius: 7px; border-left: 2px solid transparent; margin-bottom: 2px;
  }
  .item:hover { background: var(--panel); }
  .item.active { background: var(--panel); border-left-color: var(--accent); box-shadow: inset 0 0 0 1px var(--line); }
  .title {
    font-size: 13px; font-weight: 600; line-height: 1.35; color: var(--ink);
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  }
  .sub { display: flex; align-items: center; gap: 6px; font-size: 10.5px; color: var(--ink-faint); }
  .empty { padding: 12px; font-size: 13px; }
  .foot { border-top: 1px solid var(--line); padding: 10px 16px; display: flex; gap: 16px; }
  .link { font-size: 10.5px; color: var(--ink-faint); text-decoration: none; }
  .link:hover { color: var(--accent); }
  @media (max-width: 900px) { .rail { display: none; } }
</style>
