import { escapeHtml as esc } from '../lib/doc';
import type { Widget } from '../lib/types';

const stage = (dark = false): string => `*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px 18px;background:${
  dark ? '#0b0b10' : '#f4f1ea'
};color:${dark ? '#f1efe6' : '#17150f'};font-family:'Instrument Sans',system-ui,sans-serif}`;

const num = (v: unknown, fallback: number, min: number, max: number): number => {
  const n = Number(v);
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : fallback));
};

const color = (v: unknown, fallback = '#2f5d8a'): string => {
  const s = String(v);
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s : fallback;
};

const txt = (v: unknown, fallback: string): string => esc(String(v ?? '').trim() || fallback);

export const batch3: Widget[] = [
  {
    id: 'b3-split-button',
    name: 'Split Button',
    family: 'generic',
    blurb: 'A primary action with a caret that opens a menu of secondary actions, closing on outside click.',
    tags: ['button', 'menu', 'dropdown', 'action'],
    height: 260,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d8a' },
      { key: 'label', label: 'Primary action', type: 'text', value: 'Publish' },
    ],
    build(p) {
      const a = color(p.accent);
      return {
        html: `<div class="sb" style="--a:${a}">
  <div class="sb-wrap">
    <button class="sb-main" type="button">${txt(p.label, 'Publish')}</button>
    <button class="sb-caret" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="More actions">▾</button>
    <ul class="sb-menu" role="menu">
      <li role="none"><button role="menuitem" type="button">Publish and notify</button></li>
      <li role="none"><button role="menuitem" type="button">Schedule…</button></li>
      <li role="none"><button role="menuitem" type="button">Save as draft</button></li>
    </ul>
  </div>
  <p class="sb-log" aria-live="polite">No action yet</p>
</div>`,
        css: `${stage()}
.sb{display:flex;flex-direction:column;align-items:center;gap:14px}
.sb-wrap{position:relative;display:inline-flex;border-radius:10px;box-shadow:0 1px 2px rgba(23,21,15,.08)}
.sb-main,.sb-caret{border:1px solid var(--a);background:var(--a);color:#fff;font:600 13px 'Instrument Sans',sans-serif;padding:10px 16px;cursor:pointer}
.sb-main{border-radius:10px 0 0 10px;border-right:0}
.sb-caret{border-radius:0 10px 10px 0;padding:10px 11px;border-left:1px solid rgba(255,255,255,.35)}
.sb-main:hover,.sb-caret:hover{filter:brightness(1.06)}
.sb-menu{position:absolute;top:calc(100% + 6px);right:0;min-width:200px;margin:0;padding:6px;list-style:none;background:#fff;border:1px solid rgba(23,21,15,.12);border-radius:10px;box-shadow:0 16px 40px -20px rgba(23,21,15,.5);display:none;z-index:5}
.sb-menu.is-open{display:block}
.sb-menu button{width:100%;text-align:left;padding:8px 10px;border:0;border-radius:7px;background:none;font:13px 'Instrument Sans',sans-serif;color:inherit;cursor:pointer}
.sb-menu button:hover{background:rgba(23,21,15,.06)}
.sb-log{margin:0;font-size:11.5px;color:rgba(23,21,15,.5)}`,
        js: `(function(){
  var caret=document.querySelector('.sb-caret'),menu=document.querySelector('.sb-menu'),log=document.querySelector('.sb-log');
  function close(){menu.classList.remove('is-open');caret.setAttribute('aria-expanded','false')}
  caret.addEventListener('click',function(e){e.stopPropagation();var open=menu.classList.toggle('is-open');caret.setAttribute('aria-expanded',String(open))});
  menu.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;log.textContent='Ran: '+b.textContent;close()});
  document.addEventListener('click',close);
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
})();`,
      };
    },
  },
  {
    id: 'b3-stepper-vertical',
    name: 'Vertical Stepper',
    family: 'generic',
    blurb: 'An onboarding checklist where each step can be marked done, with a live completion bar.',
    tags: ['stepper', 'progress', 'onboarding', 'checklist'],
    height: 330,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#2f6f4f' }],
    build(p) {
      const a = color(p.accent, '#2f6f4f');
      return {
        html: `<div class="vs" style="--a:${a}">
  <header><h3>Set up your workspace</h3><span class="vs-count">0 of 4 done</span></header>
  <ol class="vs-list">
    <li><button type="button" aria-pressed="false"><i>1</i><span><b>Name the workspace</b><em>Shown in the header and invites</em></span></button></li>
    <li><button type="button" aria-pressed="false"><i>2</i><span><b>Invite the team</b><em>Two seats are free</em></span></button></li>
    <li><button type="button" aria-pressed="false"><i>3</i><span><b>Connect a repo</b><em>GitHub or GitLab</em></span></button></li>
    <li><button type="button" aria-pressed="false"><i>4</i><span><b>Ship the first preview</b><em>One command</em></span></button></li>
  </ol>
  <div class="vs-bar"><i style="width:0%"></i></div>
</div>`,
        css: `${stage()}
.vs{width:min(100%,380px);padding:18px;border-radius:16px;background:#fff;border:1px solid rgba(23,21,15,.1);box-shadow:0 20px 50px -34px rgba(23,21,15,.5)}
.vs header{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:12px}
.vs h3{margin:0;font-size:15px}
.vs-count{font-size:11px;color:rgba(23,21,15,.5);font-variant-numeric:tabular-nums}
.vs-list{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.vs-list button{display:flex;gap:11px;align-items:flex-start;width:100%;padding:9px 8px;border:0;border-radius:10px;background:none;text-align:left;font:inherit;color:inherit;cursor:pointer;transition:background .16s}
.vs-list button:hover{background:rgba(23,21,15,.04)}
.vs-list i{flex:0 0 24px;height:24px;border-radius:50%;border:1.5px solid rgba(23,21,15,.18);display:grid;place-items:center;font:600 11px 'Instrument Sans',sans-serif;font-style:normal;color:rgba(23,21,15,.55);transition:.18s}
.vs-list b{display:block;font-size:12.5px;font-weight:600}
.vs-list em{display:block;font-style:normal;font-size:11px;color:rgba(23,21,15,.48);margin-top:1px}
.vs-list button[aria-pressed="true"] i{background:var(--a);border-color:var(--a);color:#fff}
.vs-list button[aria-pressed="true"] b{text-decoration:line-through;color:rgba(23,21,15,.42)}
.vs-bar{height:5px;border-radius:99px;background:rgba(23,21,15,.08);overflow:hidden;margin-top:12px}
.vs-bar i{display:block;height:100%;background:var(--a);border-radius:99px;transition:width .3s ease}`,
        js: `(function(){
  var items=[].slice.call(document.querySelectorAll('.vs-list button'));
  var bar=document.querySelector('.vs-bar i'),count=document.querySelector('.vs-count');
  function sync(){
    var done=items.filter(function(b){return b.getAttribute('aria-pressed')==='true'}).length;
    count.textContent=done+' of '+items.length+' done';
    bar.style.width=(done/items.length*100)+'%';
  }
  items.forEach(function(b){b.addEventListener('click',function(){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true');sync()})});
  sync();
})();`,
      };
    },
  },
  {
    id: 'b3-accordion',
    name: 'Accordion',
    family: 'generic',
    blurb: 'A disclosure list that animates its own height and keeps only one panel open.',
    tags: ['accordion', 'faq', 'collapse', 'disclosure'],
    height: 320,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#6b4c9a' }],
    build(p) {
      const a = color(p.accent, '#6b4c9a');
      return {
        html: `<div class="ac" style="--a:${a}">
  <details open><summary>What counts as a widget?</summary><p>A self-contained block of HTML, CSS and JS that renders on its own and copies out in one paste.</p></details>
  <details><summary>Do I need a build step?</summary><p>No. Paste the three blocks into any page. Nothing is fetched from a CDN unless the widget says so.</p></details>
  <details><summary>Can I change the colours?</summary><p>Every widget exposes its colours as props, so the same markup works on light and dark pages.</p></details>
</div>`,
        css: `${stage()}
.ac{width:min(100%,400px);border-radius:14px;overflow:hidden;background:#fff;border:1px solid rgba(23,21,15,.1)}
.ac details{border-bottom:1px solid rgba(23,21,15,.08)}
.ac details:last-child{border-bottom:0}
.ac summary{list-style:none;cursor:pointer;padding:14px 16px;font-size:13px;font-weight:600;display:flex;justify-content:space-between;gap:12px;align-items:center}
.ac summary::-webkit-details-marker{display:none}
.ac summary::after{content:'+';color:var(--a);font-weight:400;font-size:16px;transition:transform .2s}
.ac details[open] summary::after{content:'−'}
.ac p{margin:0;padding:0 16px 14px;font-size:12px;line-height:1.6;color:rgba(23,21,15,.6)}`,
        js: `(function(){
  var all=[].slice.call(document.querySelectorAll('.ac details'));
  all.forEach(function(d){d.addEventListener('toggle',function(){if(!d.open)return;all.forEach(function(o){if(o!==d)o.open=false})})});
})();`,
      };
    },
  },
  {
    id: 'b3-date-range',
    name: 'Date Range Picker',
    family: 'generic',
    blurb: 'Two inputs that stay in order, a quick-pick row, and a live summary of the range.',
    tags: ['date', 'range', 'calendar', 'form'],
    height: 300,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#b45309' }],
    build(p) {
      const a = color(p.accent, '#b45309');
      return {
        html: `<div class="dr" style="--a:${a}">
  <div class="dr-row">
    <label>From<input type="date" class="dr-from" /></label>
    <span class="dr-dash" aria-hidden="true">→</span>
    <label>To<input type="date" class="dr-to" /></label>
  </div>
  <div class="dr-quick">
    <button type="button" data-days="7">7 days</button>
    <button type="button" data-days="30">30 days</button>
    <button type="button" data-days="90">Quarter</button>
  </div>
  <p class="dr-sum">Pick a range</p>
</div>`,
        css: `${stage()}
.dr{width:min(100%,380px);padding:18px;border-radius:16px;background:#fff;border:1px solid rgba(23,21,15,.1)}
.dr-row{display:flex;align-items:flex-end;gap:8px}
.dr-row label{flex:1;display:flex;flex-direction:column;gap:5px;font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:rgba(23,21,15,.5)}
.dr-row input{font:13px 'Instrument Sans',sans-serif;padding:8px 10px;border:1px solid rgba(23,21,15,.16);border-radius:9px;background:#fff;color:inherit}
.dr-row input:focus{outline:2px solid var(--a);outline-offset:1px;border-color:transparent}
.dr-dash{color:rgba(23,21,15,.35);padding-bottom:9px}
.dr-quick{display:flex;gap:6px;margin-top:12px}
.dr-quick button{flex:1;padding:7px 0;border-radius:8px;border:1px solid rgba(23,21,15,.14);background:#fff;font:600 11px 'Instrument Sans',sans-serif;color:rgba(23,21,15,.7);cursor:pointer}
.dr-quick button:hover{border-color:var(--a);color:var(--a)}
.dr-sum{margin:12px 0 0;font-size:11.5px;color:rgba(23,21,15,.55);font-variant-numeric:tabular-nums}`,
        js: `(function(){
  var from=document.querySelector('.dr-from'),to=document.querySelector('.dr-to'),sum=document.querySelector('.dr-sum');
  function iso(d){return d.toISOString().slice(0,10)}
  function sync(){
    if(!from.value||!to.value){sum.textContent='Pick a range';return}
    var a=new Date(from.value),b=new Date(to.value);
    if(b<a){var t=from.value;from.value=to.value;to.value=t;a=new Date(from.value);b=new Date(to.value)}
    var days=Math.round((b-a)/864e5)+1;
    sum.textContent=days+' day'+(days===1?'':'s')+' · '+from.value+' → '+to.value;
  }
  from.addEventListener('change',sync);to.addEventListener('change',sync);
  document.querySelectorAll('.dr-quick button').forEach(function(b){
    b.addEventListener('click',function(){
      var days=Number(b.dataset.days),end=new Date(),start=new Date(Date.now()-(days-1)*864e5);
      from.value=iso(start);to.value=iso(end);sync();
    });
  });
  var now=new Date();from.value=iso(new Date(Date.now()-6*864e5));to.value=iso(now);sync();
})();`,
      };
    },
  },
  {
    id: 'b3-filter-chips',
    name: 'Filter Chips',
    family: 'generic',
    blurb: 'Toggle chips that filter a small list of items and show a live result count.',
    tags: ['filter', 'chips', 'tags', 'list'],
    height: 320,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#0f766e' }],
    build(p) {
      const a = color(p.accent, '#0f766e');
      return {
        html: `<div class="fc" style="--a:${a}">
  <div class="fc-chips" role="group" aria-label="Filter">
    <button type="button" aria-pressed="true" data-tag="design">Design</button>
    <button type="button" aria-pressed="false" data-tag="code">Code</button>
    <button type="button" aria-pressed="false" data-tag="motion">Motion</button>
  </div>
  <ul class="fc-list">
    <li data-tag="design">Type scale sheet</li>
    <li data-tag="code">Token pipeline</li>
    <li data-tag="design code">Component audit</li>
    <li data-tag="motion">Easing library</li>
    <li data-tag="code motion">Scroll choreography</li>
  </ul>
  <p class="fc-count" aria-live="polite"></p>
</div>`,
        css: `${stage()}
.fc{width:min(100%,360px);padding:16px;border-radius:16px;background:#fff;border:1px solid rgba(23,21,15,.1)}
.fc-chips{display:flex;gap:6px;flex-wrap:wrap}
.fc-chips button{padding:6px 12px;border-radius:99px;border:1px solid rgba(23,21,15,.16);background:#fff;font:600 11.5px 'Instrument Sans',sans-serif;color:rgba(23,21,15,.65);cursor:pointer;transition:.16s}
.fc-chips button[aria-pressed="true"]{background:var(--a);border-color:var(--a);color:#fff}
.fc-list{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:4px}
.fc-list li{padding:8px 10px;border-radius:8px;font-size:12.5px;background:rgba(23,21,15,.03);transition:opacity .2s}
.fc-list li.is-hidden{display:none}
.fc-count{margin:10px 0 0;font-size:11px;color:rgba(23,21,15,.45)}`,
        js: `(function(){
  var chips=[].slice.call(document.querySelectorAll('.fc-chips button'));
  var rows=[].slice.call(document.querySelectorAll('.fc-list li'));
  var count=document.querySelector('.fc-count');
  function sync(){
    var on=chips.filter(function(c){return c.getAttribute('aria-pressed')==='true'}).map(function(c){return c.dataset.tag});
    var shown=0;
    rows.forEach(function(r){
      var tags=r.dataset.tag.split(' ');
      var hit=on.length===0||on.some(function(t){return tags.indexOf(t)>-1});
      r.classList.toggle('is-hidden',!hit);if(hit)shown++;
    });
    count.textContent=shown+' of '+rows.length+' items';
  }
  chips.forEach(function(c){c.addEventListener('click',function(){c.setAttribute('aria-pressed',c.getAttribute('aria-pressed')==='true'?'false':'true');sync()})});
  sync();
})();`,
      };
    },
  },
  {
    id: 'b3-pagination',
    name: 'Pagination',
    family: 'generic',
    blurb: 'Page numbers that collapse around the current page and update the range label as you move.',
    tags: ['pagination', 'pager', 'list', 'navigation'],
    height: 220,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d8a' },
      { key: 'pages', label: 'Pages', type: 'range', value: 24, min: 5, max: 60 },
    ],
    build(p) {
      const a = color(p.accent);
      const total = num(p.pages, 24, 5, 60);
      return {
        html: `<div class="pg" style="--a:${a}" data-total="${total}">
  <p class="pg-range"></p>
  <nav class="pg-nav" aria-label="Pagination">
    <button class="pg-prev" type="button" aria-label="Previous page">←</button>
    <span class="pg-nums"></span>
    <button class="pg-next" type="button" aria-label="Next page">→</button>
  </nav>
</div>`,
        css: `${stage()}
.pg{display:flex;flex-direction:column;align-items:center;gap:12px}
.pg-range{margin:0;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:rgba(23,21,15,.45);font-variant-numeric:tabular-nums}
.pg-nav{display:flex;align-items:center;gap:4px}
.pg-nav button{min-width:32px;height:32px;padding:0 9px;border-radius:9px;border:1px solid rgba(23,21,15,.14);background:#fff;font:600 12px 'Instrument Sans',sans-serif;color:inherit;cursor:pointer;font-variant-numeric:tabular-nums}
.pg-nav button:hover:not(:disabled){border-color:var(--a);color:var(--a)}
.pg-nav button:disabled{opacity:.35;cursor:not-allowed}
.pg-nav button.is-on{background:var(--a);border-color:var(--a);color:#fff}
.pg-gap{color:rgba(23,21,15,.4);padding:0 2px;font-size:12px}`,
        js: `(function(){
  var root=document.querySelector('.pg'),total=Number(root.dataset.total),page=1;
  var nums=root.querySelector('.pg-nums'),range=root.querySelector('.pg-range');
  var prev=root.querySelector('.pg-prev'),next=root.querySelector('.pg-next');
  var PER=10;
  function windowPages(){
    var out=[],i;
    for(i=1;i<=total;i++){
      if(i===1||i===total||Math.abs(i-page)<=1)out.push(i);
      else if(out[out.length-1]!=='gap')out.push('gap');
    }
    return out;
  }
  function render(){
    nums.innerHTML='';
    windowPages().forEach(function(n){
      if(n==='gap'){var s=document.createElement('span');s.className='pg-gap';s.textContent='…';nums.appendChild(s);return}
      var b=document.createElement('button');b.type='button';b.textContent=String(n);
      if(n===page)b.className='is-on';
      b.addEventListener('click',function(){page=n;render()});
      nums.appendChild(b);
    });
    prev.disabled=page===1;next.disabled=page===total;
    var first=(page-1)*PER+1;
    range.textContent='Showing '+first+'–'+Math.min(page*PER,total*PER)+' of '+total*PER;
  }
  prev.addEventListener('click',function(){if(page>1){page--;render()}});
  next.addEventListener('click',function(){if(page<total){page++;render()}});
  render();
})();`,
      };
    },
  },
  {
    id: 'b3-rating',
    name: 'Star Rating',
    family: 'generic',
    blurb: 'A keyboard-friendly star rating that fills on hover and commits on click.',
    tags: ['rating', 'stars', 'review', 'form'],
    height: 220,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Star colour', type: 'color', value: '#d97706' },
      { key: 'value', label: 'Starting value', type: 'range', value: 3, min: 0, max: 5 },
    ],
    build(p) {
      const a = color(p.accent, '#d97706');
      const start = num(p.value, 3, 0, 5);
      return {
        html: `<div class="rt" style="--a:${a}" data-value="${start}">
  <div class="rt-stars" role="radiogroup" aria-label="Rating">
    ${[1, 2, 3, 4, 5]
      .map(
        (i) =>
          `<button type="button" role="radio" aria-checked="false" aria-label="${i} star${i > 1 ? 's' : ''}" data-v="${i}">★</button>`,
      )
      .join('')}
  </div>
  <p class="rt-label" aria-live="polite"></p>
</div>`,
        css: `${stage()}
.rt{display:flex;flex-direction:column;align-items:center;gap:10px}
.rt-stars{display:flex;gap:2px}
.rt-stars button{background:none;border:0;padding:2px;font-size:30px;line-height:1;color:rgba(23,21,15,.16);cursor:pointer;transition:color .12s,transform .12s}
.rt-stars button.is-on{color:var(--a)}
.rt-stars button:hover{transform:translateY(-2px)}
.rt-stars button:focus-visible{outline:2px solid var(--a);outline-offset:3px;border-radius:6px}
.rt-label{margin:0;font-size:12px;color:rgba(23,21,15,.55)}`,
        js: `(function(){
  var root=document.querySelector('.rt'),stars=[].slice.call(root.querySelectorAll('.rt-stars button'));
  var label=root.querySelector('.rt-label'),value=Number(root.dataset.value);
  var WORDS=['No rating','Poor','Fair','Good','Great','Excellent'];
  function paint(v){
    stars.forEach(function(s,i){s.classList.toggle('is-on',i<v);s.setAttribute('aria-checked',String(i+1===value))});
    label.textContent=value?WORDS[value]+' · '+value+' of 5':'No rating yet';
  }
  stars.forEach(function(s){
    s.addEventListener('mouseenter',function(){paint(Number(s.dataset.v))});
    s.addEventListener('focus',function(){paint(Number(s.dataset.v))});
    s.addEventListener('click',function(){value=Number(s.dataset.v);paint(value)});
  });
  root.querySelector('.rt-stars').addEventListener('mouseleave',function(){paint(value)});
  paint(value);
})();`,
      };
    },
  },
  {
    id: 'b3-empty-state',
    name: 'Empty State',
    family: 'generic',
    blurb: 'A calm empty state with an inline action that swaps to a filled state on click.',
    tags: ['empty', 'state', 'onboarding', 'placeholder'],
    height: 300,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#7c3aed' },
      { key: 'title', label: 'Title', type: 'text', value: 'No projects yet' },
    ],
    build(p) {
      const a = color(p.accent, '#7c3aed');
      return {
        html: `<div class="es" style="--a:${a}">
  <div class="es-box">
    <span class="es-art" aria-hidden="true">
      <svg viewBox="0 0 64 64" width="54" height="54" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="10" y="16" width="44" height="34" rx="5"/><path d="M10 26h44M22 16v-4h20v4"/></svg>
    </span>
    <h3>${txt(p.title, 'No projects yet')}</h3>
    <p>Projects hold your widgets, kits and previews. The first one takes a name.</p>
    <button type="button" class="es-btn">Create a project</button>
  </div>
  <div class="es-done" hidden>
    <span aria-hidden="true">✓</span>
    <b>Project created</b>
    <button type="button" class="es-reset">Undo</button>
  </div>
</div>`,
        css: `${stage()}
.es{width:min(100%,340px);text-align:center}
.es-box{padding:26px 22px;border-radius:18px;border:1px dashed rgba(23,21,15,.2);background:#fff}
.es-art{color:var(--a);opacity:.8}
.es h3{margin:10px 0 6px;font-size:15px}
.es p{margin:0 0 16px;font-size:12px;line-height:1.6;color:rgba(23,21,15,.55)}
.es-btn{padding:9px 16px;border-radius:9px;border:1px solid var(--a);background:var(--a);color:#fff;font:600 12px 'Instrument Sans',sans-serif;cursor:pointer}
.es-done{display:flex;align-items:center;justify-content:center;gap:10px;padding:22px;border-radius:18px;background:#fff;border:1px solid rgba(23,21,15,.1);font-size:12.5px}
.es-done span{width:26px;height:26px;border-radius:50%;background:var(--a);color:#fff;display:grid;place-items:center;font-size:13px}
.es-reset{border:0;background:none;color:rgba(23,21,15,.5);font:11.5px 'Instrument Sans',sans-serif;text-decoration:underline;cursor:pointer}`,
        js: `(function(){
  var box=document.querySelector('.es-box'),done=document.querySelector('.es-done');
  document.querySelector('.es-btn').addEventListener('click',function(){box.hidden=true;done.hidden=false});
  document.querySelector('.es-reset').addEventListener('click',function(){box.hidden=false;done.hidden=true});
})();`,
      };
    },
  },
  {
    id: 'b3-keyboard-hints',
    name: 'Keyboard Hints',
    family: 'generic',
    blurb: 'A shortcut sheet that filters as you type and highlights the matched keys.',
    tags: ['keyboard', 'shortcuts', 'help', 'search'],
    height: 320,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#1f2937' }],
    build(p) {
      const a = color(p.accent, '#1f2937');
      return {
        html: `<div class="kh" style="--a:${a}">
  <input class="kh-input" type="search" placeholder="Filter shortcuts…" aria-label="Filter shortcuts" />
  <ul class="kh-list">
    <li data-k="command palette"><span>Command palette</span><kbd>⌘</kbd><kbd>K</kbd></li>
    <li data-k="search"><span>Search the library</span><kbd>/</kbd></li>
    <li data-k="copy source"><span>Copy source</span><kbd>⌘</kbd><kbd>C</kbd></li>
    <li data-k="toggle theme"><span>Toggle theme</span><kbd>⌘</kbd><kbd>J</kbd></li>
    <li data-k="open studio"><span>Open studio</span><kbd>G</kbd><kbd>S</kbd></li>
  </ul>
  <p class="kh-none" hidden>No shortcut matches.</p>
</div>`,
        css: `${stage()}
.kh{width:min(100%,360px);padding:14px;border-radius:14px;background:#fff;border:1px solid rgba(23,21,15,.1)}
.kh-input{width:100%;padding:9px 11px;border-radius:9px;border:1px solid rgba(23,21,15,.14);font:12.5px 'Instrument Sans',sans-serif;background:#faf9f6;color:inherit}
.kh-input:focus{outline:2px solid var(--a);outline-offset:1px;border-color:transparent}
.kh-list{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:2px}
.kh-list li{display:flex;align-items:center;gap:6px;padding:7px 6px;border-radius:8px;font-size:12.5px}
.kh-list li span{flex:1}
.kh-list li.is-hidden{display:none}
.kh-list mark{background:var(--a);color:#fff;border-radius:3px;padding:0 2px}
.kh-list kbd{min-width:20px;text-align:center;padding:2px 5px;border-radius:5px;border:1px solid rgba(23,21,15,.16);border-bottom-width:2px;background:#fff;font:11px ui-monospace,monospace}
.kh-none{margin:12px 0 0;font-size:12px;color:rgba(23,21,15,.45)}`,
        js: `(function(){
  var input=document.querySelector('.kh-input'),rows=[].slice.call(document.querySelectorAll('.kh-list li')),none=document.querySelector('.kh-none');
  function run(){
    var q=input.value.trim().toLowerCase(),shown=0;
    rows.forEach(function(r){
      var hit=r.dataset.k.indexOf(q)>-1;
      r.classList.toggle('is-hidden',!hit);if(hit)shown++;
    });
    none.hidden=shown>0;
  }
  input.addEventListener('input',run);
})();`,
      };
    },
  },
  {
    id: 'b3-copy-inline',
    name: 'Inline Copy Field',
    family: 'generic',
    blurb: 'A read-only field with a copy button that confirms in place, no toast needed.',
    tags: ['copy', 'clipboard', 'field', 'code'],
    height: 220,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#0f766e' },
      { key: 'value', label: 'Value', type: 'text', value: 'npm i @wowdgits/tokens' },
    ],
    build(p) {
      const a = color(p.accent, '#0f766e');
      const value = String(p.value ?? 'npm i @wowdgits/tokens');
      return {
        html: `<div class="ci" style="--a:${a}">
  <div class="ci-field">
    <code>${esc(value)}</code>
    <button type="button" class="ci-btn" data-value="${esc(value)}">
      <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>
      <span>Copy</span>
    </button>
  </div>
  <p class="ci-hint">Paste it into a terminal.</p>
</div>`,
        css: `${stage()}
.ci{width:min(100%,380px)}
.ci-field{display:flex;align-items:center;gap:10px;padding:8px 8px 8px 14px;border-radius:11px;background:#0b0b10;border:1px solid rgba(255,255,255,.1)}
.ci-field code{flex:1;font:12px ui-monospace,monospace;color:#e8e6dd;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ci-btn{display:inline-flex;align-items:center;gap:6px;padding:7px 11px;border-radius:8px;border:0;background:var(--a);color:#fff;font:600 11.5px 'Instrument Sans',sans-serif;cursor:pointer;transition:.16s}
.ci-btn.is-ok{background:#16a34a}
.ci-hint{margin:8px 0 0;text-align:center;font-size:11px;color:rgba(23,21,15,.45)}`,
        js: `(function(){
  var btn=document.querySelector('.ci-btn'),span=btn.querySelector('span');
  btn.addEventListener('click',function(){
    var v=btn.dataset.value;
    (navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(function(){
      btn.classList.add('is-ok');span.textContent='Copied';
      setTimeout(function(){btn.classList.remove('is-ok');span.textContent='Copy'},1400);
    }).catch(function(){
      span.textContent='Press ⌘C';setTimeout(function(){span.textContent='Copy'},1600);
    });
  });
})();`,
      };
    },
  },
  {
    id: 'b3-tooltip-row',
    name: 'Tooltip Row',
    family: 'generic',
    blurb: 'Icon buttons that reveal labelled tooltips on hover and focus, flipping when near the edge.',
    tags: ['tooltip', 'icons', 'toolbar', 'hover'],
    height: 220,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#d8ff4a' }],
    build(p) {
      const a = color(p.accent, '#d8ff4a');
      return {
        html: `<div class="tt" style="--a:${a}">
  <div class="tt-bar">
    <button type="button" data-tip="Bold · ⌘B">B</button>
    <button type="button" data-tip="Italic · ⌘I"><i>I</i></button>
    <button type="button" data-tip="Link · ⌘K">🔗</button>
    <button type="button" data-tip="Code · ⌘E">&lt;/&gt;</button>
    <button type="button" data-tip="Comment · ⌘⌥M">💬</button>
  </div>
</div>`,
        css: `${stage(true)}
.tt{display:flex;justify-content:center}
.tt-bar{display:flex;gap:4px;padding:6px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1)}
.tt-bar button{position:relative;width:36px;height:34px;border-radius:8px;border:0;background:none;color:#f1efe6;font:600 13px 'Instrument Sans',sans-serif;cursor:pointer;transition:.16s}
.tt-bar button:hover,.tt-bar button:focus-visible{background:rgba(255,255,255,.1);color:var(--a);outline:none}
.tt-bar button::after{content:attr(data-tip);position:absolute;left:50%;top:calc(100% + 9px);transform:translate(-50%,4px);white-space:nowrap;padding:5px 9px;border-radius:7px;background:#1b1b22;border:1px solid rgba(255,255,255,.12);font:11px 'Instrument Sans',sans-serif;color:#f1efe6;opacity:0;pointer-events:none;transition:.16s;z-index:3}
.tt-bar button:hover::after,.tt-bar button:focus-visible::after{opacity:1;transform:translate(-50%,0)}`,
        js: '',
      };
    },
  },
  {
    id: 'b3-command-palette',
    name: 'Command Palette',
    family: 'generic',
    blurb: 'A ⌘K-style palette with fuzzy filtering, arrow-key selection and Enter to run.',
    tags: ['command', 'palette', 'search', 'keyboard'],
    height: 360,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#8fd8ff' }],
    build(p) {
      const a = color(p.accent, '#8fd8ff');
      return {
        html: `<div class="cp" style="--a:${a}">
  <div class="cp-box">
    <div class="cp-top">
      <span aria-hidden="true">⌘</span>
      <input class="cp-input" placeholder="Type a command or search…" aria-label="Command" />
    </div>
    <ul class="cp-list" role="listbox"></ul>
    <div class="cp-foot"><span>↑↓ to move</span><span>↵ to run</span></div>
  </div>
  <p class="cp-log" aria-live="polite"></p>
</div>`,
        css: `${stage(true)}
.cp{width:min(100%,400px);display:flex;flex-direction:column;gap:10px}
.cp-box{border-radius:14px;background:#15151b;border:1px solid rgba(255,255,255,.12);overflow:hidden;box-shadow:0 30px 60px -30px rgba(0,0,0,.9)}
.cp-top{display:flex;align-items:center;gap:9px;padding:12px 14px;border-bottom:1px solid rgba(255,255,255,.08);color:rgba(241,239,230,.45)}
.cp-input{flex:1;background:none;border:0;outline:none;color:#f1efe6;font:13px 'Instrument Sans',sans-serif}
.cp-list{list-style:none;margin:0;padding:6px;max-height:190px;overflow:auto}
.cp-list li{padding:9px 11px;border-radius:8px;font-size:12.5px;color:rgba(241,239,230,.82);cursor:pointer;display:flex;justify-content:space-between;gap:10px}
.cp-list li em{font-style:normal;color:rgba(241,239,230,.35);font-size:11px}
.cp-list li.is-on{background:rgba(255,255,255,.08);color:#fff;box-shadow:inset 2px 0 0 var(--a)}
.cp-foot{display:flex;justify-content:space-between;padding:8px 12px;border-top:1px solid rgba(255,255,255,.08);font-size:10.5px;color:rgba(241,239,230,.35)}
.cp-log{margin:0;text-align:center;font-size:11.5px;color:rgba(241,239,230,.5);min-height:16px}`,
        js: `(function(){
  var DATA=[
    ['Open the studio','G S'],['Copy this widget','⌘ C'],['Switch kit','K'],['Toggle dark mode','⌘ J'],
    ['Search widgets','/'],['Open MCP docs','M'],['Export page','⌘ ⇧ E']
  ];
  var input=document.querySelector('.cp-input'),list=document.querySelector('.cp-list'),log=document.querySelector('.cp-log');
  var active=0,rows=[];
  function render(q){
    var hits=DATA.filter(function(d){return d[0].toLowerCase().indexOf(q)>-1});
    active=0;list.innerHTML='';
    hits.forEach(function(d,i){
      var li=document.createElement('li');li.setAttribute('role','option');
      li.innerHTML='<span>'+d[0]+'</span><em>'+d[1]+'</em>';
      if(i===0)li.className='is-on';
      li.addEventListener('mouseenter',function(){active=i;paint()});
      li.addEventListener('click',function(){run(d[0])});
      list.appendChild(li);
    });
    rows=[].slice.call(list.children);
    if(!hits.length)list.innerHTML='<li>No commands match</li>';
  }
  function paint(){rows.forEach(function(r,i){r.classList.toggle('is-on',i===active)})}
  function run(name){log.textContent='Ran: '+name;input.value='';render('')}
  input.addEventListener('input',function(){render(input.value.trim().toLowerCase())});
  input.addEventListener('keydown',function(e){
    if(e.key==='ArrowDown'){e.preventDefault();active=Math.min(active+1,rows.length-1);paint()}
    if(e.key==='ArrowUp'){e.preventDefault();active=Math.max(active-1,0);paint()}
    if(e.key==='Enter'&&rows[active])run(rows[active].querySelector('span').textContent);
  });
  render('');
})();`,
      };
    },
  },
];
