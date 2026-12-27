// File checkpoints live in the sandbox: a shadow git repo at /tmp that tracks
// /workspace, so a run can be rewound without touching the project's own git.

export type Checkpoint = { sha: string; at: string; label: string };

const DIR = '/tmp/hairless-checkpoints.git';
// flags instead of GIT_* env vars: the runner rejects a work tree without a
// git dir, and each nested checkout inside /workspace would otherwise be
// mistaken for a gitlink and make `add -A` fail
const G = (sub: string) => `git --git-dir=${DIR} --work-tree=/workspace ${sub}`;

const EXCLUDES = ['node_modules/', '.venv/', '__pycache__/', '*.pyc', '.git/', '.openhands-*/'].join('\\n');

// nested repositories are ignored by name so `add -A` treats them as plain files
const SETUP = [
  `git init -q --bare ${DIR}`,  // the repo already holds history; init is a no-op
  `{ find /workspace -mindepth 2 -name .git -type d -prune -print 2>/dev/null | sed -n 's|^/workspace/||; s|/\\.git$||; p'; } > ${DIR}/excludes`,
  `printf '${EXCLUDES}\\n' >> ${DIR}/excludes`,
  `cp ${DIR}/excludes ${DIR}/info/exclude`
].join(' && ');

const quote = (text: string) => `'${text.replace(/'/g, `'"'"'`)}'`;

export const saveCommand = (label: string) =>
  [
    SETUP,
    G('add -A'),
    G(`-c user.name=hairless -c user.email=hairless@local commit -q --allow-empty -m ${quote(label)}`),
    G('rev-parse --short HEAD')
  ].join(' && ');

export const listCommand = `${SETUP} && ${G("log --format='%h%x1f%cI%x1f%s' -n 40")}`;

export const restoreCommand = (sha: string) =>
  [SETUP, G(`reset -q --hard ${sha}`), G('clean -qfd'), 'echo restored'].join(' && ');

export const parseCheckpoints = (stdout: string): Checkpoint[] =>
  stdout
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [sha, at, ...rest] = line.split('\x1f');
      return { sha: sha ?? '', at: at ?? '', label: rest.join('\x1f') || 'checkpoint' };
    })
    .filter((point) => /^[0-9a-f]{4,40}$/.test(point.sha));

export const validSha = (sha: string) => /^[0-9a-f]{4,40}$/.test(sha);
