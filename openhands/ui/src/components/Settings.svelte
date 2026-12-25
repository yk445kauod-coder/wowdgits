<script lang="ts">
  import { settings, type Section } from '../lib/settings.svelte';
  import GitHubPanel from './settings/GitHubPanel.svelte';
  import LimitsPanel from './settings/LimitsPanel.svelte';
  import McpPanel from './settings/McpPanel.svelte';
  import ModelPanel from './settings/ModelPanel.svelte';
  import ProfilesPanel from './settings/ProfilesPanel.svelte';
  import SecretsPanel from './settings/SecretsPanel.svelte';
  import SkillsPanel from './settings/SkillsPanel.svelte';

  const NAV: Array<{ id: Section; label: string; blurb: string }> = [
    { id: 'model', label: 'Model', blurb: 'model, endpoint, key' },
    { id: 'profiles', label: 'Profiles', blurb: 'saved models' },
    { id: 'github', label: 'GitHub', blurb: 'token, repositories' },
    { id: 'mcp', label: 'MCP', blurb: 'tool servers' },
    { id: 'secrets', label: 'Secrets', blurb: 'tokens the sandbox gets' },
    { id: 'skills', label: 'Skills', blurb: 'what the agent can load' },
    { id: 'limits', label: 'Limits', blurb: 'budget, git identity' }
  ];

  const close = () => (settings.open = false);
</script>

{#if settings.open}
  <div class="veil" role="presentation" onclick={close}>
    <section class="sheet" role="dialog" aria-modal="true" aria-label="Settings" onclick={(e) => e.stopPropagation()}>
      <nav>
        <div class="brandline">
          <span class="eyebrow">settings</span>
          <button class="close" onclick={close} aria-label="Close">✕</button>
        </div>
        {#each NAV as item (item.id)}
          <button class="navitem" class:active={settings.section === item.id} onclick={() => (settings.section = item.id)}>
            <span class="label">{item.label}</span>
            <span class="blurb mono">{item.blurb}</span>
          </button>
        {/each}
        <a class="legacy mono" href="/classic/settings" target="_blank" rel="noreferrer">classic settings ↗</a>
      </nav>

      <div class="panel scroll">
        <header>
          <h2>{NAV.find((n) => n.id === settings.section)?.label}</h2>
          {#if settings.loading}<span class="dot busy"></span>{/if}
        </header>

        {#if settings.error}
          <p class="error mono">{settings.error}</p>
        {/if}
        {#if settings.note}
          <p class="note mono">{settings.note}</p>
        {/if}

        {#if settings.section === 'model'}
          <ModelPanel />
        {:else if settings.section === 'profiles'}
          <ProfilesPanel />
        {:else if settings.section === 'github'}
          <GitHubPanel />
        {:else if settings.section === 'mcp'}
          <McpPanel />
        {:else if settings.section === 'secrets'}
          <SecretsPanel />
        {:else if settings.section === 'skills'}
          <SkillsPanel />
        {:else}
          <LimitsPanel />
        {/if}
      </div>
    </section>
  </div>
{/if}

<style>
  .veil { position: fixed; inset: 0; background: rgba(4, 4, 6, 0.68); backdrop-filter: blur(3px); display: grid; place-items: center; z-index: 55; padding: 5vh 3vw; }
  .sheet {
    display: grid; grid-template-columns: 218px 1fr; width: 100%; max-width: 940px; height: 100%; max-height: 700px;
    background: var(--panel); border: 1px solid var(--line-strong); border-radius: 10px; overflow: hidden;
    box-shadow: 0 30px 80px rgba(0, 0, 0, 0.6);
  }
  nav { border-right: 1px solid var(--line); padding: 16px 12px; display: flex; flex-direction: column; gap: 2px; background: var(--bg); }
  .brandline { display: flex; align-items: center; justify-content: space-between; padding: 0 6px 12px; }
  .close { color: var(--ink-faint); font-size: 12px; }
  .close:hover { color: var(--ink); }
  .navitem { display: flex; flex-direction: column; gap: 2px; text-align: left; padding: 9px 10px; border-radius: 6px; border-left: 2px solid transparent; }
  .navitem:hover { background: var(--panel); }
  .navitem.active { background: var(--panel); border-left-color: var(--accent); }
  .label { font-size: 13.5px; font-weight: 600; color: var(--ink); }
  .blurb { font-size: 10px; color: var(--ink-faint); }
  .legacy { margin-top: auto; font-size: 10px; color: var(--ink-faint); text-decoration: none; padding: 10px 6px 0; }
  .legacy:hover { color: var(--accent); }
  .panel { padding: 20px 26px 30px; }
  header { display: flex; align-items: center; gap: 10px; margin-bottom: 18px; }
  h2 { margin: 0; font-size: 17px; font-weight: 700; letter-spacing: -0.01em; color: var(--cream); }
  .error { margin: 0 0 14px; padding: 8px 10px; font-size: 11.5px; color: var(--danger); border: 1px solid #5b2020; background: #170b0b; border-radius: 6px; }
  .note { margin: 0 0 14px; padding: 8px 10px; font-size: 11px; color: var(--success); border: 1px solid #1f4230; background: #0b1710; border-radius: 6px; }
  @media (max-width: 760px) {
    .sheet { grid-template-columns: 1fr; max-height: 92vh; }
    nav { flex-direction: row; overflow-x: auto; border-right: none; border-bottom: 1px solid var(--line); }
    .brandline, .legacy { display: none; }
    .navitem { border-left: none; border-bottom: 2px solid transparent; }
    .navitem.active { border-left: none; border-bottom-color: var(--accent); }
    .blurb { display: none; }
  }
</style>
