
## Hairless harness (2026-12-25)
- `proxy.py` proxied sandbox calls (e.g. `POST /api/conversations/<id>/interrupt`)
  need the `X-Session-API-Key` header from `_session_keys()` or they 401 and
  stop never works. Fixed in `_proxy`.
- Modes ask/plan/auto are prompt preambles `[mode: x]`; `harness.#readMode`
  recovers the run's mode from its prompts on open.
- New UI: `lib/commands.ts` (23 slash commands), `lib/artifacts.ts` +
  `components/Artifacts.svelte` (plan/steps/files/failures), `Shortcuts.svelte`,
  `lib/ui.svelte.ts`. Task tracker list is `TaskTrackerAction.task_list`.
- Verified e2e with puppeteer: create run, stop -> paused, message -> resumes,
  artifacts show FileEditorAction path from action body JSON.
- Commit `a62c645`; public host `https://work-1-rhgbjllryhisvrsc...`.
