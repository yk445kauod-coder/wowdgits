<script lang="ts">
  import { harness } from '../lib/harness.svelte';
  import type { Row } from '../lib/types';
  import RowView from './RowView.svelte';
  import Steps from './Steps.svelte';
  import Thinking from './Thinking.svelte';

  type Group = { key: string; rows: Row[] };

  // consecutive tool calls read as one piece of work, not one box each
  const groups = $derived.by(() => {
    const out: Group[] = [];
    for (const row of harness.rows) {
      const last = out[out.length - 1];
      if (row.type === 'tool' && last?.rows[0].type === 'tool') last.rows.push(row);
      else out.push({ key: row.key ?? row.id, rows: [row] });
    }
    return out;
  });

  const examples = [
    {
      label: 'read a repo',
      repo: true,
      task: 'Read this repository: the README, the manifest and the test setup. Tell me what it does, what state it is in, and whether you would run it in production. Change nothing.'
    },
    {
      label: 'ship a page',
      repo: false,
      task: 'Make a landing page for a Cairo coffee roaster in /workspace/project/coffee: one page, warm palette, real copy. Serve it on 4150, check it with curl, and publish it.'
    },
    {
      label: 'fix tests',
      repo: true,
      task: 'Run the tests in this repository, find what fails, fix the cause, and show me the diff you made.'
    }
  ];

  let box = $state<HTMLDivElement | null>(null);
  // not reactive on purpose: this only guards auto-scroll, and a reactive read
  // would rebuild the observer on every scroll
  let pinned = true;
  let seen = '';

  const onScroll = () => {
    if (!box) return;
    pinned = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
  };

  $effect(() => {
    void harness.rows.length;
    const id = harness.activeId ?? '';
    if (id !== seen) {
      seen = id;
      pinned = true;
    }
    if (!box) return;
    const pin = () => {
      if (pinned && box) box.scrollTop = box.scrollHeight;
    };
    pin();
    const frame = requestAnimationFrame(pin);
    // the composer changes height once the safe-area inset is known, so the
    // box can grow after the first paint; stay at the bottom while pinned
    const observer = new ResizeObserver(pin);
    observer.observe(box);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  });
</script>

