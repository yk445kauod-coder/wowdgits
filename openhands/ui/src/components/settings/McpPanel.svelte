<script lang="ts">
  import { settings } from '../../lib/settings.svelte';

  let draft = $state('');
  let error = $state('');
  let loaded = $state(false);

  $effect(() => {
    if (!loaded && !settings.loading) {
      draft = JSON.stringify(settings.mcp, null, 2);
      loaded = true;
    }
  });

  const save = async () => {
    error = '';
    let parsed: unknown;
    try {
      parsed = draft.trim() ? JSON.parse(draft) : {};
    } catch (err) {
      error = `not valid json: ${err instanceof Error ? err.message : String(err)}`;
      return;
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      error = 'expected an object of server name → config.';
      return;
    }
    await settings.saveScalars({ agent_settings_diff: { mcp_config: parsed } });
    draft = JSON.stringify(settings.mcp, null, 2);
  };
</script>

<section class="stack">
  <p class="hint mono">
    servers the agent can call, as {`{ "name": { "url": "https://…/mcp" } }`}. stdio servers take a command instead
    of a url. saved here, applied to the next run.
  </p>

  <label class="field">
    <span class="lab mono">mcp servers</span>
    <textarea class="text mono" rows="14" bind:value={draft} spellcheck="false"></textarea>
  </label>

  {#if error}<p class="error mono">{error}</p>{/if}

  <div class="actions">
    <button class="go" onclick={save}>save servers</button>
    <button class="ghost" onclick={() => (draft = JSON.stringify(settings.mcp, null, 2))}>revert</button>
  </div>
</section>

<style>
  .stack { display: flex; flex-direction: column; gap: 14px; max-width: 620px; }
  .field { display: flex; flex-direction: column; gap: 6px; }
  .lab { font-size: 9.5px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-faint); }
  .text {
    border: 1px solid var(--line); border-radius: 7px; background: var(--raise); padding: 10px 12px;
    font-size: 11.5px; line-height: 1.6; color: var(--ink); resize: vertical;
  }
  .text:focus { border-color: var(--line-strong); }
  .hint { margin: 0; font-size: 10.5px; line-height: 1.6; color: var(--ink-faint); }
  .actions { display: flex; gap: 10px; }
  .go { padding: 8px 16px; font-size: 12.5px; font-weight: 700; border-radius: 7px; background: var(--accent); color: #1a0a03; border: 1px solid var(--accent); }
  .ghost { padding: 8px 14px; font-size: 12px; color: var(--ink-soft); border: 1px solid var(--line); border-radius: 7px; }
  .ghost:hover { color: var(--ink); border-color: var(--line-strong); }
  .error { margin: 0; padding: 7px 10px; font-size: 11px; color: var(--danger); border: 1px solid #5b2020; background: #170b0b; border-radius: 6px; }
</style>
