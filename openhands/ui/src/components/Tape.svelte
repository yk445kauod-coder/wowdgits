<script lang="ts">
  import { harness } from '../lib/harness.svelte';
  import RowView from './RowView.svelte';

  let viewport = $state<HTMLDivElement | null>(null);
  let pinned = $state(true);

  const toLatest = () => {
    const el = viewport;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
    pinned = true;
  };

  $effect(() => {
    harness.rows.length;
    if (pinned) queueMicrotask(toLatest);
  });

  const onScroll = () => {
    const el = viewport;
    if (!el) return;
    pinned = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };
</script>

<div class="tape scroll" bind:this={viewport} onscroll={onScroll}>
  {#if harness.rows.length === 0}
    <div class="empty">
      <p class="serif headline">Nothing running.</p>
      <p class="soft">
        {#if harness.active}
          Send the first instruction below and the harness will record every step the agent takes.
        {:else}
          Start a run: say what should happen, name a repository, and let the agent do the work.
        {/if}
      </p>
    </div>
  {:else}
    {#each harness.rows as row (row.id)}
      <RowView {row} />
    {/each}
    <div class="tail">
      <span class="mono">
        {#if harness.running}
          <span class="dot busy"></span> working
        {:else if harness.status === 'finished'}
          <span class="dot live"></span> finished
        {:else}
          <span class="dot"></span> {harness.status}
        {/if}
      </span>
    </div>
  {/if}
</div>

{#if !pinned}
  <button class="jump mono" onclick={toLatest}>↓ latest</button>
{/if}

<style>
  .tape { flex: 1; min-height: 0; padding: 8px 40px 28px; }
  .empty { max-width: 560px; margin: 12vh auto 0; text-align: center; }
  .headline { font-size: 40px; font-weight: 600; margin: 0 0 12px; letter-spacing: -0.02em; }
  .tail { margin: 26px 0 0 2px; font-size: 11.5px; color: var(--ink-faint); display: flex; gap: 8px; align-items: center; }
  .jump {
    position: absolute; left: 50%; transform: translateX(-50%); bottom: 132px;
    border: 1px solid var(--line-strong); background: var(--surface); border-radius: 999px;
    padding: 6px 14px; font-size: 11.5px; color: var(--ink-soft);
  }
  .jump:hover { border-color: var(--primary); color: var(--primary); }
</style>
