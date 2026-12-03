import { useEffect, useState, type CSSProperties } from 'react';
import { toast } from 'sonner';
import { copyText } from '../lib/clipboard';
import { widgetBrief } from '../lib/ai-brief';
import { embedUrl, iframeSnippet } from '../lib/doc';
import { familyOf } from '../lib/registry';
import { type Hit } from '../lib/search';
import { Stage } from './WidgetFrame';

function Highlight({ text, q }: { text: string; q: string }) {
  const needle = q.trim().toLowerCase();
  if (!needle) return <>{text}</>;
  const parts = text.split(new RegExp(`(${needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === needle ? <mark key={i}>{part}</mark> : <span key={i}>{part}</span>,
      )}
    </>
  );
}

function useThumbHeight(): number {
  const [h, setH] = useState(() =>
    typeof window === 'undefined' ? 170 : window.innerWidth <= 900 ? 210 : 170,
  );
  useEffect(() => {
    const onResize = () => setH(window.innerWidth <= 900 ? 210 : 170);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return h;
}

export function ResultRow({ hit, i, live, query }: { hit: Hit; i: number; live: boolean; query: string }) {
  const { widget, why } = hit;
  const fam = familyOf(widget);
  const thumbHeight = useThumbHeight();
  const copy = async () => {
    const snippet = iframeSnippet(embedUrl(widget, {}, window.location.origin), widget);
    if (await copyText(snippet)) toast.success('Embed code copied');
    else toast.error('Your browser blocked the clipboard. Select the code instead.');
  };

  return (
    <li className="result" style={{ '--fa': fam.accent, '--i': i } as CSSProperties}>
      <a
        className="result-thumb"
        href={`#/w/${widget.id}`}
        tabIndex={-1}
        aria-label={`Preview of ${widget.name}`}
      >
        <Stage widget={widget} height={thumbHeight} live={live} eager={i < 4} />
      </a>

      <div className="result-body">
        <p className="result-crumb">
          wowdgits.pages.dev <span>›</span> {fam.name.toLowerCase()} <span>›</span> {widget.id}
        </p>

        <a className="result-title" href={`#/w/${widget.id}`}>
          <Highlight text={widget.name} q={query} />
        </a>

        <p className="result-snippet">
          <Highlight text={widget.blurb} q={query} />
        </p>

        <div className="result-meta">
          <span>{fam.name}</span>
          {widget.deps?.length ? (
            <span>{widget.deps[0].name.split(' ')[0]}</span>
          ) : (
            <span className="result-zero">no dependencies</span>
          )}
          <span>{widget.height ?? 320}px tall</span>
          <span>
            {widget.controls?.length
              ? `${widget.controls.length} control${widget.controls.length > 1 ? 's' : ''}`
              : 'no controls'}
          </span>
          <span className="result-tags">{widget.tags.slice(0, 3).join(' · ')}</span>
        </div>

        {why.length > 0 && query.trim() && (
          <p className="result-why">Matched on: {why.join(' · ')}</p>
        )}
      </div>

      <div className="result-actions">
        <a className="result-open" href={`#/w/${widget.id}`}>
          Open <span aria-hidden="true">→</span>
        </a>
        <button type="button" onClick={copy} title="Copy the iframe snippet">
          ⧉ Copy embed
        </button>
        <button
          type="button"
          onClick={async () => {
            if (await copyText(widgetBrief(widget))) toast.success('Brief copied — paste it into your agent');
          }}
          title="Copy a brief an AI agent can act on"
        >
          ✦ Copy for AI
        </button>
      </div>
    </li>
  );
}

export function ResultsFeed({
  hits,
  query,
  live,
  shown,
  onMore,
}: {
  hits: Hit[];
  query: string;
  live: boolean;
  shown: number;
  onMore: () => void;
}) {
  if (!hits.length) {
    return (
      <p className="serp-empty">
        Nothing matches “{query}”. Try a shorter word — <em>card</em>, <em>nav</em>,{' '}
        <em>chart</em>, <em>toggle</em> — or let your agent call the <a href="#/mcp">MCP server</a>.
      </p>
    );
  }

  return (
    <>
      <ol className="serp-list">
        {hits.slice(0, shown).map((hit, i) => (
          <ResultRow key={hit.widget.id} hit={hit} i={i} live={live} query={query} />
        ))}
      </ol>
      {hits.length > shown && (
        <div className="serp-more">
          <button type="button" onClick={onMore}>
            Show {Math.min(12, hits.length - shown)} more
          </button>
          <span>
            {shown} of {hits.length}
          </span>
        </div>
      )}
    </>
  );
}
