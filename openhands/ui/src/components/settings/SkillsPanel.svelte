<script lang="ts">
  import { settings } from '../../lib/settings.svelte';

  const disabled = $derived(new Set(settings.scalars.disabled_skills ?? []));
</script>

<p class="hint mono">
  skills are markdown packs the agent loads on demand. they ship inside the sandbox from
  the repository's <span class="path">.openhands/skills</span>, so this list is what the
  server knows about — not what the current run can read.
</p>

{#if settings.skills.length}
  <ul class="list">
    {#each settings.skills as skill (skill.name)}
      <li>
        <div class="who">
          <span class="name">{skill.name}</span>
          {#if skill.source}<span class="source mono">{skill.source}</span>{/if}
        </div>
        <p class="desc">{skill.description ?? ''}</p>
        <label class="toggle mono">
          <input
            type="checkbox"
            checked={!disabled.has(skill.name)}
            onchange={(e) => settings.setSkillEnabled(skill.name, e.currentTarget.checked)}
          />
          enabled
        </label>
      </li>
    {/each}
  </ul>
{:else}
  <div class="empty">
    <p class="mono">No skills registered with this server.</p>
    <p class="hint mono">
      Registering them needs a marketplace or a mounted skills directory; the agent still
      reads <span class="path">.openhands/skills/</span> from the repo it is working in.
    </p>
    <a class="link mono" href="/legacy/settings/skills" target="_blank" rel="noreferrer">manage skills in the legacy ui ↗</a>
  </div>
{/if}

<style>
  .hint { font-size: 10.5px; color: var(--ink-faint); margin: 0 0 16px; line-height: 1.6; }
  .path { color: var(--beak); }
  .list { list-style: none; margin: 0; padding: 0; }
  li { padding: 12px 0; border-bottom: 1px solid var(--line); }
  .who { display: flex; align-items: baseline; gap: 10px; }
  .name { font-size: 13.5px; font-weight: 600; color: var(--cream); }
  .source { font-size: 10px; color: var(--ink-faint); }
  .desc { margin: 4px 0 8px; font-size: 12px; color: var(--ink-soft); }
  .toggle { display: inline-flex; align-items: center; gap: 7px; font-size: 10.5px; color: var(--ink-faint); }
  .toggle input { accent-color: var(--accent); }
  .empty { border: 1px dashed var(--line-strong); border-radius: 8px; padding: 22px; text-align: center; }
  .empty p { margin: 0 0 8px; font-size: 13px; }
  .link { display: inline-block; margin-top: 4px; font-size: 10.5px; color: var(--accent); text-decoration: none; }
  .link:hover { text-decoration: underline; }
</style>
