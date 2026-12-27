<script lang="ts">
  import { SHORTCUTS, ui } from '../lib/ui.svelte';
  import { COMMANDS, MODE_HINT, MODE_LABEL } from '../lib/commands';
</script>

<div class="veil" onclick={() => (ui.keys = false)} role="presentation"></div>
<section class="sheet" role="dialog" aria-modal="true" aria-label="Shortcuts and commands">
  <header>
    <h2>Keys and commands</h2>
    <button class="close mono" onclick={() => (ui.keys = false)}>esc</button>
  </header>

  <div class="cols">
    <div>
      <p class="eyebrow mono">keyboard</p>
      <ul class="keys">
        {#each SHORTCUTS as row (row.keys)}
          <li>
            <kbd class="mono">{row.keys}</kbd>
            <span>{row.what}</span>
          </li>
        {/each}
      </ul>
    </div>

    <div>
      <p class="eyebrow mono">modes</p>
      <ul class="keys">
        {#each ['ask', 'plan', 'auto'] as const as mode (mode)}
          <li>
            <kbd class="mono">{MODE_LABEL[mode]}</kbd>
            <span>{MODE_HINT[mode]}</span>
          </li>
        {/each}
      </ul>

      <p class="eyebrow mono second">slash commands <span class="faint">· a repository can add its own in .agents/commands or .claude/commands</span></p>
      <ul class="cmds">
        {#each COMMANDS as command (command.name)}
          <li>
            <span class="mono name">/{command.name}</span>
            <span class="hint-text">{command.hint}</span>
          </li>
        {/each}
      </ul>
    </div>
  </div>
</section>

<style>
  .veil { position: fixed; inset: 0; background: rgba(0, 0, 0, .55); z-index: 60; }
  .sheet {
    position: fixed; z-index: 61; top: 50%; left: 50%; transform: translate(-50%, -50%);
    width: min(760px, calc(100vw - 32px)); max-height: calc(100dvh - 64px); overflow-y: auto;
    background: var(--panel); border: 1px solid var(--line-strong); border-radius: 12px; padding: 20px 22px;
  }
  header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
  h2 { font-size: 18px; font-weight: 600; }
  .close { font-size: 10.5px; color: var(--ink-faint); border: 1px solid var(--line); border-radius: 5px; padding: 3px 8px; }
  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 26px; }
  .eyebrow { font-size: 9.5px; letter-spacing: .16em; text-transform: uppercase; color: var(--accent); margin-bottom: 10px; }
  .eyebrow.second { margin-top: 22px; }
  .keys { display: grid; gap: 8px; }
  .keys li { display: flex; gap: 10px; align-items: baseline; font-size: 12.5px; color: var(--ink-soft); }
  kbd { font-size: 10.5px; min-width: 88px; color: var(--ink); border: 1px solid var(--line); border-radius: 5px; padding: 2px 6px; background: var(--panel-2); }
  .cmds { display: grid; gap: 6px; }
  .cmds li { display: flex; gap: 10px; font-size: 12px; }
  .name { color: var(--accent); min-width: 84px; font-size: 11.5px; }
  .hint-text { color: var(--ink-soft); }
  @media (max-width: 700px) { .cols { grid-template-columns: 1fr; } }
</style>
