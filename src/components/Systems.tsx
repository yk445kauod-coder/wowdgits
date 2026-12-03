import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { brandCss } from '../lib/brands';
import { copyText } from '../lib/clipboard';
import { kitRules } from '../lib/kit-css';
import { isDark, styleOf } from '../lib/kit-style';
import { realDoc, realSource } from '../lib/real-css';
import { KITS } from '../lib/kits.generated';
import type { Kit } from '../lib/kits';
import { CopyButton } from './CodeBlock';
import { KitPreview } from './KitPreview';

type Filter = 'all' | 'ds' | 'brand';

const controlRadius = (k: Kit) => (k.pill > 0.6 ? 999 : Math.max(2, Math.round(k.radius * 0.75)));
const PAGE = 24;

export const kitById = (id: string) => KITS.find((k) => k.id === id);

function matches(kit: Kit, q: string) {
  if (!q) return true;
  const hay = `${kit.id} ${kit.name} ${kit.note} ${kit.kind}`.toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((part) => hay.includes(part));
}

export function Systems() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [shown, setShown] = useState(PAGE);

  const hits = useMemo(
    () => KITS.filter((k) => (filter === 'all' ? true : k.kind === filter) && matches(k, q)),
    [q, filter],
  );

  const counts = useMemo(
    () => ({
      all: KITS.length,
      ds: KITS.filter((k) => k.kind === 'ds').length,
      brand: KITS.filter((k) => k.kind === 'brand').length,
    }),
    [],
  );

  const reset = (next: Filter) => {
    setFilter(next);
    setShown(PAGE);
  };

  return (
    <div className="detail shell systems-page">
      <header className="page-head">
        <h1>Design systems</h1>
        <p className="page-sub">
          {counts.all} systems and brand looks. Same markup, different type, shape, depth and motion.
        </p>
      </header>

      <div className="systems-bar">
        <label className="systems-search">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setShown(PAGE);
            }}
            placeholder="Search — fluent, daisyui, apple…"
            aria-label="Search design systems"
          />
          {q && (
            <button type="button" onClick={() => setQ('')} aria-label="Clear search">
              ✕
            </button>
          )}
        </label>
        <div className="seg" role="group" aria-label="Filter">
          {(
            [
              ['all', 'All', counts.all],
              ['ds', 'Systems', counts.ds],
              ['brand', 'Brands', counts.brand],
            ] as [Filter, string, number][]
          ).map(([id, label, n]) => (
            <button
              key={id}
              type="button"
              className={filter === id ? 'is-on' : ''}
              aria-pressed={filter === id}
              onClick={() => reset(id)}
            >
              {label} <b>{n}</b>
            </button>
          ))}
        </div>
      </div>

      {hits.length === 0 ? (
        <p className="empty">Nothing matches “{q}”.</p>
      ) : (
        <>
          <div className="kit-grid">
            {hits.slice(0, shown).map((kit) => (
              <a className="kit-card" key={kit.id} href={`#/systems/${kit.id}`}>
                <div className="kit-frame" style={{ background: kit.bg }}>
                  <KitPreview kit={kit} />
                </div>
                <div className="kit-meta">
                  <strong>{kit.name}</strong>
                  <span>{kit.kind === 'ds' ? 'system' : 'brand'}</span>
                </div>
              </a>
            ))}
          </div>
          {shown < hits.length && (
            <div className="load-more">
              <button type="button" className="btn btn-ghost" onClick={() => setShown((n) => n + PAGE)}>
                Show {Math.min(PAGE, hits.length - shown)} more
                <span className="load-count">
                  {shown} / {hits.length}
                </span>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function SystemDetail({ id }: { id: string }) {
  const kit = kitById(id);
  if (!kit) {
    return (
      <div className="detail shell">
        <h1 className="page-head">No such system</h1>
        <p className="page-sub">
          <a href="#/systems">Back to design systems</a>
        </p>
      </div>
    );
  }

  const s = styleOf(kit);
  const real = realSource(kit);
  const [mode, setMode] = useState<'tokens' | 'real'>('tokens');
  const swatches: [string, string][] = [
    ['background', kit.bg],
    ['surface', kit.surface],
    ['ink', kit.ink],
    ['muted', kit.muted],
    ['border', kit.border],
    ['primary', kit.primary],
    ['on primary', kit.onPrimary],
    ['accent', kit.accent2],
  ];

  const brief = `# ${kit.name} — design system

${kit.note}

Kind: ${kit.kind === 'ds' ? 'open design system' : 'public brand look'}
Source: ${kit.source}
Licence: ${kit.license}

## Tokens
${swatches.map(([label, value]) => `- ${label}: ${value}`).join('\n')}
- radius ${kit.radius}px, border ${kit.borderWidth}px, pill ${kit.pill}
- type ${kit.typeScale.join(' / ')}rem, tracking ${kit.tracking}em, ${kit.uppercase ? 'uppercase labels' : 'sentence case'}
- spacing unit ${kit.space}px, depth ${kit.elevation ?? 'soft'}
- font ${s.font}, weight ${s.weight}, motion ${s.motion}ms ${s.ease}

## Rules
${kitRules(kit)}

## CSS
\`\`\`css
${brandCss(kit)}
\`\`\`
`;

  return (
    <div className="detail shell systems-page">
      <div className="d-bar">
        <a className="back" href="#/systems">
          <span aria-hidden="true">←</span> Design systems
        </a>
        <span className="crumb">
          <i>/</i> {kit.name}
        </span>
        <span className="d-count">{kit.kind === 'ds' ? 'system' : 'brand'}</span>
      </div>

      <header className="page-head">
        <h1>{kit.name}</h1>
        <p className="page-sub">{kit.note}</p>
        <div className="page-actions">
          <CopyButton text={brandCss(kit)} label="Copy CSS" className="btn btn-lime" />
          <CopyButton text={brief} label="Copy brief" className="btn btn-ghost" />
          <a className="btn btn-ghost" href="#/studio">
            Open the studio
          </a>
        </div>
      </header>

      <div className="system-preview">
        {real && (
          <div className="seg system-mode" role="group" aria-label="Preview source">
            <button
              type="button"
              className={mode === 'tokens' ? 'is-on' : ''}
              aria-pressed={mode === 'tokens'}
              onClick={() => setMode('tokens')}
            >
              Our tokens
            </button>
            <button
              type="button"
              className={mode === 'real' ? 'is-on' : ''}
              aria-pressed={mode === 'real'}
              onClick={() => setMode('real')}
            >
              Real CSS
            </button>
          </div>
        )}
        <div className="system-stage" style={{ background: isDark(kit.bg) ? kit.bg : kit.surface }}>
          {real && mode === 'real' ? (
            <iframe
              className="system-real"
              title={`${kit.name} rendered with its own stylesheet`}
              srcDoc={realDoc(real)}
              loading="lazy"
            />
          ) : (
            <KitPreview kit={kit} size="lg" />
          )}
        </div>
        {real && mode === 'real' && (
          <p className="system-note">
            Loaded from jsDelivr — {real.label} stylesheet, plain markup. This is the system, not our
            reading of it.
          </p>
        )}
      </div>

      <div className="system-cols">
        <section>
          <h2>Tokens</h2>
          <ul className="swatches">
            {swatches.map(([label, value]) => (
              <li key={label}>
                <span className="swatch" style={{ background: value, borderColor: kit.border }} />
                <span className="swatch-name">{label}</span>
                <code>{value}</code>
                <button
                  type="button"
                  onClick={async () => {
                    if (await copyText(value)) toast.success(`${value} copied`);
                  }}
                  aria-label={`Copy ${label}`}
                >
                  ⧉
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Shape &amp; type</h2>
          <dl className="brand-facts">
            <div>
              <dt>Radius</dt>
              <dd>{kit.radius === 0 ? 'square' : `${kit.radius}px`}</dd>
            </div>
            <div>
              <dt>Controls</dt>
              <dd>{kit.pill > 0.6 ? 'pill' : `${controlRadius(kit)}px`}</dd>
            </div>
            <div>
              <dt>Border</dt>
              <dd>{kit.borderWidth === 0 ? 'none' : `${kit.borderWidth}px`}</dd>
            </div>
            <div>
              <dt>Type</dt>
              <dd className="mono-small">
                {s.face} · {s.weight}
              </dd>
            </div>
            <div>
              <dt>Scale</dt>
              <dd className="mono-small">{kit.typeScale.join(' / ')} rem</dd>
            </div>
            <div>
              <dt>Motion</dt>
              <dd className="mono-small">
                {s.motion}ms {s.motion === 0 ? 'instant' : ''}
              </dd>
            </div>
            <div>
              <dt>Surface</dt>
              <dd className="mono-small">{s.surface}</dd>
            </div>
            <div>
              <dt>Depth</dt>
              <dd className="mono-small">{kit.elevation ?? 'soft'}</dd>
            </div>
          </dl>

          <h2>Rules</h2>
          <ul className="kit-rules">
            {kitRules(kit)
              .split('\n')
              .map((line) => (
                <li key={line}>{line.replace(/^- /, '')}</li>
              ))}
          </ul>

          <p className="brand-note">
            {kit.kind === 'ds' ? 'Open design system' : 'Public brand look'} — values from{' '}
            <a href={kit.source} target="_blank" rel="noreferrer">
              {kit.source.replace(/^https?:\/\//, '').split('/')[0]}
            </a>
            , licence {kit.license}.
            {kit.kind === 'brand' ? ' Unofficial; colours approximate a public identity.' : ''}
          </p>
        </section>
      </div>
    </div>
  );
}
