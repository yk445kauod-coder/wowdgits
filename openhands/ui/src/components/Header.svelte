<script lang="ts">
  import { harness } from '../lib/harness.svelte';

  let { onPalette }: { onPalette: () => void } = $props();

  const dotClass = $derived(
    !harness.apiOk ? 'bad' : harness.running ? 'busy' : harness.status === 'finished' ? 'live' : ''
  );
  const label = $derived(
    !harness.apiOk
      ? 'offline'
      : harness.running
        ? 'running'
        : harness.link === 'closed'
          ? 'idle'
          : harness.status
  );
</script>

<header class="top hair">
  <div class="brand">
    <span class="mark" aria-hidden="true">◳</span>
    <span class="serif name">Hairless <em>harness</em></span>
  </div>

  <div class="meta">
    <span class="pill">
      <span class="dot {dotClass}"></span>
      <span class="mono">{label}</span>
    </span>
    {#if harness.active?.llm_model}
      <span class="pill mono" title="model">{harness.active.llm_model.replace('text-completion-openai/', '')}</span>
    {/if}
    {#if harness.active?.selected_repository}
      <span class="pill mono" title="repository">{harness.active.selected_repository.split('/').slice(-1)[0]}</span>
    {/if}
    <button class="pill key" onclick={onPalette}>
      <span class="mono">⌘K</span>
    </button>
  </div>
</header>

<style>
  .top { display: flex; align-items: center; justify-content: space-between; height: 56px; padding: 0 20px 0 22px; }
  .brand { display: flex; align-items: center; gap: 10px; }
  .mark { color: var(--primary); font-size: 15px; }
  .name { font-size: 19px; font-weight: 700; letter-spacing: -0.015em; }
  .name em { font-style: italic; font-weight: 500; }
  .meta { display: flex; align-items: center; gap: 8px; }
  .key:hover { border-color: var(--primary); color: var(--primary); }
  @media (max-width: 860px) { .meta .pill:not(:first-child):not(.key) { display: none; } }
</style>
