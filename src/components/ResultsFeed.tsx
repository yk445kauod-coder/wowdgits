import { useEffect, useState, type CSSProperties } from 'react';
import { toast } from 'sonner';
import { copyText } from '../lib/clipboard';
import { embedUrl, iframeSnippet } from '../lib/doc';
import { familyOf } from '../lib/registry';
import type { Hit } from '../lib/search';
import { Stage } from './WidgetFrame';

function useThumbHeight() {
  const read = () => (window.innerWidth <= 900 ? 132 : 168);
  const [h, setH] = useState(() => (typeof window === 'undefined' ? 168 : read()));
  useEffect(() => {
    const on = () => setH(read());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return h;
}

export function ResultCard({ hit, i, live }: { hit: Hit; i: number; live: boolean }) {
  const { widget } = hit;
  const fam = familyOf(widget);
  const thumb = useThumbHeight();
  const copy = async () => {
    const snippet = iframeSnippet(embedUrl(widget, {}, window.location.origin), widget);
    if (await copyText(snippet)) toast.success(`Embed copied — ${widget.name}`);
    else toast.error('Clipboard blocked — open the widget to copy');
  };

  return (
    <li className="wcard" style={{ '--fa': fam.accent } as CSSProperties}>
      <a className="wcard-frame" href={`#/w/${widget.id}`} aria-label={widget.name}>
        <Stage widget={widget} height={thumb} live={live} eager={i < 6} />
      </a>
      <div className="wcard-meta">
        <a href={`#/w/${widget.id}`}>
          <strong>{widget.name}</strong>
          <span>{fam.name}</span>
        </a>
        <button type="button" onClick={copy} title="Copy embed code" aria-label={`Copy embed for ${widget.name}`}>
          ⧉
        </button>
      </div>
    </li>
  );
}

export function ResultsFeed({
  hits,
  live,
  shown,
  onMore,
  onAll,
}: {
  hits: Hit[];
  live: boolean;
  shown: number;
  onMore: () => void;
  onAll: () => void;
}) {
  if (!hits.length) {
    return (
      <p className="empty">
        Nothing matches. Try <em>glass</em>, <em>chart</em> or <em>marquee</em>.
      </p>
    );
  }

  const rest = hits.length - shown;

  return (
    <>
      <ul className="wgrid">
        {hits.slice(0, shown).map((hit, i) => (
          <ResultCard key={hit.widget.id} hit={hit} i={i} live={live} />
        ))}
      </ul>
      {rest > 0 && (
        <div className="load-more">
          <button type="button" className="btn btn-ghost" onClick={onMore}>
            Show more{' '}
            <span className="load-count">
              {shown} / {hits.length}
            </span>
          </button>
          <button type="button" className="load-all" onClick={onAll}>
            Show all
          </button>
        </div>
      )}
    </>
  );
}
