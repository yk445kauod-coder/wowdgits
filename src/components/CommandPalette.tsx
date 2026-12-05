import { useEffect, useMemo, useRef, useState } from 'react';
import { navigate } from '../lib/route';
import { WIDGETS } from '../lib/registry';
import { FAMILIES } from '../lib/types';

type Item = { id: string; label: string; hint: string; href: string; accent?: string };

const PAGES: Item[] = [
  { id: 'p-ai', label: 'AI agent', hint: 'describe a widget, get code', href: '/ai' },
  { id: 'p-studio', label: 'Component studio', hint: 'compose a card, form or CTA', href: '/studio' },
  { id: 'p-motion', label: 'Motion studio', hint: 'GSAP timelines', href: '/motion' },
  { id: 'p-system', label: 'Design system', hint: 'tokens and themes', href: '/system' },
  { id: 'p-brands', label: 'Design systems', hint: '225 systems and brand looks', href: '/systems' },
  { id: 'p-how', label: 'How to embed', hint: 'iframe, source, framework', href: '/how' },
  { id: 'p-credits', label: 'Credits & licences', hint: 'the libraries behind the widgets', href: '/credits' },
];

const ALL: Item[] = [
  ...PAGES,
  ...FAMILIES.map((f) => ({
    id: `f-${f.id}`,
    label: `${f.name} widgets`,
    hint: f.tagline,
    href: `#/family/${f.id}`,
    accent: f.accent,
  })),
  ...WIDGETS.map((w) => ({
    id: w.id,
    label: w.name,
    hint: w.tags.slice(0, 3).join(' · '),
    href: `#/w/${w.id}`,
  })),
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('wowdgits:cmdk', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('wowdgits:cmdk', onOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    setQ('');
    setCursor(0);
    const t = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(t);
  }, [open]);

  const items = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return ALL.slice(0, 8);
    return ALL.filter((x) => `${x.label} ${x.hint}`.toLowerCase().includes(needle)).slice(0, 12);
  }, [q]);

  const go = (item?: Item) => {
    if (!item) return;
    navigate(item.href);
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="cmdk" role="presentation" onClick={() => setOpen(false)}>
      <div className="cmdk-panel" role="dialog" aria-modal="true" aria-label="Search wowdgits" onClick={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          className="cmdk-input"
          value={q}
          placeholder="Search widgets, families, brand kits…"
          onChange={(e) => {
            setQ(e.target.value);
            setCursor(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setCursor((c) => Math.min(c + 1, items.length - 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setCursor((c) => Math.max(c - 1, 0));
            } else if (e.key === 'Enter') {
              e.preventDefault();
              go(items[cursor]);
            }
          }}
        />
        <ul className="cmdk-list">
          {items.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                className={`cmdk-item ${i === cursor ? 'is-on' : ''}`}
                onMouseEnter={() => setCursor(i)}
                onClick={() => go(item)}
              >
                <span className="cmdk-dot" style={item.accent ? { background: item.accent } : undefined} />
                <span className="cmdk-label">{item.label}</span>
                <span className="cmdk-hint">{item.hint}</span>
              </button>
            </li>
          ))}
          {!items.length && <li className="cmdk-none">Nothing matches “{q}”.</li>}
        </ul>
        <div className="cmdk-foot">
          <span>↑↓ move</span>
          <span>⏎ open</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  );
}
