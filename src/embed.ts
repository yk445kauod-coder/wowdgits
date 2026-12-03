import { decodeDesign, designWidget } from './lib/compose';
import { decodeMotion, motionWidget } from './lib/motion-spec';
import { pageWidget } from './lib/page-spec';
import { docFor, defaults } from './lib/doc';
import { WIDGET_MAP } from './lib/registry';
import type { Props, Widget } from './lib/types';

const params = new URLSearchParams(window.location.search);
const designParam = params.get('design');
const motionParam = params.get('motion');
const savedId = params.get('d');

function widgetFor(kind: string, spec: any): Widget | null {
  if (kind === 'design') return designWidget(spec);
  if (kind === 'motion') return motionWidget(spec);
  if (kind === 'page') return pageWidget(spec);
  if (kind === 'widget') {
    return {
      id: 'saved-widget',
      name: spec?.name ?? 'Saved widget',
      family: 'generic',
      blurb: '',
      tags: ['ai'],
      height: 420,
      bg: 'dark',
      build: () => ({ html: spec?.html ?? '', css: spec?.css ?? '', js: spec?.js ?? '' }),
    };
  }
  return null;
}

function mount(html: string) {
  // document.write keeps parser semantics: CDN <script> tags execute in order,
  // before the widget's inline script. Re-creating them with DOM APIs would not.
  const doc = document.open('text/html', 'replace');
  doc.write(html);
  doc.close();
}

function showError() {
  document.body.innerHTML =
    '<div style="min-height:100dvh;display:grid;place-items:center;background:#0b0b0d;color:#9a978c;font:13px ui-monospace,monospace;padding:24px;text-align:center"><p>Unknown widget. Pass <strong style="color:#d8ff4a">?id=</strong> with a widget id, or <strong style="color:#d8ff4a">?d=</strong> with a saved design id.<br/>Browse the library to find one.</p></div>';
}

async function boot() {
  const localDesign = designParam ? decodeDesign(designParam) : null;
  const localMotion = motionParam ? decodeMotion(motionParam) : null;

  let widget: Widget | null =
    WIDGET_MAP.get(params.get('id') ?? '') ??
    (localDesign ? designWidget(localDesign) : null) ??
    (localMotion ? motionWidget(localMotion) : null);

  if (!widget && savedId) {
    try {
      const res = await fetch(`/api/designs/${encodeURIComponent(savedId)}`);
      if (res.ok) {
        const data = await res.json();
        if (data?.design?.spec) widget = widgetFor(data.design.kind, data.design.spec);
      }
    } catch {
      widget = null;
    }
  }

  if (!widget) {
    showError();
    return;
  }

  const props: Props = defaults(widget);
  for (const c of widget.controls ?? []) {
    const raw = params.get(c.key);
    if (raw === null) continue;
    if (c.type === 'range') props[c.key] = Number(raw);
    else if (c.type === 'toggle') props[c.key] = raw === '1' || raw === 'true';
    else props[c.key] = raw;
  }
  mount(docFor(widget, props, { transparent: params.get('bg') === 'transparent' }));
  document.title = `${widget.name} — wowdgits embed`;
}

boot();
