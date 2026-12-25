<script lang="ts">
  let { size = 30 }: { size?: number } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Hairless" class="mark">
  <rect x="1" y="1" width="46" height="46" rx="12" fill="var(--logo-tile)" stroke="var(--line-strong)" stroke-width="2" />
  <path d="M15 13.5v21M33 13.5v21" stroke="var(--cream)" stroke-width="5.4" stroke-linecap="round" />
  <path d="M15 24h18" stroke="var(--accent)" stroke-width="5.4" stroke-linecap="round" />
</svg>

<style>
  .mark { display: block; }
</style>
