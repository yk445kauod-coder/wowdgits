import { useState, type CSSProperties } from 'react';
import { themeById, THEMES, SPACING, EASINGS, type Theme } from '../lib/tokens';
import { defaultDesign, encodeDesign } from '../lib/compose';

function vars(t: Theme): CSSProperties {
  return {
    '--a': t.accent,
    '--ai': t.accentInk,
    '--sur': t.surface,
    '--sur2': t.surfaceAlt,
    '--ink': t.ink,
    '--mu': t.muted,
    '--ln': t.line,
    '--r': `${t.radius}px`,
    '--sh': t.shadow,
    '--glow': t.glow,
  } as CSSProperties;
}

export function System() {
  const [id, setId] = useState('noir');
  const t = themeById(id);
  const cssVars = `:root{\n  --accent: ${t.accent};\n  --accent-ink: ${t.accentInk};\n  --bg: ${t.bg};\n  --surface: ${t.surface};\n  --surface-alt: ${t.surfaceAlt};\n  --ink: ${t.ink};\n  --muted: ${t.muted};\n  --line: ${t.line};\n  --radius: ${t.radius}px;\n  --shadow: ${t.shadow};\n}`;

  const openInStudio = () => {
    window.location.hash = `#/studio?d=${encodeDesign({ ...defaultDesign(), theme: t.id, name: `${t.name} card` })}`;
  };

  return (
    <div className="shell system">
      <div className="d-bar">
        <a className="back" href="#/">
          <span aria-hidden="true">←</span> All widgets
        </a>
        <span className="crumb">
          Design system <i>/</i> tokens <i>/</i> components
        </span>
        <span className="d-count">{THEMES.length} themes</span>
      </div>

      <header className="c-head">
        <span className="d-fam">
          <span className="chip-dot" style={{ background: t.accent }} /> Design system
        </span>
        <h1>One set of decisions, everywhere.</h1>
        <p>
          Eight themes, one token contract. The studio, the motion presets and every export read the same
          variables — colour, surface, ink, radius, shadow. Change a token, and the component changes with
          it.
        </p>
        <div className="ds-head-actions">
          <button type="button" className="st-btn st-btn--primary" onClick={openInStudio}>
            Open this theme in the studio
          </button>
          <a className="st-btn" href={`data:text/css;charset=utf-8,${encodeURIComponent(cssVars)}`} download="tokens.css">
            Download tokens.css
          </a>
        </div>
      </header>

      <section className="c-section">
        <div className="section-head">
          <h2>Themes</h2>
          <span className="section-note">click to preview</span>
        </div>
        <div className="ds-themes">
          {THEMES.map((th) => (
            <button
              key={th.id}
              type="button"
              className={th.id === id ? 'ds-theme is-on' : 'ds-theme'}
              onClick={() => setId(th.id)}
              aria-pressed={th.id === id}
            >
              <span className="ds-swatch" style={{ background: th.bg }}>
                <i style={{ background: th.surface }} />
                <i style={{ background: th.accent }} />
                <i style={{ background: th.ink }} />
              </span>
              <strong>{th.name}</strong>
              <em>{th.blurb}</em>
            </button>
          ))}
        </div>
      </section>

      <section className="c-section">
        <div className="section-head">
          <h2>Live components</h2>
          <span className="section-note">{t.name}</span>
        </div>
        <div className="ds-canvas" style={{ ...vars(t), background: t.bg }}>
          <div className="ds-card">
            <span className="ds-badge">
              <i /> Design system
            </span>
            <h3>Every piece, one contract</h3>
            <p>Surface, ink, accent and radius come from the same variables the studio writes into every export.</p>
            <div className="ds-row">
              <button type="button" className="ds-btn ds-btn--primary">
                Primary action
              </button>
              <button type="button" className="ds-btn">
                Secondary
              </button>
            </div>
            <div className="ds-stats">
              <div>
                <b>12.8k</b>
                <span>Visitors</span>
              </div>
              <div>
                <b>3.8%</b>
                <span>Conversion</span>
              </div>
              <div>
                <b>$8.6k</b>
                <span>Revenue</span>
              </div>
            </div>
            <label className="ds-field">
              <span>Email</span>
              <input type="email" placeholder="you@company.com" />
            </label>
            <label className="ds-switch">
              <span>Product updates</span>
              <input type="checkbox" defaultChecked />
              <i />
            </label>
            <div className="ds-progress">
              <div className="ds-progress-top">
                <span>Monthly target</span>
                <span>68%</span>
              </div>
              <div className="ds-bar">
                <i style={{ width: '68%' }} />
              </div>
            </div>
            <div className="ds-tags">
              <span>Design</span>
              <span>Motion</span>
              <span>Systems</span>
            </div>
          </div>

          <div className="ds-tokens">
            <h4>Tokens</h4>
            <dl>
              {[
                ['accent', t.accent],
                ['surface', t.surface],
                ['ink', t.ink],
                ['muted', t.muted],
                ['line', t.line],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>
                    <i style={{ background: v }} />
                    {v}
                  </dd>
                </div>
              ))}
              <div>
                <dt>radius</dt>
                <dd>{t.radius}px</dd>
              </div>
              <div>
                <dt>shadow</dt>
                <dd className="ds-mono">{t.shadow === 'none' ? 'none' : 'soft / 24–60px'}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="c-section">
        <div className="section-head">
          <h2>Foundations</h2>
          <span className="section-note">type · space · motion</span>
        </div>
        <div className="ds-found">
          <div className="ds-found-card">
            <h4>Type scale</h4>
            <p className="ds-display">Display 64</p>
            <p className="ds-h1">Heading 40</p>
            <p className="ds-h2">Subhead 24</p>
            <p className="ds-body">Body 14 — Instrument Sans, 1.6 line-height for anything longer than two lines.</p>
            <p className="ds-mono">Mono 11 — labels, numbers, tokens.</p>
          </div>
          <div className="ds-found-card">
            <h4>Spacing</h4>
            <div className="ds-space">
              {SPACING.map((s) => (
                <div key={s}>
                  <i style={{ width: s }} />
                  <span>{s}</span>
                </div>
              ))}
            </div>
            <h4>Radii</h4>
            <div className="ds-radii">
              {[2, 6, 12, 20, 999].map((r) => (
                <span key={r} style={{ borderRadius: r === 999 ? 999 : Math.min(r, 24) }} />
              ))}
            </div>
          </div>
          <div className="ds-found-card">
            <h4>Motion</h4>
            <ul className="ds-ease">
              {EASINGS.map((e) => (
                <li key={e.value}>
                  <b>{e.label}</b>
                  <code>{e.value}</code>
                </li>
              ))}
            </ul>
            <p className="ds-note">Durations: 180ms micro · 320ms UI · 600–1100ms entrances. Everything respects prefers-reduced-motion.</p>
          </div>
        </div>
      </section>

      <section className="c-section">
        <div className="c-note">
          <h3>How the tokens travel</h3>
          <p>
            The studio writes these variables into the component’s own <code>&lt;style&gt;</code>, so a
            copied component carries its theme with it — no global CSS to forget, no framework to install.
          </p>
          <p>
            The same variables drive the motion presets and the gallery. If you change <code>--accent</code>{' '}
            in one place, every export that uses the token follows.
          </p>
        </div>
      </section>
    </div>
  );
}
