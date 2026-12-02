import { escapeHtml as esc } from '../lib/doc';
import type { Widget } from '../lib/types';

const check = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;

export const glassify: Widget[] = [
  {
    id: 'glass-pricing',
    name: 'Frosted Pricing Card',
    family: 'glassify',
    blurb:
      'A pricing card floating on blurred colour. The billing toggle recalculates the number with a count animation.',
    tags: ['pricing', 'card', 'billing toggle', 'count-up'],
    height: 630,
    bg: 'dark',
    controls: [
      { key: 'plan', label: 'Plan name', type: 'text', value: 'Studio' },
      { key: 'price', label: 'Monthly price (USD)', type: 'range', value: 24, min: 9, max: 99, step: 1 },
      { key: 'accent', label: 'Accent', type: 'color', value: '#7dd3fc' },
      { key: 'cta', label: 'Button label', type: 'text', value: 'Start free trial' },
    ],
    build(p) {
      const accent = String(p.accent);
      const price = Number(p.price);
      const plan = esc(String(p.plan));
      const cta = esc(String(p.cta));
      return {
        html: `<div class="gpr">
  <span class="gpr-blob gpr-b1"></span><span class="gpr-blob gpr-b2"></span><span class="gpr-blob gpr-b3"></span>
  <div class="gpr-card">
    <div class="gpr-head">
      <span class="gpr-badge">Most popular</span>
      <h3 class="gpr-plan">${plan}</h3>
      <p class="gpr-sub">Everything you need to ship polished work.</p>
    </div>
    <div class="gpr-price">
      <span class="gpr-cur">$</span><span class="gpr-amt" data-amt>${price}</span><span class="gpr-per">/ month</span>
    </div>
    <div class="gpr-switch" role="group" aria-label="Billing period">
      <span class="gpr-thumb" data-thumb></span>
      <button type="button" class="is-on" data-bill="m">Monthly</button>
      <button type="button" data-bill="y">Yearly <em>−20%</em></button>
    </div>
    <ul class="gpr-list">
      <li>${check}<span>Unlimited projects</span></li>
      <li>${check}<span>Every widget, every update</span></li>
      <li>${check}<span>Source code &amp; embeds</span></li>
      <li>${check}<span>Priority support</span></li>
    </ul>
    <button type="button" class="gpr-cta">${cta}<span aria-hidden="true">→</span></button>
    <p class="gpr-note">Cancel anytime · No card required</p>
  </div>
</div>`,
        css: `.gpr{position:relative;width:min(100%,370px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif}
.gpr-blob{position:absolute;border-radius:50%;filter:blur(52px);z-index:-1;pointer-events:none}
.gpr-b1{width:230px;height:230px;left:-70px;top:-40px;background:${accent};opacity:.5}
.gpr-b2{width:210px;height:210px;right:-60px;top:120px;background:#a78bfa;opacity:.42}
.gpr-b3{width:190px;height:190px;left:40px;bottom:-70px;background:#fb7185;opacity:.28}
.gpr-card{position:relative;border-radius:28px;padding:26px 26px 22px;color:#f5f7fb;background:linear-gradient(155deg,rgba(255,255,255,.15),rgba(255,255,255,.045) 55%,rgba(255,255,255,.07));border:1px solid rgba(255,255,255,.2);box-shadow:0 40px 80px -30px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,255,255,.35);backdrop-filter:blur(24px) saturate(160%);-webkit-backdrop-filter:blur(24px) saturate(160%)}
.gpr-badge{display:inline-flex;align-items:center;gap:6px;font-size:10.5px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;padding:5px 10px;border-radius:999px;color:#0b0b0d;background:${accent};box-shadow:0 6px 18px -6px ${accent}}
.gpr-plan{margin:14px 0 4px;font-family:'Instrument Serif',Georgia,serif;font-size:34px;font-weight:400;letter-spacing:-.01em;line-height:1}
.gpr-sub{margin:0;font-size:13px;color:rgba(245,247,251,.6)}
.gpr-price{display:flex;align-items:baseline;gap:2px;margin:20px 0 16px;font-family:'JetBrains Mono',monospace}
.gpr-cur{font-size:20px;color:rgba(245,247,251,.7);transform:translateY(-8px)}
.gpr-amt{font-size:56px;font-weight:600;letter-spacing:-.05em;line-height:1;font-variant-numeric:tabular-nums}
.gpr-per{font-size:12px;color:rgba(245,247,251,.5);margin-left:6px;font-family:'Instrument Sans',sans-serif}
.gpr-switch{position:relative;display:grid;grid-template-columns:1fr 1fr;padding:4px;border-radius:999px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.1)}
.gpr-thumb{position:absolute;inset:4px 50% 4px 4px;border-radius:999px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.22);transition:transform .45s cubic-bezier(.22,1,.36,1),inset .45s cubic-bezier(.22,1,.36,1)}
.gpr-switch[data-mode="y"] .gpr-thumb{inset:4px 4px 4px 50%}
.gpr-switch button{position:relative;z-index:1;border:0;background:none;color:rgba(245,247,251,.6);font:600 12.5px 'Instrument Sans',sans-serif;padding:8px 4px;border-radius:999px;cursor:pointer;transition:color .3s}
.gpr-switch button.is-on{color:#fff}
.gpr-switch em{font-style:normal;color:${accent};font-size:11px}
.gpr-list{list-style:none;margin:20px 0;padding:0;display:grid;gap:11px;font-size:13px;color:rgba(245,247,251,.78)}
.gpr-list li{display:flex;align-items:center;gap:10px}
.gpr-list svg{color:${accent};flex:none}
.gpr-cta{width:100%;display:flex;align-items:center;justify-content:center;gap:10px;border:0;border-radius:14px;padding:14px;font:600 14px 'Instrument Sans',sans-serif;color:#08090b;background:linear-gradient(180deg,#fff,${accent});box-shadow:0 16px 34px -14px ${accent},inset 0 1px 0 #fff;cursor:pointer;transition:transform .25s cubic-bezier(.22,1,.36,1),box-shadow .25s}
.gpr-cta:hover{transform:translateY(-2px);box-shadow:0 22px 44px -14px ${accent},inset 0 1px 0 #fff}
.gpr-cta:active{transform:translateY(0) scale(.99)}
.gpr-note{margin:12px 0 0;text-align:center;font-size:11px;color:rgba(245,247,251,.42)}
@media (max-width:400px){
.gpr-card{padding:20px 18px 18px}
.gpr-plan{font-size:28px}
.gpr-price{margin:14px 0 12px}
.gpr-amt{font-size:44px}
.gpr-list{gap:8px;margin:14px 0;font-size:12px}
.gpr-switch button{font-size:11.5px;padding:7px 2px}
.gpr-cta{padding:12px}
.gpr-badge{font-size:9.5px}
}
@media (prefers-reduced-motion:reduce){.gpr *{transition:none!important}}`,
        js: `(function(){
  var root=document.querySelector('.gpr');if(!root)return;
  var amt=root.querySelector('[data-amt]');
  var sw=root.querySelector('.gpr-switch');
  var monthly=${price},yearly=Math.round(monthly*0.8);
  function animate(to){
    var from=parseInt(amt.textContent,10)||0,start=performance.now();
    function tick(t){
      var k=Math.min(1,(t-start)/420),e=1-Math.pow(1-k,3);
      amt.textContent=String(Math.round(from+(to-from)*e));
      if(k<1)requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  sw.querySelectorAll('[data-bill]').forEach(function(b){
    b.addEventListener('click',function(){
      var y=b.getAttribute('data-bill')==='y';
      sw.setAttribute('data-mode',y?'y':'m');
      sw.querySelectorAll('button').forEach(function(x){x.classList.toggle('is-on',x===b)});
      animate(y?yearly:monthly);
    });
  });
})();`,
      };
    },
  },

  {
    id: 'glass-nav',
    name: 'Floating Glass Nav',
    family: 'glassify',
    blurb:
      'A pill-shaped navigation bar with a sliding glass indicator. Click any link and the light follows it.',
    tags: ['navigation', 'navbar', 'menu', 'sliding indicator'],
    height: 210,
    bg: 'dark',
    controls: [
      { key: 'brand', label: 'Brand', type: 'text', value: 'atlas' },
      { key: 'links', label: 'Links (comma separated)', type: 'text', value: 'Work, Studio, Journal, Contact' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#a5f3d0' },
    ],
    build(p) {
      const accent = String(p.accent);
      const brand = esc(String(p.brand));
      const links = String(p.links)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => esc(s));
      return {
        html: `<div class="gnv">
  <span class="gnv-glow"></span>
  <nav class="gnv-bar" aria-label="Primary">
    <a class="gnv-brand" href="#"><span class="gnv-mark"></span>${brand}</a>
    <div class="gnv-links">
      <span class="gnv-pill" aria-hidden="true"></span>
      ${links.map((l, i) => `<button type="button" class="${i === 0 ? 'is-on' : ''}">${l}</button>`).join('\n      ')}
    </div>
    <button type="button" class="gnv-cta">Get started</button>
  </nav>
</div>`,
        css: `.gnv{position:relative;width:min(100%,760px);font-family:'Instrument Sans',system-ui,sans-serif;isolation:isolate}
.gnv-glow{position:absolute;inset:-40px -10px;background:radial-gradient(60% 120% at 20% 50%,${accent}33,transparent 70%),radial-gradient(50% 120% at 85% 50%,#8b5cf633,transparent 70%);filter:blur(18px);z-index:-1}
.gnv-bar{display:flex;align-items:center;gap:18px;padding:10px 12px 10px 18px;border-radius:999px;background:linear-gradient(180deg,rgba(255,255,255,.13),rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.16);box-shadow:0 24px 50px -24px rgba(0,0,0,.9),inset 0 1px 0 rgba(255,255,255,.3);backdrop-filter:blur(20px) saturate(150%);-webkit-backdrop-filter:blur(20px) saturate(150%)}
.gnv-brand{display:flex;align-items:center;gap:9px;color:#f4f6fa;text-decoration:none;font-weight:600;font-size:15px;letter-spacing:-.02em;margin-right:auto;padding-left:6px}
.gnv-mark{width:18px;height:18px;border-radius:6px;background:conic-gradient(from 210deg,${accent},#fff,${accent});box-shadow:0 0 16px -2px ${accent}}
.gnv-links{position:relative;display:flex;align-items:center;gap:2px}
.gnv-pill{position:absolute;top:0;bottom:0;left:0;width:0;border-radius:999px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);transition:transform .45s cubic-bezier(.22,1,.36,1),width .45s cubic-bezier(.22,1,.36,1);pointer-events:none}
.gnv-links button{border:0;background:none;padding:8px 14px;border-radius:999px;color:rgba(244,246,250,.62);font:500 13px 'Instrument Sans',sans-serif;cursor:pointer;transition:color .3s}
.gnv-links button.is-on,.gnv-links button:hover{color:#fff}
.gnv-cta{border:0;border-radius:999px;padding:9px 16px;font:600 12.5px 'Instrument Sans',sans-serif;color:#07110c;background:linear-gradient(180deg,#fff,${accent});box-shadow:0 10px 24px -10px ${accent};cursor:pointer;transition:transform .25s}
.gnv-cta:hover{transform:translateY(-1px)}
@media (max-width:620px){.gnv-links{display:none}}`,
        js: `(function(){
  var root=document.querySelector('.gnv');if(!root)return;
  var pill=root.querySelector('.gnv-pill'),buttons=root.querySelectorAll('.gnv-links button');
  function move(btn){pill.style.width=btn.offsetWidth+'px';pill.style.transform='translateX('+btn.offsetLeft+'px)';}
  buttons.forEach(function(b){b.addEventListener('click',function(){
    buttons.forEach(function(x){x.classList.toggle('is-on',x===b)});move(b);
  })});
  function init(){if(buttons[0])move(buttons[0]);}
  if(document.fonts&&document.fonts.ready){document.fonts.ready.then(init)}else{init()}
  window.addEventListener('resize',function(){var on=root.querySelector('.gnv-links button.is-on');if(on)move(on)});
})();`,
      };
    },
  },

  {
    id: 'glass-player',
    name: 'Glass Music Player',
    family: 'glassify',
    blurb:
      'Album art built from pure CSS, a scrubbable progress rail and a play button that keeps time while it runs.',
    tags: ['audio', 'player', 'media', 'progress'],
    height: 400,
    bg: 'dark',
    controls: [
      { key: 'track', label: 'Track', type: 'text', value: 'Slow Light' },
      { key: 'artist', label: 'Artist', type: 'text', value: 'Mono Lakes' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#c4b5fd' },
    ],
    build(p) {
      const accent = String(p.accent);
      return {
        html: `<div class="gpl">
  <span class="gpl-blob"></span>
  <div class="gpl-card">
    <div class="gpl-art">
      <span class="gpl-ring"></span>
      <span class="gpl-disc"></span>
      <span class="gpl-artword">${esc(String(p.track)).slice(0, 14)}</span>
    </div>
    <div class="gpl-meta">
      <div class="gpl-titles">
        <strong>${esc(String(p.track))}</strong>
        <span>${esc(String(p.artist))}</span>
      </div>
      <button type="button" class="gpl-like" aria-label="Like">♡</button>
    </div>
    <div class="gpl-rail" data-rail role="slider" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0">
      <span class="gpl-fill" data-fill></span>
      <span class="gpl-knob" data-knob></span>
    </div>
    <div class="gpl-time"><span data-cur>0:00</span><span data-dur>3:42</span></div>
    <div class="gpl-controls">
      <button type="button" aria-label="Previous">⏮</button>
      <button type="button" class="gpl-play" data-play aria-label="Play">
        <svg class="gpl-ic-play" viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>
        <svg class="gpl-ic-pause" viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>
      </button>
      <button type="button" aria-label="Next">⏭</button>
    </div>
  </div>
</div>`,
        css: `.gpl{position:relative;width:min(100%,340px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif}
.gpl-blob{position:absolute;width:260px;height:260px;border-radius:50%;background:${accent};filter:blur(70px);opacity:.4;top:-40px;right:-50px;z-index:-1}
.gpl-card{border-radius:26px;padding:18px 18px 16px;background:linear-gradient(165deg,rgba(255,255,255,.14),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.16);box-shadow:0 30px 70px -28px #000,inset 0 1px 0 rgba(255,255,255,.28);backdrop-filter:blur(22px) saturate(160%);-webkit-backdrop-filter:blur(22px) saturate(160%);color:#f6f6fb}
.gpl-art{position:relative;height:168px;border-radius:18px;overflow:hidden;background:radial-gradient(120% 140% at 20% 10%,${accent} 0%,#3b2f63 45%,#0d0c16 100%);display:grid;place-items:center}
.gpl-ring{position:absolute;width:230px;height:230px;border-radius:50%;border:1px solid rgba(255,255,255,.25);box-shadow:inset 0 0 60px rgba(255,255,255,.18)}
.gpl-disc{position:absolute;width:118px;height:118px;border-radius:50%;background:repeating-radial-gradient(circle at 50% 50%,#0b0b0e 0 2px,#17171f 2px 4px);box-shadow:0 18px 30px rgba(0,0,0,.55);animation:gpl-spin 9s linear infinite;animation-play-state:paused}
.gpl-disc::after{content:"";position:absolute;inset:38%;border-radius:50%;background:${accent};opacity:.85}
.gpl.is-playing .gpl-disc{animation-play-state:running}
@keyframes gpl-spin{to{transform:rotate(360deg)}}
.gpl-artword{position:absolute;left:14px;bottom:10px;font:400 15px 'Instrument Serif',serif;color:rgba(255,255,255,.75);letter-spacing:.02em}
.gpl-meta{display:flex;align-items:center;gap:12px;margin:16px 2px 14px}
.gpl-titles{display:flex;flex-direction:column;gap:2px;min-width:0}
.gpl-titles strong{font-size:16px;font-weight:600;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gpl-titles span{font-size:12px;color:rgba(246,246,251,.55)}
.gpl-like{margin-left:auto;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#fff;width:34px;height:34px;border-radius:50%;font-size:15px;cursor:pointer;transition:transform .25s,background .25s}
.gpl-like.is-on{background:${accent};color:#12101c;transform:scale(1.06)}
.gpl-rail{position:relative;height:5px;border-radius:99px;background:rgba(255,255,255,.14);cursor:pointer}
.gpl-fill{position:absolute;inset:0 auto 0 0;width:0%;border-radius:99px;background:linear-gradient(90deg,${accent},#fff)}
.gpl-knob{position:absolute;top:50%;left:0%;width:11px;height:11px;border-radius:50%;background:#fff;transform:translate(-50%,-50%);box-shadow:0 0 0 4px rgba(255,255,255,.12);opacity:0;transition:opacity .2s}
.gpl-rail:hover .gpl-knob,.gpl.is-playing .gpl-knob{opacity:1}
.gpl-time{display:flex;justify-content:space-between;margin:8px 1px 12px;font:400 10.5px 'JetBrains Mono',monospace;color:rgba(246,246,251,.5)}
.gpl-controls{display:flex;align-items:center;justify-content:center;gap:22px}
.gpl-controls button{border:0;background:none;color:rgba(246,246,251,.7);font-size:14px;cursor:pointer;transition:color .2s,transform .2s}
.gpl-controls button:hover{color:#fff}
.gpl-play{width:46px;height:46px;border-radius:50%!important;display:grid;place-items:center;background:linear-gradient(180deg,#fff,${accent})!important;color:#0e0d17!important;box-shadow:0 12px 26px -10px ${accent}}
.gpl-play:active{transform:scale(.95)}
.gpl-ic-pause{display:none}
.gpl.is-playing .gpl-ic-play{display:none}
.gpl.is-playing .gpl-ic-pause{display:block}
@media (prefers-reduced-motion:reduce){.gpl-disc{animation:none}}`,
        js: `(function(){
  var root=document.querySelector('.gpl');if(!root)return;
  var fill=root.querySelector('[data-fill]'),knob=root.querySelector('[data-knob]'),rail=root.querySelector('[data-rail]');
  var cur=root.querySelector('[data-cur]'),play=root.querySelector('[data-play]');
  var total=222,p=0,timer=null;
  function fmt(s){var m=Math.floor(s/60),r=Math.floor(s%60);return m+':'+(r<10?'0':'')+r}
  function paint(){fill.style.width=p+'%';knob.style.left=p+'%';cur.textContent=fmt(total*p/100);rail.setAttribute('aria-valuenow',Math.round(p))}
  function stop(){clearInterval(timer);timer=null;root.classList.remove('is-playing');play.setAttribute('aria-label','Play')}
  function start(){root.classList.add('is-playing');play.setAttribute('aria-label','Pause');
    timer=setInterval(function(){p+=0.35;if(p>=100){p=0;stop()}paint()},250)}
  play.addEventListener('click',function(){if(timer)stop();else start()});
  rail.addEventListener('click',function(e){var r=rail.getBoundingClientRect();p=Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100));paint()});
  root.querySelector('.gpl-like').addEventListener('click',function(){this.classList.toggle('is-on')});
  paint();
})();`,
      };
    },
  },

  {
    id: 'glass-profile',
    name: 'Glass Profile Card',
    family: 'glassify',
    blurb:
      'A creator card with a CSS portrait, live follower counts and a follow button that flips state with a pop.',
    tags: ['profile', 'card', 'social', 'follow'],
    height: 460,
    bg: 'dark',
    controls: [
      { key: 'name', label: 'Name', type: 'text', value: 'Layla Hassan' },
      { key: 'handle', label: 'Handle', type: 'text', value: '@laylamakes' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#fda4af' },
    ],
    build(p) {
      const accent = String(p.accent);
      const name = esc(String(p.name));
      const initials = name
        .split(/\s+/)
        .map((w) => w[0] ?? '')
        .join('')
        .slice(0, 2)
        .toUpperCase();
      return {
        html: `<div class="gpf">
  <span class="gpf-blob"></span>
  <div class="gpf-card">
    <div class="gpf-cover"><span class="gpf-grain"></span></div>
    <div class="gpf-avatar">${initials}</div>
    <div class="gpf-body">
      <h3>${name}</h3>
      <p class="gpf-handle">${esc(String(p.handle))}</p>
      <p class="gpf-bio">Designing small interfaces with unreasonable care. Currently in Cairo.</p>
      <div class="gpf-stats">
        <div><strong data-followers>12.4k</strong><span>Followers</span></div>
        <div><strong>318</strong><span>Following</span></div>
        <div><strong>96</strong><span>Widgets</span></div>
      </div>
      <div class="gpf-actions">
        <button type="button" class="gpf-follow" data-follow>Follow</button>
        <button type="button" class="gpf-msg">Message</button>
      </div>
    </div>
  </div>
</div>`,
        css: `.gpf{position:relative;width:min(100%,340px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif}
.gpf-blob{position:absolute;width:220px;height:220px;border-radius:50%;background:${accent};filter:blur(64px);opacity:.42;left:-40px;top:-30px;z-index:-1}
.gpf-card{position:relative;border-radius:26px;overflow:hidden;background:linear-gradient(170deg,rgba(255,255,255,.13),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.16);box-shadow:0 30px 70px -26px #000,inset 0 1px 0 rgba(255,255,255,.28);backdrop-filter:blur(22px) saturate(160%);-webkit-backdrop-filter:blur(22px) saturate(160%);color:#f7f7fa}
.gpf-cover{height:86px;background:radial-gradient(120% 160% at 10% 0%,${accent} 0%,#7c3aed 45%,#14121f 100%);position:relative;overflow:hidden}
.gpf-grain{position:absolute;inset:0;opacity:.25;background-image:radial-gradient(rgba(255,255,255,.8) .6px,transparent .6px);background-size:5px 5px;mix-blend-mode:overlay}
.gpf-avatar{position:absolute;top:52px;left:22px;width:66px;height:66px;border-radius:20px;display:grid;place-items:center;font:600 22px 'Instrument Sans',sans-serif;letter-spacing:.02em;color:#22131a;background:linear-gradient(160deg,#fff,${accent});box-shadow:0 14px 30px -12px ${accent},0 0 0 4px rgba(18,17,26,.6)}
.gpf-body{padding:42px 22px 22px}
.gpf-body h3{margin:0;font-family:'Instrument Serif',serif;font-size:27px;font-weight:400;letter-spacing:-.01em}
.gpf-handle{margin:2px 0 10px;font-size:12.5px;color:${accent}}
.gpf-bio{margin:0 0 16px;font-size:12.5px;line-height:1.55;color:rgba(247,247,250,.6)}
.gpf-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:12px 0;border-top:1px solid rgba(255,255,255,.1);border-bottom:1px solid rgba(255,255,255,.1);margin-bottom:16px}
.gpf-stats div{display:flex;flex-direction:column;gap:2px}
.gpf-stats strong{font:600 15px 'JetBrains Mono',monospace}
.gpf-stats span{font-size:10px;text-transform:uppercase;letter-spacing:.12em;color:rgba(247,247,250,.42)}
.gpf-actions{display:grid;grid-template-columns:1.4fr 1fr;gap:8px}
.gpf-actions button{border-radius:12px;padding:11px;font:600 12.5px 'Instrument Sans',sans-serif;cursor:pointer;transition:transform .2s,background .3s,color .3s}
.gpf-follow{border:0;background:linear-gradient(180deg,#fff,${accent});color:#1b1016;box-shadow:0 12px 26px -12px ${accent}}
.gpf-follow.is-on{background:rgba(255,255,255,.1);color:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.22)}
.gpf-msg{border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#fff}
.gpf-actions button:active{transform:scale(.98)}`,
        js: `(function(){
  var root=document.querySelector('.gpf');if(!root)return;
  var btn=root.querySelector('[data-follow]'),out=root.querySelector('[data-followers]');
  var on=false,base=12400;
  btn.addEventListener('click',function(){
    on=!on;btn.classList.toggle('is-on',on);btn.textContent=on?'Following':'Follow';
    var n=base+(on?1:0);
    out.textContent=(n/1000).toFixed(1)+'k';
    btn.animate([{transform:'scale(1)'},{transform:'scale(.94)'},{transform:'scale(1)'}],{duration:260,easing:'ease-out'});
  });
})();`,
      };
    },
  },

  {
    id: 'glass-search',
    name: 'Glass Command Search',
    family: 'glassify',
    blurb:
      'A ⌘K-style search field with a frosted results panel that filters as you type and supports arrow keys.',
    tags: ['search', 'command palette', 'filter', 'keyboard'],
    height: 420,
    bg: 'dark',
    controls: [
      { key: 'placeholder', label: 'Placeholder', type: 'text', value: 'Search widgets, docs, people…' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#93c5fd' },
    ],
    build(p) {
      const accent = String(p.accent);
      const items = ['Glass pricing card', 'Kinetic marquee', 'Tri-state checkbox', 'Classic toggle', 'Embed a widget', 'Keyboard shortcuts'];
      return {
        html: `<div class="gsr">
  <span class="gsr-blob"></span>
  <div class="gsr-box">
    <div class="gsr-field">
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input type="text" placeholder="${esc(String(p.placeholder))}" aria-label="Search" />
      <kbd>⌘K</kbd>
    </div>
    <div class="gsr-panel">
      <p class="gsr-label">Quick results</p>
      <ul class="gsr-list">
        ${items.map((it, i) => `<li${i === 0 ? ' class="is-active"' : ''}><span class="gsr-dot"></span>${it}<span class="gsr-enter">↵</span></li>`).join('\n        ')}
      </ul>
      <p class="gsr-empty" hidden>No matches — try another word.</p>
      <div class="gsr-foot"><span>↑↓ to navigate</span><span>esc to close</span></div>
    </div>
  </div>
</div>`,
        css: `.gsr{position:relative;width:min(100%,420px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif}
.gsr-blob{position:absolute;width:240px;height:240px;border-radius:50%;background:${accent};filter:blur(70px);opacity:.35;right:-50px;top:-60px;z-index:-1}
.gsr-box{border-radius:20px;background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.17);box-shadow:0 30px 60px -26px #000,inset 0 1px 0 rgba(255,255,255,.3);backdrop-filter:blur(24px) saturate(160%);-webkit-backdrop-filter:blur(24px) saturate(160%);overflow:hidden;color:#f4f6fa}
.gsr-field{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid rgba(255,255,255,.09);color:rgba(244,246,250,.55)}
.gsr-field input{flex:1;min-width:0;border:0;background:none;outline:none;color:#fff;font:400 13.5px 'Instrument Sans',sans-serif}
.gsr-field input::placeholder{color:rgba(244,246,250,.38)}
.gsr-field kbd{font:500 10px 'JetBrains Mono',monospace;padding:3px 6px;border-radius:5px;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.12);color:rgba(244,246,250,.6)}
.gsr-panel{padding:8px}
.gsr-label{margin:6px 10px 6px;font-size:9.5px;letter-spacing:.16em;text-transform:uppercase;color:rgba(244,246,250,.36)}
.gsr-list{list-style:none;margin:0;padding:0}
.gsr-list li{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:9px;font-size:13px;color:rgba(244,246,250,.72);cursor:pointer;transition:background .2s,color .2s}
.gsr-list li.is-active,.gsr-list li:hover{background:rgba(255,255,255,.1);color:#fff}
.gsr-dot{width:6px;height:6px;border-radius:50%;background:${accent};box-shadow:0 0 8px ${accent}}
.gsr-enter{margin-left:auto;opacity:0;font-size:11px;color:${accent}}
.gsr-list li.is-active .gsr-enter{opacity:1}
.gsr-empty{margin:10px;font-size:12.5px;color:rgba(244,246,250,.5)}
.gsr-foot{display:flex;justify-content:space-between;padding:8px 10px;border-top:1px solid rgba(255,255,255,.08);font-size:10px;color:rgba(244,246,250,.35)}`,
        js: `(function(){
  var root=document.querySelector('.gsr');if(!root)return;
  var input=root.querySelector('input'),list=root.querySelector('.gsr-list');
  var empty=root.querySelector('.gsr-empty'),items=Array.prototype.slice.call(list.children);
  var idx=0;
  function paint(){items.forEach(function(li,i){li.classList.toggle('is-active',i===idx)})}
  input.addEventListener('input',function(){
    var q=input.value.toLowerCase(),shown=0;
    items.forEach(function(li){
      var hit=li.textContent.toLowerCase().indexOf(q)>-1;
      li.hidden=!hit;if(hit)shown++;
    });
    empty.hidden=shown>0;idx=0;paint();
  });
  input.addEventListener('keydown',function(e){
    var visible=items.filter(function(li){return !li.hidden});
    if(e.key==='ArrowDown'){e.preventDefault();idx=(idx+1)%visible.length;paint()}
    if(e.key==='ArrowUp'){e.preventDefault();idx=(idx-1+visible.length)%visible.length;paint()}
  });
  items.forEach(function(li){li.addEventListener('click',function(){input.value=li.textContent.replace('↵','').trim();input.dispatchEvent(new Event('input'))})});
})();`,
      };
    },
  },

  {
    id: 'glass-settings',
    name: 'Glass Settings Panel',
    family: 'glassify',
    blurb:
      'A preferences sheet where every row is a real toggle — glass track, springy knob, state that sticks while you play.',
    tags: ['settings', 'toggle', 'switch', 'preferences'],
    height: 470,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#86efac' }],
    build(p) {
      const accent = String(p.accent);
      const rows = [
        ['Notifications', 'Ping me when something ships', true],
        ['Ambient sound', 'Soft clicks and chimes', false],
        ['Auto-save', 'Every 30 seconds', true],
        ['Reduce motion', 'Respect the system setting', false],
      ] as const;
      return {
        html: `<div class="gst">
  <span class="gst-blob"></span>
  <div class="gst-card">
    <div class="gst-head">
      <h3>Preferences</h3>
      <span class="gst-tag">3 of 4 on</span>
    </div>
    ${rows
      .map(
        ([title, sub, on]) => `<div class="gst-row">
      <div class="gst-text"><strong>${title}</strong><span>${sub}</span></div>
      <button type="button" class="gst-sw" role="switch" aria-checked="${on}" aria-label="${title}"><span class="gst-knob"></span></button>
    </div>`,
      )
      .join('\n    ')}
    <div class="gst-foot"><span class="gst-pulse"></span>Changes save automatically</div>
  </div>
</div>`,
        css: `.gst{position:relative;width:min(100%,390px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif}
.gst-blob{position:absolute;width:230px;height:230px;border-radius:50%;background:${accent};filter:blur(70px);opacity:.3;left:-60px;bottom:-50px;z-index:-1}
.gst-card{border-radius:24px;padding:20px;background:linear-gradient(170deg,rgba(255,255,255,.13),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.16);box-shadow:0 30px 70px -28px #000,inset 0 1px 0 rgba(255,255,255,.28);backdrop-filter:blur(24px) saturate(160%);-webkit-backdrop-filter:blur(24px) saturate(160%);color:#f5f7f9}
.gst-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}
.gst-head h3{margin:0;font-family:'Instrument Serif',serif;font-weight:400;font-size:24px}
.gst-tag{font:500 10px 'JetBrains Mono',monospace;padding:4px 8px;border-radius:99px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);color:rgba(245,247,249,.6)}
.gst-row{display:flex;align-items:center;gap:14px;padding:14px 2px;border-bottom:1px solid rgba(255,255,255,.08)}
.gst-text{display:flex;flex-direction:column;gap:2px;min-width:0}
.gst-text strong{font-size:13.5px;font-weight:500}
.gst-text span{font-size:11.5px;color:rgba(245,247,249,.45)}
.gst-sw{margin-left:auto;flex:none;position:relative;width:44px;height:25px;border-radius:99px;border:1px solid rgba(255,255,255,.16);background:rgba(0,0,0,.3);cursor:pointer;transition:background .35s,border-color .35s}
.gst-sw[aria-checked="true"]{background:${accent};border-color:transparent;box-shadow:0 0 18px -4px ${accent}}
.gst-knob{position:absolute;top:2px;left:2px;width:19px;height:19px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.35);transition:transform .38s cubic-bezier(.34,1.56,.64,1)}
.gst-sw[aria-checked="true"] .gst-knob{transform:translateX(19px)}
.gst-foot{display:flex;align-items:center;gap:8px;margin-top:14px;font-size:11px;color:rgba(245,247,249,.4)}
.gst-pulse{width:6px;height:6px;border-radius:50%;background:${accent};box-shadow:0 0 0 0 ${accent};animation:gst-ping 2.4s ease-out infinite}
@keyframes gst-ping{0%{box-shadow:0 0 0 0 ${accent}88}70%{box-shadow:0 0 0 7px transparent}100%{box-shadow:0 0 0 0 transparent}}
@media (prefers-reduced-motion:reduce){.gst-pulse{animation:none}}`,
        js: `(function(){
  var root=document.querySelector('.gst');if(!root)return;
  var tag=root.querySelector('.gst-tag');
  root.querySelectorAll('.gst-sw').forEach(function(sw){
    sw.addEventListener('click',function(){
      var on=sw.getAttribute('aria-checked')==='true';
      sw.setAttribute('aria-checked',String(!on));
      var total=root.querySelectorAll('.gst-sw').length;
      var count=root.querySelectorAll('.gst-sw[aria-checked="true"]').length;
      tag.textContent=count+' of '+total+' on';
    });
  });
})();`,
      };
    },
  },

  {
    id: 'glass-stats',
    name: 'Glass Metric Tiles',
    family: 'glassify',
    blurb:
      'Three frosted KPI tiles whose numbers count up on load, with a tiny sparkline drawn from real points.',
    tags: ['stats', 'kpi', 'counter', 'sparkline', 'dashboard'],
    height: 360,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#fcd34d' }],
    build(p) {
      const accent = String(p.accent);
      const tiles = [
        { label: 'Revenue', to: 48.2, suffix: 'k', prefix: '$', dec: 1, trend: '+18.2%', pts: '0,26 12,22 24,24 36,16 48,18 60,10 72,12 84,4' },
        { label: 'Active users', to: 12940, suffix: '', prefix: '', dec: 0, trend: '+6.4%', pts: '0,24 12,26 24,20 36,22 48,14 60,16 72,8 84,6' },
        { label: 'Churn', to: 1.8, suffix: '%', prefix: '', dec: 1, trend: '−0.4%', pts: '0,6 12,10 24,8 36,14 48,12 60,18 72,20 84,24' },
      ];
      return {
        html: `<div class="gsm">
  <span class="gsm-blob"></span>
  <div class="gsm-grid">
    ${tiles
      .map(
        (t) => `<div class="gsm-tile">
      <span class="gsm-label">${t.label}</span>
      <strong class="gsm-num" data-to="${t.to}" data-dec="${t.dec}" data-prefix="${t.prefix}" data-suffix="${t.suffix}">${t.prefix}0${t.suffix}</strong>
      <div class="gsm-bottom">
        <span class="gsm-trend">${t.trend}</span>
        <svg viewBox="0 0 84 30" width="84" height="30" fill="none" aria-hidden="true">
          <polyline points="${t.pts}" stroke="${accent}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>
        </svg>
      </div>
    </div>`,
      )
      .join('\n    ')}
  </div>
</div>`,
        css: `.gsm{position:relative;width:min(100%,620px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif}
.gsm-blob{position:absolute;width:260px;height:260px;border-radius:50%;background:${accent};filter:blur(80px);opacity:.25;left:35%;top:-80px;z-index:-1}
.gsm-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.gsm-tile{border-radius:20px;padding:16px;background:linear-gradient(165deg,rgba(255,255,255,.12),rgba(255,255,255,.035));border:1px solid rgba(255,255,255,.14);box-shadow:0 24px 50px -30px #000,inset 0 1px 0 rgba(255,255,255,.24);backdrop-filter:blur(18px) saturate(150%);-webkit-backdrop-filter:blur(18px) saturate(150%);color:#f6f7fa;transition:transform .35s cubic-bezier(.22,1,.36,1),border-color .35s}
.gsm-tile:hover{transform:translateY(-3px);border-color:${accent}55}
.gsm-label{display:block;font-size:10px;text-transform:uppercase;letter-spacing:.14em;color:rgba(246,247,250,.45);margin-bottom:10px}
.gsm-num{display:block;font:600 26px 'JetBrains Mono',monospace;letter-spacing:-.04em;font-variant-numeric:tabular-nums}
.gsm-bottom{display:flex;align-items:flex-end;justify-content:space-between;gap:8px;margin-top:12px}
.gsm-trend{font:500 10.5px 'JetBrains Mono',monospace;color:${accent};background:${accent}1a;border:1px solid ${accent}33;padding:3px 6px;border-radius:6px}
@media (max-width:560px){.gsm-grid{grid-template-columns:1fr}.gsm-tile{display:grid;grid-template-columns:1fr auto;align-items:center}.gsm-label{grid-column:1/-1}.gsm-bottom{margin-top:0}}`,
        js: `(function(){
  var root=document.querySelector('.gsm');if(!root)return;
  root.querySelectorAll('.gsm-num').forEach(function(el){
    var to=parseFloat(el.getAttribute('data-to')),dec=parseInt(el.getAttribute('data-dec'),10);
    var pre=el.getAttribute('data-prefix'),suf=el.getAttribute('data-suffix');
    var start=performance.now(),dur=1100;
    function tick(t){
      var k=Math.min(1,(t-start)/dur),e=1-Math.pow(1-k,3);
      var v=to*e;
      el.textContent=pre+(dec?v.toFixed(dec):Math.round(v).toLocaleString('en-US'))+suf;
      if(k<1)requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
})();`,
      };
    },
  },

  {
    id: 'glass-toast',
    name: 'Glass Toast Stack',
    family: 'glassify',
    blurb:
      'Notifications that slide in from the right, count down their own lifetime and slide away when dismissed.',
    tags: ['toast', 'notification', 'snackbar', 'feedback'],
    height: 430,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#7dd3fc' }],
    build(p) {
      const accent = String(p.accent);
      return {
        html: `<div class="gts">
  <span class="gts-blob"></span>
  <div class="gts-stage">
    <div class="gts-stack" data-stack>
      <div class="gts-toast">
        <span class="gts-ico" style="--c:${accent}">✓</span>
        <div class="gts-txt"><strong>Saved to library</strong><span>Frosted Pricing Card · just now</span></div>
        <button type="button" class="gts-x" aria-label="Dismiss">✕</button>
        <span class="gts-life"></span>
      </div>
      <div class="gts-toast">
        <span class="gts-ico" style="--c:#c4b5fd">✦</span>
        <div class="gts-txt"><strong>New widget shipped</strong><span>Kinetic marquee is live</span></div>
        <button type="button" class="gts-x" aria-label="Dismiss">✕</button>
        <span class="gts-life"></span>
      </div>
      <div class="gts-toast">
        <span class="gts-ico" style="--c:#fda4af">!</span>
        <div class="gts-txt"><strong>Heads up</strong><span>Your trial ends in 3 days</span></div>
        <button type="button" class="gts-x" aria-label="Dismiss">✕</button>
        <span class="gts-life"></span>
      </div>
    </div>
    <button type="button" class="gts-add" data-add>Push a notification</button>
  </div>
</div>`,
        css: `.gts{position:relative;width:min(100%,400px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif}
.gts-blob{position:absolute;width:240px;height:240px;border-radius:50%;background:${accent};filter:blur(72px);opacity:.3;right:-50px;top:-30px;z-index:-1}
.gts-stage{display:flex;flex-direction:column;align-items:center;gap:16px}
.gts-stack{display:flex;flex-direction:column;gap:9px;width:100%;min-height:216px}
.gts-toast{position:relative;display:flex;align-items:center;gap:11px;padding:12px 13px;border-radius:15px;background:linear-gradient(165deg,rgba(255,255,255,.15),rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.17);box-shadow:0 18px 40px -20px #000,inset 0 1px 0 rgba(255,255,255,.28);backdrop-filter:blur(20px) saturate(160%);-webkit-backdrop-filter:blur(20px) saturate(160%);color:#f5f7fa;overflow:hidden;animation:gts-in .5s cubic-bezier(.22,1,.36,1) both}
.gts-toast:nth-child(2){animation-delay:.08s}.gts-toast:nth-child(3){animation-delay:.16s}
@keyframes gts-in{from{opacity:0;transform:translateX(26px) scale(.97)}to{opacity:1;transform:none}}
.gts-toast.is-out{animation:gts-out .35s ease-in both}
@keyframes gts-out{to{opacity:0;transform:translateX(30px) scale(.96);margin-top:-58px}}
.gts-ico{flex:none;width:28px;height:28px;border-radius:9px;display:grid;place-items:center;font-size:13px;font-weight:700;color:#0a0c0f;background:linear-gradient(160deg,#fff,var(--c));box-shadow:0 6px 16px -8px var(--c)}
.gts-txt{display:flex;flex-direction:column;gap:1px;min-width:0}
.gts-txt strong{font-size:12.5px;font-weight:600}
.gts-txt span{font-size:11px;color:rgba(245,247,250,.5);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gts-x{margin-left:auto;border:0;background:none;color:rgba(245,247,250,.4);font-size:11px;cursor:pointer;padding:4px;border-radius:6px;transition:color .2s,background .2s}
.gts-x:hover{color:#fff;background:rgba(255,255,255,.1)}
.gts-life{position:absolute;left:0;bottom:0;height:2px;width:100%;background:linear-gradient(90deg,${accent},#fff);transform-origin:left;animation:gts-life 6s linear forwards}
@keyframes gts-life{to{transform:scaleX(0)}}
.gts-add{border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.07);color:#fff;border-radius:999px;padding:9px 18px;font:600 12px 'Instrument Sans',sans-serif;cursor:pointer;backdrop-filter:blur(10px);transition:transform .25s,background .25s}
.gts-add:hover{transform:translateY(-1px);background:rgba(255,255,255,.13)}
@media (prefers-reduced-motion:reduce){.gts-toast,.gts-life{animation:none}}`,
        js: `(function(){
  var root=document.querySelector('.gts');if(!root)return;
  var stack=root.querySelector('[data-stack]');
  var n=0;
  function wire(t){
    t.querySelector('.gts-x').addEventListener('click',function(){kill(t)});
    setTimeout(function(){kill(t)},6000);
  }
  function kill(t){
    if(t.classList.contains('is-out'))return;
    t.classList.add('is-out');
    setTimeout(function(){t.remove()},380);
  }
  stack.querySelectorAll('.gts-toast').forEach(wire);
  root.querySelector('[data-add]').addEventListener('click',function(){
    n++;
    var t=document.createElement('div');
    t.className='gts-toast';
    t.innerHTML='<span class="gts-ico" style="--c:${accent}">↗</span><div class="gts-txt"><strong>Copied to clipboard</strong><span>Widget #'+(40+n)+' · just now</span></div><button type="button" class="gts-x" aria-label="Dismiss">✕</button><span class="gts-life"></span>';
    stack.prepend(t);wire(t);
    if(stack.children.length>4)kill(stack.lastElementChild);
  });
})();`,
      };
    },
  },

  {
    id: 'glass-login',
    name: 'Glass Sign-in Card',
    family: 'glassify',
    blurb:
      'Floating-label fields, a password reveal, and a submit button with real loading and success states.',
    tags: ['auth', 'login', 'form', 'floating label'],
    height: 580,
    bg: 'dark',
    controls: [
      { key: 'title', label: 'Title', type: 'text', value: 'Welcome back' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#a5b4fc' },
    ],
    build(p) {
      const accent = String(p.accent);
      return {
        html: `<div class="gln">
  <span class="gln-blob gln-b1"></span><span class="gln-blob gln-b2"></span>
  <form class="gln-card" data-form>
    <div class="gln-logo">w</div>
    <h3>${esc(String(p.title))}</h3>
    <p class="gln-sub">Sign in to sync your saved widgets.</p>
    <label class="gln-field">
      <input type="email" name="email" placeholder=" " value="you@studio.co" required />
      <span>Email address</span>
    </label>
    <label class="gln-field">
      <input type="password" name="password" placeholder=" " value="hunter2hunter2" required />
      <span>Password</span>
      <button type="button" class="gln-eye" data-eye aria-label="Show password">👁</button>
    </label>
    <div class="gln-row">
      <label class="gln-check"><input type="checkbox" checked /><span></span>Remember me</label>
      <a href="#">Forgot password?</a>
    </div>
    <button type="submit" class="gln-submit" data-submit><span>Sign in</span></button>
    <div class="gln-or"><span>or</span></div>
    <button type="button" class="gln-social">
      <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2a8 8 0 0 1 7.7 5.6H12V4Zm0 16a8 8 0 0 1-7.7-5.6H12V20Zm2-8h5.7A8 8 0 0 1 14 17.6V12Zm-2-2H4.3A8 8 0 0 1 12 4v8Z"/></svg>
      Continue with SSO
    </button>
    <p class="gln-foot">No account? <a href="#">Create one</a></p>
  </form>
</div>`,
        css: `.gln{position:relative;width:min(100%,360px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif}
.gln-blob{position:absolute;border-radius:50%;filter:blur(62px);z-index:-1}
.gln-b1{width:200px;height:200px;background:${accent};opacity:.45;left:-60px;top:-40px}
.gln-b2{width:180px;height:180px;background:#f472b6;opacity:.25;right:-50px;bottom:-40px}
.gln-card{display:flex;flex-direction:column;padding:24px;border-radius:26px;background:linear-gradient(170deg,rgba(255,255,255,.14),rgba(255,255,255,.045));border:1px solid rgba(255,255,255,.17);box-shadow:0 40px 80px -30px #000,inset 0 1px 0 rgba(255,255,255,.3);backdrop-filter:blur(26px) saturate(160%);-webkit-backdrop-filter:blur(26px) saturate(160%);color:#f5f6fb}
.gln-logo{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;font:italic 400 20px 'Instrument Serif',serif;color:#0c0a14;background:linear-gradient(160deg,#fff,${accent});box-shadow:0 10px 22px -10px ${accent};margin-bottom:14px}
.gln-card h3{margin:0;font-family:'Instrument Serif',serif;font-weight:400;font-size:30px;letter-spacing:-.01em}
.gln-sub{margin:4px 0 20px;font-size:12px;color:rgba(245,246,251,.5)}
.gln-field{position:relative;display:block;margin-bottom:11px}
.gln-field input{width:100%;padding:17px 14px 9px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:rgba(0,0,0,.22);color:#fff;font:400 13px 'Instrument Sans',sans-serif;outline:none;transition:border-color .25s,box-shadow .25s}
.gln-field input:focus{border-color:${accent}aa;box-shadow:0 0 0 3px ${accent}22}
.gln-field span{position:absolute;left:14px;top:14px;font-size:12px;color:rgba(245,246,251,.45);pointer-events:none;transition:transform .2s ease,font-size .2s ease,color .2s}
.gln-field input:focus+span,.gln-field input:not(:placeholder-shown)+span{transform:translateY(-7px);font-size:9.5px;letter-spacing:.06em;text-transform:uppercase;color:${accent}}
.gln-eye{position:absolute;right:6px;top:50%;transform:translateY(-50%);border:0;background:none;font-size:13px;opacity:.55;cursor:pointer;padding:6px}
.gln-row{display:flex;align-items:center;justify-content:space-between;margin:4px 0 16px;font-size:11px}
.gln-row a,.gln-foot a{color:${accent};text-decoration:none}
.gln-check{display:flex;align-items:center;gap:7px;color:rgba(245,246,251,.6);cursor:pointer}
.gln-check input{position:absolute;opacity:0;pointer-events:none}
.gln-check span{width:14px;height:14px;border-radius:4px;border:1px solid rgba(255,255,255,.28);display:inline-block;position:relative;transition:background .2s,border-color .2s}
.gln-check input:checked+span{background:${accent};border-color:${accent}}
.gln-check input:checked+span::after{content:"";position:absolute;left:4px;top:1px;width:4px;height:8px;border:solid #0d0b14;border-width:0 2px 2px 0;transform:rotate(45deg)}
.gln-submit{position:relative;border:0;border-radius:12px;padding:13px;font:600 13px 'Instrument Sans',sans-serif;color:#0d0b14;background:linear-gradient(180deg,#fff,${accent});box-shadow:0 14px 30px -12px ${accent};cursor:pointer;transition:transform .2s,filter .2s;overflow:hidden}
.gln-submit:hover{transform:translateY(-1px)}
.gln-submit.is-busy span{opacity:0}
.gln-submit.is-busy::after{content:"";position:absolute;inset:0;margin:auto;width:15px;height:15px;border-radius:50%;border:2px solid #0d0b1455;border-top-color:#0d0b14;animation:gln-spin .7s linear infinite}
@keyframes gln-spin{to{transform:rotate(360deg)}}
.gln-submit.is-done{background:linear-gradient(180deg,#d9f99d,#86efac);box-shadow:0 14px 30px -12px #86efac}
.gln-or{display:flex;align-items:center;gap:10px;margin:14px 0;color:rgba(245,246,251,.35);font-size:10px}
.gln-or::before,.gln-or::after{content:"";flex:1;height:1px;background:rgba(255,255,255,.1)}
.gln-social{display:flex;align-items:center;justify-content:center;gap:8px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:#fff;border-radius:12px;padding:11px;font:500 12px 'Instrument Sans',sans-serif;cursor:pointer;transition:background .2s}
.gln-social:hover{background:rgba(255,255,255,.1)}
.gln-foot{margin:14px 0 0;text-align:center;font-size:11px;color:rgba(245,246,251,.42)}`,
        js: `(function(){
  var root=document.querySelector('.gln');if(!root)return;
  var form=root.querySelector('[data-form]'),btn=root.querySelector('[data-submit]');
  root.querySelector('[data-eye]').addEventListener('click',function(){
    var i=root.querySelector('input[name=password]');
    i.type=i.type==='password'?'text':'password';
    this.style.opacity=i.type==='text'?'.95':'.55';
  });
  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(btn.classList.contains('is-busy')||btn.classList.contains('is-done'))return;
    btn.classList.add('is-busy');
    setTimeout(function(){
      btn.classList.remove('is-busy');btn.classList.add('is-done');
      btn.querySelector('span').textContent='Signed in ✓';
      setTimeout(function(){btn.classList.remove('is-done');btn.querySelector('span').textContent='Sign in'},2200);
    },1200);
  });
})();`,
      };
    },
  },

  {
    id: 'glass-dock',
    name: 'Glass Dock',
    family: 'glassify',
    blurb:
      'A macOS-style dock that magnifies its neighbours on hover, with tooltips and a bouncing launch animation.',
    tags: ['dock', 'navigation', 'hover magnify', 'macos'],
    height: 260,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#67e8f9' }],
    build(p) {
      const accent = String(p.accent);
      const apps = [
        { label: 'Studio', g: `${accent},#2563eb`, d: 'M4 7h16v10H4z' },
        { label: 'Notes', g: '#fde68a,#f59e0b', d: 'M6 4h9l3 3v13H6z' },
        { label: 'Music', g: '#f9a8d4,#be185d', d: 'M9 18V7l8-2v9' },
        { label: 'Photos', g: '#bbf7d0,#16a34a', d: 'M4 6h16v12H4z' },
        { label: 'Mail', g: '#c7d2fe,#4f46e5', d: 'M3 6h18v12H3z' },
        { label: 'Files', g: '#e2e8f0,#94a3b8', d: 'M3 6h6l2 3h10v9H3z' },
        { label: 'Settings', g: '#e5e7eb,#6b7280', d: 'M12 3v3m0 12v3M3 12h3m12 0h3' },
      ];
      return {
        html: `<div class="gdk">
  <div class="gdk-dock" data-dock>
    ${apps
      .map(
        (a) => `<button type="button" class="gdk-app" aria-label="${a.label}">
      <span class="gdk-ico" style="--g1:${a.g.split(',')[0]};--g2:${a.g.split(',')[1]}">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="rgba(12,14,20,.78)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${a.d}"/></svg>
      </span>
      <span class="gdk-tip">${a.label}</span>
    </button>`,
      )
      .join('\n    ')}
    <span class="gdk-sep"></span>
    <button type="button" class="gdk-app" aria-label="Trash">
      <span class="gdk-ico" style="--g1:#e7e5e4;--g2:#78716c">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="rgba(12,14,20,.78)" stroke-width="1.7" stroke-linecap="round"><path d="M5 7h14M9 7V5h6v2M7 7l1 13h8l1-13"/></svg>
      </span>
      <span class="gdk-tip">Trash</span>
    </button>
  </div>
</div>`,
        css: `.gdk{position:relative;width:min(100%,560px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif}
.gdk-dock{display:flex;align-items:flex-end;justify-content:center;gap:10px;padding:12px 14px;border-radius:24px;background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.06));border:1px solid rgba(255,255,255,.2);box-shadow:0 30px 60px -26px #000,0 18px 90px -30px ${accent}88,inset 0 1px 0 rgba(255,255,255,.35);backdrop-filter:blur(22px) saturate(170%);-webkit-backdrop-filter:blur(22px) saturate(170%);width:fit-content;margin:0 auto}
.gdk-app{position:relative;border:0;background:none;padding:0;cursor:pointer;display:flex;align-items:flex-end;justify-content:center;height:56px}
.gdk-ico{display:grid;place-items:center;width:46px;height:46px;border-radius:13px;background:linear-gradient(160deg,var(--g1),var(--g2));box-shadow:0 10px 18px -10px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,255,255,.5);transform-origin:bottom center;transition:transform .3s cubic-bezier(.22,1,.36,1),margin .3s cubic-bezier(.22,1,.36,1);will-change:transform}
.gdk-app:hover .gdk-ico{transform:translateY(-10px) scale(1.42);margin:0 11px}
.gdk-app:hover+.gdk-app .gdk-ico{transform:translateY(-4px) scale(1.16);margin:0 3px}
.gdk-app:hover+.gdk-app+.gdk-app .gdk-ico{transform:translateY(-2px) scale(1.05);margin:0 1px}
.gdk-app:active .gdk-ico{transform:translateY(-6px) scale(1.3)}
.gdk-tip{position:absolute;bottom:calc(100% + 8px);left:50%;transform:translate(-50%,4px);padding:4px 8px;border-radius:7px;font-size:10px;font-weight:500;color:#f4f6fa;background:rgba(18,18,24,.9);border:1px solid rgba(255,255,255,.14);white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s}
.gdk-app:hover .gdk-tip{opacity:1;transform:translate(-50%,0)}
.gdk-sep{width:1px;height:38px;background:rgba(255,255,255,.18);margin:0 3px;align-self:center}
@media (max-width:540px){
.gdk-dock{gap:6px;padding:10px;border-radius:18px}
.gdk-ico{width:38px;height:38px;border-radius:11px}
.gdk-ico svg{width:18px;height:18px}
.gdk-app{height:48px}
.gdk-app:hover .gdk-ico{transform:translateY(-8px) scale(1.3);margin:0 6px}
.gdk-app:hover+.gdk-app .gdk-ico{margin:0 2px}
.gdk-app:hover+.gdk-app+.gdk-app .gdk-ico{margin:0}
.gdk-sep{height:30px}
}
@media (max-width:400px){
.gdk-dock{gap:4px;padding:8px}
.gdk-ico{width:31px;height:31px;border-radius:9px}
.gdk-ico svg{width:15px;height:15px}
.gdk-app{height:38px}
.gdk-app:hover .gdk-ico{transform:translateY(-6px) scale(1.2);margin:0 3px}
.gdk-app:hover+.gdk-app .gdk-ico{margin:0}
.gdk-sep{height:26px}
}
@media (prefers-reduced-motion:reduce){.gdk-ico,.gdk-tip{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.gdk');if(!root)return;
  root.querySelectorAll('.gdk-app').forEach(function(app){
    app.addEventListener('click',function(){
      var ico=app.querySelector('.gdk-ico');
      ico.animate([{transform:ico.style.transform||'none'},{transform:'translateY(-26px) scale(1.2)'},{transform:'translateY(0) scale(1)'}],{duration:520,easing:'cubic-bezier(.3,1.4,.5,1)'});
    });
  });
})();`,
      };
    },
  },
];
