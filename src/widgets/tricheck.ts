import { escapeHtml as esc } from '../lib/doc';
import type { Widget } from '../lib/types';

const tick = `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-7"/></svg>`;
const cross = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>`;
const ask = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 5.6a2.4 2.4 0 1 1 3.1 2.3c-.8.3-1.1 1-1.1 1.7"/><circle cx="8" cy="12.3" r=".7" fill="currentColor" stroke="none"/></svg>`;

export const tricheck: Widget[] = [
  {
    id: 'tri-checkbox',
    name: 'Tri-state Checkbox',
    family: 'tricheck',
    blurb:
      'A checkbox that cycles unchecked, indeterminate and checked, morphing its mark between a dash and a hand-drawn tick.',
    tags: ['checkbox', 'indeterminate', 'morph', 'form'],
    height: 280,
    bg: 'dark',
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Enable smart sync' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#b9a2ff' },
    ],
    build(p) {
      const accent = String(p.accent);
      const label = esc(String(p.label));
      return {
        html: `<div class="tcb">
  <div class="tcb-card">
    <div class="tcb-top"><span class="tcb-kicker">Tri-state</span><span class="tcb-step" data-step>1 / 3</span></div>
    <div class="tcb-main">
      <button type="button" class="tcb-box" role="checkbox" aria-checked="false" aria-label="${label}" data-state="off">
        <svg class="tcb-ico" viewBox="0 0 40 40" aria-hidden="true">
          <rect class="tcb-frame" x="1.5" y="1.5" width="37" height="37" rx="11"/>
          <path class="tcb-dash" d="M12 20h16"/>
          <path class="tcb-tick" d="M11.5 20.5l6 6L29 15"/>
        </svg>
        <span class="tcb-ring" aria-hidden="true"></span>
      </button>
      <div class="tcb-copy">
        <strong>${label}</strong>
        <span class="tcb-state" data-state-name>Unchecked</span>
      </div>
    </div>
    <div class="tcb-dots" aria-hidden="true"><i class="is-on"></i><i></i><i></i></div>
  </div>
</div>`,
        css: `.tcb{position:relative;width:min(100%,370px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#f2f0fa}
.tcb::before{content:"";position:absolute;inset:0;background:radial-gradient(55% 55% at 18% 0%,${accent}33,transparent 72%);filter:blur(22px);z-index:-1;pointer-events:none}
.tcb-card{position:relative;border-radius:20px;padding:22px;background:linear-gradient(160deg,rgba(255,255,255,.075),rgba(255,255,255,.04) 60%,rgba(255,255,255,.06));border:1px solid rgba(255,255,255,.14);box-shadow:0 34px 64px -36px #000,inset 0 1px 0 rgba(255,255,255,.2)}
.tcb-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:22px}
.tcb-kicker{font:600 10px 'JetBrains Mono',monospace;letter-spacing:.18em;text-transform:uppercase;color:rgba(242,240,250,.42)}
.tcb-step{font:500 10.5px 'JetBrains Mono',monospace;color:${accent};background:${accent}1f;border:1px solid ${accent}3d;padding:4px 8px;border-radius:999px}
.tcb-main{display:flex;align-items:center;gap:18px}
.tcb-box{position:relative;flex:none;width:64px;height:64px;padding:0;border:0;background:none;cursor:pointer;border-radius:16px}
.tcb-ico{display:block;width:64px;height:64px;overflow:visible}
.tcb-frame{fill:rgba(0,0,0,.24);stroke:rgba(255,255,255,.22);stroke-width:1.6;transition:fill .38s ease,stroke .38s ease}
.tcb-dash,.tcb-tick{fill:none;stroke-linecap:round;stroke-linejoin:round}
.tcb-dash{stroke:${accent};stroke-width:3.4;transform-box:fill-box;transform-origin:center;transform:scaleX(.2);opacity:0;transition:transform .36s cubic-bezier(.22,1,.36,1),opacity .22s ease}
.tcb-tick{stroke:#151020;stroke-width:3.6;stroke-dasharray:31;stroke-dashoffset:31;opacity:0;transition:stroke-dashoffset .42s cubic-bezier(.22,1,.36,1),opacity .18s ease}
.tcb-box[data-state="mid"] .tcb-frame{fill:${accent}26;stroke:${accent}aa}
.tcb-box[data-state="mid"] .tcb-dash{opacity:1;transform:scaleX(1)}
.tcb-box[data-state="on"] .tcb-frame{fill:${accent};stroke:${accent}}
.tcb-box[data-state="on"] .tcb-tick{opacity:1;stroke-dashoffset:0}
.tcb-ring{position:absolute;inset:-7px;border-radius:22px;border:1.5px solid ${accent};opacity:0;pointer-events:none}
.tcb-ring.is-pulse{animation:tcb-pulse .62s cubic-bezier(.22,1,.36,1)}
@keyframes tcb-pulse{0%{opacity:.55;transform:scale(.92)}70%,100%{opacity:0;transform:scale(1.22)}}
.tcb-copy{min-width:0;display:flex;flex-direction:column;gap:4px}
.tcb-copy strong{font-size:15px;font-weight:600;letter-spacing:-.01em;line-height:1.25}
.tcb-state{display:inline-block;font:500 11.5px 'JetBrains Mono',monospace;color:rgba(242,240,250,.5)}
.tcb-state.is-flip{animation:tcb-flip .36s cubic-bezier(.22,1,.36,1)}
@keyframes tcb-flip{0%{opacity:0;transform:translateY(7px)}100%{opacity:1;transform:translateY(0)}}
.tcb-dots{display:flex;align-items:center;gap:6px;margin-top:22px}
.tcb-dots i{width:6px;height:6px;border-radius:99px;background:rgba(255,255,255,.2);transition:width .35s cubic-bezier(.22,1,.36,1),background .35s}
.tcb-dots i.is-on{width:20px;background:${accent};box-shadow:0 0 10px -2px ${accent}}
.tcb-box:focus-visible{outline:2px solid ${accent};outline-offset:4px}
@media (prefers-reduced-motion:reduce){.tcb-dash,.tcb-tick,.tcb-frame,.tcb-dots i{transition:none}.tcb-ring.is-pulse,.tcb-state.is-flip{animation:none}}`,
        js: `(function(){
  var root=document.querySelector('.tcb');if(!root)return;
  var box=root.querySelector('.tcb-box');
  var name=root.querySelector('[data-state-name]');
  var step=root.querySelector('[data-step]');
  var ring=root.querySelector('.tcb-ring');
  var dots=root.querySelectorAll('.tcb-dots i');
  var states=[['off','Unchecked','false'],['mid','Indeterminate','mixed'],['on','Checked','true']];
  var i=0;
  function render(){
    var s=states[i];
    box.setAttribute('data-state',s[0]);
    box.setAttribute('aria-checked',s[2]);
    name.textContent=s[1];
    step.textContent=(i+1)+' / 3';
    for(var d=0;d<dots.length;d++){dots[d].className=d===i?'is-on':'';}
    name.classList.remove('is-flip');void name.offsetWidth;name.classList.add('is-flip');
    ring.classList.remove('is-pulse');void ring.offsetWidth;ring.classList.add('is-pulse');
  }
  box.addEventListener('click',function(){i=(i+1)%3;render();});
})();`,
      };
    },
  },

  {
    id: 'tri-switch',
    name: 'Three-stop Switch',
    family: 'tricheck',
    blurb:
      'A sliding switch with three real stops — Off, Auto and On — where the thumb snaps and the helper line rewrites itself.',
    tags: ['switch', 'toggle', 'three-state', 'settings'],
    height: 250,
    bg: 'dark',
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Background sync' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#b9a2ff' },
    ],
    build(p) {
      const accent = String(p.accent);
      const label = esc(String(p.label));
      return {
        html: `<div class="tsw">
  <div class="tsw-card">
    <div class="tsw-head">
      <div class="tsw-titles"><strong>${label}</strong><span>Snaps to three honest stops</span></div>
      <span class="tsw-state" data-name>Off</span>
    </div>
    <button type="button" class="tsw-track" data-track role="switch" aria-checked="false" aria-label="${label}" data-i="0">
      <span class="tsw-fill" aria-hidden="true"></span>
      <span class="tsw-thumb" aria-hidden="true"></span>
      <span class="tsw-stop" data-i="0">Off</span>
      <span class="tsw-stop" data-i="1">Auto</span>
      <span class="tsw-stop" data-i="2">On</span>
    </button>
    <p class="tsw-foot"><i aria-hidden="true"></i><span data-desc>Nothing syncs in the background.</span></p>
  </div>
</div>`,
        css: `.tsw{position:relative;width:min(100%,400px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#f2f0fa}
.tsw::before{content:"";position:absolute;inset:0;background:radial-gradient(50% 60% at 82% 0%,${accent}2b,transparent 70%);filter:blur(22px);z-index:-1;pointer-events:none}
.tsw-card{position:relative;border-radius:20px;padding:20px;background:linear-gradient(155deg,rgba(255,255,255,.075),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 60px -34px #000,inset 0 1px 0 rgba(255,255,255,.18)}
.tsw-head{display:flex;align-items:flex-start;gap:12px;margin-bottom:18px}
.tsw-titles{display:flex;flex-direction:column;gap:3px;min-width:0;margin-right:auto}
.tsw-titles strong{font-size:14.5px;font-weight:600}
.tsw-titles span{font-size:11.5px;line-height:1.35;color:rgba(242,240,250,.45)}
.tsw-state{flex:none;font:500 10.5px 'JetBrains Mono',monospace;letter-spacing:.06em;text-transform:uppercase;color:${accent};background:${accent}1c;border:1px solid ${accent}3d;padding:5px 9px;border-radius:999px;transition:color .3s,background .3s,border-color .3s}
.tsw-track{position:relative;display:grid;grid-template-columns:repeat(3,1fr);width:100%;padding:4px;border-radius:16px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.1);color:inherit;font-family:inherit;text-align:center;appearance:none;cursor:pointer;transition:border-color .4s,background .4s}
.tsw-track[data-i="1"]{border-color:${accent}44}
.tsw-track[data-i="2"]{border-color:${accent}66;background:rgba(0,0,0,.2)}
.tsw-fill{position:absolute;top:4px;bottom:4px;left:4px;width:calc((100% - 8px)/3);border-radius:12px;background:linear-gradient(180deg,${accent}30,${accent}12);opacity:0;transition:transform .5s cubic-bezier(.34,1.25,.4,1),opacity .4s}
.tsw-track[data-i="1"] .tsw-fill{opacity:.5;transform:translateX(100%)}
.tsw-track[data-i="2"] .tsw-fill{opacity:1;transform:translateX(200%)}
.tsw-thumb{position:absolute;top:4px;bottom:4px;left:4px;width:calc((100% - 8px)/3);border-radius:12px;background:linear-gradient(180deg,rgba(255,255,255,.24),rgba(255,255,255,.1));border:1px solid rgba(255,255,255,.26);box-shadow:0 10px 22px -12px #000,inset 0 1px 0 rgba(255,255,255,.4);transition:transform .5s cubic-bezier(.34,1.25,.4,1),background .4s,border-color .4s,box-shadow .4s}
.tsw-track[data-i="1"] .tsw-thumb{transform:translateX(100%);background:linear-gradient(180deg,rgba(255,255,255,.3),rgba(255,255,255,.12));border-color:${accent}77}
.tsw-track[data-i="2"] .tsw-thumb{transform:translateX(200%);background:linear-gradient(180deg,${accent}55,${accent}22);border-color:${accent}99;box-shadow:0 12px 26px -12px ${accent}88,inset 0 1px 0 rgba(255,255,255,.5)}
.tsw-stop{position:relative;z-index:1;padding:11px 2px;border-radius:12px;font:600 12px 'Instrument Sans',sans-serif;color:rgba(242,240,250,.5);transition:color .3s}
.tsw-track[data-i="0"] .tsw-stop[data-i="0"],.tsw-track[data-i="1"] .tsw-stop[data-i="1"],.tsw-track[data-i="2"] .tsw-stop[data-i="2"]{color:#fff}
.tsw-track:focus-visible{outline:2px solid ${accent};outline-offset:3px}
.tsw-foot{display:flex;align-items:center;gap:8px;margin:14px 0 0;min-height:16px;font-size:11.5px;color:rgba(242,240,250,.5)}
.tsw-foot i{flex:none;width:5px;height:5px;border-radius:50%;background:${accent};box-shadow:0 0 8px ${accent}}
.tsw-foot span.is-flip{animation:tsw-flip .34s cubic-bezier(.22,1,.36,1)}
@keyframes tsw-flip{0%{opacity:0;transform:translateY(6px)}100%{opacity:1;transform:translateY(0)}}
@media (prefers-reduced-motion:reduce){.tsw-thumb,.tsw-fill,.tsw-track,.tsw-state{transition:none}.tsw-foot span.is-flip{animation:none}}`,
        js: `(function(){
  var root=document.querySelector('.tsw');if(!root)return;
  var track=root.querySelector('.tsw-track');
  var name=root.querySelector('.tsw-state');
  var desc=root.querySelector('[data-desc]');
  var labels=['Off','Auto','On'];
  var checks=['false','mixed','true'];
  var notes=['Nothing syncs in the background.','Syncs only on Wi-Fi, when idle.','Syncs everywhere, all the time.'];
  var i=0;
  function render(){
    track.setAttribute('data-i',String(i));
    track.setAttribute('aria-checked',checks[i]);
    name.textContent=labels[i];
    desc.textContent=notes[i];
    desc.classList.remove('is-flip');void desc.offsetWidth;desc.classList.add('is-flip');
  }
  function stopAt(x){
    var r=track.getBoundingClientRect();
    var f=(x-r.left)/r.width;
    return f<1/3?0:(f<2/3?1:2);
  }
  track.addEventListener('click',function(e){
    i=e.detail===0?(i+1)%3:stopAt(e.clientX);
    render();
  });
  track.addEventListener('keydown',function(e){
    var d=0;
    if(e.key==='ArrowRight'||e.key==='ArrowDown')d=1;
    if(e.key==='ArrowLeft'||e.key==='ArrowUp')d=-1;
    if(!d)return;
    e.preventDefault();i=(i+d+3)%3;render();
  });
  render();
})();`,
      };
    },
  },

  {
    id: 'tri-segment',
    name: 'Three-segment Control',
    family: 'tricheck',
    blurb:
      'Deny, Ask and Allow in one segmented bar, with a glass thumb that slides and a hint line that follows the choice.',
    tags: ['segmented', 'permission', 'toggle', 'slider'],
    height: 230,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#b9a2ff' }],
    build(p) {
      const accent = String(p.accent);
      return {
        html: `<div class="tsg" data-i="1">
  <div class="tsg-card">
    <div class="tsg-head"><span class="tsg-kicker">Access</span><span class="tsg-val" data-val>Ask</span></div>
    <div class="tsg-seg" role="group" aria-label="Access level">
      <span class="tsg-thumb" aria-hidden="true"></span>
      <button type="button" aria-pressed="false" data-i="0">${cross}<span>Deny</span></button>
      <button type="button" aria-pressed="true" data-i="1">${ask}<span>Ask</span></button>
      <button type="button" aria-pressed="false" data-i="2">${tick}<span>Allow</span></button>
    </div>
    <p class="tsg-hint" data-hint>Prompts me every time this app asks.</p>
  </div>
</div>`,
        css: `.tsg{position:relative;width:min(100%,430px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#f2f0fa}
.tsg::before{content:"";position:absolute;inset:0;background:radial-gradient(50% 55% at 50% 0%,${accent}2a,transparent 70%);filter:blur(24px);z-index:-1;pointer-events:none}
.tsg-card{border-radius:20px;padding:20px;background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.035));border:1px solid rgba(255,255,255,.14);box-shadow:0 32px 62px -36px #000,inset 0 1px 0 rgba(255,255,255,.18)}
.tsg-head{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:16px}
.tsg-kicker{font:600 10px 'JetBrains Mono',monospace;letter-spacing:.18em;text-transform:uppercase;color:rgba(242,240,250,.42)}
.tsg-val{font-family:'Instrument Serif',Georgia,serif;font-size:22px;letter-spacing:-.01em;color:${accent};transition:color .4s}
.tsg-seg{--tone:${accent};position:relative;display:grid;grid-template-columns:repeat(3,1fr);padding:4px;border-radius:16px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.1)}
.tsg[data-i="0"] .tsg-seg{--tone:#ff8f9c}
.tsg[data-i="2"] .tsg-seg{--tone:#7ee2b8}
.tsg[data-i="0"] .tsg-val{color:#ff8f9c}
.tsg[data-i="2"] .tsg-val{color:#7ee2b8}
.tsg-thumb{position:absolute;top:4px;bottom:4px;left:4px;width:calc((100% - 8px)/3);border-radius:12px;background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.06));box-shadow:0 0 0 1px var(--tone),0 14px 26px -16px var(--tone),inset 0 1px 0 rgba(255,255,255,.28);transition:transform .5s cubic-bezier(.34,1.25,.4,1),box-shadow .4s}
.tsg[data-i="0"] .tsg-thumb{transform:translateX(0)}
.tsg[data-i="1"] .tsg-thumb{transform:translateX(100%)}
.tsg[data-i="2"] .tsg-thumb{transform:translateX(200%)}
.tsg-seg button{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:7px;border:0;background:none;padding:11px 2px;border-radius:12px;font:600 12.5px 'Instrument Sans',sans-serif;color:rgba(242,240,250,.5);cursor:pointer;transition:color .3s}
.tsg-seg button svg{flex:none;width:14px;height:14px;opacity:.7;transition:transform .4s cubic-bezier(.34,1.4,.5,1),opacity .3s}
.tsg-seg button[aria-pressed="true"]{color:#fff}
.tsg-seg button[aria-pressed="true"] svg{opacity:1;transform:scale(1.15) rotate(-6deg)}
.tsg-seg button:focus-visible{outline:2px solid ${accent};outline-offset:2px}
.tsg-seg button.is-hit svg{animation:tsg-pop .45s cubic-bezier(.34,1.4,.5,1)}
@keyframes tsg-pop{0%{transform:scale(.6) rotate(-18deg)}60%{transform:scale(1.3) rotate(4deg)}100%{transform:scale(1.15) rotate(-6deg)}}
.tsg-hint{margin:14px 0 0;min-height:16px;font-size:11.5px;line-height:1.4;color:rgba(242,240,250,.5)}
.tsg-hint.is-flip{animation:tsg-flip .34s cubic-bezier(.22,1,.36,1)}
@keyframes tsg-flip{0%{opacity:0;transform:translateY(6px)}100%{opacity:1;transform:translateY(0)}}
@media (prefers-reduced-motion:reduce){.tsg-thumb,.tsg-seg button svg,.tsg-val{transition:none}.tsg-seg button.is-hit svg,.tsg-hint.is-flip{animation:none}}`,
        js: `(function(){
  var root=document.querySelector('.tsg');if(!root)return;
  var seg=root.querySelector('.tsg-seg');
  var btns=Array.prototype.slice.call(seg.querySelectorAll('button'));
  var val=root.querySelector('[data-val]');
  var hint=root.querySelector('[data-hint]');
  var names=['Deny','Ask','Allow'];
  var notes=['Blocks this app entirely.','Prompts me every time this app asks.','Allows access without asking again.'];
  var i=1;
  function render(){
    root.setAttribute('data-i',String(i));
    val.textContent=names[i];
    hint.textContent=notes[i];
    for(var k=0;k<btns.length;k++){
      var on=k===i;
      btns[k].setAttribute('aria-pressed',on?'true':'false');
      if(on){
        btns[k].classList.remove('is-hit');void btns[k].offsetWidth;btns[k].classList.add('is-hit');
      }
    }
    hint.classList.remove('is-flip');void hint.offsetWidth;hint.classList.add('is-flip');
  }
  btns.forEach(function(b,k){b.addEventListener('click',function(){i=k;render();});});
})();`,
      };
    },
  },

  {
    id: 'tri-rating',
    name: 'Three-face Rating',
    family: 'tricheck',
    blurb:
      'A sentiment picker with a big reactive face — brows drop, the mouth flips and the whole dial leans toward your choice.',
    tags: ['rating', 'sentiment', 'face', 'feedback'],
    height: 340,
    bg: 'dark',
    controls: [
      { key: 'prompt', label: 'Prompt', type: 'text', value: 'How was your session?' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#b9a2ff' },
    ],
    build(p) {
      const accent = String(p.accent);
      const prompt = esc(String(p.prompt));
      return {
        html: `<div class="trt" data-i="1">
  <div class="trt-card">
    <div class="trt-top"><strong>${prompt}</strong><span class="trt-word" data-word>Meh</span></div>
    <div class="trt-face">
      <span class="trt-glow" aria-hidden="true"></span>
      <svg class="trt-svg" viewBox="0 0 120 120" aria-hidden="true">
        <g class="trt-brows"><path d="M38 41l13 5"/><path d="M82 41l-13 5"/></g>
        <g class="trt-eyes trt-eyes-open"><circle cx="45" cy="53" r="5.2"/><circle cx="75" cy="53" r="5.2"/></g>
        <g class="trt-eyes trt-eyes-happy"><path d="M39 55q6-7 12 0"/><path d="M69 55q6-7 12 0"/></g>
        <path class="trt-mouth trt-m0" d="M42 82Q60 68 78 82"/>
        <path class="trt-mouth trt-m1" d="M44 78h32"/>
        <path class="trt-mouth trt-m2" d="M42 74Q60 90 78 74"/>
      </svg>
    </div>
    <div class="trt-choices" role="group" aria-label="${prompt}">
      <button type="button" aria-pressed="false" data-i="0">Bad</button>
      <button type="button" aria-pressed="true" data-i="1">Meh</button>
      <button type="button" aria-pressed="false" data-i="2">Good</button>
    </div>
  </div>
</div>`,
        css: `.trt{--tone:${accent};position:relative;width:min(100%,370px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#f2f0fa}
.trt[data-i="0"]{--tone:#ff8f9c}
.trt[data-i="2"]{--tone:#7ee2b8}
.trt::before{content:"";position:absolute;inset:0;background:radial-gradient(50% 55% at 50% 6%,${accent}2b,transparent 72%);filter:blur(24px);z-index:-1;pointer-events:none}
.trt-card{display:flex;flex-direction:column;align-items:center;gap:16px;border-radius:20px;padding:20px;background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.035));border:1px solid rgba(255,255,255,.14);box-shadow:0 32px 62px -36px #000,inset 0 1px 0 rgba(255,255,255,.18)}
.trt-top{width:100%;display:flex;align-items:baseline;justify-content:space-between;gap:10px}
.trt-top strong{font-size:13px;font-weight:600;letter-spacing:-.01em;color:rgba(242,240,250,.8)}
.trt-word{font-family:'Instrument Serif',Georgia,serif;font-size:21px;line-height:1;color:var(--tone);transition:color .45s}
.trt-face{position:relative;display:grid;place-items:center;width:118px;height:118px;border-radius:50%;background:rgba(0,0,0,.24);border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 1px 0 rgba(255,255,255,.16)}
.trt-face.is-pop{animation:trt-bounce .55s cubic-bezier(.34,1.3,.5,1)}
@keyframes trt-bounce{0%{transform:scale(.94) rotate(-3deg)}55%{transform:scale(1.05) rotate(2deg)}100%{transform:scale(1) rotate(0)}}
.trt-glow{position:absolute;inset:8px;border-radius:50%;background:var(--tone);opacity:.18;filter:blur(16px);transition:background .45s,opacity .45s}
.trt-svg{position:relative;width:104px;height:104px;overflow:visible}
.trt-eyes{transition:opacity .3s}
.trt-eyes circle{fill:#f6f4ff}
.trt-eyes-happy{opacity:0;transition:opacity .3s}
.trt-eyes-happy path{fill:none;stroke:#f6f4ff;stroke-width:3.2;stroke-linecap:round}
.trt[data-i="2"] .trt-eyes-open{opacity:0}
.trt[data-i="2"] .trt-eyes-happy{opacity:1}
.trt-brows{opacity:0;transition:opacity .3s}
.trt-brows path{fill:none;stroke:#f6f4ff;stroke-width:3;stroke-linecap:round}
.trt[data-i="0"] .trt-brows{opacity:1}
.trt-mouth{fill:none;stroke:#f6f4ff;stroke-width:3.2;stroke-linecap:round;opacity:0;transform-box:fill-box;transform-origin:center;transform:scale(.85);transition:opacity .3s,transform .4s cubic-bezier(.22,1,.36,1)}
.trt[data-i="0"] .trt-m0{opacity:1;transform:scale(1)}
.trt[data-i="1"] .trt-m1{opacity:1;transform:scale(1)}
.trt[data-i="2"] .trt-m2{opacity:1;transform:scale(1)}
.trt-choices{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%}
.trt-choices button{border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);border-radius:12px;padding:10px 4px;font:600 12px 'Instrument Sans',sans-serif;color:rgba(242,240,250,.6);cursor:pointer;transition:background .3s,color .3s,border-color .3s,transform .25s}
.trt-choices button[aria-pressed="true"]{color:#151021;background:var(--tone);border-color:transparent;box-shadow:0 10px 22px -12px var(--tone)}
.trt-choices button:active{transform:scale(.97)}
.trt-choices button:focus-visible{outline:2px solid var(--tone);outline-offset:3px}
@media (prefers-reduced-motion:reduce){.trt-mouth,.trt-eyes-happy,.trt-brows,.trt-word,.trt-glow{transition:none}.trt-face.is-pop{animation:none}}`,
        js: `(function(){
  var root=document.querySelector('.trt');if(!root)return;
  var face=root.querySelector('.trt-face');
  var word=root.querySelector('[data-word]');
  var btns=Array.prototype.slice.call(root.querySelectorAll('.trt-choices button'));
  var names=['Bad','Meh','Good'];
  var i=1;
  function render(){
    root.setAttribute('data-i',String(i));
    word.textContent=names[i];
    for(var k=0;k<btns.length;k++){btns[k].setAttribute('aria-pressed',k===i?'true':'false');}
    face.classList.remove('is-pop');void face.offsetWidth;face.classList.add('is-pop');
  }
  btns.forEach(function(b,k){b.addEventListener('click',function(){i=k;render();});});
})();`,
      };
    },
  },

  {
    id: 'tri-permission',
    name: 'Permission Row',
    family: 'tricheck',
    blurb:
      'A single permission row where Allow, Ask and Block each repaint the status chip and the note underneath.',
    tags: ['permission', 'privacy', 'row', 'status'],
    height: 260,
    bg: 'dark',
    controls: [
      { key: 'name', label: 'Permission', type: 'text', value: 'Camera' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#b9a2ff' },
    ],
    build(p) {
      const accent = String(p.accent);
      const name = esc(String(p.name));
      return {
        html: `<div class="tpm" data-i="1">
  <div class="tpm-card">
    <div class="tpm-row">
      <span class="tpm-ico" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="12" height="10" rx="2.5"/><path d="M15 10.6 20 8v8l-5-2.6"/></svg>
      </span>
      <div class="tpm-text"><strong>${name}</strong><span>Used for video calls</span></div>
      <span class="tpm-chip" data-chip><i aria-hidden="true"></i><b data-chip-txt>Ask</b></span>
    </div>
    <div class="tpm-seg" role="group" aria-label="${name} permission">
      <span class="tpm-thumb" aria-hidden="true"></span>
      <button type="button" aria-pressed="false" data-i="0">Allow</button>
      <button type="button" aria-pressed="true" data-i="1">Ask</button>
      <button type="button" aria-pressed="false" data-i="2">Block</button>
    </div>
    <p class="tpm-note" data-note>Prompts you each time the app requests access.</p>
  </div>
</div>`,
        css: `.tpm{--tone:${accent};--tone-bg:${accent}1f;--tone-bd:${accent}44;position:relative;width:min(100%,400px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#f2f0fa}
.tpm[data-i="0"]{--tone:#7ee2b8;--tone-bg:#7ee2b81f;--tone-bd:#7ee2b844}
.tpm[data-i="2"]{--tone:#ff8f9c;--tone-bg:#ff8f9c1f;--tone-bd:#ff8f9c44}
.tpm::before{content:"";position:absolute;inset:0;background:radial-gradient(52% 58% at 18% 0%,${accent}2c,transparent 70%);filter:blur(24px);z-index:-1;pointer-events:none}
.tpm-card{border-radius:20px;padding:18px;background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.035));border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 60px -34px #000,inset 0 1px 0 rgba(255,255,255,.18)}
.tpm-row{display:flex;align-items:center;gap:12px;margin-bottom:16px}
.tpm-ico{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);color:var(--tone);transition:color .4s,box-shadow .4s}
.tpm-text{min-width:0;display:flex;flex-direction:column;gap:2px;margin-right:auto}
.tpm-text strong{font-size:14px;font-weight:600;letter-spacing:-.01em}
.tpm-text span{font-size:11px;color:rgba(242,240,250,.45)}
.tpm-chip{flex:none;display:inline-flex;align-items:center;gap:6px;font:600 10.5px 'JetBrains Mono',monospace;letter-spacing:.04em;padding:5px 9px;border-radius:999px;background:var(--tone-bg);border:1px solid var(--tone-bd);color:var(--tone);transition:background .35s,border-color .35s,color .35s}
.tpm-chip i{width:5px;height:5px;border-radius:50%;background:currentColor;box-shadow:0 0 8px currentColor}
.tpm-chip.is-pop{animation:tpm-pop .5s cubic-bezier(.34,1.4,.5,1)}
@keyframes tpm-pop{0%{transform:scale(.86)}55%{transform:scale(1.1)}100%{transform:scale(1)}}
.tpm-seg{position:relative;display:grid;grid-template-columns:repeat(3,1fr);padding:4px;border-radius:14px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.1)}
.tpm-thumb{position:absolute;top:4px;bottom:4px;left:4px;width:calc((100% - 8px)/3);border-radius:10px;background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.05));box-shadow:0 0 0 1px var(--tone),0 12px 24px -16px var(--tone),inset 0 1px 0 rgba(255,255,255,.26);transition:transform .45s cubic-bezier(.34,1.25,.4,1),box-shadow .4s}
.tpm[data-i="0"] .tpm-thumb{transform:translateX(0)}
.tpm[data-i="1"] .tpm-thumb{transform:translateX(100%)}
.tpm[data-i="2"] .tpm-thumb{transform:translateX(200%)}
.tpm-seg button{position:relative;z-index:1;border:0;background:none;padding:10px 2px;border-radius:10px;font:600 12px 'Instrument Sans',sans-serif;color:rgba(242,240,250,.5);cursor:pointer;transition:color .3s}
.tpm-seg button[aria-pressed="true"]{color:#fff}
.tpm-seg button:focus-visible{outline:2px solid ${accent};outline-offset:2px}
.tpm-note{margin:14px 0 0;min-height:16px;font-size:11.5px;line-height:1.4;color:rgba(242,240,250,.5)}
.tpm-note.is-flip{animation:tpm-flip .34s cubic-bezier(.22,1,.36,1)}
@keyframes tpm-flip{0%{opacity:0;transform:translateY(6px)}100%{opacity:1;transform:translateY(0)}}
@media (prefers-reduced-motion:reduce){.tpm-thumb,.tpm-chip,.tpm-ico{transition:none}.tpm-chip.is-pop,.tpm-note.is-flip{animation:none}}`,
        js: `(function(){
  var root=document.querySelector('.tpm');if(!root)return;
  var btns=Array.prototype.slice.call(root.querySelectorAll('.tpm-seg button'));
  var chip=root.querySelector('[data-chip]');
  var chipTxt=root.querySelector('[data-chip-txt]');
  var note=root.querySelector('[data-note]');
  var names=['Allow','Ask','Block'];
  var notes=['Access is granted for this app.','Prompts you each time the app requests access.','Access is refused and hidden from the app.'];
  var i=1;
  function render(){
    root.setAttribute('data-i',String(i));
    chipTxt.textContent=names[i];
    note.textContent=notes[i];
    for(var k=0;k<btns.length;k++){btns[k].setAttribute('aria-pressed',k===i?'true':'false');}
    chip.classList.remove('is-pop');void chip.offsetWidth;chip.classList.add('is-pop');
    note.classList.remove('is-flip');void note.offsetWidth;note.classList.add('is-flip');
  }
  btns.forEach(function(b,k){b.addEventListener('click',function(){i=k;render();});});
})();`,
      };
    },
  },

  {
    id: 'tri-filter',
    name: 'Tri-state Filter Chips',
    family: 'tricheck',
    blurb:
      'Filter chips that cycle neutral, include and exclude, with a live tally of what is in and what is out.',
    tags: ['filter', 'chips', 'exclude', 'summary'],
    height: 300,
    bg: 'dark',
    controls: [
      { key: 'chips', label: 'Chips (comma separated)', type: 'text', value: 'Design, Engineering, Marketing, Sales' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#b9a2ff' },
    ],
    build(p) {
      const accent = String(p.accent);
      const parsed = String(p.chips)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 6)
        .map((s) => esc(s));
      const chips = parsed.length ? parsed : ['Design', 'Engineering', 'Marketing', 'Sales'];
      return {
        html: `<div class="tfl">
  <div class="tfl-card">
    <div class="tfl-head">
      <h3>Filter projects</h3>
      <button type="button" class="tfl-clear">Clear</button>
    </div>
    <div class="tfl-chips">
      ${chips
        .map(
          (c) => `<button type="button" class="tfl-chip" data-state="off" data-name="${c}" aria-pressed="false" aria-label="${c}: neutral">
        <span class="tfl-mark" aria-hidden="true"><svg viewBox="0 0 16 16"><path class="tfl-tick" d="M3.5 8.5l3 3 6-7"/><path class="tfl-slash" d="M4 12 12 4"/></svg></span>
        <span>${c}</span>
      </button>`,
        )
        .join('\n      ')}
    </div>
    <div class="tfl-sum">
      <span><b data-inc>0</b> included</span>
      <span class="tfl-dot">·</span>
      <span><b class="exc" data-exc>0</b> excluded</span>
      <span class="tfl-tip">tap to cycle</span>
    </div>
  </div>
</div>`,
        css: `.tfl{position:relative;width:min(100%,460px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#f2f0fa}
.tfl::before{content:"";position:absolute;inset:0;background:radial-gradient(50% 60% at 82% 0%,${accent}2a,transparent 70%);filter:blur(22px);z-index:-1;pointer-events:none}
.tfl-card{border-radius:20px;padding:18px;background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.035));border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 60px -34px #000,inset 0 1px 0 rgba(255,255,255,.18)}
.tfl-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}
.tfl-head h3{margin:0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:21px;letter-spacing:-.01em}
.tfl-clear{border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);border-radius:999px;padding:5px 11px;font:600 10.5px 'Instrument Sans',sans-serif;color:rgba(242,240,250,.6);cursor:pointer;transition:background .3s,color .3s}
.tfl-clear:hover{background:rgba(255,255,255,.1);color:#fff}
.tfl-clear:focus-visible{outline:2px solid ${accent};outline-offset:2px}
.tfl-chips{display:flex;flex-wrap:wrap;gap:8px}
.tfl-chip{display:inline-flex;align-items:center;gap:7px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);border-radius:999px;padding:7px 12px 7px 8px;font:500 12px 'Instrument Sans',sans-serif;color:rgba(242,240,250,.7);cursor:pointer;transition:border-color .35s,background .35s,color .35s,transform .25s}
.tfl-chip:active{transform:scale(.97)}
.tfl-chip:focus-visible{outline:2px solid ${accent};outline-offset:2px}
.tfl-mark{display:grid;place-items:center;width:16px;height:16px;border-radius:50%;border:1.5px solid rgba(255,255,255,.28);transition:border-color .35s,background .35s,transform .35s cubic-bezier(.34,1.4,.5,1)}
.tfl-mark svg{width:11px;height:11px;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;overflow:visible}
.tfl-tick,.tfl-slash{transform-box:fill-box;transform-origin:center;transform:scale(.4);transition:opacity .25s,transform .35s cubic-bezier(.34,1.4,.5,1)}
.tfl-tick{stroke:#0f241b;opacity:0}
.tfl-slash{stroke:#2a0d12;opacity:0}
.tfl-chip[data-state="inc"]{border-color:#7ee2b855;background:#7ee2b81a;color:#d8ffee}
.tfl-chip[data-state="inc"] .tfl-mark{background:#7ee2b8;border-color:#7ee2b8;box-shadow:0 0 12px -3px #7ee2b8}
.tfl-chip[data-state="inc"] .tfl-tick{opacity:1;transform:scale(1)}
.tfl-chip[data-state="exc"]{border-color:#ff8f9c55;background:#ff8f9c1a;color:#ffe0e4}
.tfl-chip[data-state="exc"] .tfl-mark{background:#ff8f9c;border-color:#ff8f9c;box-shadow:0 0 12px -3px #ff8f9c}
.tfl-chip[data-state="exc"] .tfl-slash{opacity:1;transform:scale(1)}
.tfl-chip.is-bump{animation:tfl-bump .4s cubic-bezier(.34,1.4,.5,1)}
@keyframes tfl-bump{0%{transform:scale(1)}40%{transform:scale(1.07)}100%{transform:scale(1)}}
.tfl-sum{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:16px;padding-top:13px;border-top:1px solid rgba(255,255,255,.09);font:500 11.5px 'JetBrains Mono',monospace;color:rgba(242,240,250,.55)}
.tfl-sum b{font-weight:600;color:#7ee2b8}
.tfl-sum b.exc{color:#ff8f9c}
.tfl-dot{color:rgba(242,240,250,.25)}
.tfl-tip{margin-left:auto;color:rgba(242,240,250,.3)}
@media (prefers-reduced-motion:reduce){.tfl-chip,.tfl-mark,.tfl-tick,.tfl-slash{transition:none}.tfl-chip.is-bump{animation:none}}`,
        js: `(function(){
  var root=document.querySelector('.tfl');if(!root)return;
  var chips=Array.prototype.slice.call(root.querySelectorAll('.tfl-chip'));
  var inc=root.querySelector('[data-inc]');
  var exc=root.querySelector('[data-exc]');
  var order=['off','inc','exc'];
  function bump(el){el.classList.remove('is-bump');void el.offsetWidth;el.classList.add('is-bump');}
  function count(){
    var a=0,b=0;
    for(var k=0;k<chips.length;k++){
      var s=chips[k].getAttribute('data-state');
      if(s==='inc')a++;
      if(s==='exc')b++;
    }
    inc.textContent=String(a);exc.textContent=String(b);
  }
  function paint(chip){
    var s=chip.getAttribute('data-state');
    chip.setAttribute('aria-pressed',s==='inc'?'true':(s==='exc'?'mixed':'false'));
    chip.setAttribute('aria-label',chip.getAttribute('data-name')+': '+(s==='inc'?'included':(s==='exc'?'excluded':'neutral')));
  }
  chips.forEach(function(chip){
    chip.addEventListener('click',function(){
      var s=chip.getAttribute('data-state');
      chip.setAttribute('data-state',order[(order.indexOf(s)+1)%3]);
      paint(chip);bump(chip);count();
    });
  });
  root.querySelector('.tfl-clear').addEventListener('click',function(){
    chips.forEach(function(c){c.setAttribute('data-state','off');paint(c);bump(c);});
    count();
  });
})();`,
      };
    },
  },

  {
    id: 'tri-steps',
    name: 'Three-state Step Tracker',
    family: 'tricheck',
    blurb:
      'A step list where pending turns active turns done — Next walks it forward, Reset pulls it all the way back.',
    tags: ['steps', 'progress', 'wizard', 'tracker'],
    height: 340,
    bg: 'dark',
    controls: [
      { key: 'steps', label: 'Steps (comma separated)', type: 'text', value: 'Draft, Review, Publish' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#b9a2ff' },
    ],
    build(p) {
      const accent = String(p.accent);
      const parsed = String(p.steps)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4);
      const steps = parsed.length >= 2 ? parsed : ['Draft', 'Review', 'Publish'];
      return {
        html: `<div class="tst">
  <div class="tst-card">
    <div class="tst-head"><span class="tst-kicker">Onboarding</span><span class="tst-count" data-count>Step 1 of ${steps.length}</span></div>
    <ol class="tst-list">
      ${steps
        .map(
          (s, i) => `<li data-state="${i === 0 ? 'active' : 'pending'}"${i === 0 ? ' aria-current="step"' : ''}>
        <span class="tst-dot" aria-hidden="true">${tick}</span>
        <span class="tst-body"><strong>${esc(s)}</strong><em data-label>${i === 0 ? 'Active' : 'Pending'}</em></span>
      </li>`,
        )
        .join('\n      ')}
    </ol>
    <div class="tst-actions">
      <button type="button" class="tst-next">Next</button>
      <button type="button" class="tst-reset">Reset</button>
    </div>
  </div>
</div>`,
        css: `.tst{position:relative;width:min(100%,440px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#f2f0fa}
.tst::before{content:"";position:absolute;inset:0;background:radial-gradient(50% 55% at 15% 0%,${accent}2b,transparent 72%);filter:blur(22px);z-index:-1;pointer-events:none}
.tst-card{border-radius:20px;padding:20px;background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.035));border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 60px -34px #000,inset 0 1px 0 rgba(255,255,255,.18)}
.tst-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}
.tst-kicker{font:600 10px 'JetBrains Mono',monospace;letter-spacing:.18em;text-transform:uppercase;color:rgba(242,240,250,.42)}
.tst-count{font:500 10.5px 'JetBrains Mono',monospace;color:rgba(242,240,250,.5)}
.tst-list{list-style:none;margin:0;padding:0}
.tst-list li{position:relative;display:flex;align-items:flex-start;gap:12px;padding-bottom:18px}
.tst-list li:last-child{padding-bottom:0}
.tst-list li::before{content:"";position:absolute;left:13px;top:28px;bottom:2px;width:2px;border-radius:2px;background:rgba(255,255,255,.12);transition:background .45s}
.tst-list li:last-child::before{display:none}
.tst-list li[data-state="done"]::before{background:${accent}aa}
.tst-dot{position:relative;flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;border:1.5px solid rgba(255,255,255,.2);background:rgba(0,0,0,.25);transition:background .4s,border-color .4s,box-shadow .4s,transform .4s cubic-bezier(.34,1.4,.5,1)}
.tst-dot svg{width:13px;height:13px;opacity:0;transform:scale(.4);stroke:#151021;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;transition:opacity .3s,transform .4s cubic-bezier(.34,1.4,.5,1)}
li[data-state="done"] .tst-dot{background:${accent};border-color:${accent};box-shadow:0 0 16px -4px ${accent}}
li[data-state="done"] .tst-dot svg{opacity:1;transform:scale(1)}
li[data-state="active"] .tst-dot{border-color:${accent}}
li[data-state="active"] .tst-dot::after{content:"";position:absolute;inset:6px;border-radius:50%;background:${accent};box-shadow:0 0 12px ${accent}}
li[data-state="active"] .tst-dot::before{content:"";position:absolute;inset:-4px;border-radius:50%;border:1.5px solid ${accent}66;animation:tst-ping 1.8s ease-out infinite}
@keyframes tst-ping{0%{transform:scale(.85);opacity:.8}80%,100%{transform:scale(1.28);opacity:0}}
.tst-body{display:flex;flex-direction:column;gap:2px;min-width:0;padding-top:3px}
.tst-body strong{font-size:13.5px;font-weight:600;color:rgba(242,240,250,.55);transition:color .35s}
.tst-body em{font-style:normal;font:500 10px 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:rgba(242,240,250,.34);transition:color .35s}
li[data-state="active"] .tst-body strong{color:#fff}
li[data-state="done"] .tst-body strong{color:rgba(242,240,250,.85)}
li[data-state="done"] .tst-body em{color:${accent}cc}
.tst-actions{display:flex;gap:8px;margin-top:18px}
.tst-next{flex:1;border:0;border-radius:12px;padding:11px;font:600 12.5px 'Instrument Sans',sans-serif;color:#14101f;background:linear-gradient(180deg,#fff,${accent});box-shadow:0 12px 26px -14px ${accent};cursor:pointer;transition:transform .25s,opacity .3s}
.tst-next:hover{transform:translateY(-1px)}
.tst-next:disabled{opacity:.45;cursor:default;transform:none;box-shadow:none}
.tst-next:focus-visible{outline:2px solid ${accent};outline-offset:2px}
.tst-reset{border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);border-radius:12px;padding:11px 16px;font:600 12.5px 'Instrument Sans',sans-serif;color:rgba(242,240,250,.7);cursor:pointer;transition:background .3s,color .3s}
.tst-reset:hover{background:rgba(255,255,255,.1);color:#fff}
.tst-reset:focus-visible{outline:2px solid ${accent};outline-offset:2px}
@media (prefers-reduced-motion:reduce){.tst-dot,.tst-dot svg,.tst-body strong,.tst-body em,.tst-next,.tst-reset,.tst-list li::before{transition:none}li[data-state="active"] .tst-dot::before{animation:none}}`,
        js: `(function(){
  var root=document.querySelector('.tst');if(!root)return;
  var items=Array.prototype.slice.call(root.querySelectorAll('.tst-list li'));
  var next=root.querySelector('.tst-next');
  var reset=root.querySelector('.tst-reset');
  var count=root.querySelector('[data-count]');
  var at=0;
  var complete=false;
  function render(){
    for(var k=0;k<items.length;k++){
      var st=complete?'done':(k<at?'done':(k===at?'active':'pending'));
      items[k].setAttribute('data-state',st);
      if(st==='active'){items[k].setAttribute('aria-current','step');}else{items[k].removeAttribute('aria-current');}
      var lab=items[k].querySelector('[data-label]');
      lab.textContent=st==='done'?'Done':(st==='active'?'Active':'Pending');
    }
    count.textContent=complete?'Complete':'Step '+(at+1)+' of '+items.length;
    next.disabled=complete;
    next.textContent=complete?'All set':'Next';
  }
  next.addEventListener('click',function(){
    if(complete)return;
    if(at<items.length-1){at++;}else{complete=true;}
    render();
  });
  reset.addEventListener('click',function(){at=0;complete=false;render();});
})();`,
      };
    },
  },

  {
    id: 'tri-theme',
    name: 'Theme Tri-selector',
    family: 'tricheck',
    blurb:
      'Light, Auto and Dark with sun, half-moon and moon icons, and a preview swatch that wipes between the two extremes.',
    tags: ['theme', 'appearance', 'dark mode', 'preview'],
    height: 300,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#b9a2ff' }],
    build(p) {
      const accent = String(p.accent);
      return {
        html: `<div class="ttm" data-i="1">
  <div class="ttm-card">
    <div class="ttm-head"><span class="ttm-kicker">Appearance</span><span class="ttm-now" data-now>Auto</span></div>
    <div class="ttm-prev" aria-hidden="true">
      <div class="ttm-layer ttm-light"><span></span><span></span><span></span></div>
      <div class="ttm-layer ttm-dark"><span></span><span></span><span></span></div>
      <span class="ttm-split"></span>
    </div>
    <div class="ttm-seg" role="group" aria-label="Theme">
      <span class="ttm-thumb" aria-hidden="true"></span>
      <button type="button" aria-pressed="false" data-i="0">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="8" cy="8" r="3.1"/><path d="M8 1.6v1.8M8 12.6v1.8M1.6 8h1.8M12.6 8h1.8M3.5 3.5l1.3 1.3M11.2 11.2l1.3 1.3M12.5 3.5l-1.3 1.3M4.8 11.2l-1.3 1.3"/></svg>
        <span>Light</span>
      </button>
      <button type="button" aria-pressed="true" data-i="1">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="5.4"/><path d="M8 2.6a5.4 5.4 0 0 1 0 10.8z" fill="currentColor" stroke="none"/></svg>
        <span>Auto</span>
      </button>
      <button type="button" aria-pressed="false" data-i="2">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M13.4 9.6A5.6 5.6 0 0 1 6.4 2.6a5.8 5.8 0 1 0 7 7z"/></svg>
        <span>Dark</span>
      </button>
    </div>
  </div>
</div>`,
        css: `.ttm{position:relative;width:min(100%,420px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#f2f0fa}
.ttm::before{content:"";position:absolute;inset:0;background:radial-gradient(50% 60% at 50% 0%,${accent}2a,transparent 70%);filter:blur(24px);z-index:-1;pointer-events:none}
.ttm-card{border-radius:20px;padding:18px;background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.035));border:1px solid rgba(255,255,255,.14);box-shadow:0 32px 62px -36px #000,inset 0 1px 0 rgba(255,255,255,.18)}
.ttm-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.ttm-kicker{font:600 10px 'JetBrains Mono',monospace;letter-spacing:.18em;text-transform:uppercase;color:rgba(242,240,250,.42)}
.ttm-now{font:500 10.5px 'JetBrains Mono',monospace;color:${accent};background:${accent}1f;border:1px solid ${accent}3d;padding:4px 8px;border-radius:999px}
.ttm-prev{position:relative;height:86px;margin-bottom:14px;border-radius:14px;overflow:hidden;border:1px solid rgba(255,255,255,.14);background:#f1ece1}
.ttm-layer{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:8px;padding:14px}
.ttm-layer span{display:block;height:7px;border-radius:99px}
.ttm-light span{background:#3a3348;opacity:.5}
.ttm-light span:nth-child(1){width:46%;height:9px;background:#241f31;opacity:1}
.ttm-light span:nth-child(3){width:58%;opacity:.3}
.ttm-light span:nth-child(2){width:78%}
.ttm-dark{background:#17151f;clip-path:inset(0 100% 0 0);transition:clip-path .55s cubic-bezier(.22,1,.36,1)}
.ttm-dark span{background:#cfc7ec;opacity:.55}
.ttm-dark span:nth-child(1){width:46%;height:9px;background:#f2eefe;opacity:1}
.ttm-dark span:nth-child(3){width:58%;opacity:.3}
.ttm-dark span:nth-child(2){width:78%}
.ttm[data-i="1"] .ttm-dark{clip-path:inset(0 50% 0 0)}
.ttm[data-i="2"] .ttm-dark{clip-path:inset(0 0 0 0)}
.ttm-split{position:absolute;top:0;bottom:0;left:50%;width:2px;transform:translateX(-50%);background:linear-gradient(180deg,transparent,${accent},transparent);opacity:0;transition:opacity .4s}
.ttm[data-i="1"] .ttm-split{opacity:.95}
.ttm-seg{position:relative;display:grid;grid-template-columns:repeat(3,1fr);padding:4px;border-radius:14px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.1)}
.ttm-thumb{position:absolute;top:4px;bottom:4px;left:4px;width:calc((100% - 8px)/3);border-radius:10px;background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.05));box-shadow:0 0 0 1px ${accent}88,0 12px 24px -16px ${accent},inset 0 1px 0 rgba(255,255,255,.26);transition:transform .5s cubic-bezier(.34,1.25,.4,1)}
.ttm[data-i="0"] .ttm-thumb{transform:translateX(0)}
.ttm[data-i="1"] .ttm-thumb{transform:translateX(100%)}
.ttm[data-i="2"] .ttm-thumb{transform:translateX(200%)}
.ttm-seg button{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:6px;border:0;background:none;padding:10px 2px;border-radius:10px;font:600 12px 'Instrument Sans',sans-serif;color:rgba(242,240,250,.5);cursor:pointer;transition:color .3s}
.ttm-seg button svg{flex:none;width:14px;height:14px;opacity:.75;transition:transform .45s cubic-bezier(.34,1.4,.5,1),opacity .3s}
.ttm-seg button[aria-pressed="true"]{color:#fff}
.ttm-seg button[aria-pressed="true"] svg{opacity:1;transform:rotate(-12deg) scale(1.12)}
.ttm-seg button:focus-visible{outline:2px solid ${accent};outline-offset:2px}
@media (max-width:320px){.ttm-seg button span{display:none}.ttm-seg button{padding:12px 2px}}
@media (prefers-reduced-motion:reduce){.ttm-dark,.ttm-split,.ttm-thumb,.ttm-seg button svg{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.ttm');if(!root)return;
  var btns=Array.prototype.slice.call(root.querySelectorAll('.ttm-seg button'));
  var now=root.querySelector('[data-now]');
  var names=['Light','Auto','Dark'];
  var i=1;
  function render(){
    root.setAttribute('data-i',String(i));
    now.textContent=names[i];
    for(var k=0;k<btns.length;k++){btns[k].setAttribute('aria-pressed',k===i?'true':'false');}
  }
  btns.forEach(function(b,k){b.addEventListener('click',function(){i=k;render();});});
})();`,
      };
    },
  },

  {
    id: 'tri-meter',
    name: 'Three-zone Meter',
    family: 'tricheck',
    blurb:
      'A segmented confidence meter with low, medium and high zones — drag or click the rail and the bars ripple to meet you.',
    tags: ['meter', 'level', 'slider', 'zones'],
    height: 300,
    bg: 'dark',
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Confidence' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#b9a2ff' },
    ],
    build(p) {
      const accent = String(p.accent);
      const label = esc(String(p.label));
      const segs = Array.from({ length: 12 }, (_, k) => `<i style="--k:${k}"${k < 7 ? ' class="is-on"' : ''}></i>`).join('');
      return {
        html: `<div class="tmt" data-zone="medium">
  <div class="tmt-card">
    <div class="tmt-head"><span class="tmt-kicker">${label}</span><span class="tmt-zone"><i aria-hidden="true"></i><b data-zone-txt>Medium</b></span></div>
    <div class="tmt-val"><strong data-num>62</strong><span>%</span><em data-word>medium</em></div>
    <div class="tmt-rail" data-rail role="slider" tabindex="0" aria-label="${label}" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100" aria-valuenow="62" aria-valuetext="Medium, 62 percent">
      <div class="tmt-segs" data-segs>${segs}<span class="tmt-needle" data-needle aria-hidden="true"></span></div>
    </div>
    <div class="tmt-scale" aria-hidden="true"><span>Low</span><span class="is-on">Medium</span><span>High</span></div>
    <p class="tmt-note" data-note>Medium confidence — a reasonable guess.</p>
  </div>
</div>`,
        css: `.tmt{--tone:${accent};position:relative;width:min(100%,440px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#f2f0fa}
.tmt[data-zone="low"]{--tone:#ff9d8a}
.tmt[data-zone="high"]{--tone:#7ee2b8}
.tmt::before{content:"";position:absolute;inset:0;background:radial-gradient(50% 60% at 20% 0%,${accent}2b,transparent 70%);filter:blur(22px);z-index:-1;pointer-events:none}
.tmt-card{border-radius:20px;padding:20px;background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.035));border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 60px -34px #000,inset 0 1px 0 rgba(255,255,255,.18)}
.tmt-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
.tmt-kicker{font:600 10px 'JetBrains Mono',monospace;letter-spacing:.18em;text-transform:uppercase;color:rgba(242,240,250,.42)}
.tmt-zone{display:inline-flex;align-items:center;gap:6px;font:600 10px 'JetBrains Mono',monospace;letter-spacing:.08em;text-transform:uppercase;padding:4px 8px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);color:var(--tone);transition:color .4s,border-color .4s}
.tmt-zone i{width:5px;height:5px;border-radius:50%;background:currentColor;box-shadow:0 0 8px currentColor}
.tmt-val{display:flex;align-items:baseline;gap:4px;margin:2px 0 12px}
.tmt-val strong{font:600 40px 'JetBrains Mono',monospace;line-height:1;letter-spacing:-.05em;font-variant-numeric:tabular-nums;color:var(--tone);transition:color .4s}
.tmt-val span{font:500 13px 'JetBrains Mono',monospace;color:rgba(242,240,250,.45)}
.tmt-val em{margin-left:8px;font-family:'Instrument Serif',Georgia,serif;font-style:normal;font-size:20px;color:rgba(242,240,250,.65)}
.tmt-rail{padding:10px 0 4px;cursor:pointer;touch-action:none}
.tmt-rail:focus-visible{outline:2px solid ${accent};outline-offset:4px;border-radius:10px}
.tmt-segs{position:relative;display:flex;align-items:flex-end;gap:4px;height:36px}
.tmt-segs i{flex:1;height:100%;border-radius:5px;background:rgba(255,255,255,.08);transform-origin:bottom;transform:scaleY(.42);transition:transform .3s cubic-bezier(.34,1.3,.5,1),background .35s,box-shadow .35s;transition-delay:calc(var(--k) * 16ms)}
.tmt-segs i.is-on{transform:scaleY(1);background:var(--tone);box-shadow:0 0 12px -3px var(--tone)}
.tmt-needle{position:absolute;top:-4px;bottom:-4px;left:62%;width:2px;border-radius:2px;background:#fff;box-shadow:0 0 10px 1px var(--tone);transform:translateX(-1px);transition:left .12s linear;pointer-events:none}
.tmt-scale{display:flex;justify-content:space-between;margin-top:6px;font:500 9.5px 'JetBrains Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:rgba(242,240,250,.32)}
.tmt-scale span{transition:color .35s}
.tmt-scale span.is-on{color:var(--tone)}
.tmt-note{margin:12px 0 0;min-height:16px;font-size:11.5px;line-height:1.4;color:rgba(242,240,250,.5)}
@media (prefers-reduced-motion:reduce){.tmt-segs i,.tmt-needle,.tmt-scale span,.tmt-val strong,.tmt-zone{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.tmt');if(!root)return;
  var rail=root.querySelector('[data-rail]');
  var segs=root.querySelector('[data-segs]');
  var needle=root.querySelector('[data-needle]');
  var num=root.querySelector('[data-num]');
  var word=root.querySelector('[data-word]');
  var zoneTxt=root.querySelector('[data-zone-txt]');
  var note=root.querySelector('[data-note]');
  var bars=root.querySelectorAll('.tmt-segs i');
  var scale=root.querySelectorAll('.tmt-scale span');
  var level=62;
  var dragging=false;
  var names=['low','medium','high'];
  var notes=['Low confidence — keep gathering evidence.','Medium confidence — a reasonable guess.','High confidence — ship it.'];
  function paint(){
    var filled=Math.round(level/100*12);
    for(var k=0;k<bars.length;k++){bars[k].classList.toggle('is-on',k<filled);}
    needle.style.left=Math.max(1,Math.min(99,level))+'%';
    num.textContent=String(Math.round(level));
    var z=level<34?0:(level<67?1:2);
    root.setAttribute('data-zone',names[z]);
    word.textContent=names[z];
    zoneTxt.textContent=names[z].charAt(0).toUpperCase()+names[z].slice(1);
    note.textContent=notes[z];
    rail.setAttribute('aria-valuenow',String(Math.round(level)));
    rail.setAttribute('aria-valuetext',zoneTxt.textContent+', '+Math.round(level)+' percent');
    for(var s=0;s<scale.length;s++){scale[s].className=s===z?'is-on':'';}
  }
  function setFromX(x){
    var r=segs.getBoundingClientRect();
    var v=(x-r.left)/r.width*100;
    level=Math.max(0,Math.min(100,v));
    paint();
  }
  rail.addEventListener('pointerdown',function(e){
    dragging=true;
    if(rail.setPointerCapture){rail.setPointerCapture(e.pointerId);}
    setFromX(e.clientX);
    e.preventDefault();
  });
  rail.addEventListener('pointermove',function(e){if(dragging){setFromX(e.clientX);}});
  rail.addEventListener('pointerup',function(){dragging=false;});
  rail.addEventListener('pointercancel',function(){dragging=false;});
  rail.addEventListener('keydown',function(e){
    var step=e.shiftKey?10:4;
    if(e.key==='ArrowRight'||e.key==='ArrowUp'){level=Math.min(100,level+step);paint();e.preventDefault();}
    if(e.key==='ArrowLeft'||e.key==='ArrowDown'){level=Math.max(0,level-step);paint();e.preventDefault();}
    if(e.key==='Home'){level=0;paint();e.preventDefault();}
    if(e.key==='End'){level=100;paint();e.preventDefault();}
  });
  paint();
})();`,
      };
    },
  },
];
