<script lang="ts">
  import { onMount } from 'svelte';
  import Composer from './components/Composer.svelte';
  import Diff from './components/Diff.svelte';
  import Facts from './components/Facts.svelte';
  import Header from './components/Header.svelte';
  import Palette from './components/Palette.svelte';
  import NewRun from './components/NewRun.svelte';
  import Sidebar from './components/Sidebar.svelte';
  import Settings from './components/Settings.svelte';
  import Tape from './components/Tape.svelte';
  import Workspace from './components/Workspace.svelte';
  import { harness } from './lib/harness.svelte';
  import { settings } from './lib/settings.svelte';

  let palette = $state(false);
  let focusToken = $state(0);
  let newRunOpen = $state(false);
  let newRunRepo = $state('');

  onMount(() => {
    void harness.boot();
    void settings.load();
    const deep = location.pathname.match(/^\/conversations\/([0-9a-f]{32})/);
    if (deep) void harness.open(deep[1]);
    return () => harness.halt();
  });

  const newRun = (repo = '') => {
    newRunRepo = repo;
    newRunOpen = true;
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
    <Sidebar onNew={() => harness.startDraft()} onPickRepo={(repo) => harness.startDraft(repo)} />
    <main class="stage">
      {#if harness.error}
        <div class="error">
          <p>{harness.error}</p>
          <div class="error-actions">
            <button class="mono" onclick={() => harness.reopen()}>retry</button>
            <button class="mono" onclick={() => (harness.error = null)}>dismiss</button>
          </div>
        </div>
      {/if}
      <Tape />
      <Composer {focusToken} />
    </main>
    {#if harness.showFacts && !harness.draft}
      <aside class="side">
        <nav class="tabs">
          {#each [['run', 'run'], ['files', 'files'], ['term', 'shell']] as [id, label] (id)}
            <button class="tab mono" class:on={harness.panel === id} onclick={() => (harness.panel = id)}>{label}</button>
          {/each}
        </nav>
        {#if harness.panel === 'run'}
          <Facts />
        {:else}
          <Workspace />
        {/if}
      </aside>
    {/if}
  </div>
</div>

<Palette bind:open={palette} onNew={() => newRun()} onFocus={() => (focusToken += 1)} onReload={() => void harness.refresh()} />
<NewRun bind:open={newRunOpen} repo={newRunRepo} />
<Settings />
<Diff />

<style>
  .shell { display: flex; flex-direction: column; height: 100%; background: var(--bg); }
  .body { flex: 1; min-height: 0; display: flex; }
  .stage { flex: 1; min-width: 0; display: flex; flex-direction: column; background: var(--bg); }
  .side { display: flex; flex-direction: column; min-height: 0; }
  .tabs { display: flex; gap: 14px; padding: 12px 16px 8px; border-left: 1px solid var(--line); }
  .tab { font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink-faint); }
  .tab.on { color: var(--accent); }
  .tab:hover { color: var(--ink); }
  .error {
    display: flex; align-items: center; gap: 14px; margin: 10px 40px 0; padding: 9px 12px;
    font-size: 12.5px; border: 1px solid #5b2020; color: var(--danger); background: #170b0b; border-radius: 6px;
  }
  .error p { margin: 0; flex: 1; }
  .error-actions { display: flex; gap: 12px; }
  .error-actions button { font-size: 10.5px; color: var(--ink-faint); }
  .error-actions button:hover { color: var(--danger); }
  @media (max-width: 900px) { .error { margin: 8px 16px 0; } }
</style>
