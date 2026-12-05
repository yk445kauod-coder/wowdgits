import { useMemo, useState } from 'react';
import { SKILLS, SKILL_CATEGORIES, TRACKS, searchSkills, skillById, skillPrompt, skillsByTrack } from '../lib/skills';
import type { Skill, Track } from '../lib/skills';
import { CodeBlock, CopyButton } from './CodeBlock';

const PAGE = 30;

const trackName = (t: Track) => TRACKS.find((x) => x.id === t)?.name ?? t;

function SkillCard({ s }: { s: Skill }) {
  return (
    <a className={`skill-card is-${s.track}`} href={`/skills/${s.id}`}>
      <div className="skill-card-top">
        <span className="skill-track">{trackName(s.track)}</span>
        <span className="skill-cat">{s.category}</span>
      </div>
      <strong>{s.name}</strong>
      <p>{s.when}</p>
      <div className="skill-tags">
        {s.tags.slice(0, 3).map((t) => (
          <span key={t}>#{t}</span>
        ))}
      </div>
    </a>
  );
}

export function Skills() {
  const [q, setQ] = useState(() => new URLSearchParams(window.location.search).get('q') ?? '');
  const [track, setTrack] = useState<Track | 'all'>('all');
  const [cat, setCat] = useState('all');
  const [shown, setShown] = useState(PAGE);

  const hits = useMemo(() => {
    const found = searchSkills(q, track);
    return cat === 'all' ? found : found.filter((s) => s.category === cat);
  }, [q, track, cat]);

  const counts = useMemo(
    () => ({
      all: SKILLS.length,
      frontend: skillsByTrack('frontend').length,
      uiux: skillsByTrack('uiux').length,
      motion: skillsByTrack('motion').length,
    }),
    [],
  );

  const cats = useMemo(
    () => SKILL_CATEGORIES.filter((c) => (track === 'all' ? true : skillsByTrack(track).some((s) => s.category === c))),
    [track],
  );

  const pick = (next: Track | 'all') => {
    setTrack(next);
    setCat('all');
    setShown(PAGE);
  };

  return (
    <div className="detail shell skills-page">
      <header className="page-head">
        <h1>Agent skills</h1>
        <p className="page-sub">
          {counts.all} frontend, UI/UX and motion skills written to be handed to an agent — each one states when to use
          it, the rules, and what to avoid. Copy any skill as a prompt, or read the whole library at{' '}
          <a href="/skills.md">/skills.md</a>.
        </p>
      </header>

      <div className="systems-bar">
        <label className="systems-search">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setShown(PAGE);
            }}
            placeholder="Search — focus, easing, empty state, rtl…"
            aria-label="Search skills"
          />
          {q && (
            <button type="button" onClick={() => setQ('')} aria-label="Clear search">
              ✕
            </button>
          )}
        </label>
        <div className="seg" role="group" aria-label="Track">
          {(
            [
              ['all', 'All', counts.all],
              ['frontend', 'Frontend', counts.frontend],
              ['uiux', 'UI / UX', counts.uiux],
              ['motion', 'Motion', counts.motion],
            ] as [Track | 'all', string, number][]
          ).map(([id, label, n]) => (
            <button
              key={id}
              type="button"
              className={track === id ? 'is-on' : ''}
              aria-pressed={track === id}
              onClick={() => pick(id)}
            >
              {label} <b>{n}</b>
            </button>
          ))}
        </div>
      </div>

      <div className="chips skill-cats">
        <button type="button" className={`chip ${cat === 'all' ? 'is-on' : ''}`} onClick={() => setCat('all')}>
          All categories
        </button>
        {cats.map((c) => (
          <button key={c} type="button" className={`chip ${cat === c ? 'is-on' : ''}`} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>

      {hits.length === 0 ? (
        <p className="empty">Nothing matches “{q}”.</p>
      ) : (
        <>
          <div className="skill-grid">
            {hits.slice(0, shown).map((s) => (
              <SkillCard key={s.id} s={s} />
            ))}
          </div>
          {shown < hits.length && (
            <div className="load-more">
              <button type="button" className="btn btn-ghost" onClick={() => setShown((n) => n + PAGE)}>
                Show {Math.min(PAGE, hits.length - shown)} more
                <span className="load-count">
                  {shown} / {hits.length}
                </span>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function SkillDetail({ id }: { id: string }) {
  const s = skillById(id);
  if (!s) {
    return (
      <div className="detail shell">
        <h1 className="page-head">No such skill</h1>
        <p className="page-sub">
          <a href="/skills">Back to the skills library</a>
        </p>
      </div>
    );
  }

  const siblings = SKILLS.filter((x) => x.category === s.category && x.id !== s.id).slice(0, 4);
  const prompt = skillPrompt(s);

  return (
    <div className="detail shell skills-page">
      <div className="d-bar">
        <a className="back" href="/skills">
          <span aria-hidden="true">←</span> Skills
        </a>
        <span className="crumb">
          <i>/</i> {s.name}
        </span>
        <span className="d-count">{trackName(s.track)}</span>
      </div>

      <header className="skill-hero">
        <div className="skill-hero-meta">
          <span className={`skill-track is-${s.track}`}>{trackName(s.track)}</span>
          <span className="skill-cat">{s.category}</span>
        </div>
        <h1>{s.name}</h1>
        <p className="lede">{s.when}</p>
        <div className="skill-tags">
          {s.tags.map((t) => (
            <a key={t} href={`/skills?q=${encodeURIComponent(t)}`}>
              #{t}
            </a>
          ))}
        </div>
      </header>

      <div className="skill-body">
        <section>
          <h2>Rules</h2>
          <ul className="skill-rules">
            {s.rules.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Avoid</h2>
          <ul className="skill-avoid">
            {s.avoid.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </section>

        {s.snippet && (
          <section>
            <h2>Example</h2>
            <CodeBlock code={s.snippet} label="CSS" />
          </section>
        )}

        <section>
          <div className="skill-prompt-head">
            <h2>Copy as a prompt</h2>
            <CopyButton text={prompt} label="Copy skill" />
          </div>
          <pre className="skill-prompt">{prompt}</pre>
          <p className="skill-files">
            Machine-readable twin: <a href={`/skills/${s.id}.md`}>/skills/{s.id}.md</a>
          </p>
        </section>
      </div>

      {siblings.length > 0 && (
        <section className="skill-more">
          <h2>More {s.category.toLowerCase()}</h2>
          <div className="skill-grid">
            {siblings.map((x) => (
              <SkillCard key={x.id} s={x} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
