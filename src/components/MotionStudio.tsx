import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { CodeBlock } from './CodeBlock';
import { WidgetFrame } from './WidgetFrame';
import { Color, Field, Panel, Range, Toggle } from './ui';
import { docFor } from '../lib/doc';
import { EASINGS } from '../lib/tokens';
import {
  EFFECTS,
  decodeMotion,
  defaultMotion,
  encodeMotion,
  motionWidget,
  type EffectId,
  type MotionSpec,
} from '../lib/motion-spec';

function initial(): MotionSpec {
  const query = window.location.hash.split('?')[1] ?? '';
  const raw = new URLSearchParams(query).get('m');
  return (raw && decodeMotion(raw)) || defaultMotion();
}

function embedBase(): string {
  return location.origin + location.pathname.replace(/[^/]*$/, '');
}

export function MotionStudio() {
  const [spec, setSpec] = useState<MotionSpec>(initial);
  const [tab, setTab] = useState<'motion' | 'code'>('motion');
  const [run, setRun] = useState(0);

  useEffect(() => {
    const t = window.setTimeout(() => {
      history.replaceState(null, '', `#/motion?m=${encodeMotion(spec)}`);
    }, 600);
    return () => window.clearTimeout(t);
  }, [spec]);

  const widget = useMemo(() => motionWidget(spec), [spec]);
  const code = useMemo(() => docFor(motionWidget(spec)), [spec]);
  const patch = (p: Partial<MotionSpec>) => setSpec((s) => ({ ...s, ...p }));

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(label);
    } catch {
      toast.error('Clipboard blocked by the browser');
    }
  };

  const total = Math.max(spec.delay + spec.duration + spec.stagger * 8, 0.4);

  return (
    <div className="shell studio">
      <header className="st-head">
        <div className="st-head-copy">
          <a className="back" href="#/">
            <span aria-hidden="true">←</span> All widgets
          </a>
          <h1>Motion studio</h1>
          <p>
            Build a GSAP timeline with real easing, stagger and loop settings, then take the code. The
            preview runs the exact snippet you export.
          </p>
        </div>
        <div className="st-head-actions">
          <button type="button" className="st-btn" onClick={() => setRun((r) => r + 1)}>
            ↻ Replay
          </button>
          <button type="button" className="st-btn" onClick={() => copy(`${embedBase()}embed.html?motion=${encodeMotion(spec)}`, 'Embed URL copied')}>
            Copy embed
          </button>
          <button
            type="button"
            className="st-btn"
            onClick={() => copy(`${location.origin}${location.pathname}#/motion?m=${encodeMotion(spec)}`, 'Share link copied')}
          >
            Share link
          </button>
        </div>
      </header>

      <div className="st-grid">
        <aside className="st-col">
          <Panel title="Effects" hint={`${EFFECTS.length} presets`}>
            <div className="ms-effects">
              {EFFECTS.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  className={spec.effect === e.id ? 'ms-effect is-on' : 'ms-effect'}
                  onClick={() => {
                    patch({ effect: e.id as EffectId });
                    setRun((r) => r + 1);
                  }}
                >
                  <strong>{e.label}</strong>
                  <span>{e.hint}</span>
                </button>
              ))}
            </div>
          </Panel>
        </aside>

        <main className="st-col st-center">
          <div className="st-stage" style={{ height: 380, background: '#0b0b0d' }}>
            <WidgetFrame key={`${run}-${spec.effect}-${spec.loop}`} widget={widget} props={{}} />
          </div>

          <Panel title="Timeline" hint={`${total.toFixed(2)}s total`}>
            <div className="ms-timeline" aria-hidden="true">
              <span className="ms-tl-delay" style={{ width: `${(spec.delay / total) * 100}%` }} />
              <span className="ms-tl-dur" style={{ width: `${(spec.duration / total) * 100}%` }} />
              <span className="ms-tl-stagger" style={{ width: `${((spec.stagger * 8) / total) * 100}%` }} />
            </div>
            <div className="ms-legend">
              <span>
                <i className="ms-dot ms-dot--delay" /> delay {spec.delay.toFixed(2)}s
              </span>
              <span>
                <i className="ms-dot ms-dot--dur" /> duration {spec.duration.toFixed(2)}s
              </span>
              <span>
                <i className="ms-dot ms-dot--st" /> stagger {spec.stagger.toFixed(3)}s
              </span>
            </div>
            <div className="ms-transport">
              <button type="button" className="st-btn st-btn--primary" onClick={() => setRun((r) => r + 1)}>
                ▶ Play
              </button>
              <Toggle label="Loop" value={spec.loop} onChange={(v) => patch({ loop: v })} />
            </div>
          </Panel>
        </main>

        <aside className="st-col">
          <div className="st-tabs" role="tablist">
            <button type="button" className={tab === 'motion' ? 'is-on' : ''} onClick={() => setTab('motion')} role="tab" aria-selected={tab === 'motion'}>
              Motion
            </button>
            <button type="button" className={tab === 'code' ? 'is-on' : ''} onClick={() => setTab('code')} role="tab" aria-selected={tab === 'code'}>
              Code
            </button>
          </div>

          {tab === 'motion' ? (
            <>
              <Panel title="Content" hint={spec.effect}>
                <Field label="Headline" value={spec.text} onChange={(v) => patch({ text: v })} />
                <Field label="Sub-line" value={spec.sub} onChange={(v) => patch({ sub: v })} />
                <Color label="Accent" value={spec.accent} onChange={(v) => patch({ accent: v })} />
                <Range label="Type size" value={spec.size} min={24} max={72} unit="px" onChange={(v) => patch({ size: v })} />
              </Panel>

              <Panel title="Timing" hint="seconds">
                <Range label="Duration" value={spec.duration} min={0.2} max={3} step={0.1} unit="s" onChange={(v) => patch({ duration: v })} />
                <Range label="Delay" value={spec.delay} min={0} max={2} step={0.05} unit="s" onChange={(v) => patch({ delay: v })} />
                <Range label="Stagger" value={spec.stagger} min={0} max={0.2} step={0.005} unit="s" onChange={(v) => patch({ stagger: v })} />
                <label className="ui-field">
                  <span className="ui-label">Easing</span>
                  <select value={spec.ease} onChange={(e) => patch({ ease: e.target.value })}>
                    {EASINGS.map((e) => (
                      <option key={e.value} value={e.value}>
                        {e.label}
                      </option>
                    ))}
                  </select>
                </label>
              </Panel>
            </>
          ) : (
            <Panel title="Export" hint="GSAP + CDN">
              <p className="st-hint">The snippet loads GSAP from jsDelivr, pins the version, and respects reduced motion.</p>
              <CodeBlock code={code} label="motion.html" maxHeight={420} />
              <Field label="Embed URL" value={`${embedBase()}embed.html?motion=${encodeMotion(spec)}`} onChange={() => {}} />
              <div className="st-code-actions">
                <button type="button" className="st-btn" onClick={() => copy(`${embedBase()}embed.html?motion=${encodeMotion(spec)}`, 'Embed URL copied')}>
                  Copy URL
                </button>
                <a className="st-btn" href={`data:text/html;charset=utf-8,${encodeURIComponent(code)}`} download="motion.html">
                  Download .html
                </a>
              </div>
            </Panel>
          )}
        </aside>
      </div>
    </div>
  );
}
