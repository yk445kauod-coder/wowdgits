<script lang="ts">
  import * as api from '../lib/api';
  import type { DirEntry } from '../lib/api';
  import { harness } from '../lib/harness.svelte';

  let path = $state('/workspace/project');
  let draft = $state('');
  let entries = $state<DirEntry[]>([]);
  let listing = $state(false);
  let listError = $state('');

  let openFile = $state<{ path: string; text: string; truncated: boolean } | null>(null);
  let fileError = $state('');

  let command = $state('');
  let transcript = $state<Array<{ command: string; stdout: string; stderr: string; code: number | null }>>([]);
  let running = $state(false);

  const human = (bytes: number) => {
    if (bytes < 1024) return `${bytes}b`;
    if (bytes < 1024 ** 2) return `${Math.round(bytes / 1024)}k`;
    return `${(bytes / 1024 ** 2).toFixed(1)}m`;
  };

  const parent = (value: string) => {
    const trimmed = value.replace(/\/+$/, '');
    const cut = trimmed.lastIndexOf('/');
    return cut <= 0 ? '/' : trimmed.slice(0, cut);
  };

  const load = async (target: string) => {
    if (!harness.activeId) return;
    listing = true;
    listError = '';
    try {
      const page = await api.listDir(harness.activeId, target);
      path = page.path;
      draft = page.path;
      entries = page.items;
    } catch (err) {
      listError = err instanceof Error ? err.message : String(err);
      entries = [];
    } finally {
      listing = false;
    }
  };

  const view = async (file: string) => {
    if (!harness.activeId) return;
    fileError = '';
    try {
      const body = await api.readFile(harness.activeId, file);
      openFile = { path: file, ...body };
    } catch (err) {
      fileError = err instanceof Error ? err.message : String(err);
    }
  };

  const run = async () => {
    if (!harness.activeId || !command.trim()) return;
    running = true;
    const text = command;
    command = '';
    try {
      const result = await api.runBash(harness.activeId, text, path);
      transcript = [...transcript, { command: text, ...result, code: result.exit_code }].slice(-20);
    } catch (err) {
      transcript = [
        ...transcript,
        { command: text, stdout: '', stderr: err instanceof Error ? err.message : String(err), code: null }
      ].slice(-20);
    } finally {
      running = false;
    }
  };

  $effect(() => {
    if (harness.activeId && harness.panel === 'files' && entries.length === 0) void load(path);
  });
</script>

