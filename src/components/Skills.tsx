import { useMemo, useState } from 'react';
import { SKILLS, SKILL_CATEGORIES, SKILL_SOURCES, searchSkills, skillById, skillPrompt, skillsByCategory } from '../lib/skills';
import type { Skill } from '../lib/skills';
import { renderMarkdown } from '../lib/md';
import { CopyButton } from './CodeBlock';

const PAGE = 24;

function SkillCard({ s }: { s: Skill }) {
  return (
    <a className="skill-card" href={`/skills/${s.id}`}>
      <div className="skill-card-top">
        <span className="skill-cat">{s.category}</span>
        <span className="skill-repo">{s.source.repo.split('/')[0]}</span>
      </div>
      <strong>{s.title}</strong>
      <p>{s.description.replace(/`/g, '').split('. ')[0]}.</p>
    </a>
  );
}

export function Skills() {
  const [q, setQ] = useState(() => new URLSearchParams(window.location.search).get('q') ?? '');
  const [cat, setCat] = useState('all');
  const [shown, setShown] = useState(PAGE);

  const hits = useMemo(() => searchSkills(q, cat), [q, cat]);
  const source = SKILL_SOURCES[0];

  return (
    <div className="detail shell skills-page">
      <header className="page-head">
        <h1>Agent skills</h1>
        <p className="page-sub">
          {SKILLS.length} design skills, vendored verbatim from{' '}
          <a href={`https://github.com/${source.repo}`} rel="noreferrer noopener">
            {source.repo}
          </a>{' '}
          ({source.license}, pinned at <code>{source.commit}</code>) — not written here. Each file says what it does and
          when to reach for it; hand one to your agent, or read the whole set at <a href="/skills.md">/skills.md</a>.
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
            placeholder="Search — critique, tokens, research, handoff…"
            aria-label="Search skills"
          />
          {q && (
            <button type="button" onClick={() => setQ('')} aria-label="Clear search">
              ✕
            </button>
          )}
        </label>
      </div>

      <div className="chips skill-cats">
        <button type="button" className={`chip ${cat === 'all' ? 'is-on' : ''}`} onClick={() => setCat('all')}>
          All categories
        </button>
        {SKILL_CATEGORIES.map((c) => (
          <button key={c.id} type="button" className={`chip ${cat === c.id ? 'is-on' : ''}`} onClick={() => setCat(c.id)}>
            {c.name} <b>{c.count}</b>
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

  const siblings = skillsByCategory(s.category)
    .filter((x) => x.id !== s.id)
    .slice(0, 4);
  const prompt = skillPrompt(s);

  return (
    <div className="detail shell skills-page">
      <div className="d-bar">
        <a className="back" href="/skills">
          <span aria-hidden="true">←</span> Skills
        </a>
        <span className="crumb">
          <i>/</i> {s.title}
        </span>
        <span className="d-count">{s.category}</span>
      </div>

      <header className="skill-hero">
        <div className="skill-hero-meta">
          <span className="skill-cat">{s.category}</span>
          <span className="skill-repo">{s.source.repo}</span>
        </div>
        <h1>{s.title}</h1>
        <p className="lede">{s.description.replace(/`/g, '')}</p>
      </header>

      <div className="skill-body">
        <article className="skill-md" dangerouslySetInnerHTML={{ __html: renderMarkdown(s.body) }} />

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

        <section className="skill-source">
          <h2>Where it comes from</h2>
          <p>
            <a href={s.source.url} rel="noreferrer noopener">
              {s.source.repo}/{s.source.path}
            </a>{' '}
            — {s.source.license}, pinned at <code>{s.source.commit}</code>. Vendored unedited; the upstream file is the
            authority.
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
