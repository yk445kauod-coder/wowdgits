import { toast } from 'sonner';
import { copyText } from '../lib/clipboard';
import { BRANDS, brandById, brandCss, type BrandKit } from '../lib/brands';
import { CopyButton } from './CodeBlock';

function radiusFor(k: BrandKit, fallback: number) {
  return k.radius >= 500 ? 999 : Math.max(k.radius, fallback);
}

export function BrandPreview({ kit, scale = 1 }: { kit: BrandKit; scale?: number }) {
  const r = radiusFor(kit, 8);
  return (
    <div
      className="bp"
      style={{
        background: kit.bg,
        color: kit.ink,
        fontFamily: kit.font,
        borderColor: kit.border,
        padding: 16 * scale,
        borderRadius: Math.min(r, 16),
      }}
    >
      <div className="bp-top">
        <span className="bp-logo" style={{ background: kit.primary, borderRadius: Math.min(r, 7) }} />
        <strong>{kit.name}</strong>
        <span className="bp-links" style={{ color: kit.muted }}>
          Docs · Pricing
        </span>
      </div>
      <div
        className="bp-card"
        style={{
          background: kit.surface,
          borderColor: kit.border,
          borderRadius: Math.min(r, 18),
          boxShadow: kit.shadow,
          padding: 13 * scale,
        }}
      >
        <span className="bp-kicker" style={{ color: kit.muted }}>
          Plan
        </span>
        <p className="bp-price">
          $24
          <span style={{ color: kit.muted }}> /mo</span>
        </p>
        <div className="bp-actions">
          <span
            className="bp-primary"
            style={{ background: kit.primary, color: kit.onPrimary, borderRadius: r }}
          >
            Get started
          </span>
          <span className="bp-ghost" style={{ borderColor: kit.border, borderRadius: r }}>
            Compare
          </span>
        </div>
        <div className="bp-input" style={{ borderColor: kit.border, borderRadius: r }}>
          <span style={{ color: kit.muted }}>you@company.com</span>
          <span className="bp-send" style={{ background: kit.accent2, borderRadius: r }} />
        </div>
      </div>
    </div>
  );
}

export function Brands() {
  return (
    <div className="detail shell">
      <div className="d-bar">
        <a className="back" href="#/">
          <span aria-hidden="true">←</span> All widgets
        </a>
        <span className="crumb">
          <i>/</i> brand kits
        </span>
        <span className="d-count">{BRANDS.length} kits</span>
      </div>

      <header className="fam-hero">
        <p className="eyebrow">
          <span className="pulse" aria-hidden="true" />
          tokens, not trademarks
        </p>
        <h1 className="fam-hero-title">Brand kits</h1>
        <p className="lede">
          Twelve ready-made design systems modelled on the visual language of well-known products —
          colour, radius, type and shadow, as CSS variables you can drop into any page. Unofficial and
          unaffiliated: no logos, no brand assets, just the shape of the interface.
        </p>
      </header>

      <div className="brand-grid">
        {BRANDS.map((kit) => (
          <a className="brand-card" key={kit.id} href={`#/brands/${kit.id}`}>
            <BrandPreview kit={kit} scale={0.86} />
            <span className="brand-meta">
              <strong>{kit.name}</strong>
              <span>{kit.note}</span>
            </span>
          </a>
        ))}
      </div>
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
            <span aria-hidden="true">←</span> Brand kits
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
    ['accent 2', kit.accent2],
  ];

  return (
    <div className="detail shell brand-page">
      <div className="d-bar">
        <a className="back" href="#/brands">
          <span aria-hidden="true">←</span> Brand kits
        </a>
        <span className="crumb">
          <i>/</i> {kit.name}
        </span>
      </div>

      <header className="fam-hero brand-hero" style={{ ['--fa' as string]: kit.primary }}>
        <p className="eyebrow">
          <span className="pulse" aria-hidden="true" />
          {kit.note}
        </p>
        <h1 className="fam-hero-title">{kit.name}</h1>
        <p className="lede">
          A complete token set in the spirit of {kit.name}. Copy the variables, paste them at the top
          of your stylesheet, and every component below inherits the look.
        </p>
        <div className="fam-hero-actions">
          <CopyButton text={brandCss(kit)} label="Copy CSS variables" className="btn btn-lime" />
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
              <dd>{kit.radius >= 500 ? 'fully rounded' : `${kit.radius}px`}</dd>
            </div>
            <div>
              <dt>Font</dt>
              <dd>Inter, system-ui</dd>
            </div>
            <div>
              <dt>Shadow</dt>
              <dd className="mono-small">{kit.shadow}</dd>
            </div>
          </dl>

          <p className="brand-note">
            Unofficial. Not affiliated with or endorsed by {kit.name}; colours are approximations of
            the public visual identity, provided for learning and prototyping.
          </p>
        </div>
      </div>
    </div>
  );
}
