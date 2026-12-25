<script lang="ts">
  import { settings } from '../../lib/settings.svelte';

  let model = $state('');
  let baseUrl = $state('');
  let apiKey = $state('');
  let nativeTools = $state(false);
  let busy = $state(false);

  $effect(() => {
    model = settings.llm.model ?? '';
    baseUrl = settings.llm.base_url ?? '';
    nativeTools = settings.llm.native_tool_calling ?? false;
  });

  const save = async () => {
    busy = true;
    try {
      await settings.saveLlm({
        model: model.trim(),
        base_url: baseUrl.trim() || null,
        native_tool_calling: nativeTools,
        ...(apiKey.trim() ? { api_key: apiKey.trim() } : {})
      });
      apiKey = '';
    } finally {
      busy = false;
    }
  };
</script>

<label>
  <span class="eyebrow">model id</span>
  <input class="field" bind:value={model} placeholder="text-completion-openai/deepseek-v4-flash" />
</label>

<label>
  <span class="eyebrow">base url</span>
  <input class="field" bind:value={baseUrl} placeholder="https://llm-proxy.app.all-hands.dev/v1" />
</label>

<label>
  <span class="eyebrow">api key</span>
  <input class="field" type="password" bind:value={apiKey} placeholder="unchanged" autocomplete="off" />
  <span class="hint mono">left blank, the stored key stays</span>
</label>

<label class="check">
  <input type="checkbox" bind:checked={nativeTools} />
  <span>native tool calling</span>
</label>
<p class="hint mono">off — tools travel in the prompt, which completions-only endpoints need</p>

<button class="primary" onclick={save} disabled={busy}>{busy ? 'saving…' : 'save model'}</button>

<style>
  label { display: flex; flex-direction: column; gap: 7px; margin-bottom: 16px; }
  .check { flex-direction: row; align-items: center; gap: 9px; font-size: 13.5px; margin-bottom: 4px; }
  .check input { accent-color: var(--accent); width: 15px; height: 15px; }
  .hint { font-size: 10.5px; color: var(--ink-faint); margin: 0 0 14px; }
</style>
