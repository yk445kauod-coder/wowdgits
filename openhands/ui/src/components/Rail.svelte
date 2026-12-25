<script lang="ts">
  import { ago, oneLine } from '../lib/format';
  import { harness } from '../lib/harness.svelte';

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
      <button
        class="item"
        class:active={conversation.id === harness.activeId}
        onclick={() => harness.open(conversation.id)}
      >
        <span class="title serif">{label(conversation.id)}</span>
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
    <a class="legacy mono" href="/legacy" target="_blank" rel="noreferrer">legacy ui ↗</a>
  </div>
</aside>

<style>
  .rail { width: var(--rail); flex: none; border-right: 1px solid var(--line); display: flex; flex-direction: column; background: var(--canvas); }
  .head { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px 10px; }
  .new {
    width: 26px; height: 26px; border-radius: 999px; border: 1px solid var(--line-strong);
    display: grid; place-items: center; font-size: 15px; line-height: 1; color: var(--ink-soft); background: var(--surface);
  }
  .new:hover { background: var(--primary); border-color: var(--primary); color: #fff; }
  .list { flex: 1; min-height: 0; padding: 0 8px 8px; }
  .item {
    display: flex; flex-direction: column; gap: 3px; width: 100%; text-align: left;
    padding: 10px 10px 10px 12px; border-radius: 7px; border-left: 2px solid transparent; margin-bottom: 1px;
  }
  .item:hover { background: rgba(17, 24, 39, 0.04); }
  .item.active { background: var(--surface); border-left-color: var(--primary); box-shadow: inset 0 0 0 1px var(--line); }
  .title { font-size: 14.5px; font-weight: 600; line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .sub { display: flex; align-items: center; gap: 6px; font-size: 10.5px; color: var(--ink-faint); }
  .empty { padding: 12px; font-size: 13px; }
  .foot { border-top: 1px solid var(--line); padding: 10px 16px; }
  .legacy { font-size: 10.5px; color: var(--ink-faint); text-decoration: none; }
  .legacy:hover { color: var(--primary); }
  @media (max-width: 860px) { .rail { display: none; } }
</style>
