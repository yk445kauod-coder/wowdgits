import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { copyText } from '../lib/clipboard';
import { BRANDS, brandById, brandCss } from '../lib/brands';
import type { Kit } from '../lib/kits';
import { kitRules } from '../lib/kit-css';
import { CopyButton } from './CodeBlock';

const controlRadius = (k: Kit) => (k.pill > 0.6 ? 999 : Math.max(2, Math.round(k.radius * 0.75)));

export function BrandPreview({ kit, scale = 1 }: { kit: Kit; scale?: number }) {
  const r = Math.min(kit.radius, 18);
  const cr = controlRadius(kit);
  const bw = kit.borderWidth > 0 ? `${kit.borderWidth}px solid ${kit.border}` : 'none';
  const label = kit.uppercase
    ? { textTransform: 'uppercase' as const, letterSpacing: '0.08em' }
    : { letterSpacing: `${kit.tracking}em` };

  return (
    <div
      className="bp"
      style={{
        background: kit.bg,
        color: kit.ink,
        fontFamily: kit.font,
        border: bw,
        padding: 16 * scale,
        borderRadius: r,
      }}
    >
      <div className="bp-top">
        <span className="bp-logo" style={{ background: kit.primary, borderRadius: Math.min(cr, 7) }} />
        <strong style={{ fontSize: `${Math.max(0.8, kit.typeScale[3] + 0.05)}rem`, ...label }}>
          {kit.name}
        </strong>
        <span className="bp-links" style={{ color: kit.muted }}>
          Docs · Pricing
        </span>
      </div>
      <div
        className="bp-card"
        style={{
          background: kit.surface,
          border: bw,
          borderRadius: r,
          boxShadow: kit.shadow,
          padding: 13 * scale,
        }}
      >
        <span
          className="bp-kicker"
          style={{
            color: kit.muted,
            fontSize: `${Math.max(0.55, kit.typeScale[3] - 0.1)}rem`,
            ...(kit.uppercase ? { textTransform: 'uppercase', letterSpacing: '0.1em' } : {}),
          }}
        >
          Plan
        </span>
        <p
          className="bp-price"
          style={{ fontSize: `${Math.max(1.1, kit.typeScale[1])}rem`, letterSpacing: `${kit.tracking}em` }}
        >
          $24
          <span style={{ color: kit.muted, fontSize: '0.55em' }}> /mo</span>
        </p>
        <div className="bp-actions">
          <span
            className="bp-primary"
            style={{ background: kit.primary, color: kit.onPrimary, borderRadius: cr, ...label }}
          >
            Get started
          </span>
          <span className="bp-ghost" style={{ border: bw, borderRadius: cr, ...label }}>
            Compare
          </span>
        </div>
        <div className="bp-input" style={{ border: bw, borderRadius: cr }}>
          <span style={{ color: kit.muted }}>you@company.com</span>
          <span className="bp-send" style={{ background: kit.accent2, borderRadius: cr }} />
        </div>
      </div>
    </div>
  );
}

type Filter = 'all' | 'brand' | 'ds';

