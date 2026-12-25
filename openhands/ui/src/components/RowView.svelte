<script lang="ts">
  import { clock, oneLine } from '../lib/format';
  import type { Row } from '../lib/types';

  let { row }: { row: Row } = $props();
  let open = $state(false);
  let full = $state(false);
</script>

{#if row.type === 'prompt'}
  <article class="prompt">
    <div class="who eyebrow">you {#if row.at}<span class="faint">· {clock(row.at)}</span>{/if}</div>
    <p class="serif">{row.text}</p>
  </article>
{:else if row.type === 'say'}
  <article class="say">
    <div class="who eyebrow">agent {#if row.at}<span class="faint">· {clock(row.at)}</span>{/if}</div>
    <div class="body">{row.text}</div>
  </article>
{:else if row.type === 'tool'}
  <article class="tool">
    <button class="head" onclick={() => (open = !open)} aria-expanded={open}>
      <span class="chev" class:open>{open ? '▾' : '▸'}</span>
      <span class="name mono">{row.name.toLowerCase() === 'finish' ? 'done' : row.name.toLowerCase()}</span>
      <span class="detail mono">{oneLine(row.detail || '—', 96)}</span>
      <span class="at mono faint">{clock(row.at)}</span>
    </button>
    {#if open}
      <pre class="payload mono">{row.body}</pre>
    {/if}
  </article>
{:else if row.type === 'output'}
  <article class="output" class:bad={row.ok === false}>
    <pre class="mono clipped" class:open={full}>{row.text}</pre>
    {#if row.text.length > 420}
      <button class="more mono" onclick={() => (full = !full)}>{full ? 'collapse' : 'show all'}</button>
    {/if}
  </article>
{:else if row.type === 'note'}
  <p class="note mono">{oneLine(row.text, 160)}</p>
{:else}
  <details class="raw">
    <summary class="mono">{row.type === 'raw' ? row.label : row.type}</summary>
    <pre class="mono">{row.type === 'raw' ? row.body : ''}</pre>
  </details>
{/if}

<style>
  article { margin: 0 0 2px; }
  .who { margin-bottom: 6px; }

  .prompt {
    background: var(--surface);
    border: 1px solid var(--line);
    border-left: 2px solid var(--primary);
    border-radius: 8px;
    padding: 16px 20px 18px;
    margin: 26px 0 18px;
  }
  .prompt p { margin: 0; font-size: 20px; line-height: 1.4; font-weight: 500; letter-spacing: -0.01em; }

  .say { padding: 2px 0 10px 20px; border-left: 1px solid var(--line); margin-left: 2px; }
  .say .body { white-space: pre-wrap; color: var(--ink); font-size: 15px; line-height: 1.7; }

  .tool { margin: 4px 0 4px 20px; }
  .head {
    display: flex; align-items: center; gap: 10px; width: 100%;
    padding: 7px 10px; border: 1px solid var(--line); border-radius: 6px;
    background: var(--surface); text-align: left;
  }
  .head:hover { border-color: var(--line-strong); }
  .chev { color: var(--primary); font-size: 10px; width: 10px; }
  .name { font-size: 11.5px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink); font-weight: 700; }
  .detail { font-size: 12px; color: var(--ink-soft); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }
  .at { font-size: 11px; }
  .payload {
    margin: 0; padding: 12px 14px; border: 1px solid var(--line); border-top: none;
    border-radius: 0 0 6px 6px; background: #fbfaf6; font-size: 12px; color: var(--ink-soft);
    max-height: 300px; overflow: auto; white-space: pre-wrap;
  }

  .output { margin: 0 0 12px 20px; padding-left: 11px; border-left: 1px solid var(--line); }
  .output.bad { border-left-color: var(--danger); }
  .output pre {
    margin: 0; font-size: 12.5px; line-height: 1.6; color: var(--ink-soft);
    white-space: pre-wrap; word-break: break-word;
  }
  .output pre.clipped:not(.open) {
    max-height: 168px;
    overflow: hidden;
    mask-image: linear-gradient(#000 62%, transparent);
  }
  .output.bad pre { color: var(--danger); }
  .more { font-size: 11px; color: var(--primary); margin-top: 4px; }

  .note { font-size: 11.5px; color: var(--ink-faint); margin: 0 0 10px 20px; }

  .raw { margin: 4px 0 10px 20px; font-size: 11.5px; color: var(--ink-faint); }
  .raw summary { cursor: pointer; }
  .raw pre { white-space: pre-wrap; font-size: 11px; color: var(--ink-soft); }
</style>
