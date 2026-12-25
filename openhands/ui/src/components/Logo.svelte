<script lang="ts">
  // the shipped OpenHands mark, copied from the vendor tree — never redrawn
  let { size = 30 }: { size?: number } = $props();
  const src = `${import.meta.env.BASE_URL}openhands-logo.svg`;
</script>

<img {src} alt="OpenHands" width={size} height={size} class="mark" />

<style>
  .mark { display: block; object-fit: contain; }
</style>
