<script lang="ts">
  import { harness } from '../lib/harness.svelte';

  let model = $state('');
  let baseUrl = $state('');
  let apiKey = $state('');
  let nativeTools = $state(false);
  let note = $state('');
  let busy = $state(false);

  $effect(() => {
    if (!harness.settingsOpen) return;
    model = harness.llm.model ?? '';
    baseUrl = harness.llm.base_url ?? '';
    nativeTools = harness.llm.native_tool_calling ?? false;
    apiKey = '';
    note = '';
  });

  const save = async () => {
    busy = true;
    note = '';
    try {
      await harness.saveLlm({
        model: model.trim(),
        base_url: baseUrl.trim() || null,
        native_tool_calling: nativeTools,
        ...(apiKey.trim() ? { api_key: apiKey.trim() } : {})
      });
      note = 'saved — it applies to the next run';
      apiKey = '';
    } catch (err) {
      note = err instanceof Error ? err.message : String(err);
    } finally {
      busy = false;
    }
  };
</script>

{#if harness.settingsOpen}
  <div class="veil" role="presentation" onclick={() => (harness.settingsOpen = false)}>
    <aside class="drawer" role="dialog" aria-modal="true" aria-label="Model settings" onclick={(e) => e.stopPropagation()}>
      <header>
        <span class="eyebrow">model</span>
        <button class="close" onclick={() => (harness.settingsOpen = false)} aria-label="Close">✕</button>
      </header>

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
        <input class="field" type="password" bind:value={apiKey} placeholder={harness.llm.api_key === null ? 'unchanged' : 'unchanged'} />
        <span class="hint mono">left blank, the stored key stays</span>
      </label>

      <label class="check">
        <input type="checkbox" bind:checked={nativeTools} />
        <span>native tool calling</span>
      </label>
      <p class="hint mono">off = tools travel in the prompt; needed for completions-only endpoints</p>

      <button class="save" onclick={save} disabled={busy}>{busy ? 'saving…' : 'save'}</button>
      {#if note}<p class="note mono">{note}</p>{/if}

      <footer>
        <a class="mono" href="/legacy/settings" target="_blank" rel="noreferrer">full settings in the legacy ui ↗</a>
      </footer>
    </aside>
  </div>
{/if}

<style>
  .veil { position: fixed; inset: 0; background: rgba(4, 4, 6, 0.6); display: flex; justify-content: flex-end; z-index: 50; }
  .drawer {
    width: min(420px, 94vw); height: 100%; background: var(--panel); border-left: 1px solid var(--line);
    padding: 20px 22px; display: flex; flex-direction: column; gap: 16px; overflow-y: auto;
  }
  header { display: flex; align-items: center; justify-content: space-between; }
  .close { color: var(--ink-faint); font-size: 13px; }
  .close:hover { color: var(--ink); }
  label { display: flex; flex-direction: column; gap: 7px; }
  .check { flex-direction: row; align-items: center; gap: 9px; font-size: 13.5px; }
  .check input { accent-color: var(--accent); width: 15px; height: 15px; }
  .hint { font-size: 10.5px; color: var(--ink-faint); }
  .save {
    height: 40px; border-radius: 7px; background: var(--accent); color: #1a0a03;
    font-weight: 700; letter-spacing: 0.02em;
  }
  .save:disabled { opacity: .5; }
  .note { font-size: 11.5px; color: var(--ink-soft); }
  footer { margin-top: auto; border-top: 1px solid var(--line); padding-top: 12px; }
  footer a { font-size: 10.5px; color: var(--ink-faint); text-decoration: none; }
  footer a:hover { color: var(--accent); }
</style>
