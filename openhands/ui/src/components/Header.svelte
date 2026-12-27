<script lang="ts">
  import { harness } from '../lib/harness.svelte';
  import { settings } from '../lib/settings.svelte';
  import Logo from './Logo.svelte';

  let {
    onPalette,
    onMenu,
    onPanel
  }: { onPalette: () => void; onMenu: () => void; onPanel: () => void } = $props();

  let now = $state(Date.now());
  $effect(() => {
    const tick = setInterval(() => (now = Date.now()), 5000);
    return () => clearInterval(tick);
  });

  const quiet = $derived(harness.running && harness.lastAt ? Math.round((now - harness.lastAt) / 1000) : 0);
  const stalled = $derived(quiet > 75);
  const dotClass = $derived(
    !harness.apiOk ? 'bad' : harness.busy ? 'busy' : stalled ? 'slow' : harness.waiting ? 'slow' : harness.running ? 'busy' : harness.done ? 'live' : harness.status === 'error' ? 'bad' : ''
  );
  const label = $derived(
    !harness.apiOk
      ? 'offline'
      : harness.busy
        ? 'starting'
        : harness.draft
          ? 'new'
        : harness.waiting
        ? 'needs approval'
        : stalled
        ? `waiting · ${quiet > 120 ? Math.round(quiet / 60) + 'm' : quiet + 's'}`
        : harness.running
          ? 'running'
          : harness.done
            ? 'finished'
            : harness.link === 'closed'
              ? 'idle'
              : harness.status
  );
  const connection = $derived(
    stalled ? 'no events for a while — the model provider is slow, the run is still alive' : 'connection'
  );
  const model = $derived((harness.active?.llm_model ?? settings.llm.model ?? '').replace('text-completion-openai/', ''));
</script>

<header class="top hair">
  <button class="burger" onclick={onMenu} aria-label="Sessions" aria-expanded={harness.rail}>
    <span></span><span></span><span></span>
  </button>

  <div class="brand">
    <Logo size={38} />
    <div class="word">
      <span class="name">Hairless</span>
      <span class="tag mono">the agentic coding harness</span>
    </div>
  </div>

  <div class="meta">
    <span class="pill" class:slow={stalled} title={connection}>
      <span class="dot {dotClass}"></span>
      <span class="mono">{label}</span>
    </span>
    {#if model}
      <button class="pill mono wide" title="model — click to change" onclick={() => settings.show('model')}>{model}</button>
    {/if}
    {#if harness.active?.selected_repository}
      <span class="pill mono wide" title="repository">{harness.active.selected_repository.split('/').slice(-1)[0]}</span>
    {/if}
    <button class="pill key" onclick={onPalette} aria-label="Commands" title="Commands">
      <span class="mono wide">⌘K</span><span class="mono only-narrow">⌕</span>
    </button>
    <button class="pill key panel" onclick={onPanel} aria-label="Run panel" aria-expanded={harness.sheet}>
      <span class="mono">⋯</span>
    </button>
  </div>
</header>

<style>
  .top {
    display: flex; align-items: center; justify-content: space-between; gap: 10px;
    height: 64px; padding: 0 20px 0 18px;
  }
  .brand { display: flex; align-items: center; gap: 12px; min-width: 0; }
  .word { display: flex; flex-direction: column; line-height: 1.05; min-width: 0; }
  .name { font-weight: 800; font-size: 21px; letter-spacing: -0.02em; color: var(--cream); }
  .tag { font-size: 9.5px; letter-spacing: 0.22em; text-transform: uppercase; color: var(--ink-faint); margin-top: 3px; }
  .meta { display: flex; align-items: center; gap: 8px; }
  .key:hover { border-color: var(--accent); color: var(--accent); }
  .burger, .panel, .only-narrow { display: none; }

  @media (max-width: 900px) {
    .top { height: 56px; padding: 0 12px; }
    .name { font-size: 18px; }
    .tag { display: none; }
    .wide { display: none; }
    .burger {
      display: grid; gap: 4px; width: 40px; height: 40px; place-content: center;
      border-radius: 8px; border: 1px solid var(--line); background: var(--panel);
    }
    .burger span { display: block; width: 16px; height: 1.5px; background: var(--ink-soft); border-radius: 2px; }
    .burger:hover span { background: var(--cream); }
    .pill.key { min-width: 40px; height: 34px; justify-content: center; }
    .only-narrow { display: inline; }
    .panel { display: inline-flex; }
  }
</style>
