<script lang="ts">
  import { onMount } from 'svelte';
  import { harness } from '../lib/harness.svelte';
  import { settings } from '../lib/settings.svelte';
  import { ui } from '../lib/ui.svelte';
  import { COMMANDS, MODE_HINT, MODE_LABEL, suggestCommands, type Command } from '../lib/commands';

  let { focusToken = 0 }: { focusToken?: number } = $props();

  const lastRepo = () =>
    harness.conversations.find((conversation) => conversation.selected_repository)?.selected_repository ?? '';
  let text = $state('');
  let repo = $state('');
  let branch = $state('');
  let field = $state<HTMLTextAreaElement | null>(null);
  let picked = $state(0);
  let extra = $state<Command[]>([]);
  let files = $state<string[]>([]);
  let mentionPicked = $state(0);
  let mentionOff = $state(false);
  const menu = $derived(suggestCommands(text, extra));

  // @path completes from the files in the sandbox workspace
  const mention = $derived.by(() => {
    if (mentionOff) return null;
    const found = text.match(/(?:^|\s)@([\w./-]*)$/);
    if (!found) return null;
    const word = found[1].toLowerCase();
    return {
      start: text.length - found[1].length - 1,
      items: files.filter((file) => file.toLowerCase().includes(word)).slice(0, 8)
    };
  });
  const mentions = $derived(mention?.items ?? []);
  const mentionTop = $derived(mentions.length ? Math.min(mentionPicked, mentions.length - 1) : 0);

  const pickMention = (index: number) => {
    if (!mention || !mentions[index]) return;
    text = `${text.slice(0, mention.start)}@${mentions[index]} `;
    mentionPicked = 0;
    queueMicrotask(() => {
      grow();
      field?.focus();
      field?.setSelectionRange(text.length, text.length);
    });
  };

  // a repository can ship its own slash commands; read them when a run opens
  $effect(() => {
    const id = harness.activeId;
    const dead = harness.dead;
    if (!id || dead) {
      extra = [];
      return;
    }
    let off = false;
    void harness.customCommands().then((found) => {
      if (!off) extra = found;
    });
    void harness.workspaceFiles().then((found) => {
      if (!off) files = found;
    });
    return () => {
      off = true;
    };
  });

  const expand = (command: Command, args: string): string => {
    const body = command.text ?? '';
    if (!args) return body;
    return /\$ARGUMENTS/.test(body) ? body.replace(/\$ARGUMENTS/g, args) : `${body}\n\n${args}`;
  };

  // `/name args` for a command that carries a prompt becomes that prompt
  const resolve = (value: string): string => {
    if (!value.startsWith('/')) return value;
    const [word, ...rest] = value.split(/\s+/);
    const name = word.slice(1).toLowerCase();
    const args = rest.join(' ').trim();
    const command =
      extra.find((item) => item.custom && item.name === name) ??
      COMMANDS.find((item) => item.name === name && item.text);
    return command ? expand(command, args) : value;
  };
  const top = $derived(menu.length ? Math.min(picked, menu.length - 1) : 0);

  // a write to state from an effect froze this component's template effects,
  // so the composer kept the pre-boot view; derive the default instead
  const fallback = $derived(lastRepo());

  // the composer kept painting the pre-boot view when it relied on harness
  // state directly, so mirror what it needs into local state on a tick
  let active = $state(false);
  let running = $state(false);
  let dead = $state(false);
  const pull = () => {
    active = Boolean(harness.activeId);
    running = harness.running;
    dead = harness.dead;
  };
  onMount(() => {
    pull();
    const timer = setInterval(pull, 800);
    return () => clearInterval(timer);
  });

  $effect(() => {
    if (focusToken) field?.focus();
  });

  // picking a repository in the rail starts a draft already pointed at it
  $effect(() => {
    if (harness.draftRepo) repo = harness.draftRepo;
  });

  // "continue from here" writes the handoff into the box, ready to edit
  $effect(() => {
    if (!harness.draftPrompt) return;
    text = harness.draftPrompt;
    harness.draftPrompt = '';
    queueMicrotask(() => {
      grow();
      field?.focus();
    });
  });

  const grow = () => {
    if (!field) return;
    field.style.height = 'auto';
    field.style.height = `${Math.min(field.scrollHeight, 220)}px`;
  };

  const runCommand = (command: Command) => {
    text = '';
    if (command.mode) harness.setMode(command.mode);
    if (command.text) {
      const args = command.custom ? text.slice(1 + command.name.length).trim() : '';
      text = expand(command, args);
      queueMicrotask(() => {
        grow();
        field?.focus();
        field?.setSelectionRange(text.length, text.length);
      });
      return;
    }
    switch (command.action) {
      case 'new':
        harness.startDraft(harness.active?.selected_repository ?? '');
        break;
      case 'stop':
        void harness.stop();
        break;
      case 'undo':
        void harness.undoLast();
        break;
      case 'runs':
        ui.runs = true;
        break;
      case 'keys':
        ui.keys = true;
        break;
      case 'model':
        void settings.show('model');
        break;
      case 'skills':
        void settings.show('skills');
        break;
      case 'diff':
        harness.diffOpen = true;
        void harness.loadDiff();
        break;
      case 'files':
      case 'term':
      case 'apps':
      case 'plan':
      case 'facts':
        harness.panel = command.action === 'facts' ? 'run' : 'plan';
        break;
      default:
        break;
    }
  };

  const submit = async () => {
    const value = text.trim();
    if (!value || harness.busy || harness.dead) return;
    // an action is waiting on you: approve or reject it before adding more
    if (harness.waiting) return;
    if (value.startsWith('!')) {
      text = '';
      queueMicrotask(grow);
      await harness.shell(value.slice(1).trim());
      return;
    }
    const prompt = resolve(value);
    text = '';
    queueMicrotask(grow);
    const fresh = !harness.active;
    if (harness.active) await harness.send(prompt);
    else await harness.create(prompt, repo.trim() || undefined, branch.trim() || undefined);
    if (fresh) repo = '';
  };

  const keydown = (event: KeyboardEvent) => {
    if (mentions.length && !menu.length) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        mentionPicked = (mentionTop + 1) % mentions.length;
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        mentionPicked = (mentionTop - 1 + mentions.length) % mentions.length;
        return;
      }
      if (event.key === 'Tab' || (event.key === 'Enter' && !event.shiftKey)) {
        event.preventDefault();
        pickMention(mentionTop);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        mentionOff = true;
        return;
      }
    }
    if (menu.length) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        picked = (top + 1) % menu.length;
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        picked = (top - 1 + menu.length) % menu.length;
        return;
      }
      if (event.key === 'Tab' || (event.key === 'Enter' && !event.shiftKey)) {
        event.preventDefault();
        runCommand(menu[top]);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        text = '';
        return;
      }
    }
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void submit();
    }
  };
