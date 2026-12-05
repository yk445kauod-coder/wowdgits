import { useState } from 'react';
import { defaults, embedUrl } from '../lib/doc';
import { KITS } from '../lib/kits.generated';
import { PAGES, landingDoc, pageById, pageWidgetCount, type LandingPage } from '../lib/landing';
import { WIDGET_MAP } from '../lib/registry';
import { CodeBlock, CopyButton } from './CodeBlock';

const ORIGIN = 'https://wowdgits.pages.dev';

function kitName(id: string) {
  return KITS.find((k) => k.id === id)?.name ?? id;
}

/** A page thumbnail with no iframe: header, hero and two cards in the kit's own colours. */
function PageSketch({ page }: { page: LandingPage }) {
  const kit = KITS.find((k) => k.id === page.kit) ?? KITS[0];
  return (
    <div className="lp-sketch" style={{ background: kit.bg, color: kit.ink }} aria-hidden="true">
      <span className="lp-sk-bar" style={{ background: kit.surface }}>
        <i style={{ background: kit.primary }} />
        <i style={{ background: kit.muted, opacity: 0.35 }} />
      </span>
      <span className="lp-sk-hero" style={{ background: kit.surface }}>
        <b style={{ background: kit.ink }} />
        <b style={{ background: kit.ink, width: '58%' }} />
        <em style={{ background: kit.muted, opacity: 0.45 }} />
        <u style={{ background: kit.primary }} />
      </span>
      <span className="lp-sk-row">
        <i style={{ background: kit.surface }} />
        <i style={{ background: kit.surface }} />
      </span>
    </div>
  );
}

function LandingThumb({ page }: { page: LandingPage }) {
  const [hot, setHot] = useState(false);
  const [missing, setMissing] = useState(false);
  const first = page.sections.flatMap((sec) => sec.widgets)[0];
  return (
    <div
      className="lp-thumbs"
      onMouseEnter={() => setHot(true)}
      onFocus={() => setHot(true)}
      onTouchStart={() => setHot(true)}
    >
      {missing ? (
        <PageSketch page={page} />
      ) : (
        <img
          className="lp-shot"
          src={`/pages/shots/${page.id}.jpg`}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setMissing(true)}
        />
      )}
      {hot && first && <Frame id={first} />}
    </div>
  );
}

function Frame({ id }: { id: string }) {
  const w = WIDGET_MAP.get(id);
  if (!w) return null;
  return (
    <iframe
      className="lp-frame"
      src={embedUrl(w, defaults(w), ORIGIN)}
      title={w.name}
      height={w.height ?? 320}
      loading="lazy"
      style={{ border: 0 }}
    />
  );
}

export function Landings() {
  return (
    <div className="detail shell">
      <div className="d-bar">
        <a className="back" href="/">
          <span aria-hidden="true">←</span> All widgets
        </a>
        <span className="crumb">
          <i>/</i> pages
        </span>
        <span className="d-count">{PAGES.length} pages</span>
      </div>

      <div className="chips tpl-pages">
        <a className="chip is-on" href="/templates">
          Open-source templates
        </a>
        <a className="chip" href="/pages">
          Widget pages
        </a>
        <a className="chip" href="/sites">
          Complete sites
        </a>
      </div>

      <header className="page-head">
        <h1>Pages</h1>
        <p className="page-sub">
          {PAGES.length} complete pages, each on one design system. Open one, copy the HTML, or hand
          the id to an agent.
        </p>
      </header>

      <div className="lp-grid">
        {PAGES.map((page) => (
          <a className="lp-card" key={page.id} href={`/pages/${page.id}`}>
            <LandingThumb page={page} />
            <span className="lp-meta">
              <strong>{page.name}</strong>
              <em>
                {pageWidgetCount(page)} widgets · {kitName(page.kit)}
              </em>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}

export function LandingDetail({ id }: { id: string }) {
  const page = pageById(id);
  const [tab, setTab] = useState<'preview' | 'code'>('preview');

  if (!page) {
    return (
      <div className="detail shell">
        <div className="d-bar">
          <a className="back" href="/pages">
            <span aria-hidden="true">←</span> Ready pages
          </a>
        </div>
        <h1 className="fam-hero-title">No such page</h1>
      </div>
    );
  }

  const doc = landingDoc(page, ORIGIN);

  return (
    <div className="detail shell lp-page">
      <div className="d-bar">
        <a className="back" href="/pages">
          <span aria-hidden="true">←</span> Ready pages
        </a>
        <span className="crumb">
          <i>/</i> {page.name}
        </span>
        <span className="d-count">{kitName(page.kit)}</span>
      </div>

      <header className="fam-hero">
        <p className="eyebrow">
          <span className="pulse" aria-hidden="true" />
          {pageWidgetCount(page)} widgets · one kit
        </p>
        <h1 className="fam-hero-title">{page.name}</h1>
        <p className="lede">{page.blurb}</p>
        <div className="fam-hero-actions">
          <CopyButton text={doc} label="Copy page HTML" className="btn btn-lime" />
          <button
            type="button"
            className={`btn ${tab === 'preview' ? 'btn-lime' : 'btn-ghost'}`}
            onClick={() => setTab('preview')}
          >
            Preview
          </button>
          <button
            type="button"
            className={`btn ${tab === 'code' ? 'btn-lime' : 'btn-ghost'}`}
            onClick={() => setTab('code')}
          >
            Full HTML
          </button>
        </div>
      </header>

      {tab === 'preview' ? (
        <div
          className="lp-preview"
          style={{
            background: KITS.find((k) => k.id === page.kit)?.bg,
            color: KITS.find((k) => k.id === page.kit)?.ink,
          }}
        >
          {page.sections.map((s) => (
            <section className="lp-sec" key={s.heading}>
              <div className="lp-sec-head">
                {s.eyebrow && <p className="lp-eyebrow">{s.eyebrow}</p>}
                <h2>{s.heading}</h2>
                {s.copy && <p>{s.copy}</p>}
              </div>
              <div className="lp-cols" style={{ ['--cols' as string]: s.columns ?? 1 }}>
                {s.widgets.map((wid) => (
                  <Frame key={wid} id={wid} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <CodeBlock code={doc} label={`${page.id}.html`} maxHeight={620} />
      )}
    </div>
  );
}

export type { LandingPage };
