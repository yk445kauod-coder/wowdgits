<script lang="ts">
  import { harness } from '../lib/harness.svelte';

  let { open = $bindable(false), onNew, onFocus, onReload }: {
    open?: boolean;
    onNew: () => void;
    onFocus: () => void;
    onReload: () => void;
  } = $props();

  let query = $state('');
  let cursor = $state(0);

  type Action = { label: string; hint: string; run: () => void; tone?: 'danger' };

  const actions = $derived.by<Action[]>(() => {
    const list: Action[] = [
      { label: 'New run', hint: 'start a fresh conversation', run: onNew },
      { label: 'Focus composer', hint: 'jump to the instruction box', run: onFocus },
      { label: 'Toggle facts', hint: 'show or hide the right panel', run: () => (harness.showFacts = !harness.showFacts) },
      { label: 'Reload runs', hint: 're-read the conversation list', run: onReload },
      { label: 'Refresh changes', hint: 'pull the current diff', run: () => void harness.loadDiff() }
    ];
    if (harness.running) list.unshift({ label: 'Stop run', hint: 'interrupt the agent now', run: () => void harness.stop() });
    if (harness.active)
      list.push({
        label: 'Delete this run',
        hint: harness.active.id.slice(0, 8),
        tone: 'danger',
        run: () => void harness.remove(harness.active!.id)
      });
    return list;
  });

  const filtered = $derived(
    actions.filter((a) => `${a.label} ${a.hint}`.toLowerCase().includes(query.trim().toLowerCase()))
  );

  const choose = (action?: Action) => {
    const target = action ?? filtered[cursor];
    if (!target) return;
    open = false;
    query = '';
    cursor = 0;
    target.run();
  };

  const keydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') open = false;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      cursor = Math.min(cursor + 1, filtered.length - 1);
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      cursor = Math.max(cursor - 1, 0);
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      choose();
    }
  };

  $effect(() => {
    if (open) cursor = 0;
  });
</script>

{#if open}
  <div class="veil" role="presentation" onclick={() => (open = false)}>
    <div class="panel" role="dialog" aria-modal="true" aria-label="Commands" onclick={(e) => e.stopPropagation()}>
      <input
        bind:value={query}
        {keydown}
        placeholder="Type a command…"
        aria-label="Command"
        autofocus
      />
      <ul>
        {#each filtered as action, index (action.label)}
          <li>
            <button class:active={index === cursor} onclick={() => choose(action)} onmouseenter={() => (cursor = index)}>
              <span class="label">{action.label}</span>
              <span class="hint mono">{action.hint}</span>
            </button>
          </li>
        {:else}
          <li class="none mono">nothing matches</li>
        {/each}
      </ul>
    </div>
  </div>
{/if}

<style>
  .veil {
    position: fixed; inset: 0; background: rgba(17, 24, 39, 0.28); backdrop-filter: blur(2px);
    display: flex; justify-content: center; padding-top: 14vh; z-index: 40;
  }
  .panel {
    width: min(560px, 92vw); height: fit-content; background: var(--surface);
    border: 1px solid var(--line-strong); border-radius: 12px; overflow: hidden;
    box-shadow: 0 24px 60px rgba(17, 24, 39, 0.18);
  }
  input {
    width: 100%; border: none; border-bottom: 1px solid var(--line); padding: 16px 18px;
    font: inherit; font-size: 16px; outline: none;
  }
  ul { list-style: none; margin: 0; padding: 6px; max-height: 46vh; overflow-y: auto; }
  button { display: flex; width: 100%; align-items: baseline; gap: 12px; padding: 10px 12px; border-radius: 7px; text-align: left; }
  button.active { background: var(--canvas); }
  .label { font-size: 14.5px; }
  .hint { font-size: 11px; color: var(--ink-faint); }
  .none { padding: 14px; font-size: 12px; color: var(--ink-faint); }
</style>
