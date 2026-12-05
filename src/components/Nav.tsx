import { ROUTE_EVENT, currentRoute } from '../lib/route';
import { useEffect, useState } from 'react';
import { WIDGETS } from '../lib/registry';
import { SKILLS } from '../lib/skills';

const SECTIONS = [
  { id: 'widgets', label: 'Widgets', href: '/', icon: 'grid' },
  { id: 'systems', label: 'Systems', href: '/systems', icon: 'swatch' },
  { id: 'templates', label: 'Templates', href: '/templates', icon: 'page' },
  { id: 'studio', label: 'Studio', href: '/studio', icon: 'sliders' },
  { id: 'agents', label: 'Agents', href: '/agents', icon: 'terminal' },
] as const;

function Icon({ name }: { name: (typeof SECTIONS)[number]['icon'] }) {
  const common = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
  switch (name) {
    case 'grid':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'swatch':
      return (
        <svg {...common}>
          <circle cx="9" cy="9" r="6" />
          <circle cx="15" cy="15" r="6" />
        </svg>
      );
    case 'page':
      return (
        <svg {...common}>
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="M8 8h8M8 12h8M8 16h5" />
        </svg>
      );
    case 'sliders':
      return (
        <svg {...common}>
          <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" />
          <circle cx="16" cy="6" r="2" />
          <circle cx="10" cy="12" r="2" />
          <circle cx="18" cy="18" r="2" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="m7 9 3 3-3 3M13 15h4" />
        </svg>
      );
  }
}

export function useSection(): string {
  const [route, setRoute] = useState(() => currentRoute());
  useEffect(() => {
    const on = () => setRoute(currentRoute());
    window.addEventListener('popstate', on);
    window.addEventListener(ROUTE_EVENT, on);
    return () => {
      window.removeEventListener('popstate', on);
      window.removeEventListener(ROUTE_EVENT, on);
    };
  }, []);
  if (/^\/(systems|brands)/.test(route)) return 'systems';
  if (/^\/(templates|pages|sites)/.test(route)) return 'templates';
  if (/^\/(studio|system|motion)/.test(route)) return 'studio';
  if (/^\/mcp/.test(route)) return 'agents';
  if (/^\/skills/.test(route)) return 'agents';
  return 'widgets';
}

export function TopBar() {
  const active = useSection();
  return (
    <header className="topbar">
      <div className="shell topbar-in">
        <a className="brand" href="/">
          wowdgits<span className="brand-dot">✳</span>
        </a>
        <nav className="topnav" aria-label="Sections">
          {SECTIONS.map((s) => (
            <a key={s.id} href={s.href} className={active === s.id ? 'is-on' : ''} aria-current={active === s.id ? 'page' : undefined}>
              {s.label}
            </a>
          ))}
        </nav>
        <div className="topbar-right">
          <button
            type="button"
            className="topsearch"
            onClick={() => window.dispatchEvent(new Event('wowdgits:cmdk'))}
            aria-label="Search widgets"
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <span className="topsearch-label">Search</span>
            <kbd>⌘K</kbd>
          </button>
          <a className="skills-pill" href="/skills">
            {SKILLS.length} skills
          </a>
          <span className="count-chip">{WIDGETS.length}</span>
        </div>
      </div>
    </header>
  );
}

export function TabBar() {
  const active = useSection();
  return (
    <nav className="tabbar" aria-label="Sections">
      {SECTIONS.map((s) => (
        <a key={s.id} href={s.href} className={active === s.id ? 'is-on' : ''} aria-current={active === s.id ? 'page' : undefined}>
          <Icon name={s.icon} />
          <span>{s.label}</span>
        </a>
      ))}
    </nav>
  );
}
