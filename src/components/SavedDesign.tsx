import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { defaults, docFor } from '../lib/doc';
import { designWidget, encodeDesign } from '../lib/compose';
import { motionWidget, encodeMotion } from '../lib/motion-spec';
import { pageWidget } from '../lib/page-spec';
import { loadDesign } from '../lib/saved';
import { navigate } from '../lib/route';
import { WidgetFrame } from './WidgetFrame';
import type { Widget } from '../lib/types';

function specWidget(kind: string, spec: any): Widget | null {
  if (kind === 'design') return designWidget(spec);
  if (kind === 'motion') return motionWidget(spec);
  if (kind === 'page') return pageWidget(spec);
  if (kind === 'widget') {
    return {
      id: 'saved-widget',
      name: spec.name ?? 'Saved widget',
      family: 'generic',
      blurb: '',
      tags: ['ai'],
      height: 420,
      bg: 'dark',
      build: () => ({ html: spec.html ?? '', css: spec.css ?? '', js: spec.js ?? '' }),
    };
  }
  return null;
}

export function SavedDesign({ id }: { id: string }) {
  const [state, setState] = useState<{ loading: boolean; design?: any; error?: string }>({ loading: true });
  const [tab, setTab] = useState<'preview' | 'code'>('preview');

  useEffect(() => {
    let alive = true;
    loadDesign(id).then((res) => {
      if (!alive) return;
      setState(res.ok ? { loading: false, design: res.design } : { loading: false, error: res.error ?? 'Not found' });
    });
    return () => {
      alive = false;
    };
  }, [id]);

  const widget = useMemo(
    () => (state.design ? specWidget(state.design.kind, state.design.spec) : null),
    [state.design],
  );

  const code = useMemo(() => {
    if (!state.design) return '';
    if (state.design.kind === 'widget') {
      const s = state.design.spec;
      return `<!doctype html><html><head><meta charset="utf-8"><style>${s.css ?? ''}</style></head><body>${s.html ?? ''}<script>${s.js ?? ''}<\/script></body></html>`;
    }
    return widget ? docFor(widget, defaults(widget)) : '';
  }, [state.design, widget]);

  const copy = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(msg);
    } catch {
      toast.error('Copy failed');
    }
  };

  if (state.loading) return <div className="ai ai-loading">Loading design…</div>;
  if (state.error || !state.design)
    return (
      <div className="ai ai-loading">
        <p>{state.error ?? 'Not found'}</p>
        <a className="st-back" href="/">
          ← All widgets
        </a>
      </div>
    );

  const d = state.design;
  const embed = `<iframe src="${location.origin}${location.pathname.replace(/[^/]*$/, '')}embed?d=${d.id}" width="100%" height="520" style="border:0;border-radius:16px" loading="lazy"></iframe>`;

  return (
    <div className="ai">
      <header className="st-head">
        <div className="st-head-copy">
          <a className="st-back" href="/ai">
            ← AI agent
          </a>
          <h1>{d.title}</h1>
          <p>
            {d.kind} · made by {d.provider ?? 'the agent'}
            {d.prompt ? ` · “${d.prompt}”` : ''}
          </p>
        </div>
        <div className="st-head-actions ai-provider">
          <span className="ai-dot" /> {d.views ?? 0} views
        </div>
      </header>

      <section className="ai-out ai-out--full">
        <div className="st-tabs">
          <button type="button" className={tab === 'preview' ? 'is-on' : ''} onClick={() => setTab('preview')}>
            Preview
          </button>
          <button type="button" className={tab === 'code' ? 'is-on' : ''} onClick={() => setTab('code')}>
            Code
          </button>
        </div>
        {tab === 'preview' ? (
          <div className="ai-stage">
            {d.kind === 'widget' ? (
              <iframe title="Saved widget" sandbox="allow-scripts" srcDoc={code} style={{ width: '100%', height: '100%', border: 0 }} />
            ) : widget ? (
              <WidgetFrame widget={widget} props={defaults(widget)} />
            ) : null}
          </div>
        ) : (
          <pre className="code-body ai-code">{code}</pre>
        )}
        <div className="ai-actions">
          <button type="button" onClick={() => copy(code, 'Code copied')}>
            Copy code
          </button>
          <button type="button" onClick={() => copy(embed, 'Embed copied')}>
            Copy embed
          </button>
          {(d.kind === 'design' || d.kind === 'motion') && (
            <button
              type="button"
              onClick={() => {
                navigate(
                  d.kind === 'design' ? `/studio?d=${encodeDesign(d.spec)}` : `/motion?m=${encodeMotion(d.spec)}`,
                );
              }}
            >
              Remix in studio
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
