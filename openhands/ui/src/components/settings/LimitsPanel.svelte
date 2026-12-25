<script lang="ts">
  import { settings } from '../../lib/settings.svelte';

  let budget = $state('');
  let gitName = $state('');
  let gitEmail = $state('');
  let busy = $state(false);

  $effect(() => {
    budget = settings.scalars.max_budget_per_task == null ? '' : String(settings.scalars.max_budget_per_task);
    gitName = settings.scalars.git_user_name ?? '';
    gitEmail = settings.scalars.git_user_email ?? '';
  });

  const save = async () => {
    busy = true;
    try {
      const parsed = budget.trim() === '' ? null : Number(budget);
      await settings.saveLimits({
        max_budget_per_task: Number.isFinite(parsed as number) ? parsed : null,
        git_user_name: gitName.trim() || null,
        git_user_email: gitEmail.trim() || null
      });
    } finally {
      busy = false;
    }
  };
</script>

<label>
  <span class="eyebrow">max budget per task</span>
  <div class="money">
    <span class="sigil mono">$</span>
    <input class="field" bind:value={budget} placeholder="no limit" inputmode="decimal" />
  </div>
  <span class="hint mono">empty means uncapped; the run stops when the budget is spent</span>
</label>

<label>
  <span class="eyebrow">git author name</span>
  <input class="field" bind:value={gitName} placeholder="the name commits carry" />
</label>

<label>
  <span class="eyebrow">git author email</span>
  <input class="field" bind:value={gitEmail} placeholder="you@example.com" />
</label>

<button class="primary" onclick={save} disabled={busy}>{busy ? 'saving…' : 'save limits'}</button>

<style>
  label { display: flex; flex-direction: column; gap: 7px; margin-bottom: 18px; }
  .money { display: flex; align-items: center; gap: 8px; }
  .sigil { color: var(--ink-faint); font-size: 13px; }
  .hint { font-size: 10.5px; color: var(--ink-faint); }
</style>
