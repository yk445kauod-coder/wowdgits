import { useEffect, useMemo, useState } from 'react';
import { TEMPLATES, templateById, type Template } from '../lib/templates.generated';
import { CodeBlock, CopyButton } from './CodeBlock';

const CATS = ['All', ...Array.from(new Set(TEMPLATES.map((t) => t.category)))];

/** Newest collections first: the hand-built codewithsadee pages, then StartBootstrap. */
const rank = (t: Template) => (t.source.includes('codewithsadee') ? 0 : t.source.includes('StartBootstrap') ? 1 : 2);
const ORDERED = [...TEMPLATES].sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));

/** Raw one-file page, served by the worker: /t/<id> never redirects, so iframes stay put. */
const url = (t: Template) => `/t/${t.id}`;

function Thumb({ t }: { t: Template }) {
  const [hot, setHot] = useState(false);
  return (
    <div
      className="tpl-thumb"
      onMouseEnter={() => setHot(true)}
      onFocus={() => setHot(true)}
      onTouchStart={() => setHot(true)}
    >
      <img className="tpl-shot" src={`/templates/shots/${t.id}.jpg`} alt="" loading="lazy" decoding="async" />
      {hot && (
        <iframe
          src={url(t)}
          title={`${t.name} preview`}
          loading="lazy"
          tabIndex={-1}
          aria-hidden="true"
          className="tpl-thumb-frame"
        />
      )}
    </div>
  );
}

export function Templates() {
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return ORDERED.filter((t) => {
      if (cat !== 'All' && t.category !== cat) return false;
      if (!needle) return true;
      const hay = `${t.name} ${t.blurb} ${t.tags.join(' ')} ${t.category} ${t.keywords.join(' ')}`.toLowerCase();
      return needle.split(/\s+/).every((w) => hay.includes(w));
    });
  }, [cat, q]);

  return (
    <div className="detail shell">
      <div className="d-bar">
        <a className="back" href="/">
          <span aria-hidden="true">←</span> All widgets
        </a>
        <span className="crumb">
          <i>/</i> templates
        </span>
        <span className="d-count">{TEMPLATES.length} templates</span>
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
        <h1>Templates</h1>
        <p className="page-sub">
          {TEMPLATES.length} complete landing pages, taken as-is from open-source repositories and
          frozen into one HTML file each. Preview them, copy the source, ship it — the licence
          travels with the file.
        </p>
      </header>

      <div className="tpl-tools">
        <div className="chips" role="group" aria-label="Filter by category">
          {CATS.map((c) => (
            <button
              key={c}
              type="button"
              className={`chip ${cat === c ? 'is-on' : ''}`}
              onClick={() => setCat(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="tpl-search">
          <span className="sr-only">Search templates</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search: restaurant, pricing, dark…"
            type="search"
          />
        </label>
      </div>

      <div className="tpl-grid">
        {list.map((t) => (
          <a className="tpl-card" key={t.id} href={`/templates/${t.id}`}>
            <Thumb t={t} />
            <span className="tpl-meta">
              <strong>{t.name}</strong>
              <em>
                {t.category} · {t.kb} kB
              </em>
            </span>
            <span className="tpl-lic">{t.license}</span>
          </a>
        ))}
      </div>

      {!list.length && <p className="tpl-empty">Nothing matches that. Try “saas”, “menu” or “dark”.</p>}

      <p className="tpl-credit">
        All templates come from{' '}
        <a href="https://github.com/PaulleDemon/awesome-landing-pages" target="_blank" rel="noreferrer">
          PaulleDemon/awesome-landing-pages
        </a>{' '}
        (MIT). Credit the author when you ship one.
      </p>
    </div>
  );
}

export function TemplateDetail({ id }: { id: string }) {
  const t = templateById(id);
  const [device, setDevice] = useState<'desktop' | 'phone'>('desktop');
  const [tab, setTab] = useState<'preview' | 'code'>('preview');
  const [code, setCode] = useState<string>('');

  useEffect(() => {
    if (!t) return;
    fetch(url(t))
      .then((r) => r.text())
      .then(setCode)
      .catch(() => setCode(''));
  }, [t]);

  if (!t) {
    return (
      <div className="detail shell">
        <div className="d-bar">
          <a className="back" href="/templates">
            <span aria-hidden="true">←</span> Templates
          </a>
        </div>
        <h1 className="fam-hero-title">No such template</h1>
      </div>
    );
  }

  return (
    <div className="detail shell tpl-page">
      <div className="d-bar">
        <a className="back" href="/templates">
          <span aria-hidden="true">←</span> Templates
        </a>
        <span className="crumb">
          <i>/</i> {t.name}
        </span>
        <span className="d-count">{t.kb} kB</span>
      </div>

      <header className="fam-hero">
        <p className="eyebrow">
          <span className="pulse" aria-hidden="true" />
          {t.category} · {t.license} · single file
        </p>
        <h1 className="fam-hero-title">{t.name}</h1>
        <p className="lede">{t.blurb}</p>
        <div className="fam-hero-actions">
          {code ? (
            <CopyButton text={code} label="Copy HTML" className="btn btn-lime" />
          ) : (
            <button type="button" className="btn btn-ghost" disabled>
              Loading HTML…
            </button>
          )}
          <a className="btn btn-ghost" href={url(t)} download={`${t.id}.html`}>
            Download
          </a>
          <a className="btn btn-ghost" href={url(t)} target="_blank" rel="noreferrer">
            Open full page
          </a>
          <a className="btn btn-ghost" href={t.source} target="_blank" rel="noreferrer">
            Source repo ↗
          </a>
        </div>
        <p className="tpl-licence">
          {t.license} licence — this page is someone else&apos;s work. Keep the copyright notice when
          you publish it.
        </p>
      </header>

      <div className="tpl-bar">
        <div className="seg" role="group" aria-label="View">
          <button
            type="button"
            className={tab === 'preview' ? 'is-on' : ''}
            aria-pressed={tab === 'preview'}
            onClick={() => setTab('preview')}
          >
            Preview
          </button>
          <button
            type="button"
            className={tab === 'code' ? 'is-on' : ''}
            aria-pressed={tab === 'code'}
            onClick={() => setTab('code')}
          >
            Full HTML
          </button>
        </div>
        {tab === 'preview' && (
          <div className="seg" role="group" aria-label="Device">
            <button
              type="button"
              className={device === 'desktop' ? 'is-on' : ''}
              aria-pressed={device === 'desktop'}
              onClick={() => setDevice('desktop')}
            >
              Desktop
            </button>
            <button
              type="button"
              className={device === 'phone' ? 'is-on' : ''}
              aria-pressed={device === 'phone'}
              onClick={() => setDevice('phone')}
            >
              Phone
            </button>
          </div>
        )}
      </div>

      {tab === 'preview' ? (
        <div className={`tpl-stage ${device === 'phone' ? 'is-phone' : ''}`}>
          <iframe src={url(t)} title={`${t.name} — full preview`} loading="lazy" />
        </div>
      ) : code ? (
        <CodeBlock code={code} label={`${t.id}.html`} maxHeight={680} />
      ) : (
        <p className="tpl-empty">Loading the file…</p>
      )}
    </div>
  );
}
