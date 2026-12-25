<script lang="ts">
  import { onMount } from 'svelte';
  import Composer from './components/Composer.svelte';
  import Facts from './components/Facts.svelte';
  import Header from './components/Header.svelte';
  import Palette from './components/Palette.svelte';
  import Rail from './components/Rail.svelte';
  import Tape from './components/Tape.svelte';
  import { harness } from './lib/harness.svelte';

  let palette = $state(false);
  let focusToken = $state(0);

  onMount(() => {
    void harness.boot();
    return () => harness.halt();
  });

  const newRun = () => {
    harness.activeId = null;
    harness.rows = [];
    focusToken += 1;
  };

  const onKey = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      palette = !palette;
    }
    if (event.key === 'Escape' && harness.running) void harness.stop();
  };
</script>

<svelte:window onkeydown={onKey} />

<div class="shell">
  <Header onPalette={() => (palette = true)} />
  <div class="body">
    <Rail onNew={newRun} />
    <main class="stage">
      {#if harness.error}
        <p class="error mono">{harness.error}</p>
      {/if}
      <Tape />
      <Composer {focusToken} />
    </main>
    {#if harness.showFacts}
      <Facts />
    {/if}
  </div>
</div>

<Palette bind:open={palette} onNew={newRun} onFocus={() => (focusToken += 1)} onReload={() => void harness.refresh()} />

<style>
  .shell { display: flex; flex-direction: column; height: 100%; background: var(--canvas); }
  .body { flex: 1; min-height: 0; display: flex; }
  .stage { flex: 1; min-width: 0; display: flex; flex-direction: column; position: relative; background: var(--canvas); }
  .error {
    margin: 10px 40px 0; padding: 9px 12px; font-size: 12px;
    border: 1px solid var(--danger); color: var(--danger); background: #fff5f5; border-radius: 6px;
  }
</style>
