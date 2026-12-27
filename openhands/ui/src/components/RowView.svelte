<script lang="ts">
  import { clock, oneLine, tidy } from '../lib/format';
  import { markdown } from '../lib/markdown';
  import type { Row } from '../lib/types';

  let { row }: { row: Row } = $props();
  let open = $state(false);
  let full = $state(false);

  const said = $derived(row.type === 'say' ? tidy(String(row.text ?? '')) : { text: '', stripped: false });
  const tool = $derived(row.type === 'tool' ? String(row.name ?? 'tool') : '');
  const label = $derived(tool.toLowerCase() === 'finish' ? 'done' : tool);
</script>

{#if row.type === 'prompt'}
  <article class="prompt">
    <div class="who mono">{row.type === 'prompt' && row.shell ? 'shell' : 'you'} {#if row.at}<span class="faint">· {clock(row.at)}</span>{/if}</div>
    <div class="prose" dir="auto">{@html markdown(String(row.text ?? ''))}</div>
  </article>
{:else if row.type === 'say'}
  <article class="say">
    <div class="mark" aria-hidden="true">H</div>
    <div class="speech">
      <div class="who mono">hairless {#if row.at}<span class="faint">· {clock(row.at)}</span>{/if}</div>
      {#if said.text}
        <div class="prose" dir="auto">{@html markdown(said.text)}</div>
      {/if}
      {#if said.stripped}
        <p class="mangled mono">
          {said.text ? 'tool call written as text — hidden' : 'the model wrote its tool call as text; nothing to show'}
        </p>
      {/if}
    </div>
  </article>
{:else if row.type === 'tool'}
  <article class="tool">
    <button class="head" onclick={() => (open = !open)} aria-expanded={open}>
      <span class="chev" class:open>{open ? '▾' : '▸'}</span>
      <span class="name mono">{label}</span>
      <span class="detail mono">{oneLine(row.detail || '—', 96)}</span>
      <span class="at mono faint">{clock(row.at)}</span>
    </button>
    {#if open}
      <pre class="payload mono scroll">{row.body}</pre>
    {/if}
  </article>
{:else if row.type === 'output'}
  <article class="output" class:bad={row.ok === false}>
    <pre class="mono clipped" class:open={full} dir="auto">{row.text}</pre>
    {#if (row.text ?? '').length > 420}
      <button class="more mono" onclick={() => (full = !full)}>{full ? 'collapse' : 'show all'}</button>
    {/if}
  </article>
{:else if row.type === 'note'}
  <p class="note mono">{oneLine(row.text, 160)}</p>
{:else}
  <details class="raw">
    <summary class="mono">{row.label}</summary>
    <pre class="mono">{row.body}</pre>
  </details>
{/if}

<style>
  article { margin: 0 0 2px; }
  .who { margin-bottom: 6px; font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink-faint); }

  .prompt {
    background: var(--panel);
    border: 1px solid var(--line);
    border-left: 2px solid var(--accent);
    border-radius: 8px;
    padding: 15px 18px 17px;
    margin: 22px 0 18px;
  }
  .prompt p { margin: 0; font-size: 18.5px; line-height: 1.45; font-weight: 600; letter-spacing: -0.015em; color: var(--cream); }

  .say { display: flex; gap: 12px; margin: 20px 0 8px; }
  .mark {
    flex: none; width: 26px; height: 26px; border-radius: 7px; margin-top: 1px;
    display: grid; place-items: center; font-size: 12px; font-weight: 800;
    background: var(--accent); color: #1a0a03;
  }
  .speech { min-width: 0; flex: 1; }
  .speech .prose { font-size: 15.5px; line-height: 1.68; color: var(--ink); }
  .speech .prose :global(p) { margin: 0 0 10px; }
  .speech .prose :global(p:last-child) { margin-bottom: 0; }
  .mangled { margin: 6px 0 0; font-size: 10.5px; color: var(--beak); }

  .tool { margin: 6px 0 4px 18px; }
  .head {
    display: flex; align-items: center; gap: 10px; width: 100%;
    padding: 7px 10px; border: 1px solid var(--line); border-radius: 6px;
    background: var(--panel); text-align: left;
  }
  .head:hover { border-color: var(--line-strong); background: var(--panel-2); }
  .chev { color: var(--accent); font-size: 10px; width: 10px; }
  .name { font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.11em; color: var(--cream); font-weight: 700; }
  .detail { font-size: 12px; color: var(--ink-soft); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }
  .at { font-size: 10.5px; }

  .payload {
    margin: 0; padding: 12px 14px; border: 1px solid var(--line); border-top: none;
    border-radius: 0 0 6px 6px; background: #0b0b10; font-size: 11.5px; color: var(--ink-soft);
    max-height: 300px; overflow: auto; white-space: pre-wrap;
  }

  .output { margin: 0 0 12px 18px; padding-left: 11px; border-left: 1px solid var(--line); }
  .output pre { margin: 0; font-size: 12px; line-height: 1.62; color: var(--ink-soft); white-space: pre-wrap; word-break: break-word; }
  .output.bad { border-left-color: var(--danger); }
  .output.bad pre { color: var(--danger); }
  .output pre.clipped:not(.open) {
    max-height: 168px; overflow: hidden;
    mask-image: linear-gradient(#000 58%, transparent);
  }
  .more { font-size: 10.5px; color: var(--accent); margin-top: 5px; letter-spacing: 0.04em; }
  .more:hover { text-decoration: underline; }

  .note { margin: 6px 0 6px 18px; font-size: 11px; color: var(--ink-faint); border-left: 1px solid var(--line); padding-left: 10px; }

  .raw { margin: 8px 0 8px 18px; }
  .raw summary { font-size: 11px; color: var(--ink-faint); cursor: pointer; }
  .raw pre { margin: 6px 0 0; padding: 10px; background: #0b0b10; border: 1px solid var(--line); border-radius: 6px; font-size: 11.5px; color: var(--ink-soft); overflow-x: auto; }
</style>
