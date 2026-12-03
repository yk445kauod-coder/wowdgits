import { escapeHtml as esc } from './doc';
import { LIB } from './deps';
import type { Dep, Source, Widget } from './types';

export type EffectId =
  | 'fade-up'
  | 'pop'
  | 'split'
  | 'blur'
  | 'slide'
  | 'rotate'
  | 'stagger'
  | 'typewriter'
  | 'float'
  | 'marquee'
  | 'glow'
  | 'count';

export interface MotionSpec {
  effect: EffectId;
  text: string;
  sub: string;
  accent: string;
  duration: number;
  delay: number;
  stagger: number;
  ease: string;
  loop: boolean;
  size: number;
}

export const EFFECTS: { id: EffectId; label: string; hint: string }[] = [
  { id: 'fade-up', label: 'Fade up', hint: 'The default entrance' },
  { id: 'pop', label: 'Pop in', hint: 'Back-ease overshoot' },
  { id: 'split', label: 'Split chars', hint: 'SplitType + stagger' },
  { id: 'blur', label: 'Blur in', hint: 'Focus pull' },
  { id: 'slide', label: 'Slide in', hint: 'From the left' },
  { id: 'rotate', label: 'Tilt up', hint: 'Rotation + rise' },
  { id: 'stagger', label: 'Word stagger', hint: 'SplitType words' },
  { id: 'typewriter', label: 'Typewriter', hint: 'Character by character' },
  { id: 'float', label: 'Float loop', hint: 'Endless sine drift' },
  { id: 'marquee', label: 'Marquee', hint: 'Seamless horizontal loop' },
  { id: 'glow', label: 'Glow pulse', hint: 'Text shadow loop' },
  { id: 'count', label: 'Count up', hint: 'Number tween' },
];

export function defaultMotion(): MotionSpec {
  return {
    effect: 'split',
    text: 'Motion that earns the click',
    sub: 'GSAP timeline · split text · custom easing',
    accent: '#d8ff4a',
    duration: 1.1,
    delay: 0.15,
    stagger: 0.035,
    ease: 'power3.out',
    loop: false,
    size: 46,
  };
}

const CSS = `*{box-sizing:border-box}
body{margin:0}
.mst{width:100%;min-height:100vh;display:grid;place-items:center;padding:28px;background:radial-gradient(120% 90% at 50% 0%,color-mix(in srgb,var(--a) 10%,#0b0b0d) 0%,#0b0b0d 58%);overflow:hidden}
.mst-inner{width:min(100%,680px);text-align:center;display:flex;flex-direction:column;align-items:center;gap:14px}
.mst-eyebrow{font-family:'JetBrains Mono',monospace;font-size:9px;letter-spacing:.2em;text-transform:uppercase;color:color-mix(in srgb,var(--a) 70%,#8b8b83)}
.mst-title{margin:0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(28px,calc(var(--sz) * 1px),72px);line-height:1.04;letter-spacing:-.025em;color:#f4f1e6}
.mst-sub{margin:0;font-family:'Instrument Sans',system-ui,sans-serif;font-size:12.5px;line-height:1.6;color:#918e84}
.mst-dots{display:flex;gap:5px;margin-top:6px}
.mst-dots i{width:5px;height:5px;border-radius:50%;background:var(--a);opacity:.35}
.mst-dots i:first-child{opacity:1}
.mst-marquee{width:100%;overflow:hidden;white-space:nowrap}
.mst-track{display:inline-flex;gap:32px;will-change:transform}
.mst-track span{font-family:'Instrument Serif',Georgia,serif;font-size:clamp(28px,calc(var(--sz) * 1px),64px);color:#f4f1e6;letter-spacing:-.02em}
@media (prefers-reduced-motion:reduce){.mst *{animation:none!important;transition:none!important}}`;

function htmlFor(s: MotionSpec): string {
  const title =
    s.effect === 'marquee'
      ? `<div class="mst-marquee"><div class="mst-track">${Array.from({ length: 4 })
          .map(() => `<span>${esc(s.text)}</span><span style="color:var(--a)">✳</span>`)
          .join('')}</div></div>`
      : `<h1 class="mst-title">${esc(s.text)}</h1>`;
  return `<div class="mst" style="--a:${esc(s.accent)};--sz:${s.size}">
  <div class="mst-inner">
    <span class="mst-eyebrow">GSAP · ${esc(s.effect)}</span>
    ${title}
    <p class="mst-sub">${esc(s.sub)}</p>
    <div class="mst-dots" aria-hidden="true"><i></i><i></i><i></i></div>
  </div>
</div>`;
}

