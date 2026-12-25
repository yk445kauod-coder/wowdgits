<script lang="ts">
  let { size = 34 }: { size?: number } = $props();
</script>

<img
  class="mark"
  src="/brand/eagle-96.png"
  width={size}
  height={size}
  alt="Hairless"
  decoding="async"
  draggable="false"
/>

<style>
  .mark {
    display: block;
    object-fit: contain;
    flex: none;
    -webkit-user-drag: none;
  }
</style>
