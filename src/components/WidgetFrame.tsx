import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { docFor } from '../lib/doc';
import { FAMILIES, type Props, type Widget } from '../lib/types';

interface FrameProps {
  widget: Widget;
  props: Props;
  transparent?: boolean;
  className?: string;
  eager?: boolean;
}

export function WidgetFrame({ widget, props, transparent, className, eager }: FrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(!!eager);

  useEffect(() => {
    const el = ref.current;
    if (!el || eager) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '600px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [eager]);

  const key = JSON.stringify(props);
  const doc = useMemo(
    () => (visible ? docFor(widget, props, { transparent }) : ''),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [visible, widget, key, transparent],
  );

  return (
    <div ref={ref} className={`w-frame ${className ?? ''}`}>
      {visible ? (
        <iframe
          srcDoc={doc}
          title={`${widget.name} preview`}
          loading="lazy"
          scrolling="no"
        />
      ) : (
        <span className="w-frame-skeleton" aria-hidden="true" />
      )}
    </div>
  );
}

interface StageProps {
  widget: Widget;
  props?: Props;
  height: number;
  transparent?: boolean;
  className?: string;
  live?: boolean;
  eager?: boolean;
}

function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/**
 * The still shot taken by scripts/shoot-previews.mjs. Every widget has one; the
 * typographic specimen below stays as the fallback while a shot is missing.
 */
export function Poster({ widget }: { widget: Widget }) {
  const [missing, setMissing] = useState(false);
  if (!missing) {
    return (
      <img
        className="poster-shot"
        src={`/widgets/shots/${widget.id}.jpg`}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setMissing(true)}
      />
    );
  }
  return <Specimen widget={widget} />;
}

function Specimen({ widget }: { widget: Widget }) {
  const fam = FAMILIES.find((f) => f.id === widget.family);
  const accent = fam?.accent ?? '#d8ff4a';
  let h = 2166136261;
  for (const ch of widget.id) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  const seed = Math.abs(h);
  const variant = seed % 6;
  const paper = variant >= 3;
  const hue = seed % 360;
  const text = luminance(accent) > 0.45 ? '#14110c' : '#f5f1e6';
  return (
    <div
      className={`poster poster--v${variant + 1}${paper ? ' poster--paper' : ''}`}
      style={{ '--fa': accent, '--fh': hue, '--pt': text } as CSSProperties}
    >
      <span className="poster-art" aria-hidden="true" />
      <span className="poster-grain" aria-hidden="true" />
      <span className="poster-glyph" aria-hidden="true">
        {widget.name.slice(0, 1)}
      </span>
      <span className="poster-index" aria-hidden="true">
        {String((seed % 89) + 10).padStart(2, '0')}
      </span>
      <span className="poster-fam">{fam?.name ?? 'Widget'}</span>
      <span className="poster-name">{widget.name}</span>
      <span className="poster-tags">{widget.tags.slice(0, 2).join(' · ')}</span>
      <span className="poster-play" aria-hidden="true">
        live →
      </span>
    </div>
  );
}

let mountSlot = 0;

/** Stagger iframe mounts so a page of previews never blocks the main thread. */
function scheduleMount(run: () => void): () => void {
  const now = Date.now();
  mountSlot = Math.max(mountSlot + 90, now);
  const timer = setTimeout(run, mountSlot - now);
  return () => clearTimeout(timer);
}

/** Shows the whole widget at full fidelity, scaled to fit the stage height. */
export function Stage({
  widget,
  props = {},
  height,
  transparent,
  className,
  live = true,
  eager = false,
}: StageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [hot, setHot] = useState(eager);

  // `live` off means poster until the pointer or keyboard arrives — a page of 36
  // previews then costs no iframes and no font requests at all.
  useEffect(() => {
    const el = ref.current;
    if (!el || !live || eager) return;
    if (typeof IntersectionObserver === 'undefined') {
      setHot(true);
      return;
    }
    let cancel: (() => void) | undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        cancel = scheduleMount(() => setHot(true));
      },
      { rootMargin: '120px 0px' },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancel?.();
    };
  }, [live, eager]);

  const natural = widget.height ?? 320;
  const scale = Math.min(1, height / natural);
  const offset = Math.max(0, (height - natural * scale) / 2);
  return (
    <div
      ref={ref}
      className={`stage ${hot ? 'is-hot' : ''} ${className ?? ''}`}
      style={{ height }}
      onMouseEnter={() => setHot(true)}
      onFocus={() => setHot(true)}
      onTouchStart={() => setHot(true)}
    >
      <Poster widget={widget} />
      {hot && (
        <div
          className="stage-zoom"
          style={{
            width: `${100 / scale}%`,
            height: natural,
            top: offset,
            transform: `scale(${scale})`,
          }}
        >
          <WidgetFrame widget={widget} props={props} transparent={transparent} eager={eager} />
        </div>
      )}
    </div>
  );
}
