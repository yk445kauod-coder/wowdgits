import { type CSSProperties } from 'react';
import { WIDGETS, countOf } from '../lib/registry';
import { FAMILIES } from '../lib/types';
import { Card } from './Gallery';

export function FamilyPage({ id }: { id: string }) {
  const fam = FAMILIES.find((f) => f.id === id);

  if (!fam) {
    return (
      <div className="detail shell">
        <div className="d-bar">
          <a className="back" href="#/">
            <span aria-hidden="true">←</span> All widgets
          </a>
        </div>
        <h1 className="fam-hero-title">No such family</h1>
        <p className="lede">
          <code>{id}</code> is not one of the ten families. <a href="#/">Back to the library</a>.
        </p>
      </div>
    );
  }

  const items = WIDGETS.filter((w) => w.family === fam.id);

  return (
    <div className="detail shell fam-page" style={{ '--fa': fam.accent } as CSSProperties}>
      <div className="d-bar">
        <a className="back" href="#/">
          <span aria-hidden="true">←</span> All widgets
        </a>
        <span className="crumb">
          {fam.numeral} <i>/</i> {fam.name}
        </span>
        <span className="d-count">{countOf(fam.id)} widgets</span>
      </div>

      <header className="fam-hero">
        <p className="eyebrow">
          <span className="pulse" aria-hidden="true" />
          {fam.tagline}
        </p>
        <h1 className="fam-hero-title">{fam.name}</h1>
        <p className="lede">
          Every {fam.name} widget in one place — live preview, copyable source and an embed URL.
          Hover a card to copy the iframe, open one to tune its properties.
        </p>
        <div className="fam-hero-actions">
          <a className="btn btn-ghost" href="#/">
            Browse all {WIDGETS.length} <span aria-hidden="true">→</span>
          </a>
          <a className="btn btn-ghost" href="#/ai">
            Ask the AI for a {fam.name.toLowerCase()} widget
          </a>
        </div>
      </header>

      <div className="grid">
        {items.map((w, i) => (
          <Card key={w.id} widget={w} i={i} live />
        ))}
      </div>
    </div>
  );
}
