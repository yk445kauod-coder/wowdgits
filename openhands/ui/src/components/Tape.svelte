<script lang="ts">
  import { harness } from '../lib/harness.svelte';
  import RowView from './RowView.svelte';

  let box = $state<HTMLDivElement | null>(null);
  let pinned = $state(true);

  const onScroll = () => {
    if (!box) return;
    pinned = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
  };

  $effect(() => {
    if (pinned && harness.rows.length && box) box.scrollTop = box.scrollHeight;
  });
</script>

<div class="tape scroll" bind:this={box} onscroll={onScroll}>
  {#if harness.rows.length}
    <div class="column">
      {#each harness.rows as row (row.key)}
        <RowView {row} />
      {/each}
      {#if harness.cached}
        <p class="cached mono">cached transcript — the sandbox is gone, this is the last view</p>
      {/if}
      {#if harness.running}
        <p class="working mono"><span class="dot busy"></span> working…</p>
      {:else}
        <p class="finished mono">{harness.status}</p>
      {/if}
    </div>
  {:else if harness.activeId}
    <div class="empty">
      <h1>{harness.running ? 'Starting…' : 'No transcript.'}</h1>
      <p>{harness.running ? 'The sandbox is coming up; the first events land in a moment.' : 'This run recorded no events, or the sandbox was reaped before it could.'}</p>
    </div>
  {:else if !harness.ready}
    <div class="empty"><p class="mono boot">reading runs…</p></div>
  {:else}
    <div class="empty">
      <h1>Nothing running.</h1>
      <p>Say what should happen, name a repository, and let the agent do the work.</p>
      <dl class="keys mono">
        <div><dt>⌘K</dt><dd>commands</dd></div>
        <div><dt>⏎</dt><dd>run</dd></div>
        <div><dt>esc</dt><dd>stop</dd></div>
      </dl>
    </div>
  {/if}
</div>

<style>
  .tape { flex: 1; min-height: 0; padding: 22px 0 8px; }
  .column { max-width: 900px; margin: 0 auto; padding: 0 40px; }
  .empty { max-width: 620px; margin: 8vh auto 0; padding: 0 40px; text-align: center; }
  .empty h1 {
    font-size: clamp(32px, 5vw, 46px); font-weight: 800; letter-spacing: -0.03em;
    margin: 0 0 12px; color: var(--cream); line-height: 1.05;
  }
  .empty p { margin: 0; color: var(--ink-soft); font-size: 15px; }
  .keys { display: flex; justify-content: center; gap: 26px; margin: 30px 0 0; }
  .keys div { display: flex; flex-direction: column; gap: 3px; }
  .keys dt { font-size: 12px; color: var(--accent); }
  .keys dd { margin: 0; font-size: 10px; color: var(--ink-faint); letter-spacing: 0.08em; text-transform: uppercase; }
  .working, .finished { display: flex; align-items: center; gap: 8px; font-size: 11px; color: var(--ink-faint); margin: 14px 0 0 4px; }
  .finished { letter-spacing: 0.06em; }
  .cached { margin: 0 0 14px; font-size: 10.5px; color: var(--beak); }
  .boot { font-size: 11px; color: var(--ink-faint); }
  @media (max-width: 900px) { .column, .empty { padding: 0 16px; } }
</style>
