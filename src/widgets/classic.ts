import { escapeHtml as esc } from '../lib/doc';
import type { Widget } from '../lib/types';

const GRAIN = 'radial-gradient(rgba(34,29,22,.14) .5px,transparent .6px)';
const FACE = 'radial-gradient(130% 110% at 30% 0%,#f8f3e6 0%,#efe9dc 46%,#e6ddcb 100%)';
const EDGE = '2px solid #b6a888';
const PLATE_SHADOW =
  '0 20px 38px -26px rgba(34,29,22,.75),inset 0 2px 0 #fdf9f0,inset 0 -3px 0 rgba(120,104,74,.18)';

const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

/** Tick marks for the rotary knob: a 270° arc, -135° … +135°. */
function knobTicks(count: number): string {
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const a = (-135 + (i * 270) / (count - 1)) * (Math.PI / 180);
    const major = i % 5 === 0;
    const r1 = major ? 72 : 76;
    const r2 = 86;
    const x1 = 100 + r1 * Math.sin(a);
    const y1 = 100 - r1 * Math.cos(a);
    const x2 = 100 + r2 * Math.sin(a);
    const y2 = 100 - r2 * Math.cos(a);
    out.push(
      `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke-width="${major ? 2.6 : 1.2}" opacity="${major ? 0.95 : 0.55}"/>`,
    );
  }
  return out.join('');
}

const odometerStrip = Array.from({ length: 30 }, (_, i) => `<i>${i % 10}</i>`).join('');

