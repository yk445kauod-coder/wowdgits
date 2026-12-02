import { escapeHtml as esc } from '../lib/doc';
import { LIB } from '../lib/deps';
import type { Widget } from '../lib/types';

const RING = 2 * Math.PI * 52;

function commas(n: number): string {
  const s = String(Math.round(n));
  let out = '';
  let count = 0;
  for (let i = s.length - 1; i >= 0; i -= 1) {
    out = s.charAt(i) + out;
    count += 1;
    if (count % 3 === 0 && i > 0) out = ',' + out;
  }
  return out;
}

function words(s: string): string {
  return s
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => `<span class="mtl-w">${esc(w)}</span>`)
    .join(' ');
}

function list(s: string, fallback: string[]): string[] {
  const items = s
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
  return items.length ? items : fallback;
}

export const motion: Widget[] = [
  {
    id: 'mot-timeline-hero',
    name: 'Timeline Hero',
    family: 'motion',
    blurb:
      'A GSAP timeline lifts the eyebrow, staggers the headline words, scales in a rule and pops the CTA, and Replay rebuilds it.',
    tags: ['hero', 'timeline', 'stagger', 'gsap', 'replay'],
    height: 320,
    bg: 'dark',
    deps: [LIB.gsap],
    controls: [
      { key: 'headline', label: 'Headline', type: 'text', value: 'Motion that earns the click' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#86efac' },
      {
        key: 'duration',
        label: 'Duration',
        type: 'range',
        value: 1.2,
        min: 0.6,
        max: 2,
        step: 0.1,
        unit: 's',
      },
    ],
    build(p) {
      const accent = String(p.accent);
      const duration = Number(p.duration);
      const headline = String(p.headline).trim() || 'Motion that earns the click';
      return {
        html: `<div class="mtl-root">
  <span class="mtl-glow" aria-hidden="true"></span>
  <p class="mtl-eyebrow">GSAP timeline · replayable</p>
  <h2 class="mtl-h">${words(headline)}</h2>
  <span class="mtl-rule" aria-hidden="true"></span>
  <div class="mtl-row">
    <button type="button" class="mtl-cta">Book a demo <span aria-hidden="true">→</span></button>
    <button type="button" class="mtl-replay" data-replay aria-label="Replay the headline animation">Replay</button>
  </div>
</div>`,
        css: `.mtl-root{position:relative;isolation:isolate;width:min(100%,420px);min-width:0;font-family:'Instrument Sans',system-ui,sans-serif;color:#f2f5f9}
.mtl-glow{position:absolute;z-index:-1;left:-22%;right:-22%;top:-70px;height:230px;background:radial-gradient(46% 58% at 26% 46%,${accent}66,transparent 72%),radial-gradient(42% 52% at 80% 28%,#a78bfa44,transparent 74%);filter:blur(8px);pointer-events:none}
.mtl-eyebrow{margin:0 0 10px;font:600 10.5px 'JetBrains Mono',monospace;letter-spacing:.18em;text-transform:uppercase;color:${accent}}
.mtl-h{display:flex;flex-wrap:wrap;gap:0 .28em;margin:0;overflow:hidden;padding-bottom:.08em;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(26px,8.4vw,40px);line-height:1.04;letter-spacing:-.01em}
.mtl-w{display:inline-block;max-width:100%;overflow-wrap:anywhere;will-change:transform}
.mtl-rule{display:block;height:2px;width:56px;margin:14px 0 18px;border-radius:2px;background:${accent};transform-origin:left center}
.mtl-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.mtl-cta{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:12px;padding:11px 16px;font:600 12.5px 'Instrument Sans',sans-serif;color:#08120d;background:linear-gradient(180deg,#fff,${accent});box-shadow:0 14px 30px -14px ${accent};cursor:pointer;transition:box-shadow .2s}
.mtl-cta:hover{box-shadow:0 18px 36px -14px ${accent}}
.mtl-replay{border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);color:#e8edf4;border-radius:12px;padding:11px 14px;font:600 12px 'Instrument Sans',sans-serif;cursor:pointer;transition:background .2s}
.mtl-replay:hover{background:rgba(255,255,255,.12)}
.mtl-cta:focus-visible,.mtl-replay:focus-visible{outline:2px solid ${accent};outline-offset:3px}
@media (prefers-reduced-motion:reduce){.mtl-root *{transition:none!important}}`,
        js:
          `(function(){
  var root=document.querySelector('.mtl-root');if(!root)return;
  var g=window.gsap;if(!g)return;
  var eyebrow=root.querySelector('.mtl-eyebrow');
  var words=root.querySelectorAll('.mtl-w');
  var rule=root.querySelector('.mtl-rule');
  var cta=root.querySelector('.mtl-cta');
  var replay=root.querySelector('[data-replay]');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DUR=` +
          duration +
          `;
  var tl=null;
  function targets(){ return root.querySelectorAll('.mtl-eyebrow,.mtl-w,.mtl-rule,.mtl-cta'); }
  function play(){
    if(tl){ tl.kill(); }
    g.set(targets(),{clearProps:'all'});
    if(reduce){ return; }
    tl=g.timeline({defaults:{ease:'power3.out'}});
    tl.from(eyebrow,{opacity:0,y:-10,duration:DUR*0.5})
      .from(words,{opacity:0,yPercent:115,duration:DUR*0.75,stagger:DUR*0.06},'-='+(DUR*0.2))
      .from(rule,{scaleX:0,duration:DUR*0.55},'-='+(DUR*0.35))
      .fromTo(cta,{opacity:0,scale:0.8},{opacity:1,scale:1,duration:DUR*0.6,ease:'back.out(2)'},'-='+(DUR*0.25));
  }
  if(replay){ replay.addEventListener('click',play); }
  play();
})();`,
      };
    },
  },

  {
    id: 'mot-magnetic-button',
    name: 'Magnetic Button',
    family: 'motion',
    blurb:
      'A button that leans toward the pointer with gsap.quickTo and springs back to centre the moment the pointer leaves.',
    tags: ['button', 'magnetic', 'quickto', 'hover'],
    height: 240,
    bg: 'dark',
    deps: [LIB.gsap],
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Pull me closer' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#86efac' },
    ],
    build(p) {
      const accent = String(p.accent);
      const label = esc(String(p.label).trim() || 'Pull me closer');
      return {
        html: `<div class="mmg-root">
  <span class="mmg-glow" aria-hidden="true"></span>
  <div class="mmg-stage">
    <button type="button" class="mmg-btn" data-btn aria-label="${label} — magnetic button">
      <span>${label}</span><span class="mmg-dot" aria-hidden="true"></span>
    </button>
    <p class="mmg-hint">Pointer pulls · springs back</p>
  </div>
</div>`,
        css: `.mmg-root{position:relative;isolation:isolate;width:min(100%,360px);min-width:0;font-family:'Instrument Sans',system-ui,sans-serif}
.mmg-glow{position:absolute;z-index:-1;inset:-28px;background:radial-gradient(52% 62% at 50% 50%,${accent}44,transparent 72%);filter:blur(16px);pointer-events:none}
.mmg-stage{display:flex;flex-direction:column;align-items:center;gap:16px;padding:26px 16px;border-radius:20px;border:1px dashed rgba(255,255,255,.14);background:rgba(255,255,255,.03)}
.mmg-btn{display:inline-flex;align-items:center;gap:10px;border:0;border-radius:999px;padding:14px 22px;font:600 14px 'Instrument Sans',sans-serif;color:#08120d;background:linear-gradient(180deg,#fff,${accent});box-shadow:0 18px 36px -18px ${accent},inset 0 1px 0 #fff;cursor:pointer;will-change:transform;transition:box-shadow .25s}
.mmg-btn:hover{box-shadow:0 22px 44px -16px ${accent},inset 0 1px 0 #fff}
.mmg-btn:focus-visible{outline:2px solid ${accent};outline-offset:4px}
.mmg-dot{width:7px;height:7px;border-radius:50%;background:#08120d;opacity:.55}
.mmg-hint{margin:0;font:500 10.5px 'JetBrains Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:rgba(242,245,249,.42)}
@media (max-width:340px){.mmg-btn{padding:12px 16px;font-size:13px}}
@media (prefers-reduced-motion:reduce){.mmg-root *{transition:none!important}}`,
        js: `(function(){
  var root=document.querySelector('.mmg-root');if(!root)return;
  var g=window.gsap;if(!g)return;
  var stage=root.querySelector('.mmg-stage');
  var btn=root.querySelector('[data-btn]');
  if(!stage||!btn)return;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce){ return; }
  var xTo=g.quickTo(btn,'x',{duration:0.45,ease:'power3'});
  var yTo=g.quickTo(btn,'y',{duration:0.45,ease:'power3'});
  var rTo=g.quickTo(btn,'rotation',{duration:0.6,ease:'power3'});
  function move(e){
    var b=btn.getBoundingClientRect();
    if(!b.width){ return; }
    var dx=(e.clientX-(b.left+b.width/2))/(b.width*0.9);
    var dy=(e.clientY-(b.top+b.height/2))/(b.height*1.6);
    dx=Math.max(-1,Math.min(1,dx));
    dy=Math.max(-1,Math.min(1,dy));
    xTo(dx*18);yTo(dy*14);rTo(dx*6);
  }
  function rest(){ xTo(0);yTo(0);rTo(0); }
  stage.addEventListener('pointermove',move);
  stage.addEventListener('pointerleave',rest);
  btn.addEventListener('pointerdown',function(){ g.to(btn,{scale:0.96,duration:0.15,overwrite:true}); });
  btn.addEventListener('pointerup',function(){ g.to(btn,{scale:1,duration:0.35,ease:'elastic.out(1,0.5)',overwrite:true}); });
  btn.addEventListener('focus',function(){ g.to(btn,{scale:1.04,duration:0.3,overwrite:true}); });
  btn.addEventListener('blur',function(){ g.to(btn,{scale:1,duration:0.3,overwrite:true});rest(); });
})();`,
      };
    },
  },

  {
    id: 'mot-split-reveal',
    name: 'Split Reveal',
    family: 'motion',
    blurb:
      'SplitType breaks the headline into characters and GSAP staggers them in on load, then again every time you hover the panel.',
    tags: ['splittype', 'stagger', 'headline', 'hover'],
    height: 260,
    bg: 'dark',
    deps: [LIB.gsap, LIB.splitType],
    controls: [
      { key: 'headline', label: 'Headline', type: 'text', value: 'Every letter arrives' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#86efac' },
    ],
    build(p) {
      const accent = String(p.accent);
      const headline = esc(String(p.headline).trim() || 'Every letter arrives');
      return {
        html: `<div class="msr-root">
  <span class="msr-glow" aria-hidden="true"></span>
  <p class="msr-kicker">SplitType · char stagger</p>
  <h2 class="msr-h" data-headline>${headline}</h2>
  <div class="msr-foot">
    <button type="button" class="msr-btn" data-replay aria-label="Replay the character stagger">Replay</button>
    <span class="msr-hint">Hover to re-run</span>
  </div>
</div>`,
        css: `.msr-root{position:relative;isolation:isolate;width:min(100%,420px);min-width:0;font-family:'Instrument Sans',system-ui,sans-serif;color:#f2f5f9}
.msr-glow{position:absolute;z-index:-1;left:-18%;right:-18%;top:-40px;height:200px;background:radial-gradient(50% 60% at 40% 50%,${accent}4d,transparent 72%);filter:blur(14px);pointer-events:none}
.msr-kicker{margin:0 0 12px;font:600 10.5px 'JetBrains Mono',monospace;letter-spacing:.18em;text-transform:uppercase;color:${accent}}
.msr-h{margin:0;overflow:hidden;padding:.06em 0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(30px,9.2vw,46px);line-height:1.02;letter-spacing:-.01em}
.msr-h .char{display:inline-block;will-change:transform}
.msr-foot{display:flex;align-items:center;gap:12px;margin-top:18px;flex-wrap:wrap}
.msr-btn{border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);color:#e8edf4;border-radius:11px;padding:9px 14px;font:600 11.5px 'Instrument Sans',sans-serif;cursor:pointer;transition:background .2s}
.msr-btn:hover{background:rgba(255,255,255,.12)}
.msr-btn:focus-visible{outline:2px solid ${accent};outline-offset:3px}
.msr-hint{font:500 10.5px 'JetBrains Mono',monospace;letter-spacing:.06em;color:rgba(242,245,249,.42)}
@media (max-width:340px){.msr-foot{gap:8px;margin-top:14px}}
@media (prefers-reduced-motion:reduce){.msr-root *{transition:none!important}}`,
        js: `(function(){
  var root=document.querySelector('.msr-root');if(!root)return;
  var g=window.gsap,ST=window.SplitType;
  var head=root.querySelector('[data-headline]');
  var replay=root.querySelector('[data-replay]');
  if(!g||!ST||!head)return;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var split=null;
  try{ split=new ST(head,{types:'chars'}); }catch(e){ return; }
  var chars=split.chars;
  if(!chars||!chars.length)return;
  function run(){
    g.fromTo(chars,{yPercent:120,opacity:0},{yPercent:0,opacity:1,duration:0.6,stagger:0.03,ease:'power3.out',overwrite:true});
  }
  if(reduce){ g.set(chars,{clearProps:'all'}); return; }
  run();
  var timer=null;
  root.addEventListener('pointerenter',function(){
    if(timer){ clearTimeout(timer); }
    timer=setTimeout(run,30);
  });
  if(replay){ replay.addEventListener('click',run); }
})();`,
      };
    },
  },

  {
    id: 'mot-marquee',
    name: 'GSAP Marquee',
    family: 'motion',
    blurb:
      'A seamless marquee built on a repeating GSAP tween whose xPercent is wrapped, pausing while you hover and reversing on demand.',
    tags: ['marquee', 'loop', 'wrap', 'hover pause'],
    height: 240,
    bg: 'dark',
    deps: [LIB.gsap],
    controls: [
      {
        key: 'phrases',
        label: 'Phrases (comma separated)',
        type: 'text',
        value: 'Design, Motion, Systems, Craft, Ship it',
      },
      { key: 'accent', label: 'Accent', type: 'color', value: '#86efac' },
      {
        key: 'direction',
        label: 'Direction',
        type: 'select',
        value: 'left',
        options: [
          { label: 'Left', value: 'left' },
          { label: 'Right', value: 'right' },
        ],
      },
    ],
    build(p) {
      const accent = String(p.accent);
      const dir = String(p.direction) === 'right' ? 'right' : 'left';
      const phrases = list(String(p.phrases), ['Design', 'Motion', 'Systems', 'Craft']);
      const items = phrases.map((s) => `<span class="mmq-item">${esc(s)}</span>`).join('');
      const pressed = dir === 'right';
      return {
        html: `<div class="mmq-root" data-dir="${dir}">
  <span class="mmq-glow" aria-hidden="true"></span>
  <p class="mmq-kicker">Seamless loop · hover pauses</p>
  <div class="mmq-view">
    <div class="mmq-track" data-track>
      <div class="mmq-set">${items}</div>
      <div class="mmq-set" aria-hidden="true">${items}</div>
    </div>
  </div>
  <div class="mmq-bar">
    <span class="mmq-state" data-state>${pressed ? 'Right' : 'Left'}</span>
    <button type="button" class="mmq-btn" data-reverse aria-pressed="${pressed ? 'true' : 'false'}" aria-label="Reverse the marquee direction">${pressed ? 'Reverse on' : 'Reverse'}</button>
  </div>
</div>`,
        css: `.mmq-root{position:relative;isolation:isolate;width:min(100%,460px);min-width:0;font-family:'Instrument Sans',system-ui,sans-serif;color:#f2f5f9}
.mmq-glow{position:absolute;z-index:-1;left:-10%;right:-10%;top:-30px;height:180px;background:radial-gradient(50% 60% at 30% 50%,${accent}3d,transparent 72%);filter:blur(16px);pointer-events:none}
.mmq-kicker{margin:0 0 12px;font:600 10.5px 'JetBrains Mono',monospace;letter-spacing:.18em;text-transform:uppercase;color:${accent}}
.mmq-view{position:relative;overflow:hidden;border-radius:16px;border:1px solid rgba(255,255,255,.12);background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.02));padding:14px 0;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%)}
.mmq-track{display:flex;width:max-content;will-change:transform}
.mmq-set{display:flex;align-items:center;gap:22px;padding-right:22px}
.mmq-item{display:inline-flex;align-items:center;gap:8px;white-space:nowrap;font:600 13px 'Instrument Sans',sans-serif;color:rgba(242,245,249,.86)}
.mmq-item::before{content:"";width:6px;height:6px;border-radius:50%;background:${accent};box-shadow:0 0 10px ${accent};flex:none}
.mmq-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px}
.mmq-state{font:600 10px 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:${accent}}
.mmq-btn{border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);color:#e8edf4;border-radius:10px;padding:8px 13px;font:600 11.5px 'Instrument Sans',sans-serif;cursor:pointer;transition:background .2s,border-color .2s}
.mmq-btn:hover{background:rgba(255,255,255,.12)}
.mmq-btn[aria-pressed="true"]{border-color:${accent};color:${accent}}
.mmq-btn:focus-visible{outline:2px solid ${accent};outline-offset:3px}
@media (max-width:340px){.mmq-item{font-size:12px}.mmq-set{gap:16px;padding-right:16px}}
@media (prefers-reduced-motion:reduce){.mmq-root *{transition:none!important}}`,
        js: `(function(){
  var root=document.querySelector('.mmq-root');if(!root)return;
  var g=window.gsap;if(!g)return;
  var track=root.querySelector('[data-track]');
  var state=root.querySelector('[data-state]');
  var btn=root.querySelector('[data-reverse]');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dir=root.getAttribute('data-dir')==='right'?'right':'left';
  var BASE=16,tw=null,hover=false,userPaused=false;
  function label(){
    if(!state){ return; }
    state.textContent=(hover||userPaused)?'Paused':(dir==='right'?'Right':'Left');
  }
  if(reduce){
    if(state){ state.textContent='Static'; }
    if(btn){ btn.disabled=true; }
    return;
  }
  function build(d,fromPct){
    if(tw){ tw.kill(); }
    var to=d==='right'?0:-50;
    var from=(typeof fromPct==='number')?fromPct:(d==='right'?-50:0);
    if(Math.abs(to-from)<0.01){ from=from===0?-50:0; }
    tw=g.fromTo(track,{xPercent:from},{xPercent:to,duration:BASE*Math.abs(to-from)/50,ease:'none',repeat:-1,modifiers:{xPercent:g.utils.wrap(-50,0)}});
    if(hover||userPaused){ tw.pause(); }
  }
  if(track){ build(dir); }
  function apply(){
    if(!tw){ return; }
    if(hover||userPaused){ tw.pause(); } else { tw.play(); }
    label();
  }
  root.addEventListener('pointerenter',function(){ hover=true; apply(); });
  root.addEventListener('pointerleave',function(){ hover=false; apply(); });
  if(btn){
    btn.addEventListener('click',function(){
      dir=dir==='right'?'left':'right';
      btn.setAttribute('aria-pressed',dir==='right'?'true':'false');
      btn.textContent=dir==='right'?'Reverse on':'Reverse';
      build(dir,tw?Number(g.getProperty(track,'xPercent')):0);
      apply();
    });
  }
})();`,
      };
    },
  },

  {
    id: 'mot-counter',
    name: 'Tween Counter',
    family: 'motion',
    blurb:
      'A number counts up on a power2.out tween while an SVG ring fills in step through strokeDashoffset, and Run replays both.',
    tags: ['counter', 'svg ring', 'tween', 'numbers'],
    height: 300,
    bg: 'dark',
    deps: [LIB.gsap],
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Widgets shipped this month' },
      { key: 'target', label: 'Target number', type: 'range', value: 2480, min: 100, max: 5000, step: 50 },
      { key: 'accent', label: 'Accent', type: 'color', value: '#86efac' },
    ],
    build(p) {
      const accent = String(p.accent);
      const target = Number(p.target);
      const label = esc(String(p.label).trim() || 'Widgets shipped this month');
      return {
        html: `<div class="mct-root">
  <span class="mct-glow" aria-hidden="true"></span>
  <div class="mct-ring">
    <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <circle class="mct-bg" cx="60" cy="60" r="52"></circle>
      <circle class="mct-fg" cx="60" cy="60" r="52" data-ring></circle>
    </svg>
    <div class="mct-mid">
      <span class="mct-num" data-num>0</span>
      <span class="mct-of">of ${commas(target)}</span>
    </div>
  </div>
  <p class="mct-label">${label}</p>
  <button type="button" class="mct-run" data-run aria-label="Replay the counter animation">Run</button>
</div>`,
        css: `.mct-root{position:relative;isolation:isolate;width:min(100%,320px);min-width:0;font-family:'Instrument Sans',system-ui,sans-serif;color:#f2f5f9;display:flex;flex-direction:column;align-items:center;text-align:center}
.mct-glow{position:absolute;z-index:-1;inset:10px 20px auto;height:180px;background:radial-gradient(50% 60% at 50% 45%,${accent}40,transparent 72%);filter:blur(18px);pointer-events:none}
.mct-ring{position:relative;width:140px;height:140px}
.mct-ring svg{width:100%;height:100%;transform:rotate(-90deg);display:block}
.mct-bg{fill:none;stroke:rgba(255,255,255,.1);stroke-width:8}
.mct-fg{fill:none;stroke:${accent};stroke-width:8;stroke-linecap:round;stroke-dasharray:${RING.toFixed(2)};stroke-dashoffset:${RING.toFixed(2)};filter:drop-shadow(0 0 6px ${accent}88)}
.mct-mid{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px}
.mct-num{font:600 29px 'JetBrains Mono',monospace;letter-spacing:-.04em;font-variant-numeric:tabular-nums}
.mct-of{font:500 10px 'Instrument Sans',sans-serif;color:rgba(242,245,249,.45)}
.mct-label{margin:14px 0 14px;font-size:12.5px;line-height:1.4;color:rgba(242,245,249,.72);max-width:250px}
.mct-run{border:0;border-radius:11px;padding:10px 20px;font:600 12px 'Instrument Sans',sans-serif;color:#08120d;background:linear-gradient(180deg,#fff,${accent});box-shadow:0 12px 26px -14px ${accent};cursor:pointer;transition:transform .2s}
.mct-run:hover{transform:translateY(-1px)}
.mct-run:focus-visible{outline:2px solid ${accent};outline-offset:3px}
@media (prefers-reduced-motion:reduce){.mct-root *{transition:none!important}}`,
        js:
          `(function(){
  var root=document.querySelector('.mct-root');if(!root)return;
  var g=window.gsap;if(!g)return;
  var ring=root.querySelector('[data-ring]');
  var num=root.querySelector('[data-num]');
  var btn=root.querySelector('[data-run]');
  if(!ring||!num)return;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TARGET=` +
          target +
          `,MAX=5000,C=` +
          RING.toFixed(4) +
          `;
  var pct=Math.max(0,Math.min(1,TARGET/MAX));
  var obj={v:0};
  function fmt(n){
    var s=String(Math.round(n)),out='',c=0,i;
    for(i=s.length-1;i>=0;i-=1){
      out=s.charAt(i)+out;c+=1;
      if(c%3===0&&i>0){ out=','+out; }
    }
    return out;
  }
  function run(){
    g.killTweensOf(obj);g.killTweensOf(ring);
    obj.v=0;num.textContent='0';
    g.set(ring,{strokeDasharray:C,strokeDashoffset:C});
    if(reduce){ num.textContent=fmt(TARGET);g.set(ring,{strokeDashoffset:C*(1-pct)});return; }
    g.to(obj,{v:TARGET,duration:1.7,ease:'power2.out',onUpdate:function(){ num.textContent=fmt(obj.v); }});
    g.to(ring,{strokeDashoffset:C*(1-pct),duration:1.7,ease:'power2.out'});
  }
  if(btn){ btn.addEventListener('click',run); }
  run();
})();`,
      };
    },
  },

  {
    id: 'mot-flip-cards',
    name: 'Flip Cards',
    family: 'motion',
    blurb:
      'Three cards turn in 3D with a GSAP rotationY and transformPerspective tween on hover, focus or tap, and announce their state.',
    tags: ['cards', 'flip', '3d', 'rotationy'],
    height: 260,
    bg: 'dark',
    deps: [LIB.gsap],
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#86efac' },
      { key: 'cards', label: 'Card titles (comma separated)', type: 'text', value: 'Design, Motion, Ship' },
    ],
    build(p) {
      const accent = String(p.accent);
      const titles = list(String(p.cards), ['Design', 'Motion', 'Ship']).slice(0, 3);
      const cards = titles
        .map(
          (t, i) => `<button type="button" class="mfc-card" data-card aria-pressed="false" aria-label="${esc(t)} — flip card">
      <span class="mfc-inner">
        <span class="mfc-face mfc-front">
          <span class="mfc-ix">0${i + 1}</span>
          <span class="mfc-tt">${esc(t)}</span>
          <span class="mfc-plus" aria-hidden="true">+</span>
        </span>
        <span class="mfc-face mfc-back">
          <span class="mfc-bt">${esc(t)}</span>
          <span class="mfc-bd">Flipped by GSAP.</span>
        </span>
      </span>
    </button>`,
        )
        .join('\n    ');
      return {
        html: `<div class="mfc-root">
  <span class="mfc-glow" aria-hidden="true"></span>
  <p class="mfc-kicker">Hover, focus or tap to flip</p>
  <div class="mfc-row">
    ${cards}
  </div>
</div>`,
        css: `.mfc-root{position:relative;isolation:isolate;width:min(100%,420px);min-width:0;font-family:'Instrument Sans',system-ui,sans-serif;color:#f2f5f9}
.mfc-glow{position:absolute;z-index:-1;inset:-20px 10% auto;height:190px;background:radial-gradient(50% 60% at 50% 40%,${accent}33,transparent 72%);filter:blur(16px);pointer-events:none}
.mfc-kicker{margin:0 0 12px;font:600 10.5px 'JetBrains Mono',monospace;letter-spacing:.18em;text-transform:uppercase;color:${accent}}
.mfc-row{display:flex;gap:10px;align-items:stretch}
.mfc-card{flex:1 1 0;min-width:0;border:0;background:none;padding:0;perspective:700px;cursor:pointer;border-radius:13px;font-family:inherit;color:inherit}
.mfc-inner{position:relative;display:block;width:100%;aspect-ratio:1/1.42;transform-style:preserve-3d;will-change:transform}
.mfc-face{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;gap:6px;padding:9px;border-radius:13px;border:1px solid rgba(255,255,255,.14);overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;text-align:left}
.mfc-front{background:linear-gradient(160deg,rgba(255,255,255,.14),rgba(255,255,255,.04));box-shadow:inset 0 1px 0 rgba(255,255,255,.24)}
.mfc-back{transform:rotateY(180deg);background:linear-gradient(160deg,${accent}38,rgba(255,255,255,.05));border-color:${accent}55}
.mfc-ix{font:600 9px 'JetBrains Mono',monospace;letter-spacing:.12em;color:${accent}}
.mfc-tt{font-family:'Instrument Serif',Georgia,serif;font-size:14px;line-height:1.1;overflow-wrap:anywhere}
.mfc-plus{font:400 15px 'Instrument Sans',sans-serif;color:rgba(242,245,249,.4);line-height:1}
.mfc-bt{font:600 9.5px 'JetBrains Mono',monospace;text-transform:uppercase;letter-spacing:.1em;color:${accent};overflow-wrap:anywhere}
.mfc-bd{font-size:9.5px;line-height:1.3;color:rgba(242,245,249,.62)}
.mfc-card:focus-visible{outline:2px solid ${accent};outline-offset:3px}
@media (max-width:340px){.mfc-row{gap:7px}.mfc-tt{font-size:12.5px}.mfc-face{padding:7px}}
@media (prefers-reduced-motion:reduce){.mfc-root *{transition:none!important}}`,
        js: `(function(){
  var root=document.querySelector('.mfc-root');if(!root)return;
  var g=window.gsap;if(!g)return;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover=window.matchMedia('(hover: hover)').matches;
  var cards=[].slice.call(root.querySelectorAll('[data-card]'));
  cards.forEach(function(card){
    var inner=card.querySelector('.mfc-inner');
    if(!inner){ return; }
    var pinned=false,hovered=false,guard=false;
    function render(){
      var on=pinned||hovered;
      card.setAttribute('aria-pressed',pinned?'true':'false');
      g.to(inner,{rotationY:on?180:0,transformPerspective:700,duration:reduce?0:0.55,ease:'power2.out',overwrite:true});
    }
    card.addEventListener('click',function(){
      guard=true;
      pinned=!pinned;
      hovered=false;
      render();
      setTimeout(function(){ guard=false; },120);
    });
    card.addEventListener('focus',function(){ if(guard){ return; }hovered=true;render(); });
    card.addEventListener('blur',function(){ hovered=false;render(); });
    if(canHover){
      card.addEventListener('pointerenter',function(){ hovered=true;render(); });
      card.addEventListener('pointerleave',function(){ hovered=false;render(); });
    }
  });
})();`,
      };
    },
  },

  {
    id: 'mot-drag-deck',
    name: 'Drag Deck',
    family: 'motion',
    blurb:
      'A stack of three cards you can throw around with GSAP Draggable, complete with inertia, an elastic snap-back and a shuffle button.',
    tags: ['draggable', 'inertia', 'cards', 'shuffle'],
    height: 340,
    bg: 'dark',
    deps: [LIB.gsap, LIB.gsapDraggable],
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#86efac' },
      { key: 'deck', label: 'Card labels (comma separated)', type: 'text', value: 'Direction, Rhythm, Weight' },
    ],
    build(p) {
      const accent = String(p.accent);
      const deck = list(String(p.deck), ['Direction', 'Rhythm', 'Weight']).slice(0, 3);
      const glyphs = ['↔', '≈', '◆'];
      const ys = [0, 34, 68];
      const rs = [0, 1.2, -1.2];
      const cards = deck
        .map(
          (t, i) => `<div class="mdk-card" data-card data-x="0" data-y="${ys[i]}" data-r="${rs[i]}" data-z="${10 + i * 10}" style="z-index:${10 + i * 10}" role="group" aria-label="Card ${i + 1}: ${esc(t)}">
      <div class="mdk-head"><span class="mdk-ix">0${i + 1}</span><strong class="mdk-t">${esc(t)}</strong></div>
      <span class="mdk-glyph" aria-hidden="true">${glyphs[i]}</span>
      <span class="mdk-sub">Drag me</span>
    </div>`,
        )
        .join('\n    ');
      return {
        html: `<div class="mdk-root">
  <span class="mdk-glow" aria-hidden="true"></span>
  <div class="mdk-stage" data-stage aria-label="Draggable card deck">
    ${cards}
  </div>
  <div class="mdk-bar">
    <button type="button" class="mdk-btn" data-shuffle aria-label="Shuffle the card deck">Shuffle</button>
    <span class="mdk-hint">Release to snap back</span>
  </div>
</div>`,
        css: `.mdk-root{position:relative;isolation:isolate;width:min(100%,380px);min-width:0;font-family:'Instrument Sans',system-ui,sans-serif;color:#f2f5f9}
.mdk-glow{position:absolute;z-index:-1;left:14%;right:14%;top:0;height:230px;background:radial-gradient(50% 60% at 50% 45%,${accent}33,transparent 72%);filter:blur(20px);pointer-events:none}
.mdk-stage{position:relative;height:216px;touch-action:none}
.mdk-card{position:absolute;left:50%;top:0;width:200px;height:144px;margin-left:-100px;display:flex;flex-direction:column;padding:11px 13px;border-radius:16px;background:linear-gradient(160deg,#272d36,#14171c 72%);border:1px solid rgba(255,255,255,.15);box-shadow:0 22px 40px -24px #000,inset 0 1px 0 rgba(255,255,255,.16);cursor:grab;user-select:none;-webkit-user-select:none;will-change:transform}
.mdk-card.is-drag{cursor:grabbing}
.mdk-head{display:flex;align-items:center;gap:8px;min-width:0}
.mdk-ix{flex:none;font:600 8.5px 'JetBrains Mono',monospace;letter-spacing:.12em;color:${accent};background:rgba(0,0,0,.34);border:1px solid rgba(255,255,255,.1);border-radius:999px;padding:3px 6px}
.mdk-t{font-size:15px;font-weight:600;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mdk-glyph{margin-top:auto;font:400 30px/1 'Instrument Serif',Georgia,serif;color:${accent};opacity:.9}
.mdk-sub{position:absolute;right:13px;bottom:11px;font:500 9px 'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase;color:rgba(242,245,249,.4)}
.mdk-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:8px}
.mdk-hint{font:500 9.5px 'JetBrains Mono',monospace;letter-spacing:.06em;color:rgba(242,245,249,.4);text-align:right}
.mdk-btn{border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);color:#e8edf4;border-radius:10px;padding:8px 15px;font:600 11.5px 'Instrument Sans',sans-serif;cursor:pointer;transition:background .2s}
.mdk-btn:hover{background:rgba(255,255,255,.12)}
.mdk-btn:focus-visible{outline:2px solid ${accent};outline-offset:3px}
@media (prefers-reduced-motion:reduce){.mdk-root *{transition:none!important}}`,
        js: `(function(){
  var root=document.querySelector('.mdk-root');if(!root)return;
  var g=window.gsap,D=window.Draggable;
  var stage=root.querySelector('[data-stage]');
  var cards=[].slice.call(root.querySelectorAll('[data-card]'));
  var btn=root.querySelector('[data-shuffle]');
  if(!g||!D||!stage||!cards.length)return;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  g.registerPlugin(D);
  function num(card,key,fallback){
    var v=parseFloat(card.getAttribute(key));
    return isNaN(v)?fallback:v;
  }
  function home(card){ return {x:num(card,'data-x',0),y:num(card,'data-y',0),r:num(card,'data-r',0)}; }
  function depth(card){ return String(card.getAttribute('data-z')||'10'); }
  cards.forEach(function(card){
    var h=home(card);
    g.set(card,{x:h.x,y:h.y,rotation:h.r});
    D.create(card,{
      type:'x,y',inertia:true,bounds:stage,zIndexBoost:false,
      onDragStart:function(){
        card.classList.add('is-drag');
        card.style.zIndex='40';
        g.to(card,{scale:1.03,duration:0.2,overwrite:true});
      },
      onRelease:function(){
        var b=home(card);
        card.classList.remove('is-drag');
        card.style.zIndex=depth(card);
        g.to(card,{x:b.x,y:b.y,rotation:b.r,scale:1,duration:reduce?0:0.9,ease:'elastic.out(1,0.5)',overwrite:true});
      }
    });
  });
  if(btn){
    btn.addEventListener('click',function(){
      var order=cards.slice();
      for(var i=order.length-1;i>0;i--){
        var j=Math.floor(Math.random()*(i+1)),swap=order[i];
        order[i]=order[j];order[j]=swap;
      }
      order.forEach(function(card,i){
        var y=i*34,r=Math.round((Math.random()*3-1.5)*10)/10;
        card.setAttribute('data-y',String(y));
        card.setAttribute('data-r',String(r));
        card.setAttribute('data-z',String(10+i*10));
        card.style.zIndex=String(10+i*10);
        g.to(card,{x:0,y:y,rotation:r,scale:1,duration:reduce?0:0.5,ease:'power3.out',delay:reduce?0:i*0.05,overwrite:true});
      });
    });
  }
})();`,
      };
    },
  },

  {
    id: 'mot-orbit',
    name: 'Orbit Badges',
    family: 'motion',
    blurb:
      'Five badges orbit a centre mark on one GSAP timeline while a counter-rotation keeps every icon upright, with a speed control and hover pause.',
    tags: ['orbit', 'timeline', 'rotation', 'badges'],
    height: 300,
    bg: 'dark',
    deps: [LIB.gsap],
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#86efac' },
      {
        key: 'speed',
        label: 'Speed',
        type: 'range',
        value: 1,
        min: 0.5,
        max: 2,
        step: 0.1,
        unit: '×',
      },
    ],
    build(p) {
      const accent = String(p.accent);
      const speed = Math.max(0.2, Number(p.speed));
      const dur = Number((16 / speed).toFixed(2));
      const glyphs = ['◆', '●', '▲', '✦', '⬢'];
      const size = 200;
      const c = size / 2;
      const radius = 74;
      const box = 32;
      const items = glyphs
        .map((gl, i) => {
          const a = ((-90 + i * 72) * Math.PI) / 180;
          const x = c + radius * Math.cos(a) - box / 2;
          const y = c + radius * Math.sin(a) - box / 2;
          return `<span class="mrb-item" data-item style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" aria-hidden="true">${gl}</span>`;
        })
        .join('\n      ');
      return {
        html: `<div class="mrb-root">
  <span class="mrb-glow" aria-hidden="true"></span>
  <div class="mrb-stage" role="img" aria-label="Five badges orbiting a centre mark">
    <span class="mrb-ring" aria-hidden="true"></span>
    <div class="mrb-group" data-group>
      <span class="mrb-core" data-core aria-hidden="true">w</span>
      ${items}
    </div>
  </div>
  <div class="mrb-bar">
    <button type="button" class="mrb-btn" data-toggle aria-pressed="false" aria-label="Pause the orbit animation">Pause</button>
    <span class="mrb-hint">Hover to pause</span>
  </div>
</div>`,
        css: `.mrb-root{position:relative;isolation:isolate;width:min(100%,320px);min-width:0;font-family:'Instrument Sans',system-ui,sans-serif;color:#f2f5f9;display:flex;flex-direction:column;align-items:center}
.mrb-glow{position:absolute;z-index:-1;left:50%;top:0;width:260px;height:260px;margin-left:-130px;background:radial-gradient(50% 50% at 50% 50%,${accent}3d,transparent 72%);filter:blur(18px);pointer-events:none}
.mrb-stage{position:relative;width:200px;height:200px}
.mrb-ring{position:absolute;inset:18px;border-radius:50%;border:1px dashed rgba(255,255,255,.14)}
.mrb-group{position:absolute;inset:0;will-change:transform}
.mrb-core{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;display:grid;place-items:center;font:italic 400 22px 'Instrument Serif',Georgia,serif;color:#08120d;background:linear-gradient(160deg,#fff,${accent});box-shadow:0 0 30px -6px ${accent};will-change:transform}
.mrb-item{position:absolute;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-size:12px;line-height:1;color:${accent};background:rgba(255,255,255,.06);border:1px solid ${accent}55;box-shadow:0 0 16px -6px ${accent};will-change:transform}
.mrb-bar{display:flex;align-items:center;gap:12px;margin-top:12px}
.mrb-btn{border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);color:#e8edf4;border-radius:10px;padding:8px 15px;font:600 11.5px 'Instrument Sans',sans-serif;cursor:pointer;transition:background .2s}
.mrb-btn:hover{background:rgba(255,255,255,.12)}
.mrb-btn[aria-pressed="true"]{border-color:${accent};color:${accent}}
.mrb-btn:disabled{opacity:.6;cursor:default}
.mrb-btn:focus-visible{outline:2px solid ${accent};outline-offset:3px}
.mrb-hint{font:500 10px 'JetBrains Mono',monospace;letter-spacing:.06em;color:rgba(242,245,249,.4)}
@media (prefers-reduced-motion:reduce){.mrb-root *{transition:none!important}}`,
        js:
          `(function(){
  var root=document.querySelector('.mrb-root');if(!root)return;
  var g=window.gsap;if(!g)return;
  var group=root.querySelector('[data-group]');
  var core=root.querySelector('[data-core]');
  var items=[].slice.call(root.querySelectorAll('[data-item]'));
  var btn=root.querySelector('[data-toggle]');
  var hint=root.querySelector('.mrb-hint');
  if(!group)return;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DUR=` +
          dur +
          `;
  var tl=null,hover=false,userPaused=false;
  if(reduce){
    if(btn){ btn.disabled=true;btn.textContent='Paused';btn.setAttribute('aria-pressed','true'); }
    if(hint){ hint.textContent='Reduced motion'; }
    return;
  }
  var spin=items.slice();
  if(core){ spin.push(core); }
  tl=g.timeline({repeat:-1,defaults:{ease:'none',duration:DUR}});
  tl.to(group,{rotation:360},0);
  tl.to(spin,{rotation:-360},0);
  function apply(){
    if(hover||userPaused){ tl.pause(); } else { tl.play(); }
    if(btn){ btn.textContent=userPaused?'Play':'Pause'; }
  }
  root.addEventListener('pointerenter',function(){ hover=true;apply(); });
  root.addEventListener('pointerleave',function(){ hover=false;apply(); });
  if(btn){
    btn.addEventListener('click',function(){
      userPaused=!userPaused;
      btn.setAttribute('aria-pressed',userPaused?'true':'false');
      apply();
    });
  }
})();`,
      };
    },
  },
];