function jsFor(s: MotionSpec): string {
  const d = s.duration;
  const dl = s.delay;
  const st = s.stagger;
  const ease = s.ease;
  const loop = s.loop;
  const common = `duration:${d},delay:${dl},ease:'${ease}'`;
  const head = `(function(){
  var root=document.querySelector('.mst');
  if(!root) return;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var title=root.querySelector('.mst-title')||root.querySelector('.mst-track');
  if(reduce||!window.gsap){ return; }
  gsap.defaults({ease:'${ease}'});
`;
  let body = '';
  switch (s.effect) {
    case 'fade-up':
      body = `  gsap.from('.mst-title',{y:34,opacity:0,${common}});
  gsap.from('.mst-sub',{y:18,opacity:0,duration:${d},delay:${dl + d * 0.4},ease:'${ease}'});
  gsap.from('.mst-eyebrow',{opacity:0,duration:${d * 0.8},delay:${dl * 0.5}});`;
      break;
    case 'pop':
      body = `  gsap.from('.mst-title',{scale:0.72,opacity:0,${common},ease:'back.out(1.7)'});
  gsap.from('.mst-sub',{y:12,opacity:0,duration:${d * 0.7},delay:${dl + d * 0.5}});`;
      break;
    case 'split':
      body = `  var split=new SplitType('.mst-title',{types:'chars,words'});
  gsap.from(split.chars,{y:'0.9em',opacity:0,${common},stagger:${st}});`;
      break;
    case 'blur':
      body = `  gsap.from('.mst-title',{filter:'blur(18px)',opacity:0,${common}});
  gsap.from('.mst-sub',{filter:'blur(8px)',opacity:0,duration:${d},delay:${dl + d * 0.4}});`;
      break;
    case 'slide':
      body = `  gsap.from('.mst-title',{x:-70,opacity:0,${common}});
  gsap.from('.mst-sub',{x:-40,opacity:0,duration:${d},delay:${dl + d * 0.35}});`;
      break;
    case 'rotate':
      body = `  gsap.from('.mst-title',{y:36,rotate:-5,opacity:0,transformOrigin:'left center',${common}});
  gsap.from('.mst-sub',{y:16,opacity:0,duration:${d},delay:${dl + d * 0.35}});`;
      break;
    case 'stagger':
      body = `  var split=new SplitType('.mst-title',{types:'words'});
  gsap.from(split.words,{y:26,opacity:0,${common},stagger:${Math.max(st, 0.06)}});`;
      break;
    case 'typewriter':
      body = `  var text=title.textContent;
  title.textContent='';
  var i=0;
  var speed=Math.max(18,((${d}*1000)/Math.max(text.length,1)));
  var timer=setInterval(function(){
    title.textContent=text.slice(0,++i);
    if(i>=text.length){clearInterval(timer);}
  },speed);`;
      break;
    case 'float':
      body = `  gsap.to('.mst-title',{y:-16,duration:${Math.max(d, 1.4)},repeat:-1,yoyo:true,ease:'sine.inOut'});
  gsap.from('.mst-sub',{opacity:0,y:10,duration:${d},delay:${dl}});`;
      break;
    case 'marquee':
      body = `  var track=root.querySelector('.mst-track');
  gsap.to(track,{xPercent:-50,duration:${Math.max(d * 6, 8)},ease:'none',repeat:-1});`;
      break;
    case 'glow':
      body = `  gsap.from('.mst-title',{opacity:0,${common}});
  gsap.to('.mst-title',{textShadow:'0 0 42px ${s.accent.replace(/'/g, '')}',repeat:-1,yoyo:true,duration:1.8,ease:'sine.inOut',delay:${dl + d}});`;
      break;
    case 'count': {
      body = `  var target=parseFloat((title.textContent||'').replace(/[^0-9.]/g,''))||100;
  var obj={v:0};
  title.textContent='0';
  gsap.to(obj,{v:target,duration:${Math.max(d, 1)},delay:${dl},ease:'${ease}',onUpdate:function(){title.textContent=Math.round(obj.v).toLocaleString();}});`;
      break;
    }
  }
  if (loop && ['fade-up', 'pop', 'split', 'blur', 'slide', 'rotate', 'stagger'].includes(s.effect)) {
    body += `\n  gsap.timeline({repeat:-1,repeatDelay:1.1}).add(gsap.timeline().from('.mst-title',{opacity:0,y:18,duration:${d}}),0);`;
  }
  return head + body + `\n  gsap.set('.mst-dots i',{opacity:0.85});\n})();`;
}

export function renderMotion(s: MotionSpec): Source {
  return { html: htmlFor(s), css: CSS, js: jsFor(s) };
}

export function motionDeps(s: MotionSpec): Dep[] {
  return s.effect === 'split' || s.effect === 'stagger' ? [LIB.gsap, LIB.splitType] : [LIB.gsap];
}

export function motionWidget(s: MotionSpec): Widget {
  return {
    id: 'motion',
    name: 'Custom motion',
    family: 'motion',
    blurb: 'A motion study composed in the wowdgits motion studio.',
    tags: ['studio', 'gsap'],
    height: 360,
    bg: 'dark',
    stage: '#0b0b0d',
    deps: motionDeps(s),
    build: () => renderMotion(s),
  };
}

export function encodeMotion(s: MotionSpec): string {
  const json = JSON.stringify(s);
  const b64 = btoa(String.fromCharCode(...new TextEncoder().encode(json)));
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeMotion(raw: string): MotionSpec | null {
  try {
    const b64 = raw.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64.padEnd(Math.ceil(b64.length / 4) * 4, '='));
    const json = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
    const s = JSON.parse(json) as MotionSpec;
    return s && typeof s.text === 'string' ? s : null;
  } catch {
    return null;
  }
}
