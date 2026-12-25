<script lang="ts">
  import { onMount } from 'svelte';
  import Composer from './components/Composer.svelte';
  import Diff from './components/Diff.svelte';
  import Facts from './components/Facts.svelte';
  import Header from './components/Header.svelte';
  import Palette from './components/Palette.svelte';
  import Rail from './components/Rail.svelte';
  import Settings from './components/Settings.svelte';
  import Tape from './components/Tape.svelte';
  import { harness } from './lib/harness.svelte';
  import { settings } from './lib/settings.svelte';

  let palette = $state(false);
  let focusToken = $state(0);

  onMount(() => {
    void harness.boot();
    void settings.load();
    const deep = location.pathname.match(/^\/conversations\/([0-9a-f]{32})/);
    if (deep) void harness.open(deep[1]);
    return () => harness.halt();
  });

  const newRun = () => {
    harness.activeId = null;
    harness.rows = [];
    if (location.pathname !== '/') history.replaceState(null, '', '/');
    focusToken += 1;
  };

  const onKey = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      palette = !palette;
      return;
    }
    if ((event.metaKey || event.ctrlKey) && event.key === ',') {
      event.preventDefault();
      void settings.show(settings.open ? undefined : 'model');
      return;
    }
    if (event.key === 'Escape' && settings.open) {
      settings.open = false;
      return;
    }
    const typing = (event.target as HTMLElement | null)?.tagName;
    if (event.key === 'Escape' && typing !== 'TEXTAREA' && typing !== 'INPUT' && harness.running) void harness.stop();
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
<Settings />
<Diff />

<style>
  .shell { display: flex; flex-direction: column; height: 100%; background: var(--bg); }
  .body { flex: 1; min-height: 0; display: flex; }
  .stage { flex: 1; min-width: 0; display: flex; flex-direction: column; background: var(--bg); }
  .error {
    margin: 10px 40px 0; padding: 9px 12px; font-size: 12px;
    border: 1px solid #5b2020; color: var(--danger); background: #170b0b; border-radius: 6px;
  }
  @media (max-width: 900px) { .error { margin: 8px 16px 0; } }
</style>
