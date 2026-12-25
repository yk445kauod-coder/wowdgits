<script lang="ts">
  import { harness } from '../../lib/harness.svelte';
  import { settings } from '../../lib/settings.svelte';

  let token = $state('');
  let busy = $state(false);

  const connect = async () => {
    if (!token.trim()) return;
    busy = true;
    await settings.connectProvider('github', token.trim());
    token = '';
    busy = false;
  };

  const disconnect = async () => {
    busy = true;
    await settings.disconnectProviders();
    busy = false;
  };
</script>

<section class="stack">
  <div class="state">
    <span class="dot {settings.githubTokenSet ? 'live' : 'bad'}"></span>
    <span class="mono">{settings.githubTokenSet ? 'github connected' : 'github not connected'}</span>
  </div>

  <label class="field">
    <span class="lab mono">personal access token</span>
    <input class="text mono" type="password" bind:value={token} placeholder="ghp_…" autocomplete="off" />
    <span class="hint mono">needs repo, user and workflow scopes — it lands in the same store the sandbox reads.</span>
  </label>

  <div class="actions">
    <button class="go" onclick={connect} disabled={busy || !token.trim()}>{busy ? 'saving…' : 'save token'}</button>
    {#if settings.githubTokenSet}
      <button class="ghost" onclick={disconnect} disabled={busy}>disconnect all providers</button>
    {/if}
    <a class="link mono" href="https://github.com/settings/tokens/new?description=openhands-app&scopes=repo,user,workflow" target="_blank" rel="noreferrer">create a token ↗</a>
  </div>

  {#if harness.repos.length}
    <p class="hint mono">{harness.repos.length} repositories visible</p>
  {/if}
</section>

<style>
  .stack { display: flex; flex-direction: column; gap: 16px; max-width: 520px; }
  .state { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--ink-soft); }
  .field { display: flex; flex-direction: column; gap: 6px; }
  .lab { font-size: 9.5px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-faint); }
  .text { border: 1px solid var(--line); border-radius: 7px; background: var(--raise); padding: 9px 11px; font-size: 12.5px; color: var(--ink); }
  .text:focus { border-color: var(--line-strong); }
  .hint { font-size: 10.5px; color: var(--ink-faint); line-height: 1.5; }
  .actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
  .go { padding: 8px 16px; font-size: 12.5px; font-weight: 700; border-radius: 7px; background: var(--accent); color: #1a0a03; border: 1px solid var(--accent); }
  .go:disabled { opacity: 0.5; }
  .ghost { padding: 8px 14px; font-size: 12px; color: var(--ink-soft); border: 1px solid var(--line); border-radius: 7px; }
  .ghost:hover { color: var(--danger); border-color: #5b2020; }
  .link { font-size: 10.5px; color: var(--ink-faint); text-decoration: none; }
  .link:hover { color: var(--accent); }
</style>
