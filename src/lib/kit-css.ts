import type { Kit } from './kits';

/** Tokens plus three starter components, so a paste looks like the system, not just recoloured. */
export function kitCss(k: Kit): string {
  const controlRadius = k.pill > 0.6 ? 999 : Math.max(2, Math.round(k.radius * 0.75));
  const border = k.borderWidth > 0 ? `${k.borderWidth}px solid ${k.border}` : 'none';
  const elev = k.elevation ?? 'soft';
  const controlShadow =
    elev === 'hard'
      ? '4px 4px 0 var(--wk-ink)'
      : elev === 'bevel'
        ? 'inset 1px 1px 0 rgba(255,255,255,.65), inset -1px -1px 0 rgba(0,0,0,.28)'
        : elev === 'glow'
          ? '0 0 22px -6px var(--wk-primary)'
          : elev === 'flat'
            ? 'none'
            : '0 1px 2px rgba(0,0,0,.06)';
  const press =
    elev === 'hard'
      ? '.wk-btn:active{transform:translate(2px,2px);box-shadow:2px 2px 0 var(--wk-ink)}'
      : elev === 'bevel'
        ? '.wk-btn:active{box-shadow:inset -1px -1px 0 rgba(255,255,255,.65), inset 1px 1px 0 rgba(0,0,0,.28)}'
        : '';
  return `:root{
  --wk-bg:${k.bg}; --wk-surface:${k.surface}; --wk-ink:${k.ink}; --wk-muted:${k.muted};
  --wk-border:${k.border}; --wk-primary:${k.primary}; --wk-on-primary:${k.onPrimary};
  --wk-accent2:${k.accent2}; --wk-radius:${k.radius}px; --wk-control-radius:${controlRadius}px;
  --wk-space:${k.space}px; --wk-border-width:${k.borderWidth}px; --wk-tracking:${k.tracking}em;
  --wk-font:${k.font}; --wk-shadow:${k.shadow};
  --wk-display:${k.typeScale[0]}rem; --wk-h2:${k.typeScale[1]}rem;
  --wk-body:${k.typeScale[2]}rem; --wk-caption:${k.typeScale[3]}rem;
}

body{background:var(--wk-bg);color:var(--wk-ink);font-family:var(--wk-font);font-size:var(--wk-body);line-height:1.6}
h1{font-size:var(--wk-display);letter-spacing:var(--wk-tracking);margin:0 0 calc(var(--wk-space) * 3)}
h2{font-size:var(--wk-h2);letter-spacing:var(--wk-tracking);margin:0 0 calc(var(--wk-space) * 2)}

.wk-card{
  background:var(--wk-surface);color:var(--wk-ink);
  border:${border};border-radius:var(--wk-radius);
  padding:calc(var(--wk-space) * 6);box-shadow:var(--wk-shadow);
}

.wk-btn{
  display:inline-flex;align-items:center;gap:calc(var(--wk-space) * 2);
  background:var(--wk-primary);color:var(--wk-on-primary);
  border:${border};border-radius:var(--wk-control-radius);
  padding:calc(var(--wk-space) * 2.5) calc(var(--wk-space) * 5);
  font:inherit;font-weight:${elev === 'bevel' || elev === 'hard' ? 700 : 600};${k.uppercase ? 'text-transform:uppercase;letter-spacing:.08em;' : ''}
  box-shadow:${controlShadow};cursor:pointer;
}
.wk-btn:hover{filter:brightness(1.05)}
${press}
.wk-btn--ghost{background:transparent;color:var(--wk-ink)}

.wk-input{
  display:block;width:100%;background:var(--wk-surface);color:var(--wk-ink);
  border:${k.borderWidth > 0 ? `${Math.max(k.borderWidth, 1)}px solid var(--wk-border)` : `1px solid var(--wk-border)`};
  border-radius:var(--wk-control-radius);
  padding:calc(var(--wk-space) * 2.5) calc(var(--wk-space) * 3);font:inherit;
}
.wk-input::placeholder{color:var(--wk-muted)}
.wk-label{font-size:var(--wk-caption);color:var(--wk-muted);${k.uppercase ? 'text-transform:uppercase;letter-spacing:.1em;' : ''}}`;
}

export function kitRules(k: Kit): string {
  const lines = [
    k.radius === 0
      ? '- Square corners. Nothing above 2px of radius.'
      : `- Base radius ${k.radius}px; controls ${k.pill > 0.6 ? 'are pills' : `use ${Math.max(2, Math.round(k.radius * 0.75))}px`}.`,
    k.borderWidth === 0
      ? '- No borders. Separate surfaces with the shadow, not lines.'
      : `- Hairlines are exactly ${k.borderWidth}px ${k.border}.`,
    `- Display ${k.typeScale[0]}rem, heading ${k.typeScale[1]}rem, body ${k.typeScale[2]}rem, caption ${k.typeScale[3]}rem.`,
    `- Heading tracking ${k.tracking}em.`,
    `- Spacing is a ${k.space}px grid.`,
    k.uppercase ? '- Labels and buttons are uppercase.' : '- Sentence case everywhere.',
    `- Depth: ${k.shadow}.`,
  ];
  return lines.join('\n');
}
