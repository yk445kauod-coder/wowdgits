import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { copyText } from '../lib/clipboard';
import { embedUrl, iframeSnippet } from '../lib/doc';
import { LIBRARY_COUNT, WIDGETS, countOf, familyOf, indexOf } from '../lib/registry';
import { SORTS, rank, type Sort } from '../lib/search';
import { FAMILIES, type FamilyId, type Widget } from '../lib/types';
import { BRANDS } from '../lib/brands';
import { BrandPreview } from './Brands';
import { CodeBlock } from './CodeBlock';
import { ResultsFeed } from './ResultsFeed';
import { SearchHero } from './SearchHero';
import { Stage } from './WidgetFrame';

const PAGE = 12;

export function Card({ widget, i, live }: { widget: Widget; i: number; live: boolean }) {
  const fam = familyOf(widget);
  const copyEmbed = async (e: React.MouseEvent) => {
    e.preventDefault();
    const snippet = iframeSnippet(embedUrl(widget, {}, window.location.origin), widget);
    if (await copyText(snippet)) toast.success(`Embed copied — ${widget.name}`);
    else toast.error('Clipboard blocked by the browser');
  };
  return (
    <motion.article
      className="card"
      style={{ '--fa': fam.accent } as CSSProperties}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: Math.min(i, 12) * 0.035, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="card-stage">
        <Stage widget={widget} height={280} live={live} />
        <a className="card-open" href={`#/w/${widget.id}`}>
          Open <span aria-hidden="true">→</span>
        </a>
        <button className="card-copy" type="button" onClick={copyEmbed}>
          ⧉ Copy embed
        </button>
      </div>
      <a className="card-meta" href={`#/w/${widget.id}`}>
        <span className="card-num">{String(indexOf(widget)).padStart(3, '0')}</span>
        <span className="card-titles">
          <strong>{widget.name}</strong>
          <span>
            {fam.name} · {widget.tags.slice(0, 2).join(' / ')}
          </span>
        </span>
        {widget.deps?.[0] && <span className="card-lib">{widget.deps[0].name.split(' ')[0]}</span>}
        <span className="card-arrow" aria-hidden="true">
          ↗
        </span>
      </a>
    </motion.article>
  );
}

const readQuery = () => {
  const m = window.location.hash.match(/[?&]q=([^&]*)/);
  return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : '';
};

const readRecent = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem('wowdgits.recent') || '[]').slice(0, 6);
  } catch {
    return [];
  }
};

