import { metaFor } from './seo';

const set = (selector: string, attr: 'content' | 'href', value: string) => {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    const tag = selector.startsWith('link') ? 'link' : 'meta';
    el = document.createElement(tag);
    for (const part of selector.replace(/^[a-z]+\[|\]$/g, '').split('][')) {
      const [k, v] = part.split('=');
      el.setAttribute(k, v.replace(/^"|"$/g, ''));
    }
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
};

/** Keeps the tab, the canonical and the social card in sync after client-side navigation. */
export function syncHead(path: string) {
  const meta = metaFor(path);
  if (!meta) return;
  document.title = meta.title;
  set('meta[name="description"]', 'content', meta.description);
  set('link[rel="canonical"]', 'href', meta.canonical);
  set('meta[property="og:title"]', 'content', meta.title);
  set('meta[property="og:description"]', 'content', meta.description);
  set('meta[property="og:url"]', 'content', meta.canonical);
  set('meta[property="og:image"]', 'content', meta.image);
  set('meta[name="twitter:title"]', 'content', meta.title);
  set('meta[name="twitter:description"]', 'content', meta.description);
  set('meta[name="twitter:image"]', 'content', meta.image);
  set('meta[name="robots"]', 'content', meta.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large');
}
