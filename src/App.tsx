import { Suspense, lazy, useEffect, useState } from 'react';
import { Toaster } from 'sonner';
import { Credits } from './components/Credits';
import { Detail } from './components/Detail';
import { FamilyPage } from './components/FamilyPage';
import { Faq } from './components/Faq';
import { How } from './components/How';

import { CommandPalette } from './components/CommandPalette';
import { Gallery } from './components/Gallery';

import { SavedDesign } from './components/SavedDesign';


import { NotFound } from './components/NotFound';
import { TabBar, TopBar } from './components/Nav';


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
const Skills = lazy(() => import('./components/Skills').then((m) => ({ default: m.Skills })));
const SkillDetail = lazy(() => import('./components/Skills').then((m) => ({ default: m.SkillDetail })));
const Studio = lazy(() => import('./components/Studio').then((m) => ({ default: m.Studio })));
const System = lazy(() => import('./components/System').then((m) => ({ default: m.System })));
import { FAMILIES } from './lib/types';
import { syncHead } from './lib/head';
import { ROUTE_EVENT, currentRoute, installLinkInterceptor, migrateLegacyHash, navigate } from './lib/route';

function widgetFrom(route: string) {
  const m = route.match(/^\/w\/([a-z0-9-]+)/i);
  return m ? WIDGET_MAP.get(m[1]) : undefined;
}

export function App() {
  const [hash, setHash] = useState(() => {
    migrateLegacyHash();
    return currentRoute();
  });
  const widget = widgetFrom(hash);
  const isCredits = /^\/credits/.test(hash);
  const isStudio = /^\/studio/.test(hash);
  const isMotion = /^\/motion/.test(hash);
  const isSystem = /^\/system\/?$/.test(hash);
  const isMcp = /^\/agents/.test(hash);
  const pageId = (hash.match(/^\/pages\/([\w-]+)/) || [])[1];
  const templateId = hash.match(/^\/templates\/([a-z0-9-]+)/i)?.[1];
  const sitePage = hash.match(/^\/sites\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?/i);
  const isTemplates = /^\/templates\/?$/.test(hash);
  const isSites = /^\/sites\/?$/.test(hash);
  const isPages = /^\/pages/.test(hash);
  const isHow = /^\/how/.test(hash);
  const isFaq = /^\/faq/.test(hash);
  const isSkills = /^\/skills\/?$/.test(hash);
  const skillId = hash.match(/^\/skills\/([a-z0-9-]+)\/?$/i)?.[1];
  const isSystems = /^\/(systems|brands)\/?$/.test(hash);
  const systemId = hash.match(/^\/(?:systems|brands)\/([a-z0-9-]+)/i)?.[1];
  const savedId = hash.match(/^\/d\/([a-z0-9]{6,16})/i)?.[1];
  const familyId = hash.match(/^\/family\/([a-z0-9-]+)/i)?.[1];
  const isHome = /^\/?$/.test(hash);
  const knownRoute =
    isHome ||
    !!widget ||
    (!!familyId && FAMILIES.some((f) => f.id === familyId)) ||
    isSystems ||
    !!systemId ||
    isHow ||
    isFaq ||
    isCredits ||
    isStudio ||
    isMotion ||
    isSystem ||
    isMcp ||
    isPages ||
    isTemplates ||
    isSkills ||
    !!skillId ||
    isSites ||
    !!templateId ||
    !!sitePage ||
    !!savedId;

  useEffect(() => {
    const onRoute = () => setHash(currentRoute());
    window.addEventListener('popstate', onRoute);
    window.addEventListener('hashchange', onRoute);
    window.addEventListener(ROUTE_EVENT, onRoute);
    return () => {
      window.removeEventListener('popstate', onRoute);
      window.removeEventListener('hashchange', onRoute);
      window.removeEventListener(ROUTE_EVENT, onRoute);
    };
  }, []);

  useEffect(() => installLinkInterceptor(), []);

  useEffect(() => {
    window.scrollTo(0, 0);
    syncHead(hash);
  }, [hash]);

  useEffect(() => {
    if (!widget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') navigate('/');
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
      ) : skillId ? (
        <SkillDetail key={skillId} id={skillId} />
      ) : isSkills ? (
        <Skills key="skills" />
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
      ) : isFaq ? (
        <Faq key="faq" />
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