<div class="work">
  {#if !harness.activeId}
    <p class="soft empty">open a run to browse its workspace.</p>
  {:else if harness.dead}
    <p class="soft empty">
      this run's sandbox was released, so its files and shell are gone. the transcript still has every command it ran.
    </p>
  {:else if harness.panel === 'files'}
    <div class="bar">
      <button class="crumb mono" onclick={() => void load(parent(path))} title="Up one level">↑</button>
      <input
        class="where mono"
        bind:value={draft}
        onkeydown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            void load(draft.trim() || path);
          }
        }}
        spellcheck="false"
        aria-label="Path"
      />
      <button class="crumb mono" onclick={() => void load(path)} title="Reload">{listing ? '…' : '↻'}</button>
    </div>

    {#if openFile}
      <div class="bar">
        <button class="crumb mono" onclick={() => (openFile = null)} title="Back to the folder">←</button>
        <span class="where mono" title={openFile.path}>{openFile.path}</span>
      </div>
      <pre class="code scroll">{openFile.text}{openFile.truncated ? '\n\n… truncated' : ''}</pre>
    {:else}
      {#if listError}<p class="error mono">{listError}</p>{/if}
      {#if fileError}<p class="error mono">{fileError}</p>{/if}
      <ul class="listing scroll">
        {#each entries as entry (entry.name)}
          <li>
            <button class="row" onclick={() => (entry.dir ? void load(`${path}/${entry.name}`) : void view(`${path}/${entry.name}`))}>
              <span class="mark mono">{entry.dir ? '▸' : '·'}</span>
              <span class="name mono" class:dir={entry.dir}>{entry.name}</span>
              <span class="meta mono">{entry.dir ? '' : human(entry.size)}</span>
            </button>
          </li>
        {:else}
          <li><p class="soft empty">{listing ? 'reading…' : 'nothing here.'}</p></li>
        {/each}
      </ul>
    {/if}
  {:else}
    <div class="term scroll">
      {#each transcript as item, index (index)}
        <div class="entry">
          <p class="cmd mono"><span class="prompt">$</span> {item.command}</p>
          {#if item.stdout}<pre class="out mono">{item.stdout}</pre>{/if}
          {#if item.stderr}<pre class="err mono">{item.stderr}</pre>{/if}
          {#if item.code !== null && item.code !== 0}<p class="code-tag mono">exit {item.code}</p>{/if}
        </div>
      {:else}
        <p class="soft empty">runs in the sandbox, in {path}.</p>
      {/each}
    </div>
    <form class="promptline" onsubmit={(event) => { event.preventDefault(); void run(); }}>
      <span class="prompt mono">$</span>
      <input class="mono" bind:value={command} placeholder="command" aria-label="Command" disabled={running} />
      <button class="send mono" type="submit" disabled={running || !command.trim()}>{running ? '…' : 'run'}</button>
    </form>
  {/if}
</div>

<style>
  .work { display: flex; flex-direction: column; min-height: 0; flex: 1; }
  .bar { display: flex; align-items: center; gap: 8px; padding: 8px 14px 6px; border-bottom: 1px solid var(--line); }
  .crumb { color: var(--ink-faint); font-size: 11px; padding: 0 2px; }
  .crumb:hover { color: var(--accent); }
  .where {
    flex: 1; min-width: 0; font-size: 10.5px; color: var(--ink-soft); background: none; border: 0;
    padding: 3px 4px; border-radius: 4px;
  }
  .where:hover, .where:focus { background: var(--panel); color: var(--ink); }
  .listing { list-style: none; margin: 0; padding: 6px; overflow: auto; flex: 1; min-height: 0; }
  .row { display: flex; align-items: center; gap: 7px; width: 100%; padding: 5px 8px; border-radius: 5px; text-align: left; }
  .row:hover { background: var(--panel); }
  .mark { font-size: 9px; color: var(--ink-faint); width: 8px; }
  .name { flex: 1; min-width: 0; font-size: 11px; color: var(--ink-soft); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .name.dir { color: var(--ink); font-weight: 600; }
  .meta { font-size: 9.5px; color: var(--ink-faint); }
  .code { margin: 0; padding: 12px 14px; overflow: auto; flex: 1; min-height: 0; font-size: 11px; line-height: 1.55; color: var(--ink-soft); white-space: pre-wrap; word-break: break-word; }
  .term { flex: 1; min-height: 0; overflow: auto; padding: 10px 14px; display: flex; flex-direction: column; gap: 10px; }
  .entry { display: flex; flex-direction: column; gap: 3px; }
  .cmd { margin: 0; font-size: 11px; color: var(--cream); }
  .prompt { color: var(--accent); }
  .out, .err { margin: 0; font-size: 10.5px; line-height: 1.5; white-space: pre-wrap; word-break: break-word; color: var(--ink-soft); }
  .err { color: var(--danger); }
  .code-tag { margin: 0; font-size: 9.5px; color: var(--ink-faint); }
  .promptline { display: flex; align-items: center; gap: 8px; border-top: 1px solid var(--line); padding: 8px 14px; }
  .promptline input { flex: 1; min-width: 0; border: 0; background: none; font-size: 11.5px; color: var(--ink); padding: 4px 0; }
  .send { font-size: 10px; color: var(--ink-faint); }
  .send:hover:not(:disabled) { color: var(--accent); }
  .send:disabled { opacity: 0.4; }
  .empty { padding: 12px 14px; font-size: 11.5px; }
  .error { margin: 8px 14px 0; padding: 6px 9px; font-size: 10.5px; color: var(--danger); border: 1px solid #5b2020; background: #170b0b; border-radius: 5px; }
</style>
