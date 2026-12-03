import { useMemo, useState, type CSSProperties } from 'react';
import { widgetBrief } from '../lib/ai-brief';
import { depsOf, docFor, embedUrl, iframeSnippet, sourceOf, defaults } from '../lib/doc';
import { downloadFile } from '../lib/clipboard';
import { WIDGETS, familyOf, indexOf } from '../lib/registry';
import type { Control, Props, Widget } from '../lib/types';
import { CodeBlock, CopyButton } from './CodeBlock';
import { Stage } from './WidgetFrame';

const CODE_TABS = [
  { id: 'standalone', label: 'Standalone' },
  { id: 'html', label: 'HTML' },
  { id: 'css', label: 'CSS' },
  { id: 'js', label: 'JS' },
] as const;

type CodeTab = (typeof CODE_TABS)[number]['id'];

function hslToHex(h: number, s: number, l: number): string {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * c)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function ControlRow({
  control,
  value,
  onChange,
}: {
  control: Control;
  value: string | number | boolean;
  onChange: (v: string | number | boolean) => void;
}) {
  return (
    <div className="ctl">
      <div className="ctl-head">
        <label htmlFor={`ctl-${control.key}`}>{control.label}</label>
        {control.type === 'range' && (
          <span className="ctl-val">
            {value}
            {control.unit ?? ''}
          </span>
        )}
        {control.type === 'toggle' && <span className="ctl-val">{value ? 'on' : 'off'}</span>}
      </div>

      {control.type === 'color' && (
        <div className="ctl-color">
          <input
            id={`ctl-${control.key}`}
            type="color"
            value={String(value)}
            onChange={(e) => onChange(e.target.value)}
          />
          <input
            type="text"
            className="ctl-hex"
            value={String(value)}
            spellCheck={false}
            onChange={(e) => {
              const v = e.target.value.trim();
              if (/^#[0-9a-fA-F]{0,6}$/.test(v)) onChange(v);
            }}
          />
        </div>
      )}

      {control.type === 'range' && (
        <input
          id={`ctl-${control.key}`}
          type="range"
          min={control.min}
          max={control.max}
          step={control.step ?? 1}
          value={Number(value)}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      )}

      {(control.type === 'text' || control.type === 'textarea') && (
        <input
          id={`ctl-${control.key}`}
          type="text"
          value={String(value)}
          placeholder={control.placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {control.type === 'select' && (
        <select
          id={`ctl-${control.key}`}
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
        >
          {control.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}

      {control.type === 'toggle' && (
        <button
          type="button"
          id={`ctl-${control.key}`}
          role="switch"
          aria-checked={Boolean(value)}
          className={`sta-switch ${value ? 'is-on' : ''}`}
          onClick={() => onChange(!value)}
        >
          <span />
        </button>
      )}
    </div>
  );
}

export function Detail({ widget }: { widget: Widget }) {
  const fam = familyOf(widget);
  const [props, setProps] = useState<Props>(() => defaults(widget));
  const [tab, setTab] = useState<'tweak' | 'code' | 'embed'>('tweak');
  const [phone, setPhone] = useState(false);
  const [codeTab, setCodeTab] = useState<CodeTab>('standalone');
  const [transparent, setTransparent] = useState(false);

  const source = useMemo(() => sourceOf(widget, props), [widget, props]);
  const standalone = useMemo(() => docFor(widget, props), [widget, props]);
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const url = useMemo(
    () => embedUrl(widget, props, origin, transparent),
    [widget, props, origin, transparent],
  );
  const snippet = useMemo(() => iframeSnippet(url, widget), [url, widget]);
  const deps = useMemo(() => depsOf(widget), [widget]);

  const code =
    codeTab === 'standalone'
      ? standalone
      : codeTab === 'html'
        ? source.html
        : codeTab === 'css'
          ? source.css
          : source.js || '<!-- no JavaScript needed for this widget -->';

  const colourControls = widget.controls?.filter((c) => c.type === 'color') ?? [];

  const set = (key: string) => (v: string | number | boolean) =>
    setProps((p) => ({ ...p, [key]: v }));

  const next = WIDGETS[(indexOf(widget) % WIDGETS.length + WIDGETS.length) % WIDGETS.length];
  const prev = WIDGETS[(indexOf(widget) - 2 + WIDGETS.length) % WIDGETS.length];

  return (
    <div className="detail shell" style={{ '--fa': fam.accent } as CSSProperties}>
      <div className="d-bar">
        <a className="back" href="#/">
          <span aria-hidden="true">←</span> All widgets
        </a>
        <span className="crumb">
          {fam.numeral} <i>/</i> {fam.name} <i>/</i> {widget.id}
        </span>
        <span className="d-count">{String(indexOf(widget)).padStart(3, '0')}</span>
      </div>

      <div className="d-grid">
        <section className="d-main">
          <header className="d-head">
            <span className="d-fam">
              <span className="chip-dot" style={{ background: fam.accent }} /> {fam.name}
            </span>
            <h1>{widget.name}</h1>
            <p>{widget.blurb}</p>
            <ul className="tags">
              {widget.tags.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </header>

          <div className="d-stagewrap">
            <div className="d-stagebar">
              <span>
                <span className="pulse" aria-hidden="true" /> live
              </span>
              <span className="d-stagebar-right">
                <button
                  type="button"
                  className={`d-phone ${phone ? 'is-on' : ''}`}
                  aria-pressed={phone}
                  onClick={() => setPhone((v) => !v)}
                >
                  ◱ Phone
                </button>
                <span>{widget.height ?? 320}px tall</span>
              </span>
            </div>
            <div className={`d-canvas ${phone ? 'is-phone' : ''}`}>
              <Stage widget={widget} props={props} height={Math.min(widget.height ?? 360, 560)} />
            </div>
          </div>

          <div className="d-nav">
            <a href={`#/w/${prev.id}`}>
              <span aria-hidden="true">←</span>
              <span>
                <em>Previous</em>
                {prev.name}
              </span>
            </a>
            <a href={`#/w/${next.id}`} className="d-nav-next">
              <span>
                <em>Next</em>
                {next.name}
              </span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </section>

        <aside className="d-side">
          <div className="d-panel">
            <div className="tabs" role="tablist" aria-label="Widget tools">
              {(['tweak', 'code', 'embed'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  className={tab === t ? 'is-on' : ''}
                  onClick={() => setTab(t)}
                >
                  {t === 'tweak' ? 'Customise' : t === 'code' ? 'Source' : 'Embed'}
                </button>
              ))}
            </div>

            <div className="panel-body">
              {tab === 'tweak' && (
                <>
                  {widget.controls && widget.controls.length > 0 ? (
                    <div className="ctls">
                      {widget.controls.map((c) => (
                        <ControlRow
                          key={c.key}
                          control={c}
                          value={props[c.key]}
                          onChange={set(c.key)}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="panel-note">This widget has no knobs — it just is.</p>
                  )}
                  <div className="panel-actions">
                    <button type="button" className="btn btn-mini" onClick={() => setProps(defaults(widget))}>
                      Reset
                    </button>
                    {colourControls.length > 0 && (
                      <button
                        type="button"
                        className="btn btn-mini"
                        onClick={() => {
                          const next: Props = { ...props };
                          colourControls.forEach((c) => {
                            next[c.key] = hslToHex(Math.random() * 360, 72, 66);
                          });
                          setProps(next);
                        }}
                      >
                        Surprise me
                      </button>
                    )}
                    <CopyButton text={snippet} label="Copy embed" className="btn-mini" />
                    <CopyButton
                      text={widgetBrief(widget, props)}
                      label="Copy for AI"
                      className="btn-mini"
                    />
                  </div>
                  <p className="panel-note">
                    Edits update the source and the embed link as you go. Nothing is saved.
                  </p>
                </>
              )}

              {tab === 'code' && (
                <>
                  <div className="subtabs" role="tablist" aria-label="Code format">
                    {CODE_TABS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        role="tab"
                        aria-selected={codeTab === t.id}
                        className={codeTab === t.id ? 'is-on' : ''}
                        onClick={() => setCodeTab(t.id)}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                  {deps.length > 0 && (
                    <p className="dep-note">
                      Loads {deps.map((d) => d.name).join(' + ')} from jsDelivr ·{' '}
                      {[...new Set(deps.map((d) => d.license))].join(' / ')}
                    </p>
                  )}
                  <CodeBlock
                    code={code}
                    label={codeTab === 'standalone' ? 'index.html' : `${widget.id}.${codeTab}`}
                    maxHeight={420}
                  />
                  <div className="panel-actions">
                    <button
                      type="button"
                      className="btn btn-mini"
                      onClick={() => downloadFile(`${widget.id}.html`, standalone)}
                    >
                      Download .html
                    </button>
                  </div>
                  <p className="panel-note">
                    Standalone is a complete page. HTML, CSS and JS are the pieces if you would rather
                    wire them into your own build.
                  </p>
                </>
              )}

              {tab === 'embed' && (
                <>
                  <label className="embed-toggle">
                    <input
                      type="checkbox"
                      checked={transparent}
                      onChange={(e) => setTransparent(e.target.checked)}
                    />
                    <span />
                    Transparent background
                  </label>
                  <div className="ctl">
                    <div className="ctl-head">
                      <label htmlFor="embed-url">Embed URL</label>
                      <span className="ctl-val">{widget.height ?? 320}px recommended</span>
                    </div>
                    <div className="url-row">
                      <input id="embed-url" type="text" readOnly value={url} onFocus={(e) => e.target.select()} />
                      <CopyButton text={url} label="Copy" />
                    </div>
                  </div>
                  <CodeBlock code={snippet} label="iframe" maxHeight={190} />
                  <div className="panel-actions">
                    <a className="btn btn-mini" href={url} target="_blank" rel="noreferrer">
                      Open embed ↗
                    </a>
                  </div>
                  <p className="panel-note">
                    The iframe inherits nothing from your page and clashes with nothing. Height is the
                    widget's natural size — set <code>width</code> to <code>100%</code> and let it
                    breathe.
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="d-footcard">
            <span className="d-footcard-k">Built with</span>
            {deps.length ? (
              <ul className="dep-list">
                {deps.map((d) => (
                  <li key={d.url}>
                    <a href={d.repo} target="_blank" rel="noreferrer">
                      {d.name}
                    </a>
                    <span>{d.license}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No dependencies — plain HTML, CSS and JavaScript.</p>
            )}
          </div>

          <div className="d-footcard">
            <span className="d-footcard-k">Family</span>
            <p>{fam.tagline}</p>
            <a href="#/" onClick={() => window.setTimeout(() => document.getElementById('library')?.scrollIntoView(), 50)}>
              Browse all {fam.name} widgets <span aria-hidden="true">→</span>
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