export function Gallery() {
  const [live, setLive] = useState(() => {
    try {
      return localStorage.getItem('wowdgits.live') !== '0';
    } catch {
      return true;
    }
  });
  const toggleLive = () =>
    setLive((v) => {
      try {
        localStorage.setItem('wowdgits.live', v ? '0' : '1');
      } catch {}
      return !v;
    });

  const [query, setQuery] = useState(readQuery);
  const [sort, setSort] = useState<Sort>('relevance');
  const [family, setFamily] = useState<FamilyId | 'all'>('all');
  const [shown, setShown] = useState(PAGE);
  const [recent, setRecent] = useState<string[]>(readRecent);
  const serpRef = useRef<HTMLElement>(null);

  const hits = useMemo(() => {
    const all = rank(query, sort);
    return family === 'all' ? all : all.filter((h) => h.widget.family === family);
  }, [query, sort, family]);

  useEffect(() => setShown(PAGE), [query, sort, family]);

  useEffect(() => {
    const onHash = () => setQuery(readQuery());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const commit = (term: string) => {
    const t = term.trim();
    if (t) {
      const next = [t, ...recent.filter((r) => r.toLowerCase() !== t.toLowerCase())].slice(0, 6);
      setRecent(next);
      try {
        localStorage.setItem('wowdgits.recent', JSON.stringify(next));
      } catch {}
    }
    history.replaceState(null, '', t ? `#/?q=${encodeURIComponent(t)}` : '#/');
    serpRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const lucky = () => {
    const pick = WIDGETS[Math.floor(Math.random() * WIDGETS.length)];
    window.location.hash = `#/w/${pick.id}`;
  };

  return (
    <>
      <header className="topbar">
        <div className="shell topbar-in">
          <a className="brand" href="#/">
            wowdgits<span className="brand-dot">✳</span>
          </a>
          <nav className="topnav" aria-label="Sections">
            <a href="#library">Library</a>
            <a href="#families">Families</a>
            <a href="#/brands">Design kits</a>
            <a href="#studios">Studios</a>
            <a href="#/mcp" className="topnav-ai">
              MCP
            </a>
            <a href="#/pages">Pages</a>
            <a href="#/how">Embed guide</a>
          </nav>
          <div className="topbar-right">
            <button
              type="button"
              className="topsearch"
              onClick={() => window.dispatchEvent(new Event('wowdgits:cmdk'))}
            >
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              Search
              <kbd>⌘K</kbd>
            </button>
            <button
              type="button"
              className={`live-toggle ${live ? 'is-on' : ''}`}
              onClick={toggleLive}
              aria-pressed={live}
              title="Mount real iframes for the previews"
            >
              <span className="live-dot" aria-hidden="true" />
              Live previews
            </button>
            <span className="count-chip">{WIDGETS.length} widgets</span>
          </div>
        </div>
      </header>

      <main>
        <SearchHero
          value={query}
          onChange={setQuery}
          onSubmit={() => commit(query)}
          onLucky={lucky}
          hits={hits}
          recent={recent}
          onRecent={(t) => {
            setQuery(t);
            commit(t);
          }}
        />

        <section className="serp shell" id="library" ref={serpRef}>
          <div className="serp-head">
            <p className="serp-stat">
              {query.trim() ? (
                <>
                  <strong>{hits.length}</strong> result{hits.length === 1 ? '' : 's'} for “
                  <span>{query.trim()}</span>”
                </>
              ) : (
                <>
                  <strong>{WIDGETS.length}</strong> widgets, every one ready to copy
                </>
              )}
            </p>
            <div className="serp-sort" role="tablist" aria-label="Sort results">
              {SORTS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={sort === s.id}
                  className={sort === s.id ? 'is-on' : ''}
                  onClick={() => setSort(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="chips serp-chips" role="group" aria-label="Filter by family">
            <button
              type="button"
              className={`chip ${family === 'all' ? 'is-on' : ''}`}
              onClick={() => setFamily('all')}
            >
              <span className="chip-dot chip-dot-all" /> All <b>{WIDGETS.length}</b>
            </button>
            {FAMILIES.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`chip ${family === f.id ? 'is-on' : ''}`}
                onClick={() => setFamily(f.id)}
              >
                <span className="chip-dot" style={{ background: f.accent }} /> {f.name}{' '}
                <b>{countOf(f.id)}</b>
              </button>
            ))}
          </div>

          <ResultsFeed
            hits={hits}
            query={query}
            live={live}
            shown={shown}
            onMore={() => setShown((n) => n + PAGE)}
          />
        </section>

        <section className="families shell" id="families">
          <div className="section-head">
            <h2>Browse by family</h2>
            <span className="section-note">ten styles, one code contract</span>
          </div>
          <div className="fam-grid">
            {FAMILIES.map((f) => (
              <a
                key={f.id}
                className="fam"
                style={{ '--fa': f.accent } as CSSProperties}
                href={`#/family/${f.id}`}
              >
                <span className="fam-top">
                  <span className="fam-num">{f.numeral}</span>
                  <span className="fam-count">{countOf(f.id)}</span>
                </span>
                <strong>{f.name}</strong>
                <span className="fam-tag">{f.tagline}</span>
                <span className="fam-go" aria-hidden="true">
                  →
                </span>
              </a>
            ))}
          </div>
        </section>

        <section className="brands-home shell" id="brands">
          <div className="section-head">
            <h2>Start from a familiar look</h2>
            <a className="section-note" href="#/brands">
              All {BRANDS.length} design kits →
            </a>
          </div>
          <div className="brand-strip">
            {BRANDS.slice(0, 4).map((kit) => (
              <a className="brand-card" key={kit.id} href={`#/brands/${kit.id}`}>
                <BrandPreview kit={kit} scale={0.78} />
                <span className="brand-meta">
                  <strong>{kit.name}</strong>
                  <span>{kit.note}</span>
                </span>
              </a>
            ))}
          </div>
        </section>

        <section className="studios shell" id="studios">
          <div className="section-head">
            <h2>Build without code</h2>
            <span className="section-note">three editors: compose, animate, theme</span>
          </div>
          <div className="studio-grid">
            <a className="studio-card" href="#/studio" style={{ '--sc': '#8fd8ff' } as CSSProperties}>
              <span className="studio-kicker">01 / compose</span>
              <strong>Component studio</strong>
              <p>
                Fourteen micro-components, eight templates, live tokens. Build a card or a form, then
                copy the HTML or embed it.
              </p>
              <span className="studio-go">Open studio →</span>
            </a>
            <a className="studio-card" href="#/motion" style={{ '--sc': '#b9a2ff' } as CSSProperties}>
              <span className="studio-kicker">02 / animate</span>
              <strong>Motion studio</strong>
              <p>
                Twelve GSAP presets with real duration, delay, stagger and easing controls. The export
                is the snippet you just watched.
              </p>
              <span className="studio-go">Open motion →</span>
            </a>
            <a className="studio-card" href="#/system" style={{ '--sc': '#ff9ec4' } as CSSProperties}>
              <span className="studio-kicker">03 / systematise</span>
              <strong>Design system</strong>
              <p>
                Eight themes, one token contract. Preview the components, download the variables, take
                a theme into the studio.
              </p>
              <span className="studio-go">Open system →</span>
            </a>
          </div>
        </section>

        <section className="how shell" id="how">
          <div className="section-head">
            <h2>Take the code with you</h2>
            <span className="section-note">copy it, embed it, or tune it first</span>
          </div>
          <div className="how-grid">
            <article className="how-card">
              <span className="how-num">01</span>
              <h3>Copy the source</h3>
              <p>
                One block of HTML, CSS and JavaScript. Hand-built widgets have no dependencies;
                the rest carry pinned CDN tags. It pastes into WordPress, a Rails view or a static
                page without changes.
              </p>
              <CodeBlock
                label="standalone.html"
                maxHeight={150}
                code={'<style>\n  /* the widget styles */\n</style>\n\n<div class="widget">…</div>\n\n<script>\n  /* the behaviour */\n</script>'}
              />
            </article>
            <article className="how-card">
              <span className="how-num">02</span>
              <h3>Paste an embed</h3>
              <p>
                Want isolation? Point an iframe at the widget's own page. It inherits nothing from
                your styles and keeps working when the library updates.
              </p>
              <CodeBlock
                label="embed.html"
                maxHeight={150}
                code={iframeSnippet(
                  `${typeof window !== 'undefined' ? window.location.origin : ''}/embed.html?id=glass-pricing`,
                  WIDGETS[0],
                )}
              />
            </article>
            <article className="how-card">
              <span className="how-num">03</span>
              <h3>Tune it first</h3>
              <p>
                Change the colour, the copy or the speed on a widget page. The source and the embed
                link update as you type, so you can copy the version you actually want.
              </p>
              <CodeBlock
                label="embed.html?accent=…"
                maxHeight={150}
                code={'<iframe\n  src="/embed.html?id=glass-pricing&accent=%23ff8a6b"\n  width="100%" height="520"\n></iframe>'}
              />
            </article>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="shell foot-in">
          <div className="foot-lead">
            <p className="foot-mark">
              wowdgits<span>✳</span>
            </p>
            <p>
              {WIDGETS.length} web widgets you can copy or embed. Hand-built ones have no
              dependencies; the rest load pinned open-source builds from jsDelivr. No tracking, no
              accounts, no email.
            </p>
            <p className="foot-made">Take what you need.</p>
          </div>
          <div className="foot-cols">
            <div>
              <h4>Families</h4>
              <ul>
                {FAMILIES.map((f) => (
                  <li key={f.id}>
                    <a href={`#/family/${f.id}`}>
                      {f.name} <span>{countOf(f.id)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4>Colophon</h4>
              <ul className="plain">
                <li>{WIDGETS.length} widgets</li>
                <li>{LIBRARY_COUNT} libraries</li>
                <li>MIT licensed</li>
                <li>Built in Cairo</li>
                <li>
                  <a href="#/credits">Credits &amp; licences</a>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="shell foot-bot">
          <span>© 2026 wowdgits</span>
          <span>Type set in Bricolage Grotesque &amp; Instrument Sans.</span>
        </div>
      </footer>
    </>
  );
}
