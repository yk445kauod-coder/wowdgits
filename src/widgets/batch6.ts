import type { Widget } from '../lib/types';

const stage = (bg = '#f4f1ea', ink = '#17150f'): string => `*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:22px 18px;background:${bg};color:${ink};font-family:'Instrument Sans',system-ui,sans-serif}`;

const color = (v: unknown, fallback = '#8fd8ff'): string => {
  const s = String(v);
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s : fallback;
};

export const batch6: Widget[] = [
  {
    id: 'b3-crt-monitor',
    name: 'CRT Monitor',
    family: 'retro',
    blurb: 'A phosphor terminal with scanlines, a blinking block cursor and typed commands.',
    tags: ['retro', 'crt', 'terminal', 'scanlines'],
    height: 300,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Phosphor', type: 'color', value: '#7cf58a' }],
    build(p) {
      const a = color(p.accent, '#7cf58a');
      return {
        html: `<div class="cm" style="--a:${a}">
  <div class="cm-screen">
    <pre class="cm-out">WOWDGITS OS 2.0
READY.
<span class="cm-line">&gt; load widget</span>
OK — 206 blocks online
<span class="cm-line">&gt; <i class="cm-cur"></i></span></pre>
    <span class="cm-scan" aria-hidden="true"></span>
  </div>
</div>`,
        css: `${stage('#0a0a0c', '#d9f7d0')}
.cm{width:min(100%,380px);padding:14px;border-radius:16px;background:linear-gradient(160deg,#2a2a2e,#151518);box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 24px 50px -30px #000}
.cm-screen{position:relative;height:180px;border-radius:10px;background:radial-gradient(120% 120% at 50% 0%,color-mix(in srgb,var(--a) 12%,#05070a),#04060a 70%);overflow:hidden;padding:14px}
.cm-out{margin:0;font:11.5px/1.7 ui-monospace,monospace;color:var(--a);text-shadow:0 0 8px color-mix(in srgb,var(--a) 60%,transparent);white-space:pre-wrap}
.cm-line{color:color-mix(in srgb,var(--a) 70%,#fff)}
.cm-cur{display:inline-block;width:7px;height:12px;background:var(--a);vertical-align:-2px;animation:cm-blink 1.1s steps(1) infinite}
.cm-scan{position:absolute;inset:0;background:repeating-linear-gradient(rgba(0,0,0,.28) 0 1px,transparent 1px 3px);pointer-events:none;mix-blend-mode:multiply}
@keyframes cm-blink{50%{opacity:0}}`,
        js: '',
      };
    },
  },
  {
    id: 'b3-pixel-loader',
    name: 'Pixel Loader',
    family: 'retro',
    blurb: 'An 8-bit loading bar that fills in chunky steps, with a start button.',
    tags: ['retro', 'pixel', 'loader', 'progress'],
    height: 240,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#ffd23f' }],
    build(p) {
      const a = color(p.accent, '#ffd23f');
      return {
        html: `<div class="pl" style="--a:${a}">
  <p class="pl-label">LOADING</p>
  <div class="pl-bar"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
  <button type="button" class="pl-btn">Start</button>
</div>`,
        css: `${stage('#141018', '#f4f1ea')}
.pl{display:flex;flex-direction:column;align-items:center;gap:14px}
.pl-label{margin:0;font:700 11px ui-monospace,monospace;letter-spacing:.3em;color:var(--a)}
.pl-bar{display:flex;gap:4px}
.pl-bar span{width:16px;height:16px;background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}
.pl-bar span.is-on{background:var(--a);box-shadow:0 0 10px -2px var(--a)}
.pl-btn{padding:7px 16px;border:2px solid var(--a);background:none;color:var(--a);font:700 10.5px ui-monospace,monospace;letter-spacing:.18em;text-transform:uppercase;cursor:pointer}
.pl-btn:hover{background:var(--a);color:#141018}`,
        js: `(function(){
  var cells=[].slice.call(document.querySelectorAll('.pl-bar span')),btn=document.querySelector('.pl-btn'),running=false;
  function run(){
    if(running)return;running=true;
    cells.forEach(function(c){c.classList.remove('is-on')});
    var i=0;
    var iv=setInterval(function(){
      if(i>=cells.length){clearInterval(iv);running=false;btn.textContent='Again';return}
      cells[i++].classList.add('is-on');
    },160);
  }
  btn.addEventListener('click',run);
  setTimeout(run,400);
})();`,
      };
    },
  },
  {
    id: 'b3-vhs-tape',
    name: 'VHS Tape',
    family: 'retro',
    blurb: 'A VHS cassette label with a timestamp overlay that advances while "playing".',
    tags: ['retro', 'vhs', 'tape', 'timestamp'],
    height: 280,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#ff4d6d' }],
    build(p) {
      const a = color(p.accent, '#ff4d6d');
      return {
        html: `<div class="vh" style="--a:${a}">
  <div class="vh-tape">
    <span class="vh-label">WOWDGITS · VOL 2</span>
    <div class="vh-reels"><i></i><i></i></div>
    <span class="vh-time">00:00:00</span>
  </div>
  <button type="button" class="vh-btn">▶ Play</button>
</div>`,
        css: `${stage('#101014', '#f4f1ea')}
.vh{display:flex;flex-direction:column;align-items:center;gap:12px}
.vh-tape{position:relative;width:270px;height:150px;border-radius:10px;background:linear-gradient(170deg,#232329,#15151a);border:1px solid rgba(255,255,255,.1);box-shadow:0 20px 40px -26px #000;display:grid;place-items:center}
.vh-label{position:absolute;top:12px;left:14px;font:700 9.5px ui-monospace,monospace;letter-spacing:.18em;color:rgba(244,241,234,.55)}
.vh-reels{display:flex;gap:34px}
.vh-reels i{width:52px;height:52px;border-radius:50%;background:conic-gradient(from 0deg,#2e2e36,#17171c,#2e2e36);border:1px solid rgba(255,255,255,.12);position:relative}
.vh-reels i::after{content:'';position:absolute;inset:16px;border-radius:50%;background:#0e0e12;border:1px solid rgba(255,255,255,.14)}
.vh.is-playing .vh-reels i{animation:vh-spin 3.4s linear infinite}
.vh-time{position:absolute;bottom:12px;right:14px;font:11px ui-monospace,monospace;color:var(--a);letter-spacing:.08em}
.vh-btn{padding:6px 14px;border-radius:99px;border:1px solid rgba(255,255,255,.16);background:none;color:rgba(244,241,234,.65);font:11px 'Instrument Sans',sans-serif;cursor:pointer}
.vh-btn:hover{border-color:var(--a);color:var(--a)}
@keyframes vh-spin{to{transform:rotate(360deg)}}`,
        js: `(function(){
  var root=document.querySelector('.vh'),btn=root.querySelector('.vh-btn'),time=root.querySelector('.vh-time'),s=0,iv=null;
  function fmt(n){var h=String(Math.floor(n/3600)).padStart(2,'0'),m=String(Math.floor(n/60)%60).padStart(2,'0'),sec=String(n%60).padStart(2,'0');return h+':'+m+':'+sec}
  btn.addEventListener('click',function(){
    var playing=root.classList.toggle('is-playing');
    btn.textContent=playing?'❚❚ Pause':'▶ Play';
    if(playing){iv=setInterval(function(){s++;time.textContent=fmt(s)},1000)}else clearInterval(iv);
  });
})();`,
      };
    },
  },
  {
    id: 'b3-arcade-score',
    name: 'Arcade Score',
    family: 'retro',
    blurb: 'A high-score table with a blinking rank highlight and a coin-insert prompt.',
    tags: ['retro', 'arcade', 'score', 'leaderboard'],
    height: 300,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#ffd23f' }],
    build(p) {
      const a = color(p.accent, '#ffd23f');
      const rows = [
        ['1ST', 'AAA', '184200'],
        ['2ND', 'BOB', '162850'],
        ['3RD', 'CDX', '141900'],
        ['4TH', 'ZZZ', '120450'],
      ];
      return {
        html: `<div class="as" style="--a:${a}">
  <p class="as-title">HIGH SCORES</p>
  <ol>${rows.map(([r, n, s]) => `<li><span>${r}</span><b>${n}</b><em>${s}</em></li>`).join('')}</ol>
  <p class="as-coin">INSERT COIN</p>
</div>`,
        css: `${stage('#0b0b10', '#ffd23f')}
.as{width:min(100%,320px);padding:16px;border:2px solid var(--a);background:#0b0b10;box-shadow:0 0 0 4px rgba(255,210,63,.08)}
.as-title{margin:0 0 12px;text-align:center;font:700 13px ui-monospace,monospace;letter-spacing:.32em;color:var(--a)}
.as ol{list-style:none;margin:0;padding:0;display:grid;gap:6px;font:12px ui-monospace,monospace}
.as li{display:grid;grid-template-columns:42px 1fr auto;gap:8px;padding:5px 6px;color:rgba(255,210,63,.75)}
.as li:first-child{background:rgba(255,210,63,.1);animation:as-blink 1.4s steps(1) infinite}
.as li b{color:var(--a)}
.as li em{font-style:normal;font-variant-numeric:tabular-nums}
.as-coin{margin:14px 0 0;text-align:center;font:700 10px ui-monospace,monospace;letter-spacing:.3em;color:rgba(255,210,63,.45)}
@keyframes as-blink{50%{background:transparent}}`,
        js: '',
      };
    },
  },
  {
    id: 'b3-floppy-save',
    name: 'Floppy Save',
    family: 'retro',
    blurb: 'A 3.5-inch disk icon that writes sector by sector and reports the saved size.',
    tags: ['retro', 'floppy', 'save', 'disk'],
    height: 280,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Label', type: 'color', value: '#4f8cff' }],
    build(p) {
      const a = color(p.accent, '#4f8cff');
      return {
        html: `<div class="fl" style="--a:${a}">
  <div class="fl-disk">
    <span class="fl-shutter"></span>
    <span class="fl-label">WOWDGITS<br /><i class="fl-bar"></i></span>
  </div>
  <button type="button" class="fl-btn">Save to disk</button>
  <p class="fl-status">Ready · 1.44 MB free</p>
</div>`,
        css: `${stage('#0e0e13', '#e9e6db')}
.fl{display:flex;flex-direction:column;align-items:center;gap:12px}
.fl-disk{position:relative;width:120px;height:124px;border-radius:6px;background:linear-gradient(160deg,#2b2b33,#1a1a20);border:1px solid rgba(255,255,255,.12);box-shadow:0 16px 30px -20px #000}
.fl-shutter{position:absolute;top:10px;left:50%;transform:translateX(-50%);width:64px;height:34px;border-radius:3px;background:linear-gradient(#4a4a55,#33333c);border:1px solid rgba(0,0,0,.4)}
.fl-shutter::after{content:'';position:absolute;left:6px;top:0;bottom:0;width:22px;background:rgba(0,0,0,.35)}
.fl-label{position:absolute;left:12px;right:12px;bottom:14px;padding:8px;border-radius:3px;background:color-mix(in srgb,var(--a) 20%,#f4f1ea);color:#1b1b22;font:700 8px ui-monospace,monospace;letter-spacing:.1em;line-height:1.5}
.fl-bar{display:block;height:3px;margin-top:6px;background:rgba(0,0,0,.15);border-radius:2px;overflow:hidden}
.fl-bar::before{content:'';display:block;height:100%;width:0;background:#1b1b22;transition:width .2s linear}
.fl-btn{padding:7px 15px;border:1px solid rgba(255,255,255,.16);border-radius:8px;background:none;color:rgba(233,230,219,.75);font:600 11.5px 'Instrument Sans',sans-serif;cursor:pointer}
.fl-btn:hover{border-color:var(--a);color:var(--a)}
.fl-status{margin:0;font:10.5px ui-monospace,monospace;color:rgba(233,230,219,.4)}`,
        js: `(function(){
  var bar=document.querySelector('.fl-bar'),btn=document.querySelector('.fl-btn'),status=document.querySelector('.fl-status');
  btn.addEventListener('click',function(){
    var pct=0;btn.disabled=true;status.textContent='Writing sectors…';
    var iv=setInterval(function(){
      pct=Math.min(pct+Math.random()*22+8,100);
      bar.style.setProperty('--p',pct+'%');
      bar.style.background='linear-gradient(90deg,#1b1b22 '+pct+'%,rgba(0,0,0,.15) '+pct+'%)';
      if(pct>=100){clearInterval(iv);btn.disabled=false;status.textContent='Saved · 1.21 MB written';btn.textContent='Save again'}
    },180);
  });
})();`,
      };
    },
  },
  {
    id: 'b3-aurora',
    name: 'Aurora Panel',
    family: 'effects',
    blurb: 'Soft aurora bands drifting behind a frosted headline panel.',
    tags: ['effects', 'aurora', 'gradient', 'background'],
    height: 300,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Band one', type: 'color', value: '#4ade80' },
      { key: 'to', label: 'Band two', type: 'color', value: '#818cf8' },
    ],
    build(p) {
      const a = color(p.accent, '#4ade80');
      const b = color(p.to, '#818cf8');
      return {
        html: `<div class="au" style="--a:${a};--b:${b}">
  <div class="au-bands" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="au-content">
    <h3>Calm by default</h3>
    <p>Three blurred bands, no images, no libraries.</p>
  </div>
</div>`,
        css: `${stage('#05060a', '#f1efe6')}
.au{position:relative;width:min(100%,380px);height:210px;border-radius:18px;overflow:hidden;background:#05060a;border:1px solid rgba(255,255,255,.08)}
.au-bands{position:absolute;inset:-30%}
.au-bands i{position:absolute;inset:0;border-radius:50%;filter:blur(42px);opacity:.55;mix-blend-mode:screen}
.au-bands i:nth-child(1){background:var(--a);transform:translate(-22%,-10%) scale(.8);animation:au-a 12s ease-in-out infinite}
.au-bands i:nth-child(2){background:var(--b);transform:translate(24%,6%) scale(.72);animation:au-b 15s ease-in-out infinite}
.au-bands i:nth-child(3){background:color-mix(in srgb,var(--a) 60%,var(--b));transform:translate(4%,26%) scale(.6);opacity:.4;animation:au-a 18s ease-in-out infinite reverse}
.au-content{position:relative;height:100%;display:grid;place-content:center;text-align:center;padding:20px;background:rgba(5,6,10,.32);backdrop-filter:blur(2px)}
.au-content h3{margin:0 0 6px;font-size:17px;letter-spacing:-.02em}
.au-content p{margin:0;font-size:11.5px;color:rgba(241,239,230,.55)}
@keyframes au-a{50%{transform:translate(-8%,6%) scale(.92)}}
@keyframes au-b{50%{transform:translate(12%,-8%) scale(.84)}}`,
        js: '',
      };
    },
  },
  {
    id: 'b3-noise-card',
    name: 'Noise Card',
    family: 'effects',
    blurb: 'A grain-textured card with an inline SVG noise filter and a hard edge.',
    tags: ['effects', 'noise', 'grain', 'texture'],
    height: 280,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#1c1917' }],
    build(p) {
      const a = color(p.accent, '#1c1917');
      return {
        html: `<div class="nc" style="--a:${a}">
  <svg class="nc-defs" width="0" height="0" aria-hidden="true">
    <filter id="nc-grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
  </svg>
  <article class="nc-card">
    <span class="nc-kicker">Edition 02</span>
    <h3>Grain, not gloss</h3>
    <p>A turbulence filter baked into the surface, so the texture never repeats and never loads an image.</p>
  </article>
</div>`,
        css: `${stage('#f4f1ea', '#1c1917')}
.nc{width:min(100%,340px)}
.nc-card{position:relative;padding:22px;border-radius:4px;background:#efe9dc;border:1px solid rgba(28,25,23,.18);overflow:hidden;box-shadow:6px 6px 0 var(--a)}
.nc-card::after{content:'';position:absolute;inset:0;filter:url(#nc-grain);opacity:.16;mix-blend-mode:multiply;pointer-events:none}
.nc-kicker{font:10px ui-monospace,monospace;letter-spacing:.2em;text-transform:uppercase;color:rgba(28,25,23,.5)}
.nc h3{margin:8px 0 8px;font-family:'Instrument Serif',Georgia,serif;font-size:22px;font-weight:400}
.nc p{margin:0;font-size:12px;line-height:1.65;color:rgba(28,25,23,.65)}`,
        js: '',
      };
    },
  },
  {
    id: 'b3-holo-foil',
    name: 'Holo Foil Card',
    family: 'effects',
    blurb: 'An iridescent foil that shifts hue with the pointer, over a dark card.',
    tags: ['effects', 'holographic', 'foil', 'iridescent'],
    height: 300,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#c084fc' }],
    build(p) {
      const a = color(p.accent, '#c084fc');
      return {
        html: `<div class="hf" style="--a:${a}">
  <article class="hf-card">
    <span class="hf-shine" aria-hidden="true"></span>
    <b>HOLO</b>
    <span class="hf-sub">limited · 1 of 500</span>
  </article>
</div>`,
        css: `${stage('#0a0a10', '#f1efe6')}
.hf{width:min(100%,260px)}
.hf-card{position:relative;height:170px;border-radius:14px;padding:18px;display:flex;flex-direction:column;justify-content:flex-end;background:linear-gradient(150deg,#15151c,#0e0e14);border:1px solid rgba(255,255,255,.14);overflow:hidden;transition:transform .2s}
.hf-card:hover{transform:translateY(-3px)}
.hf-shine{position:absolute;inset:0;background:linear-gradient(calc(var(--ang,120deg)),#f472b6,#facc15,#4ade80,#38bdf8,#c084fc,#f472b6);background-size:300% 300%;opacity:.55;mix-blend-mode:color-dodge;transition:background-position .2s;background-position:calc(var(--x,50%)) calc(var(--y,50%))}
.hf-card b{position:relative;font-size:26px;letter-spacing:.24em;color:#fff;text-shadow:0 2px 12px rgba(0,0,0,.6)}
.hf-sub{position:relative;font:10px ui-monospace,monospace;letter-spacing:.16em;color:rgba(255,255,255,.75);margin-top:4px}`,
        js: `(function(){
  var card=document.querySelector('.hf-card'),shine=card.querySelector('.hf-shine');
  card.addEventListener('pointermove',function(e){
    var r=card.getBoundingClientRect();
    var x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    shine.style.setProperty('--x',(x*100)+'%');
    shine.style.setProperty('--y',(y*100)+'%');
    shine.style.setProperty('--ang',(90+x*180)+'deg');
  });
})();`,
      };
    },
  },
  {
    id: 'b3-spotlight-border',
    name: 'Spotlight Border',
    family: 'effects',
    blurb: 'A gradient border that only lights the edge nearest the pointer.',
    tags: ['effects', 'border', 'gradient', 'spotlight'],
    height: 280,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#38bdf8' }],
    build(p) {
      const a = color(p.accent, '#38bdf8');
      return {
        html: `<div class="sb2" style="--a:${a}">
  <div class="sb2-card">
    <h3>Edge light</h3>
    <p>The border is a conic gradient masked to a 1px ring, rotated to follow the pointer.</p>
  </div>
</div>`,
        css: `${stage('#08080c', '#f1efe6')}
.sb2{width:min(100%,330px)}
.sb2-card{position:relative;padding:22px;border-radius:16px;background:#0d0d12;overflow:hidden}
.sb2-card::before{content:'';position:absolute;inset:0;border-radius:16px;padding:1px;background:conic-gradient(from var(--ang,0deg),transparent 0 62%,var(--a) 78%,transparent 92%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;transition:background .1s}
.sb2-card h3{margin:0 0 8px;font-size:15px}
.sb2-card p{margin:0;font-size:12px;line-height:1.65;color:rgba(241,239,230,.55)}`,
        js: `(function(){
  var card=document.querySelector('.sb2-card');
  card.addEventListener('pointermove',function(e){
    var r=card.getBoundingClientRect();
    var ang=Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI+90;
    card.style.setProperty('--ang',ang+'deg');
  });
})();`,
      };
    },
  },
  {
    id: 'b3-liquid-blob',
    name: 'Liquid Blob',
    family: 'effects',
    blurb: 'A morphing blob behind a glass disc, animated with border-radius keyframes.',
    tags: ['effects', 'blob', 'liquid', 'morph'],
    height: 280,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Blob one', type: 'color', value: '#22d3ee' },
      { key: 'to', label: 'Blob two', type: 'color', value: '#a78bfa' },
    ],
    build(p) {
      const a = color(p.accent, '#22d3ee');
      const b = color(p.to, '#a78bfa');
      return {
        html: `<div class="lb" style="--a:${a};--b:${b}">
  <span class="lb-blob lb-one" aria-hidden="true"></span>
  <span class="lb-blob lb-two" aria-hidden="true"></span>
  <div class="lb-glass"><b>fluid</b><span>border-radius, 8 stops</span></div>
</div>`,
        css: `${stage('#07070c', '#f1efe6')}
.lb{position:relative;width:250px;height:200px;display:grid;place-items:center}
.lb-blob{position:absolute;width:130px;height:130px;filter:blur(18px);opacity:.75}
.lb-one{background:var(--a);border-radius:62% 38% 46% 54%/54% 46% 54% 46%;animation:lb-morph 9s ease-in-out infinite;transform:translate(-34px,-12px)}
.lb-two{background:var(--b);border-radius:46% 54% 38% 62%/46% 62% 38% 54%;animation:lb-morph 11s ease-in-out infinite reverse;transform:translate(34px,14px)}
.lb-glass{position:relative;padding:16px 22px;border-radius:18px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(10px);text-align:center}
.lb-glass b{display:block;font-size:16px;letter-spacing:-.01em}
.lb-glass span{font:10px ui-monospace,monospace;color:rgba(241,239,230,.5)}
@keyframes lb-morph{
  0%,100%{border-radius:62% 38% 46% 54%/54% 46% 54% 46%}
  33%{border-radius:38% 62% 58% 42%/46% 58% 42% 54%}
  66%{border-radius:54% 46% 34% 66%/62% 38% 62% 38%}
}`,
        js: '',
      };
    },
  },
  {
    id: 'b3-threeway-compare',
    name: 'Three-Way Compare',
    family: 'tricheck',
    blurb: 'Three plans side by side where hovering one dims the others for a clean read.',
    tags: ['compare', 'plans', 'pricing', 'three'],
    height: 330,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#2f5d8a' }],
    build(p) {
      const a = color(p.accent);
      const plans = [
        ['Free', '$0', ['10 widgets', 'Community kits', '—']],
        ['Pro', '$24', ['Every widget', 'Every kit', 'MCP access']],
        ['Team', '$79', ['5 seats', 'Private kits', 'Priority support']],
      ] as [string, string, string[]][];
      return {
        html: `<div class="tw3" style="--a:${a}">
  ${plans
    .map(
      ([name, price, feats], i) => `<article class="tw3-card${i === 1 ? ' is-mid' : ''}">
    <h3>${name}</h3>
    <p class="tw3-price">${price}<span>/mo</span></p>
    <ul>${feats.map((f) => `<li>${f}</li>`).join('')}</ul>
  </article>`,
    )
    .join('\n  ')}
</div>`,
        css: `${stage()}
.tw3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:min(100%,420px);align-items:stretch}
.tw3-card{padding:14px 12px;border-radius:14px;background:#fff;border:1px solid rgba(23,21,15,.1);transition:.2s;text-align:center}
.tw3-card h3{margin:0 0 6px;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:rgba(23,21,15,.55)}
.tw3-price{margin:0 0 10px;font-size:20px;font-weight:600;letter-spacing:-.02em}
.tw3-price span{font-size:10px;font-weight:400;color:rgba(23,21,15,.4)}
.tw3-card ul{list-style:none;margin:0;padding:0;display:grid;gap:5px;font-size:10.5px;color:rgba(23,21,15,.6)}
.tw3-card.is-mid{border-color:var(--a);box-shadow:0 16px 34px -26px var(--a)}
.tw3:hover .tw3-card:not(:hover){opacity:.55;filter:saturate(.7)}
.tw3-card:hover{transform:translateY(-3px)}`,
        js: '',
      };
    },
  },
  {
    id: 'b3-risk-meter',
    name: 'Risk Meter',
    family: 'tricheck',
    blurb: 'A three-zone risk gauge where the needle moves between low, watch and high.',
    tags: ['risk', 'gauge', 'three', 'meter'],
    height: 300,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Needle', type: 'color', value: '#1f2937' }],
    build(p) {
      const a = color(p.accent, '#1f2937');
      return {
        html: `<div class="rm" style="--a:${a}">
  <div class="rm-gauge">
    <div class="rm-arc"></div>
    <div class="rm-needle" style="--v:32"></div>
    <div class="rm-hub"></div>
  </div>
  <p class="rm-zone">Low risk</p>
  <input type="range" class="rm-input" min="0" max="100" value="32" aria-label="Risk level" />
</div>`,
        css: `${stage()}
.rm{display:flex;flex-direction:column;align-items:center;gap:12px;width:min(100%,320px)}
.rm-gauge{position:relative;width:200px;height:110px;overflow:hidden}
.rm-arc{position:absolute;inset:0;border-radius:200px 200px 0 0;background:conic-gradient(from 270deg,#16a34a 0 33%,#f59e0b 33% 66%,#dc2626 66% 100%);-webkit-mask:radial-gradient(circle at 50% 100%,transparent 0 62px,#000 63px);mask:radial-gradient(circle at 50% 100%,transparent 0 62px,#000 63px)}
.rm-needle{position:absolute;left:50%;bottom:0;width:3px;height:74px;background:var(--a);transform-origin:50% 100%;transform:translateX(-50%) rotate(calc(-90deg + var(--v) * 1.8deg));transition:transform .3s cubic-bezier(.2,.8,.2,1);border-radius:2px}
.rm-hub{position:absolute;left:50%;bottom:-7px;width:14px;height:14px;border-radius:50%;background:var(--a);transform:translateX(-50%)}
.rm-zone{margin:0;font-size:12px;font-weight:600;color:rgba(23,21,15,.65)}
.rm-input{width:100%;accent-color:var(--a)}`,
        js: `(function(){
  var input=document.querySelector('.rm-input'),needle=document.querySelector('.rm-needle'),zone=document.querySelector('.rm-zone');
  function sync(){
    var v=Number(input.value);
    needle.style.setProperty('--v',String(v));
    zone.textContent=v<33?'Low risk':v<66?'Watch closely':'High risk';
  }
  input.addEventListener('input',sync);sync();
})();`,
      };
    },
  },
  {
    id: 'b3-plan-switcher',
    name: 'Plan Switcher',
    family: 'tricheck',
    blurb: 'Monthly, yearly and lifetime pricing on one switch, with the saving shown per plan.',
    tags: ['pricing', 'toggle', 'plans', 'billing'],
    height: 300,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#0f766e' }],
    build(p) {
      const a = color(p.accent, '#0f766e');
      return {
        html: `<div class="ps" style="--a:${a}">
  <div class="ps-switch" role="tablist">
    <button role="tab" aria-selected="true" type="button" data-mode="m">Monthly</button>
    <button role="tab" aria-selected="false" type="button" data-mode="y">Yearly</button>
    <button role="tab" aria-selected="false" type="button" data-mode="l">Lifetime</button>
  </div>
  <p class="ps-price"><b>$24</b><span>/mo</span></p>
  <p class="ps-note">Cancel anytime. Yearly saves 20%.</p>
</div>`,
        css: `${stage()}
.ps{width:min(100%,320px);padding:18px;border-radius:16px;background:#fff;border:1px solid rgba(23,21,15,.1);text-align:center}
.ps-switch{display:flex;gap:3px;padding:3px;border-radius:11px;background:rgba(23,21,15,.05)}
.ps-switch button{flex:1;padding:7px 0;border:0;border-radius:8px;background:none;font:600 11px 'Instrument Sans',sans-serif;color:rgba(23,21,15,.55);cursor:pointer;transition:.16s}
.ps-switch button[aria-selected="true"]{background:#fff;color:var(--a);box-shadow:0 1px 3px rgba(23,21,15,.12)}
.ps-price{margin:16px 0 4px}
.ps-price b{font-size:34px;letter-spacing:-.03em}
.ps-price span{font-size:12px;color:rgba(23,21,15,.45)}
.ps-note{margin:0;font-size:11px;color:rgba(23,21,15,.5)}`,
        js: `(function(){
  var tabs=[].slice.call(document.querySelectorAll('.ps-switch button'));
  var price=document.querySelector('.ps-price b'),unit=document.querySelector('.ps-price span'),note=document.querySelector('.ps-note');
  var DATA={m:['$24','/mo','Cancel anytime. Yearly saves 20%.'],y:['$230','/yr','Two months free versus monthly.'],l:['$480','once','Every future version included.']};
  tabs.forEach(function(t){
    t.addEventListener('click',function(){
      tabs.forEach(function(o){o.setAttribute('aria-selected',String(o===t))});
      var d=DATA[t.dataset.mode];price.textContent=d[0];unit.textContent=d[1];note.textContent=d[2];
    });
  });
})();`,
      };
    },
  },
  {
    id: 'b3-signal-strength',
    name: 'Signal Strength',
    family: 'tricheck',
    blurb: 'A three-bar signal meter that recomputes the label as the slider moves.',
    tags: ['signal', 'meter', 'three', 'bars'],
    height: 260,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#4ade80' }],
    build(p) {
      const a = color(p.accent, '#4ade80');
      return {
        html: `<div class="ss" style="--a:${a}">
  <div class="ss-bars" aria-hidden="true"><i></i><i></i><i></i></div>
  <p class="ss-label">Strong</p>
  <input type="range" class="ss-input" min="0" max="3" value="3" aria-label="Signal" />
</div>`,
        css: `${stage('#0b0b10', '#f1efe6')}
.ss{display:flex;flex-direction:column;align-items:center;gap:14px;width:min(100%,260px)}
.ss-bars{display:flex;align-items:flex-end;gap:5px;height:44px}
.ss-bars i{width:14px;border-radius:3px;background:rgba(255,255,255,.12);transition:.2s}
.ss-bars i:nth-child(1){height:14px}
.ss-bars i:nth-child(2){height:28px}
.ss-bars i:nth-child(3){height:44px}
.ss-bars i.is-on{background:var(--a);box-shadow:0 0 14px -4px var(--a)}
.ss-label{margin:0;font:600 12px 'Instrument Sans',sans-serif;color:rgba(241,239,230,.7)}
.ss-input{width:100%;accent-color:var(--a)}`,
        js: `(function(){
  var input=document.querySelector('.ss-input'),bars=[].slice.call(document.querySelectorAll('.ss-bars i')),label=document.querySelector('.ss-label');
  var WORDS=['No signal','Weak','Fair','Strong'];
  function sync(){
    var v=Number(input.value);
    bars.forEach(function(b,i){b.classList.toggle('is-on',i<v)});
    label.textContent=WORDS[v];
  }
  input.addEventListener('input',sync);sync();
})();`,
      };
    },
  },
  {
    id: 'b3-bootstrap-card',
    name: 'Bootstrap Card',
    family: 'frameworks',
    blurb: 'A Bootstrap 5 card rebuilt in plain CSS — same spacing rhythm, no framework.',
    tags: ['bootstrap', 'card', 'framework', 'grid'],
    height: 320,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Primary', type: 'color', value: '#0d6efd' }],
    build(p) {
      const a = color(p.accent, '#0d6efd');
      return {
        html: `<div class="bc" style="--a:${a}">
  <div class="bc-card">
    <div class="bc-head">Card header</div>
    <div class="bc-body">
      <h3>Bootstrap rhythm</h3>
      <p>0.375rem controls, 1rem gutters, 0.25rem radius. The proportions are the framework; nothing is loaded.</p>
      <button type="button" class="bc-btn">Primary</button>
      <button type="button" class="bc-btn bc-outline">Outline</button>
    </div>
    <div class="bc-foot">2 days ago</div>
  </div>
</div>`,
        css: `${stage('#f8f9fa', '#212529')}
.bc{width:min(100%,330px);font-size:16px}
.bc-card{background:#fff;border:1px solid rgba(0,0,0,.175);border-radius:.375rem;overflow:hidden}
.bc-head{padding:.5rem 1rem;background:rgba(0,0,0,.03);border-bottom:1px solid rgba(0,0,0,.175);font-size:.875rem}
.bc-body{padding:1rem}
.bc-body h3{margin:0 0 .5rem;font-size:1.25rem;font-weight:500}
.bc-body p{margin:0 0 1rem;font-size:.875rem;line-height:1.5;color:#6c757d}
.bc-btn{padding:.375rem .75rem;margin-right:.375rem;border-radius:.25rem;border:1px solid var(--a);background:var(--a);color:#fff;font-size:.875rem;cursor:pointer}
.bc-outline{background:transparent;color:var(--a)}
.bc-foot{padding:.5rem 1rem;border-top:1px solid rgba(0,0,0,.175);font-size:.75rem;color:#6c757d}`,
        js: '',
      };
    },
  },
  {
    id: 'b3-mui-chips',
    name: 'MUI Chip Row',
    family: 'frameworks',
    blurb: 'Material-style chips with delete affordances and an add chip that appends a new one.',
    tags: ['mui', 'material', 'chips', 'framework'],
    height: 260,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Primary', type: 'color', value: '#1976d2' }],
    build(p) {
      const a = color(p.accent, '#1976d2');
      return {
        html: `<div class="mc" style="--a:${a}">
  <div class="mc-row" aria-label="Tags">
    <span class="mc-chip">Design<button type="button" aria-label="Remove Design">✕</button></span>
    <span class="mc-chip">Motion<button type="button" aria-label="Remove Motion">✕</button></span>
    <span class="mc-chip mc-filled">Shipped</span>
    <button type="button" class="mc-add">+ Add</button>
  </div>
</div>`,
        css: `${stage('#fafafa', '#1c1b1f')}
.mc{width:min(100%,340px)}
.mc-row{display:flex;flex-wrap:wrap;gap:8px}
.mc-chip{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 6px 0 12px;border-radius:16px;border:1px solid rgba(0,0,0,.23);background:#fff;font-size:13px;color:rgba(0,0,0,.87)}
.mc-chip.mc-filled{background:color-mix(in srgb,var(--a) 12%,#fff);border-color:transparent;color:var(--a);padding:0 12px;font-weight:500}
.mc-chip button{border:0;background:none;width:18px;height:18px;border-radius:50%;font-size:9px;color:rgba(0,0,0,.54);cursor:pointer}
.mc-chip button:hover{background:rgba(0,0,0,.08)}
.mc-add{height:32px;padding:0 14px;border-radius:16px;border:1px dashed rgba(0,0,0,.3);background:none;font-size:13px;color:rgba(0,0,0,.6);cursor:pointer}
.mc-add:hover{border-color:var(--a);color:var(--a)}`,
        js: `(function(){
  var row=document.querySelector('.mc-row'),add=row.querySelector('.mc-add'),n=0;
  row.addEventListener('click',function(e){var b=e.target.closest('.mc-chip button');if(b)b.parentElement.remove()});
  add.addEventListener('click',function(){
    var chip=document.createElement('span');chip.className='mc-chip';
    chip.innerHTML='Tag '+(++n)+'<button type="button" aria-label="Remove">✕</button>';
    row.insertBefore(chip,add);
  });
})();`,
      };
    },
  },
  {
    id: 'b3-daisy-alert',
    name: 'daisyUI Alert',
    family: 'frameworks',
    blurb: 'A daisyUI-shaped alert stack where each alert can be dismissed and the stack collapses.',
    tags: ['daisyui', 'alert', 'framework', 'notice'],
    height: 300,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Info', type: 'color', value: '#3abff8' }],
    build(p) {
      const a = color(p.accent, '#3abff8');
      return {
        html: `<div class="da" style="--a:${a}">
  <div class="da-alert da-info"><span aria-hidden="true">ℹ</span><div><b>New kit</b><p>Material Web is in the studio.</p></div><button type="button" aria-label="Dismiss">✕</button></div>
  <div class="da-alert da-success"><span aria-hidden="true">✓</span><div><b>Saved</b><p>Your page is published.</p></div><button type="button" aria-label="Dismiss">✕</button></div>
  <button type="button" class="da-reset">Reset alerts</button>
</div>`,
        css: `${stage('#f2f0ea', '#1f2937')}
.da{width:min(100%,360px);display:flex;flex-direction:column;gap:8px}
.da-alert{display:flex;align-items:flex-start;gap:10px;padding:12px 14px;border-radius:12px;background:color-mix(in srgb,var(--a) 14%,#fff);color:#0f172a;transition:.22s}
.da-success{background:color-mix(in srgb,#36d399 16%,#fff)}
.da-alert>span{font-size:13px;opacity:.7;margin-top:1px}
.da-alert b{display:block;font-size:12.5px}
.da-alert p{margin:1px 0 0;font-size:11.5px;opacity:.7}
.da-alert button{margin-left:auto;border:0;background:none;cursor:pointer;color:inherit;opacity:.5;font-size:11px}
.da-alert.is-gone{opacity:0;transform:translateX(10px);pointer-events:none}
.da-reset{align-self:flex-start;padding:5px 12px;border-radius:99px;border:1px solid rgba(31,41,55,.18);background:none;font:11px 'Instrument Sans',sans-serif;color:rgba(31,41,55,.6);cursor:pointer}`,
        js: `(function(){
  var alerts=[].slice.call(document.querySelectorAll('.da-alert'));
  alerts.forEach(function(al){
    al.querySelector('button').addEventListener('click',function(){al.classList.add('is-gone')});
  });
  document.querySelector('.da-reset').addEventListener('click',function(){
    alerts.forEach(function(al){al.classList.remove('is-gone')});
  });
})();`,
      };
    },
  },
  {
    id: 'b3-shadcn-tabs',
    name: 'shadcn Tabs',
    family: 'frameworks',
    blurb: 'shadcn-style underline tabs with keyboard arrow support and a per-tab panel.',
    tags: ['shadcn', 'tabs', 'framework', 'radix'],
    height: 280,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#18181b' }],
    build(p) {
      const a = color(p.accent, '#18181b');
      return {
        html: `<div class="st" style="--a:${a}">
  <div class="st-list" role="tablist">
    <button role="tab" aria-selected="true" type="button">Account</button>
    <button role="tab" aria-selected="false" type="button">Password</button>
    <button role="tab" aria-selected="false" type="button">Billing</button>
  </div>
  <div class="st-panel" role="tabpanel"></div>
</div>`,
        css: `${stage('#ffffff', '#09090b')}
.st{width:min(100%,340px)}
.st-list{display:flex;gap:2px;border-bottom:1px solid #e4e4e7}
.st-list button{position:relative;padding:9px 12px;border:0;background:none;font:500 13px 'Instrument Sans',sans-serif;color:#71717a;cursor:pointer;border-radius:6px 6px 0 0;transition:.15s}
.st-list button:hover{background:#f4f4f5;color:#18181b}
.st-list button[aria-selected="true"]{color:#09090b}
.st-list button[aria-selected="true"]::after{content:'';position:absolute;left:0;right:0;bottom:-1px;height:2px;background:var(--a);border-radius:2px}
.st-panel{padding:14px 2px;font-size:12.5px;line-height:1.6;color:#52525b;min-height:64px}`,
        js: `(function(){
  var tabs=[].slice.call(document.querySelectorAll('.st-list button')),panel=document.querySelector('.st-panel');
  var COPY=['Account — name, email and workspace defaults.','Password — rotate keys, enable passkeys, revoke sessions.','Billing — invoices, seats and the current plan.'];
  function select(i){
    tabs.forEach(function(t,j){t.setAttribute('aria-selected',String(i===j));t.tabIndex=i===j?0:-1});
    panel.textContent=COPY[i];tabs[i].focus();
  }
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){select(i)});
    t.addEventListener('keydown',function(e){
      if(e.key==='ArrowRight'){e.preventDefault();select((i+1)%tabs.length)}
      if(e.key==='ArrowLeft'){e.preventDefault();select((i-1+tabs.length)%tabs.length)}
    });
  });
  panel.textContent=COPY[0];
})();`,
      };
    },
  },
];
