<script lang="ts">
  import { settings } from '../../lib/settings.svelte';

  let name = $state('');
  let value = $state('');
  let description = $state('');
  let token = $state('');
  let busy = $state(false);

  const add = async () => {
    if (!name.trim() || !value.trim()) return;
    busy = true;
    try {
      await settings.addSecret(name.trim(), value, description.trim());
      name = '';
      value = '';
      description = '';
    } finally {
      busy = false;
    }
  };

  const saveToken = async () => {
    if (!token.trim()) return;
    busy = true;
    try {
      await settings.saveGitToken(token.trim());
      token = '';
    } finally {
      busy = false;
    }
  };
</script>

<section class="block">
  <div class="head">
    <span class="eyebrow">github token</span>
    <span class="state mono" class:on={settings.githubTokenSet}>
      {settings.githubTokenSet ? 'set' : 'not set'}
    </span>
  </div>
  <p class="hint mono">the sandbox clones with this token; it never comes back out</p>
  <div class="row">
    <input class="field" type="password" bind:value={token} placeholder="ghp_…" autocomplete="off" />
    <button class="small" onclick={saveToken} disabled={busy || !token.trim()}>save</button>
    {#if settings.githubTokenSet}
      <button class="small ghost" onclick={() => settings.clearGitToken()}>clear</button>
    {/if}
  </div>
</section>

<section class="block">
  <div class="head">
    <span class="eyebrow">custom secrets</span>
    <span class="state mono">{settings.secrets.length}</span>
  </div>
  {#if settings.secrets.length}
    <ul class="list">
      {#each settings.secrets as secret (secret.name)}
        <li>
          <span class="name mono">{secret.name}</span>
          <span class="desc mono">{secret.description ?? ''}</span>
          <button class="trash mono" onclick={() => settings.removeSecret(secret.name)} aria-label="Delete {secret.name}">✕</button>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="hint mono">no secrets yet — they reach the sandbox as environment variables</p>
  {/if}

  <div class="grid">
    <input class="field" bind:value={name} placeholder="NAME" aria-label="Secret name" />
    <input class="field" type="password" bind:value={value} placeholder="value" autocomplete="off" aria-label="Secret value" />
    <input class="field wide" bind:value={description} placeholder="what it is for (optional)" aria-label="Description" />
  </div>
  <button class="primary" onclick={add} disabled={busy || !name.trim() || !value.trim()}>store secret</button>
</section>

<style>
  .block { margin-bottom: 26px; }
  .head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 6px; }
  .state { font-size: 10.5px; color: var(--ink-faint); }
  .state.on { color: var(--success); }
  .hint { font-size: 10.5px; color: var(--ink-faint); margin: 0 0 10px; }
  .row { display: flex; gap: 8px; align-items: center; }
  .small { height: 34px; padding: 0 14px; border-radius: 6px; border: 1px solid var(--line-strong); font-size: 11.5px; }
  .small:hover { border-color: var(--accent); color: var(--accent); }
  .small.ghost { border-color: var(--line); color: var(--ink-faint); }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 12px 0 12px; }
  .wide { grid-column: 1 / -1; }
  .list { list-style: none; margin: 0 0 14px; padding: 0; }
  .list li {
    display: flex; align-items: baseline; gap: 10px; padding: 7px 0;
    border-bottom: 1px solid var(--line); font-size: 12px;
  }
  .name { color: var(--cream); }
  .desc { color: var(--ink-faint); font-size: 10.5px; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .trash { color: var(--ink-faint); font-size: 11px; }
  .trash:hover { color: var(--danger); }
</style>
