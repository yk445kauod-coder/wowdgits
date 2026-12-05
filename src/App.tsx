import { Suspense, lazy, useEffect, useState } from 'react';
import { Toaster } from 'sonner';
import { Credits } from './components/Credits';
import { Detail } from './components/Detail';
import { FamilyPage } from './components/FamilyPage';
import { How } from './components/How';

import { CommandPalette } from './components/CommandPalette';
import { Gallery } from './components/Gallery';

import { SavedDesign } from './components/SavedDesign';


import { NotFound } from './components/NotFound';
import { TabBar, TopBar } from './components/Nav';
import { pageById } from './lib/landing';


import { WIDGET_MAP } from './lib/registry';

import { Systems, SystemDetail } from './components/Systems';
const MotionStudio = lazy(() => import('./components/MotionStudio').then((m) => ({ default: m.MotionStudio })));
const Landings = lazy(() => import('./components/Landings').then((m) => ({ default: m.Landings })));
const Templates = lazy(() => import('./components/Templates').then((m) => ({ default: m.Templates })));
const TemplateDetail = lazy(() => import('./components/Templates').then((m) => ({ default: m.TemplateDetail })));
const Sites = lazy(() => import('./components/Sites').then((m) => ({ default: m.Sites })));
const SiteDetail = lazy(() => import('./components/Sites').then((m) => ({ default: m.SiteDetail })));
const LandingDetail = lazy(() => import('./components/Landings').then((m) => ({ default: m.LandingDetail })));
const Mcp = lazy(() => import('./components/Mcp').then((m) => ({ default: m.Mcp })));
const Studio = lazy(() => import('./components/Studio').then((m) => ({ default: m.Studio })));
const System = lazy(() => import('./components/System').then((m) => ({ default: m.System })));
import { FAMILIES } from './lib/types';
import { KITS } from './lib/kits.generated';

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
  const isSystem = /^#\/system\/?$/.test(hash);
  const isMcp = /^#\/mcp/.test(hash);
  const pageId = (hash.match(/^#\/pages\/([\w-]+)/) || [])[1];
  const templateId = hash.match(/^#\/templates\/([a-z0-9-]+)/i)?.[1];
  const sitePage = hash.match(/^#\/sites\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?/i);
  const isTemplates = /^#\/templates\/?$/.test(hash);
  const isSites = /^#\/sites\/?$/.test(hash);
  const isPages = /^#\/pages/.test(hash);
  const isHow = /^#\/how/.test(hash);
  const isSystems = /^#\/(systems|brands)\/?$/.test(hash);
  const systemId = hash.match(/^#\/(?:systems|brands)\/([a-z0-9-]+)/i)?.[1];
  const savedId = hash.match(/^#\/d\/([a-z0-9]{6,16})/i)?.[1];
  const familyId = hash.match(/^#\/family\/([a-z0-9-]+)/i)?.[1];
  const isHome = /^#\/?$/.test(hash);
  const knownRoute =
    isHome ||
    !!widget ||
    (!!familyId && FAMILIES.some((f) => f.id === familyId)) ||
    isSystems ||
    !!systemId ||
    isHow ||
    isCredits ||
    isStudio ||
    isMotion ||
    isSystem ||
    isMcp ||
    isPages ||
    isTemplates ||
    isSites ||
    !!templateId ||
    !!sitePage ||
    !!savedId;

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
          : isSystems
            ? 'Design systems — wowdgits'
            : systemId
              ? `${KITS.find((k) => k.id === systemId)?.name ?? 'Design system'} — wowdgits`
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
                : templateId
                  ? 'Template — wowdgits'
                  : isTemplates
                    ? 'Templates — wowdgits'
                    : sitePage
                      ? 'Site — wowdgits'
                      : isSites
                        ? 'Sites — wowdgits'
                        : pageId
                  ? `${pageById(pageId)?.name ?? 'Page'} — wowdgits`
                  : isPages
                    ? 'Ready pages — wowdgits'
                    : !knownRoute
                      ? 'Not found — wowdgits'
                      : 'wowdgits — a library of web widgets';
  }, [hash, widget, familyId, isHow, isSystems, systemId, isCredits, isStudio, isMotion, isSystem, isMcp, isPages, pageId, knownRoute]);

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
      <TopBar />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <CommandPalette />
      <div className="aurora" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <main id="main" tabIndex={-1}>
      <Suspense fallback={<div className="route-loading" aria-busy="true" aria-live="polite">Loading…</div>}>
      {!knownRoute ? (
        <NotFound key={hash} path={hash} />
      ) : widget ? (
        <Detail key={widget.id} widget={widget} />
      ) : isStudio ? (
        <Studio key="studio" />
      ) : isMotion ? (
        <MotionStudio key="motion" />
      ) : isSystem ? (
        <System key="system" />
      ) : isMcp ? (
        <Mcp key="mcp" />
      ) : templateId ? (
        <TemplateDetail key={templateId} id={templateId} />
      ) : isTemplates ? (
        <Templates key="templates" />
      ) : sitePage ? (
        <SiteDetail key={`${sitePage[1]}/${sitePage[2] ?? 'home'}`} id={sitePage[1]} pageId={sitePage[2]} />
      ) : isSites ? (
        <Sites key="sites" />
      ) : pageId ? (
        <LandingDetail key={pageId} id={pageId} />
      ) : isPages ? (
        <Landings key="pages" />
      ) : systemId ? (
        <SystemDetail key={systemId} id={systemId} />
      ) : isSystems ? (
        <Systems key="systems" />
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
      </Suspense>
      </main>
      <TabBar />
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
