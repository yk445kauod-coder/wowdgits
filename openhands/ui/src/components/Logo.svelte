<script lang="ts">
  let { size = 30 }: { size?: number } = $props();

  // pixel map: W white, w light, s shadow, o eye, y beak, k beak shade
  const MAP = [
    '....WWWWWWWW....',
    '..WWWWWWWWWWWW..',
    '..WWWWWWWWWWWWW.',
    '.sWWWWWWWWWooWWW',
    '.sWWWWWWWWooWoWW',
    '.ssWWWWWWWWooWW.',
    '.sWWWWWWWWWWWWyy',
    '..sWWWWWWWWyyyky',
    '..ssWWWWWWyyyky.',
    '...sWWWWWyyyky..',
    '...ssWWWyyyyy...',
    '....ssWWyyyy....',
    '....ssswWWW.....',
    '.....ssswWW.....',
    '......ssss......',
    '................'
  ];
  const COLORS: Record<string, string> = {
    W: '#f5ede0', w: '#d9d1c1', s: '#a89e8b', o: '#e2521f', y: '#f2b233', k: '#c98a1e'
  };
</script>

<svg viewBox="0 0 16 16" width={size} height={size} shape-rendering="crispEdges" role="img" aria-label="Hairless">
  {#each MAP as line, y}
    {#each [...line] as cell, x}
      {#if COLORS[cell]}
        <rect x={x} y={y} width="1" height="1" fill={COLORS[cell]} />
      {/if}
    {/each}
  {/each}
</svg>

<style>
  svg { display: block; }
</style>
