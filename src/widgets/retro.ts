import { LIB } from '../lib/deps';
import { escapeHtml as esc } from '../lib/doc';
import type { Widget } from '../lib/types';

const folderIcon =
  '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M1 3h5l1.4 2H15v8H1z" fill="#f3d264" stroke="#7a6a2a" stroke-width=".8"/></svg>';

const warnIcon =
  '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path d="M16 4 30 28H2z" fill="#ffd24a" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><path d="M16 12v8" stroke="#000" stroke-width="2.6" stroke-linecap="round"/><circle cx="16" cy="24" r="1.7" fill="#000"/></svg>';

const dangerIcon =
  '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="#d63b3b" stroke="#000" stroke-width="1.5"/><path d="M11 11l10 10M21 11 11 21" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';

const okIcon =
  '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="#3aa655" stroke="#000" stroke-width="1.5"/><path d="M9 17l5 5 9-10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export const retro: Widget[] = [
  {
    id: 'r98-window',
    name: 'Windows 98 Window',
    family: 'retro',
    blurb:
      'A complete 98.css window whose minimise, maximise and close buttons really collapse, restore and reopen it.',
    tags: ['window', 'title bar', 'menu bar', 'status bar', 'desktop'],
    height: 340,
    bg: 'light',
    deps: [LIB.css98],
    controls: [
      { key: 'title', label: 'Window title', type: 'text', value: 'My Computer' },
      { key: 'startMax', label: 'Start maximised', type: 'toggle', value: false },
    ],
    build(p) {
      const title = esc(String(p.title));
      const maxed = String(p.startMax) === 'true';
      const rows = [
        ['Local Disk (C:)', '1.99 GB'],
        ['Control Panel', '12 items'],
        ['My Documents', '4 items'],
        ['Recycle Bin', 'empty'],
      ];
      const rowsHtml = rows
        .map(
          ([name, size]) =>
            `<div class="r98w-row"><span class="r98w-ico">${folderIcon}</span><span class="r98w-name">${name}</span><span class="r98w-size">${size}</span></div>`,
        )
        .join('\n      ');
      return {
        html: `<div class="r98w-root">
  <div class="window r98w-win${maxed ? ' is-max' : ''}" data-win>
    <div class="title-bar">
      <div class="title-bar-text">${title}</div>
      <div class="title-bar-controls">
        <button type="button" aria-label="Minimize" data-act="min"></button>
        <button type="button" aria-label="${maxed ? 'Restore' : 'Maximize'}" data-act="max"></button>
        <button type="button" aria-label="Close" data-act="close"></button>
      </div>
    </div>
    <div class="menu-bar r98w-menu" role="menubar" aria-label="Window menu">
      <button type="button" role="menuitem">File</button>
      <button type="button" role="menuitem">Edit</button>
      <button type="button" role="menuitem">View</button>
      <button type="button" role="menuitem">Help</button>
    </div>
    <div class="window-body r98w-body">
      <div class="r98w-tools" role="toolbar" aria-label="Folder tools">
        <button type="button" class="r98w-tool" aria-label="Back"><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M7 2 3 6l4 4" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <button type="button" class="r98w-tool" aria-label="Up one level"><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2 7l4-4 4 4M6 3v7" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <button type="button" class="r98w-tool" aria-label="Refresh"><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M9.5 4.2A4 4 0 1 0 10 7.5" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round"/><path d="M10 2v3H7" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </div>
      <div class="field-row r98w-check">
        <input type="checkbox" id="r98w-hidden" data-hidden>
        <label for="r98w-hidden">Show hidden files</label>
      </div>
      <div class="sunken-panel r98w-panel" data-panel>
        ${rowsHtml}
        <div class="r98w-row r98w-hid"><span class="r98w-ico">${folderIcon}</span><span class="r98w-name">System Volume</span><span class="r98w-size">hidden</span></div>
      </div>
    </div>
    <div class="status-bar r98w-status">
      <p class="status-bar-field">4 object(s)</p>
      <p class="status-bar-field">1.44 MB free</p>
    </div>
  </div>
  <button type="button" class="r98w-reopen" data-reopen hidden>Reopen window</button>
</div>`,
        css: `.r98w-root{position:relative;isolation:isolate;background:#c0c0c0;padding:10px;width:min(100%,380px);min-height:300px;display:flex;flex-direction:column;font-family:Arial,sans-serif}
.r98w-win{flex:none;min-width:0;transition:flex-grow .2s ease,box-shadow .2s ease}
.r98w-win .title-bar-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.r98w-win .title-bar-controls button:focus-visible{outline:1px dotted #000;outline-offset:-3px}
.r98w-win.is-max{flex:1 1 auto;display:flex;flex-direction:column}
.r98w-win.is-max .r98w-body{flex:1 1 auto}
.r98w-win.is-min .r98w-menu,.r98w-win.is-min .r98w-body,.r98w-win.is-min .r98w-status{display:none}
.r98w-win.is-closed{display:none}
.r98w-menu{display:flex;flex-wrap:wrap;gap:1px;padding:1px 2px;background:silver;border-bottom:1px solid #808080;box-shadow:inset 0 1px #fff}
.r98w-menu button{min-width:0;min-height:0;padding:1px 6px;border:0;background:transparent;box-shadow:none;color:#222;text-shadow:none;font:11px "Pixelated MS Sans Serif",Arial;cursor:pointer}
.r98w-menu button:hover,.r98w-menu button:focus-visible{background:navy;color:#fff;outline:none}
.r98w-menu button:active{box-shadow:none}
.r98w-body{margin:8px}
.r98w-tools{display:flex;align-items:center;gap:3px;padding-bottom:6px;border-bottom:1px solid #dfdfdf;margin-bottom:6px}
.r98w-tool{min-width:0;min-height:22px;padding:0 5px;display:inline-flex;align-items:center;gap:4px}
.r98w-check{margin-bottom:6px}
.r98w-panel{max-height:96px;padding:2px;overflow:hidden}
.r98w-row{display:flex;align-items:center;gap:6px;padding:2px 4px;font:11px "Pixelated MS Sans Serif",Arial}
.r98w-row:nth-child(odd){background:#f4f4f4}
.r98w-ico{flex:none;display:flex}
.r98w-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.r98w-size{color:#555;font-size:10px;flex:none}
.r98w-hid{display:none}
.r98w-panel.show-hidden .r98w-hid{display:flex}
.r98w-status{margin-top:2px}
.r98w-reopen{margin:auto;align-self:center}
.r98w-reopen[hidden]{display:none}
@media (prefers-reduced-motion:reduce){.r98w-win{transition:none}}`,
        js: `(function(){
  var root=document.querySelector('.r98w-root');if(!root)return;
  var win=root.querySelector('[data-win]');
  var reopen=root.querySelector('[data-reopen]');
  var maxBtn=root.querySelector('[data-act=max]');
  var minBtn=root.querySelector('[data-act=min]');
  var chk=root.querySelector('[data-hidden]');
  var panel=root.querySelector('[data-panel]');
  function setMax(on){
    if(on)win.classList.remove('is-min');
    win.classList.toggle('is-max',on);
    maxBtn.setAttribute('aria-label',on?'Restore':'Maximize');
  }
  minBtn.addEventListener('click',function(){
    if(!win.classList.contains('is-min'))setMax(false);
    win.classList.toggle('is-min');
  });
  maxBtn.addEventListener('click',function(){
    setMax(!win.classList.contains('is-max'));
  });
  root.querySelector('[data-act=close]').addEventListener('click',function(){
    win.classList.add('is-closed');
    reopen.hidden=false;
    reopen.focus();
  });
  reopen.addEventListener('click',function(){
    win.classList.remove('is-closed','is-min');
    reopen.hidden=true;
    minBtn.focus();
  });
  chk.addEventListener('change',function(){
    panel.classList.toggle('show-hidden',chk.checked);
  });
})();`,
      };
    },
  },

  {
    id: 'r98-dialog',
    name: 'Windows 98 Dialog',
    family: 'retro',
    blurb:
      'A modal 98.css confirmation dialog where OK opens a second, more serious confirm step before anything is deleted.',
    tags: ['dialog', 'modal', 'confirm', 'checkbox', 'warning'],
    height: 300,
    bg: 'light',
    deps: [LIB.css98],
    controls: [
      { key: 'title', label: 'Dialog title', type: 'text', value: 'Confirm File Delete' },
      { key: 'file', label: 'File name', type: 'text', value: 'Report.doc' },
    ],
    build(p) {
      const title = esc(String(p.title));
      const file = esc(String(p.file));
      return {
        html: `<div class="r98d-root">
  <div class="window r98d-win" role="dialog" aria-modal="true" aria-labelledby="r98d-title">
    <div class="title-bar">
      <div class="title-bar-text" id="r98d-title">${title}</div>
      <div class="title-bar-controls">
        <button type="button" aria-label="Close" data-cancel></button>
      </div>
    </div>
    <div class="window-body r98d-body">
      <div class="r98d-step" data-step="1">
        <div class="r98d-msg">
          <span class="r98d-icon" aria-hidden="true">${warnIcon}</span>
          <p>Are you sure you want to delete <strong>${file}</strong>?<br>It will be moved to the Recycle Bin.</p>
        </div>
        <div class="field-row r98d-ask">
          <input type="checkbox" id="r98d-ask" data-ask>
          <label for="r98d-ask">Don't ask again</label>
        </div>
        <div class="field-row r98d-actions">
          <button type="button" data-cancel>Cancel</button>
          <button type="button" class="default" data-ok>OK</button>
        </div>
      </div>
      <div class="r98d-step" data-step="2" hidden>
        <div class="r98d-msg">
          <span class="r98d-icon" aria-hidden="true">${dangerIcon}</span>
          <p><strong>${file}</strong> will be permanently deleted.<br>This cannot be undone. Continue?</p>
        </div>
        <p class="r98d-note" data-note hidden>You won't be asked again.</p>
        <div class="field-row r98d-actions">
          <button type="button" data-back>Back</button>
          <button type="button" class="default" data-del>Delete</button>
        </div>
      </div>
      <div class="r98d-step" data-step="3" hidden>
        <div class="r98d-msg">
          <span class="r98d-icon" aria-hidden="true">${okIcon}</span>
          <p><strong>${file}</strong> was deleted.</p>
        </div>
        <div class="field-row r98d-actions">
          <button type="button" class="default" data-done>Close</button>
        </div>
      </div>
    </div>
  </div>
</div>`,
        css: `.r98d-root{position:relative;isolation:isolate;background:#c0c0c0;padding:10px;width:min(100%,360px);font-family:Arial,sans-serif}
.r98d-win{min-width:0}
.r98d-win .title-bar-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.r98d-win .title-bar-controls button:focus-visible{outline:1px dotted #000;outline-offset:-3px}
.r98d-body{margin:10px 8px 8px}
.r98d-step[hidden]{display:none}
.r98d-msg{display:flex;gap:10px;align-items:flex-start;margin-bottom:10px}
.r98d-msg p{margin:0;min-width:0;overflow-wrap:anywhere;font:11px "Pixelated MS Sans Serif",Arial;line-height:1.7}
.r98d-icon{flex:none;display:flex;width:30px;height:30px}
.r98d-ask{margin:8px 0 12px}
.r98d-actions{justify-content:flex-end}
.r98d-actions button{min-width:64px}
.r98d-note{margin:0 0 10px;font:10px "Pixelated MS Sans Serif",Arial;color:#555}
.r98d-note[hidden]{display:none}`,
        js: `(function(){
  var root=document.querySelector('.r98d-root');if(!root)return;
  var steps=root.querySelectorAll('[data-step]');
  var ask=root.querySelector('[data-ask]');
  var note=root.querySelector('[data-note]');
  function show(n){
    steps.forEach(function(s){
      s.hidden=s.getAttribute('data-step')!==n;
    });
    var target=root.querySelector('[data-step="'+n+'"] .default');
    if(target)target.focus();
  }
  root.querySelector('[data-ok]').addEventListener('click',function(){
    note.hidden=!ask.checked;
    show('2');
  });
  root.querySelector('[data-back]').addEventListener('click',function(){
    show('1');
  });
  root.querySelector('[data-del]').addEventListener('click',function(){
    show('3');
  });
  root.querySelector('[data-done]').addEventListener('click',function(){
    ask.checked=false;
    show('1');
  });
  root.querySelectorAll('[data-cancel]').forEach(function(b){
    b.addEventListener('click',function(){ show('1'); });
  });
})();`,
      };
    },
  },

  {
    id: 'r98-calculator',
    name: 'Windows 98 Calculator',
    family: 'retro',
    blurb:
      'A working four-function calculator in 98.css, with a sunken display and full keyboard input.',
    tags: ['calculator', 'keypad', 'keyboard', 'arithmetic'],
    height: 320,
    bg: 'light',
    deps: [LIB.css98],
    controls: [{ key: 'title', label: 'Window title', type: 'text', value: 'Calculator' }],
    build(p) {
      const title = esc(String(p.title));
      return {
        html: `<div class="r98c-root">
  <div class="window r98c-win" role="group" aria-label="Calculator">
    <div class="title-bar">
      <div class="title-bar-text">${title}</div>
    </div>
    <div class="window-body r98c-body">
      <div class="sunken-panel r98c-display" aria-live="polite">
        <div class="r98c-expr" data-expr></div>
        <div class="r98c-out" data-out>0</div>
      </div>
      <div class="r98c-pad">
        <button type="button" class="r98c-key" data-k="clear">C</button>
        <button type="button" class="r98c-key" data-k="back" aria-label="Backspace">&#8592;</button>
        <button type="button" class="r98c-key" data-k="pct" aria-label="Percent">%</button>
        <button type="button" class="r98c-key r98c-op" data-k="/" aria-label="Divide">&divide;</button>
        <button type="button" class="r98c-key" data-k="7">7</button>
        <button type="button" class="r98c-key" data-k="8">8</button>
        <button type="button" class="r98c-key" data-k="9">9</button>
        <button type="button" class="r98c-key r98c-op" data-k="*" aria-label="Multiply">&times;</button>
        <button type="button" class="r98c-key" data-k="4">4</button>
        <button type="button" class="r98c-key" data-k="5">5</button>
        <button type="button" class="r98c-key" data-k="6">6</button>
        <button type="button" class="r98c-key r98c-op" data-k="-" aria-label="Subtract">&minus;</button>
        <button type="button" class="r98c-key" data-k="1">1</button>
        <button type="button" class="r98c-key" data-k="2">2</button>
        <button type="button" class="r98c-key" data-k="3">3</button>
        <button type="button" class="r98c-key r98c-op" data-k="+" aria-label="Add">+</button>
        <button type="button" class="r98c-key r98c-wide" data-k="0">0</button>
        <button type="button" class="r98c-key" data-k=".">.</button>
        <button type="button" class="r98c-key r98c-eq" data-k="eq" aria-label="Equals">=</button>
      </div>
    </div>
  </div>
</div>`,
        css: `.r98c-root{position:relative;isolation:isolate;background:#c0c0c0;padding:8px;width:min(100%,300px);font-family:Arial,sans-serif}
.r98c-win{min-width:0}
.r98c-win .title-bar-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.r98c-body{margin:6px}
.r98c-display{overflow:hidden;padding:4px 6px;margin-bottom:6px;text-align:right}
.r98c-expr{min-height:12px;font:10px "Pixelated MS Sans Serif",Arial;color:#666;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.r98c-out{font:700 20px "Pixelated MS Sans Serif",Arial;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.r98c-pad{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}
.r98c-key{min-width:0;min-height:30px;padding:0;font-size:13px}
.r98c-op,.r98c-eq{font-weight:700}
.r98c-wide{grid-column:span 2}`,
        js: `(function(){
  var root=document.querySelector('.r98c-root');if(!root)return;
  var out=root.querySelector('[data-out]');
  var expr=root.querySelector('[data-expr]');
  var cur='0',prev=null,op=null,fresh=true;
  function fmt(n){
    if(!isFinite(n))return 'Error';
    var r=Math.round(n*1e10)/1e10;
    var s=String(r);
    if(s.length>12)s=r.toExponential(6).replace('e+','e');
    return s;
  }
  function show(){ out.textContent=cur; }
  function reset(){ cur='0';prev=null;op=null;fresh=true;expr.textContent='';show(); }
  function digit(d){
    if(cur==='Error')reset();
    if(fresh){ cur=(d==='.'?'0.':d);fresh=false; }
    else{
      if(d==='.'&&cur.indexOf('.')>=0)return;
      if(cur==='0'&&d!=='.')cur=d;
      else if(cur.length<14)cur+=d;
    }
    show();
  }
  function back(){
    if(fresh)return;
    cur=cur.length>1?cur.slice(0,-1):'0';
    if(cur==='-')cur='0';
    show();
  }
  function pct(){ cur=fmt(parseFloat(cur)/100);show(); }
  function sym(o){
    return o==='*'?'\\u00d7':o==='/'?'\\u00f7':o==='-'?'\\u2212':o;
  }
  function apply(a,b,o){
    if(o==='+')return a+b;
    if(o==='-')return a-b;
    if(o==='*')return a*b;
    if(o==='/')return b===0?NaN:a/b;
    return b;
  }
  function setOp(o){
    if(cur==='Error'){ reset();return; }
    var n=parseFloat(cur);
    if(op!==null&&!fresh){ n=apply(prev,n,op);cur=fmt(n);show(); }
    prev=n;op=o;fresh=true;
    expr.textContent=fmt(prev)+' '+sym(o);
  }
  function equals(){
    if(op===null||prev===null)return;
    var n=parseFloat(cur);
    var r=apply(prev,n,op);
    expr.textContent=fmt(prev)+' '+sym(op)+' '+fmt(n)+' =';
    cur=fmt(r);prev=null;op=null;fresh=true;show();
  }
  function press(k){
    if(k>='0'&&k<='9'){ digit(k);return; }
    if(k==='.'){ digit('.');return; }
    if(k==='clear'){ reset();return; }
    if(k==='back'){ back();return; }
    if(k==='pct'){ pct();return; }
    if(k==='eq'){ equals();return; }
    if(k==='+'||k==='-'||k==='*'||k==='/')setOp(k);
  }
  root.querySelectorAll('[data-k]').forEach(function(b){
    b.addEventListener('click',function(){ press(b.getAttribute('data-k')); });
  });
  document.addEventListener('keydown',function(e){
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.target&&e.target!==document&&e.target!==document.body&&!root.contains(e.target))return;
    var k=e.key;
    if(e.target&&e.target.tagName==='BUTTON'&&(k==='Enter'||k===' '))return;
    var handled=true;
    if(k>='0'&&k<='9')press(k);
    else if(k==='.')press('.');
    else if(k==='+'||k==='-')press(k);
    else if(k==='*'||k==='x'||k==='X')press('*');
    else if(k==='/')press('/');
    else if(k==='Enter'||k==='=')press('eq');
    else if(k==='Backspace')press('back');
    else if(k==='Escape')press('clear');
    else if(k==='%')press('pct');
    else handled=false;
    if(handled)e.preventDefault();
  });
})();`,
      };
    },
  },

  {
    id: 'r98-tabs',
    name: 'Windows 98 Tabs',
    family: 'retro',
    blurb:
      'A real 98.css tab control with three settings panels that swap on click and arrow keys.',
    tags: ['tabs', 'tablist', 'settings', 'panels'],
    height: 300,
    bg: 'light',
    deps: [LIB.css98],
    controls: [
      {
        key: 'active',
        label: 'Starting tab',
        type: 'select',
        value: 'general',
        options: [
          { label: 'General', value: 'general' },
          { label: 'Appearance', value: 'appearance' },
          { label: 'Advanced', value: 'advanced' },
        ],
      },
    ],
    build(p) {
      const order = ['general', 'appearance', 'advanced'];
      const idx = Math.max(0, order.indexOf(String(p.active)));
      const tabHtml = ['General', 'Appearance', 'Advanced']
        .map(
          (label, i) =>
            `<li class="tab" role="tab" id="r98t-tab-${i}" aria-controls="r98t-panel-${i}" aria-selected="${i === idx ? 'true' : 'false'}" tabindex="${i === idx ? '0' : '-1'}"><a href="#r98t-panel-${i}" tabindex="-1">${label}</a></li>`,
        )
        .join('\n      ');
      return {
        html: `<div class="r98t-root">
  <div class="window r98t-win">
    <menu class="tabs r98t-tabs" role="tablist" aria-label="Display settings">
      ${tabHtml}
    </menu>
    <div class="window r98t-panel" role="tabpanel" id="r98t-panel-0" aria-labelledby="r98t-tab-0"${idx === 0 ? '' : ' hidden'}>
      <div class="window-body r98t-body">
        <fieldset>
          <legend>Desktop</legend>
          <div class="field-row"><input type="checkbox" id="r98t-a" checked><label for="r98t-a">Show icons on desktop</label></div>
          <div class="field-row"><input type="checkbox" id="r98t-b"><label for="r98t-b">Animate windows</label></div>
        </fieldset>
        <div class="field-row r98t-last"><input type="checkbox" id="r98t-c" checked><label for="r98t-c">Remember window positions</label></div>
      </div>
    </div>
    <div class="window r98t-panel" role="tabpanel" id="r98t-panel-1" aria-labelledby="r98t-tab-1"${idx === 1 ? '' : ' hidden'}>
      <div class="window-body r98t-body">
        <div class="field-row-stacked">
          <label for="r98t-theme">Colour scheme</label>
          <select id="r98t-theme"><option>Windows Standard</option><option>High Contrast</option><option>Desert</option></select>
        </div>
        <div class="field-row r98t-last"><input type="checkbox" id="r98t-d"><label for="r98t-d">Show window contents while dragging</label></div>
      </div>
    </div>
    <div class="window r98t-panel" role="tabpanel" id="r98t-panel-2" aria-labelledby="r98t-tab-2"${idx === 2 ? '' : ' hidden'}>
      <div class="window-body r98t-body">
        <ul class="tree-view r98t-tree">
          <li><details open><summary>System</summary>
            <ul><li>Device Manager</li><li>Performance</li></ul>
          </details></li>
          <li><details><summary>Network</summary>
            <ul><li>TCP/IP</li><li>Dial-Up</li></ul>
          </details></li>
        </ul>
      </div>
    </div>
  </div>
</div>`,
        css: `.r98t-root{position:relative;isolation:isolate;background:#c0c0c0;padding:10px;width:min(100%,360px);font-family:Arial,sans-serif}
.r98t-win{min-width:0}
.r98t-tabs{margin:0 0 -2px}
.r98t-tabs li:focus-visible{outline:1px dotted #222;outline-offset:-2px}
.r98t-panel[hidden]{display:none}
.r98t-body{min-height:132px;margin:10px 8px 8px}
.r98t-last{margin-top:6px}
.r98t-tree{max-height:116px;overflow:hidden}`,
        js: `(function(){
  var root=document.querySelector('.r98t-root');if(!root)return;
  var tabs=Array.prototype.slice.call(root.querySelectorAll('[role=tab]'));
  var panels=Array.prototype.slice.call(root.querySelectorAll('[role=tabpanel]'));
  function select(i,focus){
    tabs.forEach(function(t,j){
      var on=j===i;
      t.setAttribute('aria-selected',on?'true':'false');
      t.setAttribute('tabindex',on?'0':'-1');
      panels[j].hidden=!on;
    });
    if(focus)tabs[i].focus();
  }
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(e){
      e.preventDefault();
      select(i,false);
    });
    t.addEventListener('keydown',function(e){
      var n=null;
      if(e.key==='ArrowRight')n=(i+1)%tabs.length;
      else if(e.key==='ArrowLeft')n=(i-1+tabs.length)%tabs.length;
      else if(e.key==='Home')n=0;
      else if(e.key==='End')n=tabs.length-1;
      if(e.key==='Enter'||e.key===' '){ e.preventDefault();select(i,true);return; }
      if(n!==null){ e.preventDefault();select(n,true); }
    });
  });
})();`,
      };
    },
  },

  {
    id: 'r98-progress',
    name: 'Windows 98 Progress',
    family: 'retro',
    blurb:
      'A 98.css progress dialog with a determinate bar, a marquee mode toggle, and working Start and Reset buttons.',
    tags: ['progress', 'progressbar', 'marquee', 'dialog'],
    height: 280,
    bg: 'light',
    deps: [LIB.css98],
    controls: [
      { key: 'title', label: 'Dialog title', type: 'text', value: 'Copying Files' },
      { key: 'task', label: 'Task label', type: 'text', value: 'Copying files' },
    ],
    build(p) {
      const title = esc(String(p.title));
      const task = esc(String(p.task));
      return {
        html: `<div class="r98p-root">
  <div class="window r98p-win" role="dialog" aria-labelledby="r98p-title">
    <div class="title-bar">
      <div class="title-bar-text" id="r98p-title">${title}</div>
    </div>
    <div class="window-body r98p-body">
      <p class="r98p-msg" data-msg>${task}</p>
      <div class="progress-indicator r98p-bar" role="progressbar" aria-label="Copy progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <span class="progress-indicator-bar" style="width:0%"></span>
      </div>
      <div class="field-row r98p-mode">
        <input type="checkbox" id="r98p-ind" data-ind>
        <label for="r98p-ind">Indeterminate (marquee)</label>
      </div>
      <div class="field-row r98p-actions">
        <button type="button" data-start>Start</button>
        <button type="button" data-reset>Reset</button>
        <span class="r98p-pct" data-pct aria-live="polite">0%</span>
      </div>
    </div>
  </div>
</div>`,
        css: `.r98p-root{position:relative;isolation:isolate;background:#c0c0c0;padding:10px;width:min(100%,360px);font-family:Arial,sans-serif}
.r98p-win{min-width:0}
.r98p-win .title-bar-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.r98p-body{margin:10px 8px 8px}
.r98p-msg{margin:0 0 8px;font:11px "Pixelated MS Sans Serif",Arial;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.r98p-bar{overflow:hidden;margin-bottom:8px}
.r98p-bar.is-marquee .progress-indicator-bar{width:35%!important;animation:r98p-slide 1.1s linear infinite}
.r98p-mode{margin-bottom:10px}
.r98p-actions{align-items:center}
.r98p-actions .r98p-pct{margin-left:auto;font:11px "Pixelated MS Sans Serif",Arial}
@keyframes r98p-slide{0%{transform:translateX(-110%)}100%{transform:translateX(300%)}}
@media (prefers-reduced-motion:reduce){
.r98p-bar.is-marquee .progress-indicator-bar{animation:none;width:100%!important;opacity:.55}
}`,
        js: `(function(){
  var root=document.querySelector('.r98p-root');if(!root)return;
  var bar=root.querySelector('.progress-indicator-bar');
  var ind=root.querySelector('.r98p-bar');
  var msg=root.querySelector('[data-msg]');
  var pct=root.querySelector('[data-pct]');
  var chk=root.querySelector('[data-ind]');
  var start=root.querySelector('[data-start]');
  var reset=root.querySelector('[data-reset]');
  var label=msg.textContent;
  var val=0,timer=null,indeterminate=false;
  function paint(){
    bar.style.width=val+'%';
    pct.textContent=val+'%';
    msg.textContent=label+' '+val+'%';
    ind.setAttribute('aria-valuenow',String(val));
  }
  function setInd(on){
    indeterminate=on;
    ind.classList.toggle('is-marquee',on);
    if(on){
      ind.removeAttribute('aria-valuenow');
      ind.setAttribute('aria-busy','true');
      msg.textContent='Calculating time remaining\\u2026';
      pct.textContent='';
    }else{
      ind.setAttribute('aria-busy','false');
      paint();
    }
  }
  function stop(){
    if(timer){ clearInterval(timer);timer=null; }
    start.disabled=false;
  }
  function tick(){
    val=Math.min(100,val+Math.max(1,Math.round((100-val)/10)));
    paint();
    if(val>=100){
      stop();
      msg.textContent='Copy complete.';
    }
  }
  start.addEventListener('click',function(){
    if(timer)return;
    if(indeterminate){ chk.checked=false;setInd(false); }
    if(val>=100){ val=0;paint(); }
    start.disabled=true;
    timer=setInterval(tick,240);
  });
  reset.addEventListener('click',function(){
    stop();
    val=0;
    if(indeterminate){ chk.checked=false;setInd(false); }
    paint();
    msg.textContent=label+' 0%';
  });
  chk.addEventListener('change',function(){
    stop();
    setInd(chk.checked);
  });
  paint();
})();`,
      };
    },
  },

  {
    id: 'r98-start-menu',
    name: 'Windows 98 Start Menu',
    family: 'retro',
    blurb:
      'A 98-style Start button and taskbar whose menu has separators, a Programs submenu and a shutdown row.',
    tags: ['start menu', 'taskbar', 'menu', 'submenu', 'desktop'],
    height: 340,
    bg: 'light',
    deps: [LIB.css98],
    controls: [
      { key: 'user', label: 'Signed-in user', type: 'text', value: 'Administrator' },
      { key: 'clock', label: 'Tray clock', type: 'text', value: '11:42' },
    ],
    build(p) {
      const user = esc(String(p.user));
      const clock = esc(String(p.clock));
      return {
        html: `<div class="r98s-root">
  <div class="r98s-desktop" aria-hidden="true">
    <div class="r98s-shortcut"><span class="r98s-sc-ico"></span>My Computer</div>
    <div class="r98s-shortcut"><span class="r98s-sc-ico"></span>Network Neighborhood</div>
  </div>
  <div class="r98s-menu" id="r98s-menu" role="menu" aria-labelledby="r98s-start" data-menu>
    <div class="r98s-banner" aria-hidden="true">Windows<span>98</span></div>
    <ul class="r98s-list" role="none">
      <li role="none" class="r98s-has-sub">
        <button type="button" role="menuitem" aria-haspopup="menu" aria-expanded="false" data-sub-toggle>Programs<span class="r98s-arrow" aria-hidden="true">&#9656;</span></button>
        <ul class="r98s-sub" role="menu" aria-label="Programs" hidden data-sub>
          <li role="none"><button type="button" role="menuitem">Accessories</button></li>
          <li role="none"><button type="button" role="menuitem">Games</button></li>
          <li role="none"><button type="button" role="menuitem">Explorer</button></li>
        </ul>
      </li>
      <li role="none"><button type="button" role="menuitem">Documents</button></li>
      <li role="none"><button type="button" role="menuitem">Settings</button></li>
      <li role="none"><button type="button" role="menuitem">Find</button></li>
      <li role="none"><button type="button" role="menuitem">Help</button></li>
      <li role="separator" class="r98s-sep"></li>
      <li role="none"><button type="button" role="menuitem">Run&#8230;</button></li>
      <li role="none" class="r98s-shutdown"><button type="button" role="menuitem" data-shutdown><span class="r98s-power" aria-hidden="true"></span>Shut Down&#8230;</button></li>
    </ul>
  </div>
  <div class="r98s-taskbar">
    <button type="button" class="r98s-start" id="r98s-start" aria-haspopup="menu" aria-expanded="true" aria-controls="r98s-menu" data-start>
      <span class="r98s-flag" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Start
    </button>
    <span class="r98s-divider" aria-hidden="true"></span>
    <span class="r98s-task" aria-hidden="true">My Computer</span>
    <span class="r98s-tray">
      <span class="r98s-status" data-status>${user}</span>
      <span class="r98s-clock" data-clock>${clock}</span>
    </span>
  </div>
</div>`,
        css: `.r98s-root{position:relative;isolation:isolate;background:#c0c0c0;padding:10px;width:min(100%,360px);min-height:300px;display:flex;flex-direction:column;justify-content:flex-end;font-family:Arial,sans-serif}
.r98s-desktop{flex:1 1 auto;display:flex;flex-direction:column;gap:8px;padding:4px 2px;min-height:0}
.r98s-shortcut{display:flex;align-items:center;gap:6px;width:max-content;font:11px "Pixelated MS Sans Serif",Arial;color:#222}
.r98s-sc-ico{position:relative;flex:none;width:18px;height:15px;background:#008080;border:1px solid #000;box-shadow:inset 1px 1px #fff,inset -1px -1px #404040}
.r98s-sc-ico:before{content:"";position:absolute;left:5px;right:5px;bottom:-4px;height:3px;background:silver;border:1px solid #404040;box-shadow:inset 1px 1px #fff}
.r98s-sc-ico:after{content:"";position:absolute;left:50%;bottom:-6px;width:7px;height:2px;margin-left:-3px;background:#404040}
.r98s-taskbar{display:flex;align-items:center;gap:4px;height:28px;padding:2px;background:silver;box-shadow:inset 0 1px #fff,inset 0 2px #dfdfdf;border-top:1px solid #808080}
.r98s-start{min-width:0;min-height:22px;padding:0 8px 0 5px;display:inline-flex;align-items:center;gap:5px;font-weight:700}
.r98s-flag{display:grid;grid-template-columns:1fr 1fr;gap:1px;width:13px;height:12px}
.r98s-flag i{display:block;background:#c00}
.r98s-flag i:nth-child(2){background:#0a0}
.r98s-flag i:nth-child(3){background:#00c}
.r98s-flag i:nth-child(4){background:#cc0}
.r98s-divider{flex:none;width:2px;height:18px;box-shadow:inset 1px 0 #808080,inset -1px 0 #fff;margin:0 2px}
.r98s-task{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;height:22px;line-height:22px;padding:0 6px;font:11px "Pixelated MS Sans Serif",Arial;box-shadow:inset -1px -1px #0a0a0a,inset 1px 1px #fff,inset -2px -2px grey,inset 2px 2px #dfdfdf;background:silver}
.r98s-tray{flex:none;display:flex;align-items:center;gap:6px;height:22px;padding:0 6px;box-shadow:inset 1px 1px grey,inset -1px -1px #fff;font:11px "Pixelated MS Sans Serif",Arial}
.r98s-clock{max-width:70px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-variant-numeric:tabular-nums}
.r98s-status{max-width:62px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#333}
.r98s-menu{position:absolute;left:10px;bottom:42px;width:min(170px,calc(100% - 20px));padding:2px;background:silver;box-shadow:inset -1px -1px #0a0a0a,inset 1px 1px #dfdfdf,inset -2px -2px grey,inset 2px 2px #fff;z-index:5}
.r98s-menu[hidden]{display:none}
.r98s-banner{display:flex;align-items:baseline;gap:4px;padding:3px 6px;margin-bottom:2px;background:linear-gradient(90deg,navy,#1084d0);color:#fff;font:700 12px "Pixelated MS Sans Serif",Arial}
.r98s-banner span{font-weight:400;font-size:10px}
.r98s-list{list-style:none;margin:0;padding:0}
.r98s-list li{position:relative}
.r98s-menu button{display:flex;align-items:center;gap:6px;width:100%;min-width:0;min-height:20px;padding:2px 6px;border:0;background:transparent;box-shadow:none;color:#222;text-shadow:none;font:11px "Pixelated MS Sans Serif",Arial;text-align:left;cursor:pointer}
.r98s-menu button:hover,.r98s-menu button:focus-visible{background:navy;color:#fff;outline:none}
.r98s-menu button:active{box-shadow:none}
.r98s-arrow{margin-left:auto;font-size:9px}
.r98s-sep{height:2px;margin:3px 2px;box-shadow:inset 0 1px #808080,inset 0 -1px #fff}
.r98s-shutdown{border-top:1px solid #808080;margin-top:2px;padding-top:2px}
.r98s-power{position:relative;flex:none;width:9px;height:9px;border:1.5px solid currentColor;border-radius:50%;border-top-color:transparent}
.r98s-power:before{content:"";position:absolute;left:50%;top:-2px;width:1.5px;height:6px;margin-left:-.75px;background:currentColor}
.r98s-sub{position:absolute;top:0;left:calc(100% - 4px);width:110px;padding:2px;background:silver;box-shadow:inset -1px -1px #0a0a0a,inset 1px 1px #dfdfdf,inset -2px -2px grey,inset 2px 2px #fff;z-index:6}
.r98s-sub[hidden]{display:none}`,
        js: `(function(){
  var root=document.querySelector('.r98s-root');if(!root)return;
  var start=root.querySelector('[data-start]');
  var menu=root.querySelector('[data-menu]');
  var subToggle=root.querySelector('[data-sub-toggle]');
  var sub=root.querySelector('[data-sub]');
  var status=root.querySelector('[data-status]');
  var idle=status.textContent;
  function topItems(){
    return Array.prototype.slice.call(menu.querySelectorAll('[role=menuitem]')).filter(function(b){
      return !b.closest('[data-sub]')||!sub.hidden;
    });
  }
  function openSub(){
    sub.hidden=false;
    subToggle.setAttribute('aria-expanded','true');
  }
  function closeSub(){
    sub.hidden=true;
    subToggle.setAttribute('aria-expanded','false');
  }
  function open(){
    menu.hidden=false;
    start.setAttribute('aria-expanded','true');
    var first=menu.querySelector('[role=menuitem]');
    if(first)first.focus();
  }
  function close(focus){
    closeSub();
    menu.hidden=true;
    start.setAttribute('aria-expanded','false');
    if(focus)start.focus();
  }
  start.addEventListener('click',function(){
    if(menu.hidden)open();
    else close(false);
  });
  start.addEventListener('keydown',function(e){
    if(e.key==='ArrowDown'){ e.preventDefault();open(); }
  });
  document.addEventListener('click',function(e){
    if(menu.hidden)return;
    if(menu.contains(e.target)||start.contains(e.target))return;
    close(false);
  });
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape')return;
    if(!sub.hidden){ closeSub();subToggle.focus();e.preventDefault();return; }
    if(!menu.hidden){ close(true);e.preventDefault(); }
  });
  subToggle.addEventListener('click',function(e){
    e.stopPropagation();
    if(sub.hidden)openSub();
    else closeSub();
  });
  subToggle.addEventListener('mouseenter',openSub);
  root.querySelector('.r98s-has-sub').addEventListener('mouseleave',closeSub);
  menu.addEventListener('keydown',function(e){
    var list=topItems();
    var i=list.indexOf(document.activeElement);
    if(e.key==='ArrowDown'){ e.preventDefault();list[(i+1)%list.length].focus(); }
    else if(e.key==='ArrowUp'){ e.preventDefault();list[(i-1+list.length)%list.length].focus(); }
    else if(e.key==='ArrowRight'&&document.activeElement===subToggle){ e.preventDefault();openSub();var f=sub.querySelector('[role=menuitem]');if(f)f.focus(); }
    else if(e.key==='ArrowLeft'&&sub.contains(document.activeElement)){ e.preventDefault();closeSub();subToggle.focus(); }
  });
  menu.querySelectorAll('[role=menuitem]').forEach(function(b){
    if(b.hasAttribute('data-sub-toggle'))return;
    b.addEventListener('click',function(){
      if(b.hasAttribute('data-shutdown'))status.textContent='Shutting down\\u2026';
      else status.textContent=b.textContent.trim();
      close(false);
      setTimeout(function(){ status.textContent=idle; },1600);
    });
  });
})();`,
      };
    },
  },
];
