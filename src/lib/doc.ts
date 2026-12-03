import type { Dep, Props, Source, Widget } from './types';

export const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Instrument+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap';

export function defaults(w: Widget): Props {
  const p: Props = {};
  for (const c of w.controls ?? []) p[c.key] = c.value;
  return p;
}

export function resolveProps(w: Widget, props: Props = {}): Props {
  return { ...defaults(w), ...props };
}

export function sourceOf(w: Widget, props: Props = {}): Source {
  return w.build(resolveProps(w, props));
}

/** Unique CDN dependencies, in the order the widget declares them. */
export function depsOf(w: Widget): Dep[] {
  const seen = new Set<string>();
  return (w.deps ?? []).filter((d) => (seen.has(d.url) ? false : (seen.add(d.url), true)));
}

const STAGE: Record<'dark' | 'light', string> = {
  dark: 'radial-gradient(130% 120% at 50% 0%, #1a1a21 0%, #0b0b0d 62%)',
  light: 'radial-gradient(130% 120% at 50% 0%, #fbf9f3 0%, #e8e3d6 72%)',
};

/** Full standalone document — exactly what "copy" hands over and what the preview shows. */
export function docFor(
  w: Widget,
  props: Props = {},
  opts: { transparent?: boolean } = {},
): string {
  const s = sourceOf(w, props);
  const bg = opts.transparent
    ? 'transparent'
    : w.family === 'retro'
      ? '#c0c0c0'
      : STAGE[w.bg ?? 'dark'];
  const deps = depsOf(w);
  const depCss = deps.filter((d) => d.kind === 'css');
  const depJs = deps.filter((d) => d.kind === 'js');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${w.name} — wowdgits</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230b0b0d'/%3E%3Cpath d='M12 22l7 22 6-15 6 15 7-22' stroke='%23d8ff4a' stroke-width='5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="${FONT_HREF}" rel="stylesheet" />
${depCss.map((d) => `<link rel="stylesheet" href="${d.url}" crossorigin="anonymous" />`).join('\n')}
<style>
*,*::before,*::after{box-sizing:border-box}
html,body{margin:0;padding:0}
body{min-height:100dvh;display:grid;place-items:center;padding:clamp(14px,4vw,36px);background:${bg};overflow-x:clip;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
${s.css}
</style>
</head>
<body>
${s.html}
${depJs.map((d) => `<script src="${d.url}" crossorigin="anonymous"></script>`).join('\n')}
${s.js ? `<script>\n${s.js}\n</script>` : ''}
</body>
</html>`;
}

export function embedUrl(
  w: Widget,
  props: Props,
  origin: string,
  transparent = false,
): string {
  const u = new URL('/embed.html', origin);
  u.searchParams.set('id', w.id);
  const def = defaults(w);
  for (const [k, v] of Object.entries(resolveProps(w, props))) {
    if (String(def[k]) !== String(v)) u.searchParams.set(k, String(v));
  }
  if (transparent) u.searchParams.set('bg', 'transparent');
  return u.toString();
}

export function iframeSnippet(url: string, w: Widget): string {
  const h = w.height ?? 320;
  return `<iframe
  src="${url}"
  width="100%"
  height="${h}"
  style="border:0;overflow:hidden;border-radius:16px"
  loading="lazy"
  title="${w.name} — wowdgits"
></iframe>`;
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
