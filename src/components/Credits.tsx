import { SERVICES } from '../lib/deps';
import { LIBRARY_COUNT, WIDGETS, creditsUsed, librariesUsed } from '../lib/registry';

export function Credits() {
  const libs = librariesUsed();
  const credits = creditsUsed();

  return (
    <div className="shell credits">
      <div className="d-bar">
        <a className="back" href="#/">
          <span aria-hidden="true">←</span> All widgets
        </a>
        <span className="crumb">
          Credits <i>/</i> licences <i>/</i> services
        </span>
        <span className="d-count">
          {LIBRARY_COUNT} libraries · {WIDGETS.length} widgets
        </span>
      </div>

      <header className="c-head">
        <span className="d-fam">
          <span className="chip-dot" style={{ background: '#d8ff4a' }} /> Standing on shoulders
        </span>
        <h1>Built on other people&rsquo;s work.</h1>
        <p>
          Nothing here is a screenshot. Every library-powered widget loads a real, pinned build of a
          maintained open-source project from jsDelivr — GSAP, Chart.js, three.js, tsParticles, 98.css,
          daisyUI and Bootstrap. Hand-built widgets ship with no dependencies at all. Licences are
          listed exactly as published by each project.
        </p>
      </header>

      <section className="c-section">
        <div className="section-head">
          <h2>Libraries</h2>
          <span className="section-note">{libs.length} pinned builds</span>
        </div>
        <div className="lib-list">
          {libs.map(({ dep, widgets }) => (
            <article className="lib-row" key={dep.url}>
              <div className="lib-main">
                <h3>{dep.name}</h3>
                <p>
                  {widgets.length} {widgets.length === 1 ? 'widget' : 'widgets'}
                </p>
              </div>
              <div className="lib-meta">
                <span className="license">{dep.license}</span>
                <a href={dep.repo} target="_blank" rel="noreferrer">
                  Repository ↗
                </a>
                <a href={dep.url} target="_blank" rel="noreferrer">
                  CDN file ↗
                </a>
              </div>
              <div className="lib-widgets">
                {widgets.map((w) => (
                  <a key={w.id} href={`#/w/${w.id}`}>
                    {w.name}
                  </a>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="c-section">
        <div className="section-head">
          <h2>Free services</h2>
          <span className="section-note">no keys, no accounts</span>
        </div>
        <div className="svc-grid">
          {SERVICES.map((s) => (
            <a className="svc" key={s.name} href={s.url} target="_blank" rel="noreferrer">
              <strong>{s.name}</strong>
              <span>{s.note}</span>
              <em>Open ↗</em>
            </a>
          ))}
        </div>
      </section>

      {credits.length > 0 && (
        <section className="c-section">
          <div className="section-head">
            <h2>Adapted from</h2>
            <span className="section-note">with thanks</span>
          </div>
          <div className="lib-list">
            {credits.map(({ credit, widgets }) => (
              <article className="lib-row" key={credit.url}>
                <div className="lib-main">
                  <h3>{credit.name}</h3>
                  <p>{credit.note ?? `${widgets.length} widgets`}</p>
                </div>
                <div className="lib-meta">
                  <span className="license">{credit.license}</span>
                  <a href={credit.url} target="_blank" rel="noreferrer">
                    Source ↗
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="c-section">
        <div className="c-note">
          <h3>Why CDN builds?</h3>
          <p>
            Copying a widget hands you the exact script tags it needs, pinned to a version — so the
            code you paste is the code you previewed. If a project publishes a security fix, bump the
            version in <code>src/lib/deps.ts</code> and every widget that uses it follows.
          </p>
          <p>
            GSAP is free under its{' '}
            <a href="https://gsap.com/standard-license" target="_blank" rel="noreferrer">
              standard licence
            </a>
            ; every other library here is MIT or ISC. Fonts are served by Google Fonts, libraries by
            jsDelivr, photography by Lorem Picsum.
          </p>
        </div>
      </section>
    </div>
  );
}
