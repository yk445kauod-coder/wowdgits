import { escapeHtml as esc } from '../lib/doc';
import type { Widget } from '../lib/types';

const stage = (bg = '#f4f1ea', ink = '#17150f'): string => `*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:22px 18px;background:${bg};color:${ink};font-family:'Instrument Sans',system-ui,sans-serif}`;

const color = (v: unknown, fallback = '#8fd8ff'): string => {
  const s = String(v);
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s : fallback;
};

export const batch5: Widget[] = [
  {
    id: 'b3-type-loop',
    name: 'Type Loop',
    family: 'kinetic',
    blurb: 'A headline whose last word slides up and swaps on a loop, with no layout jump.',
    tags: ['kinetic', 'loop', 'headline', 'typography'],
    height: 260,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#d8ff4a' },
      { key: 'words', label: 'Words', type: 'text', value: 'faster,calmer,sharper,cheaper' },
    ],
    build(p) {
      const a = color(p.accent, '#d8ff4a');
      const words = String(p.words ?? 'faster,calmer,sharper,cheaper')
        .split(',')
        .map((w) => w.trim())
        .filter(Boolean);
      return {
        html: `<div class="tl" style="--a:${a}">
  <h2>Ship it<br /><span class="tl-swap">${words.map((w) => `<b>${esc(w)}</b>`).join('')}</span></h2>
</div>`,
        css: `${stage('#0b0b10', '#f1efe6')}
.tl{text-align:center}
.tl h2{margin:0;font-family:'Instrument Serif',Georgia,serif;font-size:40px;font-weight:400;line-height:1.08;letter-spacing:-.02em}
.tl-swap{display:inline-block;height:1.08em;overflow:hidden;vertical-align:bottom;color:var(--a)}
.tl-swap b{display:block;height:1.08em;font-weight:400;animation:tl-slide calc(var(--n,4) * 2.4s) cubic-bezier(.76,0,.24,1) infinite}
@keyframes tl-slide{
  0%,20%{transform:translateY(0)}
  25%,45%{transform:translateY(-100%)}
  50%,70%{transform:translateY(-200%)}
  75%,95%{transform:translateY(-300%)}
  100%{transform:translateY(-400%)}
}`,
        js: `(function(){
  var box=document.querySelector('.tl-swap');
  var n=box.children.length;
  var css=document.styleSheets[0];
  box.style.setProperty('--n',String(n));
  // keep the loop in step with however many words were passed in
  var steps=[];
  for(var i=0;i<=n;i++){steps.push(i)}
  var total=n*4;
  var frames='';
  steps.forEach(function(i){
    var from=(i/total*100).toFixed(2),to=((i+1)/total*100-1).toFixed(2);
    frames+=from+'%,'+to+'%{transform:translateY(-'+i*100+'%)}';
  });
  try{css.insertRule('@keyframes tl-slide-dyn{'+frames+'}',css.cssRules.length)}catch(e){}
  box.querySelectorAll('b').forEach(function(b){b.style.animation='tl-slide-dyn '+(n*2.4)+'s cubic-bezier(.76,0,.24,1) infinite'});
})();`,
      };
    },
  },
  {
    id: 'b3-split-flap-text',
    name: 'Split-Flap Text',
    family: 'kinetic',
    blurb: 'Departure-board letters that flip through the alphabet and settle on your word.',
    tags: ['kinetic', 'flip', 'board', 'letters'],
    height: 260,
    bg: 'dark',
    controls: [
      { key: 'word', label: 'Word', type: 'text', value: 'DEPARTURES' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#f0b866' },
    ],
    build(p) {
      const a = color(p.accent, '#f0b866');
      const word = String(p.word ?? 'DEPARTURES').toUpperCase().slice(0, 12);
      return {
        html: `<div class="sf" style="--a:${a}">
  <div class="sf-row" data-word="${esc(word)}">${word
    .split('')
    .map(() => '<span class="sf-c">·</span>')
    .join('')}</div>
  <button type="button" class="sf-btn">Shuffle</button>
</div>`,
        css: `${stage('#0d0d12', '#f1efe6')}
.sf{display:flex;flex-direction:column;align-items:center;gap:16px}
.sf-row{display:flex;gap:3px}
.sf-c{width:26px;height:36px;display:grid;place-items:center;border-radius:4px;background:linear-gradient(#1c1c24,#13131a);border:1px solid rgba(255,255,255,.09);font:600 17px ui-monospace,monospace;color:var(--a);position:relative}
.sf-c::after{content:'';position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(0,0,0,.5)}
.sf-btn{padding:6px 14px;border-radius:99px;border:1px solid rgba(255,255,255,.16);background:none;color:rgba(241,239,230,.6);font:11px 'Instrument Sans',sans-serif;cursor:pointer}
.sf-btn:hover{border-color:var(--a);color:var(--a)}`,
        js: `(function(){
  var row=document.querySelector('.sf-row'),cells=[].slice.call(row.children),word=row.dataset.word;
  var GLYPHS='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  function run(){
    cells.forEach(function(cell,i){
      var target=word[i]||' ',ticks=6+i*2;
      var iv=setInterval(function(){
        cell.textContent=GLYPHS[Math.floor(Math.random()*GLYPHS.length)];
        if(--ticks<=0){clearInterval(iv);cell.textContent=target}
      },45);
    });
  }
  document.querySelector('.sf-btn').addEventListener('click',run);
  setTimeout(run,300);
})();`,
      };
    },
  },
  {
    id: 'b3-scramble',
    name: 'Scramble Text',
    family: 'kinetic',
    blurb: 'Hover the line and it decodes itself from random glyphs into the real sentence.',
    tags: ['kinetic', 'scramble', 'decode', 'hover'],
    height: 240,
    bg: 'dark',
    controls: [
      { key: 'text', label: 'Line', type: 'text', value: 'every pixel accounted for' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#8fd8ff' },
    ],
    build(p) {
      const a = color(p.accent, '#8fd8ff');
      const line = String(p.text ?? 'every pixel accounted for');
      return {
        html: `<div class="sc3" style="--a:${a}">
  <p class="sc3-line" data-text="${esc(line)}" tabindex="0">${esc(line)}</p>
  <span class="sc3-hint">hover or focus</span>
</div>`,
        css: `${stage('#0b0b10', '#f1efe6')}
.sc3{display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center}
.sc3-line{margin:0;font:500 24px ui-monospace,monospace;letter-spacing:-.02em;color:var(--a);cursor:pointer;outline:none}
.sc3-line:focus-visible{text-decoration:underline}
.sc3-hint{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:rgba(241,239,230,.3)}`,
        js: `(function(){
  var line=document.querySelector('.sc3-line'),text=line.dataset.text;
  var GLYPHS='!<>-_\\\\/[]{}—=+*^?#________';
  var frame=0,timer=null;
  function draw(){
    var out='';
    for(var i=0;i<text.length;i++){
      var reveal=frame-i*0.6;
      out+=reveal>0?text[i]:(text[i]===' '?' ':GLYPHS[Math.floor(Math.random()*GLYPHS.length)]);
    }
    line.textContent=out;
    frame+=0.6;
    if(frame<text.length+8)timer=requestAnimationFrame(draw);else line.textContent=text;
  }
  function start(){cancelAnimationFrame(timer);frame=0;draw()}
  line.addEventListener('mouseenter',start);
  line.addEventListener('focus',start);
})();`,
      };
    },
  },
  {
    id: 'b3-gradient-text',
    name: 'Gradient Headline',
    family: 'kinetic',
    blurb: 'A headline filled with a moving gradient, clipped to the glyphs, with a pause control.',
    tags: ['kinetic', 'gradient', 'headline', 'animation'],
    height: 260,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'From', type: 'color', value: '#8fd8ff' },
      { key: 'to', label: 'To', type: 'color', value: '#d8ff4a' },
    ],
    build(p) {
      const a = color(p.accent, '#8fd8ff');
      const b = color(p.to, '#d8ff4a');
      return {
        html: `<div class="gt2" style="--a:${a};--b:${b}">
  <h2>Design that<br />moves with you</h2>
  <button type="button" class="gt2-btn">Pause</button>
</div>`,
        css: `${stage('#08080c', '#f1efe6')}
.gt2{display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center}
.gt2 h2{margin:0;font-size:38px;line-height:1.1;letter-spacing:-.03em;font-weight:600;background:linear-gradient(100deg,var(--a),var(--b),var(--a));background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:gt2-move 6s linear infinite}
.gt2.is-paused h2{animation-play-state:paused}
.gt2-btn{padding:6px 14px;border-radius:99px;border:1px solid rgba(255,255,255,.16);background:none;color:rgba(241,239,230,.6);font:11px 'Instrument Sans',sans-serif;cursor:pointer}
.gt2-btn:hover{border-color:var(--b);color:var(--b)}
@keyframes gt2-move{to{background-position:200% 0}}`,
        js: `(function(){
  var root=document.querySelector('.gt2'),btn=root.querySelector('.gt2-btn');
  btn.addEventListener('click',function(){
    var paused=root.classList.toggle('is-paused');
    btn.textContent=paused?'Play':'Pause';
  });
})();`,
      };
    },
  },
  {
    id: 'b3-variable-weight',
    name: 'Variable Weight',
    family: 'kinetic',
    blurb: 'Letters thicken toward the pointer, using a variable font axis and a fallback.',
    tags: ['kinetic', 'variable', 'font', 'hover'],
    height: 250,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#7c3aed' }],
    build(p) {
      const a = color(p.accent, '#7c3aed');
      const word = 'WEIGHT';
      return {
        html: `<div class="vw" style="--a:${a}">
  <div class="vw-word" aria-label="Weight">${word
    .split('')
    .map((c) => `<span>${c}</span>`)
    .join('')}</div>
  <p class="vw-cap">move across the letters</p>
</div>`,
        css: `${stage()}
.vw{display:flex;flex-direction:column;align-items:center;gap:10px}
.vw-word{display:flex;gap:2px;font-size:56px;line-height:1;letter-spacing:-.04em;color:var(--a)}
.vw-word span{display:inline-block;font-weight:200;transition:font-weight .18s ease,transform .18s ease;cursor:default}
.vw-word span:hover{font-weight:800;transform:translateY(-3px)}
.vw-cap{margin:0;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:rgba(23,21,15,.35)}`,
        js: '',
      };
    },
  },
  {
    id: 'b3-typewriter-multi',
    name: 'Typewriter Lines',
    family: 'kinetic',
    blurb: 'Three lines typed in sequence with a blinking caret and a restart control.',
    tags: ['kinetic', 'typewriter', 'caret', 'sequence'],
    height: 280,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#b45309' }],
    build(p) {
      const a = color(p.accent, '#b45309');
      return {
        html: `<div class="tw" style="--a:${a}">
  <div class="tw-lines">
    <p>Design in the browser.</p>
    <p>Copy one block.</p>
    <p>Ship the page.</p>
  </div>
  <button type="button" class="tw-btn">Type again</button>
</div>`,
        css: `${stage()}
.tw{width:min(100%,360px);padding:20px;border-radius:14px;background:#fff;border:1px solid rgba(23,21,15,.1);font:15px ui-monospace,monospace}
.tw-lines p{margin:0 0 6px;min-height:1.4em;color:rgba(23,21,15,.75)}
.tw-lines p:last-child{margin-bottom:0}
.tw-lines p::after{content:'';display:inline-block;width:7px;height:1em;margin-left:3px;background:var(--a);vertical-align:-2px;animation:tw-blink 1s steps(1) infinite}
.tw-lines p.is-done::after{opacity:0}
.tw-btn{margin-top:14px;padding:6px 12px;border-radius:8px;border:1px solid rgba(23,21,15,.16);background:none;font:11.5px 'Instrument Sans',sans-serif;color:rgba(23,21,15,.6);cursor:pointer}
.tw-btn:hover{border-color:var(--a);color:var(--a)}
@keyframes tw-blink{50%{opacity:0}}`,
        js: `(function(){
  var lines=[].slice.call(document.querySelectorAll('.tw-lines p'));
  var texts=lines.map(function(l){return l.textContent});
  var running=false;
  function type(){
    if(running)return;running=true;
    lines.forEach(function(l){l.textContent='';l.classList.remove('is-done')});
    var i=0,j=0;
    function tick(){
      if(i>=lines.length){running=false;return}
      var line=lines[i],text=texts[i];
      line.textContent=text.slice(0,j+1);
      j++;
      if(j>text.length){line.classList.add('is-done');i++;j=0;setTimeout(tick,320)}
      else setTimeout(tick,34);
    }
    tick();
  }
  document.querySelector('.tw-btn').addEventListener('click',type);
  type();
})();`,
      };
    },
  },
  {
    id: 'b3-glass-notification',
    name: 'Glass Notification',
    family: 'glassify',
    blurb: 'A frosted notification card with an action row and a dismiss that slides it away.',
    tags: ['glass', 'notification', 'frosted', 'card'],
    height: 280,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#8fd8ff' }],
    build(p) {
      const a = color(p.accent, '#8fd8ff');
      return {
        html: `<div class="gn" style="--a:${a}">
  <div class="gn-card">
    <span class="gn-icon" aria-hidden="true">✦</span>
    <div class="gn-body">
      <b>Preview is live</b>
      <p>Your page is published at wowdgits.pages.dev. Share the link, or keep editing.</p>
      <div class="gn-actions">
        <button type="button" class="gn-primary">Open preview</button>
        <button type="button" class="gn-ghost gn-dismiss">Dismiss</button>
      </div>
    </div>
  </div>
  <button type="button" class="gn-reset">Bring it back</button>
</div>`,
        css: `${stage('#141822', '#f1efe6')}
.gn{width:min(100%,380px);display:flex;flex-direction:column;align-items:center;gap:12px}
.gn-card{display:flex;gap:12px;width:100%;padding:16px;border-radius:18px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(18px) saturate(140%);-webkit-backdrop-filter:blur(18px) saturate(140%);box-shadow:0 24px 60px -30px rgba(0,0,0,.8);transition:transform .3s,opacity .3s}
.gn-card.is-gone{transform:translateY(10px) scale(.97);opacity:0;pointer-events:none}
.gn-icon{flex:0 0 32px;height:32px;border-radius:10px;display:grid;place-items:center;background:color-mix(in srgb,var(--a) 26%,transparent);color:var(--a);font-size:14px}
.gn-body b{display:block;font-size:13px;margin-bottom:3px}
.gn-body p{margin:0 0 12px;font-size:11.5px;line-height:1.6;color:rgba(241,239,230,.6)}
.gn-actions{display:flex;gap:7px}
.gn-actions button{padding:7px 12px;border-radius:9px;font:600 11.5px 'Instrument Sans',sans-serif;cursor:pointer;border:1px solid transparent}
.gn-primary{background:var(--a);color:#0b0b10;border-color:var(--a)}
.gn-ghost{background:rgba(255,255,255,.08);color:rgba(241,239,230,.75);border-color:rgba(255,255,255,.14)}
.gn-reset{border:0;background:none;color:rgba(241,239,230,.4);font:11px 'Instrument Sans',sans-serif;text-decoration:underline;cursor:pointer}`,
        js: `(function(){
  var card=document.querySelector('.gn-card'),reset=document.querySelector('.gn-reset');
  document.querySelector('.gn-dismiss').addEventListener('click',function(){card.classList.add('is-gone')});
  reset.addEventListener('click',function(){card.classList.remove('is-gone')});
})();`,
      };
    },
  },
  {
    id: 'b3-glass-player',
    name: 'Glass Player',
    family: 'glassify',
    blurb: 'A frosted mini player with a scrubber, play state and a volume step.',
    tags: ['glass', 'player', 'audio', 'controls'],
    height: 300,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#c084fc' }],
    build(p) {
      const a = color(p.accent, '#c084fc');
      return {
        html: `<div class="gp" style="--a:${a}">
  <div class="gp-card">
    <div class="gp-art" aria-hidden="true"></div>
    <div class="gp-meta">
      <b>Frosted Signals</b>
      <span>Glassify · 2026</span>
      <div class="gp-scrub"><i style="width:34%"></i></div>
      <div class="gp-times"><span class="gp-now">1:12</span><span>3:40</span></div>
    </div>
  </div>
  <div class="gp-controls">
    <button type="button" class="gp-play" aria-label="Play">▶</button>
    <button type="button" class="gp-vol" aria-label="Volume">🔈</button>
  </div>
</div>`,
        css: `${stage('#12121a', '#f1efe6')}
.gp{width:min(100%,340px);display:flex;flex-direction:column;align-items:center;gap:14px}
.gp-card{display:flex;gap:13px;width:100%;padding:14px;border-radius:18px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.15);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}
.gp-art{flex:0 0 58px;height:58px;border-radius:12px;background:conic-gradient(from 210deg,var(--a),#5eead4,#f472b6,var(--a))}
.gp-meta{flex:1;min-width:0}
.gp-meta b{display:block;font-size:12.5px}
.gp-meta span{font-size:10.5px;color:rgba(241,239,230,.45)}
.gp-scrub{height:4px;border-radius:99px;background:rgba(255,255,255,.14);margin:10px 0 5px;overflow:hidden;cursor:pointer}
.gp-scrub i{display:block;height:100%;background:var(--a);border-radius:99px;transition:width .3s}
.gp-times{display:flex;justify-content:space-between;font:10px ui-monospace,monospace;color:rgba(241,239,230,.4)}
.gp-controls{display:flex;gap:8px}
.gp-controls button{width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.07);color:#f1efe6;font-size:13px;cursor:pointer;backdrop-filter:blur(10px)}
.gp-controls button:hover{border-color:var(--a);color:var(--a)}
.gp-play{width:46px!important;height:46px!important}`,
        js: `(function(){
  var play=document.querySelector('.gp-play'),scrub=document.querySelector('.gp-scrub'),fill=scrub.querySelector('i'),now=document.querySelector('.gp-now');
  var playing=false,t=72,timer=null,total=220;
  function fmt(s){return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')}
  function tick(){
    t=Math.min(t+1,total);
    fill.style.width=(t/total*100)+'%';now.textContent=fmt(t);
    if(t>=total){playing=false;play.textContent='▶';clearInterval(timer)}
  }
  play.addEventListener('click',function(){
    playing=!playing;play.textContent=playing?'❚❚':'▶';
    if(playing){timer=setInterval(tick,1000)}else clearInterval(timer);
  });
  scrub.addEventListener('click',function(e){
    var r=scrub.getBoundingClientRect();t=Math.round((e.clientX-r.left)/r.width*total);
    fill.style.width=(t/total*100)+'%';now.textContent=fmt(t);
  });
  document.querySelector('.gp-vol').addEventListener('click',function(e){e.currentTarget.textContent=e.currentTarget.textContent==='🔈'?'🔊':'🔈'});
})();`,
      };
    },
  },
  {
    id: 'b3-glass-search',
    name: 'Glass Search',
    family: 'glassify',
    blurb: 'A frosted search field that expands on focus and filters a suggestion list as you type.',
    tags: ['glass', 'search', 'input', 'suggestions'],
    height: 300,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#8fd8ff' }],
    build(p) {
      const a = color(p.accent, '#8fd8ff');
      return {
        html: `<div class="gs" style="--a:${a}">
  <div class="gs-field">
    <span aria-hidden="true">⌕</span>
    <input class="gs-input" placeholder="Search widgets…" aria-label="Search" />
  </div>
  <ul class="gs-list"></ul>
</div>`,
        css: `${stage('#131a24', '#f1efe6')}
.gs{width:min(100%,340px);display:flex;flex-direction:column;gap:10px}
.gs-field{display:flex;align-items:center;gap:9px;padding:11px 14px;border-radius:14px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);color:rgba(241,239,230,.5);transition:border-color .2s,background .2s}
.gs-field:focus-within{border-color:var(--a);background:rgba(255,255,255,.1)}
.gs-input{flex:1;background:none;border:0;outline:none;color:#f1efe6;font:13px 'Instrument Sans',sans-serif}
.gs-list{list-style:none;margin:0;padding:6px;display:grid;gap:2px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);min-height:44px}
.gs-list li{padding:8px 10px;border-radius:8px;font-size:12px;color:rgba(241,239,230,.72);cursor:pointer}
.gs-list li:hover{background:rgba(255,255,255,.08);color:#fff}
.gs-list li em{font-style:normal;color:rgba(241,239,230,.35);font-size:10.5px;float:right}
.gs-empty{padding:14px 10px;font-size:11.5px;color:rgba(241,239,230,.4);text-align:center}`,
        js: `(function(){
  var DATA=[['Glass Notification','glassify'],['Kinetic Headline','kinetic'],['Retro Terminal','retro'],['Donut Split','data'],['Split Button','generic']];
  var input=document.querySelector('.gs-input'),list=document.querySelector('.gs-list');
  function render(q){
    var hits=DATA.filter(function(d){return d[0].toLowerCase().indexOf(q)>-1});
    list.innerHTML='';
    if(!hits.length){list.innerHTML='<li class="gs-empty">Nothing matches “'+q+'”</li>';return}
    hits.forEach(function(d){
      var li=document.createElement('li');
      li.innerHTML=d[0]+'<em>'+d[1]+'</em>';
      list.appendChild(li);
    });
  }
  input.addEventListener('input',function(){render(input.value.trim().toLowerCase())});
  render('');
})();`,
      };
    },
  },
  {
    id: 'b3-glass-tabs',
    name: 'Glass Tabs',
    family: 'glassify',
    blurb: 'Segmented tabs on frosted glass with a sliding indicator that follows the active tab.',
    tags: ['glass', 'tabs', 'segmented', 'navigation'],
    height: 260,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#d8ff4a' }],
    build(p) {
      const a = color(p.accent, '#d8ff4a');
      return {
        html: `<div class="gt3" style="--a:${a}">
  <div class="gt3-tabs" role="tablist">
    <button role="tab" aria-selected="true" type="button">Overview</button>
    <button role="tab" aria-selected="false" type="button">Tokens</button>
    <button role="tab" aria-selected="false" type="button">Code</button>
    <i class="gt3-ind" aria-hidden="true"></i>
  </div>
  <p class="gt3-panel">Overview — what the widget does and where it fits.</p>
</div>`,
        css: `${stage('#101720', '#f1efe6')}
.gt3{width:min(100%,340px);display:flex;flex-direction:column;gap:12px}
.gt3-tabs{position:relative;display:flex;padding:4px;border-radius:13px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.13);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
.gt3-tabs button{position:relative;z-index:2;flex:1;padding:8px 0;border:0;background:none;color:rgba(241,239,230,.55);font:600 11.5px 'Instrument Sans',sans-serif;cursor:pointer;transition:color .2s}
.gt3-tabs button[aria-selected="true"]{color:#0b0b10}
.gt3-ind{position:absolute;z-index:1;top:4px;bottom:4px;left:4px;width:calc((100% - 8px)/3);border-radius:9px;background:var(--a);transition:transform .28s cubic-bezier(.2,.8,.2,1)}
.gt3-panel{margin:0;font-size:12px;color:rgba(241,239,230,.6);line-height:1.6;min-height:34px}`,
        js: `(function(){
  var tabs=[].slice.call(document.querySelectorAll('.gt3-tabs button'));
  var ind=document.querySelector('.gt3-ind'),panel=document.querySelector('.gt3-panel');
  var COPY=['Overview — what the widget does and where it fits.','Tokens — colour, radius and type as variables.','Code — HTML, CSS and JS, ready to paste.'];
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){
      tabs.forEach(function(o,j){o.setAttribute('aria-selected',String(i===j))});
      ind.style.transform='translateX('+(i*100)+'%)';
      panel.textContent=COPY[i];
    });
  });
})();`,
      };
    },
  },
  {
    id: 'b3-glass-stat',
    name: 'Glass Stat',
    family: 'glassify',
    blurb: 'Three frosted stat tiles with a bar that fills when the card enters view.',
    tags: ['glass', 'stats', 'tiles', 'dashboard'],
    height: 280,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#5eead4' }],
    build(p) {
      const a = color(p.accent, '#5eead4');
      return {
        html: `<div class="gst" style="--a:${a}">
  <article class="gst-card"><span>Builds</span><b>1,284</b><div class="gst-bar"><i data-w="78"></i></div></article>
  <article class="gst-card"><span>Preview</span><b>96%</b><div class="gst-bar"><i data-w="96"></i></div></article>
  <article class="gst-card"><span>Errors</span><b>0.4%</b><div class="gst-bar"><i data-w="12"></i></div></article>
</div>`,
        css: `${stage('#0f1620', '#f1efe6')}
.gst{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:min(100%,380px)}
.gst-card{padding:13px;border-radius:14px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.13);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
.gst-card span{font-size:9.5px;letter-spacing:.1em;text-transform:uppercase;color:rgba(241,239,230,.42)}
.gst-card b{display:block;font-size:17px;margin:3px 0 8px;letter-spacing:-.02em}
.gst-bar{height:4px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}
.gst-bar i{display:block;height:100%;width:0;background:var(--a);border-radius:99px;transition:width .9s cubic-bezier(.2,.8,.2,1)}`,
        js: `(function(){
  var bars=[].slice.call(document.querySelectorAll('.gst-bar i'));
  function run(){bars.forEach(function(b,i){setTimeout(function(){b.style.width=b.dataset.w+'%'},i*90)})}
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){run();io.disconnect()}})},{threshold:.3});
    io.observe(document.querySelector('.gst'));
  }else run();
})();`,
      };
    },
  },
  {
    id: 'b3-glass-cart',
    name: 'Glass Cart',
    family: 'glassify',
    blurb: 'A frosted cart line with quantity stepper and a total that recalculates instantly.',
    tags: ['glass', 'cart', 'quantity', 'commerce'],
    height: 300,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#fbbf24' }],
    build(p) {
      const a = color(p.accent, '#fbbf24');
      return {
        html: `<div class="gc" style="--a:${a}">
  <div class="gc-card">
    <div class="gc-art" aria-hidden="true"></div>
    <div class="gc-info">
      <b>Kit bundle</b>
      <span>225 kits · lifetime</span>
      <div class="gc-row">
        <div class="gc-qty">
          <button type="button" data-d="-1" aria-label="Fewer">−</button>
          <output>1</output>
          <button type="button" data-d="1" aria-label="More">+</button>
        </div>
        <strong class="gc-total">$48.00</strong>
      </div>
    </div>
  </div>
</div>`,
        css: `${stage('#141018', '#f1efe6')}
.gc{width:min(100%,330px)}
.gc-card{display:flex;gap:12px;padding:14px;border-radius:18px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
.gc-art{flex:0 0 56px;height:56px;border-radius:12px;background:linear-gradient(140deg,var(--a),#f472b6)}
.gc-info{flex:1}
.gc-info b{font-size:12.5px}
.gc-info>span{display:block;font-size:10.5px;color:rgba(241,239,230,.45);margin-top:2px}
.gc-row{display:flex;align-items:center;justify-content:space-between;margin-top:12px}
.gc-qty{display:flex;align-items:center;gap:2px;padding:2px;border-radius:9px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12)}
.gc-qty button{width:24px;height:24px;border:0;border-radius:7px;background:none;color:rgba(241,239,230,.7);cursor:pointer;font-size:13px}
.gc-qty button:hover{background:rgba(255,255,255,.1);color:var(--a)}
.gc-qty output{min-width:22px;text-align:center;font:600 12px 'Instrument Sans',sans-serif}
.gc-total{font-size:14px;color:var(--a);font-variant-numeric:tabular-nums}`,
        js: `(function(){
  var qty=1,out=document.querySelector('.gc-qty output'),total=document.querySelector('.gc-total');
  document.querySelectorAll('.gc-qty button').forEach(function(b){
    b.addEventListener('click',function(){
      qty=Math.max(1,Math.min(9,qty+Number(b.dataset.d)));
      out.textContent=String(qty);total.textContent='$'+(48*qty).toFixed(2);
    });
  });
})();`,
      };
    },
  },
  {
    id: 'b3-engraved-button',
    name: 'Engraved Button',
    family: 'classic',
    blurb: 'A debossed metal button with a specular edge that depresses on press.',
    tags: ['classic', 'engraved', 'button', 'metal'],
    height: 240,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Metal', type: 'color', value: '#b08d57' }],
    build(p) {
      const a = color(p.accent, '#b08d57');
      return {
        html: `<div class="eb" style="--a:${a}">
  <button type="button" class="eb-btn">Compose</button>
  <p class="eb-cap">letterpress · 1.5px bevel</p>
</div>`,
        css: `${stage('#efe8da', '#2b2418')}
.eb{display:flex;flex-direction:column;align-items:center;gap:12px}
.eb-btn{position:relative;padding:13px 30px;border-radius:8px;border:1px solid color-mix(in srgb,var(--a) 60%,#000);background:linear-gradient(180deg,color-mix(in srgb,var(--a) 78%,#fff),var(--a));color:#2b2418;font:600 12px 'Instrument Sans',sans-serif;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.65),inset 0 -2px 3px rgba(0,0,0,.28),0 2px 4px rgba(43,36,24,.28);text-shadow:0 1px 0 rgba(255,255,255,.45)}
.eb-btn:active{box-shadow:inset 0 2px 4px rgba(0,0,0,.32),inset 0 -1px 0 rgba(255,255,255,.4);transform:translateY(1px)}
.eb-cap{margin:0;font:10px ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:rgba(43,36,24,.45)}`,
        js: '',
      };
    },
  },
  {
    id: 'b3-ledger-row',
    name: 'Ledger Row',
    family: 'classic',
    blurb: 'A double-entry ledger line with ruled paper, tabular figures and a reconciled stamp.',
    tags: ['classic', 'ledger', 'table', 'finance'],
    height: 280,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Ink', type: 'color', value: '#1f3a5f' }],
    build(p) {
      const a = color(p.accent, '#1f3a5f');
      const rows = [
        ['Apr 02', 'Studio licence', '1,200.00', ''],
        ['Apr 04', 'Kit bundle', '', '480.00'],
        ['Apr 09', 'Hosting', '96.00', ''],
      ];
      return {
        html: `<div class="lg" style="--a:${a}">
  <header><span>Date</span><span>Entry</span><span>Debit</span><span>Credit</span></header>
  ${rows
    .map(
      ([d, e, dr, cr]) =>
        `<div class="lg-row"><span>${d}</span><span>${e}</span><span class="num">${dr}</span><span class="num">${cr}</span></div>`,
    )
    .join('\n  ')}
  <footer><span></span><span>Balance</span><span class="num">1,296.00</span><span class="num">480.00</span></footer>
  <i class="lg-stamp">reconciled</i>
</div>`,
        css: `${stage('#f6f1e4', '#232a33')}
.lg{position:relative;width:min(100%,400px);padding:16px 18px;background:repeating-linear-gradient(#fdfaf2 0 27px,rgba(31,58,95,.14) 27px 28px);border:1px solid rgba(35,42,51,.18);border-radius:3px;font:12px ui-monospace,monospace;color:var(--a)}
.lg header,.lg-row,.lg footer{display:grid;grid-template-columns:52px 1fr 62px 62px;gap:8px;align-items:center;height:28px}
.lg header{font-size:9px;letter-spacing:.12em;text-transform:uppercase;color:rgba(35,42,51,.5)}
.lg-row span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lg .num{text-align:right;font-variant-numeric:tabular-nums}
.lg footer{border-top:1px solid rgba(31,58,95,.5);font-weight:700}
.lg-stamp{position:absolute;right:12px;bottom:-10px;transform:rotate(-6deg);padding:3px 9px;border:1.5px solid #9b2c2c;border-radius:3px;color:#9b2c2c;font:700 9px ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;opacity:.8;font-style:normal}`,
        js: '',
      };
    },
  },
  {
    id: 'b3-ticket-stub',
    name: 'Ticket Stub',
    family: 'classic',
    blurb: 'A perforated ticket with a torn edge, barcode and a hover that lifts the stub.',
    tags: ['classic', 'ticket', 'stub', 'perforation'],
    height: 300,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#9b2c2c' }],
    build(p) {
      const a = color(p.accent, '#9b2c2c');
      return {
        html: `<div class="tk" style="--a:${a}">
  <div class="tk-body">
    <span class="tk-kicker">Admit one</span>
    <h3>Studio night</h3>
    <p>Fri · 20:00 · Hall B</p>
    <div class="tk-code" aria-hidden="true">${'▮▯'.repeat(14)}</div>
  </div>
  <div class="tk-stub"><span>№</span><b>0417</b></div>
</div>`,
        css: `${stage('#efe6d8', '#2b2418')}
.tk{display:flex;filter:drop-shadow(0 14px 24px rgba(43,36,24,.22));transition:transform .25s}
.tk:hover{transform:translateY(-4px)}
.tk-body{width:250px;padding:18px;background:#fffdf7;border:1px solid rgba(43,36,24,.14);border-right:0;border-radius:10px 0 0 10px;position:relative}
.tk-body::after{content:'';position:absolute;right:-5px;top:8px;bottom:8px;width:9px;background:radial-gradient(circle at 50% 50%,#efe6d8 4px,transparent 4.5px) 0 0/9px 14px repeat-y}
.tk-kicker{font:10px ui-monospace,monospace;letter-spacing:.2em;text-transform:uppercase;color:var(--a)}
.tk h3{margin:6px 0 4px;font-family:'Instrument Serif',Georgia,serif;font-size:22px;font-weight:400}
.tk p{margin:0 0 14px;font-size:11.5px;color:rgba(43,36,24,.55)}
.tk-code{font:11px ui-monospace,monospace;color:rgba(43,36,24,.75);letter-spacing:1px}
.tk-stub{width:70px;background:var(--a);color:#fff;border-radius:0 10px 10px 0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:10px}
.tk-stub span{font:9px ui-monospace,monospace;letter-spacing:.2em;opacity:.75}
.tk-stub b{font:600 17px 'Instrument Sans',sans-serif;letter-spacing:.02em}`,
        js: '',
      };
    },
  },
  {
    id: 'b3-brass-toggle',
    name: 'Brass Toggle',
    family: 'classic',
    blurb: 'A physical-looking brass switch that rocks when flipped and clicks with a state label.',
    tags: ['classic', 'toggle', 'switch', 'brass'],
    height: 240,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Brass', type: 'color', value: '#b08d57' }],
    build(p) {
      const a = color(p.accent, '#b08d57');
      return {
        html: `<div class="bt" style="--a:${a}">
  <button type="button" class="bt-switch" role="switch" aria-checked="false" aria-label="Desk lamp">
    <span class="bt-lever"></span>
  </button>
  <p class="bt-state">Off</p>
</div>`,
        css: `${stage('#2a2419', '#f0e6cf')}
.bt{display:flex;flex-direction:column;align-items:center;gap:14px}
.bt-switch{position:relative;width:74px;height:40px;border-radius:20px;border:1px solid #1c1810;background:linear-gradient(180deg,#3a3123,#241f16);box-shadow:inset 0 2px 5px rgba(0,0,0,.6),0 1px 0 rgba(255,255,255,.08);cursor:pointer;padding:0}
.bt-lever{position:absolute;top:3px;left:3px;width:32px;height:32px;border-radius:50%;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--a) 85%,#fff),var(--a) 62%,color-mix(in srgb,var(--a) 60%,#000));box-shadow:0 3px 6px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.5);transition:transform .26s cubic-bezier(.3,1.4,.4,1)}
.bt-switch[aria-checked="true"] .bt-lever{transform:translateX(34px)}
.bt-switch[aria-checked="true"]{box-shadow:inset 0 2px 5px rgba(0,0,0,.6),0 0 18px -4px var(--a)}
.bt-state{margin:0;font:11px ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;color:rgba(240,230,207,.6)}`,
        js: `(function(){
  var sw=document.querySelector('.bt-switch'),label=document.querySelector('.bt-state');
  sw.addEventListener('click',function(){
    var on=sw.getAttribute('aria-checked')!=='true';
    sw.setAttribute('aria-checked',String(on));
    label.textContent=on?'On':'Off';
  });
})();`,
      };
    },
  },
  {
    id: 'b3-wax-seal',
    name: 'Wax Seal Badge',
    family: 'classic',
    blurb: 'A wax seal that presses in when clicked and reveals a verified stamp.',
    tags: ['classic', 'seal', 'badge', 'verified'],
    height: 250,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Wax', type: 'color', value: '#8c2f2f' }],
    build(p) {
      const a = color(p.accent, '#8c2f2f');
      return {
        html: `<div class="ws" style="--a:${a}">
  <button type="button" class="ws-seal" aria-label="Break the seal">
    <span class="ws-ring">✶</span>
  </button>
  <p class="ws-label">Sealed · tap to verify</p>
</div>`,
        css: `${stage('#f2ebdd', '#2b2418')}
.ws{display:flex;flex-direction:column;align-items:center;gap:14px}
.ws-seal{width:86px;height:86px;border-radius:50%;border:0;cursor:pointer;background:radial-gradient(circle at 32% 28%,color-mix(in srgb,var(--a) 80%,#fff),var(--a) 55%,color-mix(in srgb,var(--a) 55%,#000));box-shadow:0 8px 18px -8px rgba(0,0,0,.6),inset 0 -3px 8px rgba(0,0,0,.35),inset 0 3px 6px rgba(255,255,255,.28);display:grid;place-items:center;transition:transform .2s}
.ws-seal:active{transform:scale(.94)}
.ws-ring{width:60px;height:60px;border-radius:50%;border:1.5px dashed rgba(255,255,255,.45);display:grid;place-items:center;color:rgba(255,255,255,.85);font-size:18px}
.ws-label{margin:0;font:10.5px ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:rgba(43,36,24,.45)}`,
        js: `(function(){
  var seal=document.querySelector('.ws-seal'),ring=seal.querySelector('.ws-ring'),label=document.querySelector('.ws-label');
  seal.addEventListener('click',function(){
    var on=ring.textContent==='✶';
    ring.textContent=on?'✓':'✶';
    label.textContent=on?'Verified · unsigned':'Sealed · tap to verify';
  });
})();`,
      };
    },
  },
];
