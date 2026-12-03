import { defaults, embedUrl, iframeSnippet, resolveProps, sourceOf } from './doc';
import { familyOf } from './registry';
import type { Props, Widget } from './types';

export const ORIGIN = 'https://wowdgits.pages.dev';

/**
 * A brief an agent can act on without asking follow-up questions: what the widget
 * is, where it lives, the exact code, and what to change when adapting it.
 */
export function widgetBrief(w: Widget, props: Props = {}): string {
  const p = resolveProps(w, props);
  const src = sourceOf(w, p);
  const fam = familyOf(w);
  const url = embedUrl(w, p, ORIGIN);
  const controls = (w.controls ?? [])
    .map((c) => `- ${c.label} (${c.key}, ${c.type})`)
    .join('\n');

  return `# ${w.name} — wowdgits widget

Family: ${fam.name} (${fam.id})
Tags: ${w.tags.join(', ')}
Height: ${w.height ?? 320}px · Stage: ${w.bg ?? 'dark'}
What it does: ${w.blurb}
Page: ${ORIGIN}/#/w/${w.id}
Live embed: ${url}
${w.deps?.length ? `Loads: ${w.deps.map((d) => `${d.name} (${d.license})`).join(', ')}\n` : 'Dependencies: none — paste the three blocks and it runs.\n'}${
    controls ? `\nControls (props):\n${controls}\n` : ''
  }
## Use it
1. Drop the HTML where the component belongs.
2. Add the CSS to your stylesheet (it is scoped by class, no reset needed).
${src.js ? '3. Add the JS after the markup.\n' : ''}
Prefer an iframe? ${iframeSnippet(url, w)}

## Code
\`\`\`html
${src.html}
\`\`\`

\`\`\`css
${src.css}
\`\`\`
${src.js ? `\n\`\`\`js\n${src.js}\n\`\`\`\n` : ''}
## Adapting it
Keep the class names and the CSS custom properties. Change copy, colours and spacing through
the properties listed under Controls. If you need a different structure, call the MCP tool
\`create_widget\` with a kit id and the blocks you want instead of editing this by hand.

Defaults: ${JSON.stringify(defaults(w))}
`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}