export const classic: Widget[] = [
  {
    id: 'classic-bevel-button',
    name: 'Bevel Push Button',
    family: 'classic',
    blurb:
      'A chunky physical button whose face sinks 5px into its housing on press, with an LED that blinks and a press counter.',
    tags: ['button', 'bevel', 'led', 'press'],
    height: 300,
    bg: 'light',
    controls: [
      { key: 'label', label: 'Button label', type: 'text', value: 'Engage' },
      { key: 'accent', label: 'LED colour', type: 'color', value: '#b0762a' },
      { key: 'led', label: 'Show LED', type: 'toggle', value: true },
    ],
    build(p) {
      const accent = String(p.accent);
      const label = esc(String(p.label));
      const led = Boolean(p.led);
      return {
        html: `<div class="cbv">
  <div class="cbv-plate">
    <div class="cbv-head">
      <span class="cbv-kicker">Momentary / SPST</span>
      ${led ? '<span class="cbv-led" data-led aria-hidden="true"></span>' : '<span class="cbv-nub" aria-hidden="true"></span>'}
    </div>
    <button type="button" class="cbv-btn" data-btn aria-label="${label}">
      <span class="cbv-face">${label}</span>
    </button>
    <p class="cbv-foot"><span class="cbv-count" data-count>000</span><span class="cbv-unit">presses logged</span></p>
  </div>
</div>`,
        css: `.cbv{position:relative;width:min(100%,340px);min-width:0;isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#221d16}
.cbv-plate{position:relative;border:${EDGE};border-radius:18px;padding:clamp(14px,4vw,22px);background-image:${GRAIN},${FACE};background-size:4px 4px,100% 100%;box-shadow:${PLATE_SHADOW}}
.cbv-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}
.cbv-kicker{font:600 9px 'JetBrains Mono',monospace;letter-spacing:.22em;text-transform:uppercase;color:#86775e}
.cbv-led{width:11px;height:11px;border-radius:50%;background:#7a6244;box-shadow:inset 0 1px 2px rgba(0,0,0,.55),0 0 0 2px #cfc2a7;transition:background .16s ease,box-shadow .16s ease}
.cbv-led.is-on{background:${accent};box-shadow:0 0 0 2px #cfc2a7,0 0 14px 2px ${accent},inset 0 0 3px #fff}
.cbv-nub{width:11px;height:11px;border-radius:50%;background:#d5c8ad;box-shadow:inset 0 1px 2px rgba(34,29,22,.28),0 0 0 2px #cfc2a7}
.cbv-btn{display:block;width:100%;padding:0;border:2px solid #a8977a;border-radius:14px;background:linear-gradient(180deg,#fcf8ee,#e6dbc4 78%,#ded1b6);box-shadow:0 6px 0 #ab9a7b,0 14px 22px -12px rgba(34,29,22,.7),inset 0 2px 0 #fffdf7;cursor:pointer;touch-action:manipulation;transition:transform .09s ease-out,box-shadow .09s ease-out}
.cbv-btn:hover{background:linear-gradient(180deg,#fffdf7,#e9dfc9 78%,#e1d5bb)}
.cbv-btn:active,.cbv-btn.is-down{transform:translateY(5px);box-shadow:0 1px 0 #ab9a7b,0 5px 12px -8px rgba(34,29,22,.6),inset 0 3px 9px rgba(34,29,22,.22)}
.cbv-btn:focus-visible{outline:2px solid #221d16;outline-offset:3px}
.cbv-face{display:block;padding:clamp(18px,5vw,23px) 10px;font:600 clamp(14px,4.2vw,18px)/1 'Instrument Sans',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#3a3225;text-shadow:0 1px 0 #fffdf7}
.cbv-foot{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:14px 2px 0;font-family:'JetBrains Mono',monospace}
.cbv-count{font-size:12px;letter-spacing:.12em;color:#221d16;font-variant-numeric:tabular-nums}
.cbv-unit{font-size:9.5px;letter-spacing:.14em;text-transform:uppercase;color:#8b7c62}
@media (prefers-reduced-motion:reduce){.cbv-btn{transition:none}.cbv-led{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.cbv');if(!root)return;
  var btn=root.querySelector('[data-btn]'),led=root.querySelector('[data-led]'),out=root.querySelector('[data-count]');
  var n=0,timer=null;
  function pad(v){return ('00'+v).slice(-3)}
  function press(){
    n=(n+1)%1000;out.textContent=pad(n);
    if(led){led.classList.add('is-on');clearTimeout(timer);timer=setTimeout(function(){led.classList.remove('is-on')},540)}
  }
  btn.addEventListener('pointerdown',function(){btn.classList.add('is-down')});
  ['pointerup','pointerleave','pointercancel'].forEach(function(ev){
    btn.addEventListener(ev,function(){btn.classList.remove('is-down')});
  });
  btn.addEventListener('click',press);
})();`,
      };
    },
  },

  {
    id: 'classic-radio-knob',
    name: 'Brass Rotary Knob',
    family: 'classic',
    blurb:
      'A knurled brass knob with a needle and 21 tick marks; drag it round a 270° arc or steer it with the arrow keys.',
    tags: ['knob', 'dial', 'drag', 'slider', 'brass'],
    height: 420,
    bg: 'light',
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Output level' },
      { key: 'value', label: 'Starting value', type: 'range', value: 42, min: 0, max: 100, step: 1, unit: '%' },
      { key: 'accent', label: 'Tick colour', type: 'color', value: '#d19a3f' },
    ],
    build(p) {
      const accent = String(p.accent);
      const label = esc(String(p.label));
      const value = Math.max(0, Math.min(100, Number(p.value)));
      const deg = -135 + value * 2.7;
      return {
        html: `<div class="crk">
  <div class="crk-plate">
    <div class="crk-dial" data-dial role="slider" tabindex="0" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${value}" aria-valuetext="${value} percent" style="--v:${value}">
      <svg class="crk-ticks" viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke="${accent}">${knobTicks(21)}</svg>
      <span class="crk-knob" data-knob style="transform:rotate(${deg}deg)">
        <span class="crk-knurl"></span>
        <span class="crk-mark"></span>
        <span class="crk-needle"></span>
        <span class="crk-hub"></span>
      </span>
    </div>
    <div class="crk-scale" aria-hidden="true"><span>0</span><span>50</span><span>100</span></div>
    <p class="crk-read"><span class="crk-val" data-val>${value}</span><span class="crk-pct">%</span></p>
    <p class="crk-cap">${label}</p>
  </div>
</div>`,
        css: `.crk{position:relative;width:min(100%,320px);min-width:0;isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#221d16}
.crk-plate{display:flex;flex-direction:column;align-items:center;border:${EDGE};border-radius:20px;padding:clamp(12px,3.6vw,18px) clamp(12px,4vw,20px) clamp(12px,3.6vw,16px);background-image:${GRAIN},${FACE};background-size:4px 4px,100% 100%;box-shadow:${PLATE_SHADOW}}
.crk-dial{position:relative;width:min(100%,206px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 50% 42%,#2f281d,#16130f 76%);box-shadow:inset 0 6px 16px rgba(0,0,0,.72),inset 0 -2px 0 rgba(255,255,255,.07),0 2px 0 #fdf9f0;cursor:grab;touch-action:none;outline:none}
.crk-dial:active{cursor:grabbing}
.crk-dial:focus-visible{outline:2px solid #221d16;outline-offset:4px}
.crk-ticks{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.crk-knob{position:absolute;inset:21%;border-radius:50%;transform-origin:50% 50%;transition:transform .09s linear;
  background:radial-gradient(circle at 36% 26%,#f2d7a2 0%,#d3a052 24%,#ab7228 58%,#7a5018 85%,#523610 100%);
  box-shadow:0 12px 22px -9px rgba(0,0,0,.9),inset 0 1px 2px rgba(255,238,200,.7),inset 0 -6px 11px rgba(58,35,8,.68)}
.crk-knurl{position:absolute;inset:-8px;border-radius:50%;background:repeating-conic-gradient(from 0deg,#7f5316 0deg 2.4deg,#c88f3d 2.4deg 4.8deg);opacity:.85;-webkit-mask:radial-gradient(circle,transparent 0 60%,#000 61%);mask:radial-gradient(circle,transparent 0 60%,#000 61%)}
.crk-mark{position:absolute;left:50%;top:6%;width:3px;height:40%;margin-left:-1.5px;border-radius:2px;background:linear-gradient(180deg,#2b1c07,#4a3110 62%,#f6e2b6);box-shadow:0 0 0 .5px rgba(43,28,7,.35)}
.crk-needle{position:absolute;left:50%;top:-25%;width:9px;height:26%;margin-left:-4.5px;background:linear-gradient(180deg,#fff9ea,#eccb92 62%,#b8842f);clip-path:polygon(50% 0,100% 74%,50% 100%,0 74%);filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}
.crk-hub{position:absolute;left:50%;top:50%;width:19%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle at 38% 32%,#fbe8c1,#b0762a 58%,#6b4713);box-shadow:0 2px 5px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,240,205,.7)}
.crk-scale{display:flex;justify-content:space-between;width:min(100%,214px);margin:10px 0 0;font:400 8.5px 'JetBrains Mono',monospace;letter-spacing:.12em;color:#94856a}
.crk-read{display:flex;align-items:baseline;gap:2px;margin:2px 0 0;font-family:'JetBrains Mono',monospace}
.crk-val{font-size:clamp(22px,6.4vw,27px);font-weight:600;letter-spacing:-.04em;font-variant-numeric:tabular-nums;line-height:1}
.crk-pct{font-size:11px;color:#8b7c62}
.crk-cap{margin:3px 0 0;font:500 9.5px 'Instrument Sans',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#7d6f58}
@media (prefers-reduced-motion:reduce){.crk-knob{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.crk');if(!root)return;
  var dial=root.querySelector('[data-dial]'),knob=root.querySelector('[data-knob]'),out=root.querySelector('[data-val]');
  var v=parseInt(dial.getAttribute('aria-valuenow'),10)||0,dragging=false;
  function paint(){
    knob.style.transform='rotate('+(-135+v*2.7)+'deg)';
    out.textContent=String(Math.round(v));
    dial.setAttribute('aria-valuenow',String(Math.round(v)));
    dial.setAttribute('aria-valuetext',Math.round(v)+' percent');
  }
  function fromEvent(e){
    var r=dial.getBoundingClientRect();
    var dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
    var a=Math.atan2(dx,-dy)*180/Math.PI;
    if(a<-135){v=0;return}
    if(a>135){v=100;return}
    v=(a+135)/2.7;
  }
  dial.addEventListener('pointerdown',function(e){
    dragging=true;try{dial.setPointerCapture(e.pointerId)}catch(err){}fromEvent(e);paint();
  });
  dial.addEventListener('pointermove',function(e){if(!dragging)return;fromEvent(e);paint()});
  ['pointerup','pointercancel'].forEach(function(ev){
    dial.addEventListener(ev,function(){dragging=false});
  });
  dial.addEventListener('keydown',function(e){
    var k=e.key;
    if(k==='ArrowRight'||k==='ArrowUp'){v=Math.min(100,v+2);e.preventDefault()}
    else if(k==='ArrowLeft'||k==='ArrowDown'){v=Math.max(0,v-2);e.preventDefault()}
    else if(k==='Home'){v=0;e.preventDefault()}
    else if(k==='End'){v=100;e.preventDefault()}
    else return;
    paint();
  });
  paint();
})();`,
      };
    },
  },

  {
    id: 'classic-toggle-switch',
    name: 'Metal Flip Switch',
    family: 'classic',
    blurb:
      'A bat-handle toggle in a brushed metal plate; the lever throws and an indicator lamp glows while the circuit is live.',
    tags: ['switch', 'toggle', 'lamp', 'metal'],
    height: 300,
    bg: 'light',
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Main circuit' },
      { key: 'accent', label: 'Lamp colour', type: 'color', value: '#d19a3f' },
      { key: 'on', label: 'Start switched on', type: 'toggle', value: false },
    ],
    build(p) {
      const accent = String(p.accent);
      const label = esc(String(p.label));
      const on = Boolean(p.on);
      return {
        html: `<div class="cts" data-on="${on}">
  <div class="cts-plate">
    <div class="cts-head">
      <span class="cts-kicker">Panel switch</span>
      <span class="cts-lamp" data-lamp aria-hidden="true"></span>
    </div>
    <button type="button" class="cts-sw" role="switch" aria-checked="${on}" aria-label="${label}" data-sw>
      <span class="cts-well">
        <span class="cts-lever"><span class="cts-shaft"></span><span class="cts-grip"></span></span>
      </span>
      <span class="cts-state" data-state>${on ? 'ON' : 'OFF'}</span>
    </button>
    <p class="cts-cap">${label}</p>
  </div>
</div>`,
        css: `.cts{position:relative;width:min(100%,320px);min-width:0;isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#221d16}
.cts-plate{border:${EDGE};border-radius:18px;padding:clamp(14px,4vw,20px);background-image:${GRAIN},linear-gradient(172deg,#f6f1e4,#e7dfcd 52%,#dcd2bb);background-size:4px 4px,100% 100%;box-shadow:${PLATE_SHADOW}}
.cts-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
.cts-kicker{font:600 9px 'JetBrains Mono',monospace;letter-spacing:.22em;text-transform:uppercase;color:#86775e}
.cts-lamp{position:relative;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 38% 32%,#7d6b4c,#332d24 74%);box-shadow:0 0 0 2px #c9bca1,inset 0 1px 2px rgba(0,0,0,.6);transition:background .3s ease,box-shadow .3s ease}
.cts[data-on="true"] .cts-lamp{background:radial-gradient(circle at 38% 32%,#fff8e2,${accent} 62%,#8a5c1c);box-shadow:0 0 0 2px #c9bca1,0 0 16px 3px ${accent},inset 0 0 4px #fff}
.cts-sw{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%;padding:0;border:0;background:none;cursor:pointer;touch-action:manipulation}
.cts-sw:focus-visible{outline:2px solid #221d16;outline-offset:4px;border-radius:12px}
.cts-well{position:relative;display:block;width:92px;height:92px;border-radius:50%;background:radial-gradient(circle at 50% 32%,#e6dcc7,#c6b99c 56%,#a2937a 100%);border:2px solid #8d7e63;box-shadow:inset 0 5px 10px rgba(34,29,22,.32),inset 0 -3px 6px rgba(255,255,255,.5),0 2px 0 #fdf9f0}
.cts-well::after{content:"";position:absolute;left:50%;top:50%;width:19px;height:48px;margin:-24px 0 0 -9.5px;border-radius:10px;background:linear-gradient(180deg,#4a4234,#7c7058);box-shadow:inset 0 4px 7px rgba(0,0,0,.72),0 1px 0 rgba(255,255,255,.22)}
.cts-lever{position:absolute;left:50%;top:50%;width:30px;height:62px;margin:-62px 0 0 -15px;transform-origin:50% 100%;transform:rotate(-26deg);transition:transform .32s cubic-bezier(.34,1.56,.64,1);z-index:1;filter:drop-shadow(0 4px 5px rgba(34,29,22,.45))}
.cts[data-on="true"] .cts-lever{transform:rotate(26deg)}
.cts-shaft{position:absolute;left:50%;bottom:0;width:20px;height:52px;margin-left:-10px;background:linear-gradient(90deg,#1a1713 0%,#4a4438 22%,#8c8576 42%,#bcb5a4 50%,#6f695c 62%,#332f28 84%,#141210 100%);clip-path:polygon(16% 100%,84% 100%,56% 0%,44% 0%)}
.cts-grip{position:absolute;left:50%;top:-4px;width:25px;height:25px;margin-left:-12.5px;border-radius:50%;background:radial-gradient(circle at 33% 24%,#fdf6e2 0%,#e6c68c 26%,#b98333 60%,#6b4911 100%);box-shadow:inset 0 2px 3px rgba(255,255,255,.6),inset 0 -5px 8px rgba(50,32,6,.55),0 3px 5px rgba(34,29,22,.42)}
.cts-grip::after{content:"";position:absolute;left:50%;top:50%;width:12px;height:12px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle at 40% 34%,#f7dfae,${accent} 58%,#6b4713);box-shadow:inset 0 1px 1px rgba(255,255,255,.7),inset 0 -1px 2px rgba(60,40,10,.55)}
.cts-state{font:600 11px 'JetBrains Mono',monospace;letter-spacing:.3em;color:#8b7c62;transition:color .3s ease}
.cts[data-on="true"] .cts-state{color:#221d16}
.cts-cap{margin:12px 0 0;text-align:center;font:500 10px 'Instrument Sans',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#7d6f58}
@media (prefers-reduced-motion:reduce){.cts-lever,.cts-lamp,.cts-state{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.cts');if(!root)return;
  var sw=root.querySelector('[data-sw]'),state=root.querySelector('[data-state]');
  sw.addEventListener('click',function(){
    var on=sw.getAttribute('aria-checked')==='true';
    on=!on;
    sw.setAttribute('aria-checked',String(on));
    root.setAttribute('data-on',String(on));
    state.textContent=on?'ON':'OFF';
  });
})();`,
      };
    },
  },

  {
    id: 'classic-clock',
    name: 'Ticking Wall Clock',
    family: 'classic',
    blurb:
      'An analogue wall clock with roman numerals and a second hand that jumps once a second off the device clock.',
    tags: ['clock', 'analogue', 'time', 'roman numerals'],
    height: 400,
    bg: 'light',
    controls: [
      { key: 'brand', label: 'Dial text', type: 'text', value: 'wowdgits' },
      { key: 'accent', label: 'Second-hand colour', type: 'color', value: '#b0762a' },
      { key: 'seconds', label: 'Show second hand', type: 'toggle', value: true },
    ],
    build(p) {
      const accent = String(p.accent);
      const brand = esc(String(p.brand));
      const seconds = Boolean(p.seconds);
      const numerals = ROMAN.map(
        (n, i) => `<span class="ccl-n" style="--a:${i * 30}deg">${n}</span>`,
      ).join('');
      return {
        html: `<div class="ccl"${seconds ? '' : ' data-no-sec'}>
  <div class="ccl-face" role="img" aria-label="Analogue wall clock" tabindex="0" data-face>
    <span class="ccl-ticks" aria-hidden="true"></span>
    ${numerals}
    <span class="ccl-brand">${brand}</span>
    <span class="ccl-hand ccl-hour" data-h></span>
    <span class="ccl-hand ccl-min" data-m></span>
    <span class="ccl-hand ccl-sec" data-s></span>
    <span class="ccl-pin" aria-hidden="true"></span>
  </div>
  <p class="ccl-date"><span data-date>Tue 01 Dec</span><span class="ccl-sep" aria-hidden="true">·</span><span>Studio time</span></p>
</div>`,
        css: `.ccl{position:relative;width:min(100%,340px);min-width:0;isolation:isolate;display:flex;flex-direction:column;align-items:center;font-family:'Instrument Sans',system-ui,sans-serif;color:#221d16}
.ccl-face{position:relative;width:min(100%,252px);aspect-ratio:1;border-radius:50%;border:2px solid #a8977a;background:radial-gradient(circle at 50% 34%,#faf5e7,#efe7d5 58%,#ddd1b6 100%);box-shadow:0 24px 44px -24px rgba(34,29,22,.8),inset 0 0 0 7px #cdbb97,inset 0 0 0 9px #ab9670,inset 0 10px 26px rgba(120,104,74,.3)}
.ccl-face::after{content:"";position:absolute;inset:0;border-radius:50%;background-image:${GRAIN};background-size:4px 4px;opacity:.5;pointer-events:none}
.ccl-face:focus-visible{outline:2px solid #221d16;outline-offset:5px}
.ccl-ticks{position:absolute;inset:14px;border-radius:50%;background:repeating-conic-gradient(from -0.4deg,rgba(58,50,37,.45) 0 0.9deg,transparent 0.9deg 6deg);-webkit-mask:radial-gradient(circle closest-side,transparent 0 86%,#000 86.5% 93%,transparent 93.5%);mask:radial-gradient(circle closest-side,transparent 0 86%,#000 86.5% 93%,transparent 93.5%);opacity:.9}
.ccl-n{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(var(--a)) translateY(-86px) rotate(calc(-1 * var(--a)));font:400 clamp(11px,3.4vw,13.5px) 'Instrument Serif',Georgia,serif;color:#4a4133;letter-spacing:.02em}
.ccl-brand{position:absolute;left:50%;top:66%;transform:translateX(-50%);max-width:64%;overflow:hidden;text-overflow:ellipsis;font:500 7px 'Instrument Sans',sans-serif;letter-spacing:.3em;text-transform:uppercase;color:#a2947a;white-space:nowrap}
.ccl-hand{position:absolute;left:50%;bottom:50%;transform-origin:50% 100%;border-radius:99px;transform:translateX(-50%) rotate(0deg)}
.ccl-hour{width:5px;height:27%;margin-left:-2.5px;background:linear-gradient(180deg,#3a3225,#221d16);box-shadow:0 1px 2px rgba(34,29,22,.35)}
.ccl-min{width:3.5px;height:35%;margin-left:-1.75px;background:linear-gradient(180deg,#3a3225,#221d16);box-shadow:0 1px 2px rgba(34,29,22,.35)}
.ccl-sec{width:1.5px;height:40%;margin-left:-0.75px;background:${accent};transition:transform .17s cubic-bezier(.3,1.6,.6,1)}
.ccl-sec::after{content:"";position:absolute;left:50%;top:100%;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:${accent}}
.ccl[data-no-sec] .ccl-sec{display:none}
.ccl-pin{position:absolute;left:50%;top:50%;width:11px;height:11px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle at 36% 30%,#fbe8c1,#b0762a 60%,#6b4713);box-shadow:0 1px 3px rgba(34,29,22,.6)}
.ccl-date{display:flex;align-items:center;gap:7px;margin:14px 0 0;font:400 9.5px 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:#7d6f58}
.ccl-sep{color:#b6a888}
@media (prefers-reduced-motion:reduce){.ccl-sec{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.ccl');if(!root)return;
  var h=root.querySelector('[data-h]'),m=root.querySelector('[data-m]'),s=root.querySelector('[data-s]');
  var dateEl=root.querySelector('[data-date]'),face=root.querySelector('[data-face]');
  var DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  var MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var last=-1,sdeg=0;
  function two(n){return (n<10?'0':'')+n}
  function tick(){
    var d=new Date(),sec=d.getSeconds(),min=d.getMinutes(),hr=d.getHours()%12;
    var diff=last<0?0:sec-last;
    if(diff<-30)diff+=60;
    if(diff>30)diff-=60;
    sdeg+=diff*6;last=sec;
    s.style.transform='translateX(-50%) rotate('+sdeg+'deg)';
    m.style.transform='translateX(-50%) rotate('+(min+sec/60)*6+'deg)';
    h.style.transform='translateX(-50%) rotate('+(hr+min/60)*30+'deg)';
    dateEl.textContent=DAYS[d.getDay()]+' '+two(d.getDate())+' '+MONTHS[d.getMonth()];
    face.setAttribute('aria-label','Analogue wall clock, '+(hr===0?12:hr)+':'+two(min)+' and '+two(sec)+' seconds');
  }
  tick();setInterval(tick,1000);
})();`,
      };
    },
  },

  {
    id: 'classic-odometer',
    name: 'Mechanical Odometer',
    family: 'classic',
    blurb:
      'A five-drum counter in a dark housing; each digit strip rolls to its next number, and the steppers add or subtract one.',
    tags: ['counter', 'odometer', 'stepper', 'digits'],
    height: 320,
    bg: 'light',
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Copies made' },
      { key: 'value', label: 'Starting count', type: 'range', value: 4210, min: 0, max: 99999, step: 1 },
      { key: 'accent', label: 'Accent', type: 'color', value: '#d19a3f' },
    ],
    build(p) {
      const accent = String(p.accent);
      const label = esc(String(p.label));
      const start = Math.max(0, Math.min(99999, Math.round(Number(p.value))));
      const digits = ('00000' + start).slice(-5).split('');
      const cells = digits
        .map(
          () =>
            `<span class="cod-cell"><span class="cod-strip" data-strip>${odometerStrip}</span></span>`,
        )
        .join('');
      return {
        html: `<div class="cod">
  <div class="cod-plate">
    <div class="cod-head"><span>${label}</span><span class="cod-tag">5 drum</span></div>
    <div class="cod-housing" data-display aria-label="${label}: ${start}" aria-live="polite">
      ${cells}
    </div>
    <div class="cod-step">
      <button type="button" class="cod-btn" data-dir="-1" aria-label="Decrease count">−</button>
      <span class="cod-hint">step</span>
      <button type="button" class="cod-btn" data-dir="1" aria-label="Increase count">+</button>
    </div>
  </div>
</div>`,
        css: `.cod{position:relative;width:min(100%,340px);min-width:0;isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#221d16}
.cod-plate{border:${EDGE};border-radius:18px;padding:clamp(12px,3.6vw,18px);background-image:${GRAIN},${FACE};background-size:4px 4px,100% 100%;box-shadow:${PLATE_SHADOW}}
.cod-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:10px;font:600 9px 'JetBrains Mono',monospace;letter-spacing:.2em;text-transform:uppercase;color:#86775e}
.cod-tag{color:${accent}}
.cod-housing{display:flex;gap:4px;padding:8px;border:2px solid #8d7e63;border-radius:12px;background:linear-gradient(180deg,#2c261d,#15120e);box-shadow:inset 0 4px 10px rgba(0,0,0,.8),0 2px 0 #fdf9f0}
.cod-cell{position:relative;flex:1;height:54px;overflow:hidden;border-radius:5px;background:linear-gradient(180deg,#241f18,#3b3225 46%,#241f18);box-shadow:inset 0 2px 5px rgba(0,0,0,.75)}
.cod-cell::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.55),transparent 30%,transparent 68%,rgba(0,0,0,.55));pointer-events:none}
.cod-strip{display:flex;flex-direction:column;transition:transform .46s cubic-bezier(.22,1,.36,1);will-change:transform}
.cod-strip i{display:block;height:54px;line-height:54px;text-align:center;font:600 clamp(21px,6.4vw,27px) 'JetBrains Mono',monospace;color:#f6e8c8;text-shadow:0 1px 0 #000;font-variant-numeric:tabular-nums}
.cod-step{display:flex;align-items:center;gap:8px;margin-top:12px}
.cod-btn{flex:1;padding:9px 0;border:2px solid #a8977a;border-radius:10px;background:linear-gradient(180deg,#fcf8ee,#e4d9c1);box-shadow:0 4px 0 #ab9a7b,inset 0 1px 0 #fffdf7;font:600 17px 'Instrument Sans',sans-serif;color:#3a3225;cursor:pointer;transition:transform .08s,box-shadow .08s,background .2s}
.cod-btn:hover{background:linear-gradient(180deg,#fffdf7,#e9dfc9);border-color:#b8863f}
.cod-btn:active{transform:translateY(3px);box-shadow:0 1px 0 #ab9a7b,inset 0 2px 5px rgba(34,29,22,.22)}
.cod-btn:focus-visible{outline:2px solid #221d16;outline-offset:3px}
.cod-hint{font:400 9px 'JetBrains Mono',monospace;letter-spacing:.18em;text-transform:uppercase;color:#9b8b6d}
.cod-plate .cod-btn+.cod-hint{color:#9b8b6d}
@media (prefers-reduced-motion:reduce){.cod-strip{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.cod');if(!root)return;
  var strips=root.querySelectorAll('[data-strip]'),display=root.querySelector('[data-display]');
  var value=${start},prev=[];
  for(var i=0;i<5;i++)prev.push(0);
  function setStrip(strip,index,animate){
    if(!animate){strip.style.transition='none'}
    strip.style.transform='translateY(-'+(index/30*100).toFixed(4)+'%)';
    if(!animate){void strip.offsetHeight;strip.style.transition=''}
  }
  function render(dir){
    var s=('00000'+value).slice(-5);
    for(var i=0;i<5;i++){
      var d=parseInt(s.charAt(i),10),p=prev[i],target=10+d;
      if(dir>0&&p===9&&d===0)target=20;
      if(dir<0&&p===0&&d===9)target=9;
      setStrip(strips[i],target,true);
      prev[i]=d;
      (function(strip,idx){
        setTimeout(function(){
          if(idx>=20)setStrip(strip,idx-10,false);
          else if(idx===9)setStrip(strip,idx+10,false);
        },480);
      })(strips[i],target);
    }
    display.setAttribute('aria-label',root.querySelector('.cod-head span').textContent+': '+value);
  }
  root.querySelectorAll('[data-dir]').forEach(function(b){
    b.addEventListener('click',function(){
      var dir=parseInt(b.getAttribute('data-dir'),10);
      var next=value+dir;
      if(next<0||next>99999)return;
      value=next;render(dir);
    });
  });
  for(var j=0;j<5;j++)setStrip(strips[j],10+parseInt(('00000'+value).slice(-5).charAt(j),10),false);
})();`,
      };
    },
  },

  {
    id: 'classic-folder-tabs',
    name: 'Manila Folder Tabs',
    family: 'classic',
    blurb:
      'A manila folder whose tabs are cut from the same stock; clicking one swaps the paper inside without moving the panel.',
    tags: ['tabs', 'folder', 'panel', 'paper'],
    height: 360,
    bg: 'light',
    controls: [
      { key: 'tabs', label: 'Tab labels (comma separated)', type: 'text', value: 'Invoices, Notes, Receipts' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#b0762a' },
    ],
    build(p) {
      const accent = String(p.accent);
      const sections = [
        {
          head: 'March invoices',
          rows: [
            ['INV-2041', '$1,240.00', 'Paid'],
            ['INV-2038', '$860.00', 'Due'],
            ['INV-2035', '$2,410.00', 'Paid'],
          ],
        },
        {
          head: 'Studio notes',
          rows: [
            ['Tue 03', 'Colour tests for the brass plate', 'Open'],
            ['Mon 02', 'Kerning pass on the wordmark', 'Done'],
            ['Fri 27', 'Send proofs to the printer', 'Done'],
          ],
        },
        {
          head: 'Receipts',
          rows: [
            ['R-881', 'Paper stock, 250 sheets', '$48.00'],
            ['R-877', 'Ink cartridge, warm black', '$32.50'],
            ['R-870', 'Postage, 40 letters', '$26.00'],
          ],
        },
        {
          head: 'Archive',
          rows: [
            ['2024', 'Annual report, final', 'Sealed'],
            ['2023', 'Type specimen book', 'Sealed'],
            ['2022', 'Studio ledger', 'Sealed'],
          ],
        },
      ];
      const labels = String(p.tabs)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4);
      const names = (labels.length ? labels : ['Invoices']).map((s) => esc(s));
      return {
        html: `<div class="cft">
  <div class="cft-tabs" role="tablist" aria-label="Folder sections">
    ${names
      .map(
        (n, i) =>
          `<button type="button" class="cft-tab" role="tab" aria-selected="${i === 0}" data-tab="${i}">${n}</button>`,
      )
      .join('\n    ')}
  </div>
  <div class="cft-panel">
    <svg class="cft-clip" viewBox="0 0 24 40" width="16" height="27" fill="none" stroke="#a1906c" stroke-width="1.6" aria-hidden="true"><path d="M18 12v20a6 6 0 0 1-12 0V10a4 4 0 0 1 8 0v20a2 2 0 0 1-4 0V13"/></svg>
    ${names
      .map((_, i) => {
        const s = sections[i % sections.length];
        return `<div class="cft-page${i === 0 ? ' is-on' : ''}" role="tabpanel" data-page="${i}">
      <div class="cft-h"><h3>${s.head}</h3><span class="cft-count">${s.rows.length} entries</span></div>
      ${s.rows
        .map(
          ([k, t, v]) =>
            `<div class="cft-row"><span class="cft-k">${k}</span><span class="cft-t">${t}</span><span class="cft-s${v === 'Due' || v === 'Open' ? ' is-due' : ''}">${v}</span></div>`,
        )
        .join('\n      ')}
    </div>`;
      })
      .join('\n    ')}
  </div>
</div>`,
        css: `.cft{position:relative;width:min(100%,420px);min-width:0;isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#221d16}
.cft-tabs{display:flex;align-items:flex-end;gap:5px;padding-left:8px;position:relative;z-index:1}
.cft-tab{position:relative;min-width:0;border:2px solid #b09b76;border-bottom:0;border-radius:11px 11px 0 0;padding:8px clamp(6px,2.4vw,13px) 10px;background:linear-gradient(180deg,#dcd0b4,#cbba99);box-shadow:inset 0 1px 0 rgba(255,255,255,.6);font:500 clamp(10px,3vw,12px) 'Instrument Sans',sans-serif;letter-spacing:.02em;color:#6b5e48;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:-2px;transition:transform .18s ease,background .18s ease,color .18s ease}
.cft-tab:hover{transform:translateY(-2px);color:#3a3225}
.cft-tab[aria-selected="true"]{background:linear-gradient(180deg,#f8f2e4,#f1e9d7);color:#221d16;padding-top:12px;z-index:2;box-shadow:inset 0 3px 0 ${accent},inset 0 4px 0 #fdf9f0}
.cft-tab:focus-visible{outline:2px solid #221d16;outline-offset:2px}
.cft-panel{position:relative;border:2px solid #b09b76;border-radius:0 14px 14px 14px;padding:clamp(12px,3.6vw,18px);background-image:${GRAIN},linear-gradient(178deg,#f8f2e4,#efe6d2 70%,#e9dfc8);background-size:4px 4px,100% 100%;box-shadow:0 22px 38px -26px rgba(34,29,22,.75),inset 0 2px 0 #fdf9f0}
.cft-clip{position:absolute;top:-7px;right:14px;transform:rotate(-7deg);opacity:.62}
.cft-page{display:none}
.cft-page.is-on{display:block;animation:cft-in .26s ease-out}
@keyframes cft-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.cft-h{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:6px;padding-bottom:8px;border-bottom:2px solid rgba(120,104,74,.35)}
.cft-h h3{margin:0;font:400 clamp(16px,4.6vw,20px) 'Instrument Serif',Georgia,serif;letter-spacing:-.01em;color:#2c2519}
.cft-count{font:500 8.5px 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:#93846a;white-space:nowrap}
.cft-row{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px dashed rgba(120,104,74,.32);font-size:11.5px}
.cft-row:last-child{border-bottom:0}
.cft-k{font:500 9.5px 'JetBrains Mono',monospace;letter-spacing:.06em;color:#8b7c62;flex:none}
.cft-t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#3a3225}
.cft-s{flex:none;font:500 9px 'JetBrains Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:#6b5e48;padding:3px 6px;border:1px solid rgba(120,104,74,.4);border-radius:4px;background:rgba(255,255,255,.35)}
.cft-s.is-due{color:#8a5a1c;border-color:rgba(176,118,42,.55);background:rgba(209,154,63,.18)}
@media (max-width:340px){.cft-row{font-size:11px;gap:6px}.cft-clip{display:none}}
@media (prefers-reduced-motion:reduce){.cft-page.is-on{animation:none}.cft-tab{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.cft');if(!root)return;
  var tabs=root.querySelectorAll('.cft-tab'),pages=root.querySelectorAll('.cft-page');
  function select(i){
    for(var k=0;k<tabs.length;k++){
      var on=k===i;
      tabs[k].setAttribute('aria-selected',String(on));
      tabs[k].tabIndex=on?0:-1;
      if(pages[k])pages[k].classList.toggle('is-on',on);
    }
  }
  for(var i=0;i<tabs.length;i++){
    (function(idx,tab){
      tab.addEventListener('click',function(){select(idx)});
      tab.addEventListener('keydown',function(e){
        var next=-1;
        if(e.key==='ArrowRight')next=(idx+1)%tabs.length;
        else if(e.key==='ArrowLeft')next=(idx-1+tabs.length)%tabs.length;
        else if(e.key==='Home')next=0;
        else if(e.key==='End')next=tabs.length-1;
        if(next<0)return;
        e.preventDefault();select(next);tabs[next].focus();
      });
    })(i,tabs[i]);
  }
})();`,
      };
    },
  },

  {
    id: 'classic-candy-progress',
    name: 'Barber-pole Progress',
    family: 'classic',
    blurb:
      'A candy-striped progress bar whose stripes slide while the fill creeps from 0 to 100 over two seconds.',
    tags: ['progress', 'stripes', 'loading', 'percentage'],
    height: 280,
    bg: 'light',
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Rendering plates' },
      { key: 'accent', label: 'Stripe colour', type: 'color', value: '#b0762a' },
    ],
    build(p) {
      const accent = String(p.accent);
      const label = esc(String(p.label));
      return {
        html: `<div class="ccp">
  <div class="ccp-plate">
    <div class="ccp-head">
      <span class="ccp-kicker">${label}</span>
      <span class="ccp-pct" data-pct>0%</span>
    </div>
    <div class="ccp-track" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" data-track>
      <div class="ccp-fill" data-fill></div>
    </div>
    <div class="ccp-ruler" aria-hidden="true"></div>
    <div class="ccp-foot">
      <span class="ccp-note" data-note>Idle</span>
      <button type="button" class="ccp-run" data-run aria-label="Run the progress animation">Run</button>
    </div>
  </div>
</div>`,
        css: `.ccp{position:relative;width:min(100%,420px);min-width:0;isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#221d16}
.ccp-plate{border:${EDGE};border-radius:16px;padding:clamp(12px,3.4vw,18px);background-image:${GRAIN},${FACE};background-size:4px 4px,100% 100%;box-shadow:${PLATE_SHADOW}}
.ccp-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:12px}
.ccp-kicker{min-width:0;font:600 9px 'JetBrains Mono',monospace;letter-spacing:.2em;text-transform:uppercase;color:#86775e;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ccp-pct{font:600 clamp(19px,5.6vw,25px) 'JetBrains Mono',monospace;letter-spacing:-.03em;font-variant-numeric:tabular-nums;line-height:1;color:#221d16}
.ccp-track{position:relative;height:34px;padding:3px;border:2px solid #a8977a;border-radius:99px;background:linear-gradient(180deg,#c8ba99,#dacdb0);box-shadow:inset 0 3px 7px rgba(34,29,22,.38),inset 0 -1px 0 rgba(255,255,255,.5),0 1px 0 #fdf9f0;overflow:hidden}
.ccp-fill{position:relative;height:100%;width:0%;border-radius:99px;overflow:hidden;background:linear-gradient(180deg,#eec27c,${accent} 58%,#8a5c1c);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),inset 0 -2px 4px rgba(60,35,8,.35)}
.ccp-fill::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(45deg,rgba(255,255,255,.45) 0 8px,rgba(255,255,255,0) 8px 16px);background-size:auto;animation:ccp-slide 1.1s linear infinite}
@keyframes ccp-slide{from{background-position:0 0}to{background-position:22.63px 0}}
.ccp-ruler{height:8px;margin:8px 5px 0;background:repeating-linear-gradient(90deg,rgba(120,104,74,.55) 0 1.5px,transparent 1.5px 10%)}
.ccp-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px}
.ccp-note{font:400 9px 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:#8b7c62}
.ccp-run{border:2px solid #8a5c1c;border-radius:9px;padding:8px 18px;background:linear-gradient(180deg,#e0ad55,${accent} 62%,#96621f);box-shadow:0 4px 0 #7d5219,inset 0 1px 0 #f6dfb4;font:600 11px 'Instrument Sans',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#241a0b;cursor:pointer;transition:transform .08s,box-shadow .08s,filter .2s}
.ccp-run:hover{filter:brightness(1.05)}
.ccp-run:active{transform:translateY(3px);box-shadow:0 1px 0 #7d5219,inset 0 2px 5px rgba(60,35,8,.4)}
.ccp-run:disabled{opacity:.6;cursor:default;transform:none;box-shadow:0 4px 0 #7d5219,inset 0 1px 0 #f6dfb4}
.ccp-run:focus-visible{outline:2px solid #221d16;outline-offset:3px}
@media (prefers-reduced-motion:reduce){.ccp-fill::after{animation:none}.ccp-run{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.ccp');if(!root)return;
  var fill=root.querySelector('[data-fill]'),pct=root.querySelector('[data-pct]');
  var track=root.querySelector('[data-track]'),btn=root.querySelector('[data-run]'),note=root.querySelector('[data-note]');
  var raf=null;
  function set(v){
    v=Math.max(0,Math.min(100,v));
    fill.style.width=v+'%';
    pct.textContent=Math.round(v)+'%';
    track.setAttribute('aria-valuenow',String(Math.round(v)));
  }
  function run(){
    if(raf)cancelAnimationFrame(raf);
    var start=performance.now(),dur=2000;
    btn.disabled=true;note.textContent='Running';
    function tick(t){
      var k=Math.max(0,Math.min(1,(t-start)/dur)),e=1-Math.pow(1-k,3);
      set(e*100);
      if(k<1){raf=requestAnimationFrame(tick)}
      else{raf=null;btn.disabled=false;btn.textContent='Again';note.textContent='Complete'}
    }
    raf=requestAnimationFrame(tick);
  }
  btn.addEventListener('click',run);
  set(0);
  setTimeout(run,700);
})();`,
      };
    },
  },

  {
    id: 'classic-wax-seal',
    name: 'Wax Seal Stamp',
    family: 'classic',
    blurb:
      'Press the sealing-wax disc and it squashes into the paper, leaving a slightly skewed ink imprint and a stamp tally.',
    tags: ['stamp', 'seal', 'badge', 'press'],
    height: 340,
    bg: 'light',
    controls: [
      { key: 'text', label: 'Seal text', type: 'text', value: 'Approved' },
      { key: 'accent', label: 'Wax colour', type: 'color', value: '#9c3327' },
      { key: 'ink', label: 'Ink colour', type: 'color', value: '#3b4a8c' },
    ],
    build(p) {
      const accent = String(p.accent);
      const ink = String(p.ink);
      const text = esc(String(p.text));
      return {
        html: `<div class="cws">
  <div class="cws-paper">
    <div class="cws-top"><span class="cws-kicker">Certificate</span><span class="cws-no">No. 0184</span></div>
    <p class="cws-lead">This document has been</p>
    <p class="cws-title">${text}</p>
    <span class="cws-rule"></span>
    <p class="cws-blurb">Filed by the studio, countersigned in the presence of two witnesses and entered in the ledger.</p>
    <div class="cws-mark" data-mark aria-hidden="true" style="--rot:-8deg"><span class="cws-ring"></span><span class="cws-mt" data-marktext>${text}</span></div>
    <p class="cws-foot"><span class="cws-sig" aria-hidden="true"></span><span data-count>0 stamps</span></p>
  </div>
  <button type="button" class="cws-seal" data-seal aria-label="Stamp the document with the seal">
    <span class="cws-wax"><span class="cws-waxface">${text}</span></span>
  </button>
</div>`,
        css: `.cws{position:relative;width:min(100%,320px);min-width:0;isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#221d16}
.cws-paper{position:relative;border:${EDGE};border-radius:6px;padding:clamp(12px,3.6vw,18px) clamp(12px,4vw,20px) clamp(14px,4vw,20px);background-image:${GRAIN},linear-gradient(174deg,#faf5e8,#f2ebda 62%,#e9dfc8);background-size:4px 4px,100% 100%;box-shadow:0 24px 42px -26px rgba(34,29,22,.8),inset 0 2px 0 #fdf9f0}
.cws-top{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding-bottom:8px;border-bottom:1px solid rgba(120,104,74,.35);font:600 8.5px 'JetBrains Mono',monospace;letter-spacing:.2em;text-transform:uppercase;color:#93846a}
.cws-lead{margin:14px 0 0;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#8b7c62}
.cws-title{margin:4px 0 0;font:400 clamp(26px,8vw,34px)/1.05 'Instrument Serif',Georgia,serif;letter-spacing:-.01em;color:#2c2519;text-transform:capitalize}
.cws-rule{display:block;width:54px;height:2px;margin:10px 0;background:#b8a684}
.cws-blurb{margin:0;font-size:10.5px;line-height:1.55;color:#6f6350;max-width:34ch;padding-right:clamp(40px,14vw,64px)}
.cws-mark{position:absolute;left:66%;top:44%;display:grid;place-items:center;width:108px;height:108px;margin:-54px 0 0 -54px;border-radius:50%;border:3px solid currentColor;color:${ink};opacity:0;transform:rotate(var(--rot)) scale(1.45);mix-blend-mode:multiply;pointer-events:none;transition:opacity .34s ease,transform .42s cubic-bezier(.2,1.5,.4,1),filter .34s ease;filter:blur(2px)}
.cws-mark.is-on{opacity:.68;transform:rotate(var(--rot)) scale(1);filter:blur(0)}
.cws-ring{position:absolute;inset:7px;border-radius:50%;border:1.5px solid currentColor;opacity:.75}
.cws-mt{font:600 12px 'Instrument Sans',sans-serif;letter-spacing:.14em;text-transform:uppercase;text-align:center;padding:0 10px;line-height:1.1}
.cws-foot{display:flex;align-items:center;gap:8px;margin:14px 0 0;font:400 8.5px 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:#93846a}
.cws-sig{width:34px;height:1px;background:#a1906c}
.cws-seal{position:absolute;right:clamp(4px,2vw,12px);bottom:clamp(4px,2vw,12px);width:clamp(74px,22vw,92px);aspect-ratio:1;padding:0;border:0;background:none;cursor:pointer;transform:rotate(-12deg);touch-action:manipulation;transition:transform .16s ease}
.cws-seal:hover{transform:rotate(-12deg) translateY(-2px)}
.cws-seal:active,.cws-seal.is-press{transform:rotate(-12deg) translateY(7px) scale(1.07,.84)}
.cws-seal:focus-visible{outline:2px solid #221d16;outline-offset:4px;border-radius:50%}
.cws-wax{position:relative;display:grid;place-items:center;width:100%;height:100%;color:#3a1108;
  background:radial-gradient(circle at 35% 27%,#c96c56 0%,${accent} 30%,#77241a 76%,#52160e 100%);
  clip-path:polygon(50% 0%,61% 6%,73% 3%,80% 13%,92% 14%,95% 27%,100% 37%,95% 49%,99% 60%,91% 69%,90% 82%,78% 85%,70% 95%,58% 92%,49% 100%,39% 93%,27% 96%,21% 85%,9% 83%,7% 70%,0% 60%,5% 48%,1% 36%,9% 27%,12% 14%,24% 13%,31% 4%,40% 7%);
  filter:drop-shadow(0 8px 12px rgba(34,29,22,.5))}
.cws-wax::after{content:"";position:absolute;inset:14%;border-radius:50%;border:1.5px solid rgba(255,225,205,.3);box-shadow:inset 0 2px 6px rgba(60,12,6,.5),inset 0 -2px 3px rgba(255,200,180,.2)}
.cws-waxface{position:relative;z-index:1;font:600 clamp(7.5px,2.4vw,9.5px) 'Instrument Sans',sans-serif;letter-spacing:.04em;text-transform:uppercase;text-align:center;padding:0 10px;color:rgba(255,232,214,.8);text-shadow:0 1px 1px rgba(60,12,6,.7),0 -1px 0 rgba(255,235,220,.18)}
@media (prefers-reduced-motion:reduce){.cws-mark,.cws-seal{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.cws');if(!root)return;
  var seal=root.querySelector('[data-seal]'),mark=root.querySelector('[data-mark]');
  var count=root.querySelector('[data-count]'),n=0;
  seal.addEventListener('click',function(){
    n++;count.textContent=n+(n===1?' stamp':' stamps');
    seal.classList.add('is-press');
    setTimeout(function(){seal.classList.remove('is-press')},180);
    mark.classList.remove('is-on');
    void mark.offsetWidth;
    mark.style.setProperty('--rot',(Math.random()*20-10).toFixed(1)+'deg');
    mark.classList.add('is-on');
  });
})();`,
      };
    },
  },

  {
    id: 'classic-os-window',
    name: 'Retro Desktop Window',
    family: 'classic',
    blurb:
      'A beige desktop window whose close, minimise and maximise buttons really do close, collapse and fill the frame.',
    tags: ['window', 'desktop', 'retro', 'title bar'],
    height: 400,
    bg: 'light',
    controls: [
      { key: 'title', label: 'Window title', type: 'text', value: 'Studio Archive' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#b0762a' },
    ],
    build(p) {
      const accent = String(p.accent);
      const title = esc(String(p.title));
      const rows = [
        ['Correspondence', '18 files', 'folder'],
        ['Plates & proofs', '42 files', 'folder'],
        ['Studio ledger.sheet', '1.2 MB', 'doc'],
        ['Contact sheets', '9 files', 'folder'],
      ];
      const icons: Record<string, string> = {
        folder:
          '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#7d6f58" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h6l2 2.5h10V19H3z"/></svg>',
        doc: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#7d6f58" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>',
      };
      return {
        html: `<div class="cow">
  <div class="cow-desk">
    <div class="cow-win" data-win>
      <div class="cow-bar">
        <span class="cow-grip" aria-hidden="true"></span>
        <span class="cow-title">${title}</span>
        <span class="cow-btns">
          <button type="button" class="cow-b" data-act="min" aria-label="Minimise window"><svg viewBox="0 0 10 10" width="9" height="9" aria-hidden="true"><path d="M2 5h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
          <button type="button" class="cow-b" data-act="max" aria-label="Maximise window"><svg viewBox="0 0 10 10" width="9" height="9" aria-hidden="true"><rect x="2" y="2" width="6" height="6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
          <button type="button" class="cow-b" data-act="close" aria-label="Close window"><svg viewBox="0 0 10 10" width="9" height="9" aria-hidden="true"><path d="M2.5 2.5l5 5m0-5l-5 5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button>
        </span>
      </div>
      <div class="cow-body" data-body>
        ${rows
          .map(
            ([name, meta, kind]) =>
              `<div class="cow-row"><span class="cow-ico">${icons[kind]}</span><span class="cow-name">${name}</span><span class="cow-meta">${meta}</span></div>`,
          )
          .join('\n        ')}
        <div class="cow-drop" aria-hidden="true">Drop files here</div>
        <div class="cow-status"><span><span class="cow-dot"></span>3 items selected</span><span>1.4 MB free</span></div>
      </div>
    </div>
    <button type="button" class="cow-reopen" data-reopen hidden>Reopen window</button>
  </div>
</div>`,
        css: `.cow{position:relative;width:min(100%,440px);min-width:0;isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#221d16}
.cow-desk{--pad:18px;position:relative;display:flex;flex-direction:column;min-height:clamp(240px,66vw,300px);border:${EDGE};border-radius:14px;padding:var(--pad);overflow:hidden;
  background-image:${GRAIN},repeating-linear-gradient(90deg,rgba(34,29,22,.055) 0 1px,transparent 1px 22px),repeating-linear-gradient(0deg,rgba(34,29,22,.055) 0 1px,transparent 1px 22px),linear-gradient(160deg,#e6dcc5,#d6c9ac);
  background-size:4px 4px,auto,auto,100% 100%;
  box-shadow:inset 0 2px 0 #fdf9f0,inset 0 -3px 0 rgba(120,104,74,.22),0 22px 40px -28px rgba(34,29,22,.8)}
.cow-win{position:relative;flex:1 1 auto;display:flex;flex-direction:column;overflow:hidden;border:2px solid #8f7f61;border-radius:8px;background:#f7f1e2;box-shadow:0 14px 26px -16px rgba(34,29,22,.75),inset 0 1px 0 #fffdf7;
  transition:margin .34s cubic-bezier(.22,1,.36,1),opacity .26s ease,transform .3s ease}
.cow-win.is-max{margin:calc(var(--pad) * -1);border-radius:6px}
.cow-win.is-min{flex:0 0 36px;margin-bottom:auto}
.cow-win.is-closed{opacity:0;transform:scale(.94) translateY(6px);pointer-events:none}
.cow-bar{display:flex;align-items:center;gap:8px;flex:none;height:36px;padding:0 6px 0 8px;border-bottom:2px solid #b6a888;background:linear-gradient(180deg,#f4ecda,#e3d7be);box-shadow:inset 0 1px 0 #fffdf7}
.cow-grip{width:3px;height:14px;border-radius:1px;background:repeating-linear-gradient(180deg,#a1906c 0 1px,transparent 1px 3px)}
.cow-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:600 10px 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#4a4133}
.cow-btns{display:flex;gap:4px;flex:none}
.cow-b{display:grid;place-items:center;width:20px;height:18px;padding:0;border:1.5px solid #a8977a;border-radius:4px;background:linear-gradient(180deg,#fbf6e9,#e0d5bd);color:#5f5443;box-shadow:0 1.5px 0 #a8977a,inset 0 1px 0 #fffdf7;cursor:pointer;transition:transform .08s,box-shadow .08s,color .18s}
.cow-b:hover{color:#221d16;background:linear-gradient(180deg,#fffdf7,#e9dfc9)}
.cow-b:active{transform:translateY(1.5px);box-shadow:0 0 0 #a8977a,inset 0 2px 4px rgba(34,29,22,.25)}
.cow-b:focus-visible{outline:2px solid #221d16;outline-offset:2px}
.cow-b[data-act="max"]:hover{color:${accent}}
.cow-b[data-act="close"]:hover{color:#a3402c;border-color:#c08b6f}
.cow-body{display:flex;flex-direction:column;flex:1;min-height:0;overflow:hidden;padding:10px 12px;background-image:${GRAIN};background-size:4px 4px}
.cow-row{display:flex;flex:none;align-items:center;gap:8px;padding:7px 6px;border-bottom:1px solid rgba(120,104,74,.22);font-size:11px;border-radius:3px;transition:background .18s ease}
.cow-row:hover{background:rgba(176,118,42,.12)}
.cow-ico{display:grid;place-items:center;width:20px;height:18px;flex:none;border:1px solid rgba(120,104,74,.4);border-radius:3px;background:rgba(255,255,255,.45)}
.cow-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#3a3225}
.cow-meta{flex:none;font:400 8.5px 'JetBrains Mono',monospace;letter-spacing:.06em;color:#93846a}
.cow-drop{flex:1 0 26px;display:grid;place-items:center;margin:8px 2px 6px;border:1px dashed rgba(120,104,74,.45);border-radius:6px;background:rgba(255,255,255,.28);font:400 8.5px 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:#a2937a}
.cow-status{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto;padding-top:7px;border-top:1px solid rgba(120,104,74,.3);font:400 8px 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#8b7c62}
.cow-status>span{display:flex;align-items:center;gap:5px;min-width:0;overflow:hidden;white-space:nowrap}
.cow-dot{width:5px;height:5px;border-radius:50%;background:${accent};flex:none}
.cow-reopen{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border:2px solid #8a5c1c;border-radius:8px;padding:8px 16px;background:linear-gradient(180deg,#e0ad55,${accent} 62%,#96621f);box-shadow:0 4px 0 #7d5219,inset 0 1px 0 #f6dfb4;font:600 10.5px 'Instrument Sans',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#241a0b;cursor:pointer}
.cow-reopen[hidden]{display:none}
.cow-reopen:active{transform:translate(-50%,calc(-50% + 3px));box-shadow:0 1px 0 #7d5219}
.cow-reopen:focus-visible{outline:2px solid #221d16;outline-offset:3px}
@media (max-width:340px){.cow-desk{--pad:10px}.cow-row{padding:5px 6px}.cow-body{padding:8px 10px}.cow-status span:last-child{display:none}}
@media (prefers-reduced-motion:reduce){.cow-win{transition:opacity .2s}.cow-b,.cow-row{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.cow');if(!root)return;
  var win=root.querySelector('[data-win]'),reopen=root.querySelector('[data-reopen]');
  root.querySelectorAll('[data-act]').forEach(function(b){
    b.addEventListener('click',function(){
      var act=b.getAttribute('data-act');
      if(act==='close'){
        win.classList.add('is-closed');reopen.hidden=false;
      }else if(act==='min'){
        win.classList.remove('is-max');
        win.classList.toggle('is-min');
      }else{
        win.classList.remove('is-min');
        win.classList.toggle('is-max');
      }
    });
  });
  reopen.addEventListener('click',function(){
    win.classList.remove('is-closed','is-min','is-max');
    reopen.hidden=true;
  });
})();`,
      };
    },
  },

  {
    id: 'classic-volume-slider',
    name: 'Brass Fader',
    family: 'classic',
    blurb:
      'A chunky horizontal fader with a knurled metal cap that follows the pointer along a brass groove, 0 to 100.',
    tags: ['slider', 'fader', 'drag', 'volume', 'brass'],
    height: 250,
    bg: 'light',
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Master volume' },
      { key: 'value', label: 'Starting value', type: 'range', value: 70, min: 0, max: 100, step: 1, unit: '%' },
      { key: 'accent', label: 'Fill colour', type: 'color', value: '#b0762a' },
    ],
    build(p) {
      const accent = String(p.accent);
      const label = esc(String(p.label));
      const value = Math.max(0, Math.min(100, Number(p.value)));
      return {
        html: `<div class="cvs">
  <div class="cvs-plate">
    <div class="cvs-head">
      <span class="cvs-kicker">${label}</span>
      <span class="cvs-val"><span data-val>${value}</span><small>%</small></span>
    </div>
    <div class="cvs-track" data-track role="slider" tabindex="0" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${value}" aria-valuetext="${value} percent">
      <span class="cvs-groove" aria-hidden="true"></span>
      <span class="cvs-fill" data-fill aria-hidden="true"></span>
      <span class="cvs-ticks" aria-hidden="true"></span>
      <span class="cvs-cap" data-cap aria-hidden="true"><span class="cvs-cap-line"></span></span>
    </div>
    <div class="cvs-foot"><span>0</span><span class="cvs-hint">drag or arrow keys</span><span>100</span></div>
  </div>
</div>`,
        css: `.cvs{position:relative;width:min(100%,400px);min-width:0;isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#221d16}
.cvs-plate{border:${EDGE};border-radius:16px;padding:clamp(12px,3.6vw,18px) clamp(14px,4vw,20px) clamp(10px,3vw,14px);background-image:${GRAIN},${FACE};background-size:4px 4px,100% 100%;box-shadow:${PLATE_SHADOW}}
.cvs-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:12px}
.cvs-kicker{min-width:0;font:600 9px 'JetBrains Mono',monospace;letter-spacing:.2em;text-transform:uppercase;color:#86775e;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cvs-val{display:flex;align-items:baseline;gap:1px;font:600 clamp(18px,5.4vw,22px) 'JetBrains Mono',monospace;letter-spacing:-.03em;font-variant-numeric:tabular-nums;line-height:1}
.cvs-val small{font-size:10px;font-weight:400;color:#8b7c62}
.cvs-track{position:relative;height:56px;cursor:pointer;touch-action:none;outline:none;user-select:none;-webkit-user-select:none}
.cvs-track:focus-visible{outline:2px solid #221d16;outline-offset:4px;border-radius:8px}
.cvs-groove{position:absolute;left:0;right:0;top:50%;height:14px;margin-top:-7px;border:1px solid #a8977a;border-radius:99px;background:linear-gradient(180deg,#c4b593,#e2d7bf 44%,#b3a488);box-shadow:inset 0 2px 4px rgba(34,29,22,.45),0 1px 0 #fdf9f0}
.cvs-fill{position:absolute;left:0;top:50%;height:14px;margin-top:-7px;width:70%;border-radius:99px;background:linear-gradient(180deg,#e9b869,${accent} 70%,#8a5c1c);box-shadow:inset 0 1px 0 rgba(255,255,255,.5);transition:width .08s linear}
.cvs-ticks{position:absolute;left:2px;right:2px;top:calc(50% + 13px);height:6px;background:repeating-linear-gradient(90deg,rgba(120,104,74,.5) 0 1px,transparent 1px 10%);opacity:.75}
.cvs-cap{position:absolute;top:50%;left:70%;width:26px;height:48px;margin:-24px 0 0 -13px;border:2px solid #6f6250;border-radius:5px;
  background:linear-gradient(90deg,#7d7059,#e6dcc4 24%,#c9bb9c 52%,#8a7a5f 76%,#6b5f4d);
  box-shadow:0 6px 12px -4px rgba(34,29,22,.65),inset 0 1px 0 rgba(255,255,255,.8);cursor:grab;transition:left .08s linear}
.cvs-cap::before{content:"";position:absolute;left:2px;right:2px;top:6px;bottom:6px;border-radius:2px;background:repeating-linear-gradient(90deg,rgba(34,29,22,.24) 0 1px,transparent 1px 3px);opacity:.7}
.cvs-cap-line{position:absolute;left:50%;top:3px;width:2px;height:7px;margin-left:-1px;border-radius:2px;background:#3a3225}
.cvs-track.is-drag .cvs-cap{cursor:grabbing;box-shadow:0 9px 16px -5px rgba(34,29,22,.7),inset 0 1px 0 rgba(255,255,255,.8)}
.cvs-track.is-drag .cvs-fill,.cvs-track.is-drag .cvs-cap{transition:none}
.cvs-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px;font:400 8.5px 'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase;color:#93846a}
.cvs-hint{opacity:.75}
@media (prefers-reduced-motion:reduce){.cvs-fill,.cvs-cap{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.cvs');if(!root)return;
  var track=root.querySelector('[data-track]'),fill=root.querySelector('[data-fill]');
  var cap=root.querySelector('[data-cap]'),out=root.querySelector('[data-val]');
  var v=parseInt(track.getAttribute('aria-valuenow'),10)||0,dragging=false;
  function paint(){
    fill.style.width=v+'%';cap.style.left=v+'%';
    out.textContent=String(Math.round(v));
    track.setAttribute('aria-valuenow',String(Math.round(v)));
    track.setAttribute('aria-valuetext',Math.round(v)+' percent');
  }
  function fromEvent(e){
    var r=track.getBoundingClientRect();
    v=Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100));
  }
  track.addEventListener('pointerdown',function(e){
    dragging=true;track.classList.add('is-drag');try{track.setPointerCapture(e.pointerId)}catch(err){}
    fromEvent(e);paint();
  });
  track.addEventListener('pointermove',function(e){if(!dragging)return;fromEvent(e);paint()});
  ['pointerup','pointercancel'].forEach(function(ev){
    track.addEventListener(ev,function(){dragging=false;track.classList.remove('is-drag')});
  });
  track.addEventListener('keydown',function(e){
    var k=e.key;
    if(k==='ArrowRight'||k==='ArrowUp'){v=Math.min(100,v+5);e.preventDefault()}
    else if(k==='ArrowLeft'||k==='ArrowDown'){v=Math.max(0,v-5);e.preventDefault()}
    else if(k==='Home'){v=0;e.preventDefault()}
    else if(k==='End'){v=100;e.preventDefault()}
    else return;
    paint();
  });
  paint();
})();`,
      };
    },
  },
];
