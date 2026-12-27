<script lang="ts">
  import { harness } from '../lib/harness.svelte';
  import { settings } from '../lib/settings.svelte';
  import { ui } from '../lib/ui.svelte';

  let { open = $bindable(false), onNew, onFocus, onReload }: {
    open?: boolean;
    onNew: () => void;
    onFocus: () => void;
    onReload: () => void;
  } = $props();

  let query = $state('');
  let cursor = $state(0);

  type Action = { label: string; hint: string; run: () => void };

  const actions = $derived.by<Action[]>(() => {
    const list: Action[] = [
      { label: 'New run', hint: 'start a fresh conversation', run: onNew },
      { label: 'Focus composer', hint: 'jump to the instruction box', run: onFocus },
      { label: 'Model settings', hint: settings.llm.model ?? 'unset', run: () => void settings.show('model') },
      { label: 'Secrets and tokens', hint: `${settings.secrets.length} secrets`, run: () => void settings.show('secrets') },
      { label: 'Model profiles', hint: `${settings.profiles.length} saved`, run: () => void settings.show('profiles') },
      { label: 'Skills', hint: `${settings.skills.length} registered`, run: () => void settings.show('skills') },
      { label: 'Limits and budget', hint: 'budget, git identity', run: () => void settings.show('limits') },
      { label: 'Plan mode', hint: 'read only, then a numbered plan', run: () => harness.setMode('plan') },
      { label: 'Ask mode', hint: 'talk it through before editing', run: () => harness.setMode('ask') },
      { label: 'Auto mode', hint: 'edit and run without stopping', run: () => harness.setMode('auto') },
      { label: 'Artifacts', hint: 'plan, steps and touched files', run: () => (harness.panel = 'plan') },
      { label: 'Keyboard shortcuts', hint: 'keys, modes and commands', run: () => (ui.keys = true) },
      { label: 'Changes', hint: 'open the diff for this run', run: () => (harness.diffOpen = true) },
      { label: 'Refresh changes', hint: 'pull the current diff', run: () => void harness.loadDiff() },
      { label: 'Toggle facts', hint: 'show or hide the right panel', run: () => (harness.showFacts = !harness.showFacts) },
      { label: 'Reload runs', hint: 're-read the conversation list', run: onReload },
      { label: 'Copy run id', hint: harness.activeId?.slice(0, 8) ?? 'no run', run: () => void navigator.clipboard?.writeText(harness.activeId ?? '') },
      { label: 'Export transcript', hint: 'download this run as markdown', run: () => harness.exportTranscript() },
      { label: 'About this harness', hint: 'the landing page', run: () => window.open('/welcome', '_blank') }
    ];
    if (harness.running) list.unshift({ label: 'Stop run', hint: 'interrupt the agent now', run: () => void harness.stop() });
    if (harness.active) list.push({ label: 'Delete this run', hint: harness.active.id.slice(0, 8), run: () => void harness.remove(harness.active!.id) });
    return list;
  });

  const filtered = $derived(actions.filter((a) => `${a.label} ${a.hint}`.toLowerCase().includes(query.trim().toLowerCase())));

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
    if (event.key === 'ArrowDown') { event.preventDefault(); cursor = Math.min(cursor + 1, filtered.length - 1); }
    if (event.key === 'ArrowUp') { event.preventDefault(); cursor = Math.max(cursor - 1, 0); }
    if (event.key === 'Enter') { event.preventDefault(); choose(); }
  };

  $effect(() => {
    if (open) cursor = 0;
  });
</script>

{#if open}
  <div class="veil" role="presentation" onclick={() => (open = false)}>
    <div class="panel" role="dialog" aria-modal="true" aria-label="Commands" onclick={(e) => e.stopPropagation()}>
      <input bind:value={query} onkeydown={keydown} placeholder="Type a command…" aria-label="Command" autofocus />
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
    position: fixed; inset: 0; background: rgba(4, 4, 6, 0.62); backdrop-filter: blur(3px);
    display: flex; justify-content: center; padding-top: 13vh; z-index: 60;
  }
  .panel {
    width: min(560px, 92vw); height: fit-content; background: var(--panel);
    border: 1px solid var(--line-strong); border-radius: 10px; overflow: hidden;
    box-shadow: 0 28px 70px rgba(0, 0, 0, 0.6);
  }
  input {
    width: 100%; border: none; border-bottom: 1px solid var(--line); padding: 15px 17px;
    background: transparent; color: var(--ink); font: inherit; font-size: 15.5px; outline: none;
  }
  input::placeholder { color: var(--ink-faint); }
  ul { list-style: none; margin: 0; padding: 6px; max-height: 46vh; overflow-y: auto; }
  button { display: flex; width: 100%; align-items: baseline; gap: 12px; padding: 9px 11px; border-radius: 6px; text-align: left; }
  button.active { background: var(--panel-2); box-shadow: inset 0 0 0 1px var(--line); }
  .label { font-size: 14px; color: var(--ink); }
  .hint { font-size: 10.5px; color: var(--ink-faint); margin-left: auto; }
  .none { padding: 14px; font-size: 12px; color: var(--ink-faint); }

  @media (max-width: 900px) {
    .box {
      width: 100%; height: 100dvh; max-height: none; border-radius: 0; border: 0;
      padding-top: env(safe-area-inset-top); padding-bottom: env(safe-area-inset-bottom);
    }
    .search { font-size: 16px; }
    button { padding: 14px 12px; min-height: 46px; align-items: center; }
  }
</style>
