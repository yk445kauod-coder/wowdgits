<script lang="ts">
  import { ago } from '../lib/format';
  import { harness } from '../lib/harness.svelte';
  import { settings } from '../lib/settings.svelte';

  let renaming = $state(false);
  let draft = $state('');

  const startRename = () => {
    draft = harness.active?.title ?? '';
    renaming = true;
  };
  const commitRename = () => {
    if (harness.active) void harness.rename(harness.active.id, draft);
    renaming = false;
  };

  const tokens = $derived.by(() => {
    const usage = harness.active?.metrics?.accumulated_token_usage;
    const total = (usage?.prompt_tokens ?? 0) + (usage?.completion_tokens ?? 0);
    return total > 0 ? total.toLocaleString() : '';
  });

  const diffStat = $derived.by(() => {
    const lines = harness.diff.split('\n');
    const plus = lines.filter((l) => l.startsWith('+') && !l.startsWith('+++')).length;
    const minus = lines.filter((l) => l.startsWith('-') && !l.startsWith('---')).length;
    const files = lines.filter((l) => l.startsWith('diff --git')).map((l) => l.split(' b/')[1]?.trim() ?? '');
    return { plus, minus, files };
  });
</script>

<aside class="facts scroll">
  <section>
    <span class="eyebrow">run</span>
    <dl class="mono">
      <div><dt>status</dt><dd>{harness.dead && harness.status === 'new' ? 'archived' : harness.status}</dd></div>
      {#if harness.dead}<div><dt>sandbox</dt><dd>released</dd></div>{/if}
      <div><dt>events</dt><dd>{harness.facts.events}</dd></div>
      <div><dt>tools</dt><dd>{harness.facts.tools}</dd></div>
      <div><dt>span</dt><dd>{harness.facts.span || '—'}</dd></div>
      <div><dt>started</dt><dd>{harness.active ? ago(harness.active.created_at) : '—'}</dd></div>
      {#if harness.active?.metrics}
        <div><dt>tokens</dt><dd>{tokens || '—'}</dd></div>
        {#if harness.active.metrics.accumulated_cost}
          <div><dt>cost</dt><dd>${harness.active.metrics.accumulated_cost.toFixed(4)}</dd></div>
        {/if}
      {/if}
    </dl>
    {#if harness.active}
      {#if renaming}
        <form class="rename" onsubmit={(event) => { event.preventDefault(); commitRename(); }}>
          <input
            class="mono"
            bind:value={draft}
            autofocus
            maxlength="80"
            placeholder="name this run"
            onkeydown={(event) => event.key === 'Escape' && (renaming = false)}
          />
          <button class="link mono" type="submit">save</button>
        </form>
      {:else}
        <button class="link mono" onclick={startRename}>rename this run</button>
      {/if}
    {/if}
  </section>

  <section>
    <span class="eyebrow">repo</span>
    <p class="value mono">{harness.active?.selected_repository ?? 'not attached'}</p>
    <p class="value mono faint">{harness.active?.selected_branch ?? 'default branch'}</p>
    {#if harness.active?.selected_repository}
      <a class="link mono" href="https://github.com/{harness.active.selected_repository}" target="_blank" rel="noreferrer">github ↗</a>
    {/if}
  </section>

  <section>
    <span class="eyebrow">model</span>
    <p class="value mono">{settings.llm.model ? settings.llm.model.replace('text-completion-openai/', '') : (harness.active?.llm_model ?? 'unset').replace('text-completion-openai/', '')}</p>
    <button class="link mono" onclick={() => settings.show('model')}>change</button>
  </section>

  <section>
    <span class="eyebrow">changes</span>
    {#if diffStat.files.length}
      <p class="value mono">{diffStat.files.length} files <span class="ok">+{diffStat.plus}</span> <span class="no">−{diffStat.minus}</span></p>
      <ul class="files mono">
        {#each diffStat.files.slice(0, 8) as file (file)}
          <li title={file}>{file}</li>
        {/each}
      </ul>
      <button class="link mono" onclick={() => (harness.diffOpen = true)}>open diff</button>
    {:else}
      <p class="value mono faint">clean</p>
      <button class="link mono" onclick={() => void harness.loadDiff()}>refresh</button>
    {/if}
  </section>

  {#if harness.active}
    <section>
      <span class="eyebrow">workspace</span>
      <button class="link mono" onclick={() => (harness.panel = 'files')}>browse the workspace →</button>
    </section>
    <section>
      <span class="eyebrow">transcript</span>
      <button class="link mono" onclick={() => harness.exportTranscript()}>download as markdown</button>
    </section>
    <section class="danger">
      <button class="link mono" onclick={() => harness.remove(harness.active!.id)}>delete this run</button>
    </section>
  {/if}
</aside>

<style>
  .facts { width: var(--facts); flex: none; border-left: 1px solid var(--line); padding: 16px 18px 24px; background: var(--bg); }
  section { margin-bottom: 22px; }
  dl { margin: 8px 0 0; font-size: 12px; }
  dl div { display: flex; justify-content: space-between; padding: 3px 0; border-bottom: 1px dotted var(--line); }
  dt { color: var(--ink-faint); }
  dd { margin: 0; color: var(--ink); }
  .value { margin: 7px 0 2px; font-size: 12px; overflow-wrap: anywhere; color: var(--ink); }
  .ok { color: var(--success); }
  .no { color: var(--danger); }
  .files { list-style: none; margin: 8px 0 0; padding: 0; font-size: 11px; color: var(--ink-soft); }
  .files li { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 1px 0; }
  .link { display: inline-block; margin-top: 8px; font-size: 10.5px; color: var(--accent); text-decoration: none; }
  .rename { display: flex; align-items: center; gap: 10px; margin-top: 8px; }
  .rename input {
    flex: 1; min-width: 0; background: var(--raise); border: 1px solid var(--line-strong);
    border-radius: 6px; padding: 6px 8px; font-size: 11.5px; color: var(--ink);
  }
  .rename input:focus { outline: none; border-color: var(--accent); }
  .link:hover { text-decoration: underline; }
  .danger .link { color: var(--ink-faint); }
  .danger .link:hover { color: var(--danger); }
  @media (max-width: 900px) {
    .facts { width: 100%; border-left: 0; padding: 12px 16px 28px; }
    section { margin-bottom: 18px; }
    .link { font-size: 12px; padding: 6px 0; }
  }
</style>
