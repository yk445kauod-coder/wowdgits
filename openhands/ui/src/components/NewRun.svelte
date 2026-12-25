<script lang="ts">
  import { oneLine } from '../lib/format';
  import { harness } from '../lib/harness.svelte';

  let {
    open = $bindable(false),
    repo = ''
  }: { open?: boolean; repo?: string } = $props();

  let task = $state('');
  let chosen = $state('');
  let branch = $state('');
  let filter = $state('');
  let error = $state('');

  $effect(() => {
    if (open) {
      chosen = repo;
      branch = harness.repos.find((r) => r.full_name === repo)?.main_branch ?? '';
      filter = '';
      error = '';
    }
  });

  const repos = $derived(
    harness.repos
      .filter((item) => !filter.trim() || item.full_name.toLowerCase().includes(filter.trim().toLowerCase()))
      .slice(0, 40)
  );

  const pick = (fullName: string) => {
    chosen = fullName;
    branch = harness.repos.find((r) => r.full_name === fullName)?.main_branch ?? '';
  };

  const launch = async () => {
    if (!task.trim()) {
      error = 'give it a task first.';
      return;
    }
    open = false;
    await harness.create(task.trim(), chosen || undefined, branch || undefined);
    task = '';
  };
</script>

{#if open}
  <div class="veil" role="presentation" onclick={() => (open = false)}>
    <section class="card" role="dialog" aria-modal="true" aria-label="New run" onclick={(e) => e.stopPropagation()}>
      <header>
        <span class="eyebrow">new run</span>
        <button class="x" onclick={() => (open = false)} aria-label="Close">✕</button>
      </header>

      <label class="field">
        <span class="lab mono">task</span>
        <textarea bind:value={task} rows="3" placeholder="what should the agent do?" dir="auto"></textarea>
      </label>

      <div class="grid">
        <div class="field">
          <span class="lab mono">repository</span>
          <label class="search">
            <span class="mono">⌕</span>
            <input bind:value={filter} placeholder={chosen || 'filter repositories'} aria-label="Filter repositories" />
          </label>
          <div class="repolist scroll">
            <button class="repo" class:on={!chosen} onclick={() => (chosen = '')}>
              <span class="mono">no repository</span>
            </button>
            {#each repos as item (item.full_name)}
              <button class="repo" class:on={chosen === item.full_name} onclick={() => pick(item.full_name)} title={item.full_name}>
                <span class="mono">{oneLine(item.full_name, 34)}</span>
                <span class="mono br">{item.main_branch ?? ''}</span>
              </button>
            {/each}
          </div>
        </div>

        <label class="field">
          <span class="lab mono">branch</span>
          <input class="text mono" bind:value={branch} placeholder="default branch" aria-label="Branch" />
          <p class="hint mono">{chosen || 'no repository selected'}</p>
        </label>
      </div>

      {#if error}<p class="error mono">{error}</p>{/if}

      <footer>
        <button class="ghost mono" onclick={() => (open = false)}>cancel</button>
        <button class="go" onclick={launch} disabled={harness.busy}>
          {harness.busy ? 'starting…' : 'launch'}
        </button>
      </footer>
    </section>
  </div>
{/if}

<style>
  .veil { position: fixed; inset: 0; background: rgba(4, 4, 6, 0.7); backdrop-filter: blur(3px); display: grid; place-items: center; z-index: 60; padding: 4vh 3vw; }
  .card {
    width: 100%; max-width: 620px; max-height: 86vh; display: flex; flex-direction: column; gap: 14px;
    background: var(--panel); border: 1px solid var(--line-strong); border-radius: 10px; padding: 18px 20px 16px;
    box-shadow: 0 30px 80px rgba(0, 0, 0, 0.6);
  }
  header { display: flex; align-items: center; justify-content: space-between; }
  .x { color: var(--ink-faint); font-size: 12px; }
  .x:hover { color: var(--ink); }
  .field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
  .lab { font-size: 9.5px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-faint); }
  textarea, .text {
    width: 100%; border: 1px solid var(--line); border-radius: 7px; background: var(--raise);
    padding: 9px 11px; font-size: 13px; color: var(--ink); resize: vertical; line-height: 1.5;
  }
  textarea:focus, .text:focus { border-color: var(--line-strong); }
  .grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 14px; }
  .search {
    display: flex; align-items: center; gap: 7px; padding: 0 9px;
    border: 1px solid var(--line); border-radius: 7px; background: var(--raise); color: var(--ink-faint);
  }
  .search input { flex: 1; min-width: 0; border: 0; background: none; padding: 8px 0; font-size: 12px; color: var(--ink); }
  .repolist { max-height: 200px; overflow: auto; border: 1px solid var(--line); border-radius: 7px; padding: 4px; }
  .repo { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; padding: 6px 8px; border-radius: 5px; font-size: 11.5px; color: var(--ink-soft); text-align: left; }
  .repo:hover { background: var(--panel); color: var(--ink); }
  .repo.on { background: var(--accent-soft); color: var(--cream); box-shadow: inset 0 0 0 1px var(--accent); }
  .br { font-size: 9.5px; color: var(--ink-faint); }
  .hint { margin: 0; font-size: 10px; color: var(--ink-faint); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .error { margin: 0; padding: 7px 10px; font-size: 11.5px; color: var(--danger); border: 1px solid #5b2020; background: #170b0b; border-radius: 6px; }
  footer { display: flex; justify-content: flex-end; gap: 10px; }
  .ghost { padding: 8px 14px; font-size: 12px; color: var(--ink-soft); border: 1px solid var(--line); border-radius: 7px; }
  .ghost:hover { color: var(--ink); border-color: var(--line-strong); }
  .go {
    padding: 8px 18px; font-size: 12.5px; font-weight: 700; border-radius: 7px;
    background: var(--accent); color: #1a0a03; border: 1px solid var(--accent);
  }
  .go:disabled { opacity: 0.6; }
  @media (max-width: 700px) { .grid { grid-template-columns: 1fr; } }
</style>
