import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { WIDGETS, familyOf } from '../lib/registry';
import { TRENDING, type Hit } from '../lib/search';

export function SearchHero({
  value,
  onChange,
  onSubmit,
  onLucky,
  hits,
  recent,
  onRecent,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onLucky: () => void;
  hits: Hit[];
  recent: string[];
  onRecent: (term: string) => void;
}) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const showSuggest = focused && value.trim().length > 0 && hits.length > 0;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key === '/' && !(t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <section className="s-hero shell">
      <p className="s-mark">
        wowdges<span aria-hidden="true">✳</span>
      </p>
      <p className="s-tag">
        {WIDGETS.length} widgets, free to copy or embed. No account, no build step.
      </p>

      <form
        className="s-form"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
          inputRef.current?.blur();
        }}
      >
        <label className="s-field">
          <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            className="s-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => window.setTimeout(() => setFocused(false), 120)}
            placeholder={`Search ${WIDGETS.length} widgets — try “glass card” or “chart”`}
            aria-label="Search widgets"
            autoComplete="off"
          />
          {value ? (
            <button type="button" className="s-clear" onClick={() => onChange('')} aria-label="Clear">
              ✕
            </button>
          ) : (
            <kbd className="s-kbd">/</kbd>
          )}
        </label>

        {showSuggest && (
          <ul className="s-suggest">
            {hits.slice(0, 6).map(({ widget }) => {
              const fam = familyOf(widget);
              return (
                <li key={widget.id}>
                  <a
                    href={`#/w/${widget.id}`}
                    onMouseDown={(e) => e.preventDefault()}
                    style={{ '--fa': fam.accent } as CSSProperties}
                  >
                    <span className="s-dot" />
                    <span className="s-name">{widget.name}</span>
                    <span className="s-fam">{fam.name}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        )}

        <div className="s-actions">
          <button className="s-go" type="submit">
            Search
          </button>
          <button className="s-lucky" type="button" onClick={onLucky}>
            Surprise me <span aria-hidden="true">✳</span>
          </button>
        </div>
      </form>

      <div className="s-trend">
        <span className="s-trend-label">Popular searches</span>
        {TRENDING.map((t) => (
          <button key={t} type="button" onClick={() => onChange(t)}>
            {t}
          </button>
        ))}
      </div>

      {recent.length > 0 && (
        <div className="s-trend s-recent">
          <span className="s-trend-label">You searched</span>
          {recent.map((t) => (
            <button key={t} type="button" onClick={() => onRecent(t)}>
              {t}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
