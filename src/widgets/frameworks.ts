import { LIB } from '../lib/deps';
import { escapeHtml as esc } from '../lib/doc';
import type { Widget } from '../lib/types';

const CHECK = `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`;

export const frameworks: Widget[] = [
  {
    id: 'dai-stats',
    name: 'daisyUI Stats Panel',
    family: 'frameworks',
    blurb:
      'A daisyUI stats block whose three headline numbers count up and swap trend badges when you change the reporting period.',
    tags: ['stats', 'dashboard', 'kpi', 'daisyui', 'count-up'],
    height: 340,
    bg: 'light',
    deps: [LIB.daisyui],
    controls: [
      { key: 'title', label: 'Panel title', type: 'text', value: 'Store performance' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#2563eb' },
    ],
    build(p) {
      const accent = String(p.accent);
      const title = esc(String(p.title));
      return {
        html: `<div class="ds">
  <div class="ds-head">
    <div>
      <span class="ds-kicker">Last <span data-span>7</span> days</span>
      <h3 class="ds-title">${title}</h3>
    </div>
    <div class="join ds-seg" role="group" aria-label="Reporting period">
      <button type="button" class="btn btn-sm join-item btn-active" data-period="7" aria-pressed="true">7d</button>
      <button type="button" class="btn btn-sm join-item" data-period="30" aria-pressed="false">30d</button>
      <button type="button" class="btn btn-sm join-item" data-period="90" aria-pressed="false">90d</button>
    </div>
  </div>
  <div class="stats stats-vertical ds-stats">
    <div class="stat">
      <div class="stat-title">Visitors</div>
      <div class="stat-value" data-k="0">12.8k</div>
      <div class="stat-desc"><span class="badge badge-sm badge-success" data-t="0">&#9650; 12.4%</span> vs previous</div>
    </div>
    <div class="stat">
      <div class="stat-title">Conversion</div>
      <div class="stat-value" data-k="1">3.8%</div>
      <div class="stat-desc"><span class="badge badge-sm badge-success" data-t="1">&#9650; 0.6 pt</span> vs previous</div>
    </div>
    <div class="stat">
      <div class="stat-title">Revenue</div>
      <div class="stat-value" data-k="2">$8.6k</div>
      <div class="stat-desc"><span class="badge badge-sm badge-error" data-t="2">&#9660; 2.1%</span> vs previous</div>
    </div>
  </div>
  <p class="ds-foot">Checkout events · updated just now</p>
</div>`,
        css: `.ds{position:relative;width:min(100%,420px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#1f2430}
.ds-head{display:flex;align-items:flex-end;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.ds-kicker{display:block;font:600 9.5px 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:#8a91a3}
.ds-title{margin:2px 0 0;font:600 17px/1.15 'Instrument Sans',sans-serif;letter-spacing:-.02em}
.ds-seg .btn{height:26px;min-height:0;padding:0 9px;font-size:11px;font-weight:600}
.ds-stats{width:100%;overflow:visible;border:1px solid #e3e6ee;border-radius:14px;box-shadow:0 16px 32px -26px rgba(20,26,40,.55)}
.ds-stats .stat{padding:7px 12px}
.ds-stats .stat-title{font-size:9.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#8a91a3}
.ds-stats .stat-value{font-size:21px;line-height:1.2;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.ds-stats .stat-desc{font-size:9.5px;line-height:1.4;white-space:normal;margin-top:1px}
.ds-stats .badge{height:15px;padding:0 5px;font-size:9px;font-weight:600;gap:2px}
.ds-foot{display:flex;align-items:center;gap:6px;margin:9px 2px 0;font:500 9px 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#8a91a3}
.ds-foot::before{content:"";width:5px;height:5px;border-radius:50%;background:${accent};box-shadow:0 0 0 3px ${accent}22}
.ds .btn:focus-visible{outline:2px solid ${accent};outline-offset:2px}
@media (prefers-reduced-motion:reduce){.ds *{transition:none!important}}`,
        js: `(function(){
  var root=document.querySelector('.ds');if(!root)return;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var vals=root.querySelectorAll('[data-k]');
  var trends=root.querySelectorAll('[data-t]');
  var span=root.querySelector('[data-span]');
  var data={
    '7':{v:[12840,3.8,8640],t:[['\u25b2 12.4%','success'],['\u25b2 0.6 pt','success'],['\u25bc 2.1%','error']]},
    '30':{v:[51200,4.2,34200],t:[['\u25b2 18.2%','success'],['\u25b2 1.1 pt','success'],['\u25b2 6.4%','success']]},
    '90':{v:[148300,4.6,102500],t:[['\u25b2 26.7%','success'],['\u25b2 1.8 pt','success'],['\u25b2 14.6%','success']]}
  };
  var cur=[12840,3.8,8640];
  function fmt(i,n){
    if(i===1)return n.toFixed(1)+'%';
    var k=n/1000;
    var s=k>=100?String(Math.round(k)):k.toFixed(1);
    return (i===2?'$':'')+s+'k';
  }
  function setTrends(list){
    list.forEach(function(pair,i){
      var el=trends[i];if(!el)return;
      el.textContent=pair[0];
      el.className='badge badge-sm badge-'+pair[1];
    });
  }
  function animate(target){
    var start=performance.now();
    function frame(t){
      var k=Math.min(1,(t-start)/450),e=1-Math.pow(1-k,3);
      vals.forEach(function(el,i){el.textContent=fmt(i,cur[i]+(target[i]-cur[i])*e);});
      if(k<1){requestAnimationFrame(frame);}else{cur=target.slice();}
    }
    requestAnimationFrame(frame);
  }
  var buttons=root.querySelectorAll('[data-period]');
  buttons.forEach(function(b){
    b.addEventListener('click',function(){
      var key=b.getAttribute('data-period');
      var d=data[key];if(!d)return;
      buttons.forEach(function(x){
        var on=x===b;
        x.classList.toggle('btn-active',on);
        x.setAttribute('aria-pressed',on?'true':'false');
      });
      if(span){span.textContent=key;}
      setTrends(d.t);
      if(reduce){cur=d.v.slice();vals.forEach(function(el,i){el.textContent=fmt(i,cur[i]);});}
      else{animate(d.v);}
    });
  });
})();`,
      };
    },
  },

  {
    id: 'dai-modal',
    name: 'daisyUI Confirm Modal',
    family: 'frameworks',
    blurb:
      'A daisyUI modal with modal-action buttons that opens from a card, closes on Escape or backdrop click, and reports the result inline.',
    tags: ['modal', 'dialog', 'daisyui', 'confirm'],
    height: 280,
    bg: 'light',
    deps: [LIB.daisyui],
    controls: [
      { key: 'project', label: 'Project name', type: 'text', value: 'atlas-web' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#e11d48' },
    ],
    build(p) {
      const accent = String(p.accent);
      const project = esc(String(p.project));
      return {
        html: `<div class="dm">
  <div class="card dm-card">
    <div class="card-body">
      <div class="dm-row">
        <span class="dm-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2.5 20h19z"/><path d="M12 9v5"/><path d="M12 17h.01"/></svg></span>
        <div>
          <span class="dm-kicker">Danger zone</span>
          <h3 class="dm-h">Archive project</h3>
          <p class="dm-p">Archive <strong>${project}</strong> and revoke its API keys. Restorable for 30 days.</p>
        </div>
      </div>
      <div class="dm-actions">
        <button type="button" class="btn btn-error btn-sm" data-open aria-haspopup="dialog" aria-controls="dm-dialog">Archive project</button>
        <span class="dm-status" data-status role="status" aria-live="polite">Active</span>
      </div>
    </div>
  </div>
  <dialog class="modal dm-modal" id="dm-dialog" aria-labelledby="dm-title">
    <div class="modal-box">
      <h3 class="dm-title" id="dm-title">Archive this project?</h3>
      <p class="dm-body">Archiving <strong>${project}</strong> stops all deploys and revokes 3 API keys. You can restore it for 30 days.</p>
      <div class="modal-action">
        <button type="button" class="btn btn-ghost btn-sm" data-close>Cancel</button>
        <button type="button" class="btn btn-error btn-sm" data-confirm>Archive</button>
      </div>
    </div>
    <form method="dialog" class="modal-backdrop"><button type="submit" aria-label="Close dialog">close</button></form>
  </dialog>
</div>`,
        css: `.dm{position:relative;width:min(100%,420px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#1f2430}
.dm-card{background:#fff;border:1px solid #e3e6ee;border-radius:14px;box-shadow:0 16px 34px -26px rgba(20,26,40,.5)}
.dm-card .card-body{padding:14px 16px;gap:9px}
.dm-row{display:flex;align-items:flex-start;gap:10px}
.dm-ic{display:grid;place-items:center;width:30px;height:30px;flex:none;border-radius:9px;background:${accent}18;color:${accent}}
.dm-kicker{font:600 9px 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:#8a91a3}
.dm-h{margin:2px 0 0;font-size:14px;font-weight:600;letter-spacing:-.01em}
.dm-p{margin:3px 0 0;font-size:11px;line-height:1.45;color:#5b6373}
.dm-actions{display:flex;align-items:center;gap:10px;margin-top:2px}
.dm-status{font:600 9px 'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase;color:#8a91a3;padding:3px 7px;border-radius:999px;background:#f1f3f8}
.dm-status.is-archived{color:#8a5a00;background:#fff3d6}
.dm-modal:not([open]){display:none}
.dm-modal .modal-box{max-width:330px;padding:20px;border-radius:16px}
.dm-title{margin:0;font:600 16px/1.25 'Instrument Sans',sans-serif;letter-spacing:-.01em}
.dm-body{margin:8px 0 0;font-size:12px;line-height:1.5;color:#5b6373}
.dm-modal .modal-action{margin-top:16px}
.dm-modal .modal-action .btn{height:32px;min-height:0;padding:0 14px;font-size:11.5px}
.dm .btn:focus-visible{outline:2px solid ${accent};outline-offset:2px}
@media (prefers-reduced-motion:reduce){.dm *{transition:none!important}.dm-modal{transition:none!important}}`,
        js: `(function(){
  var root=document.querySelector('.dm');if(!root)return;
  var dlg=root.querySelector('.dm-modal');
  var status=root.querySelector('[data-status]');
  if(!dlg)return;
  function open(){
    if(typeof dlg.showModal==='function'){dlg.showModal();}
    else{dlg.setAttribute('open','');}
  }
  function close(){
    if(typeof dlg.close==='function'&&dlg.open){dlg.close();}
    else{dlg.removeAttribute('open');}
  }
  var openBtn=root.querySelector('[data-open]');
  if(openBtn){openBtn.addEventListener('click',open);}
  var cancel=root.querySelector('[data-close]');
  if(cancel){cancel.addEventListener('click',close);}
  var confirm=root.querySelector('[data-confirm]');
  if(confirm){
    confirm.addEventListener('click',function(){
      status.textContent='Archived';
      status.classList.add('is-archived');
      close();
    });
  }
  dlg.addEventListener('click',function(e){
    var box=dlg.querySelector('.modal-box');
    if(!box||!box.contains(e.target)){close();}
  });
  dlg.addEventListener('keydown',function(e){
    if(e.key==='Escape'){e.preventDefault();close();}
  });
  dlg.addEventListener('cancel',function(e){e.preventDefault();close();});
})();`,
      };
    },
  },

  {
    id: 'dai-tabs',
    name: 'daisyUI Boxed Tabs',
    family: 'frameworks',
    blurb:
      'Three boxed daisyUI tabs swap between a metrics grid, an activity feed and toggle rows, with arrow-key navigation and correct ARIA wiring.',
    tags: ['tabs', 'navigation', 'daisyui', 'panels'],
    height: 340,
    bg: 'light',
    deps: [LIB.daisyui],
    controls: [
      { key: 'title', label: 'Panel title', type: 'text', value: 'Project console' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#7c3aed' },
    ],
    build(p) {
      const accent = String(p.accent);
      const title = esc(String(p.title));
      return {
        html: `<div class="dt">
  <div class="dt-head">
    <span class="dt-kicker">Workspace</span>
    <h3 class="dt-title">${title}</h3>
  </div>
  <div class="tabs tabs-boxed dt-tabs" role="tablist" aria-label="Project sections">
    <button type="button" class="tab tab-active" id="dt-t1" role="tab" aria-selected="true" aria-controls="dt-p1" tabindex="0">Overview</button>
    <button type="button" class="tab" id="dt-t2" role="tab" aria-selected="false" aria-controls="dt-p2" tabindex="-1">Activity</button>
    <button type="button" class="tab" id="dt-t3" role="tab" aria-selected="false" aria-controls="dt-p3" tabindex="-1">Alerts</button>
  </div>
  <div class="dt-panel" id="dt-p1" role="tabpanel" aria-labelledby="dt-t1" tabindex="0">
    <div class="dt-grid">
      <div class="dt-cell"><span>Requests</span><strong>1.24M</strong></div>
      <div class="dt-cell"><span>p95 latency</span><strong>142 ms</strong></div>
      <div class="dt-cell"><span>Uptime</span><strong>99.98%</strong></div>
      <div class="dt-cell"><span>Regions</span><strong>6</strong></div>
    </div>
    <div class="alert alert-info dt-alert"><span>All systems operational · 99.98% uptime</span></div>
  </div>
  <div class="dt-panel" id="dt-p2" role="tabpanel" aria-labelledby="dt-t2" tabindex="0" hidden>
    <ul class="dt-list">
      <li><span class="badge badge-success badge-sm">deploy</span><span>v2.4.1 shipped</span><time>2m</time></li>
      <li><span class="badge badge-info badge-sm">invite</span><span>Mara joined the team</span><time>1h</time></li>
      <li><span class="badge badge-warning badge-sm">alert</span><span>CPU peaked at 82%</span><time>3h</time></li>
    </ul>
  </div>
  <div class="dt-panel" id="dt-p3" role="tabpanel" aria-labelledby="dt-t3" tabindex="0" hidden>
    <label class="dt-toggle"><span>Email alerts<small>Daily digest at 09:00</small></span><input type="checkbox" class="toggle toggle-sm" checked aria-label="Email alerts" /></label>
    <label class="dt-toggle"><span>Slack pings<small>Only for incidents</small></span><input type="checkbox" class="toggle toggle-sm" aria-label="Slack pings" /></label>
    <label class="dt-toggle"><span>Weekly report<small>Monday, 08:00</small></span><input type="checkbox" class="toggle toggle-sm" checked aria-label="Weekly report" /></label>
  </div>
</div>`,
        css: `.dt{position:relative;width:min(100%,440px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#1f2430}
.dt-head{display:flex;flex-direction:column;gap:2px;margin-bottom:10px}
.dt-kicker{font:600 9px 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:#8a91a3}
.dt-title{margin:0;font:600 16px/1.2 'Instrument Sans',sans-serif;letter-spacing:-.02em}
.dt-tabs{align-self:flex-start;max-width:100%;--tab-padding:.65rem}
.dt-tabs .tab{height:26px;font-size:11.5px;line-height:1}
.dt-panel{margin-top:10px;padding:12px;border:1px solid #e3e6ee;border-radius:12px;background:#fff;box-shadow:0 14px 30px -26px rgba(20,26,40,.5)}
.dt-panel[hidden]{display:none}
.dt-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px}
.dt-cell{padding:7px 9px;border-radius:8px;background:#f6f7fb}
.dt-cell span{display:block;font-size:8.5px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#8a91a3}
.dt-cell strong{display:block;margin-top:2px;font-size:14px;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.dt-alert{display:flex;align-items:center;gap:7px;margin-top:9px;padding:7px 10px;font-size:10.5px;line-height:1.35;border-radius:9px;text-align:left}
.dt-list{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.dt-list li{display:flex;align-items:center;gap:8px;font-size:11px;color:#3d4453;padding-bottom:8px;border-bottom:1px solid #eef0f5}
.dt-list li:last-child{padding-bottom:0;border-bottom:0}
.dt-list .badge{flex:none}
.dt-list time{margin-left:auto;font:500 9px 'JetBrains Mono',monospace;color:#8a91a3}
.dt-toggle{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid #eef0f5;font-size:11.5px;font-weight:600;color:#3d4453;cursor:pointer}
.dt-toggle:last-child{border-bottom:0}
.dt-toggle small{display:block;margin-top:1px;font-size:9.5px;font-weight:400;color:#8a91a3}
.dt .tab:focus-visible{outline:2px solid ${accent};outline-offset:2px}
.dt-panel:focus-visible{outline:2px solid ${accent};outline-offset:2px}
@media (prefers-reduced-motion:reduce){.dt *{transition:none!important}}`,
        js: `(function(){
  var root=document.querySelector('.dt');if(!root)return;
  var tabs=Array.prototype.slice.call(root.querySelectorAll('[role=tab]'));
  var panels=Array.prototype.slice.call(root.querySelectorAll('[role=tabpanel]'));
  function select(i){
    tabs.forEach(function(t,j){
      var on=j===i;
      t.classList.toggle('tab-active',on);
      t.setAttribute('aria-selected',on?'true':'false');
      t.tabIndex=on?0:-1;
      if(panels[j]){panels[j].hidden=!on;}
    });
    tabs[i].focus();
  }
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){select(i);});
    t.addEventListener('keydown',function(e){
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault();
        select((i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length);
      }
    });
  });
})();`,
      };
    },
  },

  {
    id: 'dai-timeline',
    name: 'daisyUI Order Timeline',
    family: 'frameworks',
    blurb:
      'A vertical daisyUI timeline of four fulfilment steps where the next button ticks each step done and fills the connector in the accent colour.',
    tags: ['timeline', 'progress', 'daisyui', 'order'],
    height: 400,
    bg: 'light',
    deps: [LIB.daisyui],
    controls: [
      { key: 'order', label: 'Order id', type: 'text', value: 'WD-2418' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#16a34a' },
    ],
    build(p) {
      const accent = String(p.accent);
      const order = esc(String(p.order));
      return {
        html: `<div class="dtl">
  <div class="dtl-head">
    <div>
      <span class="dtl-kicker">Order ${order}</span>
      <h3 class="dtl-title">Fulfilment</h3>
    </div>
    <span class="badge badge-outline dtl-count" data-count aria-live="polite">0 of 4 done</span>
  </div>
  <ul class="timeline timeline-vertical dtl-track" aria-label="Fulfilment progress">
    <li class="dtl-step" data-step>
      <div class="timeline-start dtl-time">09:12</div>
      <div class="timeline-middle"><span class="dtl-dot">${CHECK}</span></div>
      <div class="timeline-end timeline-box dtl-box"><strong>Order placed</strong><span class="badge badge-ghost badge-sm">Payment OK</span></div>
      <hr class="dtl-hr" />
    </li>
    <li class="dtl-step" data-step>
      <div class="timeline-start dtl-time">10:40</div>
      <div class="timeline-middle"><span class="dtl-dot">${CHECK}</span></div>
      <div class="timeline-end timeline-box dtl-box"><strong>Packed</strong><span class="badge badge-ghost badge-sm">Box 1 of 2</span></div>
      <hr class="dtl-hr" />
    </li>
    <li class="dtl-step" data-step>
      <div class="timeline-start dtl-time">14:05</div>
      <div class="timeline-middle"><span class="dtl-dot">${CHECK}</span></div>
      <div class="timeline-end timeline-box dtl-box"><strong>Shipped</strong><span class="badge badge-ghost badge-sm">In transit</span></div>
      <hr class="dtl-hr" />
    </li>
    <li class="dtl-step" data-step>
      <div class="timeline-start dtl-time">16:30</div>
      <div class="timeline-middle"><span class="dtl-dot">${CHECK}</span></div>
      <div class="timeline-end timeline-box dtl-box"><strong>Delivered</strong><span class="badge badge-ghost badge-sm">Signature</span></div>
    </li>
  </ul>
  <button type="button" class="btn btn-primary btn-sm dtl-next" data-next>Mark next step done</button>
</div>`,
        css: `.dtl{position:relative;width:min(100%,420px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#1f2430}
.dtl-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}
.dtl-kicker{display:block;font:600 9px 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:#8a91a3}
.dtl-title{margin:2px 0 0;font:600 16px/1.2 'Instrument Sans',sans-serif;letter-spacing:-.02em}
.dtl-count{height:20px;padding:0 8px;font-size:9.5px;font-weight:600}
.dtl-track{width:100%;margin:0;padding:0;list-style:none}
.dtl-track .timeline-box{max-width:100%;width:100%;padding:7px 9px;border-radius:9px}
.dtl-box strong{display:block;font-size:11.5px;line-height:1.25;font-weight:600}
.dtl-box .badge{margin-top:3px;height:14px;padding:0 5px;font-size:8.5px}
.dtl-time{margin-right:6px;font:500 8.5px 'JetBrains Mono',monospace;letter-spacing:.06em;color:#8a91a3}
.dtl-dot{display:grid;place-items:center;width:20px;height:20px;border-radius:50%;border:1px solid #d5dae6;background:#eef1f7;color:transparent;transition:background .25s,border-color .25s,color .25s}
.dtl-dot svg{width:11px;height:11px}
.dtl-step.is-done .dtl-dot{background:${accent};border-color:${accent};color:#fff;box-shadow:0 0 0 3px ${accent}22}
.dtl-step .dtl-hr{background:#e1e5ee;transition:background .25s}
.dtl-step.is-done .dtl-hr{background:${accent}}
.dtl-step.is-done .timeline-box{border-color:${accent}55}
.dtl-next{margin-top:12px;width:100%;height:32px;min-height:0;font-size:11.5px;font-weight:600}
.dtl-next:disabled{opacity:.55}
.dtl .btn:focus-visible{outline:2px solid ${accent};outline-offset:2px}
@media (prefers-reduced-motion:reduce){.dtl *{transition:none!important}}`,
        js: `(function(){
  var root=document.querySelector('.dtl');if(!root)return;
  var steps=Array.prototype.slice.call(root.querySelectorAll('[data-step]'));
  var count=root.querySelector('[data-count]');
  var btn=root.querySelector('[data-next]');
  var done=0;
  function render(){
    steps.forEach(function(s,i){s.classList.toggle('is-done',i<done);});
    if(count){count.textContent=done+' of '+steps.length+' done';}
    if(btn){
      btn.disabled=done>=steps.length;
      btn.textContent=done>=steps.length?'All steps complete':'Mark next step done';
    }
  }
  if(btn){
    btn.addEventListener('click',function(){
      if(done<steps.length){done++;render();}
    });
  }
  render();
})();`,
      };
    },
  },

  {
    id: 'bs-pricing',
    name: 'Bootstrap Pricing Cards',
    family: 'frameworks',
    blurb:
      'A trio of Bootstrap pricing cards whose prices swap between monthly and yearly totals when you flip the billing toggle.',
    tags: ['pricing', 'cards', 'bootstrap', 'billing'],
    height: 450,
    bg: 'light',
    deps: [LIB.bootstrapCss, LIB.bootstrapJs],
    controls: [
      { key: 'title', label: 'Section title', type: 'text', value: 'Simple pricing' },
      { key: 'discount', label: 'Yearly saving', type: 'range', value: 20, min: 10, max: 40, step: 5, unit: '%' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#0d6efd' },
    ],
    build(p) {
      const accent = String(p.accent);
      const title = esc(String(p.title));
      const discount = Number(p.discount);
      const yearly = (m: number) => Math.round(m * 12 * (1 - discount / 100));
      return {
        html: `<div class="bp">
  <div class="bp-head">
    <div>
      <span class="bp-kicker">Plans</span>
      <h3 class="bp-title">${title}</h3>
    </div>
    <div class="btn-group btn-group-sm bp-toggle" role="group" aria-label="Billing period">
      <button type="button" class="btn btn-outline-secondary active" data-bill="m" aria-pressed="true">Monthly</button>
      <button type="button" class="btn btn-outline-secondary" data-bill="y" aria-pressed="false">Yearly <span class="bp-save">-${discount}%</span></button>
    </div>
  </div>
  <div class="bp-grid">
    <div class="card bp-card">
      <div class="card-body">
        <h4 class="card-title bp-name">Basic</h4>
        <p class="bp-feat">One project, 5 GB storage</p>
        <div class="bp-price"><span class="bp-cur">$</span><span class="bp-amt" data-amt data-m="19" data-y="${yearly(19)}">19</span><span class="bp-per" data-per>/mo</span></div>
        <button type="button" class="btn btn-outline-primary btn-sm w-100">Choose Basic</button>
      </div>
    </div>
    <div class="card bp-card border-primary is-pro">
      <span class="badge text-bg-primary bp-pop">Popular</span>
      <div class="card-body">
        <h4 class="card-title bp-name">Pro</h4>
        <p class="bp-feat">Ten projects, 100 GB storage</p>
        <div class="bp-price"><span class="bp-cur">$</span><span class="bp-amt" data-amt data-m="39" data-y="${yearly(39)}">39</span><span class="bp-per" data-per>/mo</span></div>
        <button type="button" class="btn btn-primary btn-sm w-100">Choose Pro</button>
      </div>
    </div>
    <div class="card bp-card">
      <div class="card-body">
        <h4 class="card-title bp-name">Team</h4>
        <p class="bp-feat">Unlimited projects, SSO</p>
        <div class="bp-price"><span class="bp-cur">$</span><span class="bp-amt" data-amt data-m="79" data-y="${yearly(79)}">79</span><span class="bp-per" data-per>/mo</span></div>
        <button type="button" class="btn btn-outline-primary btn-sm w-100">Choose Team</button>
      </div>
    </div>
  </div>
  <p class="bp-note">Yearly billing saves <strong>${discount}%</strong> — cancel anytime.</p>
</div>`,
        css: `.bp{position:relative;width:min(100%,760px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#1f2430}
.bp-head{display:flex;align-items:flex-end;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.bp-kicker{display:block;font:600 9px 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:#8a91a3}
.bp-title{margin:2px 0 0;font:600 16px/1.2 'Instrument Sans',sans-serif;letter-spacing:-.02em}
.bp-toggle .btn{font-size:10.5px;padding:3px 9px}
.bp-save{margin-left:2px;font-size:9px;color:${accent};font-weight:700}
.bp-grid{display:grid;grid-template-columns:1fr;gap:8px}
.bp-card{position:relative;--bs-card-spacer-y:.55rem;--bs-card-spacer-x:.75rem;--bs-card-border-radius:12px;box-shadow:0 12px 26px -24px rgba(20,26,40,.55)}
.bp-card.is-pro{box-shadow:0 16px 30px -22px rgba(13,110,253,.55)}
.bp-card .card-body{padding:var(--bs-card-spacer-y) var(--bs-card-spacer-x);gap:0}
.bp-name{margin:0;font-size:12.5px;font-weight:700;letter-spacing:-.01em}
.bp-feat{margin:1px 0 5px;font-size:9px;color:#6c757d}
.bp-price{display:flex;align-items:flex-start;gap:1px;margin-bottom:7px;line-height:1;font-weight:700}
.bp-cur{margin-top:3px;font-size:11px;color:#6c757d}
.bp-amt{font-size:23px;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.bp-per{align-self:flex-end;margin:0 0 3px 2px;font-size:8.5px;font-weight:500;color:#6c757d}
.bp-card .btn{--bs-btn-padding-y:.22rem;--bs-btn-font-size:10.5px;border-radius:8px;font-weight:600}
.bp-pop{position:absolute;top:8px;right:8px;padding:2px 6px;font-size:8px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.bp-note{margin:9px 0 0;font-size:9px;letter-spacing:.02em;color:#8a91a3}
.bp-note strong{color:${accent};font-weight:700}
.bp .btn:focus-visible{outline:2px solid ${accent};outline-offset:2px}
@media (min-width:560px){.bp-grid{grid-template-columns:repeat(3,1fr)}}
@media (prefers-reduced-motion:reduce){.bp *{transition:none!important}}`,
        js: `(function(){
  var root=document.querySelector('.bp');if(!root)return;
  var buttons=root.querySelectorAll('[data-bill]');
  var amts=root.querySelectorAll('[data-amt]');
  var pers=root.querySelectorAll('[data-per]');
  function apply(mode){
    buttons.forEach(function(b){
      var on=b.getAttribute('data-bill')===mode;
      b.classList.toggle('active',on);
      b.setAttribute('aria-pressed',on?'true':'false');
    });
    amts.forEach(function(el){
      var m=Number(el.getAttribute('data-m'));
      var y=Number(el.getAttribute('data-y'));
      el.textContent=String(mode==='y'?y:m);
    });
    pers.forEach(function(el){el.textContent=mode==='y'?'/yr':'/mo';});
  }
  buttons.forEach(function(b){
    b.addEventListener('click',function(){
      apply(b.getAttribute('data-bill')==='y'?'y':'m');
    });
  });
})();`,
      };
    },
  },

  {
    id: 'bs-accordion',
    name: 'Bootstrap FAQ Accordion',
    family: 'frameworks',
    blurb:
      'A real Bootstrap accordion driven by explicit Collapse instances: four FAQ items open one at a time with aria-expanded kept in sync.',
    tags: ['accordion', 'faq', 'bootstrap', 'collapse'],
    height: 300,
    bg: 'light',
    deps: [LIB.bootstrapCss, LIB.bootstrapJs],
    controls: [
      { key: 'title', label: 'Section title', type: 'text', value: 'Common questions' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#0d6efd' },
    ],
    build(p) {
      const accent = String(p.accent);
      const title = esc(String(p.title));
      return {
        html: `<div class="ba">
  <div class="ba-head">
    <span class="ba-kicker">Support</span>
    <h3 class="ba-title">${title}</h3>
  </div>
  <div class="accordion ba-acc" id="ba-acc">
    <div class="accordion-item">
      <h2 class="accordion-header">
        <button class="accordion-button" type="button" aria-expanded="true" aria-controls="ba-p1" id="ba-h1">Do I need a credit card?</button>
      </h2>
      <div id="ba-p1" class="accordion-collapse collapse show" aria-labelledby="ba-h1" data-panel>
        <div class="accordion-body">No. The 14-day trial starts without one, and you can cancel from settings before it ends.</div>
      </div>
    </div>
    <div class="accordion-item">
      <h2 class="accordion-header">
        <button class="accordion-button collapsed" type="button" aria-expanded="false" aria-controls="ba-p2" id="ba-h2">Can I cancel anytime?</button>
      </h2>
      <div id="ba-p2" class="accordion-collapse collapse" aria-labelledby="ba-h2" data-panel>
        <div class="accordion-body">Yes. Cancelling stops the next invoice and keeps the workspace read-only until the period ends.</div>
      </div>
    </div>
    <div class="accordion-item">
      <h2 class="accordion-header">
        <button class="accordion-button collapsed" type="button" aria-expanded="false" aria-controls="ba-p3" id="ba-h3">Is there a free plan?</button>
      </h2>
      <div id="ba-p3" class="accordion-collapse collapse" aria-labelledby="ba-h3" data-panel>
        <div class="accordion-body">There is a permanent solo tier with one project, plus the 14-day trial on every paid plan.</div>
      </div>
    </div>
    <div class="accordion-item">
      <h2 class="accordion-header">
        <button class="accordion-button collapsed" type="button" aria-expanded="false" aria-controls="ba-p4" id="ba-h4">Do you offer refunds?</button>
      </h2>
      <div id="ba-p4" class="accordion-collapse collapse" aria-labelledby="ba-h4" data-panel>
        <div class="accordion-body">Unused yearly plans are refunded in full within 30 days — just email support.</div>
      </div>
    </div>
  </div>
</div>`,
        css: `.ba{position:relative;width:min(100%,520px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#1f2430}
.ba-head{margin-bottom:10px}
.ba-kicker{display:block;font:600 9px 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:#8a91a3}
.ba-title{margin:2px 0 0;font:600 16px/1.2 'Instrument Sans',sans-serif;letter-spacing:-.02em}
.ba-acc{--bs-accordion-btn-padding-y:.55rem;--bs-accordion-btn-padding-x:.7rem;--bs-accordion-btn-focus-box-shadow:0 0 0 3px ${accent}33;--bs-accordion-active-color:#12325f;--bs-accordion-active-bg:${accent}12;--bs-accordion-body-padding-y:.55rem;--bs-accordion-body-padding-x:.7rem;--bs-accordion-border-color:#e3e6ee;--bs-accordion-border-radius:12px;--bs-accordion-inner-border-radius:11px;--bs-accordion-btn-icon-width:.95rem}
.ba-acc .accordion-button{font-size:12px;font-weight:600;line-height:1.3;color:#1f2430}
.ba-acc .accordion-button:not(.collapsed){box-shadow:inset 0 -1px 0 #e3e6ee}
.ba-acc .accordion-body{font-size:10.5px;line-height:1.55;color:#5b6373}
.ba-acc .accordion-button:focus-visible{outline:2px solid ${accent};outline-offset:-2px}
@media (prefers-reduced-motion:reduce){.ba *{transition:none!important}}`,
        js: `(function(){
  var root=document.querySelector('.ba');if(!root)return;
  if(!window.bootstrap||!bootstrap.Collapse)return;
  var items=Array.prototype.slice.call(root.querySelectorAll('.accordion-item'));
  var collapses=items.map(function(item){
    var panel=item.querySelector('.accordion-collapse');
    return new bootstrap.Collapse(panel,{toggle:false});
  });
  function sync(){
    items.forEach(function(item){
      var btn=item.querySelector('.accordion-button');
      var panel=item.querySelector('.accordion-collapse');
      var open=panel.classList.contains('show');
      btn.classList.toggle('collapsed',!open);
      btn.setAttribute('aria-expanded',open?'true':'false');
    });
  }
  items.forEach(function(item,i){
    var btn=item.querySelector('.accordion-button');
    btn.addEventListener('click',function(){
      var panel=item.querySelector('.accordion-collapse');
      if(panel.classList.contains('show')){
        collapses[i].hide();
        return;
      }
      items.forEach(function(other,j){
        if(j===i)return;
        if(other.querySelector('.accordion-collapse').classList.contains('show')){collapses[j].hide();}
      });
      collapses[i].show();
    });
    var panel=item.querySelector('.accordion-collapse');
    panel.addEventListener('shown.bs.collapse',sync);
    panel.addEventListener('hidden.bs.collapse',sync);
  });
})();`,
      };
    },
  },

  {
    id: 'bs-carousel',
    name: 'Bootstrap Gradient Carousel',
    family: 'frameworks',
    blurb:
      'A Bootstrap carousel with three CSS-gradient slides, indicators, prev/next controls and an auto-cycle that stops for reduced motion.',
    tags: ['carousel', 'slider', 'bootstrap', 'auto-cycle'],
    height: 260,
    bg: 'light',
    deps: [LIB.bootstrapCss, LIB.bootstrapJs],
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#0ea5e9' },
      { key: 'interval', label: 'Auto-cycle', type: 'range', value: 4, min: 3, max: 8, step: 1, unit: 's' },
    ],
    build(p) {
      const accent = String(p.accent);
      const interval = Number(p.interval);
      return {
        html: `<div class="bc">
  <div id="bc-car" class="carousel slide bc-car" role="region" aria-label="Product highlights">
    <div class="carousel-indicators">
      <button type="button" data-bs-target="#bc-car" data-bs-slide-to="0" class="active" aria-current="true" aria-label="Slide 1"></button>
      <button type="button" data-bs-target="#bc-car" data-bs-slide-to="1" aria-label="Slide 2"></button>
      <button type="button" data-bs-target="#bc-car" data-bs-slide-to="2" aria-label="Slide 3"></button>
    </div>
    <div class="carousel-inner bc-inner">
      <div class="carousel-item active">
        <div class="bc-slide bc-s1">
          <span class="badge text-bg-light bc-tag">New</span>
          <h3 class="bc-h">Design once, ship everywhere</h3>
          <p class="bc-p">Tokens flow from Figma to production without a hand-off.</p>
          <button type="button" class="btn btn-light btn-sm bc-cta">Browse templates</button>
        </div>
      </div>
      <div class="carousel-item">
        <div class="bc-slide bc-s2">
          <span class="badge text-bg-light bc-tag">Guide</span>
          <h3 class="bc-h">Audit every release</h3>
          <p class="bc-p">Diff screenshots and accessibility checks on each deploy.</p>
          <button type="button" class="btn btn-light btn-sm bc-cta">Read the docs</button>
        </div>
      </div>
      <div class="carousel-item">
        <div class="bc-slide bc-s3">
          <span class="badge text-bg-light bc-tag">Team</span>
          <h3 class="bc-h">Built for hand-off</h3>
          <p class="bc-p">Shared libraries, review notes and versioned components.</p>
          <button type="button" class="btn btn-light btn-sm bc-cta">Meet the team</button>
        </div>
      </div>
    </div>
    <button class="carousel-control-prev" type="button" data-bs-target="#bc-car" data-bs-slide="prev">
      <span class="carousel-control-prev-icon" aria-hidden="true"></span><span class="visually-hidden">Previous</span>
    </button>
    <button class="carousel-control-next" type="button" data-bs-target="#bc-car" data-bs-slide="next">
      <span class="carousel-control-next-icon" aria-hidden="true"></span><span class="visually-hidden">Next</span>
    </button>
  </div>
  <p class="bc-foot">Auto-cycles every ${interval}s · hover to pause</p>
</div>`,
        css: `.bc{position:relative;width:min(100%,560px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#1f2430}
.bc-car{border-radius:14px;overflow:hidden;box-shadow:0 18px 36px -28px rgba(20,26,40,.6)}
.bc-inner,.bc-car .carousel-item{height:170px}
.bc-slide{display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-end;gap:4px;height:100%;padding:14px 16px 16px;color:#fff}
.bc-s1{background:linear-gradient(135deg,${accent} 0%,#111827 100%)}
.bc-s2{background:linear-gradient(135deg,#f59e0b 0%,#7c2d12 100%)}
.bc-s3{background:linear-gradient(135deg,#10b981 0%,#052e2b 100%)}
.bc-tag{padding:2px 6px;font-size:8px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}
.bc-h{margin:0;font:600 17px/1.15 'Instrument Sans',sans-serif;letter-spacing:-.02em}
.bc-p{max-width:220px;margin:0;font-size:10.5px;line-height:1.45;color:rgba(255,255,255,.86)}
.bc-cta{--bs-btn-padding-y:.15rem;--bs-btn-font-size:10px;margin-top:2px;font-weight:600}
.bc-car .carousel-indicators{bottom:auto;top:0;margin-top:.45rem;margin-bottom:0;gap:2px}
.bc-car .carousel-indicators [data-bs-target]{width:18px;height:3px;border-top-width:6px;border-bottom-width:6px}
.bc-car .carousel-control-prev,.bc-car .carousel-control-next{width:9%}
.bc-car .carousel-control-prev-icon,.bc-car .carousel-control-next-icon{width:14px;height:14px;background-size:100%}
.bc-foot{display:flex;align-items:center;gap:6px;margin:8px 2px 0;font:500 9px 'JetBrains Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:#8a91a3}
.bc-foot::before{content:"";width:5px;height:5px;border-radius:50%;background:${accent}}
.bc-car .carousel-control-prev:focus-visible,.bc-car .carousel-control-next:focus-visible,.bc-car .carousel-indicators button:focus-visible{outline:2px solid #fff;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.bc *{transition:none!important;animation:none!important}}`,
        js: `(function(){
  var root=document.querySelector('.bc');if(!root)return;
  if(!window.bootstrap||!bootstrap.Carousel)return;
  var el=root.querySelector('.bc-car');if(!el)return;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var car=new bootstrap.Carousel(el,{interval:reduce?false:${interval}*1000,ride:false,wrap:true,pause:'hover'});
  if(!reduce){car.cycle();}
})();`,
      };
    },
  },

  {
    id: 'bs-toast',
    name: 'Bootstrap Toast Stack',
    family: 'frameworks',
    blurb:
      'A Bootstrap toast fired from a button, complete with header, body and a draining progress line, stacking the newest three before dropping the oldest.',
    tags: ['toast', 'notifications', 'bootstrap', 'stack'],
    height: 380,
    bg: 'light',
    deps: [LIB.bootstrapCss, LIB.bootstrapJs],
    controls: [
      { key: 'title', label: 'Toast title', type: 'text', value: 'Deploy finished' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#22c55e' },
      { key: 'delay', label: 'Visible for', type: 'range', value: 5, min: 3, max: 8, step: 1, unit: 's' },
    ],
    build(p) {
      const accent = String(p.accent);
      const title = esc(String(p.title));
      const delay = Number(p.delay);
      return {
        html: `<div class="bt">
  <div class="bt-head">
    <div>
      <span class="bt-kicker">Notifications</span>
      <h3 class="bt-title">${title}</h3>
    </div>
    <span class="bt-count" data-count>0 / 3 shown</span>
  </div>
  <div class="bt-bar">
    <button type="button" class="btn btn-primary btn-sm" data-send>Show toast</button>
    <span class="bt-hint">Stacks up to three, newest at the bottom.</span>
  </div>
  <div class="bt-stage">
    <p class="bt-empty" data-empty>No toasts yet — hit the button.</p>
    <div class="toast-container bt-stack" data-stack></div>
  </div>
  <template data-tpl>
    <div class="toast bt-toast" role="alert" aria-live="assertive" aria-atomic="true">
      <div class="toast-header">
        <span class="bt-dot" aria-hidden="true"></span>
        <strong>${title}</strong>
        <small>just now</small>
        <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
      <div class="toast-body" data-msg>Build #1284 is live in production.</div>
      <span class="bt-life" aria-hidden="true"></span>
    </div>
  </template>
</div>`,
        css: `.bt{position:relative;width:min(100%,460px);isolation:isolate;font-family:'Instrument Sans',system-ui,sans-serif;color:#1f2430}
.bt-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:10px}
.bt-kicker{display:block;font:600 9px 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:#8a91a3}
.bt-title{margin:2px 0 0;font:600 16px/1.2 'Instrument Sans',sans-serif;letter-spacing:-.02em}
.bt-count{padding:3px 7px;border:1px solid #e3e6ee;border-radius:999px;font-size:9px;font-weight:600;color:#5b6373;background:#fff;white-space:nowrap}
.bt-bar{display:flex;align-items:center;gap:10px;margin-bottom:8px}
.bt-bar .btn{--bs-btn-padding-y:.28rem;--bs-btn-font-size:11px;border-radius:8px;font-weight:600}
.bt-hint{font-size:9.5px;line-height:1.3;color:#8a91a3}
.bt-stage{position:relative;height:220px;border:1px dashed #dde1ea;border-radius:12px;background:repeating-linear-gradient(135deg,#fbfcfe 0 10px,#f6f8fc 10px 20px)}
.bt-empty{position:absolute;inset:0;display:grid;place-items:center;margin:0;padding:0 20px;font-size:10px;text-align:center;color:#9aa1b1}
.bt-empty[hidden]{display:none}
.bt-stack{position:absolute;left:8px;right:8px;bottom:8px;width:auto;max-width:100%;display:flex;flex-direction:column;gap:6px;pointer-events:none}
.bt-stack>.toast{position:relative;width:100%;max-width:100%;margin-bottom:0;overflow:hidden;border-radius:10px;--bs-toast-padding-x:.6rem;--bs-toast-padding-y:.35rem;background:#fff;box-shadow:0 12px 26px -16px rgba(15,23,42,.5);pointer-events:auto}
.bt-stack .toast-header{display:flex;align-items:center;gap:5px;padding:.35rem .6rem;font-size:9.5px;background:#fff;border-bottom:1px solid #eef0f5}
.bt-stack .toast-header strong{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:600}
.bt-stack .toast-header small{margin-left:auto;font-size:8.5px;color:#9aa1b1}
.bt-stack .toast-header .btn-close{margin:0 0 0 4px;padding:3px;--bs-btn-close-opacity:.45}
.bt-dot{flex:none;width:7px;height:7px;border-radius:50%;background:${accent};box-shadow:0 0 0 2px ${accent}26}
.bt-stack .toast-body{padding:.45rem .6rem .6rem;font-size:10.5px;line-height:1.4;color:#3d4453}
.bt-life{position:absolute;left:0;right:0;bottom:0;height:3px;background:${accent};transform-origin:left;animation:bt-life ${delay}s linear forwards}
@keyframes bt-life{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.bt .btn:focus-visible,.bt-stack .btn-close:focus-visible{outline:2px solid ${accent};outline-offset:2px}
@media (prefers-reduced-motion:reduce){.bt *{transition:none!important}.bt-life{animation:none;opacity:0}}`,
        js: `(function(){
  var root=document.querySelector('.bt');if(!root)return;
  if(!window.bootstrap||!bootstrap.Toast)return;
  var stack=root.querySelector('[data-stack]');
  var tpl=root.querySelector('template[data-tpl]');
  var count=root.querySelector('[data-count]');
  var empty=root.querySelector('[data-empty]');
  var send=root.querySelector('[data-send]');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var delay=${delay};
  var msgs=[
    'Build #1284 is live in production.',
    'Invoice for November was paid.',
    'Three teammates joined the workspace.',
    'Nightly backup completed in 42 seconds.'
  ];
  var n=0;
  function render(){
    var live=stack.querySelectorAll('.toast').length;
    if(count){count.textContent=live+' / 3 shown';}
    if(empty){empty.hidden=live>0;}
  }
  if(!send||!tpl||!stack)return;
  send.addEventListener('click',function(){
    var live=stack.querySelectorAll('.toast');
    if(live.length>=3){
      var oldest=live[0];
      var inst=bootstrap.Toast.getInstance(oldest);
      if(inst){inst.dispose();}
      oldest.remove();
    }
    var node=tpl.content.firstElementChild.cloneNode(true);
    var msg=node.querySelector('[data-msg]');
    if(msg){msg.textContent=msgs[n%msgs.length];}
    n++;
    var life=node.querySelector('.bt-life');
    if(life){life.style.animationDuration=(delay*1000)+'ms';}
    stack.appendChild(node);
    var t=new bootstrap.Toast(node,{autohide:true,delay:delay*1000,animation:!reduce});
    node.addEventListener('hidden.bs.toast',function(){
      if(node.parentNode){node.remove();}
      render();
    });
    t.show();
    render();
  });
  render();
})();`,
      };
    },
  },
];
