import type { Kit } from './kits';

/**
 * Some systems publish a stylesheet we can load as-is. Where one exists we show the
 * real thing instead of our token approximation — same markup, their CSS.
 */
export type RealSource = {
  css: string[];
  /** daisyUI picks its palette from a theme attribute, not from variables */
  theme?: string;
  markup: 'daisy' | 'bootstrap' | 'bulma' | 'nes' | 'win98' | 'plain';
  label: string;
};

const DAISY = 'https://cdn.jsdelivr.net/npm/daisyui@4.12.14/dist/full.min.css';

const SOURCES: Record<string, RealSource> = {
  'daisy-light': { css: [DAISY], theme: 'light', markup: 'daisy', label: 'daisyUI 4.12' },
  'daisy-dark': { css: [DAISY], theme: 'dark', markup: 'daisy', label: 'daisyUI 4.12' },
  'daisy-cupcake': { css: [DAISY], theme: 'cupcake', markup: 'daisy', label: 'daisyUI 4.12' },
  'daisy-corporate': { css: [DAISY], theme: 'corporate', markup: 'daisy', label: 'daisyUI 4.12' },
  'daisy-dracula': { css: [DAISY], theme: 'dracula', markup: 'daisy', label: 'daisyUI 4.12' },
  'daisy-cyberpunk': { css: [DAISY], theme: 'cyberpunk', markup: 'daisy', label: 'daisyUI 4.12' },
  'daisy-retro': { css: [DAISY], theme: 'retro', markup: 'daisy', label: 'daisyUI 4.12' },
  'daisy-nord': { css: [DAISY], theme: 'nord', markup: 'daisy', label: 'daisyUI 4.12' },
  'daisy-sunset': { css: [DAISY], theme: 'sunset', markup: 'daisy', label: 'daisyUI 4.12' },
  'daisy-business': { css: [DAISY], theme: 'business', markup: 'daisy', label: 'daisyUI 4.12' },
  'daisy-winter': { css: [DAISY], theme: 'winter', markup: 'daisy', label: 'daisyUI 4.12' },
  'daisy-luxury': { css: [DAISY], theme: 'luxury', markup: 'daisy', label: 'daisyUI 4.12' },
  bootstrap: {
    css: ['https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css'],
    markup: 'bootstrap',
    label: 'Bootstrap 5.3',
  },
  bulma: {
    css: ['https://cdn.jsdelivr.net/npm/bulma@1.0.2/css/bulma.min.css'],
    markup: 'bulma',
    label: 'Bulma 1.0',
  },
  pico: {
    css: ['https://cdn.jsdelivr.net/npm/@picocss/pico@2/css/pico.min.css'],
    markup: 'plain',
    label: 'Pico 2',
  },
  water: {
    css: ['https://cdn.jsdelivr.net/npm/water.css@2/out/water.min.css'],
    markup: 'plain',
    label: 'Water.css 2',
  },
  nescss: {
    css: ['https://cdn.jsdelivr.net/npm/nes.css@2.3.0/css/nes.min.css'],
    markup: 'nes',
    label: 'NES.css 2.3',
  },
  '98css': {
    css: ['https://unpkg.com/98.css'],
    markup: 'win98',
    label: '98.css',
  },
  foundation: {
    css: ['https://cdn.jsdelivr.net/npm/foundation-sites@6.8.1/dist/css/foundation.min.css'],
    markup: 'plain',
    label: 'Foundation 6',
  },
};

export function realSource(kit: Kit): RealSource | null {
  return SOURCES[kit.id] ?? null;
}

const BODY: Record<RealSource['markup'], string> = {
  daisy: `<div class="card bg-base-100 shadow-xl"><div class="card-body">
  <h2 class="card-title">Ship faster</h2>
  <p>One system, every surface.</p>
  <div class="card-actions justify-start">
    <button class="btn btn-primary">Get started</button>
    <button class="btn btn-ghost">Docs</button>
  </div>
  <input class="input input-bordered" placeholder="you@company.com" />
</div></div>`,
  bootstrap: `<div class="card shadow-sm"><div class="card-body">
  <h5 class="card-title">Ship faster</h5>
  <p class="card-text">One system, every surface.</p>
  <div><a class="btn btn-primary" href="#">Get started</a> <a class="btn btn-outline-secondary" href="#">Docs</a></div>
  <input class="form-control mt-3" placeholder="you@company.com" />
</div></div>`,
  bulma: `<div class="box">
  <h2 class="title is-4">Ship faster</h2>
  <p class="subtitle is-6">One system, every surface.</p>
  <button class="button is-primary">Get started</button>
  <button class="button is-light">Docs</button>
  <div class="field mt-4"><input class="input" placeholder="you@company.com" /></div>
</div>`,
  nes: `<div class="nes-container with-title is-rounded">
  <p class="title">Ship faster</p>
  <p>One system, every surface.</p>
  <button class="nes-btn is-primary">Get started</button>
  <button class="nes-btn">Docs</button>
  <div class="nes-field mt-4"><input class="nes-input" placeholder="you@company.com" /></div>
</div>`,
  win98: `<div class="window" style="width:100%">
  <div class="title-bar"><div class="title-bar-text">Ship faster</div></div>
  <div class="window-body">
    <p>One system, every surface.</p>
    <button>Get started</button> <button>Docs</button>
    <div class="field-row mt-4"><input type="text" placeholder="you@company.com" /></div>
  </div>
</div>`,
  plain: `<article>
  <h2>Ship faster</h2>
  <p>One system, every surface.</p>
  <p><button>Get started</button> <a role="button" class="secondary">Docs</a></p>
  <input placeholder="you@company.com" />
</article>`,
};

/** A whole document: their CSS, our markup, nothing else. */
export function realDoc(src: RealSource): string {
  const theme = src.theme ? ` data-theme="${src.theme}"` : '';
  return `<!doctype html>
<html lang="en"${theme}>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
${src.css.map((href) => `<link rel="stylesheet" href="${href}" />`).join('\n')}
<style>
  body{margin:0;padding:22px;display:flex;justify-content:center;align-items:center;min-height:100vh;box-sizing:border-box}
  article, .card, .box, .nes-container, .window{max-width:420px;width:100%}
  .mt-4{margin-top:16px}
</style>
</head>
<body>
${BODY[src.markup]}
</body>
</html>`;
}
