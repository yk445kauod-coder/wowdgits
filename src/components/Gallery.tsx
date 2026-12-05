import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { navigate } from '../lib/route';
import { LIBRARY_COUNT, WIDGETS, countOf } from '../lib/registry';
import { SORTS, rank, type Hit, type Sort } from '../lib/search';
import { FAMILIES, type FamilyId, type Widget } from '../lib/types';
import { KITS } from '../lib/kits.generated';
import { SKILLS } from '../lib/skills';
import { ResultCard, ResultsFeed } from './ResultsFeed';
import { SearchHero } from './SearchHero';

const PAGE = 36;

/** Kept for the family pages: one widget as a grid card. */
export function Card({ widget, live }: { widget: Widget; live: boolean }) {
  const hit: Hit = { widget, score: 0, why: [] };
  return <ResultCard hit={hit} live={live} />;
}

const readQuery = () => new URLSearchParams(window.location.search).get('q') ?? '';

const readRecent = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem('wowdgits.recent') || '[]').slice(0, 5);
  } catch {
    return [];
  }
};

export function Gallery() {
  // Off by default: previews are posters until you point at one, so the first paint
  // costs no iframes and no webfonts.
  const [live, setLive] = useState(() => {
    try {
      return localStorage.getItem('wowdgits.live') === '1';
    } catch {
      return false;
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
      const next = [t, ...recent.filter((r) => r.toLowerCase() !== t.toLowerCase())].slice(0, 5);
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
    navigate(`/w/${pick.id}`);
  };

  return (
    <>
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
                  <strong>{hits.length}</strong> for “{query.trim()}”
                </>
              ) : (
                <>
                  <strong>{family === 'all' ? WIDGETS.length : countOf(family)}</strong> widgets
                </>
              )}
            </p>
            <div className="serp-tools">
              <div className="serp-sort" role="tablist" aria-label="Sort">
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
              <button
                type="button"
                className={`live-toggle ${live ? 'is-on' : ''}`}
                onClick={toggleLive}
                aria-pressed={live}
                title={
                  live
                    ? 'Every preview runs live — heavier'
                    : 'Previews are still images until you hover one'
                }
              >
                <span className="live-dot" aria-hidden="true" />
                {live ? 'Live on' : 'Live off'}
              </button>
            </div>
          </div>

          <div className="chips serp-chips" role="group" aria-label="Filter by family">
            <button
              type="button"
              className={`chip ${family === 'all' ? 'is-on' : ''}`}
              onClick={() => setFamily('all')}
            >
              All <b>{WIDGETS.length}</b>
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
            live={live}
            shown={shown}
            onMore={() => setShown((n) => n + PAGE)}
            onAll={() => setShown(hits.length)}
          />
        </section>

        <section className="home-links shell">
          <a href="/systems" style={{ '--lc': '#8fd8ff' } as CSSProperties}>
            <strong>{KITS.length} design systems</strong>
            <span>Fluent, Primer, Material, daisyUI, Apple…</span>
          </a>
          <a href="/pages" style={{ '--lc': '#b9a2ff' } as CSSProperties}>
            <strong>Ready pages</strong>
            <span>Full landing pages, copy one file</span>
          </a>
          <a href="/agents" style={{ '--lc': '#d8ff4a' } as CSSProperties}>
            <strong>Agents</strong>
            <span>One MCP endpoint, no key</span>
          </a>
          <a href="/skills" style={{ '--lc': '#ff9ecd' } as CSSProperties}>
            <strong>{SKILLS.length} agent skills</strong>
            <span>Design skills, vendored from GitHub</span>
          </a>
        </section>
      </main>

      <footer className="foot">
        <div className="shell foot-in">
          <div className="foot-lead">
            <p className="foot-mark">
              wowdgits<span>✳</span>
            </p>
            <p className="foot-made">
              {WIDGETS.length} widgets · {KITS.length} systems · {LIBRARY_COUNT} libraries. MIT.
            </p>
          </div>
          <div className="foot-cols">
            <div>
              <h4>Families</h4>
              <ul>
                {FAMILIES.map((f) => (
                  <li key={f.id}>
                    <a href={`/family/${f.id}`}>
                      {f.name} <span>{countOf(f.id)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4>More</h4>
              <ul className="plain">
                <li>
                  <a href="/how">Embed guide</a>
                </li>
                <li>
                  <a href="/credits">Credits</a>
                </li>
                <li>
                  <a href="/skills">Skills library</a>
                </li>
                <li>
                  <a href="/llms.txt">llms.txt</a>
                </li>
                <li>
                  <a href="/skill.md">skill.md</a>
                </li>
                <li>
                  <a href="/health">Status</a>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="shell foot-bot">
          <span>© 2026 wowdgits</span>
          <span>Built in Cairo.</span>
        </div>
      </footer>
    </>
  );
}
