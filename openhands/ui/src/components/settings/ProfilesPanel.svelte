<script lang="ts">
  import { settings } from '../../lib/settings.svelte';

  let name = $state('');
  let busy = $state(false);

  const save = async () => {
    if (!name.trim()) return;
    busy = true;
    try {
      await settings.saveProfileAs(name.trim());
      name = '';
    } finally {
      busy = false;
    }
  };
</script>

<p class="hint mono">
  a profile is a saved model + endpoint. the active one is what new runs use, unless a
  conversation carries its own.
</p>

<ul class="list">
  {#each settings.profiles as profile (profile.name)}
    {@const active = settings.activeProfile === profile.name}
    <li class:active>
      <div class="who">
        <span class="name">{profile.name}</span>
        {#if active}<span class="badge mono">active</span>{/if}
      </div>
      <div class="meta mono">
        {(profile.model ?? 'model unset').replace('text-completion-openai/', '')}
        {#if profile.base_url}<span class="faint"> · {profile.base_url}</span>{/if}
      </div>
      <div class="acts">
        {#if !active}
          <button class="mini mono" onclick={() => settings.activate(profile.name)}>activate</button>
        {/if}
        {#if profile.name !== 'default'}
          <button class="mini mono danger" onclick={() => settings.removeProfile(profile.name)}>delete</button>
        {/if}
      </div>
    </li>
  {/each}
</ul>

<div class="row">
  <input class="field" bind:value={name} placeholder="name for this model" aria-label="Profile name" />
  <button class="small" onclick={save} disabled={busy || !name.trim()}>save current</button>
</div>
<p class="hint mono">saves whatever the model panel currently holds</p>

<style>
  .hint { font-size: 10.5px; color: var(--ink-faint); margin: 0 0 14px; line-height: 1.6; }
  .list { list-style: none; margin: 0 0 18px; padding: 0; }
  li {
    display: grid; grid-template-columns: 1fr auto; gap: 3px 12px;
    padding: 11px 0; border-bottom: 1px solid var(--line);
  }
  li.active .name { color: var(--cream); }
  .who { grid-column: 1; display: flex; align-items: center; gap: 9px; }
  .name { font-size: 13.5px; font-weight: 600; }
  .badge {
    font-size: 9px; letter-spacing: 0.12em; text-transform: uppercase;
    color: var(--accent); border: 1px solid #4a2110; border-radius: 4px; padding: 1px 6px;
  }
  .meta { grid-column: 1; font-size: 10.5px; color: var(--ink-soft); }
  .acts { grid-column: 2; grid-row: 1 / span 2; align-self: center; justify-self: end; display: flex; gap: 12px; }
  .mini { font-size: 10.5px; color: var(--accent); }
  .mini:hover { text-decoration: underline; }
  .mini.danger { color: var(--ink-faint); }
  .mini.danger:hover { color: var(--danger); }
  .row { display: flex; gap: 8px; }
  .small { height: 36px; padding: 0 14px; border-radius: 6px; border: 1px solid var(--line-strong); font-size: 11.5px; white-space: nowrap; }
  .small:hover { border-color: var(--accent); color: var(--accent); }
</style>
