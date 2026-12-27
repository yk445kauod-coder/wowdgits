<script lang="ts">
  import { onMount } from 'svelte';
  import { harness } from '../lib/harness.svelte';

  let { focusToken = 0 }: { focusToken?: number } = $props();

  const lastRepo = () =>
    harness.conversations.find((conversation) => conversation.selected_repository)?.selected_repository ?? '';
  let text = $state('');
  let repo = $state('');
  let branch = $state('');
  let field = $state<HTMLTextAreaElement | null>(null);

  // a write to state from an effect froze this component's template effects,
  // so the composer kept the pre-boot view; derive the default instead
  const fallback = $derived(lastRepo());

  // the composer kept painting the pre-boot view when it relied on harness
  // state directly, so mirror what it needs into local state on a tick
  let active = $state(false);
  let running = $state(false);
  let dead = $state(false);
  const pull = () => {
    active = Boolean(harness.activeId);
    running = harness.running;
    dead = harness.dead;
  };
  onMount(() => {
    pull();
    const timer = setInterval(pull, 800);
    return () => clearInterval(timer);
  });

  $effect(() => {
    if (focusToken) field?.focus();
  });

  // picking a repository in the rail starts a draft already pointed at it
  $effect(() => {
    if (harness.draftRepo) repo = harness.draftRepo;
  });

  // "continue from here" writes the handoff into the box, ready to edit
  $effect(() => {
    if (!harness.draftPrompt) return;
    text = harness.draftPrompt;
    harness.draftPrompt = '';
    queueMicrotask(() => {
      grow();
      field?.focus();
    });
  });

  const grow = () => {
    if (!field) return;
    field.style.height = 'auto';
    field.style.height = `${Math.min(field.scrollHeight, 220)}px`;
  };

  const submit = async () => {
    const value = text.trim();
    if (!value || harness.busy || harness.dead) return;
    text = '';
    queueMicrotask(grow);
    const fresh = !harness.active;
    if (harness.active) await harness.send(value);
    else await harness.create(value, repo.trim() || undefined, branch.trim() || undefined);
    if (fresh) repo = '';
  };

  const keydown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void submit();
    }
  };
</script>

<section class="composer">
  <div class="box">
    <textarea
      bind:this={field}
      bind:value={text}
      oninput={grow}
      onkeydown={keydown}
      rows="1"
      dir="auto"
      placeholder={dead
        ? harness.done
          ? 'This run finished — start a new run to continue.'
          : 'This run is over — start a new run to keep working.'
        : active
          ? 'Say what to do next…'
          : 'What should the harness build?'}
      disabled={dead}
      aria-label="Instruction"
    ></textarea>
    <div class="controls">
      {#if !active}
        <input class="target mono" list="repos" bind:value={repo} placeholder="owner/repo" aria-label="Repository" />
        {#if fallback && repo !== fallback}
          <button class="reuse mono" onclick={() => (repo = fallback)} title="Use the last repository">
            use {fallback.split('/').pop()}
          </button>
        {/if}
        <datalist id="repos">
          {#each harness.repos as r (r.full_name)}
            <option value={r.full_name}>{r.main_branch ?? ''}</option>
          {/each}
        </datalist>
        <input class="target mono narrow" bind:value={branch} placeholder="branch" aria-label="Branch" />
      {/if}
      <span class="spacer"></span>
      {#if dead}
        <button class="stop" onclick={() => harness.startDraft(harness.active?.selected_repository ?? '')}>
          <span class="mono">new run</span>
        </button>
      {:else if running}
        <button class="stop" onclick={() => harness.stop()}><span class="mono">■ stop</span></button>
      {:else}
        <button class="run" onclick={submit} disabled={!text.trim() || harness.busy} aria-label="Run">
          {#if harness.busy}
            <span class="mono small">starting…</span>
          {:else}
            <span aria-hidden="true">↑</span>
          {/if}
        </button>
      {/if}
    </div>
  </div>
  <p class="hint mono">⏎ run · ⇧⏎ newline · ⌘K commands · esc stop</p>
</section>

<style>
  .composer { padding: 0 40px 18px; position: relative; }
  .box {
    background: var(--panel); border: 1px solid var(--line-strong); border-radius: 10px;
    padding: 13px 13px 10px 16px; transition: border-color .12s ease;
  }
  .box:focus-within { border-color: var(--accent); }
  textarea {
    width: 100%; border: none; resize: none; outline: none; background: transparent;
    font: inherit; font-size: 15.5px; line-height: 1.55; color: var(--ink); max-height: 220px;
  }
  textarea::placeholder { color: var(--ink-faint); }
  .reuse {
    font-size: 10px; letter-spacing: 0.04em; color: var(--accent); padding: 5px 8px;
    border: 1px solid var(--line-strong); border-radius: 6px;
  }
  .reuse:hover { background: var(--panel-2); }
  .controls { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
  .spacer { flex: 1; }
  .target {
    border: 1px solid var(--line); border-radius: 6px; height: 28px; padding: 0 10px;
    font-size: 11.5px; color: var(--ink-soft); background: var(--panel-2); width: 200px;
  }
  .target.narrow { width: 110px; }
  .target:focus { border-color: var(--accent); outline: none; }
  .run {
    width: 40px; height: 40px; border-radius: 8px; background: var(--accent); color: #1a0a03;
    display: grid; place-items: center; font-size: 18px; font-weight: 700;
    transition: transform .12s ease, opacity .12s ease;
  }
  .run:hover:not(:disabled) { transform: translateY(-1px); }
  .run:disabled { opacity: .32; cursor: not-allowed; }
  .stop { height: 40px; padding: 0 16px; border-radius: 8px; border: 1px solid var(--line-strong); font-size: 12px; }
  .stop:hover { border-color: var(--danger); color: var(--danger); }
  .small { font-size: 11px; }
  .hint { margin: 8px 2px 0; font-size: 10.5px; color: var(--ink-faint); text-align: right; }
  @media (max-width: 900px) {
    .composer { padding: 0 12px calc(10px + env(safe-area-inset-bottom)); }
    .box { border-radius: 12px; padding: 11px 10px 8px 13px; }
    textarea { font-size: 16px; max-height: 38dvh; }
    .target { display: block; width: 100%; height: 36px; font-size: 13px; }
    .controls { flex-wrap: wrap; }
    .run { width: 44px; height: 44px; border-radius: 10px; }
    .stop { height: 44px; }
    .hint { display: none; }
  }
</style>
