import { useEffect, useMemo, useRef, useState } from 'react';
import { docFor } from '../lib/doc';
import type { Props, Widget } from '../lib/types';

interface FrameProps {
  widget: Widget;
  props: Props;
  transparent?: boolean;
  className?: string;
}

export function WidgetFrame({ widget, props, transparent, className }: FrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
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
  }, []);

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
}

/** Shows the whole widget at full fidelity, scaled to fit the stage height. */
export function Stage({ widget, props = {}, height, transparent, className }: StageProps) {
  const natural = widget.height ?? 320;
  const scale = Math.min(1, height / natural);
  const offset = Math.max(0, (height - natural * scale) / 2);
  return (
    <div className={`stage ${className ?? ''}`} style={{ height }}>
      <div
        className="stage-zoom"
        style={{
          width: `${100 / scale}%`,
          height: natural,
          top: offset,
          transform: `scale(${scale})`,
        }}
      >
        <WidgetFrame widget={widget} props={props} transparent={transparent} />
      </div>
    </div>
  );
}
