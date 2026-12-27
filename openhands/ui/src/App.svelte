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
  import Apps from './components/Apps.svelte';
  import Artifacts from './components/Artifacts.svelte';
  import Shortcuts from './components/Shortcuts.svelte';
  import { ui } from './lib/ui.svelte';
  import { harness } from './lib/harness.svelte';
  import { settings } from './lib/settings.svelte';

  let palette = $state(false);
  let focusToken = $state(0);
  let newRunOpen = $state(false);
  let newRunRepo = $state('');

  onMount(() => {
    void settings.load();
    // ids arrive hyphenated from the api and bare in older links
    const deep = location.pathname.match(/^\/conversations\/([0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12})/i);
    const deepId = deep?.[1].replace(/-/g, '');
    void (async () => {
      await harness.boot();
      if (deepId) await harness.open(deepId);
    })();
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
    if (event.key === 'Escape' && (settings.open || ui.keys || ui.runs)) {
      if (settings.open) settings.open = false;
      if (ui.keys) ui.keys = false;
      if (ui.runs) ui.runs = false;
      return;
    }
    if (event.key === '?' && ![(event.target as HTMLElement | null)?.tagName].some((t) => t === 'INPUT' || t === 'TEXTAREA')) {
      event.preventDefault();
      ui.keys = !ui.keys;
      return;
    }
    const typing = (event.target as HTMLElement | null)?.tagName;
    if (event.key === 'Escape' && typing !== 'TEXTAREA' && typing !== 'INPUT' && harness.running) void harness.stop();
  };
</script>

<svelte:window onkeydown={onKey} />

<div class="shell">
  <Header
    onPalette={() => (palette = true)}
    onMenu={() => (harness.rail = !harness.rail)}
    onPanel={() => (harness.sheet = !harness.sheet)}
  />
  <div class="body">
    <Sidebar
      open={harness.rail}
      onClose={() => (harness.rail = false)}
      onNew={() => harness.startDraft()}
      onPickRepo={(repo) => harness.startDraft(repo)}
    />
    {#if harness.rail}
      <button class="scrim" aria-label="Close sessions" onclick={() => (harness.rail = false)}></button>
    {/if}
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
      <aside class="side" class:sheet={harness.sheet}>
        <nav class="tabs">
          <span class="grip"></span>
          {#each [['run', 'run'], ['plan', 'plan'], ['files', 'files'], ['term', 'shell'], ['apps', 'apps']] as const as [id, label] (id)}
            <button class="tab mono" class:on={harness.panel === id} onclick={() => (harness.panel = id)}>{label}</button>
          {/each}
          <button class="tab close mono" onclick={() => (harness.sheet = false)}>close</button>
        </nav>
        {#if harness.panel === 'run'}
          <Facts />
        {:else if harness.panel === 'plan'}
          <Artifacts />
        {:else if harness.panel === 'apps'}
          <Apps />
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
{#if ui.keys}
  <Shortcuts />
{/if}

<style>
  .shell { display: flex; flex-direction: column; height: 100%; background: var(--bg); }
  .body { flex: 1; min-height: 0; display: flex; }
  .stage { flex: 1; min-width: 0; display: flex; flex-direction: column; background: var(--bg); }
  .side { display: flex; flex-direction: column; min-height: 0; }
  .scrim { display: none; }
  .grip { display: none; }
  .tab.close { display: none; margin-left: auto; }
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
  @media (max-width: 900px) {
    .error { margin: 8px 12px 0; font-size: 12px; }
    .scrim {
      display: block; position: fixed; inset: 0; z-index: 35;
      background: rgba(4, 4, 8, .62); backdrop-filter: blur(2px);
    }
    .side {
      position: fixed; z-index: 45; left: 0; right: 0; bottom: 0; top: auto;
      height: min(78dvh, 620px); background: var(--panel);
      border-top: 1px solid var(--line-strong); border-radius: 16px 16px 0 0;
      transform: translateY(103%); transition: transform .24s cubic-bezier(.32, .72, 0, 1);
      box-shadow: 0 -20px 60px rgba(0, 0, 0, .55);
      padding-bottom: env(safe-area-inset-bottom);
    }
    .side.sheet { transform: translateY(0); }
    .tabs { position: relative; gap: 18px; padding: 16px 16px 10px; border-left: 0; align-items: center; }
    .tab { font-size: 11px; padding: 6px 0; }
    .tab.close { display: block; }
    .grip {
      display: block; position: absolute; top: 6px; left: 50%; transform: translateX(-50%);
      width: 38px; height: 4px; border-radius: 3px; background: var(--line-strong);
    }
  }
</style>
