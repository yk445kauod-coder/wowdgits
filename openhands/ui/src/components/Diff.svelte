<script lang="ts">
  import { harness } from '../lib/harness.svelte';

  const lines = $derived(harness.diff ? harness.diff.split('\n') : []);
  const stats = $derived.by(() => ({
    plus: lines.filter((l) => l.startsWith('+') && !l.startsWith('+++')).length,
    minus: lines.filter((l) => l.startsWith('-') && !l.startsWith('---')).length
  }));

  const cls = (line: string) => {
    if (line.startsWith('diff --git') || line.startsWith('index ') || line.startsWith('---') || line.startsWith('+++')) return 'meta';
    if (line.startsWith('@@')) return 'hunk';
    if (line.startsWith('+')) return 'add';
    if (line.startsWith('-')) return 'del';
    return '';
  };
</script>

{#if harness.diffOpen}
  <div class="veil" role="presentation" onclick={() => (harness.diffOpen = false)}>
    <section class="sheet" role="dialog" aria-modal="true" aria-label="Changes" onclick={(e) => e.stopPropagation()}>
      <header>
        <div class="title">
          <span class="eyebrow">changes</span>
          <span class="mono counts"><span class="ok">+{stats.plus}</span> <span class="no">−{stats.minus}</span></span>
        </div>
        <div class="actions">
          <button class="mono" onclick={() => harness.loadDiff()}>reload</button>
          <button class="mono close" onclick={() => (harness.diffOpen = false)} aria-label="Close">✕</button>
        </div>
      </header>
      <div class="body scroll">
        {#if lines.length}
          <pre class="mono">{#each lines as line, i (i)}<span class={cls(line)}>{line}
</span>{/each}</pre>
        {:else}
          <p class="empty mono">clean — nothing changed in this run</p>
        {/if}
      </div>
    </section>
  </div>
{/if}

<style>
  .veil { position: fixed; inset: 0; background: rgba(4, 4, 6, 0.66); display: grid; place-items: center; z-index: 45; padding: 4vh 3vw; }
  .sheet {
    width: 100%; max-width: 1000px; height: 100%; background: var(--panel); border: 1px solid var(--line);
    border-radius: 10px; display: flex; flex-direction: column; overflow: hidden;
  }
  header { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid var(--line); }
  .title { display: flex; align-items: baseline; gap: 12px; }
  .counts { font-size: 12px; }
  .ok { color: var(--success); }
  .no { color: var(--danger); }
  .actions { display: flex; gap: 12px; align-items: center; }
  .actions button { font-size: 11px; color: var(--ink-faint); }
  .actions button:hover { color: var(--ink); }
  .body { flex: 1; min-height: 0; background: #0b0b10; }
  pre { margin: 0; padding: 14px 16px; font-size: 12px; line-height: 1.65; color: var(--ink-soft); white-space: pre-wrap; }
  .meta { color: var(--beak); }
  .hunk { color: #7dd3fc; }
  .add { color: #86efac; background: rgba(74, 222, 128, 0.07); display: inline-block; width: 100%; }
  .del { color: #fca5a5; background: rgba(248, 113, 113, 0.07); display: inline-block; width: 100%; }
  .empty { padding: 24px; font-size: 12px; color: var(--ink-faint); }
</style>
