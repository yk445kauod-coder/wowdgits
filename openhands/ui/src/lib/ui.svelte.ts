class UiStore {
  keys = $state(false);
  runs = $state(false);
}

export const ui = new UiStore();

// The shortcuts sheet. One place that lists every binding the interface honours,
// so the sheet cannot drift from the code by accident.
export const SHORTCUTS: Array<{ keys: string; what: string }> = [
  { keys: '⌘K / Ctrl K', what: 'command palette' },
  { keys: '/', what: 'slash commands in the composer' },
  { keys: '! command', what: 'run a command in the sandbox shell, straight into the tape' },
  { keys: '⏎', what: 'run the prompt' },
  { keys: '⇧⏎', what: 'new line in the prompt' },
  { keys: 'esc', what: 'stop a running run' },
  { keys: '⌘, / Ctrl ,', what: 'settings' },
  { keys: '↑ ↓', what: 'move through the slash menu' },
  { keys: 'tab', what: 'take the highlighted command' },
  { keys: 'esc esc', what: 'close sheets' }
];
