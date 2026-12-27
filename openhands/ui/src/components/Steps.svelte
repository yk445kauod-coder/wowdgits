<script lang="ts">
  import { clock, oneLine } from '../lib/format';
  import type { Row } from '../lib/types';

  let { rows }: { rows: Extract<Row, { type: 'tool' }>[] } = $props();
  let open = $state(false);

  const count = (name: string) => rows.filter((row) => row.name.toLowerCase() === name.toLowerCase()).length;
  const tally = $derived.by(() => {
    const seen = new Map<string, number>();
    for (const row of rows) seen.set(row.name, (seen.get(row.name) ?? 0) + 1);
    return [...seen.entries()]
      .map(([name, n]) => (n > 1 ? `${name.toLowerCase()} ×${n}` : name.toLowerCase()))
      .join(' · ');
  });

  const seconds = $derived.by(() => {
    const start = rows[0]?.at ? +new Date(rows[0].at) : 0;
    const end = rows[rows.length - 1]?.endedAt ? +new Date(rows[rows.length - 1].endedAt!) : 0;
    if (!start || !end || end < start) return '';
    const total = (end - start) / 1000;
    return total < 60 ? `${total.toFixed(1)}s` : `${Math.floor(total / 60)}m ${Math.round(total % 60)}s`;
  });

  const failed = $derived(rows.filter((row) => row.ok === false));
  const running = $derived(rows.filter((row) => row.ok === null));
  // a failure is the one thing the reader must not have to hunt for
  const bad = $derived(failed[0]);

  const clip = (text: string, max = 1600) => (text.length > max ? `${text.slice(0, max)}\n…` : text);
</script>

<section class="steps">
  <button class="head" class:bad={!!bad} onclick={() => (open = !open)} aria-expanded={open}>
    <span class="gear" class:spin={running.length > 0}>⚙</span>
    <span class="sum mono">
      {rows.length} step{rows.length === 1 ? '' : 's'} · {tally}{seconds ? ` · ${seconds}` : ''}
    </span>
    {#if bad}<span class="flag mono">failed</span>{/if}
    <span class="chev">{open ? '▾' : '▸'}</span>
  </button>

  {#if bad && !open}
    <div class="peek">
      <div class="line">
        <span class="nm mono">{bad.name.toLowerCase()}</span>
        <span class="dt mono">{oneLine(bad.summary || bad.detail || '—', 110)}</span>
        <span class="at mono faint">{clock(bad.at)}</span>
      </div>
      {#if bad.output}<pre class="out mono bad">{clip(bad.output, 900)}</pre>{/if}
    </div>
  {/if}

  {#if open}
    <ol class="list">
      {#each rows as row (row.key ?? row.id)}
        <li class="item" class:bad={row.ok === false}>
          <div class="line">
            <span class="nm mono">{row.name.toLowerCase()}</span>
            <span class="dt mono">{oneLine(row.summary || row.detail || '—', 110)}</span>
            <span class="at mono faint">{clock(row.at)}</span>
          </div>
          {#if row.summary && row.detail && row.detail !== row.summary}
            <p class="cmd mono">{oneLine(row.detail, 160)}</p>
          {/if}
          {#if row.output}
            <pre class="out mono" class:bad={row.ok === false}>{clip(row.output)}</pre>
          {:else if row.ok === null}
            <p class="out pending mono">running…</p>
          {/if}
        </li>
      {/each}
    </ol>
  {/if}
</section>

<style>
  .steps { margin: 4px 0 14px 2px; }
  .head {
    display: flex; align-items: center; gap: 9px; width: 100%;
    padding: 6px 2px; text-align: left; color: var(--ink-soft);
  }
  .head:hover .sum { color: var(--ink); }
  .head:hover .chev { color: var(--ink); }
  .gear { font-size: 11px; color: var(--accent); }
  .gear.spin { animation: turn 2.4s linear infinite; }
  @keyframes turn { to { transform: rotate(360deg); } }
  .sum { font-size: 11.5px; letter-spacing: 0.02em; color: var(--ink-faint); }
  .head.bad .sum { color: var(--danger); }
  .flag { font-size: 9.5px; text-transform: uppercase; letter-spacing: 0.1em; color: var(--danger); border: 1px solid var(--danger); border-radius: 4px; padding: 1px 5px; }
  .chev { font-size: 9px; color: var(--ink-faint); }

  .peek, .item {
    margin: 2px 0 0 4px; padding: 7px 0 7px 12px; border-left: 1px solid var(--line);
  }
  .item + .item { border-top: 1px solid transparent; }
  .list { margin: 2px 0 0; padding: 0; list-style: none; }
  .line { display: flex; align-items: baseline; gap: 9px; }
  .nm { font-size: 10px; text-transform: uppercase; letter-spacing: 0.1em; color: var(--cream); min-width: 74px; }
  .dt { font-size: 11.5px; color: var(--ink-soft); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }
  .at { font-size: 10px; }
  .out {
    margin: 6px 0 0; font-size: 11.5px; line-height: 1.6; color: var(--ink-soft);
    white-space: pre-wrap; word-break: break-word; max-height: 240px; overflow: auto;
  }
  .out.bad { color: var(--danger); }
  .out.pending { color: var(--beak); font-size: 10.5px; }
  .cmd { margin: 2px 0 0; font-size: 11px; color: var(--ink-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style>