{#snippet picks()}
  <div class="picks">
    {#each examples as example (example.label)}
      <button class="pick" onclick={() => harness.suggest(example.task, example.repo)}>
        <span class="pick-label mono">{example.label}</span>
        <span class="pick-task">{example.task}</span>
      </button>
    {/each}
  </div>
{/snippet}

<div class="tape scroll" bind:this={box} onscroll={onScroll}>
  {#if harness.starting}
    <div class="empty hero">
      <Thinking size={96} />
      <h1>Starting.</h1>
      <p class="mono note">{harness.starting}</p>
    </div>
  {:else if harness.rows.length}
    <div class="column">
      {#if harness.warning}
        <p class="warn mono">{harness.warning}</p>
      {/if}
      {#each groups as group (group.key)}
        {#if group.rows[0].type === 'tool'}
          <Steps rows={group.rows as Extract<Row, { type: 'tool' }>[]} />
        {:else}
          <RowView row={group.rows[0]} />
        {/if}
      {/each}
      {#if harness.dead}
        <div class="gone">
          <p class="gone-title">
            {harness.done ? 'This run finished.' : "This run's sandbox was shut down."}
          </p>
          <p class="gone-body">
            {harness.done
              ? 'Its sandbox was released, so files and the shell are gone — the transcript above is the record.'
              : 'The transcript above is the archived copy.'}
            To keep working, start a new run — the repository is remembered.
          </p>
          <div class="gone-actions">
            <button class="go" onclick={() => harness.continueRun()}>continue from here</button>
            <button class="ghost" onclick={() => harness.startDraft(harness.active?.selected_repository ?? '')}>start fresh</button>
            <button class="ghost" onclick={() => harness.reopen()}>try to reconnect</button>
          </div>
        </div>
      {:else if harness.cached}
        <p class="cached mono">cached transcript — the sandbox is gone, this is the last view</p>
      {/if}
      {#if harness.running}
        <div class="working"><Thinking size={32} /></div>
      {/if}
    </div>
  {:else if harness.activeId}
    <div class="empty">
      <h1>{harness.running ? 'Starting…' : 'No transcript.'}</h1>
      {#if harness.dead}
        <p>This run's sandbox was shut down and it recorded no events.</p>
        <div class="gone-actions center">
          <button class="go" onclick={() => harness.startDraft(harness.active?.selected_repository ?? '')}>start a new run</button>
        </div>
      {:else}
        <p>{harness.running ? 'The sandbox is coming up; the first events land in a moment.' : 'This run has not recorded anything yet.'}</p>
      {/if}
    </div>
  {:else if harness.draft}
    <div class="empty hero first">
      <Thinking size={104} idle />
      <h1>New run.</h1>
      <p>Say what should happen. Name a repository below if the work needs one.</p>
      {@render picks()}
      <dl class="keys mono">
        <div><dt>⏎</dt><dd>start</dd></div>
        <div><dt>⌘K</dt><dd>commands</dd></div>
      </dl>
    </div>
  {:else if !harness.ready}
    <div class="empty"><p class="mono boot">reading runs…</p></div>
  {:else}
    <div class="empty first">
      <Thinking size={104} idle />
      <h1>Delegate the work.</h1>
      <p>It works in a sandbox, says what it is doing while it works, and leaves the files behind.</p>
      {@render picks()}
      <dl class="keys mono">
        <div><dt>⌘K</dt><dd>commands</dd></div>
        <div><dt>⏎</dt><dd>run</dd></div>
        <div><dt>esc</dt><dd>stop</dd></div>
      </dl>
      <a class="about mono" href="/welcome">what is this? →</a>
    </div>
  {/if}
</div>

<style>
  .tape { flex: 1; min-height: 0; padding: 22px 0 8px; }
  .column { max-width: 900px; margin: 0 auto; padding: 0 40px; }
  .empty { max-width: 620px; margin: 8vh auto 0; padding: 0 40px; text-align: center; }
  .empty h1 {
    font-size: clamp(32px, 5vw, 46px); font-weight: 800; letter-spacing: -0.03em;
    margin: 0 0 12px; color: var(--cream); line-height: 1.05;
  }
  .empty p { margin: 0; color: var(--ink-soft); font-size: 15px; }
  .first { max-width: 700px; margin-top: 5vh; }
  .picks { display: flex; flex-direction: column; gap: 8px; margin: 26px 0 0; }
  .pick {
    display: flex; align-items: baseline; gap: 12px; padding: 11px 14px; text-align: left;
    border: 1px solid var(--line); border-radius: 9px; background: var(--panel); cursor: pointer;
    transition: border-color .12s ease, background .12s ease;
  }
  .pick:hover { border-color: var(--line-strong); background: var(--panel-2); }
  .pick-label {
    flex: 0 0 92px; font-size: 9.5px; letter-spacing: 0.1em; text-transform: uppercase;
    color: var(--accent); padding-top: 2px;
  }
  .pick-task { flex: 1; font-size: 12.5px; line-height: 1.5; color: var(--ink-soft); }
  .pick:hover .pick-task { color: var(--ink); }
  .about { display: inline-block; margin-top: 22px; font-size: 10.5px; letter-spacing: 0.08em; color: var(--ink-faint); text-decoration: none; }
  .about:hover { color: var(--accent); }
  .keys { display: flex; justify-content: center; gap: 26px; margin: 30px 0 0; }
  .keys div { display: flex; flex-direction: column; gap: 3px; }
  .keys dt { font-size: 12px; color: var(--accent); }
  .keys dd { margin: 0; font-size: 10px; color: var(--ink-faint); letter-spacing: 0.08em; text-transform: uppercase; }
  .working, .finished { display: flex; align-items: center; gap: 8px; font-size: 11px; color: var(--ink-faint); margin: 14px 0 0 4px; }
  .hero :global(.think) { margin-bottom: 14px; }
  .hero h1 { margin-top: 4px; }
  .finished { letter-spacing: 0.06em; }
  .cached { margin: 0 0 14px; font-size: 10.5px; color: var(--beak); }
  .warn {
    margin: 0 0 16px; padding: 9px 12px; font-size: 11.5px; line-height: 1.5;
    color: var(--danger); border: 1px solid var(--danger); border-radius: 7px;
  }
  .boot { font-size: 11px; color: var(--ink-faint); }
  .note { margin-top: 10px; font-size: 12px; color: var(--ink-faint); }
  .gone {
    margin: 18px 0 0; padding: 14px 16px; border: 1px solid var(--line-strong);
    border-radius: 9px; background: var(--panel);
  }
  .gone-title { margin: 0 0 5px; font-size: 13px; font-weight: 700; color: var(--ink); }
  .gone-body { margin: 0; font-size: 12.5px; line-height: 1.55; color: var(--ink-soft); }
  .gone-actions { display: flex; gap: 9px; margin-top: 12px; }
  .gone-actions.center { justify-content: center; }
  .go { padding: 8px 15px; font-size: 12.5px; font-weight: 700; border-radius: 7px; background: var(--accent); color: #1a0a03; }
  .go:hover { filter: brightness(1.06); }
  .ghost { padding: 8px 14px; font-size: 12px; color: var(--ink-soft); border: 1px solid var(--line-strong); border-radius: 7px; }
  .ghost:hover { color: var(--ink); }
  @media (max-width: 900px) {
    .tape { padding: 14px 0 10px; }
    .column, .empty { padding: 0 14px; }
    .empty { margin-top: 6vh; }
    .empty h1 { font-size: 30px; }
    .empty p { font-size: 14px; }
    .keys { gap: 20px; }
    .gone-actions { flex-wrap: wrap; }
    .go, .ghost { flex: 1 1 auto; min-height: 42px; }
  }
</style>
