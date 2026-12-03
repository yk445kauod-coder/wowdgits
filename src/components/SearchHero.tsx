import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { KITS } from '../lib/kits.generated';
import { WIDGETS, familyOf } from '../lib/registry';
import { TRENDING, type Hit } from '../lib/search';
import { Stage } from './WidgetFrame';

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
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const top = hits.slice(0, 5);
  const showSuggest = focused && value.trim().length > 0 && top.length > 0;
  const current = top[Math.min(active, top.length - 1)];

  useEffect(() => setActive(0), [value]);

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
        wowdgits<span aria-hidden="true">✳</span>
      </p>
      <p className="s-tag">
        {WIDGETS.length} widgets and {KITS.length} design kits, free to copy or embed. No account, no
        build step.
      </p>
      <p className="s-agent">
        <span className="s-agent-dot" aria-hidden="true" />
        Agents: one endpoint, no key — <a href="#/mcp">wowdgits.pages.dev/mcp</a> ·{' '}
        <a href="/llms.txt" target="_blank" rel="noreferrer">llms.txt</a>
      </p>

      <form
        className={`s-form${showSuggest ? ' is-suggest' : ''}`}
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
            onKeyDown={(e) => {
              if (!showSuggest) return;
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActive((i) => (i + 1) % top.length);
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActive((i) => (i - 1 + top.length) % top.length);
              } else if (e.key === 'Escape') {
                setFocused(false);
                inputRef.current?.blur();
              } else if (e.key === 'Enter' && current) {
                e.preventDefault();
                window.location.hash = `#/w/${current.widget.id}`;
                inputRef.current?.blur();
              }
            }}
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
          <div className="s-panel">
            <ul className="s-suggest" role="listbox" aria-label="Suggested widgets">
              {top.map(({ widget }, i) => {
                const fam = familyOf(widget);
                return (
                  <li key={widget.id} role="option" aria-selected={i === active}>
                    <a
                      href={`#/w/${widget.id}`}
                      className={i === active ? 'is-on' : undefined}
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setActive(i)}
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
            {current && (
              <a
                className="s-preview"
                href={`#/w/${current.widget.id}`}
                onMouseDown={(e) => e.preventDefault()}
                tabIndex={-1}
                aria-hidden="true"
              >
                <Stage widget={current.widget} height={196} eager />
                <span className="s-preview-meta">
                  <strong>{current.widget.name}</strong>
                  <span>
                    {familyOf(current.widget).name} · {current.widget.height ?? 320}px tall
                  </span>
                </span>
              </a>
            )}
          </div>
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
