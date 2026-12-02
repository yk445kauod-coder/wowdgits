import { docFor, defaults } from './lib/doc';
import { WIDGET_MAP } from './lib/registry';
import type { Props } from './lib/types';

const params = new URLSearchParams(window.location.search);
const widget = WIDGET_MAP.get(params.get('id') ?? '');

function mount(html: string) {
  const parsed = new DOMParser().parseFromString(html, 'text/html');
  document.head.innerHTML = parsed.head.innerHTML;
  document.body.innerHTML = parsed.body.innerHTML;
  parsed.querySelectorAll('script').forEach((old) => {
    const script = document.createElement('script');
    for (const attr of Array.from(old.attributes)) script.setAttribute(attr.name, attr.value);
    script.textContent = old.textContent;
    document.body.appendChild(script);
  });
}

if (!widget) {
  document.body.innerHTML =
    '<div style="min-height:100dvh;display:grid;place-items:center;background:#0b0b0d;color:#9a978c;font:13px ui-monospace,monospace;padding:24px;text-align:center"><p>Unknown widget. Pass <strong style="color:#d8ff4a">?id=</strong> with a widget id.<br/>Browse the library to find one.</p></div>';
} else {
  const props: Props = defaults(widget);
  for (const c of widget.controls ?? []) {
    const raw = params.get(c.key);
    if (raw === null) continue;
    if (c.type === 'range') props[c.key] = Number(raw);
    else if (c.type === 'toggle') props[c.key] = raw === '1' || raw === 'true';
    else props[c.key] = raw;
  }
  mount(docFor(widget, props, { transparent: params.get('bg') === 'transparent' }));
  document.title = `${widget.name} — wowdges embed`;
}