export function Brands() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const hits = useMemo(() => {
    const term = q.trim().toLowerCase();
    return BRANDS.filter(
      (k) =>
        (filter === 'all' || k.kind === filter) &&
        (!term ||
          k.name.toLowerCase().includes(term) ||
          k.note.toLowerCase().includes(term) ||
          k.id.includes(term)),
    );
  }, [q, filter]);

  const counts = {
    all: BRANDS.length,
    brand: BRANDS.filter((k) => k.kind === 'brand').length,
    ds: BRANDS.filter((k) => k.kind === 'ds').length,
  };

  return (
    <div className="detail shell">
      <div className="d-bar">
        <a className="back" href="#/">
          <span aria-hidden="true">←</span> All widgets
        </a>
        <span className="crumb">
          <i>/</i> design kits
        </span>
        <span className="d-count">{BRANDS.length} kits</span>
      </div>

      <header className="fam-hero">
        <p className="eyebrow">
          <span className="pulse" aria-hidden="true" />
          tokens, not trademarks
        </p>
        <h1 className="fam-hero-title">Design kits</h1>
        <p className="lede">
          {counts.ds} open design systems and {counts.brand} company looks, written as CSS
          variables. Each kit carries its shape too — radius, border weight, type scale, tracking,
          spacing — so a paste looks like the system instead of a recolour. Every kit names its
          source and licence.
        </p>
      </header>

      <div className="kit-toolbar">
        <label className="kit-search">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search kits — fluent, daisyui, apple…"
            aria-label="Search design kits"
          />
          {q && (
            <button type="button" onClick={() => setQ('')} aria-label="Clear search">
              ✕
            </button>
          )}
        </label>
        <div className="kit-filter" role="group" aria-label="Kit type">
          {(
            [
              ['all', `All ${counts.all}`],
              ['ds', `Design systems ${counts.ds}`],
              ['brand', `Brands ${counts.brand}`],
            ] as [Filter, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={filter === id ? 'is-on' : ''}
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {hits.length === 0 ? (
        <p className="kit-empty">
          Nothing matches “{q}”. Try a system name like <em>primer</em> or a mood like <em>dark</em>.
        </p>
      ) : (
        <div className="brand-grid">
          {hits.map((kit) => (
            <a className="brand-card" key={kit.id} href={`#/brands/${kit.id}`}>
              <BrandPreview kit={kit} scale={0.86} />
              <span className="brand-meta">
                <strong>{kit.name}</strong>
                <span>{kit.note}</span>
              </span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export function BrandDetail({ id }: { id: string }) {
  const kit = brandById(id);
  if (!kit) {
    return (
      <div className="detail shell">
        <div className="d-bar">
          <a className="back" href="#/brands">
            <span aria-hidden="true">←</span> Design kits
          </a>
        </div>
        <h1 className="fam-hero-title">No such kit</h1>
      </div>
    );
  }

  const swatches: [string, string][] = [
    ['background', kit.bg],
    ['surface', kit.surface],
    ['ink', kit.ink],
    ['muted', kit.muted],
    ['border', kit.border],
    ['primary', kit.primary],
    ['on primary', kit.onPrimary],
    ['accent 2', kit.accent2],
  ];

  const brief = `# ${kit.name} — design kit

${kit.note}

Kind: ${kit.kind === 'ds' ? 'open design system' : 'company look'}
Source: ${kit.source}
Licence: ${kit.license}

## Tokens
- background ${kit.bg}, surface ${kit.surface}, border ${kit.border}
- ink ${kit.ink}, muted ${kit.muted}
- primary ${kit.primary} on ${kit.onPrimary}, secondary ${kit.accent2}
- radius ${kit.radius}px, border ${kit.borderWidth}px, pill ${kit.pill}
- type scale ${kit.typeScale.join(' / ')}rem, tracking ${kit.tracking}em, uppercase ${kit.uppercase ? 'yes' : 'no'}
- spacing unit ${kit.space}px
- font ${kit.font}
- shadow ${kit.shadow}

## Rules
${kitRules(kit)}

## CSS
\`\`\`css
${brandCss(kit)}
\`\`\`
`;

  return (
    <div className="detail shell brand-page">
      <div className="d-bar">
        <a className="back" href="#/brands">
          <span aria-hidden="true">←</span> Design kits
        </a>
        <span className="crumb">
          <i>/</i> {kit.name}
        </span>
        <span className="d-count">{kit.kind === 'ds' ? 'design system' : 'brand'}</span>
      </div>

      <header className="fam-hero brand-hero" style={{ ['--fa' as string]: kit.primary }}>
        <p className="eyebrow">
          <span className="pulse" aria-hidden="true" />
          {kit.note}
        </p>
        <h1 className="fam-hero-title">{kit.name}</h1>
        <p className="lede">
          {kit.radius === 0 ? 'Square corners' : `${kit.radius}px base radius`},{' '}
          {kit.borderWidth === 0 ? 'no borders' : `${kit.borderWidth}px hairlines`}, and a{' '}
          {kit.typeScale[0]}rem display size. Copy the variables and three starter components, or
          hand the brief to an agent.
        </p>
        <div className="fam-hero-actions">
          <CopyButton text={brandCss(kit)} label="Copy CSS" className="btn btn-lime" />
          <CopyButton text={brief} label="Copy for AI" className="btn btn-ghost" />
          <a className="btn btn-ghost" href="#/studio">
            Open the studio
          </a>
        </div>
      </header>

      <div className="brand-split">
        <div className="brand-stage" style={{ background: kit.bg, borderColor: kit.border }}>
          <BrandPreview kit={kit} scale={1.15} />
        </div>

        <div className="brand-tokens">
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
              <dd>{kit.borderWidth === 0 ? 'none — shadow only' : `${kit.borderWidth}px`}</dd>
            </div>
            <div>
              <dt>Type scale</dt>
              <dd className="mono-small">{kit.typeScale.join(' / ')} rem</dd>
            </div>
            <div>
              <dt>Tracking</dt>
              <dd className="mono-small">{kit.tracking}em</dd>
            </div>
            <div>
              <dt>Spacing unit</dt>
              <dd className="mono-small">{kit.space}px</dd>
            </div>
            <div>
              <dt>Font</dt>
              <dd className="mono-small">{kit.font}</dd>
            </div>
            <div>
              <dt>Shadow</dt>
              <dd className="mono-small">{kit.shadow}</dd>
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
            {kit.kind === 'ds' ? 'Open design system' : 'Public brand identity'} — values from{' '}
            <a href={kit.source} target="_blank" rel="noreferrer">
              {kit.source.replace(/^https?:\/\//, '').split('/')[0]}
            </a>
            , licence {kit.license}.
            {kit.kind === 'brand'
              ? ' Unofficial and unaffiliated; colours approximate a public identity.'
              : ''}
          </p>
        </div>
      </div>
    </div>
  );
}
