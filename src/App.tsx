import { useEffect, useState } from 'react';
import { Toaster } from 'sonner';
import { Credits } from './components/Credits';
import { Detail } from './components/Detail';
import { Gallery } from './components/Gallery';
import { MotionStudio } from './components/MotionStudio';
import { Studio } from './components/Studio';
import { System } from './components/System';
import { WIDGET_MAP } from './lib/registry';

function widgetFrom(hash: string) {
  const m = hash.match(/^#\/w\/([a-z0-9-]+)/i);
  return m ? WIDGET_MAP.get(m[1]) : undefined;
}

export function App() {
  const [hash, setHash] = useState(() => window.location.hash || '#/');
  const widget = widgetFrom(hash);
  const isCredits = /^#\/credits/.test(hash);
  const isStudio = /^#\/studio/.test(hash);
  const isMotion = /^#\/motion/.test(hash);
  const isSystem = /^#\/system/.test(hash);

  useEffect(() => {
    const onHash = () => setHash(window.location.hash || '#/');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = widget
      ? `${widget.name} — wowdges`
      : isCredits
        ? 'Credits & licences — wowdges'
        : isStudio
          ? 'Studio — wowdges'
          : isMotion
            ? 'Motion studio — wowdges'
            : isSystem
              ? 'Design system — wowdges'
              : 'wowdges — a library of web widgets';
  }, [hash, widget, isCredits, isStudio, isMotion, isSystem]);

  useEffect(() => {
    if (!widget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') window.location.hash = '#/';
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [widget]);

  return (
    <>
      {widget ? (
        <Detail key={widget.id} widget={widget} />
      ) : isStudio ? (
        <Studio key="studio" />
      ) : isMotion ? (
        <MotionStudio key="motion" />
      ) : isSystem ? (
        <System key="system" />
      ) : isCredits ? (
        <Credits />
      ) : (
        <Gallery />
      )}
      <Toaster
        position="bottom-right"
        theme="dark"
        toastOptions={{
          style: {
            background: '#111114',
            border: '1px solid rgba(236,233,221,.14)',
            color: '#ece9dd',
            fontFamily: "'Instrument Sans', system-ui, sans-serif",
            fontSize: '12.5px',
          },
        }}
      />
    </>
  );
}
