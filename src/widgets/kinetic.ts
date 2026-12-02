import { escapeHtml as esc } from '../lib/doc';
import type { Widget } from '../lib/types';

const ENTITY = /&[a-z]+;|[\s\S]/g;

/** Escape first, then split into word/letter spans — entity sequences stay intact. */
function glyphs(escaped: string, cls: string, attrs: (ch: string) => string = () => ''): string {
  let i = 0;
  return escaped
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const chars = (word.match(ENTITY) ?? [])
        .map((ch) => {
          const idx = i++;
          return `<span class="${cls}-l" style="--i:${idx}"${attrs(ch)}>${ch}</span>`;
        })
        .join('');
      return `<span class="${cls}-w">${chars}</span>`;
    })
    .join(' ');
}

const srCss = (p: string): string =>
  `.${p}-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}`;

export const kinetic: Widget[] = [
  {
    id: 'kin-marquee',
    name: 'Infinite Marquee Strip',
    family: 'kinetic',
    blurb:
      'Two counter-scrolling rows of display type — one solid, one outlined — with an accent dot between every phrase.',
    tags: ['marquee', 'scrolling text', 'display type', 'outlined', 'loop'],
    height: 300,
    bg: 'dark',
    controls: [
      { key: 'phrases', label: 'Phrases (comma separated)', type: 'text', value: 'Editorial, Motion, Type, Systems' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#ff8a6b' },
    ],
    build(p) {
      const accent = String(p.accent);
      const list = String(p.phrases)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => esc(s));
      const items = list.length ? list : ['Editorial'];
      const rev = [...items].reverse();
      const seg = (arr: string[]): string =>
        `<span class="kmq-seg">${arr
          .map((t) => `<span class="kmq-item">${t}</span><span class="kmq-dot"></span>`)
          .join('')}</span>`;
      return {
        html: `<div class="kmq" tabindex="0">
  <span class="kmq-glow"></span>
  <div class="kmq-top"><span>Kinetic / Marquee</span><span class="kmq-rule"></span><span>Vol. 05</span></div>
  <div class="kmq-viewport" aria-hidden="true">
    <div class="kmq-row"><div class="kmq-inner">${seg(items)}${seg(items)}</div></div>
    <div class="kmq-row kmq-out"><div class="kmq-inner kmq-rev">${seg(rev)}${seg(rev)}</div></div>
  </div>
  <p class="kmq-sr">Scrolling phrases: ${items.join(', ')}.</p>
  <div class="kmq-foot"><span>26s loop</span><span class="kmq-dot"></span><span>hover or focus to pause</span></div>
</div>`,
        css: `.kmq{position:relative;isolation:isolate;width:min(100%,880px);display:flex;flex-direction:column;gap:clamp(10px,2.4vw,16px);color:#f4f1ea;font-family:'Instrument Sans',system-ui,sans-serif}
.kmq-glow{position:absolute;z-index:-1;pointer-events:none;inset:0;background:radial-gradient(60% 90% at 35% 45%,${accent}33,transparent 70%);filter:blur(26px)}
.kmq-top{display:flex;align-items:center;gap:12px;font-family:'JetBrains Mono',monospace;font-size:clamp(8px,1.7vw,10px);letter-spacing:.24em;text-transform:uppercase;color:rgba(244,241,234,.45)}
.kmq-rule{flex:1;height:1px;background:rgba(244,241,234,.16)}
.kmq-dot{width:5px;height:5px;border-radius:50%;background:${accent};flex:none;display:inline-block}
.kmq-viewport{width:100%;contain:inline-size;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent);mask-image:linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent)}
.kmq-row{overflow:hidden;white-space:nowrap}
.kmq-row+.kmq-row{margin-top:clamp(0px,.8vw,4px)}
.kmq-inner{display:flex;width:max-content;animation:kmq-run 26s linear infinite;will-change:transform}
.kmq-rev{animation-direction:reverse}
.kmq:hover .kmq-inner,.kmq:focus-visible .kmq-inner{animation-play-state:paused}
.kmq-seg{display:flex;align-items:center;gap:clamp(14px,3vw,30px);padding-right:clamp(14px,3vw,30px)}
.kmq-item{font-family:'Instrument Serif',Georgia,serif;font-style:italic;font-size:clamp(1.5rem,8.2vw,3rem);line-height:1.06;letter-spacing:-.01em}
.kmq-out .kmq-item{color:transparent;-webkit-text-stroke:1px ${accent}}
.kmq-foot{display:flex;align-items:center;gap:10px;font-family:'JetBrains Mono',monospace;font-size:clamp(8px,1.6vw,9.5px);letter-spacing:.22em;text-transform:uppercase;color:rgba(244,241,234,.32)}
.kmq:focus-visible{outline:1px solid ${accent};outline-offset:10px}
@keyframes kmq-run{from{transform:translate3d(0,0,0)}to{transform:translate3d(-50%,0,0)}}
${srCss('kmq')}
@media (prefers-reduced-motion:reduce){.kmq-inner{animation:none;transform:none}.kmq-seg+.kmq-seg{display:none}.kmq-viewport{-webkit-mask-image:none;mask-image:none}}`,
      };
    },
  },

  {
    id: 'kin-split-reveal',
    name: 'Split Letter Reveal',
    family: 'kinetic',
    blurb:
      'A display headline whose letters lift and fade in on a stagger, backed by a duplicated outlined shadow layer.',
    tags: ['headline', 'hover reveal', 'stagger', 'letters', 'editorial'],
    height: 300,
    bg: 'dark',
    controls: [
      { key: 'text', label: 'Headline', type: 'text', value: 'Slow type, loud ideas' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#ff8a6b' },
    ],
    build(p) {
      const accent = String(p.accent);
      const raw = String(p.text);
      const safe = esc(raw);
      const body = glyphs(safe, 'ksp');
      return {
        html: `<div class="ksp" tabindex="0">
  <span class="ksp-glow"></span>
  <div class="ksp-top"><span>Kinetic / Split</span><span class="ksp-rule"></span><span>Hover</span></div>
  <div class="ksp-stage">
    <h2 class="ksp-title" aria-label="${safe}">
      <span class="ksp-shadow" aria-hidden="true">${body}</span>
      <span class="ksp-letters" aria-hidden="true">${body}</span>
    </h2>
  </div>
  <div class="ksp-foot"><span class="ksp-dot"></span><span>letters reassemble on hover or focus</span></div>
</div>`,
        css: `.ksp{position:relative;isolation:isolate;width:min(100%,820px);display:flex;flex-direction:column;gap:clamp(12px,2.8vw,20px);color:#f4f1ea;font-family:'Instrument Sans',system-ui,sans-serif}
.ksp-glow{position:absolute;z-index:-1;pointer-events:none;inset:0;background:radial-gradient(60% 90% at 70% 45%,${accent}2e,transparent 72%);filter:blur(28px)}
.ksp-top{display:flex;align-items:center;gap:12px;font-family:'JetBrains Mono',monospace;font-size:clamp(8px,1.7vw,10px);letter-spacing:.24em;text-transform:uppercase;color:rgba(244,241,234,.45)}
.ksp-rule{flex:1;height:1px;background:rgba(244,241,234,.16)}
.ksp-stage{position:relative;padding:clamp(2px,1.4vw,8px) 0}
.ksp-title{position:relative;margin:0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(2rem,11.5vw,4.6rem);line-height:.98;letter-spacing:-.015em;color:#f4f1ea}
.ksp-letters{position:relative;display:block}
.ksp-shadow{position:absolute;left:0;top:0;width:100%;color:transparent;-webkit-text-stroke:1px ${accent};opacity:.28;transform:translate(.05em,.06em);pointer-events:none}
.ksp-w{display:inline}
.ksp-l{display:inline-block;transform-origin:50% 100%}
.ksp:hover .ksp-letters .ksp-l,.ksp:focus-visible .ksp-letters .ksp-l{animation:ksp-rise .62s cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i) * 24ms)}
.ksp-foot{display:flex;align-items:center;gap:10px;font-family:'JetBrains Mono',monospace;font-size:clamp(8px,1.6vw,9.5px);letter-spacing:.2em;text-transform:uppercase;color:rgba(244,241,234,.32)}
.ksp-dot{width:5px;height:5px;background:${accent};border-radius:50%;flex:none}
.ksp:focus-visible{outline:1px solid ${accent};outline-offset:10px}
@keyframes ksp-rise{0%{opacity:0;transform:translateY(.5em) rotate(6deg)}100%{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.ksp-l{animation:none!important}}`,
      };
    },
  },

  {
    id: 'kin-gradient',
    name: 'Living Gradient Type',
    family: 'kinetic',
    blurb:
      'A four-colour gradient drifts slowly across the headline while a hairline rule sweeps underneath it.',
    tags: ['gradient text', 'headline', 'animated', 'underline', 'editorial'],
    height: 280,
    bg: 'dark',
    controls: [
      { key: 'text', label: 'Headline', type: 'text', value: 'Colour in motion' },
      { key: 'speed', label: 'Loop seconds', type: 'range', value: 9, min: 4, max: 16, step: 1, unit: 's' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#ff8a6b' },
    ],
    build(p) {
      const accent = String(p.accent);
      const speed = Number(p.speed) || 9;
      const raw = esc(String(p.text));
      return {
        html: `<div class="kgr" tabindex="0">
  <span class="kgr-glow"></span>
  <div class="kgr-top"><span>Kinetic / Gradient</span><span class="kgr-rule"></span><span>${speed}s loop</span></div>
  <h2 class="kgr-title"><span class="kgr-grad">${raw}</span></h2>
  <div class="kgr-underline"><span class="kgr-sweep"></span></div>
  <div class="kgr-foot"><span>animated fill</span><span class="kgr-rule"></span><span>sweeping rule</span></div>
</div>`,
        css: `.kgr{position:relative;isolation:isolate;width:min(100%,820px);display:flex;flex-direction:column;gap:clamp(12px,2.8vw,20px);color:#f4f1ea;font-family:'Instrument Sans',system-ui,sans-serif}
.kgr-glow{position:absolute;z-index:-1;pointer-events:none;inset:0;background:radial-gradient(60% 90% at 35% 45%,${accent}2a,transparent 72%);filter:blur(30px)}
.kgr-top{display:flex;align-items:center;gap:12px;font-family:'JetBrains Mono',monospace;font-size:clamp(8px,1.7vw,10px);letter-spacing:.24em;text-transform:uppercase;color:rgba(244,241,234,.45)}
.kgr-rule{flex:1;height:1px;background:rgba(244,241,234,.16)}
.kgr-title{margin:0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(2rem,11vw,4.5rem);line-height:1.02;letter-spacing:-.015em;overflow-wrap:anywhere}
.kgr-grad{background-image:linear-gradient(90deg,${accent},#ffd27d,#8be9ff,#c9a7ff,${accent});background-size:300% 100%;background-position:0% 50%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;animation:kgr-shift ${speed}s linear infinite}
.kgr-underline{position:relative;height:2px;background:rgba(244,241,234,.13);overflow:hidden}
.kgr-sweep{position:absolute;inset:0;background:linear-gradient(90deg,transparent,${accent} 35%,#fff);transform-origin:left;animation:kgr-sweep 5.2s cubic-bezier(.65,0,.35,1) infinite}
.kgr-foot{display:flex;align-items:center;gap:12px;font-family:'JetBrains Mono',monospace;font-size:clamp(8px,1.6vw,9.5px);letter-spacing:.22em;text-transform:uppercase;color:rgba(244,241,234,.32)}
.kgr:focus-visible{outline:1px solid ${accent};outline-offset:10px}
@keyframes kgr-shift{from{background-position:0% 50%}to{background-position:100% 50%}}
@keyframes kgr-sweep{0%{transform:scaleX(0);transform-origin:left}42%{transform:scaleX(1);transform-origin:left}43%{transform-origin:right}86%{transform:scaleX(0);transform-origin:right}100%{transform:scaleX(0);transform-origin:right}}
@media (prefers-reduced-motion:reduce){.kgr-grad{animation:none;background-position:0% 50%}.kgr-sweep{animation:none;transform:none}}`,
      };
    },
  },

  {
    id: 'kin-typewriter',
    name: 'Cycling Typewriter',
    family: 'kinetic',
    blurb:
      'A typewriter that types three phrases, holds each one, deletes it and moves on behind a blinking caret.',
    tags: ['typewriter', 'typing', 'caret', 'loop', 'headline'],
    height: 260,
    bg: 'dark',
    controls: [
      { key: 'phrases', label: 'Phrases (comma separated)', type: 'text', value: 'Design systems, Motion language, Editorial type' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#ff8a6b' },
    ],
    build(p) {
      const accent = String(p.accent);
      const list = String(p.phrases)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => esc(s));
      const words = list.length ? list : ['Motion language'];
      return {
        html: `<div class="ktw" data-phrases="${words.join('|')}">
  <span class="ktw-glow"></span>
  <div class="ktw-top"><span>Kinetic / Typewriter</span><span class="ktw-rule"></span><span class="ktw-live"><i></i>typing</span></div>
  <div class="ktw-stage" aria-hidden="true">
    <span class="ktw-pre">We write</span>
    <span class="ktw-line"><span class="ktw-word" data-word>${words[0]}</span><span class="ktw-caret"></span></span>
  </div>
  <p class="ktw-sr">We write: ${words.join(', ')}.</p>
  <div class="ktw-foot"><span class="ktw-dot"></span><span>type · hold · delete · next</span></div>
</div>`,
        css: `.ktw{position:relative;isolation:isolate;width:min(100%,760px);display:flex;flex-direction:column;gap:clamp(12px,2.8vw,20px);color:#f4f1ea;font-family:'Instrument Sans',system-ui,sans-serif}
.ktw-glow{position:absolute;z-index:-1;pointer-events:none;inset:0;background:radial-gradient(60% 90% at 70% 45%,${accent}30,transparent 72%);filter:blur(28px)}
.ktw-top{display:flex;align-items:center;gap:12px;font-family:'JetBrains Mono',monospace;font-size:clamp(8px,1.7vw,10px);letter-spacing:.24em;text-transform:uppercase;color:rgba(244,241,234,.45)}
.ktw-rule{flex:1;height:1px;background:rgba(244,241,234,.16)}
.ktw-live{display:inline-flex;align-items:center;gap:6px;color:${accent}}
.ktw-live i{width:5px;height:5px;border-radius:50%;background:${accent};animation:ktw-pulse 1.8s ease-in-out infinite}
.ktw-stage{display:flex;flex-direction:column;gap:clamp(6px,1.6vw,10px)}
.ktw-pre{font-family:'JetBrains Mono',monospace;font-size:clamp(9px,1.8vw,11px);letter-spacing:.28em;text-transform:uppercase;color:rgba(244,241,234,.45)}
.ktw-line{display:flex;align-items:baseline;gap:.05em;font-size:clamp(2rem,10.5vw,4.2rem);line-height:1.08;min-height:1.12em;max-width:100%}
.ktw-word{font-family:'Instrument Serif',Georgia,serif;font-style:italic;min-width:0;overflow-wrap:anywhere}
.ktw-caret{flex:none;width:3px;height:.78em;background:${accent};transform:translateY(.06em);animation:ktw-blink 1.05s steps(1) infinite}
.ktw-foot{display:flex;align-items:center;gap:10px;font-family:'JetBrains Mono',monospace;font-size:clamp(8px,1.6vw,9.5px);letter-spacing:.2em;text-transform:uppercase;color:rgba(244,241,234,.32)}
.ktw-dot{width:5px;height:5px;border-radius:50%;background:${accent};flex:none}
.ktw:focus-visible{outline:1px solid ${accent};outline-offset:10px}
@keyframes ktw-blink{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes ktw-pulse{0%,100%{opacity:.3}50%{opacity:1}}
${srCss('ktw')}
@media (prefers-reduced-motion:reduce){.ktw-caret{animation:none}.ktw-live i{animation:none}}`,
        js: `(function(){
  var root=document.querySelector('.ktw');if(!root)return;
  var out=root.querySelector('[data-word]');if(!out)return;
  var raw=root.getAttribute('data-phrases')||'';
  var words=raw.split('|').filter(function(s){return s.length>0});
  if(!words.length)return;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce){out.textContent=words[0];return;}
  var wi=0,ci=0,del=false;
  function tick(){
    var w=words[wi];
    if(!del){
      ci++;
      out.textContent=w.slice(0,ci);
      if(ci>=w.length){del=true;setTimeout(tick,1600);return;}
      setTimeout(tick,68);
      return;
    }
    ci--;
    out.textContent=w.slice(0,ci);
    if(ci<=0){del=false;wi=(wi+1)%words.length;setTimeout(tick,340);return;}
    setTimeout(tick,36);
  }
  out.textContent='';
  setTimeout(tick,420);
})();`,
      };
    },
  },

  {
    id: 'kin-scramble',
    name: 'Hover Scramble',
    family: 'kinetic',
    blurb:
      'Random glyphs churn through the headline and resolve into the real words left to right on hover or focus.',
    tags: ['scramble', 'hover', 'text effect', 'glyphs', 'interactive'],
    height: 240,
    bg: 'dark',
    controls: [
      { key: 'text', label: 'Headline', type: 'text', value: 'Decode the signal' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#ff8a6b' },
    ],
    build(p) {
      const accent = String(p.accent);
      const raw = String(p.text);
      const safe = esc(raw);
      const body = glyphs(safe, 'ksc', (ch) => ` data-c="${ch}"`);
      return {
        html: `<div class="ksc" tabindex="0">
  <span class="ksc-glow"></span>
  <div class="ksc-top"><span>Kinetic / Scramble</span><span class="ksc-rule"></span><span>Hover / focus</span></div>
  <div class="ksc-stage">
    <p class="ksc-text" aria-label="${safe}"><span aria-hidden="true">${body}</span></p>
  </div>
  <div class="ksc-foot"><span class="ksc-dot"></span><span>glyphs resolve left to right</span></div>
</div>`,
        css: `.ksc{position:relative;isolation:isolate;width:min(100%,760px);display:flex;flex-direction:column;gap:clamp(12px,3vw,20px);color:#f4f1ea;font-family:'Instrument Sans',system-ui,sans-serif}
.ksc-glow{position:absolute;z-index:-1;pointer-events:none;inset:0;background:radial-gradient(60% 90% at 35% 45%,${accent}2c,transparent 72%);filter:blur(26px)}
.ksc-top{display:flex;align-items:center;gap:12px;font-family:'JetBrains Mono',monospace;font-size:clamp(8px,1.7vw,10px);letter-spacing:.24em;text-transform:uppercase;color:rgba(244,241,234,.45)}
.ksc-rule{flex:1;height:1px;background:rgba(244,241,234,.16)}
.ksc-stage{position:relative}
.ksc-text{margin:0;font-family:'Instrument Serif',Georgia,serif;font-size:clamp(1.9rem,11vw,4.2rem);line-height:1.06;letter-spacing:.005em;overflow-wrap:anywhere}
.ksc-text::after{content:"";display:inline-block;width:.12em;height:.12em;margin-left:.14em;background:${accent};vertical-align:.02em}
.ksc-w{display:inline}
.ksc-l{display:inline-block}
.ksc-foot{display:flex;align-items:center;gap:10px;font-family:'JetBrains Mono',monospace;font-size:clamp(8px,1.6vw,9.5px);letter-spacing:.2em;text-transform:uppercase;color:rgba(244,241,234,.32)}
.ksc-dot{width:5px;height:5px;border-radius:50%;background:${accent};flex:none}
.ksc:focus-visible{outline:1px solid ${accent};outline-offset:10px}`,
        js: `(function(){
  var root=document.querySelector('.ksc');if(!root)return;
  var chars=root.querySelectorAll('[data-c]');
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce||!chars.length)return;
  var pool='#%&@$?!/<>*+=-_ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  var running=false;
  function scramble(){
    if(running)return;running=true;
    var total=chars.length,start=performance.now(),dur=820;
    function frame(now){
      var t=Math.min(1,(now-start)/dur);
      var lock=Math.floor(t*total*1.15);
      for(var i=0;i<total;i++){
        var el=chars[i];
        if(i<lock){el.textContent=el.getAttribute('data-c');}
        else{el.textContent=pool.charAt(Math.floor(Math.random()*pool.length));}
      }
      if(t<1){requestAnimationFrame(frame);return;}
      for(var j=0;j<total;j++){chars[j].textContent=chars[j].getAttribute('data-c');}
      running=false;
    }
    requestAnimationFrame(frame);
  }
  root.addEventListener('mouseenter',scramble);
  root.addEventListener('focusin',scramble);
  root.addEventListener('click',scramble);
})();`,
      };
    },
  },

  {
    id: 'kin-wave',
    name: 'Letter Wave',
    family: 'kinetic',
    blurb:
      'Every letter rides a continuous wave of lift and rotation, and the whole line speeds up under the pointer.',
    tags: ['wave', 'letters', 'loop', 'hover speed', 'headline'],
    height: 260,
    bg: 'dark',
    controls: [
      { key: 'text', label: 'Headline', type: 'text', value: 'Keep it moving' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#ff8a6b' },
    ],
    build(p) {
      const accent = String(p.accent);
      const safe = esc(String(p.text));
      const body = glyphs(safe, 'kwv');
      return {
        html: `<div class="kwv" tabindex="0">
  <span class="kwv-glow"></span>
  <div class="kwv-top"><span>Kinetic / Wave</span><span class="kwv-rule"></span><span>Hover to speed up</span></div>
  <h2 class="kwv-title" aria-label="${safe}"><span aria-hidden="true">${body}</span></h2>
  <div class="kwv-foot"><span class="kwv-dot"></span><span>per-letter delay · continuous loop</span></div>
</div>`,
        css: `.kwv{position:relative;isolation:isolate;width:min(100%,820px);display:flex;flex-direction:column;gap:clamp(12px,3vw,20px);color:#f4f1ea;font-family:'Instrument Sans',system-ui,sans-serif}
.kwv-glow{position:absolute;z-index:-1;pointer-events:none;inset:0;background:radial-gradient(60% 90% at 35% 45%,${accent}2c,transparent 72%);filter:blur(28px)}
.kwv-top{display:flex;align-items:center;gap:12px;font-family:'JetBrains Mono',monospace;font-size:clamp(8px,1.7vw,10px);letter-spacing:.24em;text-transform:uppercase;color:rgba(244,241,234,.45)}
.kwv-rule{flex:1;height:1px;background:rgba(244,241,234,.16)}
.kwv-title{margin:0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(2rem,11.5vw,4.6rem);line-height:1.08;letter-spacing:-.01em;overflow-wrap:anywhere}
.kwv-w{display:inline}
.kwv-l{display:inline-block;transform-origin:50% 85%;animation:kwv-wave var(--dur,2.6s) cubic-bezier(.45,0,.55,1) infinite;animation-delay:calc(var(--i) * -0.085s)}
.kwv:hover,.kwv:focus-visible{--dur:.95s}
.kwv-w:last-child .kwv-l:last-child{color:${accent}}
.kwv-foot{display:flex;align-items:center;gap:10px;font-family:'JetBrains Mono',monospace;font-size:clamp(8px,1.6vw,9.5px);letter-spacing:.2em;text-transform:uppercase;color:rgba(244,241,234,.32)}
.kwv-dot{width:5px;height:5px;border-radius:50%;background:${accent};flex:none}
.kwv:focus-visible{outline:1px solid ${accent};outline-offset:10px}
@keyframes kwv-wave{0%,100%{transform:translateY(0) rotate(0)}30%{transform:translateY(-.24em) rotate(-5deg)}60%{transform:translateY(.07em) rotate(2.5deg)}}
@media (prefers-reduced-motion:reduce){.kwv-l{animation:none;transform:none}}`,
      };
    },
  },

  {
    id: 'kin-rotator',
    name: 'Word Rotator',
    family: 'kinetic',
    blurb:
      'A fixed “we build” line with a masked word that flips and slides vertically to the next one on a timer.',
    tags: ['rotator', 'word carousel', 'timer', 'flip', 'headline'],
    height: 260,
    bg: 'dark',
    controls: [
      { key: 'words', label: 'Words (comma separated)', type: 'text', value: 'brands, identities, interfaces, worlds' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#ff8a6b' },
    ],
    build(p) {
      const accent = String(p.accent);
      const list = String(p.words)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => esc(s));
      const words = list.length ? list : ['brands'];
      const total = String(words.length).padStart(2, '0');
      return {
        html: `<div class="krt" tabindex="0">
  <span class="krt-glow"></span>
  <div class="krt-top"><span>Kinetic / Rotator</span><span class="krt-rule"></span><span class="krt-live"><i></i>live</span></div>
  <div class="krt-stage" aria-hidden="true">
    <span class="krt-pre">We build</span>
    <span class="krt-mask"><span class="krt-stack" data-stack>${words
      .map((w) => `<span class="krt-w">${w}</span>`)
      .join('')}</span></span>
  </div>
  <p class="krt-sr">We build: ${words.join(', ')}.</p>
  <div class="krt-foot"><span class="krt-idx" data-idx>01</span><span class="krt-rule"></span><span>${total} words · 2.6s</span></div>
</div>`,
        css: `.krt{position:relative;isolation:isolate;width:min(100%,780px);display:flex;flex-direction:column;gap:clamp(12px,2.8vw,20px);color:#f4f1ea;font-family:'Instrument Sans',system-ui,sans-serif}
.krt-glow{position:absolute;z-index:-1;pointer-events:none;inset:0;background:radial-gradient(60% 90% at 70% 45%,${accent}2e,transparent 72%);filter:blur(28px)}
.krt-top{display:flex;align-items:center;gap:12px;font-family:'JetBrains Mono',monospace;font-size:clamp(8px,1.7vw,10px);letter-spacing:.24em;text-transform:uppercase;color:rgba(244,241,234,.45)}
.krt-rule{flex:1;height:1px;background:rgba(244,241,234,.16)}
.krt-live{display:inline-flex;align-items:center;gap:6px;color:${accent}}
.krt-live i{width:5px;height:5px;border-radius:50%;background:${accent};animation:krt-pulse 2s ease-in-out infinite}
.krt-stage{display:flex;flex-direction:column;gap:clamp(6px,1.6vw,10px);perspective:640px}
.krt-pre{font-family:'JetBrains Mono',monospace;font-size:clamp(9px,1.8vw,11px);letter-spacing:.28em;text-transform:uppercase;color:rgba(244,241,234,.45)}
.krt-mask{display:block;overflow:hidden;height:1.1em;font-size:clamp(2rem,10.5vw,4.2rem);line-height:1.1;max-width:100%}
.krt-stack{display:flex;flex-direction:column;transition:transform .78s cubic-bezier(.7,0,.2,1);will-change:transform}
.krt-w{display:flex;align-items:center;height:1.1em;font-family:'Instrument Serif',Georgia,serif;font-style:italic;color:#f4f1ea;white-space:nowrap;transform:rotateX(72deg);opacity:0;transform-origin:50% 50%;transition:transform .7s cubic-bezier(.22,1,.36,1),opacity .45s ease}
.krt-w.is-on{transform:none;opacity:1}
.krt-foot{display:flex;align-items:center;gap:12px;font-family:'JetBrains Mono',monospace;font-size:clamp(8px,1.6vw,9.5px);letter-spacing:.22em;text-transform:uppercase;color:rgba(244,241,234,.32)}
.krt-idx{color:${accent}}
.krt:focus-visible{outline:1px solid ${accent};outline-offset:10px}
@keyframes krt-pulse{0%,100%{opacity:.3}50%{opacity:1}}
${srCss('krt')}
@media (prefers-reduced-motion:reduce){.krt-stack,.krt-w{transition:none}.krt-live i{animation:none}}`,
        js: `(function(){
  var root=document.querySelector('.krt');if(!root)return;
  var stack=root.querySelector('[data-stack]');if(!stack)return;
  var words=stack.children;
  if(!words.length)return;
  var idxEl=root.querySelector('[data-idx]');
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var i=0,timer=null;
  function paint(){
    for(var k=0;k<words.length;k++){
      words[k].className=k===i?'krt-w is-on':'krt-w';
    }
    stack.style.transform='translateY('+(-i*1.1)+'em)';
    if(idxEl){var n=i+1;idxEl.textContent=(n<10?'0':'')+n;}
  }
  paint();
  if(reduce)return;
  function step(){i=(i+1)%words.length;paint();}
  function start(){if(timer)return;timer=setInterval(step,2600);}
  function stop(){if(timer){clearInterval(timer);timer=null;}}
  start();
  root.addEventListener('mouseenter',stop);
  root.addEventListener('mouseleave',start);
  root.addEventListener('focusin',stop);
  root.addEventListener('focusout',start);
})();`,
      };
    },
  },

  {
    id: 'kin-stroke-fill',
    name: 'Stroke to Fill',
    family: 'kinetic',
    blurb:
      'Oversized outlined display type fills with a warm gradient from left to right when hovered or focused.',
    tags: ['outlined type', 'hover fill', 'clip-path', 'display', 'editorial'],
    height: 320,
    bg: 'dark',
    controls: [
      { key: 'text', label: 'Headline', type: 'text', value: 'Make it loud' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#ff8a6b' },
    ],
    build(p) {
      const accent = String(p.accent);
      const safe = esc(String(p.text));
      return {
        html: `<div class="kfl" tabindex="0">
  <span class="kfl-glow"></span>
  <div class="kfl-top"><span>Kinetic / Stroke</span><span class="kfl-rule"></span><span>Hover to fill</span></div>
  <div class="kfl-stage">
    <h2 class="kfl-title" aria-label="${safe}">
      <span class="kfl-outline" aria-hidden="true">${safe}</span>
      <span class="kfl-fill" aria-hidden="true">${safe}</span>
    </h2>
  </div>
  <div class="kfl-foot"><span class="kfl-bar"><i class="kfl-progress"></i></span><span class="kfl-word">fill</span></div>
</div>`,
        css: `.kfl{position:relative;isolation:isolate;width:min(100%,860px);display:flex;flex-direction:column;gap:clamp(12px,3vw,22px);color:#f4f1ea;font-family:'Instrument Sans',system-ui,sans-serif}
.kfl-glow{position:absolute;z-index:-1;pointer-events:none;inset:0;background:radial-gradient(60% 90% at 35% 45%,${accent}30,transparent 72%);filter:blur(30px)}
.kfl-top{display:flex;align-items:center;gap:12px;font-family:'JetBrains Mono',monospace;font-size:clamp(8px,1.7vw,10px);letter-spacing:.24em;text-transform:uppercase;color:rgba(244,241,234,.45)}
.kfl-rule{flex:1;height:1px;background:rgba(244,241,234,.16)}
.kfl-stage{position:relative}
.kfl-title{position:relative;display:block;margin:0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(2.2rem,12.5vw,4.9rem);line-height:.98;letter-spacing:-.02em;max-width:100%}
.kfl-outline{display:block;color:transparent;-webkit-text-stroke:1.4px rgba(244,241,234,.5);overflow-wrap:anywhere}
.kfl-fill{position:absolute;left:0;top:0;width:100%;display:block;color:transparent;background-image:linear-gradient(100deg,${accent},#ffd6c4 58%,#fff);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;clip-path:inset(0 100% 0 0);transition:clip-path .9s cubic-bezier(.65,0,.35,1);overflow-wrap:anywhere;pointer-events:none}
.kfl:hover .kfl-fill,.kfl:focus-visible .kfl-fill{clip-path:inset(0 0 0 0)}
.kfl-foot{display:flex;align-items:center;gap:12px;font-family:'JetBrains Mono',monospace;font-size:clamp(8px,1.6vw,9.5px);letter-spacing:.22em;text-transform:uppercase;color:rgba(244,241,234,.32)}
.kfl-bar{position:relative;flex:1;height:1px;background:rgba(244,241,234,.16);overflow:hidden}
.kfl-progress{position:absolute;inset:0;background:${accent};transform-origin:left;transform:scaleX(0);transition:transform .9s cubic-bezier(.65,0,.35,1)}
.kfl:hover .kfl-progress,.kfl:focus-visible .kfl-progress{transform:scaleX(1)}
.kfl-word{color:${accent}}
.kfl:focus-visible{outline:1px solid ${accent};outline-offset:12px}
@supports not (-webkit-text-stroke:1px #000){.kfl-outline{color:rgba(244,241,234,.42)}}
@media (prefers-reduced-motion:reduce){.kfl-fill{clip-path:inset(0 0 0 0);transition:none}.kfl-progress{transform:scaleX(1);transition:none}}`,
      };
    },
  },

  {
    id: 'kin-glitch',
    name: 'RGB Glitch Headline',
    family: 'kinetic',
    blurb:
      'A headline that splits into red and cyan slices with stepped clip-path jumps on hover and every few seconds.',
    tags: ['glitch', 'rgb split', 'clip-path', 'hover', 'headline'],
    height: 280,
    bg: 'dark',
    controls: [
      { key: 'text', label: 'Headline', type: 'text', value: 'Signal lost' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#ff8a6b' },
    ],
    build(p) {
      const accent = String(p.accent);
      const safe = esc(String(p.text));
      return {
        html: `<div class="kgl" tabindex="0">
  <span class="kgl-glow"></span>
  <span class="kgl-scan" aria-hidden="true"></span>
  <div class="kgl-top"><span>Kinetic / Glitch</span><span class="kgl-rule"></span><span class="kgl-live"><i></i>signal</span></div>
  <div class="kgl-stage">
    <h2 class="kgl-title" data-text="${safe}" aria-label="${safe}"><span class="kgl-real" aria-hidden="true">${safe}</span></h2>
  </div>
  <div class="kgl-foot"><span>rgb split</span><span class="kgl-rule"></span><span>hover / every 4s</span></div>
</div>`,
        css: `.kgl{position:relative;isolation:isolate;width:min(100%,820px);display:flex;flex-direction:column;gap:clamp(12px,2.8vw,20px);color:#f4f1ea;font-family:'Instrument Sans',system-ui,sans-serif}
.kgl-glow{position:absolute;z-index:-1;pointer-events:none;inset:0;background:radial-gradient(60% 90% at 70% 45%,${accent}2e,transparent 72%);filter:blur(28px)}
.kgl-scan{position:absolute;z-index:-1;inset:0;background:repeating-linear-gradient(0deg,rgba(244,241,234,.055) 0 1px,transparent 1px 5px);pointer-events:none;opacity:.7}
.kgl-top{display:flex;align-items:center;gap:12px;font-family:'JetBrains Mono',monospace;font-size:clamp(8px,1.7vw,10px);letter-spacing:.24em;text-transform:uppercase;color:rgba(244,241,234,.45)}
.kgl-rule{flex:1;height:1px;background:rgba(244,241,234,.16)}
.kgl-live{display:inline-flex;align-items:center;gap:6px;color:${accent}}
.kgl-live i{width:5px;height:5px;border-radius:50%;background:${accent};box-shadow:0 0 8px ${accent};animation:kgl-pulse 2.2s ease-in-out infinite}
.kgl-stage{position:relative}
.kgl-title{position:relative;display:inline-block;max-width:100%;margin:0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(2rem,12vw,4.7rem);line-height:1.02;letter-spacing:-.01em;color:#f4f1ea;overflow-wrap:anywhere}
.kgl-real{position:relative;display:block}
.kgl-title::before,.kgl-title::after{content:attr(data-text);position:absolute;left:0;top:0;width:100%;display:block;pointer-events:none;opacity:0;overflow-wrap:anywhere;will-change:clip-path,transform}
.kgl-title::before{color:${accent};mix-blend-mode:screen}
.kgl-title::after{color:#7ee0ff;mix-blend-mode:screen}
.kgl:hover .kgl-title::before,.kgl:focus-visible .kgl-title::before,.kgl.is-glitch .kgl-title::before{animation:kgl-a .72s steps(1,end) both}
.kgl:hover .kgl-title::after,.kgl:focus-visible .kgl-title::after,.kgl.is-glitch .kgl-title::after{animation:kgl-b .72s steps(1,end) both}
.kgl:hover .kgl-real,.kgl:focus-visible .kgl-real,.kgl.is-glitch .kgl-real{animation:kgl-shake .72s steps(2,end) both}
.kgl-foot{display:flex;align-items:center;gap:12px;font-family:'JetBrains Mono',monospace;font-size:clamp(8px,1.6vw,9.5px);letter-spacing:.22em;text-transform:uppercase;color:rgba(244,241,234,.32)}
.kgl:focus-visible{outline:1px solid ${accent};outline-offset:12px}
@keyframes kgl-a{0%,100%{opacity:0;clip-path:inset(0 0 100% 0);transform:translate(0)}8%{opacity:.9;clip-path:inset(6% 0 82% 0);transform:translate(-4px,-1px)}16%{opacity:.9;clip-path:inset(46% 0 36% 0);transform:translate(5px,1px)}24%{opacity:.9;clip-path:inset(76% 0 10% 0);transform:translate(-3px,0)}32%{opacity:.9;clip-path:inset(20% 0 66% 0);transform:translate(4px,-1px)}40%{opacity:.9;clip-path:inset(58% 0 26% 0);transform:translate(-5px,1px)}48%{opacity:0}}
@keyframes kgl-b{0%,100%{opacity:0;clip-path:inset(100% 0 0 0);transform:translate(0)}10%{opacity:.9;clip-path:inset(70% 0 14% 0);transform:translate(4px,1px)}18%{opacity:.9;clip-path:inset(30% 0 54% 0);transform:translate(-5px,-1px)}26%{opacity:.9;clip-path:inset(4% 0 84% 0);transform:translate(3px,1px)}34%{opacity:.9;clip-path:inset(50% 0 34% 0);transform:translate(-4px,0)}42%{opacity:.9;clip-path:inset(84% 0 6% 0);transform:translate(5px,-1px)}50%{opacity:0}}
@keyframes kgl-shake{0%,100%{transform:translate(0)}10%{transform:translate(-2px,0)}20%{transform:translate(2px,0)}30%{transform:translate(-1px,1px)}40%{transform:translate(1px,-1px)}50%{transform:translate(0)}}
@keyframes kgl-pulse{0%,100%{opacity:.3}50%{opacity:1}}
@media (prefers-reduced-motion:reduce){.kgl-title::before,.kgl-title::after{display:none}.kgl-live i{animation:none}.kgl-real{animation:none!important}}`,
        js: `(function(){
  var root=document.querySelector('.kgl');if(!root)return;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce)return;
  function fire(){
    if(root.classList.contains('is-glitch'))return;
    root.classList.add('is-glitch');
    setTimeout(function(){root.classList.remove('is-glitch')},760);
  }
  root.addEventListener('mouseenter',fire);
  root.addEventListener('focusin',fire);
  setTimeout(function(){fire();setInterval(fire,4200);},1200);
})();`,
      };
    },
  },
];