</script>

<section class="composer">
  {#if menu.length}
    <div class="menu" role="listbox" aria-label="Commands">
      {#each menu as command, index (command.name)}
        <button
          class="item"
          class:on={index === top}
          role="option"
          aria-selected={index === top}
          onclick={() => runCommand(command)}
        >
          <span class="name mono">/{command.name}</span>
          <span class="hint-text">{command.hint}</span>
          {#if command.mode}
            <span class="badge mono">{MODE_LABEL[command.mode]}</span>
          {:else if command.custom}
            <span class="badge mono">project</span>
          {/if}
        </button>
      {/each}
    </div>
  {/if}
  {#if mention && mentions.length}
    <div class="menu" role="listbox" aria-label="Files">
      {#each mentions as file, index (file)}
        <button
          class="item"
          class:on={index === mentionTop}
          role="option"
          aria-selected={index === mentionTop}
          onclick={() => pickMention(index)}
        >
          <span class="name mono">{file}</span>
          <span class="badge mono">file</span>
        </button>
      {/each}
    </div>
  {/if}
  {#if harness.waiting}
    <div class="gate" role="alertdialog" aria-label="Approval needed">
      <div class="gate-text">
        <span class="eyebrow mono">waiting for you · ask mode</span>
        <p>
          the agent wants to run
          <code class="mono">{harness.pending?.name || 'an action'}</code>
          {#if harness.pending?.detail}<span class="gate-detail">— {harness.pending.detail}</span>{/if}
        </p>
      </div>
      <div class="gate-acts">
        <button class="gate-yes mono" onclick={() => harness.answer(true)}>approve</button>
        <button class="gate-no mono" onclick={() => harness.answer(false)}>reject</button>
      </div>
    </div>
  {/if}
  <div class="box">
    <textarea
      bind:this={field}
      bind:value={text}
      oninput={() => {
        mentionOff = false;
        mentionPicked = 0;
        grow();
      }}
      onkeydown={keydown}
      rows="1"
      dir="auto"
      placeholder={dead
        ? harness.done
          ? 'This run finished — start a new run to continue.'
          : 'This run is over — start a new run to keep working.'
        : active
          ? 'Say what to do next…'
          : 'What should the harness build?'}
      disabled={dead}
      aria-label="Instruction"
    ></textarea>
    <div class="controls">
      {#if !active}
        <input class="target mono" list="repos" bind:value={repo} placeholder="owner/repo" aria-label="Repository" />
        {#if fallback && repo !== fallback}
          <button class="reuse mono" onclick={() => (repo = fallback)} title="Use the last repository">
            use {fallback.split('/').pop()}
          </button>
        {/if}
        <datalist id="repos">
          {#each harness.repos as r (r.full_name)}
            <option value={r.full_name}>{r.main_branch ?? ''}</option>
          {/each}
        </datalist>
        <input class="target mono narrow" bind:value={branch} placeholder="branch" aria-label="Branch" />
      {/if}
      <div class="modes" role="group" aria-label="Work mode">
        {#each ['ask', 'plan', 'auto'] as const as option (option)}
          <button
            class="mode mono"
            class:on={harness.mode === option}
            title={MODE_HINT[option]}
            onclick={() => harness.setMode(option)}
          >
            {option}
          </button>
        {/each}
      </div>
      <span class="spacer"></span>
      {#if dead}
        <button class="stop" onclick={() => harness.startDraft(harness.active?.selected_repository ?? '')}>
          <span class="mono">new run</span>
        </button>
      {:else if running}
        <button class="stop" onclick={() => harness.stop()}><span class="mono">■ stop</span></button>
      {:else}
        <button class="run" onclick={submit} disabled={!text.trim() || harness.busy} aria-label="Run">
          {#if harness.busy}
            <span class="mono small">starting…</span>
          {:else}
            <span aria-hidden="true">↑</span>
          {/if}
        </button>
      {/if}
    </div>
  </div>
  <div class="status mono">
    <span class="dot" class:busy={running}></span>
    <span>{MODE_HINT[harness.mode]}</span>
    <span class="sep">·</span>
    <span>{(harness.active?.llm_model ?? '').replace('text-completion-openai/', '') || 'default model'}</span>
    {#if harness.tokens}
      <span class="sep">·</span>
      <span>{(harness.tokens / 1000).toFixed(1)}k tok</span>
    {/if}
    {#if harness.cost}
      <span class="sep">·</span>
      <span>${harness.cost.toFixed(3)}</span>
    {/if}
    <span class="spacer"></span>
    <button class="shortcut mono" onclick={() => (ui.keys = true)}>? shortcuts</button>
  </div>
  <p class="hint mono">/ commands · @ files · ! shell · ⏎ run · ⇧⏎ newline · ⌘K palette · esc stop</p>
</section>

<style>
  .composer { padding: 0 40px 18px; position: relative; }
  .menu {
    position: absolute; bottom: calc(100% - 4px); left: 40px; right: 40px; max-height: 300px;
    overflow-y: auto; background: var(--panel); border: 1px solid var(--line-strong);
    border-radius: 10px; padding: 6px; z-index: 20;
    box-shadow: 0 18px 40px rgba(0, 0, 0, .45); scrollbar-width: thin;
    scrollbar-color: var(--line-strong) transparent;
  }
  .menu::-webkit-scrollbar { width: 6px; }
  .menu::-webkit-scrollbar-thumb { background: var(--line-strong); border-radius: 3px; }
  .menu::-webkit-scrollbar-track { background: transparent; }
  .item { display: flex; align-items: center; gap: 10px; width: 100%; padding: 7px 10px; border-radius: 7px; text-align: left; }
  .item.on { background: var(--panel-2); }
  .name { font-size: 12px; color: var(--accent); min-width: 96px; }
  .hint-text { font-size: 12.5px; color: var(--ink-soft); flex: 1; }
  .badge { font-size: 9.5px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-faint); border: 1px solid var(--line); border-radius: 4px; padding: 1px 5px; }
  .modes { display: flex; gap: 2px; border: 1px solid var(--line); border-radius: 7px; padding: 2px; }
  .mode { font-size: 10.5px; padding: 3px 8px; border-radius: 5px; color: var(--ink-faint); }
  .mode.on { background: var(--panel-2); color: var(--accent); }
  .status { display: flex; align-items: center; gap: 8px; margin: 8px 2px 0; font-size: 10.5px; color: var(--ink-faint); }
  .status .spacer { flex: 1; }
  .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--ink-faint); }
  .dot.busy { background: var(--accent); }
  .sep { opacity: .5; }
  .shortcut { font-size: 10.5px; color: var(--ink-faint); border: 1px solid var(--line); border-radius: 5px; padding: 2px 7px; }
  .shortcut:hover { color: var(--ink); border-color: var(--line-strong); }
  .gate {
    display: flex; align-items: center; justify-content: space-between; gap: 14px;
    margin-bottom: 8px; padding: 12px 14px; border-radius: 10px;
    background: color-mix(in srgb, var(--accent) 10%, var(--panel));
    border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent);
  }
  .gate-text { min-width: 0; }
  .gate-text p { margin: 5px 0 0; font-size: 13px; color: var(--ink); overflow-wrap: anywhere; }
  .gate-text code { color: var(--accent); font-size: 12px; }
  .gate-detail { color: var(--ink-soft); }
  .gate-acts { display: flex; gap: 6px; flex: none; }
  .gate-yes, .gate-no {
    height: 34px; padding: 0 14px; border-radius: 8px; font-size: 11px; letter-spacing: .06em;
    text-transform: uppercase; cursor: pointer; border: 1px solid var(--line-strong);
    background: transparent; color: var(--ink);
  }
  .gate-yes { background: var(--accent); border-color: var(--accent); color: #0b0b0c; font-weight: 600; }
  .gate-yes:hover { filter: brightness(1.08); }
  .gate-no:hover { border-color: var(--ink); }
  @media (max-width: 900px) {
    .gate { flex-direction: column; align-items: stretch; }
    .gate-acts { justify-content: flex-end; }
    .gate-yes, .gate-no { height: 40px; }
  }
  .box {
    background: var(--panel); border: 1px solid var(--line-strong); border-radius: 10px;
    padding: 13px 13px 10px 16px; transition: border-color .12s ease;
  }
  .box:focus-within { border-color: var(--accent); }
  textarea {
    width: 100%; border: none; resize: none; outline: none; background: transparent;
    font: inherit; font-size: 15.5px; line-height: 1.55; color: var(--ink); max-height: 220px;
  }
  textarea::placeholder { color: var(--ink-faint); }
  .reuse {
    font-size: 10px; letter-spacing: 0.04em; color: var(--accent); padding: 5px 8px;
    border: 1px solid var(--line-strong); border-radius: 6px;
  }
  .reuse:hover { background: var(--panel-2); }
  .controls { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
  .spacer { flex: 1; }
  .target {
    border: 1px solid var(--line); border-radius: 6px; height: 28px; padding: 0 10px;
    font-size: 11.5px; color: var(--ink-soft); background: var(--panel-2); width: 200px;
  }
  .target.narrow { width: 110px; }
  .target:focus { border-color: var(--accent); outline: none; }
  .run {
    width: 40px; height: 40px; border-radius: 8px; background: var(--accent); color: #1a0a03;
    display: grid; place-items: center; font-size: 18px; font-weight: 700;
    transition: transform .12s ease, opacity .12s ease;
  }
  .run:hover:not(:disabled) { transform: translateY(-1px); }
  .run:disabled { opacity: .32; cursor: not-allowed; }
  .stop { height: 40px; padding: 0 16px; border-radius: 8px; border: 1px solid var(--line-strong); font-size: 12px; }
  .stop:hover { border-color: var(--danger); color: var(--danger); }
  .small { font-size: 11px; }
  .hint { margin: 8px 2px 0; font-size: 10.5px; color: var(--ink-faint); text-align: right; }
  @media (max-width: 900px) {
    .composer { padding: 0 12px calc(10px + env(safe-area-inset-bottom)); }
    .box { border-radius: 12px; padding: 11px 10px 8px 13px; }
    textarea { font-size: 16px; max-height: 38dvh; }
    .target { display: block; width: 100%; height: 36px; font-size: 13px; }
    .controls { flex-wrap: wrap; }
    .run { width: 44px; height: 44px; border-radius: 10px; }
    .stop { height: 44px; }
    .hint { display: none; }
    .menu { left: 12px; right: 12px; }
    .status { display: none; }
  }
</style>
