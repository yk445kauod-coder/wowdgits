<script lang="ts">
  import { harness } from '../lib/harness.svelte';
  import { readArtifacts } from '../lib/artifacts';

  const seen = $derived(readArtifacts(harness.rows));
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
  .files { display: grid; gap: 6px; }
  .files li { display: flex; justify-content: space-between; gap: 10px; font-size: 11.5px; }
  .path { color: var(--ink-soft); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .count { color: var(--ink-faint); }
</style>
