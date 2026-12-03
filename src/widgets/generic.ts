import { escapeHtml as esc } from '../lib/doc';
import type { Widget } from '../lib/types';

const AVATAR_TONES: [string, string][] = [
  ['#e2ebdb', '#9db79f'],
  ['#ece2d3', '#c2a684'],
  ['#dfe6ee', '#96a9bd'],
  ['#eee0e1', '#c3989d'],
  ['#e5e1f0', '#a69bc8'],
  ['#eae5cf', '#b8ac79'],
];

function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('');
}

export const generic: Widget[] = [
  {
    id: 'gen-tabs',
    name: 'Underline Tabs',
    family: 'generic',
    blurb: 'Underline tabs with a sliding indicator that measures itself to each label, swapping panels in place.',
    tags: ['tabs', 'navigation', 'panels', 'indicator'],
    height: 340,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d3a' },
      { key: 'eyebrow', label: 'Eyebrow', type: 'text', value: 'Project atlas' },
    ],
    build(p) {
      const accent = String(p.accent);
      const eyebrow = esc(String(p.eyebrow) || 'Project atlas');
      return {
        html: `<div class="gtb">
  <span class="gtb-glow" aria-hidden="true"></span>
  <div class="gtb-card">
    <p class="gtb-eyebrow">${eyebrow}</p>
    <div class="gtb-tabs" role="tablist" aria-label="Project sections">
      <span class="gtb-ind" aria-hidden="true"></span>
      <button type="button" class="gtb-tab is-on" role="tab" aria-selected="true" aria-controls="gtb-p0" id="gtb-t0" tabindex="0">Overview</button>
      <button type="button" class="gtb-tab" role="tab" aria-selected="false" aria-controls="gtb-p1" id="gtb-t1" tabindex="-1">Details</button>
      <button type="button" class="gtb-tab" role="tab" aria-selected="false" aria-controls="gtb-p2" id="gtb-t2" tabindex="-1">Activity</button>
    </div>
    <div class="gtb-panels">
      <div class="gtb-panel is-on" role="tabpanel" id="gtb-p0" aria-labelledby="gtb-t0">
        <h3>Quiet by design</h3>
        <p>Every control is measured, aligned and left alone. The interface stays out of the way of the work.</p>
        <div class="gtb-meta"><span><strong>12</strong>screens</span><span><strong>4</strong>editors</span><span><strong>2m</strong>ago</span></div>
      </div>
      <div class="gtb-panel" role="tabpanel" id="gtb-p1" aria-labelledby="gtb-t1">
        <ul class="gtb-list">
          <li><span>01</span>Typography set in Instrument Sans</li>
          <li><span>02</span>Hairline rules at 12% ink</li>
          <li><span>03</span>Radii from 10 to 14 pixels</li>
        </ul>
      </div>
      <div class="gtb-panel" role="tabpanel" id="gtb-p2" aria-labelledby="gtb-t2">
        <div class="gtb-feed"><span class="gtb-dot"></span><p><strong>Mara</strong> renamed the file to <em>atlas-v3</em><small>12 minutes ago</small></p></div>
        <div class="gtb-feed"><span class="gtb-dot"></span><p><strong>Ilya</strong> approved the spacing pass<small>an hour ago</small></p></div>
      </div>
    </div>
  </div>
</div>`,
        css: `.gtb{position:relative;isolation:isolate;width:min(100%,440px);font-family:'Instrument Sans',system-ui,sans-serif;color:#17150f}
.gtb-glow{position:absolute;left:0;right:0;bottom:0;height:70%;background:radial-gradient(60% 100% at 50% 100%,${accent}33,transparent 72%);z-index:-1;pointer-events:none}
.gtb-card{position:relative;border:1px solid rgba(23,21,15,.12);border-radius:14px;background:linear-gradient(180deg,rgba(255,255,255,.78),rgba(255,255,255,.42));padding:20px;box-shadow:0 24px 50px -40px rgba(23,21,15,.55),inset 0 1px 0 rgba(255,255,255,.85)}
.gtb-eyebrow{margin:0 0 12px;font-size:10.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:rgba(23,21,15,.5)}
.gtb-tabs{position:relative;display:flex;gap:2px;border-bottom:1px solid rgba(23,21,15,.12)}
.gtb-ind{position:absolute;left:0;bottom:-1px;height:2px;width:0;background:${accent};border-radius:2px;transition:transform .4s cubic-bezier(.22,1,.36,1),width .4s cubic-bezier(.22,1,.36,1)}
.gtb-tab{position:relative;border:0;background:none;padding:10px 12px;font:600 12.5px 'Instrument Sans',sans-serif;color:rgba(23,21,15,.5);cursor:pointer;transition:color .2s}
.gtb-tab:hover{color:rgba(23,21,15,.78)}
.gtb-tab.is-on{color:#17150f}
.gtb-panels{padding-top:16px;min-height:138px}
.gtb-panel{display:none}
.gtb-panel.is-on{display:block;animation:gtb-in .32s cubic-bezier(.22,1,.36,1) both}
@keyframes gtb-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.gtb-panel h3{margin:0 0 6px;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:23px;letter-spacing:-.01em}
.gtb-panel p{margin:0;font-size:12.5px;line-height:1.55;color:rgba(23,21,15,.62)}
.gtb-meta{display:flex;gap:18px;margin-top:14px;padding-top:12px;border-top:1px solid rgba(23,21,15,.09);font-size:11px;color:rgba(23,21,15,.5)}
.gtb-meta strong{display:block;font-size:15px;font-weight:600;color:#17150f;font-variant-numeric:tabular-nums}
.gtb-list{list-style:none;margin:0;padding:0;display:grid;gap:9px;font-size:12.5px;color:rgba(23,21,15,.68)}
.gtb-list li{display:flex;align-items:center;gap:10px}
.gtb-list span{font-family:'JetBrains Mono',monospace;font-size:10px;color:${accent};border:1px solid rgba(23,21,15,.12);border-radius:6px;padding:2px 5px}
.gtb-feed{display:flex;gap:10px;padding:7px 0}
.gtb-dot{width:7px;height:7px;border-radius:50%;background:${accent};flex:none;margin-top:5px;box-shadow:0 0 0 3px ${accent}22}
.gtb-feed p{margin:0;font-size:12px;line-height:1.5;color:rgba(23,21,15,.62)}
.gtb-feed strong{color:#17150f;font-weight:600}
.gtb-feed em{font-style:normal;font-family:'JetBrains Mono',monospace;font-size:11px;color:${accent}}
.gtb-feed small{display:block;font-size:10px;color:rgba(23,21,15,.4);margin-top:2px}
.gtb button:focus-visible{outline:2px solid ${accent};outline-offset:2px;border-radius:6px}
@media (max-width:360px){.gtb-card{padding:16px}.gtb-tab{padding:9px 8px;font-size:11.5px}.gtb-panels{min-height:150px}}
@media (prefers-reduced-motion:reduce){.gtb-ind{transition:none}.gtb-panel.is-on{animation:none}}`,
        js: `(function(){
  var root=document.querySelector('.gtb');if(!root)return;
  var tabs=Array.prototype.slice.call(root.querySelectorAll('.gtb-tab'));
  var panels=Array.prototype.slice.call(root.querySelectorAll('.gtb-panel'));
  var ind=root.querySelector('.gtb-ind');
  function move(t){
    if(!t||!ind)return;
    ind.style.width=t.offsetWidth+'px';
    ind.style.transform='translateX('+t.offsetLeft+'px)';
  }
  function select(i,focus){
    tabs.forEach(function(t,j){
      var on=j===i;
      t.classList.toggle('is-on',on);
      t.setAttribute('aria-selected',on?'true':'false');
      t.tabIndex=on?0:-1;
    });
    panels.forEach(function(p,j){p.classList.toggle('is-on',j===i)});
    if(focus)tabs[i].focus();
    move(tabs[i]);
  }
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){select(i,false)});
    t.addEventListener('keydown',function(e){
      var k=e.key;
      if(k!=='ArrowRight'&&k!=='ArrowLeft'&&k!=='Home'&&k!=='End')return;
      e.preventDefault();
      var n=i;
      if(k==='ArrowRight')n=(i+1)%tabs.length;
      else if(k==='ArrowLeft')n=(i-1+tabs.length)%tabs.length;
      else if(k==='Home')n=0;
      else n=tabs.length-1;
      select(n,true);
    });
  });
  function init(){var on=root.querySelector('.gtb-tab.is-on')||tabs[0];if(on)move(on)}
  if(document.fonts&&document.fonts.ready){document.fonts.ready.then(init)}else{init()}
  window.addEventListener('resize',function(){move(root.querySelector('.gtb-tab.is-on'))});
})();`,
      };
    },
  },
  {
    id: 'gen-accordion',
    name: 'Smooth Accordion',
    family: 'generic',
    blurb: 'Four stacked rows that expand with a measured height animation while a plus icon rotates into a minus.',
    tags: ['accordion', 'disclosure', 'faq', 'height animation'],
    height: 400,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d3a' },
      { key: 'eyebrow', label: 'Eyebrow', type: 'text', value: 'Good to know' },
    ],
    build(p) {
      const accent = String(p.accent);
      const eyebrow = esc(String(p.eyebrow) || 'Good to know');
      return {
        html: `<div class="gac">
  <span class="gac-glow" aria-hidden="true"></span>
  <div class="gac-card">
    <p class="gac-eyebrow">${eyebrow}</p>
    <div class="gac-list">
      <div class="gac-item is-open">
        <button type="button" class="gac-btn" aria-expanded="true" aria-controls="gac-b0" id="gac-h0">
          <span class="gac-num">01</span><span class="gac-title">What is included</span><span class="gac-ico" aria-hidden="true"></span>
        </button>
        <div class="gac-body" id="gac-b0" role="region" aria-labelledby="gac-h0">
          <div class="gac-inner"><p>Ten widgets, their source, and every update. Each one ships as a single self-contained block with no runtime dependencies.</p></div>
        </div>
      </div>
      <div class="gac-item">
        <button type="button" class="gac-btn" aria-expanded="false" aria-controls="gac-b1" id="gac-h1">
          <span class="gac-num">02</span><span class="gac-title">Can I use it commercially</span><span class="gac-ico" aria-hidden="true"></span>
        </button>
        <div class="gac-body" id="gac-b1" role="region" aria-labelledby="gac-h1">
          <div class="gac-inner"><p>Yes. One licence covers unlimited client projects. The only thing we ask is that you do not resell the widgets as a library of your own.</p></div>
        </div>
      </div>
      <div class="gac-item">
        <button type="button" class="gac-btn" aria-expanded="false" aria-controls="gac-b2" id="gac-h2">
          <span class="gac-num">03</span><span class="gac-title">How do updates work</span><span class="gac-ico" aria-hidden="true"></span>
        </button>
        <div class="gac-body" id="gac-b2" role="region" aria-labelledby="gac-h2">
          <div class="gac-inner"><p>New widgets land in your account as they are finished. Existing code never changes underneath you, so nothing breaks overnight.</p></div>
        </div>
      </div>
      <div class="gac-item">
        <button type="button" class="gac-btn" aria-expanded="false" aria-controls="gac-b3" id="gac-h3">
          <span class="gac-num">04</span><span class="gac-title">Do you offer support</span><span class="gac-ico" aria-hidden="true"></span>
        </button>
        <div class="gac-body" id="gac-b3" role="region" aria-labelledby="gac-h3">
          <div class="gac-inner"><p>Every licence includes email support and a private changelog. Most questions are answered the same working day.</p></div>
        </div>
      </div>
    </div>
  </div>
</div>`,
        css: `.gac{position:relative;isolation:isolate;width:min(100%,440px);font-family:'Instrument Sans',system-ui,sans-serif;color:#17150f}
.gac-glow{position:absolute;inset:0 0 auto;height:60%;background:radial-gradient(60% 100% at 50% 0%,${accent}26,transparent 70%);z-index:-1;pointer-events:none}
.gac-card{position:relative;border:1px solid rgba(23,21,15,.12);border-radius:14px;background:linear-gradient(180deg,rgba(255,255,255,.78),rgba(255,255,255,.42));padding:18px;box-shadow:0 24px 50px -40px rgba(23,21,15,.55),inset 0 1px 0 rgba(255,255,255,.85)}
.gac-eyebrow{margin:0 0 8px;font-size:10.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:rgba(23,21,15,.5)}
.gac-list{border-top:1px solid rgba(23,21,15,.1)}
.gac-item{border-bottom:1px solid rgba(23,21,15,.1)}
.gac-btn{width:100%;display:flex;align-items:center;gap:12px;border:0;background:none;padding:13px 2px;cursor:pointer;text-align:left;color:#17150f;font:600 13px 'Instrument Sans',sans-serif}
.gac-num{font-family:'JetBrains Mono',monospace;font-size:10px;color:rgba(23,21,15,.4);width:18px;flex:none}
.gac-title{flex:1}
.gac-item.is-open .gac-num,.gac-item.is-open .gac-title{color:${accent}}
.gac-ico{position:relative;width:14px;height:14px;flex:none;color:rgba(23,21,15,.55);transition:transform .4s cubic-bezier(.22,1,.36,1),color .3s}
.gac-ico::before,.gac-ico::after{content:"";position:absolute;left:50%;top:50%;width:12px;height:1.5px;border-radius:2px;background:currentColor;transform:translate(-50%,-50%)}
.gac-ico::after{transform:translate(-50%,-50%) rotate(90deg);transition:opacity .3s,transform .4s}
.gac-item.is-open .gac-ico{transform:rotate(180deg);color:${accent}}
.gac-item.is-open .gac-ico::after{opacity:0;transform:translate(-50%,-50%) rotate(90deg) scaleX(.2)}
.gac-body{height:0;overflow:hidden;transition:height .42s cubic-bezier(.22,1,.36,1)}
.gac-item.is-open .gac-body{height:auto}
.gac-inner{padding:0 24px 14px 30px;font-size:12.5px;line-height:1.6;color:rgba(23,21,15,.6)}
.gac-inner p{margin:0}
.gac-btn:focus-visible{outline:2px solid ${accent};outline-offset:2px;border-radius:6px}
@media (max-width:360px){.gac-card{padding:14px}.gac-inner{padding-left:26px}}
@media (prefers-reduced-motion:reduce){.gac-body,.gac-ico,.gac-ico::after{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.gac');if(!root)return;
  var items=Array.prototype.slice.call(root.querySelectorAll('.gac-item'));
  function close(item){
    item.classList.remove('is-open');
    var b=item.querySelector('.gac-btn'),body=item.querySelector('.gac-body');
    if(b)b.setAttribute('aria-expanded','false');
    if(body)body.style.height='0px';
  }
  items.forEach(function(item){
    var btn=item.querySelector('.gac-btn');
    btn.addEventListener('click',function(){
      var open=item.classList.contains('is-open');
      items.forEach(close);
      if(!open){
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded','true');
        var body=item.querySelector('.gac-body');
        if(body)body.style.height=body.scrollHeight+'px';
      }
    });
  });
  function measure(){
    var open=root.querySelector('.gac-item.is-open .gac-body');
    if(open)open.style.height=open.scrollHeight+'px';
  }
  measure();
  if(document.fonts&&document.fonts.ready){document.fonts.ready.then(measure)}
  window.addEventListener('resize',measure);
})();`,
      };
    },
  },

  {
    id: 'gen-toast',
    name: 'Undo Toast',
    family: 'generic',
    blurb: 'A compact toast with an icon, an undo action and a progress line that pauses while you hover it.',
    tags: ['toast', 'notification', 'undo', 'progress'],
    height: 340,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d3a' },
      { key: 'message', label: 'Message', type: 'text', value: 'Project archived' },
    ],
    build(p) {
      const accent = String(p.accent);
      const message = esc(String(p.message) || 'Project archived');
      return {
        html: `<div class="gtt" data-gtt data-message="${message}">
  <span class="gtt-glow" aria-hidden="true"></span>
  <div class="gtt-card">
    <div class="gtt-top"><span class="gtt-kicker">Notifications</span><span class="gtt-live">Live</span></div>
    <div class="gtt-stack" data-stack aria-live="polite" aria-relevant="additions"></div>
    <button type="button" class="gtt-fire" data-fire>Show toast</button>
  </div>
</div>`,
        css: `.gtt{position:relative;isolation:isolate;width:min(100%,400px);font-family:'Instrument Sans',system-ui,sans-serif;color:#17150f}
.gtt-glow{position:absolute;right:0;top:0;width:70%;height:70%;background:radial-gradient(60% 60% at 70% 30%,${accent}2e,transparent 70%);z-index:-1;pointer-events:none}
.gtt-card{position:relative;border:1px solid rgba(23,21,15,.12);border-radius:14px;background:linear-gradient(180deg,rgba(255,255,255,.8),rgba(255,255,255,.44));padding:18px;box-shadow:0 24px 50px -40px rgba(23,21,15,.55),inset 0 1px 0 rgba(255,255,255,.85);display:flex;flex-direction:column;gap:12px}
.gtt-top{display:flex;align-items:center;justify-content:space-between}
.gtt-kicker{font-size:10.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:rgba(23,21,15,.5)}
.gtt-live{display:inline-flex;align-items:center;gap:5px;font-size:10px;color:rgba(23,21,15,.5)}
.gtt-live::before{content:"";width:6px;height:6px;border-radius:50%;background:${accent};box-shadow:0 0 0 3px ${accent}22}
.gtt-stack{min-height:140px;display:flex;flex-direction:column;gap:10px;justify-content:flex-start}
.gtt-toast{position:relative;display:flex;align-items:center;gap:10px;padding:11px 11px 11px 13px;border:1px solid rgba(23,21,15,.12);border-radius:12px;background:#fbf9f3;box-shadow:0 14px 26px -22px rgba(23,21,15,.5);overflow:hidden;animation:gtt-in .4s cubic-bezier(.22,1,.36,1) both}
@keyframes gtt-in{from{opacity:0;transform:translateY(-8px) scale(.98)}to{opacity:1;transform:none}}
.gtt-toast.is-out{animation:gtt-out .32s ease-in both}
@keyframes gtt-out{to{opacity:0;transform:translateX(18px) scale(.96)}}
.gtt-ico{width:26px;height:26px;flex:none;border-radius:8px;display:grid;place-items:center;background:${accent};color:#f7f4ec}
.gtt-txt{display:flex;flex-direction:column;gap:1px;min-width:0}
.gtt-txt strong{font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gtt-txt span{font-size:10.5px;color:rgba(23,21,15,.5);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gtt-undo{margin-left:auto;border:0;background:none;color:${accent};font:600 11px 'Instrument Sans',sans-serif;padding:5px 6px;border-radius:6px;cursor:pointer;flex:none}
.gtt-undo:hover{background:${accent}18}
.gtt-x{border:0;background:none;color:rgba(23,21,15,.4);font-size:14px;line-height:1;padding:4px 2px;cursor:pointer;border-radius:5px;flex:none}
.gtt-x:hover{color:#17150f;background:rgba(23,21,15,.06)}
.gtt-life{position:absolute;left:0;bottom:0;height:2px;width:100%;background:${accent};transform-origin:left;animation:gtt-life 5s linear forwards}
@keyframes gtt-life{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.gtt-fire{align-self:flex-start;border:1px solid rgba(23,21,15,.14);background:#17150f;color:#f7f4ec;border-radius:999px;padding:9px 16px;font:600 11.5px 'Instrument Sans',sans-serif;cursor:pointer;transition:transform .2s,background .2s}
.gtt-fire:hover{transform:translateY(-1px);background:#000}
.gtt button:focus-visible{outline:2px solid ${accent};outline-offset:2px}
.gtt-toast.is-undone .gtt-ico{background:rgba(23,21,15,.12);color:#17150f}
@media (max-width:360px){.gtt-card{padding:14px}.gtt-stack{min-height:132px}}
@media (prefers-reduced-motion:reduce){.gtt-toast,.gtt-toast.is-out,.gtt-life{animation:none}.gtt-life{display:none}}`,
        js: `(function(){
  var root=document.querySelector('.gtt');if(!root)return;
  var stack=root.querySelector('[data-stack]');
  var message=root.getAttribute('data-message')||'Project archived';
  function wire(t){
    var life=t.querySelector('.gtt-life');
    var timer=null,start=0,remaining=5000,paused=false;
    function dismiss(){
      if(t.classList.contains('is-out'))return;
      clearTimeout(timer);
      t.classList.add('is-out');
      setTimeout(function(){if(t.parentNode)t.parentNode.removeChild(t)},360);
    }
    function schedule(){
      start=Date.now();
      timer=setTimeout(dismiss,remaining);
    }
    function pause(){
      if(paused||!timer)return;
      paused=true;
      clearTimeout(timer);
      timer=null;
      remaining-=Date.now()-start;
      if(life)life.style.animationPlayState='paused';
    }
    function resume(){
      if(!paused)return;
      paused=false;
      if(life)life.style.animationPlayState='running';
      schedule();
    }
    t.addEventListener('mouseenter',pause);
    t.addEventListener('mouseleave',resume);
    t.addEventListener('focusin',pause);
    t.addEventListener('focusout',function(e){if(!t.contains(e.relatedTarget))resume()});
    t.querySelector('.gtt-x').addEventListener('click',dismiss);
    t.querySelector('.gtt-undo').addEventListener('click',function(){
      clearTimeout(timer);
      timer=null;
      t.classList.add('is-undone');
      t.querySelector('.gtt-msg').textContent='Change undone';
      t.querySelector('.gtt-sub').textContent='Nothing was lost.';
      if(life)life.style.display='none';
      setTimeout(dismiss,900);
    });
    schedule();
  }
  var icon='<span class="gtt-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span>';
  function make(text){
    var t=document.createElement('div');
    t.className='gtt-toast';
    t.setAttribute('role','status');
    t.innerHTML=icon+'<div class="gtt-txt"><strong class="gtt-msg"></strong><span class="gtt-sub">Just now</span></div><button type="button" class="gtt-undo">Undo</button><button type="button" class="gtt-x" aria-label="Dismiss notification">×</button><span class="gtt-life" aria-hidden="true"></span>';
    t.querySelector('.gtt-msg').textContent=text||message;
    stack.insertBefore(t,stack.firstChild);
    wire(t);
    while(stack.children.length>2){stack.removeChild(stack.lastElementChild)}
  }
  var extras=['Draft discarded','Version restored','Comment deleted'],n=0;
  root.querySelector('[data-fire]').addEventListener('click',function(){make(extras[n++%extras.length])});
  make();
})();`,
      };
    },
  },
  {
    id: 'gen-tooltip',
    name: 'Delayed Tooltip',
    family: 'generic',
    blurb: 'A trigger that reveals a positioned, arrowed tooltip on hover or focus after a short, deliberate delay.',
    tags: ['tooltip', 'hover', 'focus', 'keyboard'],
    height: 280,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d3a' },
      { key: 'label', label: 'Trigger label', type: 'text', value: 'Quick search' },
      { key: 'tip', label: 'Tooltip text', type: 'text', value: 'Search every file and setting' },
    ],
    build(p) {
      const accent = String(p.accent);
      const label = esc(String(p.label) || 'Quick search');
      const tip = esc(String(p.tip) || 'Search every file and setting');
      return {
        html: `<div class="gtp">
  <span class="gtp-glow" aria-hidden="true"></span>
  <div class="gtp-card">
    <p class="gtp-kicker">Tooltip</p>
    <p class="gtp-copy">Hover or tab to the button. The tooltip waits a beat, then lands above with an arrow.</p>
    <div class="gtp-anchor">
      <span class="gtp-holder">
        <button type="button" class="gtp-trigger" data-trigger aria-describedby="gtp-tip">
          <span class="gtp-key">⌘K</span>${label}
        </button>
        <div class="gtp-tip" id="gtp-tip" role="tooltip" data-tip>${tip}<span class="gtp-arrow" aria-hidden="true"></span></div>
      </span>
    </div>
  </div>
</div>`,
        css: `.gtp{position:relative;isolation:isolate;width:min(100%,400px);font-family:'Instrument Sans',system-ui,sans-serif;color:#17150f}
.gtp-glow{position:absolute;left:0;bottom:0;width:70%;height:70%;background:radial-gradient(60% 60% at 30% 80%,${accent}26,transparent 70%);z-index:-1;pointer-events:none}
.gtp-card{position:relative;border:1px solid rgba(23,21,15,.12);border-radius:14px;background:linear-gradient(180deg,rgba(255,255,255,.8),rgba(255,255,255,.44));padding:20px;box-shadow:0 24px 50px -40px rgba(23,21,15,.55),inset 0 1px 0 rgba(255,255,255,.85);display:flex;flex-direction:column;min-height:196px}
.gtp-kicker{margin:0 0 8px;font-size:10.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:rgba(23,21,15,.5)}
.gtp-copy{margin:0;font-size:12.5px;line-height:1.55;color:rgba(23,21,15,.6);max-width:30ch}
.gtp-anchor{position:relative;margin-top:auto;padding-top:34px}
.gtp-holder{position:relative;display:inline-block}
.gtp-trigger{display:inline-flex;align-items:center;gap:8px;border:1px solid rgba(23,21,15,.14);background:#fbf9f3;color:#17150f;border-radius:10px;padding:9px 13px;font:600 12px 'Instrument Sans',sans-serif;cursor:pointer;transition:border-color .2s,background .2s}
.gtp-trigger:hover{border-color:${accent};background:#fff}
.gtp-key{font-family:'JetBrains Mono',monospace;font-size:10px;color:${accent};border:1px solid rgba(23,21,15,.12);border-radius:5px;padding:2px 5px;background:${accent}12}
.gtp-tip{position:absolute;left:0;bottom:calc(100% + 10px);max-width:220px;padding:7px 10px;border-radius:8px;background:#17150f;color:#f7f4ec;font-size:11px;line-height:1.35;white-space:normal;opacity:0;visibility:hidden;transform:translateY(4px);transition:opacity .18s ease,transform .18s ease,visibility .18s;pointer-events:none;box-shadow:0 14px 26px -18px rgba(23,21,15,.8);z-index:2}
.gtp-tip.is-on{opacity:1;visibility:visible;transform:none}
.gtp-arrow{position:absolute;left:22px;bottom:-4px;width:8px;height:8px;background:#17150f;transform:rotate(45deg);border-radius:1px}
.gtp-trigger:focus-visible{outline:2px solid ${accent};outline-offset:3px}
@media (max-width:360px){.gtp-card{padding:16px;min-height:200px}}
@media (prefers-reduced-motion:reduce){.gtp-tip,.gtp-trigger{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.gtp');if(!root)return;
  var trigger=root.querySelector('[data-trigger]');
  var tip=root.querySelector('[data-tip]');
  var timer=null;
  function show(){
    clearTimeout(timer);
    timer=setTimeout(function(){tip.classList.add('is-on')},170);
  }
  function hide(){
    clearTimeout(timer);
    tip.classList.remove('is-on');
  }
  trigger.addEventListener('mouseenter',show);
  trigger.addEventListener('mouseleave',hide);
  trigger.addEventListener('focus',show);
  trigger.addEventListener('blur',hide);
  trigger.addEventListener('keydown',function(e){
    if(e.key==='Escape'){hide();trigger.blur()}
  });
})();`,
      };
    },
  },

  {
    id: 'gen-modal',
    name: 'Delete Dialog',
    family: 'generic',
    blurb: 'A destructive confirmation dialog with a blurred backdrop, escape to close and a two-stop focus loop.',
    tags: ['modal', 'dialog', 'destructive', 'focus trap'],
    height: 440,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#a33a2b' },
      { key: 'project', label: 'Project name', type: 'text', value: 'Sandbar Ridge' },
    ],
    build(p) {
      const accent = String(p.accent);
      const rawProject = String(p.project) || 'Sandbar Ridge';
      const project = esc(rawProject);
      const av = esc(initialsOf(rawProject));
      return {
        html: `<div class="gmd" data-gmd data-project="${project}">
  <span class="gmd-glow" aria-hidden="true"></span>
  <div class="gmd-page">
    <div class="gmd-row">
      <span class="gmd-av" aria-hidden="true">${av}</span>
      <div class="gmd-row-txt"><strong data-row-name>${project}</strong><span data-row-sub>Project · 4 members</span></div>
      <button type="button" class="gmd-del" data-open>Delete</button>
    </div>
    <p class="gmd-hint">Deleting a project removes its assets for everyone.</p>
  </div>
  <div class="gmd-backdrop" data-backdrop></div>
  <div class="gmd-dialog" role="dialog" aria-modal="true" aria-labelledby="gmd-title" aria-describedby="gmd-desc" data-dialog>
    <span class="gmd-warn" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4 2.8 20h18.4L12 4Z"/><path d="M12 10v4"/><path d="M12 17.2v.1"/></svg></span>
    <h3 id="gmd-title">Delete project?</h3>
    <p id="gmd-desc"><strong>${project}</strong> and its 128 assets will be removed for everyone. This cannot be undone.</p>
    <div class="gmd-actions">
      <button type="button" class="gmd-cancel" data-cancel>Cancel</button>
      <button type="button" class="gmd-confirm" data-confirm>Delete project</button>
    </div>
    <p class="gmd-note">Press Esc to close</p>
  </div>
</div>`,
        css: `.gmd{position:relative;isolation:isolate;width:min(100%,420px);min-height:340px;display:flex;align-items:center;font-family:'Instrument Sans',system-ui,sans-serif;color:#17150f}
.gmd-glow{position:absolute;left:0;right:0;top:0;height:60%;background:radial-gradient(60% 100% at 50% 0%,${accent}22,transparent 72%);z-index:-1;pointer-events:none}
.gmd-page{width:100%;border:1px solid rgba(23,21,15,.12);border-radius:14px;background:linear-gradient(180deg,rgba(255,255,255,.78),rgba(255,255,255,.44));padding:18px;box-shadow:0 24px 50px -40px rgba(23,21,15,.55),inset 0 1px 0 rgba(255,255,255,.85);transition:opacity .3s}
.gmd-row{display:flex;align-items:center;gap:11px}
.gmd-av{width:34px;height:34px;flex:none;border-radius:10px;display:grid;place-items:center;font:600 11px 'Instrument Sans',sans-serif;color:#17150f;background:linear-gradient(150deg,#e2ebdb,#9db79f)}
.gmd-row-txt{display:flex;flex-direction:column;gap:1px;min-width:0}
.gmd-row-txt strong{font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gmd-row-txt span{font-size:10.5px;color:rgba(23,21,15,.5)}
.gmd-del{margin-left:auto;border:1px solid rgba(23,21,15,.14);background:none;color:rgba(23,21,15,.7);border-radius:8px;padding:6px 10px;font:600 11px 'Instrument Sans',sans-serif;cursor:pointer;transition:border-color .2s,color .2s}
.gmd-del:hover{border-color:${accent};color:${accent}}
.gmd-del.is-restore{color:${accent};border-color:${accent}55}
.gmd-hint{margin:12px 0 0;font-size:10.5px;color:rgba(23,21,15,.42)}
.gmd-backdrop{position:absolute;inset:-8px;background:rgba(244,241,234,.55);backdrop-filter:blur(7px) saturate(120%);-webkit-backdrop-filter:blur(7px) saturate(120%);border-radius:18px;opacity:0;visibility:hidden;transition:opacity .3s,visibility .3s;z-index:2}
.gmd-dialog{position:absolute;left:50%;top:50%;width:min(calc(100% - 28px),330px);transform:translate(-50%,-46%) scale(.96);background:#fbf9f3;border:1px solid rgba(23,21,15,.14);border-radius:14px;padding:20px;box-shadow:0 34px 70px -30px rgba(23,21,15,.55),inset 0 1px 0 #fff;opacity:0;visibility:hidden;transition:opacity .28s,transform .32s cubic-bezier(.22,1,.36,1),visibility .28s;z-index:3}
.gmd.is-open .gmd-backdrop{opacity:1;visibility:visible}
.gmd.is-open .gmd-dialog{opacity:1;visibility:visible;transform:translate(-50%,-50%) scale(1)}
.gmd.is-open .gmd-page{opacity:.5}
.gmd-warn{display:grid;place-items:center;width:36px;height:36px;border-radius:10px;background:${accent}16;color:${accent};margin-bottom:12px}
.gmd-dialog h3{margin:0 0 6px;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:22px;letter-spacing:-.01em}
.gmd-dialog p{margin:0;font-size:12px;line-height:1.55;color:rgba(23,21,15,.6)}
.gmd-dialog p strong{color:#17150f;font-weight:600}
.gmd-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px}
.gmd-actions button{border-radius:9px;padding:10px 8px;font:600 11.5px 'Instrument Sans',sans-serif;cursor:pointer;transition:transform .2s,background .2s,border-color .2s}
.gmd-cancel{border:1px solid rgba(23,21,15,.16);background:none;color:#17150f}
.gmd-cancel:hover{background:rgba(23,21,15,.05)}
.gmd-confirm{border:1px solid ${accent};background:${accent};color:#f7f4ec;box-shadow:0 12px 22px -14px ${accent}}
.gmd-confirm:hover{transform:translateY(-1px)}
.gmd-confirm.is-busy{opacity:.75;cursor:default}
.gmd-note{margin:10px 0 0;text-align:center;font-size:9.5px;color:rgba(23,21,15,.36)}
.gmd button:focus-visible{outline:2px solid ${accent};outline-offset:2px}
@media (max-width:360px){.gmd-dialog{padding:16px}}
@media (max-width:340px){.gmd-actions{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.gmd-dialog,.gmd-backdrop,.gmd-page{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.gmd');if(!root)return;
  var dialog=root.querySelector('[data-dialog]');
  var page=root.querySelector('.gmd-page');
  var openBtn=root.querySelector('[data-open]');
  var cancel=root.querySelector('[data-cancel]');
  var confirm=root.querySelector('[data-confirm]');
  var nameEl=root.querySelector('[data-row-name]');
  var subEl=root.querySelector('[data-row-sub]');
  var project=root.getAttribute('data-project')||'Sandbar Ridge';
  var restoreMode=false;
  function open(){
    root.classList.add('is-open');
    page.setAttribute('aria-hidden','true');
    setTimeout(function(){cancel.focus()},40);
  }
  function close(){
    root.classList.remove('is-open');
    page.removeAttribute('aria-hidden');
    openBtn.focus();
  }
  openBtn.addEventListener('click',function(){
    if(restoreMode){
      restoreMode=false;
      if(nameEl)nameEl.textContent=project;
      if(subEl)subEl.textContent='Project · 4 members';
      openBtn.textContent='Delete';
      openBtn.classList.remove('is-restore');
      return;
    }
    open();
  });
  cancel.addEventListener('click',close);
  root.querySelector('[data-backdrop]').addEventListener('click',close);
  root.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&root.classList.contains('is-open')){e.preventDefault();close()}
  });
  dialog.addEventListener('keydown',function(e){
    if(e.key!=='Tab')return;
    if(e.shiftKey&&document.activeElement===cancel){e.preventDefault();confirm.focus()}
    else if(!e.shiftKey&&document.activeElement===confirm){e.preventDefault();cancel.focus()}
  });
  confirm.addEventListener('click',function(){
    if(confirm.classList.contains('is-busy'))return;
    confirm.classList.add('is-busy');
    confirm.textContent='Deleting…';
    setTimeout(function(){
      confirm.classList.remove('is-busy');
      confirm.textContent='Delete project';
      close();
      restoreMode=true;
      if(nameEl)nameEl.textContent='Project deleted';
      if(subEl)subEl.textContent='Removed just now · restorable';
      openBtn.textContent='Restore';
      openBtn.classList.add('is-restore');
    },900);
  });
  open();
})();`,
      };
    },
  },
  {
    id: 'gen-avatar-stack',
    name: 'Avatar Stack',
    family: 'generic',
    blurb: 'Overlapping initial avatars with CSS gradients, a plus-twelve chip and hover cards that lift to show names.',
    tags: ['avatars', 'stack', 'people', 'hover card'],
    height: 260,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d3a' },
      { key: 'names', label: 'Names (comma separated)', type: 'text', value: 'Nora Vance, Ilya Brandt, Mara Quist, Theo Renn, Suki Hale, Owen Park' },
    ],
    build(p) {
      const accent = String(p.accent);
      const parsed = String(p.names)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const names = parsed.length ? parsed : ['Nora Vance'];
      const visible = names.slice(0, 6);
      const extra = 12 + Math.max(0, names.length - 6);
      return {
        html: `<div class="gav" data-gav>
  <span class="gav-glow" aria-hidden="true"></span>
  <div class="gav-card">
    <div class="gav-head"><span class="gav-kicker">In the loop</span><span class="gav-count">${names.length + 12} people</span></div>
    <div class="gav-stack" data-stack>
      ${visible
        .map((n, i) => {
          const tone = AVATAR_TONES[i % AVATAR_TONES.length];
          return '<button type="button" class="gav-av" style="--g1:' + tone[0] + ';--g2:' + tone[1] + '" aria-label="' + esc(n) + '" aria-pressed="false" data-name="' + esc(n) + '"><span class="gav-ini">' + esc(initialsOf(n)) + '</span><span class="gav-tip" aria-hidden="true">' + esc(n) + '</span></button>';
        })
        .join('')}
      <span class="gav-more" role="img" aria-label="${extra} more people">+${extra}</span>
    </div>
    <p class="gav-note" data-note>Hover or focus an avatar for a name. Click to pick.</p>
  </div>
</div>`,
        css: `.gav{position:relative;isolation:isolate;width:min(100%,400px);font-family:'Instrument Sans',system-ui,sans-serif;color:#17150f}
.gav-glow{position:absolute;left:0;top:0;width:64%;height:64%;background:radial-gradient(60% 60% at 30% 30%,${accent}26,transparent 70%);z-index:-1;pointer-events:none}
.gav-card{position:relative;border:1px solid rgba(23,21,15,.12);border-radius:14px;background:linear-gradient(180deg,rgba(255,255,255,.8),rgba(255,255,255,.44));padding:18px;box-shadow:0 24px 50px -40px rgba(23,21,15,.55),inset 0 1px 0 rgba(255,255,255,.85)}
.gav-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:26px}
.gav-kicker{font-size:10.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:rgba(23,21,15,.5)}
.gav-count{font-size:10.5px;color:rgba(23,21,15,.42);font-variant-numeric:tabular-nums}
.gav-stack{display:flex;align-items:center;padding:8px 0 4px}
.gav-av{position:relative;width:44px;height:44px;flex:none;margin-left:-12px;border:2px solid #fbf9f3;border-radius:50%;background:linear-gradient(150deg,var(--g1),var(--g2));display:grid;place-items:center;cursor:pointer;padding:0;transition:transform .28s cubic-bezier(.22,1,.36,1),box-shadow .28s;z-index:1}
.gav-av:first-child{margin-left:0}
.gav-av:hover,.gav-av:focus-visible{transform:translateY(-7px);z-index:6;box-shadow:0 14px 22px -12px rgba(23,21,15,.55)}
.gav-av.is-picked{box-shadow:0 0 0 2px ${accent}}
.gav-ini{font:600 13px 'Instrument Sans',sans-serif;color:rgba(23,21,15,.82);letter-spacing:.02em}
.gav-tip{position:absolute;left:50%;bottom:calc(100% + 7px);transform:translate(-50%,4px);background:#17150f;color:#f7f4ec;font-size:10px;font-weight:500;padding:5px 8px;border-radius:6px;white-space:nowrap;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .18s,transform .18s,visibility .18s;z-index:9;box-shadow:0 12px 20px -14px rgba(23,21,15,.8)}
.gav-tip::after{content:"";position:absolute;left:50%;top:100%;margin-left:-4px;border:4px solid transparent;border-top-color:#17150f}
.gav-av:hover .gav-tip,.gav-av:focus-visible .gav-tip{opacity:1;visibility:visible;transform:translate(-50%,0)}
.gav-av:first-child .gav-tip{left:-4px;transform:translate(0,4px)}
.gav-av:first-child:hover .gav-tip,.gav-av:first-child:focus-visible .gav-tip{transform:translate(0,0)}
.gav-av:first-child .gav-tip::after{left:24px}
.gav-more{width:44px;height:44px;flex:none;margin-left:-12px;border-radius:50%;border:2px solid #fbf9f3;background:${accent};color:#f7f4ec;display:grid;place-items:center;font:600 11.5px 'Instrument Sans',sans-serif;position:relative;z-index:0}
.gav-note{margin:14px 0 0;font-size:11px;color:rgba(23,21,15,.45);min-height:16px}
.gav-av:focus-visible{outline:2px solid ${accent};outline-offset:3px}
@media (max-width:360px){.gav-card{padding:14px}.gav-av,.gav-more{width:38px;height:38px;margin-left:-11px}.gav-ini{font-size:11.5px}.gav-av:first-child{margin-left:0}}
@media (prefers-reduced-motion:reduce){.gav-av,.gav-tip{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.gav');if(!root)return;
  var note=root.querySelector('[data-note]');
  root.querySelectorAll('.gav-av').forEach(function(b){
    b.addEventListener('click',function(){
      var on=b.classList.toggle('is-picked');
      b.setAttribute('aria-pressed',on?'true':'false');
      if(note)note.textContent=on?b.getAttribute('data-name')+' picked':'Hover or focus an avatar for a name. Click to pick.';
    });
  });
})();`,
      };
    },
  },

  {
    id: 'gen-progress',
    name: 'Staged Progress',
    family: 'generic',
    blurb: 'A determinate upload bar that advances through named stages to one hundred percent, then reports done.',
    tags: ['progress', 'upload', 'stages', 'status'],
    height: 280,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d3a' },
      { key: 'file', label: 'File name', type: 'text', value: 'field-notes.pdf' },
    ],
    build(p) {
      const accent = String(p.accent);
      const file = esc(String(p.file) || 'field-notes.pdf');
      return {
        html: `<div class="gpg" data-gpg>
  <span class="gpg-glow" aria-hidden="true"></span>
  <div class="gpg-card">
    <div class="gpg-head">
      <div class="gpg-file"><span class="gpg-kicker" data-kicker>Upload</span><strong data-file>${file}</strong></div>
      <span class="gpg-pct" data-pct>0%</span>
    </div>
    <div class="gpg-track" role="progressbar" aria-label="Upload progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" data-bar>
      <span class="gpg-fill" data-fill></span>
    </div>
    <div class="gpg-foot"><span data-status>Ready when you are</span><span>2.4 MB</span></div>
    <button type="button" class="gpg-btn" data-go>Start upload</button>
  </div>
</div>`,
        css: `.gpg{position:relative;isolation:isolate;width:min(100%,400px);font-family:'Instrument Sans',system-ui,sans-serif;color:#17150f}
.gpg-glow{position:absolute;left:0;bottom:0;width:80%;height:66%;background:radial-gradient(60% 60% at 40% 80%,${accent}26,transparent 70%);z-index:-1;pointer-events:none}
.gpg-card{position:relative;border:1px solid rgba(23,21,15,.12);border-radius:14px;background:linear-gradient(180deg,rgba(255,255,255,.8),rgba(255,255,255,.44));padding:20px;box-shadow:0 24px 50px -40px rgba(23,21,15,.55),inset 0 1px 0 rgba(255,255,255,.85)}
.gpg-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px}
.gpg-kicker{display:block;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:rgba(23,21,15,.45);margin-bottom:3px}
.gpg-file{min-width:0;flex:1}
.gpg-file strong{display:block;font-size:13px;font-weight:600;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gpg-pct{flex:none;font-family:'JetBrains Mono',monospace;font-size:26px;font-weight:600;letter-spacing:-.04em;font-variant-numeric:tabular-nums;color:#17150f;line-height:1}
.gpg-track{position:relative;height:8px;border-radius:999px;background:rgba(23,21,15,.1);margin:16px 0 10px;overflow:hidden}
.gpg-fill{display:block;height:100%;width:0;border-radius:999px;background:linear-gradient(90deg,${accent},${accent}cc);transition:width .5s cubic-bezier(.22,1,.36,1)}
.gpg.is-busy .gpg-fill{background-image:linear-gradient(90deg,${accent},#f7f4ec 50%,${accent});background-size:200% 100%;animation:gpg-shimmer 1.4s linear infinite}
@keyframes gpg-shimmer{to{background-position:-200% 0}}
.gpg-foot{display:flex;align-items:center;justify-content:space-between;font-size:10.5px;color:rgba(23,21,15,.45)}
.gpg-btn{margin-top:16px;width:100%;border:1px solid #17150f;background:#17150f;color:#f7f4ec;border-radius:10px;padding:11px;font:600 12px 'Instrument Sans',sans-serif;cursor:pointer;transition:transform .2s,background .2s,opacity .2s}
.gpg-btn:hover:not(:disabled){transform:translateY(-1px);background:#000}
.gpg-btn:disabled{opacity:.6;cursor:default}
.gpg.is-done .gpg-btn{background:${accent};border-color:${accent};color:#f7f4ec}
.gpg.is-done .gpg-pct{color:${accent}}
.gpg-btn:focus-visible{outline:2px solid ${accent};outline-offset:2px}
@media (max-width:360px){.gpg-card{padding:16px}.gpg-pct{font-size:22px}}
@media (prefers-reduced-motion:reduce){.gpg-fill{transition:none}.gpg.is-busy .gpg-fill{animation:none}}`,
        js: `(function(){
  var root=document.querySelector('.gpg');if(!root)return;
  var btn=root.querySelector('[data-go]');
  var fill=root.querySelector('[data-fill]');
  var bar=root.querySelector('[data-bar]');
  var pct=root.querySelector('[data-pct]');
  var status=root.querySelector('[data-status]');
  var kicker=root.querySelector('[data-kicker]');
  var stages=[{v:12,t:'Preparing…'},{v:34,t:'Uploading…'},{v:58,t:'Uploading…'},{v:79,t:'Processing…'},{v:100,t:'Done'}];
  var running=false;
  function set(v,label){
    fill.style.width=v+'%';
    pct.textContent=v+'%';
    bar.setAttribute('aria-valuenow',String(v));
    if(label)status.textContent=label;
  }
  btn.addEventListener('click',function(){
    if(running)return;
    running=true;
    btn.disabled=true;
    btn.textContent='Uploading…';
    kicker.textContent='Uploading';
    root.classList.add('is-busy');
    root.classList.remove('is-done');
    var i=0;
    function step(){
      var s=stages[i];
      set(s.v,s.t);
      i++;
      if(i<stages.length){
        setTimeout(step,520+(i%2)*180);
      } else {
        running=false;
        root.classList.remove('is-busy');
        root.classList.add('is-done');
        kicker.textContent='Complete';
        btn.disabled=false;
        btn.textContent='Done';
        setTimeout(function(){btn.textContent='Upload again'},1600);
      }
    }
    setTimeout(step,260);
  });
})();`,
      };
    },
  },
  {
    id: 'gen-otp',
    name: 'Six-box OTP',
    family: 'generic',
    blurb: 'A six-cell code input that advances, deletes backwards, accepts a pasted code and resolves to verified.',
    tags: ['otp', 'input', 'verification', 'keyboard'],
    height: 320,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d3a' },
      { key: 'recipient', label: 'Sent to', type: 'text', value: '•••• 4821' },
    ],
    build(p) {
      const accent = String(p.accent);
      const recipient = esc(String(p.recipient) || '•••• 4821');
      return {
        html: `<div class="got" data-got>
  <span class="got-glow" aria-hidden="true"></span>
  <div class="got-card">
    <p class="got-kicker">Two-factor</p>
    <h3>Enter the 6-digit code</h3>
    <p class="got-sub">Sent to <strong>${recipient}</strong></p>
    <div class="got-row" role="group" aria-label="One-time passcode">
      ${[0, 1, 2, 3, 4, 5]
        .map((i) => '<input class="got-box" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="1" aria-label="Digit ' + (i + 1) + ' of 6" data-i="' + i + '" autocomplete="' + (i === 0 ? 'one-time-code' : 'off') + '" />')
        .join('')}
    </div>
    <div class="got-foot">
      <span class="got-state" data-state aria-live="polite">Waiting for code</span>
      <button type="button" class="got-verify" data-verify disabled>Verify</button>
    </div>
  </div>
</div>`,
        css: `.got{position:relative;isolation:isolate;width:min(100%,380px);font-family:'Instrument Sans',system-ui,sans-serif;color:#17150f}
.got-glow{position:absolute;right:0;top:0;width:66%;height:66%;background:radial-gradient(60% 60% at 70% 30%,${accent}26,transparent 70%);z-index:-1;pointer-events:none}
.got-card{position:relative;border:1px solid rgba(23,21,15,.12);border-radius:14px;background:linear-gradient(180deg,rgba(255,255,255,.8),rgba(255,255,255,.44));padding:20px;box-shadow:0 24px 50px -40px rgba(23,21,15,.55),inset 0 1px 0 rgba(255,255,255,.85)}
.got-kicker{margin:0 0 6px;font-size:10.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:${accent}}
.got-card h3{margin:0 0 4px;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:21px;letter-spacing:-.01em}
.got-sub{margin:0 0 16px;font-size:11px;color:rgba(23,21,15,.5)}
.got-sub strong{color:#17150f;font-weight:600}
.got-row{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
.got-box{width:100%;height:48px;text-align:center;border:1px solid rgba(23,21,15,.16);border-radius:10px;background:#fbf9f3;color:#17150f;font:600 17px 'JetBrains Mono',monospace;outline:none;transition:border-color .2s,box-shadow .2s,background .2s;padding:0;-webkit-appearance:none;appearance:none}
.got-box:focus{border-color:${accent};box-shadow:0 0 0 3px ${accent}22;background:#fff}
.got-box.is-filled{border-color:rgba(23,21,15,.34)}
.got.is-busy .got-box{opacity:.7}
.got.is-done .got-box{border-color:${accent};background:${accent}12;color:${accent}}
.got-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:16px}
.got-state{font-size:10.5px;color:rgba(23,21,15,.45)}
.got-verify{border:1px solid #17150f;background:#17150f;color:#f7f4ec;border-radius:9px;padding:8px 14px;font:600 11.5px 'Instrument Sans',sans-serif;cursor:pointer;transition:background .2s,opacity .2s,transform .2s}
.got-verify:hover:not(:disabled){transform:translateY(-1px);background:#000}
.got-verify:disabled{opacity:.32;cursor:default}
.got.is-done .got-verify{background:${accent};border-color:${accent};opacity:1}
.got-box:focus-visible,.got-verify:focus-visible{outline:2px solid ${accent};outline-offset:2px}
@media (max-width:360px){.got-card{padding:15px}.got-row{gap:4px}.got-box{height:44px;font-size:15px}}
@media (prefers-reduced-motion:reduce){.got-box,.got-verify{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.got');if(!root)return;
  var boxes=Array.prototype.slice.call(root.querySelectorAll('.got-box'));
  var state=root.querySelector('[data-state]');
  var btn=root.querySelector('[data-verify]');
  function value(){return boxes.map(function(b){return b.value}).join('')}
  function sync(){
    var v=value();
    btn.disabled=v.length!==boxes.length;
    if(!root.classList.contains('is-done')){
      state.textContent=v.length?v.length+' of '+boxes.length+' digits':'Waiting for code';
    }
  }
  function setBox(i,ch){
    var b=boxes[i];if(!b)return;
    b.value=ch;
    b.classList.toggle('is-filled',!!ch);
  }
  boxes.forEach(function(b,i){
    b.addEventListener('input',function(){
      var v=b.value.replace(/\D/g,'');
      if(v.length>1){
        for(var j=0;j<v.length&&i+j<boxes.length;j++)setBox(i+j,v.charAt(j));
        var next=Math.min(i+v.length,boxes.length-1);
        boxes[next].focus();
      } else {
        setBox(i,v.slice(0,1));
        if(v&&i<boxes.length-1)boxes[i+1].focus();
      }
      sync();
    });
    b.addEventListener('keydown',function(e){
      if(e.key==='Backspace'){
        if(b.value){setBox(i,'');e.preventDefault();sync()}
        else if(i>0){setBox(i-1,'');boxes[i-1].focus();e.preventDefault();sync()}
      } else if(e.key==='ArrowLeft'&&i>0){e.preventDefault();boxes[i-1].focus()}
      else if(e.key==='ArrowRight'&&i<boxes.length-1){e.preventDefault();boxes[i+1].focus()}
      else if(e.key==='Enter'){e.preventDefault();if(!btn.disabled)btn.click()}
    });
    b.addEventListener('focus',function(){if(b.select)b.select()});
    b.addEventListener('paste',function(e){
      e.preventDefault();
      var data=(e.clipboardData||window.clipboardData).getData('text')||'';
      var digits=data.replace(/\D/g,'').slice(0,boxes.length);
      if(!digits)return;
      var start=i;
      for(var j=0;j<digits.length&&start+j<boxes.length;j++)setBox(start+j,digits.charAt(j));
      var last=Math.min(start+digits.length,boxes.length)-1;
      boxes[last].focus();
      sync();
    });
  });
  btn.addEventListener('click',function(){
    if(btn.disabled||root.classList.contains('is-done'))return;
    btn.disabled=true;
    btn.textContent='Verifying…';
    state.textContent='Checking code';
    root.classList.add('is-busy');
    setTimeout(function(){
      root.classList.remove('is-busy');
      root.classList.add('is-done');
      btn.textContent='Verified';
      state.textContent='Code accepted';
      boxes.forEach(function(b){b.disabled=true;b.classList.add('is-filled')});
    },900);
  });
  sync();
})();`,
      };
    },
  },

  {
    id: 'gen-copy-button',
    name: 'Copy Snippet',
    family: 'generic',
    blurb: 'A clipboard button whose copy icon morphs into a check while the label flips to copied and back.',
    tags: ['clipboard', 'copy', 'snippet', 'micro-interaction'],
    height: 300,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d3a' },
      { key: 'snippet', label: 'Snippet', type: 'textarea', value: 'npm i wowdgits' },
    ],
    build(p) {
      const accent = String(p.accent);
      const snippet = esc(String(p.snippet) || 'npm i wowdgits');
      return {
        html: `<div class="gcp" data-gcp>
  <span class="gcp-glow" aria-hidden="true"></span>
  <div class="gcp-card">
    <div class="gcp-code">
      <div class="gcp-bar"><span class="gcp-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="gcp-lang">shell</span></div>
      <pre class="gcp-pre" data-code>${snippet}</pre>
    </div>
    <button type="button" class="gcp-btn" data-copy>
      <span class="gcp-ic" aria-hidden="true">
        <svg class="gcp-ic-copy" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg>
        <svg class="gcp-ic-check" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
      </span>
      <span class="gcp-label" data-label aria-live="polite">Copy snippet</span>
    </button>
  </div>
</div>`,
        css: `.gcp{position:relative;isolation:isolate;width:min(100%,400px);font-family:'Instrument Sans',system-ui,sans-serif;color:#17150f}
.gcp-glow{position:absolute;left:0;bottom:0;width:74%;height:70%;background:radial-gradient(60% 60% at 30% 80%,${accent}26,transparent 70%);z-index:-1;pointer-events:none}
.gcp-card{position:relative;border:1px solid rgba(23,21,15,.12);border-radius:14px;background:linear-gradient(180deg,rgba(255,255,255,.8),rgba(255,255,255,.44));padding:18px;box-shadow:0 24px 50px -40px rgba(23,21,15,.55),inset 0 1px 0 rgba(255,255,255,.85)}
.gcp-code{border-radius:11px;background:#17150f;overflow:hidden;border:1px solid rgba(23,21,15,.5)}
.gcp-bar{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;border-bottom:1px solid rgba(247,244,236,.1)}
.gcp-dots{display:inline-flex;gap:4px}
.gcp-dots i{width:6px;height:6px;border-radius:50%;background:rgba(247,244,236,.28);display:block}
.gcp-dots i:first-child{background:${accent}}
.gcp-lang{font-family:'JetBrains Mono',monospace;font-size:9.5px;letter-spacing:.08em;text-transform:uppercase;color:rgba(247,244,236,.42)}
.gcp-pre{margin:0;padding:13px 14px 15px;font:400 12px/1.6 'JetBrains Mono',monospace;color:#f7f4ec;white-space:pre-wrap;word-break:break-word;max-height:86px;overflow:hidden}
.gcp-btn{display:inline-flex;align-items:center;gap:9px;margin-top:14px;border:1px solid rgba(23,21,15,.16);background:#fbf9f3;color:#17150f;border-radius:10px;padding:10px 14px;font:600 12px 'Instrument Sans',sans-serif;cursor:pointer;transition:border-color .2s,background .2s,color .2s,transform .2s}
.gcp-btn:hover{border-color:${accent};transform:translateY(-1px)}
.gcp-btn.is-done{background:${accent};border-color:${accent};color:#f7f4ec}
.gcp-ic{position:relative;width:16px;height:16px;flex:none;display:block}
.gcp-ic svg{position:absolute;inset:0;width:16px;height:16px;transition:opacity .25s,transform .3s cubic-bezier(.22,1,.36,1)}
.gcp-ic-check{opacity:0;transform:scale(.4) rotate(-30deg)}
.gcp-btn.is-done .gcp-ic-copy{opacity:0;transform:scale(.4) rotate(30deg)}
.gcp-btn.is-done .gcp-ic-check{opacity:1;transform:none}
.gcp-label{min-width:86px;text-align:left}
.gcp-btn:focus-visible{outline:2px solid ${accent};outline-offset:3px}
@media (max-width:360px){.gcp-card{padding:14px}.gcp-pre{font-size:11px;max-height:74px}}
@media (prefers-reduced-motion:reduce){.gcp-ic svg,.gcp-btn{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.gcp');if(!root)return;
  var btn=root.querySelector('[data-copy]');
  var code=root.querySelector('[data-code]');
  var label=root.querySelector('[data-label]');
  var timer=null;
  function done(ok){
    btn.classList.toggle('is-done',ok);
    label.textContent=ok?'Copied':'Press Ctrl+C';
    clearTimeout(timer);
    timer=setTimeout(function(){
      btn.classList.remove('is-done');
      label.textContent='Copy snippet';
    },1800);
  }
  function fallback(text){
    var ta=document.createElement('textarea');
    ta.value=text;
    ta.setAttribute('readonly','');
    ta.style.position='fixed';
    ta.style.top='-1000px';
    document.body.appendChild(ta);
    ta.select();
    var ok=false;
    try{ok=document.execCommand('copy')}catch(e){ok=false}
    document.body.removeChild(ta);
    done(ok);
  }
  btn.addEventListener('click',function(){
    var text=code?(code.textContent||''):'';
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(function(){done(true)},function(){fallback(text)});
    } else {
      fallback(text);
    }
  });
})();`,
      };
    },
  },
  {
    id: 'gen-pagination',
    name: 'Sliding Pagination',
    family: 'generic',
    blurb: 'A page list that windows itself with ellipses and slides one accent pill between the active numbers.',
    tags: ['pagination', 'pages', 'navigation', 'ellipsis'],
    height: 260,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d3a' },
      { key: 'pages', label: 'Total pages', type: 'range', value: 12, min: 5, max: 20, step: 1 },
    ],
    build(p) {
      const accent = String(p.accent);
      const total = Math.max(5, Math.min(20, Number(p.pages) || 12));
      return {
        html: `<div class="gpn" data-gpn data-total="${total}">
  <span class="gpn-glow" aria-hidden="true"></span>
  <div class="gpn-card">
    <div class="gpn-meta"><span class="gpn-kicker">Pagination</span><span data-summary>1 of ${total}</span></div>
    <nav class="gpn-nav" aria-label="Pagination" data-nav>
      <button type="button" class="gpn-arrow" data-prev aria-label="Previous page"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>
      <div class="gpn-pages" data-pages><span class="gpn-pill" aria-hidden="true" data-pill></span></div>
      <button type="button" class="gpn-arrow" data-next aria-label="Next page"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>
    </nav>
    <p class="gpn-note" data-note>Showing items 1–10 of ${total * 10}</p>
  </div>
</div>`,
        css: `.gpn{position:relative;isolation:isolate;width:min(100%,400px);font-family:'Instrument Sans',system-ui,sans-serif;color:#17150f}
.gpn-glow{position:absolute;left:50%;bottom:0;width:80%;height:70%;transform:translateX(-50%);background:radial-gradient(60% 60% at 50% 80%,${accent}26,transparent 70%);z-index:-1;pointer-events:none}
.gpn-card{position:relative;border:1px solid rgba(23,21,15,.12);border-radius:14px;background:linear-gradient(180deg,rgba(255,255,255,.8),rgba(255,255,255,.44));padding:18px;box-shadow:0 24px 50px -40px rgba(23,21,15,.55),inset 0 1px 0 rgba(255,255,255,.85)}
.gpn-meta{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}
.gpn-kicker{font-size:10.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:rgba(23,21,15,.5)}
.gpn-meta [data-summary]{font-family:'JetBrains Mono',monospace;font-size:10.5px;color:rgba(23,21,15,.5)}
.gpn-nav{display:flex;align-items:center;gap:8px}
.gpn-arrow{width:32px;height:32px;flex:none;display:grid;place-items:center;border:1px solid rgba(23,21,15,.14);background:#fbf9f3;border-radius:9px;color:#17150f;cursor:pointer;transition:border-color .2s,background .2s,opacity .2s}
.gpn-arrow:hover:not(:disabled){border-color:${accent};background:#fff}
.gpn-arrow:disabled{opacity:.3;cursor:default}
.gpn-pages{position:relative;display:flex;align-items:center;justify-content:center;gap:2px;flex:1;min-width:0}
.gpn-pill{position:absolute;left:0;top:50%;height:30px;width:0;margin-top:-15px;border-radius:999px;background:${accent};transition:transform .42s cubic-bezier(.22,1,.36,1),width .42s cubic-bezier(.22,1,.36,1),opacity .2s;opacity:0;pointer-events:none}
.gpn-page{position:relative;z-index:1;min-width:30px;height:30px;padding:0 6px;border:0;background:none;border-radius:999px;font:600 12px 'Instrument Sans',sans-serif;color:rgba(23,21,15,.55);cursor:pointer;transition:color .25s}
.gpn-page:hover{color:#17150f}
.gpn-page.is-on{color:#f7f4ec}
.gpn-gap{position:relative;z-index:1;width:14px;text-align:center;font-size:11px;color:rgba(23,21,15,.35);user-select:none}
.gpn-note{margin:12px 0 0;font-size:10.5px;color:rgba(23,21,15,.42)}
.gpn button:focus-visible{outline:2px solid ${accent};outline-offset:2px}
@media (max-width:360px){.gpn-card{padding:14px}.gpn-nav{gap:5px}.gpn-arrow{width:28px;height:28px}.gpn-page{min-width:24px;height:28px;font-size:11px;padding:0 3px}.gpn-gap{width:8px}.gpn-pill{height:28px;margin-top:-14px}}
@media (prefers-reduced-motion:reduce){.gpn-pill{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.gpn');if(!root)return;
  var nav=root.querySelector('[data-nav]');
  var pages=root.querySelector('[data-pages]');
  var pill=root.querySelector('[data-pill]');
  var prev=root.querySelector('[data-prev]');
  var next=root.querySelector('[data-next]');
  var summary=root.querySelector('[data-summary]');
  var note=root.querySelector('[data-note]');
  var total=parseInt(root.getAttribute('data-total'),10)||12;
  var current=1;
  function list(){
    if(total<=7){
      var all=[];
      for(var i=1;i<=total;i++)all.push(i);
      return all;
    }
    var out=[1];
    var start=Math.max(2,current-1);
    var end=Math.min(total-1,current+1);
    if(start>2)out.push('gap');
    for(var j=start;j<=end;j++)out.push(j);
    if(end<total-1)out.push('gap');
    out.push(total);
    return out;
  }
  function place(){
    var on=pages.querySelector('.gpn-page.is-on');
    if(!on){pill.style.opacity='0';return}
    pill.style.opacity='1';
    pill.style.width=on.offsetWidth+'px';
    pill.style.transform='translateX('+on.offsetLeft+'px)';
  }
  function render(){
    var hadFocus=document.activeElement&&document.activeElement.classList&&document.activeElement.classList.contains('gpn-page');
    Array.prototype.slice.call(pages.querySelectorAll('.gpn-page,.gpn-gap')).forEach(function(n){n.parentNode.removeChild(n)});
    list().forEach(function(item){
      if(item==='gap'){
        var s=document.createElement('span');
        s.className='gpn-gap';
        s.textContent='…';
        s.setAttribute('aria-hidden','true');
        pages.appendChild(s);
        return;
      }
      var b=document.createElement('button');
      b.type='button';
      b.className='gpn-page';
      b.textContent=String(item);
      b.setAttribute('aria-label','Page '+item);
      if(item===current){b.classList.add('is-on');b.setAttribute('aria-current','page')}
      b.addEventListener('click',function(){go(item)});
      pages.appendChild(b);
    });
    prev.disabled=current===1;
    next.disabled=current===total;
    summary.textContent=current+' of '+total;
    if(note)note.textContent='Showing items '+(current*10-9)+'–'+(current*10)+' of '+(total*10);
    if(hadFocus){var active=pages.querySelector('.gpn-page.is-on');if(active)active.focus()}
    requestAnimationFrame(place);
  }
  function go(n){
    if(n<1||n>total||n===current)return;
    current=n;
    render();
  }
  prev.addEventListener('click',function(){go(current-1)});
  next.addEventListener('click',function(){go(current+1)});
  nav.addEventListener('keydown',function(e){
    if(e.key==='ArrowLeft'){e.preventDefault();go(current-1)}
    else if(e.key==='ArrowRight'){e.preventDefault();go(current+1)}
  });
  if(document.fonts&&document.fonts.ready){document.fonts.ready.then(place)}else{place()}
  window.addEventListener('resize',place);
  render();
})();`,
      };
    },
  },
];
