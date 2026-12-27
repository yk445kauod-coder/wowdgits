<script lang="ts">
  import { harness } from '../lib/harness.svelte';
  import { readArtifacts } from '../lib/artifacts';

  const seen = $derived(readArtifacts(harness.rows));
  const canApprove = $derived(
    seen.askedForPlan && Boolean(seen.plan) && !harness.running && !harness.dead && Boolean(harness.activeId)
  );
  const approve = () => {
    harness.setMode('auto');
    void harness.send('Approved. Implement the plan you just wrote. Change only the files it names.');
  };
</script>

<div class="artifacts">
  <section class="lead">
    <p class="eyebrow mono">plan</p>
    {#if seen.plan}
      <p class="plan">{seen.plan}</p>
    {:else if seen.lastSay}
      <p class="plan">{seen.lastSay}</p>
    {:else}
      <p class="quiet">nothing to summarise yet. the plan and the steps appear here as the run works.</p>
    {/if}
    {#if canApprove}
      <button class="approve" onclick={approve}>
        approve &amp; build <span class="mono">→ auto</span>
      </button>
    {/if}
  </section>

  <section>
    <p class="eyebrow mono">steps</p>
    {#if seen.steps.length}
      <ul class="steps">
        {#each seen.steps as step (step.text)}
          <li class:done={step.done}>
            <span class="mark mono">{step.done ? '✓' : '·'}</span>
            {step.text}
          </li>
        {/each}
      </ul>
    {:else}
      <p class="quiet">the agent has not written a checklist. it still works; steps only appear when it keeps a task list.</p>
    {/if}
  </section>

  <section>
    <p class="eyebrow mono">facts</p>
    <dl class="facts mono">
      <div><dt>commands</dt><dd>{seen.commands}</dd></div>
      <div><dt>failed</dt><dd class:bad={seen.failures > 0}>{seen.failures}</dd></div>
      <div><dt>files touched</dt><dd>{seen.files.length}</dd></div>
    </dl>
    {#if seen.failed.length}
      <ul class="failed">
        {#each seen.failed.slice(-4) as line (line)}
          <li class="mono">{line}</li>
        {/each}
      </ul>
    {/if}
  </section>

  <section>
    <p class="eyebrow mono">checkpoints — rewind the workspace</p>
    {#if harness.checkpoints.length}
      <ul class="checkpoints">
        {#each harness.checkpoints.slice(0, 6) as point (point.sha)}
          <li>
            <div class="cp-line">
              <button class="cp-restore mono" onclick={() => harness.restore(point.sha)} title="Rewind the workspace to this checkpoint">
                ↶ {point.sha}
              </button>
              <span class="cp-label">{point.label}</span>
            </div>
            <span class="cp-at mono">{new Date(point.at).toLocaleString()}</span>
          </li>
        {/each}
      </ul>
      <p class="quiet">one checkpoint is stored before every prompt. restore rewinds the files in the sandbox.</p>
    {:else}
      <p class="quiet">no checkpoints yet. one is stored before every prompt; run something first, then rewind here or with <code class="mono">/undo</code>.</p>
    {/if}
  </section>

  <section>
    <p class="eyebrow mono">files touched</p>
    {#if seen.files.length}
      <ul class="files">
        {#each seen.files as file (file.path)}
          <li>
            <span class="mono path">{file.path}</span>
            <span class="mono count">{file.edits}×</span>
          </li>
        {/each}
      </ul>
    {:else}
      <p class="quiet">no file has been edited in this run.</p>
    {/if}
  </section>
</div>

<style>
  .artifacts { padding: 18px 20px 40px; display: grid; gap: 22px; align-content: start; overflow-y: auto; }
  .eyebrow { font-size: 9.5px; letter-spacing: .16em; text-transform: uppercase; color: var(--accent); }
  .plan { font-size: 13.5px; line-height: 1.6; color: var(--ink-soft); white-space: pre-wrap; max-height: 320px; overflow-y: auto; }
  .quiet { font-size: 12.5px; color: var(--ink-faint); line-height: 1.5; }
  .steps { display: grid; gap: 7px; }
  .steps li { font-size: 13px; color: var(--ink-soft); display: flex; gap: 9px; align-items: baseline; }
  .steps li.done { color: var(--ink-faint); }
  .steps li.done .mark { color: var(--ok, #5fd38d); }
  .mark { width: 12px; }
  .facts { display: flex; gap: 26px; }
  .facts dt { font-size: 9.5px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-faint); }
  .facts dd { font-size: 18px; color: var(--ink); margin: 2px 0 0; }
  .facts dd.bad { color: var(--danger); }
  .failed { margin-top: 12px; display: grid; gap: 4px; }
  .failed li { font-size: 10.5px; color: var(--ink-faint); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .approve {
    margin-top: 12px; width: 100%; padding: 9px 12px; border-radius: 8px;
    border: 1px solid var(--accent); color: var(--accent); font-size: 12.5px;
    display: flex; align-items: center; justify-content: center; gap: 8px;
  }
  .approve:hover { background: var(--panel-2); }
  .approve .mono { font-size: 10px; opacity: .7; }
  .files { display: grid; gap: 6px; }
  .files li { display: flex; justify-content: space-between; gap: 10px; font-size: 11.5px; }
  .path { color: var(--ink-soft); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .count { color: var(--ink-faint); }
  .checkpoints { list-style: none; display: grid; gap: 7px; }
  .checkpoints li {
    display: flex; align-items: baseline; justify-content: space-between; gap: 10px;
    padding: 7px 9px; border: 1px solid var(--line); border-radius: 8px; background: var(--panel);
  }
  .cp-line { display: flex; align-items: baseline; gap: 8px; min-width: 0; }
  .cp-restore {
    cursor: pointer; color: var(--accent); background: transparent; border: none; font-size: 11.5px; padding: 0;
  }
  .cp-restore:hover { text-decoration: underline; }
  .cp-label { font-size: 12.5px; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .cp-at { font-size: 10.5px; color: var(--ink-faint); flex: none; }
</style>

