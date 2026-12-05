import { useMemo, useState } from 'react';
import { SITES, siteById, siteDoc, type Site } from '../lib/sites';
import { KITS } from '../lib/kits.generated';
import { CodeBlock, CopyButton } from './CodeBlock';

const ORIGIN = 'https://wowdgits.pages.dev';

const kitName = (id: string) => KITS.find((k) => k.id === id)?.name ?? id;

function SiteThumb({ site }: { site: Site }) {
  const [hot, setHot] = useState(false);
  const doc = useMemo(() => siteDoc(site, 'home', ORIGIN), [site]);
  return (
    <div
      className="tpl-thumb"
      onMouseEnter={() => setHot(true)}
      onFocus={() => setHot(true)}
      onTouchStart={() => setHot(true)}
    >
      <span className="tpl-thumb-skeleton" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      {hot && (
        <iframe
          srcDoc={doc}
          title={`${site.name} preview`}
          tabIndex={-1}
          aria-hidden="true"
          className="tpl-thumb-frame"
        />
      )}
    </div>
  );
}

export function Sites() {
  return (
    <div className="detail shell">
      <div className="d-bar">
        <a className="back" href="#/templates">
          <span aria-hidden="true">←</span> Templates
        </a>
        <span className="crumb">
          <i>/</i> sites
        </span>
        <span className="d-count">{SITES.length} sites</span>
      </div>

      <div className="chips tpl-pages">
        <a className="chip" href="#/templates">
          Open-source templates
        </a>
        <a className="chip" href="#/pages">
          Widget pages
        </a>
        <a className="chip is-on" href="#/sites">
          Complete sites
        </a>
      </div>

      <header className="page-head">
        <h1>Complete sites</h1>
        <p className="page-sub">
          {SITES.length} small multi-page sites — home, work, pricing, contact — assembled from
          widgets on one design system. Every page is a separate document you can download.
        </p>
      </header>

      <div className="tpl-grid">
        {SITES.map((s) => (
          <a className="tpl-card" key={s.id} href={`#/sites/${s.id}`}>
            <SiteThumb site={s} />
            <span className="tpl-meta">
              <strong>{s.name}</strong>
              <em>
                {s.pages.length} pages · {kitName(s.kit)}
              </em>
            </span>
            <span className="tpl-lic">{s.kind}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

export function SiteDetail({ id, pageId }: { id: string; pageId?: string }) {
  const site = siteById(id);
  const [tab, setTab] = useState<'preview' | 'code'>('preview');

  if (!site) {
    return (
      <div className="detail shell">
        <div className="d-bar">
          <a className="back" href="#/sites">
            <span aria-hidden="true">←</span> Sites
          </a>
        </div>
        <h1 className="fam-hero-title">No such site</h1>
      </div>
    );
  }

  const page = site.pages.find((p) => p.id === pageId) ?? site.pages[0];
  const doc = siteDoc(site, page.id, ORIGIN);

  return (
    <div className="detail shell tpl-page">
      <div className="d-bar">
        <a className="back" href="#/sites">
          <span aria-hidden="true">←</span> Sites
        </a>
        <span className="crumb">
          <i>/</i> {site.name} <i>/</i> {page.name}
        </span>
        <span className="d-count">{kitName(site.kit)}</span>
      </div>

      <header className="fam-hero">
        <p className="eyebrow">
          <span className="pulse" aria-hidden="true" />
          {site.kind} · {site.pages.length} pages · one kit
        </p>
        <h1 className="fam-hero-title">{site.name}</h1>
        <p className="lede">{site.blurb}</p>
        <div className="fam-hero-actions">
          <CopyButton text={doc} label={`Copy ${page.name} HTML`} className="btn btn-lime" />
          <a
            className="btn btn-ghost"
            href={`data:text/html;charset=utf-8,${encodeURIComponent(doc)}`}
            download={`${site.id}-${page.id}.html`}
          >
            Download page
          </a>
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

      <div className="chips tpl-pages" role="group" aria-label="Pages">
        {site.pages.map((p) => (
          <a
            key={p.id}
            className={`chip ${p.id === page.id ? 'is-on' : ''}`}
            href={`#/sites/${site.id}/${p.id}`}
          >
            {p.name}
          </a>
        ))}
      </div>

      {tab === 'preview' ? (
        <div className="tpl-stage">
          <iframe srcDoc={doc} title={`${site.name} — ${page.name}`} loading="lazy" />
        </div>
      ) : (
        <CodeBlock code={doc} label={`${site.id}-${page.id}.html`} maxHeight={680} />
      )}
    </div>
  );
}
