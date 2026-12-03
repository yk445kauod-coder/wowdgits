import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { copyText } from '../lib/clipboard';
import { embedUrl, iframeSnippet } from '../lib/doc';
import { LIBRARY_COUNT, WIDGETS, WIDGET_MAP, countOf, familyOf, indexOf, searchWidgets } from '../lib/registry';
import { FAMILIES, type FamilyId, type Widget } from '../lib/types';
import { CodeBlock } from './CodeBlock';
import { Stage } from './WidgetFrame';

const HERO_IDS = ['glass-pricing', 'kin-marquee', 'classic-clock', 'tri-switch', 'gen-modal'];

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

export function Gallery() {
  const [live, setLive] = useState(() => { try { return localStorage.getItem('wowdges.live') !== '0'; } catch { return true; } });
  const toggleLive = () => setLive((v) => { try { localStorage.setItem('wowdges.live', v ? '0' : '1'); } catch {} return !v; });

  const [family, setFamily] = useState<FamilyId | 'all'>('all');
  const [query, setQuery] = useState('');
  const [hero, setHero] = useState(0);
  const [paused, setPaused] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => searchWidgets(query, family), [query, family]);
  const heroWidget = WIDGET_MAP.get(HERO_IDS[hero % HERO_IDS.length]) ?? WIDGETS[0];

  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => setHero((h) => (h + 1) % HERO_IDS.length), 9000);
    return () => window.clearInterval(t);
  }, [paused]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
      if (e.key === '/' && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
        document.getElementById('library')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <header className="topbar">
        <div className="shell topbar-in">
          <a className="brand" href="#/">
            wowdges<span className="brand-dot">✳</span>
          </a>
          <nav className="topnav" aria-label="Sections">
            <a href="#library">Library</a>
            <a href="#families">Families</a>
            <a href="#/ai" className="topnav-ai">AI agent</a>
            <a href="#/studio">Studio</a>
            <a href="#/motion">Motion</a>
            <a href="#/system">System</a>
            <a href="#/credits">Credits</a>
          </nav>
          <div className="topbar-right">
            <button
              type="button"
              className="topsearch"
              onClick={() => {
                document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' });
                window.setTimeout(() => searchRef.current?.focus(), 450);
              }}
            >
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              Search
              <kbd>/</kbd>
            </button>
            <button
              type="button"
              className={`live-toggle ${live ? 'is-on' : ''}`}
              onClick={toggleLive}
              aria-pressed={live}
              title="Mount real iframes for every card"
            >
              <span className="live-dot" aria-hidden="true" />
              Live previews
            </button>
            <span className="count-chip">{WIDGETS.length} widgets</span>
          </div>
        </div>
      </header>

      <main>
        <section className="hero shell">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="pulse" aria-hidden="true" />
              A library of web widgets · vol. 01
            </p>
            <h1>
              Widgets that make people <em>stop</em> scrolling.
            </h1>
            <p className="lede">
              {WIDGETS.length} widgets across {FAMILIES.length} families — frosted glass, analogue
              knobs, honest three-state controls, and type that refuses to sit still. Some are
              hand-built with zero dependencies; the rest run on production libraries — GSAP,
              Chart.js, three.js, tsParticles, 98.css, daisyUI and Bootstrap.
            </p>
            <div className="hero-actions">
              <a className="btn btn-lime" href="#/ai">
                Describe it, the AI builds it <span aria-hidden="true">→</span>
              </a>
              <a className="btn btn-ghost" href="#library">
                Browse the library
              </a>
              <a className="btn btn-ghost" href="#how">
                How to embed
              </a>
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => {
                  const pick = WIDGETS[Math.floor(Math.random() * WIDGETS.length)];
                  window.location.hash = `#/w/${pick.id}`;
                }}
              >
                Surprise me <span aria-hidden="true">✳</span>
              </button>
            </div>
            <dl className="hero-stats">
              <div>
                <dt>Widgets</dt>
                <dd>{WIDGETS.length}</dd>
              </div>
              <div>
                <dt>Families</dt>
                <dd>{FAMILIES.length}</dd>
              </div>
              <div>
                <dt>Libraries</dt>
                <dd>{LIBRARY_COUNT}</dd>
              </div>
              <div>
                <dt>License</dt>
                <dd>MIT</dd>
              </div>
            </dl>
          </div>

          <div
            className="hero-stage"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="specimen">
              <div className="specimen-bar">
                <span className="specimen-live">
                  <span className="pulse" aria-hidden="true" /> Live specimen
                </span>
                <span className="specimen-id">
                  {familyOf(heroWidget).numeral} / {heroWidget.name}
                </span>
              </div>
              <Stage key={heroWidget.id} widget={heroWidget} height={Math.min(heroWidget.height ?? 360, 440)} />
              <div className="specimen-foot">
                <a href={`#/w/${heroWidget.id}`}>Open in studio →</a>
                <button type="button" onClick={() => setHero((h) => (h + 1) % HERO_IDS.length)}>
                  ↻ Another
                </button>
              </div>
            </div>
            <div className="specimen-dots" role="tablist" aria-label="Featured widgets">
              {HERO_IDS.map((id, i) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={i === hero}
                  aria-label={WIDGET_MAP.get(id)?.name ?? id}
                  className={i === hero ? 'is-on' : ''}
                  onClick={() => setHero(i)}
                />
              ))}
            </div>
          </div>
        </section>

        <div className="ticker" aria-hidden="true">
          <div className="ticker-track">
            {[0, 1].map((k) => (
              <div className="ticker-row" key={k}>
                {FAMILIES.map((f) => (
                  <span key={f.id}>
                    {f.name}
                    <i>✳</i>
                  </span>
                ))}
                <span>
                  Copy the source
                  <i>✳</i>
                </span>
                <span>
                  Embed in one line
                  <i>✳</i>
                </span>
              </div>
            ))}
          </div>
        </div>

        <section className="families shell" id="families">
          <div className="section-head">
            <h2>Ten families</h2>
            <span className="section-note">every widget belongs to one</span>
          </div>
          <div className="fam-grid">
            {FAMILIES.map((f) => (
              <a
                key={f.id}
                className={`fam ${family === f.id ? 'is-on' : ''}`}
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


        <section className="studios shell" id="studios">
          <div className="section-head">
            <h2>Three studios</h2>
            <span className="section-note">no code required</span>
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
                Twelve GSAP presets with real duration, delay, stagger and easing controls. The export is
                the snippet you just watched.
              </p>
              <span className="studio-go">Open motion →</span>
            </a>
            <a className="studio-card" href="#/system" style={{ '--sc': '#ff9ec4' } as CSSProperties}>
              <span className="studio-kicker">03 / systematise</span>
              <strong>Design system</strong>
              <p>
                Eight themes, one token contract. Preview the components, download the variables, take a
                theme into the studio.
              </p>
              <span className="studio-go">Open system →</span>
            </a>
          </div>
        </section>

        <section className="library shell" id="library">
          <div className="section-head">
            <h2>The library</h2>
            <span className="section-note">
              {results.length} {results.length === 1 ? 'widget' : 'widgets'}
              {family !== 'all' ? ` in ${FAMILIES.find((f) => f.id === family)?.name}` : ''}
            </span>
          </div>

          <div className="filters">
            <div className="chips" role="group" aria-label="Filter by family">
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
            <label className="search">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                ref={searchRef}
                type="search"
                value={query}
                placeholder="Search widgets, tags…"
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search widgets"
              />
              {query ? (
                <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="Clear search">
                  ✕
                </button>
              ) : (
                <kbd>/</kbd>
              )}
            </label>
          </div>

          {results.length > 0 ? (
            <div className="grid">
              {results.map((w, i) => (
                <Card key={w.id} widget={w} i={i} live={live} />
              ))}
            </div>
          ) : (
            <p className="empty">
              Nothing matches “{query}”.{' '}
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setFamily('all');
                }}
              >
                Reset filters
              </button>
            </p>
          )}
        </section>

        <section className="how shell" id="how">
          <div className="section-head">
            <h2>Three ways to take it</h2>
            <span className="section-note">no build step, no npm install</span>
          </div>
          <div className="how-grid">
            <article className="how-card">
              <span className="how-num">01</span>
              <h3>Copy the source</h3>
              <p>
                Every widget ships as one self-contained block of HTML, CSS and JavaScript. Hand-built
                ones have zero dependencies; library-powered ones carry pinned CDN script tags. Paste
                it anywhere — WordPress, a Rails view, a static page.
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
                Prefer isolation? Point an iframe at the widget's own page. It inherits nothing,
                clashes with nothing, and updates when the library does.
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
              <h3>Tune it, then ship</h3>
              <p>
                Open any widget in the studio. Change the colour, the copy, the speed — the code and
                the embed URL update with you, live.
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
              wowdges<span>✳</span>
            </p>
            <p>
              A library of web widgets. Hand-built ones ship zero dependencies; the rest load pinned
              open-source builds from jsDelivr. No tracking, no accounts.
            </p>
            <p className="foot-made">Made to be copied, embedded and taken apart.</p>
          </div>
          <div className="foot-cols">
            <div>
              <h4>Families</h4>
              <ul>
                {FAMILIES.map((f) => (
                  <li key={f.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setFamily(f.id);
                        document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                    >
                      {f.name} <span>{countOf(f.id)}</span>
                    </button>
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
          <span>© 2026 wowdges</span>
          <span>Type set in Instrument Serif &amp; Instrument Sans.</span>
        </div>
      </footer>
    </>
  );
}
