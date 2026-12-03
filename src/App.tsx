import { useEffect, useState } from 'react';
import { Toaster } from 'sonner';
import { Credits } from './components/Credits';
import { Detail } from './components/Detail';
import { FamilyPage } from './components/FamilyPage';
import { How } from './components/How';
import { Brands, BrandDetail } from './components/Brands';
import { CommandPalette } from './components/CommandPalette';
import { Gallery } from './components/Gallery';
import { MotionStudio } from './components/MotionStudio';
import { SavedDesign } from './components/SavedDesign';
import { LandingDetail, Landings } from './components/Landings';
import { Mcp } from './components/Mcp';
import { pageById } from './lib/landing';
import { Studio } from './components/Studio';
import { System } from './components/System';
import { WIDGET_MAP } from './lib/registry';
import { FAMILIES } from './lib/types';
import { BRANDS } from './lib/brands';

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
  const isMcp = /^#\/mcp/.test(hash);
  const pageId = (hash.match(/^#\/pages\/([\w-]+)/) || [])[1];
  const isPages = /^#\/pages/.test(hash);
  const isHow = /^#\/how/.test(hash);
  const isBrands = /^#\/brands\/?$/.test(hash);
  const brandId = hash.match(/^#\/brands\/([a-z0-9-]+)/i)?.[1];
  const savedId = hash.match(/^#\/d\/([a-z0-9]{6,16})/i)?.[1];
  const familyId = hash.match(/^#\/family\/([a-z0-9-]+)/i)?.[1];

  useEffect(() => {
    const onHash = () => setHash(window.location.hash || '#/');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = widget
      ? `${widget.name} — wowdgits`
      : familyId
        ? `${FAMILIES.find((f) => f.id === familyId)?.name ?? 'Family'} widgets — wowdgits`
        : isHow
          ? 'How to embed — wowdgits'
          : isBrands
            ? 'Design kits — wowdgits'
            : brandId
              ? `${BRANDS.find((b) => b.id === brandId)?.name ?? 'Brand'} kit — wowdgits`
          : isCredits
        ? 'Credits & licences — wowdgits'
        : isStudio
          ? 'Studio — wowdgits'
          : isMotion
            ? 'Motion studio — wowdgits'
            : isSystem
              ? 'Design system — wowdgits'
              : isMcp
                ? 'MCP server — wowdgits'
                : pageId
                  ? `${pageById(pageId)?.name ?? 'Page'} — wowdgits`
                  : isPages
                    ? 'Ready pages — wowdgits'
                    : 'wowdgits — a library of web widgets';
  }, [hash, widget, familyId, isHow, isBrands, brandId, isCredits, isStudio, isMotion, isSystem, isMcp, isPages, pageId]);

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
      <CommandPalette />
      <div className="aurora" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      {widget ? (
        <Detail key={widget.id} widget={widget} />
      ) : isStudio ? (
        <Studio key="studio" />
      ) : isMotion ? (
        <MotionStudio key="motion" />
      ) : isSystem ? (
        <System key="system" />
      ) : isMcp ? (
        <Mcp key="mcp" />
      ) : pageId ? (
        <LandingDetail key={pageId} id={pageId} />
      ) : isPages ? (
        <Landings key="pages" />
      ) : brandId ? (
        <BrandDetail key={brandId} id={brandId} />
      ) : isBrands ? (
        <Brands key="brands" />
      ) : isHow ? (
        <How key="how" />
      ) : familyId ? (
        <FamilyPage key={familyId} id={familyId} />
      ) : savedId ? (
        <SavedDesign key={savedId} id={savedId} />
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
