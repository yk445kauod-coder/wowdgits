import { decodeDesign, designWidget } from './lib/compose';
import { decodeMotion, motionWidget } from './lib/motion-spec';
import { docFor, defaults } from './lib/doc';
import { WIDGET_MAP } from './lib/registry';
import type { Props } from './lib/types';

const params = new URLSearchParams(window.location.search);
const designParam = params.get('design');
const motionParam = params.get('motion');
const design = designParam ? decodeDesign(designParam) : null;
const motionSpec = motionParam ? decodeMotion(motionParam) : null;
const widget =
  WIDGET_MAP.get(params.get('id') ?? '') ?? (design ? designWidget(design) : null) ?? (motionSpec ? motionWidget(motionSpec) : null);

function mount(html: string) {
  // document.write keeps parser semantics: CDN <script> tags execute in order,
  // before the widget's inline script. Re-creating them with DOM APIs would not.
  const doc = document.open('text/html', 'replace');
  doc.write(html);
  doc.close();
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
