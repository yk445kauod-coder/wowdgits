/**
 * The app is served from real paths (/w/glass-pricing), not fragments, so every widget,
 * template and site is its own crawlable URL. Old #/ links keep working: the fragment is
 * folded into the path on load.
 */
export const ROUTE_EVENT = 'wowdgits:route';

const normalize = (path: string) => {
  const p = path.replace(/\/+$/, '');
  return p === '' || p === '/index.html' ? '/' : p;
};

export function currentRoute(): string {
  const path = normalize(window.location.pathname);
  if (path !== '/') return path;
  const hash = window.location.hash;
  return hash.startsWith('#/') ? normalize(hash.slice(1)) : '/';
}

export function currentQuery(): string {
  const i = window.location.href.indexOf('?');
  return i === -1 ? '' : window.location.href.slice(i);
}

export function navigate(to: string, replace = false) {
  const [path, search = ''] = to.split('?');
  const url = normalize(path) + (search ? `?${search}` : '');
  if (url === normalize(window.location.pathname) + window.location.search) return;
  window.history[replace ? 'replaceState' : 'pushState'](null, '', url);
  window.dispatchEvent(new Event(ROUTE_EVENT));
}

/** Folds a legacy #/route into the path bar without adding a history entry. */
export function migrateLegacyHash() {
  const hash = window.location.hash;
  if (!hash.startsWith('#/')) return;
  const to = normalize(hash.slice(1));
  window.history.replaceState(null, '', to === '/' ? '/' : to);
}

/** Clicking a normal <a href="/w/x"> stays client-side; ctrl/meta clicks keep the browser default. */
export function installLinkInterceptor() {
  const onClick = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = (event.target as HTMLElement | null)?.closest?.('a');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (!href || !href.startsWith('/') || href.startsWith('//')) return;
    if (anchor.target && anchor.target !== '_self') return;
    if (anchor.hasAttribute('download')) return;
    if (href.startsWith('/api/') || href.startsWith('/mcp')) return;
    event.preventDefault();
    navigate(href);
  };
  document.addEventListener('click', onClick);
  return () => document.removeEventListener('click', onClick);
}
