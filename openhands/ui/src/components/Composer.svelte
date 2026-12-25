<script lang="ts">
  import { harness } from '../lib/harness.svelte';

  let { focusToken = 0 }: { focusToken?: number } = $props();
  let text = $state('');
  const lastRepo = () =>
    harness.conversations.find((conversation) => conversation.selected_repository)?.selected_repository ?? '';
  let repo = $state('');
  let branch = $state('');
  let field = $state<HTMLTextAreaElement | null>(null);

  $effect(() => {
    if (focusToken) field?.focus();
  });

  $effect(() => {
    if (!harness.active && !repo) repo = lastRepo();
  });

  const grow = () => {
    if (!field) return;
    field.style.height = 'auto';
    field.style.height = `${Math.min(field.scrollHeight, 220)}px`;
  };

  const submit = async () => {
    const value = text.trim();
    if (!value || harness.busy) return;
    text = '';
    queueMicrotask(grow);
    if (harness.active) await harness.send(value);
    else await harness.create(value, repo.trim() || undefined, branch.trim() || undefined);
    if (!harness.active) repo = lastRepo();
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
      {keydown}
      rows="1"
      placeholder={harness.active ? 'Say what to do next…' : 'What should the harness build?'}
      aria-label="Instruction"
    ></textarea>
    <div class="controls">
      {#if !harness.active}
        <input class="target mono" bind:value={repo} placeholder="owner/repo" aria-label="Repository" />
        <input class="target mono narrow" bind:value={branch} placeholder="branch" aria-label="Branch" />
      {/if}
      <span class="spacer"></span>
      {#if harness.running}
        <button class="stop" onclick={() => harness.stop()}>
          <span class="mono">■ stop</span>
        </button>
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
  <p class="hint mono">⏎ run · ⇧⏎ newline · ⌘K commands</p>
</section>

<style>
  .composer { padding: 0 40px 18px; position: relative; }
  .box {
    background: var(--surface);
    border: 1px solid var(--line-strong);
    border-radius: 12px;
    padding: 12px 12px 10px 16px;
    box-shadow: 0 1px 0 rgba(17, 24, 39, 0.04);
  }
  .box:focus-within { border-color: var(--ink); }
  textarea {
    width: 100%; border: none; resize: none; outline: none; background: transparent;
    font: inherit; font-size: 16px; line-height: 1.55; color: var(--ink); max-height: 220px;
  }
  textarea::placeholder { color: var(--ink-faint); }
  .controls { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
  .spacer { flex: 1; }
  .target {
    border: 1px solid var(--line); border-radius: 999px; height: 28px; padding: 0 12px;
    font-size: 11.5px; color: var(--ink-soft); background: var(--canvas); width: 190px;
  }
  .target.narrow { width: 110px; }
  .run {
    width: 40px; height: 40px; border-radius: 999px; background: var(--primary); color: #fff;
    display: grid; place-items: center; font-size: 18px; transition: transform .12s ease, opacity .12s ease;
  }
  .run:hover:not(:disabled) { transform: translateY(-1px); }
  .run:disabled { opacity: .35; cursor: not-allowed; }
  .stop {
    height: 40px; padding: 0 16px; border-radius: 999px; border: 1px solid var(--line-strong);
    background: var(--canvas); font-size: 12px;
  }
  .stop:hover { border-color: var(--danger); color: var(--danger); }
  .small { font-size: 11px; }
  .hint { margin: 8px 2px 0; font-size: 10.5px; color: var(--ink-faint); text-align: right; }
  @media (max-width: 860px) {
    .composer { padding: 0 16px 12px; }
    .target { display: none; }
  }
</style>
