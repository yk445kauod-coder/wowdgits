<script lang="ts">
  import { onMount } from 'svelte';
  import { harness } from '../lib/harness.svelte';

  let { size = 32, idle = false }: { size?: number; idle?: boolean } = $props();

  // the orb's own vocabulary for what the harness is doing
  const orbState = $derived.by(() => {
    if (idle) return 'idle';
    if (harness.link === 'connecting') return 'connecting';
    const last = harness.rows[harness.rows.length - 1];
    if (!last) return 'working';
    if (last.type === 'say') return 'responding';
    if (last.type === 'tool') return /search|find|grep|list|glob/i.test(last.name) ? 'searching' : 'working';
    return 'solving';
  });

  const label = $derived(
    orbState === 'searching' ? 'searching' : orbState === 'responding' ? 'writing' : orbState === 'connecting' ? 'connecting' : 'thinking'
  );

  let host = $state() as HTMLDivElement | undefined;
  let orb: { setState?: (next: string) => void; destroy?: () => void } | null = null;
  let failed = $state(false);

  onMount(() => {
    let live = true;
    // lazy: the orb is 66 kB of canvas code nobody needs until work starts
    void import('../lib/vendor/thinking-orb.js')
      .then((mod) => {
        if (!live || !host) return;
        orb = new mod.ThinkingOrb(host, {
          state: orbState,
          variant: 'classic',
          size: [32, 64, 96, 128].includes(size) ? size : 32,
          theme: 'dark',
          speed: 1.1,
          ariaLabel: `agent ${label}`
        });
      })
      .catch(() => (failed = true));
    return () => {
      live = false;
      orb?.destroy?.();
      orb = null;
    };
  });

  $effect(() => {
    orb?.setState?.(orbState);
  });
</script>

<div class="think" style="--s:{size}px">
  <div class="slot" bind:this={host} aria-hidden="true"></div>
  {#if failed}
    <span class="fallback" aria-hidden="true"></span>
  {/if}
  <span class="shimmer mono">{idle ? 'ready' : label}</span>
</div>

<style>
  .think { display: inline-flex; align-items: center; gap: 9px; }
  .slot { width: var(--s); height: var(--s); display: grid; place-items: center; }
  .slot :global(canvas) { width: var(--s); height: var(--s); display: block; }
  .fallback {
    width: 9px; height: 9px; border-radius: 50%; background: var(--accent);
    animation: pulse 1.1s ease-in-out infinite;
  }
  @keyframes pulse { 0%, 100% { opacity: .35; transform: scale(.8); } 50% { opacity: 1; transform: scale(1); } }
  .shimmer {
    font-size: 10.5px; letter-spacing: 0.14em; text-transform: uppercase;
    background: linear-gradient(90deg, var(--ink-faint) 20%, var(--cream) 42%, var(--ink-faint) 64%);
    background-size: 260% 100%;
    -webkit-background-clip: text; background-clip: text; color: transparent;
    animation: sweep 2.1s linear infinite;
  }
  @keyframes sweep { from { background-position: 180% 0; } to { background-position: -80% 0; } }
  @media (prefers-reduced-motion: reduce) {
    .shimmer { animation: none; color: var(--ink-faint); background: none; -webkit-text-fill-color: currentColor; }
  }
</style>
