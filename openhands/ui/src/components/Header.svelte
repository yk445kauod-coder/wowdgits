<script lang="ts">
  import { harness } from '../lib/harness.svelte';
  import { settings } from '../lib/settings.svelte';
  import Logo from './Logo.svelte';

  let { onPalette }: { onPalette: () => void } = $props();

  const dotClass = $derived(
    !harness.apiOk ? 'bad' : harness.running ? 'busy' : harness.status === 'finished' ? 'live' : ''
  );
  const label = $derived(
    !harness.apiOk ? 'offline' : harness.running ? 'running' : harness.link === 'closed' ? 'idle' : harness.status
  );
  const model = $derived((harness.active?.llm_model ?? settings.llm.model ?? '').replace('text-completion-openai/', ''));
</script>

<header class="top hair">
  <div class="brand">
    <Logo size={38} />
    <div class="word">
      <span class="name">Hairless</span>
      <span class="tag mono">the agentic coding harness</span>
    </div>
  </div>

  <div class="meta">
    <span class="pill" title="connection">
      <span class="dot {dotClass}"></span>
      <span class="mono">{label}</span>
    </span>
    {#if model}
      <button class="pill mono" title="model — click to change" onclick={() => settings.show('model')}>{model}</button>
    {/if}
    {#if harness.active?.selected_repository}
      <span class="pill mono" title="repository">{harness.active.selected_repository.split('/').slice(-1)[0]}</span>
    {/if}
    <button class="pill key" onclick={onPalette} aria-label="Commands"><span class="mono">⌘K</span></button>
  </div>
</header>

<style>
  .top { display: flex; align-items: center; justify-content: space-between; height: 64px; padding: 0 20px 0 18px; }
  .brand { display: flex; align-items: center; gap: 12px; }
  .word { display: flex; flex-direction: column; line-height: 1.05; }
  .name { font-weight: 800; font-size: 21px; letter-spacing: -0.02em; color: var(--cream); }
  .tag { font-size: 9.5px; letter-spacing: 0.22em; text-transform: uppercase; color: var(--ink-faint); margin-top: 3px; }
  .meta { display: flex; align-items: center; gap: 8px; }
  .key:hover { border-color: var(--accent); color: var(--accent); }
  @media (max-width: 900px) {
    .meta .pill:not(:first-child):not(.key) { display: none; }
    .tag { display: none; }
  }
</style>
