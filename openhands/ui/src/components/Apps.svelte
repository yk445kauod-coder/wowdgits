<script lang="ts">
  import * as api from '../lib/api';
  import type { SandboxApp } from '../lib/api';
  import { harness } from '../lib/harness.svelte';

  let apps = $state<SandboxApp[]>([]);
  let origin = $state('');
  let serving = $state<number | null>(null);
  let error = $state('');
  let busy = $state(false);
  let frame = $state(0);

  const short = (app: SandboxApp) => {
    const parts = app.command.split(' ');
    return parts.length > 2 ? `${parts[0]} …/${app.cwd.split('/').slice(-1)[0]}` : app.command;
  };

  const load = async () => {
    if (!harness.activeId || harness.dead) return;
    try {
      const page = await api.listApps(harness.activeId);
      apps = page.apps;
      origin = page.preview;
      if (serving !== null && !apps.some((app) => app.port === serving)) serving = null;
      error = '';
    } catch (err) {
      error = err instanceof Error ? err.message : String(err);
    }
  };

  const view = async (app: SandboxApp) => {
    if (!harness.activeId) return;
    busy = true;
    try {
      const opened = await api.openApp(harness.activeId, app.port);
      origin = opened.origin;
      serving = app.port;
      frame += 1;
      error = '';
    } catch (err) {
      error = err instanceof Error ? err.message : String(err);
    } finally {
      busy = false;
    }
  };

  $effect(() => {
    if (harness.panel !== 'apps') return;
    void load();
    const timer = setInterval(() => void load(), 5000);
    return () => clearInterval(timer);
  });
</script>

<div class="apps">
  {#if !harness.activeId}
    <p class="soft empty">open a run to see what it is serving.</p>
  {:else if harness.dead}
    <p class="soft empty">
      this run's sandbox was released, so nothing is served from it any more. the transcript still shows how it was built.
    </p>
  {:else}
    {#if serving !== null && origin}
      <div class="bar">
        <span class="where mono">:{serving} live</span>
        <a class="crumb mono" href={origin} target="_blank" rel="noreferrer">open ↗</a>
        <button class="crumb mono" onclick={() => (frame += 1)} title="Reload the frame">↻</button>
      </div>
      {#key frame}
        <iframe
          class="frame"
          src={origin}
          title="Live app"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
        ></iframe>
      {/key}
    {:else}
      <ul class="listing scroll">
        {#each apps as app (app.port)}
          <li>
            <button class="row" onclick={() => void view(app)} disabled={busy}>
              <span class="port mono">:{app.port}</span>
              <span class="cmd mono" title={app.command}>{short(app)}</span>
              <span class="go mono">view</span>
            </button>
          </li>
        {:else}
          <li>
            <p class="soft empty">
              nothing is listening yet. start a server in the shell (ports 3000-9999) and it appears here; the agent can publish it
              with <code class="mono">expose &lt;port&gt;</code>.
            </p>
          </li>
        {/each}
      </ul>
    {/if}
    {#if error}<p class="error mono">{error}</p>{/if}
  {/if}
</div>

<style>
  .apps { display: flex; flex-direction: column; min-height: 0; flex: 1; }
  .bar { display: flex; align-items: center; gap: 10px; padding: 8px 14px 6px; border-bottom: 1px solid var(--line); }
  .where { flex: 1; min-width: 0; font-size: 10.5px; color: var(--ink-soft); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .crumb { font-size: 10px; color: var(--ink-faint); }
  .crumb:hover { color: var(--accent); }
  .listing { list-style: none; margin: 0; padding: 6px; overflow: auto; flex: 1; min-height: 0; }
  .row { display: flex; align-items: center; gap: 8px; width: 100%; padding: 6px 8px; border-radius: 5px; text-align: left; }
  .row:hover:not(:disabled) { background: var(--panel); }
  .row:disabled { opacity: 0.5; }
  .port { font-size: 10.5px; color: var(--accent); width: 46px; }
  .cmd { flex: 1; min-width: 0; font-size: 10.5px; color: var(--ink-soft); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .go { font-size: 9px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink-faint); opacity: 0; }
  .row:hover .go { opacity: 1; color: var(--accent); }
  .frame { flex: 1; min-height: 0; width: 100%; border: 0; background: #fff; }
  .empty { padding: 12px 14px; font-size: 11.5px; line-height: 1.6; }
  .empty code { color: var(--accent); }
  .error { margin: 8px 14px; padding: 6px 9px; font-size: 10.5px; color: var(--danger); border: 1px solid #5b2020; background: #170b0b; border-radius: 5px; }
</style>
