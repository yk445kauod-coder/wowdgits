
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

## Hairless batch 2 (2026-12-25/27)
- `!cmd` in the composer runs in the sandbox via `/api/workspace/<id>/bash`;
  proxy now defaults cwd to `/workspace` (agent workspace; sandbox root is
  `/tmp/openhands-sandboxes/<id>`). Shell rows live in localStorage
  `harness.shell.<id>` and merge into `rows` via `#compose`.
- Project slash commands come from `.agents/commands/*.md` and
  `.claude/commands/*.md` (also inside `/workspace/<repo>`), read with one
  python heredoc bash call; `$ARGUMENTS` is substituted on submit.
- `@path` mentions complete from `find /workspace -maxdepth 4`.
- Plan approve button: needs `row.mode === 'plan'` (prompt rows carry `mode`)
  and a say matching `looksLikePlan` (starts with 1./##/Plan or has "1. ").
- `window.hairless` is the store handle for puppeteer checks.
- Tab labels are CSS-uppercased: match `innerText.trim().toLowerCase()`.

## Bad Gateway after a quiet spell (2026-12-27)
- Symptom: public host 502, `supervise.sh status` says stopped, no `stack exited`
  lines in `logs/stack.log` -> the platform recycled the whole sandbox (all PIDs
  gone, boot.log shows no invocations). Fix: `./supervise.sh start`; the site is
  back in ~15s and old runs show MISSING (expected).
- `supervise.sh` keep-warm now pings every 60s (`OH_KEEPWARM_SECONDS`) incl. the
  public `work-1-...` host; RUNTIME_URL env is `https://<id>.prod-runtime...`.
- `smoke.py` is the fastest end-to-end proof after a restart (creates a run,
  waits for SMOKE-OK).
