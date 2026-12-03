import type { CSSProperties } from 'react';
import { isDark, styleOf } from '../lib/kit-style';
import type { Kit } from '../lib/kits';

const controlRadius = (k: Kit) => (k.pill > 0.6 ? 999 : Math.max(2, Math.round(k.radius * 0.75)));

const TITLES = ['Ship faster', 'Build once', 'Your workspace', 'Start here'];
const SUBS = ['Tokens, not screenshots.', 'One system, every surface.', 'Copy it, ship it.', 'A system you can read.'];

function shadowFor(k: Kit, r: number): string {
  switch (k.elevation) {
    case 'hard':
      return `${Math.max(3, r / 3)}px ${Math.max(3, r / 3)}px 0 ${k.ink}`;
    case 'bevel':
      return 'inset 1px 1px 0 rgba(255,255,255,.7), inset -1px -1px 0 rgba(0,0,0,.25)';
    case 'glow':
      return `0 0 24px -8px ${k.primary}`;
    case 'flat':
      return 'none';
    default:
      return k.shadow;
  }
}

export function KitPreview({ kit, size = 'sm' }: { kit: Kit; size?: 'sm' | 'lg' }) {
  const s = styleOf(kit);
  const large = size === 'lg';
  const cr = controlRadius(kit);
  const dark = isDark(kit.bg);
  const border = kit.borderWidth > 0 ? `${kit.borderWidth}px solid ${kit.border}` : '1px solid transparent';
  const titleStyle: CSSProperties = {
    fontFamily: s.font,
    fontWeight: s.weight,
    letterSpacing: `${kit.tracking}em`,
    textTransform: s.transform === 'uppercase' ? 'uppercase' : 'none',
  };
  const surfaceBg =
    s.surface === 'gradient'
      ? `linear-gradient(160deg, ${kit.surface}, ${kit.bg})`
      : s.surface === 'glass'
        ? `rgba(${dark ? '255,255,255' : '255,255,255'},.06)`
        : kit.surface;

  return (
    <div
      className={`kp kp--${s.surface} kp--${size}`}
      style={{
        background: kit.bg,
        color: kit.ink,
        fontFamily: s.font,
        borderRadius: Math.min(kit.radius, 20),
        padding: 13 * s.density,
        ['--k-motion' as string]: `${s.motion}ms`,
        ['--k-ease' as string]: s.ease,
      }}
    >
      <div className="kp-bar">
        <span
          className="kp-dot"
          style={{ background: kit.primary, borderRadius: Math.min(cr, 8) }}
        />
        <b style={{ fontWeight: s.weight, letterSpacing: `${kit.tracking}em` }}>
          {kit.name.replace(/ (Light|Dark|CSS|UI|5|3)$/, '')}
        </b>
        <span className="kp-links" style={{ color: kit.muted }}>
          Docs
        </span>
        <span style={{ color: kit.muted }}>Pricing</span>
      </div>

      <div
        className="kp-card"
        style={{
          background: surfaceBg,
          border,
          borderRadius: kit.radius,
          boxShadow: s.surface === 'inset' ? 'inset 0 1px 0 rgba(0,0,0,.18)' : shadowFor(kit, kit.radius),
          padding: (large ? 20 : 13) * s.density,
        }}
      >
        <span
          className="kp-kicker"
          style={{
            color: kit.muted,
            textTransform: kit.uppercase ? 'uppercase' : 'none',
            letterSpacing: kit.uppercase ? '0.1em' : '0',
          }}
        >
          {kit.kind === 'ds' ? 'Design system' : 'Brand look'}
        </span>
        <p className="kp-title" style={titleStyle}>
          {TITLES[Math.round(kit.radius) % TITLES.length]}
        </p>
        <p className="kp-sub" style={{ color: kit.muted }}>
          {SUBS[Math.round(kit.borderWidth) % SUBS.length]}
        </p>
        <div className="kp-row">
          <button
            className="kp-btn"
            type="button"
            tabIndex={-1}
            style={{
              background: kit.primary,
              color: kit.onPrimary,
              borderRadius: cr,
              border,
              boxShadow: shadowFor(kit, kit.radius),
              textTransform: kit.uppercase ? 'uppercase' : 'none',
              letterSpacing: kit.uppercase ? '0.08em' : '0',
              fontWeight: s.weight,
            }}
          >
            Get started
          </button>
          <span
            className="kp-chip"
            style={{ borderRadius: cr, border, color: kit.ink, background: 'transparent' }}
          >
            v2.0
          </span>
        </div>
        {large && (
          <div
            className="kp-input"
            style={{ borderRadius: cr, border, color: kit.muted, background: kit.bg }}
          >
            you@company.com
          </div>
        )}
      </div>
    </div>
  );
}
