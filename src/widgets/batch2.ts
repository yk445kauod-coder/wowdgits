import { escapeHtml as esc } from '../lib/doc';
import type { Widget } from '../lib/types';

const stage = (dark = false): string => `*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:26px 20px;background:${
  dark ? '#0b0b10' : '#f4f1ea'
};color:${dark ? '#f1efe6' : '#17150f'};font-family:'Instrument Sans',system-ui,sans-serif}`;

const num = (v: unknown, fallback: number, min: number, max: number): number => {
  const n = Number(v);
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : fallback));
};

const color = (v: unknown): string => {
  const s = String(v);
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s : '#8fd8ff';
};

export const batch2: Widget[] = [
  {
    id: 'b2-file-drop',
    name: 'File Drop Zone',
    family: 'generic',
    blurb: 'A drop target that accepts dragged or browsed files and lists each name with its size.',
    tags: ['upload', 'dropzone', 'files', 'form'],
    height: 300,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d8a' },
      { key: 'label', label: 'Heading', type: 'text', value: 'Drop project files' },
    ],
    build(p) {
      const a = color(p.accent);
      const label = esc(String(p.label) || 'Drop project files');
      return {
        html: `<div class="fd" style="--a:${a}">
  <div class="fd-zone" data-zone>
    <span class="fd-ico" aria-hidden="true">⇪</span>
    <p class="fd-title">${label}</p>
    <p class="fd-hint">PNG, JPG or PDF · up to 10 MB each</p>
    <button class="fd-btn" type="button">Browse files</button>
    <input class="fd-input" type="file" multiple aria-label="Choose files" />
  </div>
  <ul class="fd-list" aria-live="polite"></ul>
</div>`,
        css: `${stage()}
.fd{width:min(100%,400px)}
.fd-zone{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;padding:26px 18px;border:1.5px dashed rgba(23,21,15,.24);border-radius:16px;background:#fff;text-align:center;transition:border-color .2s,background .2s,transform .2s}
.fd-zone.is-over{border-color:var(--a);background:${a}0d;transform:scale(1.01)}
.fd-ico{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:${a}1a;color:var(--a);font-size:18px}
.fd-title{margin:4px 0 0;font-size:14px;font-weight:600}
.fd-hint{margin:0;font-size:11.5px;color:rgba(23,21,15,.5)}
.fd-btn{margin-top:10px;padding:8px 14px;border-radius:9px;border:1px solid var(--a);background:var(--a);color:#fff;font:600 12px 'Instrument Sans',sans-serif;cursor:pointer}
.fd-input{display:none}
.fd-list{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:6px}
.fd-list:empty{display:none}
.fd-list li{display:flex;justify-content:space-between;gap:12px;padding:8px 12px;border-radius:9px;background:#fff;border:1px solid rgba(23,21,15,.1);font-size:12px}
.fd-list em{font-style:normal;color:rgba(23,21,15,.45);font-variant-numeric:tabular-nums}`,
        js: `(function(){
  var zone=document.querySelector('.fd-zone');
  var input=document.querySelector('.fd-input');
  var list=document.querySelector('.fd-list');
  if(!zone||!input||!list)return;
  function size(b){
    if(b<1024)return b+' B';
    if(b<1048576)return (b/1024).toFixed(1)+' KB';
    return (b/1048576).toFixed(1)+' MB';
  }
  function show(files){
    list.innerHTML='';
    Array.prototype.forEach.call(files,function(f){
      var li=document.createElement('li');
      var n=document.createElement('span');
      var s=document.createElement('em');
      n.textContent=f.name;
      s.textContent=size(f.size);
      li.appendChild(n);li.appendChild(s);list.appendChild(li);
    });
  }
  document.querySelector('.fd-btn').addEventListener('click',function(){input.click()});
  input.addEventListener('change',function(){show(input.files)});
  ['dragenter','dragover'].forEach(function(t){
    zone.addEventListener(t,function(e){e.preventDefault();zone.classList.add('is-over')});
  });
  ['dragleave','drop'].forEach(function(t){
    zone.addEventListener(t,function(e){e.preventDefault();zone.classList.remove('is-over')});
  });
  zone.addEventListener('drop',function(e){
    if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length)show(e.dataTransfer.files);
  });
})();`,
      };
    },
  },
  {
    id: 'b2-multistep',
    name: 'Multi-step Form',
    family: 'generic',
    blurb: 'A three-step form with a progress bar, inline validation and a working back button.',
    tags: ['form', 'steps', 'validation', 'onboarding'],
    height: 340,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d3a' },
      { key: 'title', label: 'Title', type: 'text', value: 'Create an account' },
    ],
    build(p) {
      const a = color(p.accent);
      const title = esc(String(p.title) || 'Create an account');
      return {
        html: `<form class="ms" style="--a:${a}" novalidate>
  <p class="ms-title">${title}</p>
  <div class="ms-bar" aria-hidden="true"><span data-bar></span></div>
  <div class="ms-step is-on" data-step="0">
    <p class="ms-k">Step 1 of 3</p>
    <label class="ms-l">Full name<input type="text" name="name" placeholder="Ada Lovelace" autocomplete="name" /></label>
  </div>
  <div class="ms-step" data-step="1">
    <p class="ms-k">Step 2 of 3</p>
    <label class="ms-l">Email<input type="email" name="email" placeholder="ada@studio.com" autocomplete="email" /></label>
  </div>
  <div class="ms-step" data-step="2">
    <p class="ms-k">Step 3 of 3</p>
    <label class="ms-l">Team size<select name="size"><option>1–5</option><option>6–20</option><option>21+</option></select></label>
  </div>
  <p class="ms-msg" role="status" aria-live="polite"></p>
  <div class="ms-actions">
    <button class="ms-back" type="button">Back</button>
    <button class="ms-next" type="submit">Continue</button>
  </div>
</form>`,
        css: `${stage()}
.ms{width:min(100%,380px);padding:20px;border-radius:16px;background:#fff;border:1px solid rgba(23,21,15,.1);box-shadow:0 24px 50px -42px rgba(23,21,15,.7)}
.ms-title{margin:0 0 12px;font-size:16px;font-weight:600;letter-spacing:-.01em}
.ms-bar{height:4px;border-radius:999px;background:rgba(23,21,15,.08);overflow:hidden}
.ms-bar span{display:block;height:100%;width:33%;border-radius:999px;background:var(--a);transition:width .35s cubic-bezier(.22,1,.36,1)}
.ms-step{display:none;padding:18px 0 4px;min-height:96px}
.ms-step.is-on{display:block}
.ms-k{margin:0 0 10px;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:rgba(23,21,15,.45)}
.ms-l{display:flex;flex-direction:column;gap:6px;font-size:11.5px;color:rgba(23,21,15,.6)}
.ms-l input,.ms-l select{padding:10px 12px;border-radius:9px;border:1px solid rgba(23,21,15,.16);background:#fbfaf6;font:400 12.5px 'Instrument Sans',sans-serif;color:#17150f;outline:none}
.ms-l input:focus,.ms-l select:focus{border-color:var(--a);box-shadow:0 0 0 3px ${a}22}
.ms-msg{min-height:16px;margin:0;font-size:11px;color:#a33b3b}
.ms-actions{display:flex;gap:8px;margin-top:8px}
.ms-back,.ms-next{flex:1;padding:10px;border-radius:9px;font:600 12.5px 'Instrument Sans',sans-serif;cursor:pointer}
.ms-back{border:1px solid rgba(23,21,15,.16);background:#fff;color:rgba(23,21,15,.7)}
.ms-back:disabled{opacity:.4;cursor:default}
.ms-next{border:1px solid var(--a);background:var(--a);color:#fff}`,
        js: `(function(){
  var form=document.querySelector('.ms');
  if(!form)return;
  var steps=[].slice.call(form.querySelectorAll('.ms-step'));
  var bar=form.querySelector('[data-bar]');
  var msg=form.querySelector('.ms-msg');
  var next=form.querySelector('.ms-next');
  var back=form.querySelector('.ms-back');
  var i=0;
  function paint(){
    steps.forEach(function(s,j){s.classList.toggle('is-on',j===i)});
    bar.style.width=((i+1)/steps.length*100)+'%';
    back.disabled=i===0;
    next.disabled=false;
    next.textContent=i===steps.length-1?'Submit':'Continue';
    msg.textContent='';
  }
  function valid(){
    var field=steps[i].querySelector('input,select');
    if(!field)return true;
    if(field.name==='name'&&!field.value.trim()){msg.textContent='Enter a name to continue.';field.focus();return false}
    if(field.name==='email'&&field.value.indexOf('@')<1){msg.textContent='Enter an email address.';field.focus();return false}
    return true;
  }
  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(!valid())return;
    if(i<steps.length-1){i++;paint();return}
    msg.style.color='var(--a)';
    msg.textContent='Form submitted. Nothing was sent anywhere.';
    next.disabled=true;
  });
  back.addEventListener('click',function(){if(i>0){i--;msg.style.color='';paint()}});
  paint();
})();`,
      };
    },
  },
  {
    id: 'b2-toast-queue',
    name: 'Toast Queue',
    family: 'generic',
    blurb: 'A toast stack that adds one notification per press, caps at four and clears each after a timer.',
    tags: ['toast', 'notification', 'queue', 'feedback'],
    height: 320,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f7d4f' },
      { key: 'label', label: 'Button label', type: 'text', value: 'Trigger toast' },
    ],
    build(p) {
      const a = color(p.accent);
      const label = esc(String(p.label) || 'Trigger toast');
      return {
        html: `<div class="tq" style="--a:${a}">
  <button class="tq-btn" type="button">${label}</button>
  <div class="tq-stack" role="region" aria-label="Notifications" aria-live="polite"></div>
</div>`,
        css: `${stage()}
.tq{width:min(100%,360px);display:flex;flex-direction:column;align-items:stretch;gap:14px}
.tq-btn{align-self:flex-start;padding:9px 14px;border-radius:9px;border:1px solid var(--a);background:var(--a);color:#fff;font:600 12.5px 'Instrument Sans',sans-serif;cursor:pointer}
.tq-stack{display:flex;flex-direction:column;gap:8px}
.tq-t{position:relative;display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:11px;background:#fff;border:1px solid rgba(23,21,15,.1);box-shadow:0 16px 30px -28px rgba(23,21,15,.8);animation:tq-in .28s cubic-bezier(.22,1,.36,1) both;overflow:hidden}
.tq-t.is-out{opacity:0;transform:translateX(14px);transition:opacity .24s,transform .24s}
.tq-dot{width:8px;height:8px;border-radius:50%;background:var(--a);flex:0 0 auto;box-shadow:0 0 0 3px ${a}22}
.tq-t p{margin:0;flex:1;font-size:12.5px;color:rgba(23,21,15,.8)}
.tq-x{border:0;background:none;color:rgba(23,21,15,.35);font-size:11px;cursor:pointer;padding:3px}
.tq-x:hover{color:#17150f}
.tq-t:after{content:'';position:absolute;left:0;bottom:0;height:2px;width:100%;background:var(--a);transform-origin:left;animation:tq-bar 3.4s linear forwards}
@keyframes tq-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes tq-bar{to{transform:scaleX(0)}}`,
        js: `(function(){
  var btn=document.querySelector('.tq-btn');
  var stack=document.querySelector('.tq-stack');
  if(!btn||!stack)return;
  var texts=['Draft saved','Upload complete','Invite sent','Export ready'];
  var n=0;
  function push(){
    var t=document.createElement('div');
    t.className='tq-t';
    var dot=document.createElement('span');
    dot.className='tq-dot';
    dot.setAttribute('aria-hidden','true');
    var p=document.createElement('p');
    p.textContent=texts[n%texts.length];
    n++;
    var x=document.createElement('button');
    x.type='button';x.className='tq-x';x.setAttribute('aria-label','Dismiss notification');x.textContent='✕';
    t.appendChild(dot);t.appendChild(p);t.appendChild(x);
    stack.appendChild(t);
    while(stack.children.length>4)stack.removeChild(stack.firstChild);
    function kill(){
      if(!t.parentNode)return;
      t.classList.add('is-out');
      setTimeout(function(){if(t.parentNode)t.parentNode.removeChild(t)},260);
    }
    x.addEventListener('click',kill);
    setTimeout(kill,3400);
  }
  btn.addEventListener('click',push);
  push();
})();`,
      };
    },
  },
  {
    id: 'b2-inline-edit',
    name: 'Inline Edit',
    family: 'generic',
    blurb: 'Click the text to edit it in place; Enter saves, Escape restores the previous value.',
    tags: ['inline', 'edit', 'input', 'save'],
    height: 240,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#7a4b2a' },
      { key: 'value', label: 'Initial text', type: 'text', value: 'Atlas redesign' },
    ],
    build(p) {
      const a = color(p.accent);
      const value = esc(String(p.value) || 'Atlas redesign');
      return {
        html: `<div class="ie" style="--a:${a}">
  <p class="ie-label">Project name</p>
  <div class="ie-row">
    <span class="ie-val" tabindex="0" role="button" aria-label="Edit project name">${value}</span>
    <input class="ie-input" type="text" aria-label="Project name" />
    <button class="ie-btn" type="button">Edit</button>
  </div>
  <p class="ie-hint">Enter to save · Esc to cancel</p>
</div>`,
        css: `${stage()}
.ie{width:min(100%,380px)}
.ie-label{margin:0 0 10px;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:rgba(23,21,15,.45)}
.ie-row{display:flex;align-items:center;gap:8px;padding:6px;border-radius:12px;background:#fff;border:1px solid rgba(23,21,15,.1)}
.ie-val{flex:1;min-width:0;padding:8px 10px;border-radius:8px;font-size:15px;font-weight:600;letter-spacing:-.01em;cursor:text;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ie-val:hover{background:${a}0f}
.ie-input{flex:1;min-width:0;padding:8px 10px;border-radius:8px;border:1px solid var(--a);background:#fbfaf6;font:600 15px 'Instrument Sans',sans-serif;color:#17150f;outline:none;box-shadow:0 0 0 3px ${a}22}
.ie-btn{flex:0 0 auto;padding:8px 12px;border-radius:8px;border:1px solid rgba(23,21,15,.14);background:#f4f1ea;font:600 11.5px 'Instrument Sans',sans-serif;color:rgba(23,21,15,.7);cursor:pointer}
.ie-btn:hover{border-color:var(--a);color:var(--a)}
.ie-hint{margin:10px 0 0;font-size:11px;color:rgba(23,21,15,.45)}`,
        js: `(function(){
  var val=document.querySelector('.ie-val');
  var input=document.querySelector('.ie-input');
  var btn=document.querySelector('.ie-btn');
  if(!val||!input||!btn)return;
  function open(){
    input.value=val.textContent;
    val.hidden=true;input.hidden=false;
    btn.textContent='Save';
    input.focus();input.select();
  }
  function close(save){
    if(save&&input.value.trim())val.textContent=input.value.trim();
    input.hidden=true;val.hidden=false;
    btn.textContent='Edit';
    val.focus();
  }
  btn.addEventListener('click',function(){if(input.hidden)open();else close(true)});
  val.addEventListener('click',open);
  val.addEventListener('keydown',function(e){
    if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}
  });
  input.addEventListener('keydown',function(e){
    if(e.key==='Enter'){e.preventDefault();close(true)}
    if(e.key==='Escape'){e.preventDefault();close(false)}
  });
  input.addEventListener('blur',function(){if(!input.hidden)close(true)});
  input.hidden=true;
})();`,
      };
    },
  },
  {
    id: 'b2-command-menu',
    name: 'Command Menu',
    family: 'generic',
    blurb: 'A filtered command list with arrow-key movement, Enter to run and Escape to clear.',
    tags: ['command', 'palette', 'search', 'keyboard'],
    height: 340,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#d8ff4a' },
      { key: 'placeholder', label: 'Placeholder', type: 'text', value: 'Type a command' },
    ],
    build(p) {
      const a = color(p.accent);
      const ph = esc(String(p.placeholder) || 'Type a command');
      return {
        html: `<div class="cm" style="--a:${a}">
  <div class="cm-box">
    <input class="cm-in" type="text" placeholder="${ph}" aria-label="Search commands" autocomplete="off" />
    <ul class="cm-list" role="listbox" aria-label="Commands"></ul>
    <p class="cm-foot"><span>↑ ↓ move</span><span>↵ run</span></p>
  </div>
  <p class="cm-out" role="status" aria-live="polite"></p>
</div>`,
        css: `${stage(true)}
.cm{width:min(100%,380px)}
.cm-box{border-radius:14px;background:#14141b;border:1px solid rgba(255,255,255,.1);box-shadow:0 26px 50px -34px #000;overflow:hidden}
.cm-in{width:100%;padding:14px 15px;border:0;border-bottom:1px solid rgba(255,255,255,.08);background:none;color:#f1efe6;font:500 13px 'Instrument Sans',sans-serif;outline:none}
.cm-in::placeholder{color:rgba(241,239,230,.35)}
.cm-list{list-style:none;margin:0;padding:6px;max-height:190px;overflow:auto}
.cm-list li{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 10px;border-radius:8px;font-size:12.5px;color:rgba(241,239,230,.72);cursor:pointer}
.cm-list li.is-on{background:${a}1a;color:${a}}
.cm-list li em{font-style:normal;font-family:'JetBrains Mono',monospace;font-size:10px;border:1px solid rgba(255,255,255,.16);border-radius:5px;padding:2px 5px;color:rgba(241,239,230,.5)}
.cm-list li.is-on em{border-color:${a}55;color:${a}}
.cm-none{padding:12px 10px!important;color:rgba(241,239,230,.4)!important;cursor:default!important}
.cm-foot{display:flex;justify-content:space-between;margin:0;padding:8px 15px;border-top:1px solid rgba(255,255,255,.08);font-size:10px;color:rgba(241,239,230,.35)}
.cm-out{min-height:16px;margin:10px 0 0;font-size:11.5px;color:${a}}`,
        js: `(function(){
  var input=document.querySelector('.cm-in');
  var list=document.querySelector('.cm-list');
  var out=document.querySelector('.cm-out');
  if(!input||!list||!out)return;
  var items=[
    {n:'Create widget',k:'N'},
    {n:'Open settings',k:'S'},
    {n:'Duplicate file',k:'D'},
    {n:'Export HTML',k:'E'},
    {n:'Toggle theme',k:'T'},
    {n:'Invite teammate',k:'I'}
  ];
  var active=0;
  function filtered(){
    var q=input.value.toLowerCase();
    return items.filter(function(it){return it.n.toLowerCase().indexOf(q)>-1});
  }
  function run(name){out.textContent='Ran: '+name}
  function paint(){
    var rows=filtered();
    if(active>=rows.length)active=Math.max(0,rows.length-1);
    list.innerHTML='';
    if(!rows.length){
      var none=document.createElement('li');
      none.className='cm-none';none.textContent='No matching command';
      list.appendChild(none);return;
    }
    rows.forEach(function(it,idx){
      var li=document.createElement('li');
      li.setAttribute('role','option');
      li.setAttribute('aria-selected',idx===active?'true':'false');
      if(idx===active)li.className='is-on';
      var s=document.createElement('span');s.textContent=it.n;
      var k=document.createElement('em');k.textContent=it.k;
      li.appendChild(s);li.appendChild(k);
      li.addEventListener('click',function(){run(it.n)});
      list.appendChild(li);
    });
  }
  function highlight(){
    [].slice.call(list.children).forEach(function(li,idx){
      li.classList.toggle('is-on',idx===active);
      li.setAttribute('aria-selected',idx===active?'true':'false');
    });
  }
  list.addEventListener('mouseover',function(e){
    var li=e.target.closest('li');
    if(!li||li.classList.contains('cm-none'))return;
    var idx=[].slice.call(list.children).indexOf(li);
    if(idx<0||idx===active)return;
    active=idx;highlight();
  });
  input.addEventListener('input',function(){active=0;paint()});
  input.addEventListener('keydown',function(e){
    var rows=filtered();
    if(e.key==='ArrowDown'){e.preventDefault();active=Math.min(rows.length-1,active+1);paint()}
    if(e.key==='ArrowUp'){e.preventDefault();active=Math.max(0,active-1);paint()}
    if(e.key==='Enter'&&rows[active]){e.preventDefault();run(rows[active].n)}
    if(e.key==='Escape'){input.value='';active=0;paint()}
  });
  paint();
})();`,
      };
    },
  },
  {
    id: 'b2-color-row',
    name: 'Colour Picker Row',
    family: 'generic',
    blurb: 'Six swatches, a live preview and a copy button that writes the chosen hex value.',
    tags: ['colour', 'swatch', 'picker', 'copy'],
    height: 260,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Start colour', type: 'color', value: '#2f5d8a' },
      { key: 'label', label: 'Label', type: 'text', value: 'Brand colour' },
    ],
    build(p) {
      const a = color(p.accent);
      const label = esc(String(p.label) || 'Brand colour');
      const swatches = ['#2f5d8a', '#2f7d4f', '#b4762a', '#a33b3b', '#6b4fa0', '#17150f'];
      return {
        html: `<div class="cr" style="--a:${a}">
  <p class="cr-label">${label}</p>
  <div class="cr-row" role="group" aria-label="Colour swatches">
    ${swatches
      .map(
        (c) =>
          `<button type="button" class="cr-sw${c === a ? ' is-on' : ''}" style="background:${c}" data-c="${c}" aria-label="Use ${c}" aria-pressed="${
            c === a
          }"></button>`,
      )
      .join('\n    ')}
  </div>
  <div class="cr-foot">
    <span class="cr-chip" aria-hidden="true"></span>
    <code class="cr-hex">${a}</code>
    <button class="cr-copy" type="button">Copy hex</button>
  </div>
  <p class="cr-msg" role="status" aria-live="polite"></p>
</div>`,
        css: `${stage()}
.cr{width:min(100%,380px)}
.cr-label{margin:0 0 12px;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:rgba(23,21,15,.45)}
.cr-row{display:flex;gap:8px}
.cr-sw{width:38px;height:38px;border-radius:10px;border:2px solid transparent;cursor:pointer;outline-offset:3px;transition:transform .18s}
.cr-sw:hover{transform:translateY(-3px)}
.cr-sw.is-on{border-color:#fff;box-shadow:0 0 0 2px #17150f}
.cr-foot{display:flex;align-items:center;gap:10px;margin-top:16px;padding:8px 10px;border-radius:10px;background:#fff;border:1px solid rgba(23,21,15,.1)}
.cr-chip{width:26px;height:26px;border-radius:8px;background:var(--a);border:1px solid rgba(23,21,15,.14)}
.cr-hex{font-family:'JetBrains Mono',monospace;font-size:12px;color:rgba(23,21,15,.75)}
.cr-copy{margin-left:auto;padding:7px 11px;border-radius:8px;border:1px solid rgba(23,21,15,.14);background:#f4f1ea;font:600 11px 'Instrument Sans',sans-serif;color:rgba(23,21,15,.7);cursor:pointer}
.cr-copy:hover{border-color:var(--a);color:var(--a)}
.cr-msg{min-height:15px;margin:9px 0 0;font-size:11px;color:rgba(23,21,15,.5)}`,
        js: `(function(){
  var root=document.querySelector('.cr');
  if(!root)return;
  var chip=root.querySelector('.cr-chip');
  var hex=root.querySelector('.cr-hex');
  var msg=root.querySelector('.cr-msg');
  var sws=[].slice.call(root.querySelectorAll('.cr-sw'));
  function set(c){
    root.style.setProperty('--a',c);
    chip.style.background=c;
    hex.textContent=c;
    sws.forEach(function(s){
      var on=s.dataset.c===c;
      s.classList.toggle('is-on',on);
      s.setAttribute('aria-pressed',on?'true':'false');
    });
  }
  sws.forEach(function(s){
    s.addEventListener('click',function(){set(s.dataset.c);msg.textContent='Selected '+s.dataset.c});
  });
  root.querySelector('.cr-copy').addEventListener('click',function(){
    var c=hex.textContent;
    function ok(){msg.textContent='Copied '+c}
    function fail(){msg.textContent='Copy blocked — select the value instead'}
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(c).then(ok,fail);
    }else{fail()}
  });
  set(hex.textContent);
})();`,
      };
    },
  },
  {
    id: 'b2-tag-input',
    name: 'Tag Input',
    family: 'generic',
    blurb: 'Type and press Enter to add a tag; Backspace on an empty field removes the last one.',
    tags: ['tags', 'input', 'chips', 'form'],
    height: 280,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f7d4f' },
      { key: 'placeholder', label: 'Placeholder', type: 'text', value: 'Add a topic' },
    ],
    build(p) {
      const a = color(p.accent);
      const ph = esc(String(p.placeholder) || 'Add a topic');
      return {
        html: `<div class="ti" style="--a:${a}">
  <p class="ti-label">Topics</p>
  <div class="ti-box">
    <ul class="ti-tags" aria-label="Selected topics"></ul>
    <input class="ti-in" type="text" aria-label="Add a topic" placeholder="${ph}" />
  </div>
  <p class="ti-hint">Enter adds a tag · Backspace removes the last one</p>
</div>`,
        css: `${stage()}
.ti{width:min(100%,380px)}
.ti-label{margin:0 0 10px;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:rgba(23,21,15,.45)}
.ti-box{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px;border-radius:12px;background:#fff;border:1px solid rgba(23,21,15,.14);min-height:56px}
.ti-box:focus-within{border-color:var(--a);box-shadow:0 0 0 3px ${a}22}
.ti-tags{display:contents;list-style:none;margin:0;padding:0}
.ti-tags li{display:inline-flex;align-items:center;gap:5px;padding:5px 6px 5px 10px;border-radius:999px;background:${a}1a;border:1px solid ${a}33;color:var(--a);font-size:11.5px;font-weight:600}
.ti-tags button{border:0;background:none;color:inherit;font-size:10px;cursor:pointer;padding:2px;opacity:.7}
.ti-tags button:hover{opacity:1}
.ti-in{flex:1;min-width:100px;border:0;background:none;padding:6px 4px;font:400 12.5px 'Instrument Sans',sans-serif;color:#17150f;outline:none}
.ti-hint{margin:10px 0 0;font-size:11px;color:rgba(23,21,15,.45)}`,
        js: `(function(){
  var input=document.querySelector('.ti-in');
  var tags=document.querySelector('.ti-tags');
  if(!input||!tags)return;
  var list=['motion','layout','color'];
  function paint(){
    tags.innerHTML='';
    list.forEach(function(t,i){
      var li=document.createElement('li');
      var s=document.createElement('span');s.textContent=t;
      var b=document.createElement('button');
      b.type='button';b.setAttribute('aria-label','Remove '+t);b.textContent='✕';
      b.addEventListener('click',function(){list.splice(i,1);paint()});
      li.appendChild(s);li.appendChild(b);tags.appendChild(li);
    });
  }
  function add(){
    var v=input.value.trim().replace(/,+$/,'');
    if(!v||list.length>=6)return;
    if(list.indexOf(v.toLowerCase())===-1)list.push(v.toLowerCase());
    input.value='';paint();
  }
  input.addEventListener('keydown',function(e){
    if(e.key==='Enter'||e.key===','){e.preventDefault();add()}
    if(e.key==='Backspace'&&!input.value&&list.length){list.pop();paint()}
  });
  paint();
})();`,
      };
    },
  },
  {
    id: 'b2-notify-bell',
    name: 'Notification Bell',
    family: 'generic',
    blurb: 'A bell with an unread badge that opens a small panel and clears when marked read.',
    tags: ['notification', 'bell', 'badge', 'menu'],
    height: 320,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#a33b3b' },
      { key: 'title', label: 'Heading', type: 'text', value: 'Inbox' },
    ],
    build(p) {
      const a = color(p.accent);
      const title = esc(String(p.title) || 'Inbox');
      return {
        html: `<div class="nb" style="--a:${a}">
  <div class="nb-top">
    <p class="nb-title">${title}</p>
    <button class="nb-bell" type="button" aria-expanded="false" aria-controls="nb-panel" aria-label="Notifications, 3 unread">
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>
      <span class="nb-badge">3</span>
    </button>
  </div>
  <div class="nb-panel" id="nb-panel" hidden>
    <ul class="nb-list">
      <li><span class="nb-dot" aria-hidden="true"></span><div><strong>Build finished</strong><small>2 minutes ago</small></div></li>
      <li><span class="nb-dot" aria-hidden="true"></span><div><strong>Mara left a comment</strong><small>18 minutes ago</small></div></li>
      <li><span class="nb-dot" aria-hidden="true"></span><div><strong>Invite accepted</strong><small>1 hour ago</small></div></li>
    </ul>
    <button class="nb-read" type="button">Mark all read</button>
  </div>
</div>`,
        css: `${stage()}
.nb{width:min(100%,360px)}
.nb-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:12px;background:#fff;border:1px solid rgba(23,21,15,.1)}
.nb-title{margin:0;font-size:13px;font-weight:600}
.nb-bell{position:relative;display:grid;place-items:center;width:36px;height:36px;border-radius:10px;border:1px solid rgba(23,21,15,.12);background:#f7f4ec;color:rgba(23,21,15,.7);cursor:pointer}
.nb-bell:hover{border-color:var(--a);color:var(--a)}
.nb-badge{position:absolute;top:-5px;right:-5px;min-width:17px;height:17px;padding:0 4px;border-radius:999px;background:var(--a);color:#fff;font:700 9.5px/17px 'Instrument Sans',sans-serif;text-align:center}
.nb-badge[hidden]{display:none}
.nb-panel{margin-top:8px;border-radius:12px;background:#fff;border:1px solid rgba(23,21,15,.1);overflow:hidden;box-shadow:0 22px 40px -34px rgba(23,21,15,.7)}
.nb-list{list-style:none;margin:0;padding:4px}
.nb-list li{display:flex;gap:10px;align-items:flex-start;padding:9px 10px;border-radius:8px}
.nb-list li:hover{background:rgba(23,21,15,.03)}
.nb-dot{width:7px;height:7px;border-radius:50%;background:var(--a);margin-top:5px;flex:0 0 auto}
.nb-list li.is-read .nb-dot{background:rgba(23,21,15,.18)}
.nb-list li.is-read strong{color:rgba(23,21,15,.45);font-weight:500}
.nb-list strong{display:block;font-size:12px;font-weight:600}
.nb-list small{display:block;margin-top:2px;font-size:10.5px;color:rgba(23,21,15,.4)}
.nb-read{width:100%;padding:9px;border:0;border-top:1px solid rgba(23,21,15,.08);background:none;font:600 11.5px 'Instrument Sans',sans-serif;color:var(--a);cursor:pointer}
.nb-read:disabled{color:rgba(23,21,15,.35);cursor:default}`,
        js: `(function(){
  var bell=document.querySelector('.nb-bell');
  var panel=document.querySelector('.nb-panel');
  var badge=document.querySelector('.nb-badge');
  var read=document.querySelector('.nb-read');
  if(!bell||!panel||!badge||!read)return;
  bell.addEventListener('click',function(){
    var open=bell.getAttribute('aria-expanded')==='true';
    bell.setAttribute('aria-expanded',open?'false':'true');
    panel.hidden=open;
  });
  read.addEventListener('click',function(){
    badge.hidden=true;
    bell.setAttribute('aria-label','Notifications, none unread');
    read.disabled=true;
    read.textContent='All read';
    [].slice.call(panel.querySelectorAll('li')).forEach(function(li){li.classList.add('is-read')});
  });
})();`,
      };
    },
  },
  {
    id: 'b2-table-sort',
    name: 'Sortable Table',
    family: 'generic',
    blurb: 'A small table whose headings sort rows ascending and then descending on the next press.',
    tags: ['table', 'sort', 'columns', 'list'],
    height: 360,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d8a' },
      { key: 'title', label: 'Title', type: 'text', value: 'Saved widgets' },
    ],
    build(p) {
      const a = color(p.accent);
      const title = esc(String(p.title) || 'Saved widgets');
      const rows: [string, string, number][] = [
        ['Frosted pricing card', 'glassify', 12],
        ['Split-flap counter', 'kinetic', 9],
        ['Gauge arc', 'data', 14],
        ['Ticket stub', 'classic', 7],
        ['Command menu', 'generic', 11],
      ];
      const body = rows
        .map(
          ([n, f, d]) =>
            `<tr data-name="${esc(n)}" data-family="${esc(f)}" data-added="${d}"><td>${esc(n)}</td><td>${esc(f)}</td><td>${d}</td></tr>`,
        )
        .join('\n        ');
      return {
        html: `<div class="ts" style="--a:${a}">
  <p class="ts-title">${title}</p>
  <table class="ts-table">
    <thead>
      <tr>
        <th scope="col" data-col="name" aria-sort="none"><button type="button" data-col="name">Name <span aria-hidden="true">↕</span></button></th>
        <th scope="col" data-col="family" aria-sort="none"><button type="button" data-col="family">Family <span aria-hidden="true">↕</span></button></th>
        <th scope="col" data-col="added" aria-sort="none"><button type="button" data-col="added">Added <span aria-hidden="true">↕</span></button></th>
      </tr>
    </thead>
    <tbody>
        ${body}
    </tbody>
  </table>
  <p class="ts-note">Click a heading to sort. Click again to reverse.</p>
</div>`,
        css: `${stage()}
.ts{width:min(100%,420px)}
.ts-title{margin:0 0 12px;font-size:14px;font-weight:600}
.ts-table{width:100%;border-collapse:collapse;background:#fff;border:1px solid rgba(23,21,15,.1);border-radius:12px;overflow:hidden;font-size:12px}
.ts-table th{padding:0;background:#faf8f2;border-bottom:1px solid rgba(23,21,15,.1);text-align:left}
.ts-table th button{width:100%;display:flex;align-items:center;gap:6px;padding:10px 12px;border:0;background:none;font:600 10.5px 'Instrument Sans',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:rgba(23,21,15,.55);cursor:pointer}
.ts-table th button:hover{color:var(--a)}
.ts-table th span{color:var(--a);font-size:11px}
.ts-table td{padding:10px 12px;border-bottom:1px solid rgba(23,21,15,.06);color:rgba(23,21,15,.72)}
.ts-table tr:last-child td{border-bottom:0}
.ts-table td:last-child{font-variant-numeric:tabular-nums;color:rgba(23,21,15,.5)}
.ts-note{margin:10px 0 0;font-size:11px;color:rgba(23,21,15,.45)}`,
        js: `(function(){
  var table=document.querySelector('.ts-table');
  if(!table)return;
  var tbody=table.tBodies[0];
  var ths=[].slice.call(table.querySelectorAll('th'));
  var dir={};
  function sort(col){
    var numeric=col==='added';
    var rows=[].slice.call(tbody.rows);
    var d=dir[col]==='asc'?'desc':'asc';
    dir[col]=d;
    rows.sort(function(x,y){
      var a=x.dataset[col],b=y.dataset[col];
      var r=numeric?Number(a)-Number(b):a.localeCompare(b);
      return d==='asc'?r:-r;
    });
    rows.forEach(function(r){tbody.appendChild(r)});
    ths.forEach(function(th){
      var on=th.dataset.col===col;
      th.setAttribute('aria-sort',on?(d==='asc'?'ascending':'descending'):'none');
      var s=th.querySelector('span');
      if(s)s.textContent=on?(d==='asc'?'↑':'↓'):'↕';
    });
  }
  [].slice.call(table.querySelectorAll('th button')).forEach(function(b){
    b.addEventListener('click',function(){sort(b.dataset.col)});
  });
})();`,
      };
    },
  },
  {
    id: 'b2-copy-field',
    name: 'Copy Field',
    family: 'generic',
    blurb: 'A read-only field with a copy button that falls back to selection when the clipboard is blocked.',
    tags: ['copy', 'clipboard', 'input', 'embed'],
    height: 240,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#17150f' },
      { key: 'value', label: 'Value', type: 'text', value: 'https://wowdgits.dev/embed/b2-copy-field' },
    ],
    build(p) {
      const a = color(p.accent);
      const value = esc(String(p.value) || 'https://wowdgits.dev/embed/b2-copy-field');
      return {
        html: `<div class="cp" style="--a:${a}">
  <p class="cp-label">Embed URL</p>
  <div class="cp-row">
    <input class="cp-in" type="text" readonly value="${value}" aria-label="Embed URL" />
    <button class="cp-btn" type="button">Copy</button>
  </div>
  <p class="cp-msg" role="status" aria-live="polite"></p>
</div>`,
        css: `${stage()}
.cp{width:min(100%,400px)}
.cp-label{margin:0 0 10px;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:rgba(23,21,15,.45)}
.cp-row{display:flex;gap:6px}
.cp-in{flex:1;min-width:0;padding:10px 12px;border-radius:9px;border:1px solid rgba(23,21,15,.14);background:#fff;font:400 12px 'JetBrains Mono',monospace;color:rgba(23,21,15,.75);outline:none}
.cp-in:focus{border-color:var(--a);box-shadow:0 0 0 3px ${a}1a}
.cp-btn{padding:10px 14px;border-radius:9px;border:1px solid var(--a);background:var(--a);color:#f4f1ea;font:600 12px 'Instrument Sans',sans-serif;cursor:pointer}
.cp-msg{min-height:15px;margin:9px 0 0;font-size:11px;color:rgba(23,21,15,.5)}`,
        js: `(function(){
  var input=document.querySelector('.cp-in');
  var btn=document.querySelector('.cp-btn');
  var msg=document.querySelector('.cp-msg');
  if(!input||!btn||!msg)return;
  btn.addEventListener('click',function(){
    function ok(){msg.textContent='Copied to clipboard'}
    function fail(){msg.textContent='Copy blocked — the text is selected'}
    function fallback(){
      input.select();
      try{document.execCommand('copy')?ok():fail()}catch(e){fail()}
    }
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(input.value).then(ok,fallback);
    }else{fallback()}
  });
})();`,
      };
    },
  },
  {
    id: 'b2-gauge-arc',
    name: 'Gauge Arc',
    family: 'data',
    blurb: 'A semicircular gauge that sweeps from zero to the value, with a needle and a numeric readout.',
    tags: ['gauge', 'arc', 'svg', 'metric'],
    height: 320,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#7dd3fc' },
      { key: 'value', label: 'Value', type: 'range', value: 68, min: 0, max: 100, step: 1, unit: '%' },
      { key: 'label', label: 'Label', type: 'text', value: 'Storage used' },
    ],
    build(p) {
      const a = color(p.accent);
      const v = num(p.value, 68, 0, 100);
      const label = esc(String(p.label) || 'Storage used');
      return {
        html: `<div class="ga" style="--a:${a}">
  <svg viewBox="0 0 240 148" class="ga-svg" aria-hidden="true">
    <path class="ga-track" d="M20 120 A100 100 0 0 1 220 120"/>
    <path class="ga-fill" data-fill data-v="${v}" d="M20 120 A100 100 0 0 1 220 120"/>
    <line class="ga-needle" data-needle x1="120" y1="120" x2="120" y2="48"/>
    <circle class="ga-hub" cx="120" cy="120" r="6"/>
  </svg>
  <p class="ga-read"><b data-num>0</b><span>${label}</span></p>
  <div class="ga-scale" aria-hidden="true"><span>0</span><span>50</span><span>100</span></div>
</div>`,
        css: `${stage(true)}
.ga{width:min(100%,340px);text-align:center}
.ga-svg{display:block;width:100%;height:auto}
.ga-track{fill:none;stroke:rgba(255,255,255,.09);stroke-width:14;stroke-linecap:round}
.ga-fill{fill:none;stroke:var(--a);stroke-width:14;stroke-linecap:round}
.ga-needle{stroke:var(--a);stroke-width:3;stroke-linecap:round;transform-origin:120px 120px}
.ga-hub{fill:var(--a)}
.ga-read{display:flex;align-items:baseline;justify-content:center;gap:8px;margin:4px 0 0}
.ga-read b{font-size:34px;font-weight:600;letter-spacing:-.04em;color:var(--a);font-variant-numeric:tabular-nums}
.ga-read span{font-size:11px;color:rgba(241,239,230,.5)}
.ga-scale{display:flex;justify-content:space-between;padding:6px 18px 0;font-size:10px;color:rgba(241,239,230,.35)}`,
        js: `(function(){
  var fill=document.querySelector('[data-fill]');
  var needle=document.querySelector('[data-needle]');
  var numEl=document.querySelector('[data-num]');
  if(!fill||!needle||!numEl)return;
  var target=Number(fill.dataset.v)||0;
  var C=Math.PI*100;
  var start=0;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function paint(v){
    fill.style.strokeDasharray=(v/100*C)+' '+C;
    needle.style.transform='rotate('+(-90+v*1.8)+'deg)';
    numEl.textContent=String(Math.round(v));
  }
  if(reduce){paint(target);return}
  function frame(ts){
    if(!start)start=ts;
    var k=Math.min(1,(ts-start)/900);
    var e=1-Math.pow(1-k,3);
    paint(target*e);
    if(k<1)requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();`,
      };
    },
  },
  {
    id: 'b2-heatmap',
    name: 'Activity Heatmap',
    family: 'data',
    blurb: 'A twelve by seven grid of shaded cells; hovering or focusing a cell reports its value.',
    tags: ['heatmap', 'grid', 'activity', 'density'],
    height: 300,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f7d4f' },
      { key: 'title', label: 'Title', type: 'text', value: 'Edits per day' },
    ],
    build(p) {
      const a = color(p.accent);
      const title = esc(String(p.title) || 'Edits per day');
      const vals = Array.from({ length: 84 }, (_, i) => {
        const base = Math.abs(Math.sin(i * 1.31) * 9) + Math.abs(Math.cos(i * 0.57) * 7);
        return Math.round(3 + base + (i % 7 === 0 ? 4 : 0));
      });
      const max = Math.max(...vals);
      const alpha = (v: number): string =>
        Math.round(24 + (v / max) * 200)
          .toString(16)
          .padStart(2, '0');
      return {
        html: `<div class="hm" style="--a:${a}">
  <div class="hm-head">
    <p class="hm-title">${title}</p>
    <p class="hm-read" role="status" aria-live="polite">Hover or focus a cell</p>
  </div>
  <div class="hm-grid" role="group" aria-label="Activity by day">
    ${vals
      .map(
        (v, i) =>
          `<button type="button" class="hm-c" style="background:${a}${alpha(v)}" data-v="${v}" data-i="${
            i + 1
          }" aria-label="Day ${i + 1}: ${v} edits"></button>`,
      )
      .join('')}
  </div>
  <div class="hm-legend" aria-hidden="true">
    <span>Less</span>
    <i style="background:${a}22"></i><i style="background:${a}66"></i><i style="background:${a}aa"></i><i style="background:${a}"></i>
    <span>More</span>
  </div>
</div>`,
        css: `${stage()}
.hm{width:min(100%,400px)}
.hm-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:12px}
.hm-title{margin:0;font-size:13.5px;font-weight:600}
.hm-read{margin:0;font-size:10.5px;color:rgba(23,21,15,.45)}
.hm-grid{display:grid;grid-template-columns:repeat(12,1fr);gap:4px}
.hm-c{aspect-ratio:1;border:0;border-radius:3px;padding:0;cursor:pointer;transition:transform .15s,box-shadow .15s}
.hm-c:hover,.hm-c:focus-visible{transform:scale(1.18);box-shadow:0 0 0 2px #17150f;outline:none}
.hm-legend{display:flex;align-items:center;justify-content:flex-end;gap:5px;margin-top:12px;font-size:10px;color:rgba(23,21,15,.4)}
.hm-legend i{width:11px;height:11px;border-radius:3px}`,
        js: `(function(){
  var grid=document.querySelector('.hm-grid');
  var read=document.querySelector('.hm-read');
  if(!grid||!read)return;
  function show(e){
    var c=e.target.closest('.hm-c');
    if(!c)return;
    read.textContent='Day '+c.dataset.i+' · '+c.dataset.v+' edits';
  }
  grid.addEventListener('mouseover',show);
  grid.addEventListener('focusin',show);
  grid.addEventListener('mouseleave',function(){read.textContent='Hover or focus a cell'});
})();`,
      };
    },
  },
  {
    id: 'b2-donut-legend',
    name: 'Donut With Legend',
    family: 'data',
    blurb: 'A four-part donut whose legend buttons remove and restore slices, recalculating the ring each time.',
    tags: ['donut', 'legend', 'svg', 'share'],
    height: 340,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d8a' },
      { key: 'title', label: 'Title', type: 'text', value: 'Where the time went' },
    ],
    build(p) {
      const a = color(p.accent);
      const title = esc(String(p.title) || 'Where the time went');
      const segs = [
        { n: 'Layout', v: 38, c: a },
        { n: 'Colour', v: 26, c: '#f2b880' },
        { n: 'Motion', v: 22, c: '#9db79f' },
        { n: 'Type', v: 14, c: '#b9a2ff' },
      ];
      return {
        html: `<div class="dl" style="--a:${a}">
  <p class="dl-title">${title}</p>
  <div class="dl-body">
    <div class="dl-chart">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle class="dl-ring" cx="60" cy="60" r="44"/>
        ${segs
          .map((s) => `<circle class="dl-seg" cx="60" cy="60" r="44" stroke="${s.c}" data-v="${s.v}"/>`)
          .join('')}
      </svg>
      <div class="dl-mid"><b class="dl-total">100</b><span>% shown</span></div>
    </div>
    <ul class="dl-legend">
      ${segs
        .map(
          (s) =>
            `<li><button type="button" class="dl-key" aria-pressed="true"><i style="background:${s.c}" aria-hidden="true"></i>${esc(
              s.n,
            )}<em>${s.v}%</em></button></li>`,
        )
        .join('')}
    </ul>
  </div>
</div>`,
        css: `${stage()}
.dl{width:min(100%,400px)}
.dl-title{margin:0 0 14px;font-size:13.5px;font-weight:600}
.dl-body{display:flex;align-items:center;gap:22px}
.dl-chart{position:relative;width:170px;flex:0 0 auto}
.dl-chart svg{display:block;width:100%;height:auto}
.dl-ring{fill:none;stroke:rgba(23,21,15,.07);stroke-width:14}
.dl-seg{fill:none;stroke-width:14;transform:rotate(-90deg);transform-origin:60px 60px;transition:stroke-dasharray .4s cubic-bezier(.22,1,.36,1),stroke-dashoffset .4s cubic-bezier(.22,1,.36,1),opacity .3s}
.dl-mid{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none}
.dl-mid b{font-size:26px;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.dl-mid span{font-size:9.5px;letter-spacing:.1em;text-transform:uppercase;color:rgba(23,21,15,.4)}
.dl-legend{list-style:none;margin:0;padding:0;display:grid;gap:4px;flex:1;min-width:0}
.dl-key{display:flex;align-items:center;gap:8px;width:100%;padding:6px 8px;border:0;border-radius:8px;background:none;font:500 11.5px 'Instrument Sans',sans-serif;color:rgba(23,21,15,.7);cursor:pointer;text-align:left}
.dl-key:hover{background:rgba(23,21,15,.04)}
.dl-key i{width:9px;height:9px;border-radius:3px;flex:0 0 auto}
.dl-key em{margin-left:auto;font-style:normal;font-family:'JetBrains Mono',monospace;font-size:10px;color:rgba(23,21,15,.45)}
.dl-key.is-off{opacity:.38;text-decoration:line-through}`,
        js: `(function(){
  var root=document.querySelector('.dl');
  if(!root)return;
  var C=2*Math.PI*44;
  var segs=[].slice.call(root.querySelectorAll('.dl-seg'));
  var btns=[].slice.call(root.querySelectorAll('.dl-key'));
  var totalEl=root.querySelector('.dl-total');
  var vals=segs.map(function(s){return Number(s.dataset.v)});
  var on=vals.map(function(){return true});
  function paint(){
    var sum=0;
    on.forEach(function(x,i){if(x)sum+=vals[i]});
    var off=0;
    segs.forEach(function(s,i){
      if(!on[i]||sum===0){s.style.strokeDasharray='0 '+C;return}
      var len=vals[i]/sum*C;
      s.style.strokeDasharray=len+' '+(C-len);
      s.style.strokeDashoffset=String(-off);
      off+=len;
    });
    totalEl.textContent=String(sum);
  }
  btns.forEach(function(b,i){
    b.addEventListener('click',function(){
      on[i]=!on[i];
      if(!on.some(Boolean))on[i]=true;
      b.setAttribute('aria-pressed',on[i]?'true':'false');
      b.classList.toggle('is-off',!on[i]);
      paint();
    });
  });
  paint();
})();`,
      };
    },
  },
  {
    id: 'b2-bar-race',
    name: 'Bar Race',
    family: 'data',
    blurb: 'Four bars advance at different rates, with pause, reset and a speed control that changes the pace.',
    tags: ['bars', 'race', 'animation', 'compare'],
    height: 340,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#7dd3fc' },
      { key: 'speed', label: 'Speed', type: 'range', value: 2, min: 1, max: 5, step: 1, unit: '×' },
      { key: 'title', label: 'Title', type: 'text', value: 'Requests by region' },
    ],
    build(p) {
      const a = color(p.accent);
      const speed = num(p.speed, 2, 1, 5);
      const title = esc(String(p.title) || 'Requests by region');
      const racers = [
        { n: 'North', r: 1.1, c: a },
        { n: 'West', r: 1.5, c: '#f2b880' },
        { n: 'South', r: 0.9, c: '#9db79f' },
        { n: 'East', r: 1.3, c: '#b9a2ff' },
      ];
      return {
        html: `<div class="br" style="--a:${a}">
  <div class="br-head">
    <p class="br-title">${title}</p>
    <div class="br-ctl">
      <button class="br-play" type="button">Pause</button>
      <button class="br-reset" type="button">Reset</button>
    </div>
  </div>
  <div class="br-rows">
    ${racers
      .map(
        (x) =>
          `<div class="br-row" data-rate="${x.r}"><span class="br-name">${esc(
            x.n,
          )}</span><div class="br-track"><span class="br-bar" style="background:${x.c}"></span></div><b class="br-val">0</b></div>`,
      )
      .join('\n    ')}
  </div>
  <p class="br-note">Values are generated for the demo, not measured.</p>
</div>`,
        css: `${stage(true)}
.br{width:min(100%,400px)}
.br-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}
.br-title{margin:0;font-size:13.5px;font-weight:600}
.br-ctl{display:flex;gap:6px}
.br-play,.br-reset{padding:6px 10px;border-radius:8px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.04);color:#f1efe6;font:600 10.5px 'Instrument Sans',sans-serif;cursor:pointer}
.br-play:hover,.br-reset:hover{background:rgba(255,255,255,.12)}
.br-rows{display:grid;gap:12px}
.br-row{display:grid;grid-template-columns:52px 1fr 34px;align-items:center;gap:10px}
.br-name{font-size:11px;color:rgba(241,239,230,.55)}
.br-track{height:14px;border-radius:999px;background:rgba(255,255,255,.07);overflow:hidden}
.br-bar{display:block;height:100%;width:0;border-radius:999px}
.br-val{font:600 11px 'JetBrains Mono',monospace;color:rgba(241,239,230,.8);text-align:right;font-variant-numeric:tabular-nums}
.br-note{margin:16px 0 0;font-size:10.5px;color:rgba(241,239,230,.35)}`,
        js: `(function(){
  var root=document.querySelector('.br');
  if(!root)return;
  var rows=[].slice.call(root.querySelectorAll('.br-row'));
  var play=root.querySelector('.br-play');
  var reset=root.querySelector('.br-reset');
  if(!rows.length||!play||!reset)return;
  var SPEED=${speed};
  var vals=rows.map(function(){return 0});
  var running=true;
  var raf=0;
  var last=0;
  function paint(){
    rows.forEach(function(row,i){
      var v=Math.min(100,vals[i]);
      row.querySelector('.br-bar').style.width=v+'%';
      row.querySelector('.br-val').textContent=String(Math.round(v));
    });
  }
  function frame(ts){
    if(!last)last=ts;
    var dt=Math.min(60,ts-last);
    last=ts;
    if(running){
      var done=true;
      rows.forEach(function(row,i){
        vals[i]=Math.min(100,vals[i]+Number(row.dataset.rate)*dt/1000*16*SPEED);
        if(vals[i]<100)done=false;
      });
      paint();
      if(done){running=false;play.textContent='Play';last=0;return}
    }
    raf=requestAnimationFrame(frame);
  }
  function start(){
    if(raf)cancelAnimationFrame(raf);
    last=0;raf=requestAnimationFrame(frame);
  }
  play.addEventListener('click',function(){
    running=!running;
    play.textContent=running?'Pause':'Play';
    if(running)start();
  });
  reset.addEventListener('click',function(){
    vals=rows.map(function(){return 0});
    running=true;play.textContent='Pause';
    paint();start();
  });
  paint();start();
})();`,
      };
    },
  },
  {
    id: 'b2-treemap',
    name: 'Treemap Tiles',
    family: 'data',
    blurb: 'Six proportional tiles laid out in a grid; selecting one reports its share of the total.',
    tags: ['treemap', 'tiles', 'proportion', 'grid'],
    height: 340,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d8a' },
      { key: 'title', label: 'Title', type: 'text', value: 'Bundle by module' },
    ],
    build(p) {
      const a = color(p.accent);
      const title = esc(String(p.title) || 'Bundle by module');
      const tiles = [
        { n: 'Layout', v: 34, area: 'big' },
        { n: 'Colour', v: 22, area: 'c' },
        { n: 'Motion', v: 18, area: 'm' },
        { n: 'Type', v: 12, area: 't' },
        { n: 'Data', v: 9, area: 'd' },
        { n: 'Other', v: 5, area: 'o' },
      ];
      const max = 34;
      const alpha = (v: number): string =>
        Math.round(46 + (v / max) * 170)
          .toString(16)
          .padStart(2, '0');
      return {
        html: `<div class="tm" style="--a:${a}">
  <p class="tm-title">${title}</p>
  <div class="tm-grid">
    ${tiles
      .map(
        (t) =>
          `<button type="button" class="tm-t" style="grid-area:${t.area};background:${a}${alpha(
            t.v,
          )}" data-n="${esc(t.n)}" data-v="${t.v}"><b>${esc(t.n)}</b><span>${t.v}%</span></button>`,
      )
      .join('\n    ')}
  </div>
  <p class="tm-read" role="status" aria-live="polite">Select a tile for its share.</p>
</div>`,
        css: `${stage()}
.tm{width:min(100%,400px)}
.tm-title{margin:0 0 12px;font-size:13.5px;font-weight:600}
.tm-grid{display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:78px 78px 64px;grid-template-areas:"big big c c" "big big m t" "d d o o";gap:6px}
.tm-t{display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;padding:9px 10px;border:0;border-radius:9px;color:#17150f;cursor:pointer;text-align:left;transition:transform .18s,box-shadow .18s}
.tm-t:hover,.tm-t:focus-visible{transform:translateY(-2px);box-shadow:0 12px 22px -16px rgba(23,21,15,.7);outline:2px solid #17150f;outline-offset:2px}
.tm-t b{font-size:12.5px;font-weight:600}
.tm-t span{font-size:10px;opacity:.6;font-variant-numeric:tabular-nums}
.tm-read{margin:12px 0 0;font-size:11px;color:rgba(23,21,15,.5);min-height:15px}`,
        js: `(function(){
  var grid=document.querySelector('.tm-grid');
  var read=document.querySelector('.tm-read');
  if(!grid||!read)return;
  grid.addEventListener('click',function(e){
    var t=e.target.closest('.tm-t');
    if(!t)return;
    read.textContent=t.dataset.n+' · '+t.dataset.v+'% of the bundle';
  });
})();`,
      };
    },
  },
  {
    id: 'b2-magnetic',
    name: 'Magnetic Button',
    family: 'motion',
    blurb: 'The button leans toward the pointer while it is inside the panel and settles back when it leaves.',
    tags: ['magnetic', 'pointer', 'button', 'hover'],
    height: 280,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#86efac' },
      { key: 'label', label: 'Button label', type: 'text', value: 'Start a project' },
    ],
    build(p) {
      const a = color(p.accent);
      const label = esc(String(p.label) || 'Start a project');
      return {
        html: `<div class="mg" style="--a:${a}">
  <p class="mg-hint">Move the pointer across the panel</p>
  <div class="mg-field" data-field>
    <button class="mg-btn" type="button">${label}</button>
  </div>
</div>`,
        css: `${stage(true)}
.mg{width:min(100%,380px)}
.mg-hint{margin:0 0 12px;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:rgba(241,239,230,.4)}
.mg-field{display:grid;place-items:center;min-height:150px;border:1px dashed rgba(255,255,255,.14);border-radius:16px;background:rgba(255,255,255,.02)}
.mg-btn{padding:14px 22px;border-radius:12px;border:1px solid var(--a);background:var(--a);color:#08120d;font:600 13px 'Instrument Sans',sans-serif;cursor:pointer;will-change:transform;transition:transform .14s ease-out,box-shadow .2s;box-shadow:0 18px 34px -20px var(--a)}
.mg-btn:hover{box-shadow:0 22px 40px -18px var(--a)}`,
        js: `(function(){
  var field=document.querySelector('[data-field]');
  var btn=document.querySelector('.mg-btn');
  if(!field||!btn)return;
  field.addEventListener('pointermove',function(e){
    var r=btn.getBoundingClientRect();
    var dx=e.clientX-(r.left+r.width/2);
    var dy=e.clientY-(r.top+r.height/2);
    var max=26;
    var d=Math.hypot(dx,dy)||1;
    var f=Math.min(1,max/d);
    btn.style.transform='translate('+(dx*f*0.5)+'px,'+(dy*f*0.5)+'px)';
  });
  field.addEventListener('pointerleave',function(){btn.style.transform=''});
})();`,
      };
    },
  },
  {
    id: 'b2-drag-reorder',
    name: 'Drag To Reorder',
    family: 'motion',
    blurb: 'Rows move with a drag, renumber themselves after every drop and also respond to Alt with the arrow keys.',
    tags: ['drag', 'reorder', 'list', 'keyboard'],
    height: 340,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d8a' },
      { key: 'title', label: 'Title', type: 'text', value: 'Page sections' },
    ],
    build(p) {
      const a = color(p.accent);
      const title = esc(String(p.title) || 'Page sections');
      const items = ['Hero section', 'Feature grid', 'Pricing table', 'Testimonials', 'Footer'];
      return {
        html: `<div class="dr" style="--a:${a}">
  <p class="dr-title">${title}</p>
  <ol class="dr-list">
    ${items
      .map(
        (n, i) =>
          `<li class="dr-item" draggable="true" tabindex="0"><span class="dr-grip" aria-hidden="true">⠿</span><span class="dr-name">${esc(
            n,
          )}</span><span class="dr-num">${i + 1}</span></li>`,
      )
      .join('\n    ')}
  </ol>
  <p class="dr-note">Drag a row to reorder · Alt + ↑/↓ also works</p>
</div>`,
        css: `${stage()}
.dr{width:min(100%,380px)}
.dr-title{margin:0 0 12px;font-size:13.5px;font-weight:600}
.dr-list{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.dr-item{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;background:#fff;border:1px solid rgba(23,21,15,.1);cursor:grab;transition:opacity .2s,box-shadow .2s,transform .2s}
.dr-item:hover{border-color:${a}55}
.dr-item:focus-visible{outline:2px solid var(--a);outline-offset:2px}
.dr-item.is-drag{opacity:.45;box-shadow:0 18px 30px -22px rgba(23,21,15,.8)}
.dr-grip{color:rgba(23,21,15,.3);font-size:13px}
.dr-name{font-size:12.5px;color:rgba(23,21,15,.78)}
.dr-num{margin-left:auto;width:22px;height:22px;border-radius:6px;display:grid;place-items:center;background:${a}14;color:var(--a);font:600 10.5px 'JetBrains Mono',monospace}
.dr-note{margin:12px 0 0;font-size:11px;color:rgba(23,21,15,.45)}`,
        js: `(function(){
  var list=document.querySelector('.dr-list');
  if(!list)return;
  var drag=null;
  function renumber(){
    [].slice.call(list.children).forEach(function(li,i){
      var n=li.querySelector('.dr-num');
      if(n)n.textContent=String(i+1);
    });
  }
  list.addEventListener('dragstart',function(e){
    var li=e.target.closest('.dr-item');
    if(!li)return;
    drag=li;li.classList.add('is-drag');
    if(e.dataTransfer){
      e.dataTransfer.effectAllowed='move';
      try{e.dataTransfer.setData('text/plain','')}catch(err){}
    }
  });
  list.addEventListener('dragend',function(){
    if(drag)drag.classList.remove('is-drag');
    drag=null;renumber();
  });
  list.addEventListener('dragover',function(e){
    e.preventDefault();
    if(!drag)return;
    var after=null;
    [].slice.call(list.children).forEach(function(li){
      if(li===drag||after)return;
      var r=li.getBoundingClientRect();
      if(e.clientY<r.top+r.height/2)after=li;
    });
    if(after)list.insertBefore(drag,after);else list.appendChild(drag);
  });
  list.addEventListener('keydown',function(e){
    var li=e.target.closest('.dr-item');
    if(!li||!e.altKey)return;
    if(e.key==='ArrowUp'&&li.previousElementSibling){
      e.preventDefault();list.insertBefore(li,li.previousElementSibling);renumber();li.focus();
    }
    if(e.key==='ArrowDown'&&li.nextElementSibling){
      e.preventDefault();list.insertBefore(li.nextElementSibling,li);renumber();li.focus();
    }
  });
})();`,
      };
    },
  },
  {
    id: 'b2-cursor-follower',
    name: 'Cursor Follower',
    family: 'motion',
    blurb: 'A dot and a trailing ring chase the pointer inside the panel at two different rates.',
    tags: ['cursor', 'follower', 'pointer', 'lerp'],
    height: 320,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#86efac' },
      { key: 'label', label: 'Caption', type: 'text', value: 'Two rates, one pointer' },
    ],
    build(p) {
      const a = color(p.accent);
      const label = esc(String(p.label) || 'Two rates, one pointer');
      return {
        html: `<div class="cf" style="--a:${a}">
  <div class="cf-pad" data-pad>
    <p class="cf-hint">Move inside this panel</p>
    <span class="cf-dot" data-dot aria-hidden="true"></span>
    <span class="cf-ring" data-ring aria-hidden="true"></span>
  </div>
  <p class="cf-label">${label}</p>
</div>`,
        css: `${stage(true)}
.cf{width:min(100%,380px)}
.cf-pad{position:relative;height:190px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:radial-gradient(120% 100% at 50% 0%,#181822,#101016);overflow:hidden;cursor:none}
.cf-hint{position:absolute;left:0;right:0;bottom:14px;margin:0;text-align:center;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:rgba(241,239,230,.28);pointer-events:none}
.cf-dot,.cf-ring{position:absolute;left:0;top:0;pointer-events:none;opacity:0;transition:opacity .25s}
.cf-dot{width:8px;height:8px;border-radius:50%;background:var(--a)}
.cf-ring{width:34px;height:34px;border-radius:50%;border:1.5px solid var(--a);opacity:0;box-shadow:0 0 22px ${a}55}
.cf-label{margin:12px 0 0;font-size:11.5px;color:rgba(241,239,230,.45);text-align:center}`,
        js: `(function(){
  var pad=document.querySelector('[data-pad]');
  var dot=document.querySelector('[data-dot]');
  var ring=document.querySelector('[data-ring]');
  if(!pad||!dot||!ring)return;
  var tx=0,ty=0,dx=0,dy=0,rx=0,ry=0;
  function place(el,x,y){el.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)'}
  pad.addEventListener('pointerenter',function(){dot.style.opacity='1';ring.style.opacity='1'});
  pad.addEventListener('pointerleave',function(){dot.style.opacity='0';ring.style.opacity='0'});
  pad.addEventListener('pointermove',function(e){
    var r=pad.getBoundingClientRect();
    tx=e.clientX-r.left;ty=e.clientY-r.top;
    if(!dx&&!dy){dx=tx;dy=ty;rx=tx;ry=ty}
  });
  function frame(){
    dx+=(tx-dx)*0.35;dy+=(ty-dy)*0.35;
    rx+=(tx-rx)*0.12;ry+=(ty-ry)*0.12;
    place(dot,dx,dy);place(ring,rx,ry);
    requestAnimationFrame(frame);
  }
  place(dot,0,0);place(ring,0,0);
  frame();
})();`,
      };
    },
  },
  {
    id: 'b2-parallax-card',
    name: 'Parallax Card',
    family: 'motion',
    blurb: 'Pointer position tilts the card and shifts three background layers at different depths.',
    tags: ['parallax', 'tilt', 'pointer', 'layers'],
    height: 340,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#86efac' },
      { key: 'title', label: 'Title', type: 'text', value: 'Depth on demand' },
    ],
    build(p) {
      const a = color(p.accent);
      const title = esc(String(p.title) || 'Depth on demand');
      return {
        html: `<div class="pc" style="--a:${a}">
  <div class="pc-scene" data-scene>
    <article class="pc-card" data-card>
      <span class="pc-layer pc-l1" aria-hidden="true"></span>
      <span class="pc-layer pc-l2" aria-hidden="true"></span>
      <span class="pc-layer pc-l3" aria-hidden="true"></span>
      <p class="pc-kicker">Parallax</p>
      <h3 class="pc-h">${title}</h3>
      <p class="pc-copy">Pointer position sets the tilt; three layers move at different depths.</p>
      <span class="pc-chip">3 layers</span>
    </article>
  </div>
</div>`,
        css: `${stage(true)}
.pc{width:min(100%,360px)}
.pc-scene{perspective:900px}
.pc-card{position:relative;transform-style:preserve-3d;padding:22px;border-radius:18px;border:1px solid rgba(255,255,255,.14);background:linear-gradient(155deg,rgba(255,255,255,.1),rgba(255,255,255,.03));overflow:hidden;transition:transform .14s ease-out;will-change:transform}
.pc-layer{position:absolute;border-radius:50%;filter:blur(22px);pointer-events:none;transition:transform .14s ease-out}
.pc-l1{width:150px;height:150px;right:-40px;top:-50px;background:${a}55}
.pc-l2{width:130px;height:130px;left:-50px;bottom:-40px;background:#a78bfa44}
.pc-l3{width:80px;height:80px;right:30px;bottom:-30px;background:#fb718544}
.pc-kicker{position:relative;margin:0 0 8px;font:600 10px 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:var(--a)}
.pc-h{position:relative;margin:0 0 8px;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:26px;line-height:1.05;letter-spacing:-.01em}
.pc-copy{position:relative;margin:0;font-size:12px;line-height:1.55;color:rgba(241,239,230,.55)}
.pc-chip{position:relative;display:inline-block;margin-top:16px;padding:5px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.16);font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:rgba(241,239,230,.6)}`,
        js: `(function(){
  var scene=document.querySelector('[data-scene]');
  var card=document.querySelector('[data-card]');
  if(!scene||!card)return;
  var l1=card.querySelector('.pc-l1');
  var l2=card.querySelector('.pc-l2');
  var l3=card.querySelector('.pc-l3');
  scene.addEventListener('pointermove',function(e){
    var r=scene.getBoundingClientRect();
    var x=(e.clientX-r.left)/r.width-0.5;
    var y=(e.clientY-r.top)/r.height-0.5;
    card.style.transform='rotateX('+(-y*14)+'deg) rotateY('+(x*18)+'deg)';
    l1.style.transform='translate('+(x*18)+'px,'+(y*14)+'px)';
    l2.style.transform='translate('+(x*-24)+'px,'+(y*-18)+'px)';
    l3.style.transform='translate('+(x*34)+'px,'+(y*22)+'px)';
  });
  scene.addEventListener('pointerleave',function(){
    card.style.transform='';
    l1.style.transform='';l2.style.transform='';l3.style.transform='';
  });
})();`,
      };
    },
  },
  {
    id: 'b2-odometer',
    name: 'Number Odometer',
    family: 'motion',
    blurb: 'Four digit wheels roll to the next value; a button adds one and the reset returns every wheel to zero.',
    tags: ['odometer', 'digits', 'counter', 'roll'],
    height: 280,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#7a4b2a' },
      { key: 'value', label: 'Start value', type: 'range', value: 1284, min: 0, max: 9999, step: 1 },
    ],
    build(p) {
      const a = color(p.accent);
      const v = Math.round(num(p.value, 1284, 0, 9999));
      const digits = String(v).padStart(4, '0').split('');
      const col = (d: string): string =>
        `<span class="od-col" data-d="${d}"><span class="od-strip" style="transform:translateY(-${
          (Number(d) * 100) / 11
        }%)">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0]
          .map((n) => `<span>${n}</span>`)
          .join('')}</span></span>`;
      return {
        html: `<div class="od" style="--a:${a}">
  <p class="od-label">Requests served</p>
  <div class="od-row" data-row data-value="${v}">${digits.map(col).join('')}</div>
  <div class="od-actions">
    <button class="od-add" type="button">Add one</button>
    <button class="od-reset" type="button">Reset</button>
  </div>
  <p class="od-note" role="status" aria-live="polite">Current value ${v}</p>
</div>`,
        css: `${stage()}
.od{width:min(100%,360px)}
.od-label{margin:0 0 12px;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:rgba(23,21,15,.45)}
.od-row{display:flex;gap:8px}
.od-col{display:block;width:64px;height:72px;overflow:hidden;border-radius:10px;background:#fff;border:1px solid rgba(23,21,15,.12);box-shadow:inset 0 -8px 14px -12px rgba(23,21,15,.5)}
.od-strip{display:flex;flex-direction:column;transition:transform .45s cubic-bezier(.22,1,.36,1)}
.od-strip span{display:block;height:72px;line-height:72px;text-align:center;font:600 36px 'Instrument Sans',sans-serif;letter-spacing:-.03em;color:var(--a);font-variant-numeric:tabular-nums}
.od-actions{display:flex;gap:8px;margin-top:16px}
.od-add,.od-reset{padding:9px 14px;border-radius:9px;font:600 11.5px 'Instrument Sans',sans-serif;cursor:pointer}
.od-add{border:1px solid var(--a);background:var(--a);color:#fff}
.od-reset{border:1px solid rgba(23,21,15,.16);background:#fff;color:rgba(23,21,15,.7)}
.od-note{margin:10px 0 0;font-size:11px;color:rgba(23,21,15,.45)}`,
        js: `(function(){
  var row=document.querySelector('.od-row');
  if(!row)return;
  var cols=[].slice.call(row.querySelectorAll('.od-col'));
  var read=document.querySelector('.od-note');
  var add=document.querySelector('.od-add');
  var reset=document.querySelector('.od-reset');
  if(!cols.length||!add||!reset)return;
  var STEP=100/11;
  var value=Number(row.dataset.value)||0;
  function paintDigit(col,d){
    var strip=col.querySelector('.od-strip');
    var old=Number(col.dataset.d)||0;
    if(d===old)return;
    if(d<old){
      strip.style.transition='transform .45s cubic-bezier(.22,1,.36,1)';
      strip.style.transform='translateY(-'+(10*STEP)+'%)';
      setTimeout(function(){
        strip.style.transition='none';
        strip.style.transform='translateY(-'+(d*STEP)+'%)';
        void strip.offsetHeight;
        strip.style.transition='';
      },470);
    }else{
      strip.style.transition='transform .45s cubic-bezier(.22,1,.36,1)';
      strip.style.transform='translateY(-'+(d*STEP)+'%)';
    }
    col.dataset.d=String(d);
  }
  function paint(){
    var s=String(value).padStart(4,'0').split('');
    cols.forEach(function(col,i){paintDigit(col,Number(s[i]))});
    if(read)read.textContent='Current value '+value;
  }
  add.addEventListener('click',function(){
    value=value>=9999?0:value+1;
    paint();
  });
  reset.addEventListener('click',function(){value=0;paint()});
})();`,
      };
    },
  },
  {
    id: 'b2-splitflap',
    name: 'Split-flap Counter',
    family: 'kinetic',
    blurb: 'Four flip cards turn over one digit at a time as the counter advances or resets.',
    tags: ['split-flap', 'counter', 'flip', 'digits'],
    height: 300,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#ff8a6b' },
      { key: 'value', label: 'Start value', type: 'range', value: 42, min: 0, max: 9999, step: 1 },
    ],
    build(p) {
      const a = color(p.accent);
      const v = Math.round(num(p.value, 42, 0, 9999));
      const digits = String(v).padStart(4, '0').split('');
      return {
        html: `<div class="sf" style="--a:${a}">
  <p class="sf-label">Counter</p>
  <div class="sf-row" data-row data-value="${v}">
    ${digits
      .map((d) => `<span class="sf-card" data-d="${d}"><span class="sf-in">${d}</span></span>`)
      .join('')}
  </div>
  <div class="sf-actions">
    <button class="sf-next" type="button">Next</button>
    <button class="sf-zero" type="button">Reset</button>
  </div>
</div>`,
        css: `${stage(true)}
.sf{width:min(100%,360px);text-align:center}
.sf-label{margin:0 0 14px;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:rgba(241,239,230,.4)}
.sf-row{display:flex;justify-content:center;gap:8px;perspective:600px}
.sf-card{position:relative;display:block;width:58px;height:76px;border-radius:8px;background:#1b1b24;border:1px solid rgba(255,255,255,.1);box-shadow:0 12px 24px -18px #000;overflow:hidden}
.sf-card:before{content:'';position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(0,0,0,.55);z-index:2}
.sf-in{display:grid;place-items:center;height:100%;font:600 38px 'Instrument Sans',sans-serif;letter-spacing:-.03em;color:var(--a);transform-origin:50% 50%;backface-visibility:hidden}
.sf-card.is-flip .sf-in{animation:sf-flip .34s ease-in-out}
.sf-actions{display:flex;justify-content:center;gap:8px;margin-top:18px}
.sf-next,.sf-zero{padding:9px 16px;border-radius:9px;font:600 11.5px 'Instrument Sans',sans-serif;cursor:pointer}
.sf-next{border:1px solid var(--a);background:var(--a);color:#160c09}
.sf-zero{border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.04);color:#f1efe6}
@keyframes sf-flip{0%{transform:rotateX(0)}45%{transform:rotateX(90deg)}55%{transform:rotateX(-90deg)}100%{transform:rotateX(0)}}`,
        js: `(function(){
  var row=document.querySelector('.sf-row');
  if(!row)return;
  var cards=[].slice.call(row.querySelectorAll('.sf-card'));
  var next=document.querySelector('.sf-next');
  var zero=document.querySelector('.sf-zero');
  if(!cards.length||!next||!zero)return;
  var value=Number(row.dataset.value)||0;
  var busy=false;
  function flip(card,d){
    if(String(card.dataset.d)===String(d))return;
    var inner=card.querySelector('.sf-in');
    card.classList.remove('is-flip');
    void card.offsetWidth;
    card.classList.add('is-flip');
    setTimeout(function(){inner.textContent=String(d);card.dataset.d=String(d)},160);
    setTimeout(function(){card.classList.remove('is-flip')},360);
  }
  function paint(){
    var s=String(value).padStart(4,'0').split('');
    cards.forEach(function(c,i){flip(c,Number(s[i]))});
  }
  next.addEventListener('click',function(){
    if(busy)return;
    busy=true;
    value=value>=9999?0:value+1;
    paint();
    setTimeout(function(){busy=false},380);
  });
  zero.addEventListener('click',function(){value=0;paint()});
})();`,
      };
    },
  },
  {
    id: 'b2-scramble',
    name: 'Text Scramble',
    family: 'kinetic',
    blurb: 'The line resolves from random glyphs to the target sentence and can be replayed.',
    tags: ['scramble', 'decode', 'text', 'replay'],
    height: 260,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#ff8a6b' },
      { key: 'text', label: 'Text', type: 'text', value: 'Motion is a kind of grammar' },
    ],
    build(p) {
      const a = color(p.accent);
      const raw = String(p.text) || 'Motion is a kind of grammar';
      const text = esc(raw);
      const jsText = JSON.stringify(raw).replace(/</g, '\\u003c');
      return {
        html: `<div class="sc" style="--a:${a}">
  <p class="sc-kicker">Decoded text</p>
  <p class="sc-line" data-line aria-hidden="true">${text}</p>
  <p class="sr-only">${text}</p>
  <button class="sc-b" type="button">Replay</button>
</div>`,
        css: `${stage(true)}
.sc{width:min(100%,400px)}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.sc-kicker{margin:0 0 10px;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:rgba(241,239,230,.4)}
.sc-line{min-height:2.4em;margin:0;font-family:'JetBrains Mono',monospace;font-size:20px;line-height:1.35;color:var(--a);overflow-wrap:anywhere}
.sc-b{margin-top:16px;padding:9px 14px;border-radius:9px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);color:#f1efe6;font:600 11.5px 'Instrument Sans',sans-serif;cursor:pointer}
.sc-b:hover{background:rgba(255,255,255,.12)}`,
        js: `(function(){
  var line=document.querySelector('[data-line]');
  if(!line)return;
  var target=${jsText};
  var glyphs='!<>-_/[]{}—=+*^?#';
  var frame=0;
  var timer=0;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function run(){
    if(reduce){line.textContent=target;return}
    frame=0;
    if(timer)clearInterval(timer);
    timer=setInterval(function(){
      frame++;
      var out='';
      for(var i=0;i<target.length;i++){
        if(target.charAt(i)===' '){out+=' ';continue}
        if(i<frame*0.5)out+=target.charAt(i);
        else out+=glyphs.charAt(Math.floor(Math.random()*glyphs.length));
      }
      line.textContent=out;
      if(frame*0.5>=target.length){
        line.textContent=target;
        clearInterval(timer);timer=0;
      }
    },32);
  }
  document.querySelector('.sc-b').addEventListener('click',run);
  run();
})();`,
      };
    },
  },
  {
    id: 'b2-mask-reveal',
    name: 'Mask Reveal',
    family: 'kinetic',
    blurb: 'Each line of the headline rises out of its own mask, staggered by the gap control.',
    tags: ['mask', 'reveal', 'headline', 'stagger'],
    height: 300,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#ff8a6b' },
      { key: 'headline', label: 'Headline', type: 'text', value: 'Type that arrives line by line' },
      { key: 'gap', label: 'Line gap', type: 'range', value: 90, min: 30, max: 200, step: 10, unit: 'ms' },
    ],
    build(p) {
      const a = color(p.accent);
      const headline = String(p.headline) || 'Type that arrives line by line';
      const gap = Math.round(num(p.gap, 90, 30, 200));
      const words = headline.split(/\s+/).filter(Boolean);
      const lines: string[] = [];
      for (let i = 0; i < words.length; i += 2) lines.push(words.slice(i, i + 2).join(' '));
      if (!lines.length) lines.push('Type that arrives');
      return {
        html: `<div class="mr" style="--a:${a}">
  <p class="mr-kicker">Mask reveal</p>
  <h2 class="mr-h">
    ${lines.map((w) => `<span class="mr-line"><span>${esc(w)}</span></span>`).join('\n    ')}
  </h2>
  <button class="mr-b" type="button">Replay</button>
</div>`,
        css: `${stage(true)}
.mr{width:min(100%,400px)}
.mr-kicker{margin:0 0 12px;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:rgba(241,239,230,.4)}
.mr-h{margin:0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:38px;line-height:1.06;letter-spacing:-.01em;color:#f1efe6}
.mr-line{display:block;overflow:hidden;padding-bottom:.08em}
.mr-line>span{display:block;transform:translateY(115%);transition:transform .7s cubic-bezier(.22,1,.36,1)}
.mr.is-in .mr-line>span{transform:translateY(0)}
.mr-b{margin-top:18px;padding:9px 14px;border-radius:9px;border:1px solid var(--a);background:var(--a);color:#160c09;font:600 11.5px 'Instrument Sans',sans-serif;cursor:pointer}`,
        js: `(function(){
  var root=document.querySelector('.mr');
  if(!root)return;
  var lines=[].slice.call(root.querySelectorAll('.mr-line'));
  if(!lines.length)return;
  var GAP=${gap};
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function play(){
    root.classList.remove('is-in');
    void root.offsetWidth;
    lines.forEach(function(l,i){l.style.transitionDelay=reduce?'0ms':(i*GAP)+'ms'});
    root.classList.add('is-in');
  }
  root.querySelector('.mr-b').addEventListener('click',play);
  play();
})();`,
      };
    },
  },
  {
    id: 'b2-marquee-ticker',
    name: 'Marquee Ticker',
    family: 'kinetic',
    blurb: 'A duplicated text track loops without a seam; hovering the band pauses it and the control sets the speed.',
    tags: ['marquee', 'ticker', 'loop', 'speed'],
    height: 240,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#a33b3b' },
      { key: 'text', label: 'Text', type: 'text', value: 'New widgets every Friday' },
      { key: 'speed', label: 'Loop time', type: 'range', value: 18, min: 6, max: 40, step: 2, unit: 's' },
    ],
    build(p) {
      const a = color(p.accent);
      const text = esc(String(p.text) || 'New widgets every Friday');
      const speed = Math.round(num(p.speed, 18, 6, 40));
      const unit = `<span>${text}</span><i aria-hidden="true">◆</i>`;
      const half = unit.repeat(3);
      return {
        html: `<div class="mk" style="--a:${a}">
  <div class="mk-band">
    <div class="mk-track" style="animation-duration:${speed}s">${half}${half}</div>
  </div>
  <p class="mk-note">Hover the band to pause · ${speed}s per loop</p>
</div>`,
        css: `${stage()}
.mk{width:min(100%,420px);min-width:0}
.mk-band{overflow:hidden;max-width:100%;border-top:1px solid rgba(23,21,15,.14);border-bottom:1px solid rgba(23,21,15,.14);padding:12px 0}
.mk-track{display:flex;width:max-content;animation:mk-run linear infinite}
.mk-track span{font-family:'Instrument Serif',Georgia,serif;font-size:24px;letter-spacing:-.01em;white-space:nowrap;padding:0 10px}
.mk-track i{display:flex;align-items:center;color:var(--a);font-style:normal;font-size:11px}
.mk-band:hover .mk-track{animation-play-state:paused}
.mk-note{margin:10px 0 0;font-size:11px;color:rgba(23,21,15,.45)}
@keyframes mk-run{to{transform:translateX(-50%)}}`,
        js: `(function(){
  var track=document.querySelector('.mk-track');
  if(!track)return;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce)track.style.animation='none';
})();`,
      };
    },
  },
  {
    id: 'b2-rotary-dial',
    name: 'Rotary Dial',
    family: 'classic',
    blurb: 'A draggable dial with eleven ticks that maps pointer angle to a value from zero to ten.',
    tags: ['dial', 'knob', 'drag', 'slider'],
    height: 320,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#b4762a' },
      { key: 'label', label: 'Label', type: 'text', value: 'Output level' },
    ],
    build(p) {
      const a = color(p.accent);
      const label = esc(String(p.label) || 'Output level');
      const ticks = Array.from(
        { length: 11 },
        (_, i) => `<span style="transform:rotate(${-135 + i * 27}deg)"></span>`,
      ).join('');
      return {
        html: `<div class="rd" style="--a:${a}">
  <p class="rd-label">${label}</p>
  <div class="rd-dial" data-dial role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="10" aria-valuenow="5" aria-label="${label}">
    <span class="rd-ticks" aria-hidden="true">${ticks}</span>
    <span class="rd-knob" data-knob style="transform:rotate(0deg)" aria-hidden="true"><i></i></span>
    <span class="rd-hub" aria-hidden="true"></span>
  </div>
  <p class="rd-read"><b data-read>5</b><span>of 10</span></p>
</div>`,
        css: `${stage()}
.rd{width:min(100%,340px);text-align:center}
.rd-label{margin:0 0 16px;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:rgba(23,21,15,.45)}
.rd-dial{position:relative;width:190px;height:190px;margin:0 auto;border-radius:50%;background:radial-gradient(circle at 50% 38%,#fff,#e9e4d8 68%,#dcd6c8);border:1px solid rgba(23,21,15,.14);box-shadow:inset 0 2px 0 #fff,0 22px 38px -28px rgba(23,21,15,.8);touch-action:none;outline:none;cursor:grab}
.rd-dial:active{cursor:grabbing}
.rd-dial:focus-visible{box-shadow:0 0 0 3px ${a}44,0 22px 38px -28px rgba(23,21,15,.8)}
.rd-ticks{position:absolute;inset:0;pointer-events:none}
.rd-ticks span{position:absolute;left:50%;top:10px;width:2px;height:9px;margin-left:-1px;border-radius:2px;background:rgba(23,21,15,.28);transform-origin:50% 85px}
.rd-knob{position:absolute;inset:18px;border-radius:50%;transition:transform .18s cubic-bezier(.22,1,.36,1);pointer-events:none}
.rd-knob i{position:absolute;left:50%;top:4px;width:4px;height:46px;margin-left:-2px;border-radius:3px;background:var(--a);box-shadow:0 0 10px ${a}88}
.rd-hub{position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:#17150f;box-shadow:inset 0 0 0 4px #f4f1ea;pointer-events:none}
.rd-read{display:flex;align-items:baseline;justify-content:center;gap:8px;margin:16px 0 0}
.rd-read b{font-size:28px;letter-spacing:-.03em;color:var(--a);font-variant-numeric:tabular-nums}
.rd-read span{font-size:11px;color:rgba(23,21,15,.45)}`,
        js: `(function(){
  var dial=document.querySelector('[data-dial]');
  var knob=document.querySelector('[data-knob]');
  var read=document.querySelector('[data-read]');
  if(!dial||!knob||!read)return;
  var value=5;
  var drag=false;
  function paint(v){
    value=Math.max(0,Math.min(10,Math.round(v)));
    knob.style.transform='rotate('+(-135+value*27)+'deg)';
    read.textContent=String(value);
    dial.setAttribute('aria-valuenow',String(value));
  }
  function from(e){
    var r=dial.getBoundingClientRect();
    var cx=r.left+r.width/2;
    var cy=r.top+r.height/2;
    var deg=Math.atan2(e.clientX-cx,cy-e.clientY)*180/Math.PI;
    if(deg>135)deg=135;
    if(deg<-135)deg=-135;
    paint((deg+135)/27);
  }
  dial.addEventListener('pointerdown',function(e){
    drag=true;
    if(dial.setPointerCapture)try{dial.setPointerCapture(e.pointerId)}catch(err){}
    from(e);
  });
  dial.addEventListener('pointermove',function(e){if(drag)from(e)});
  dial.addEventListener('pointerup',function(){drag=false});
  dial.addEventListener('pointercancel',function(){drag=false});
  dial.addEventListener('keydown',function(e){
    if(e.key==='ArrowRight'||e.key==='ArrowUp'){e.preventDefault();paint(value+1)}
    if(e.key==='ArrowLeft'||e.key==='ArrowDown'){e.preventDefault();paint(value-1)}
    if(e.key==='Home'){e.preventDefault();paint(0)}
    if(e.key==='End'){e.preventDefault();paint(10)}
  });
  paint(value);
})();`,
      };
    },
  },
  {
    id: 'b2-flip-clock',
    name: 'Flip Clock',
    family: 'classic',
    blurb: 'Six flip cards show the local time and turn over when each digit changes, once a second.',
    tags: ['clock', 'flip', 'time', 'digits'],
    height: 300,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#f0b866' },
      { key: 'showSec', label: 'Show seconds', type: 'toggle', value: true },
    ],
    build(p) {
      const a = color(p.accent);
      const showSec = String(p.showSec) === 'true';
      const card = `<span class="fc-card"><span class="fc-in">0</span></span>`;
      return {
        html: `<div class="fc${showSec ? '' : ' fc-nosec'}" style="--a:${a}">
  <p class="fc-label">Local time</p>
  <div class="fc-row" role="timer" aria-label="Local time">
    <div class="fc-group" data-u="h">${card}${card}</div>
    <span class="fc-sep" aria-hidden="true">:</span>
    <div class="fc-group" data-u="m">${card}${card}</div>
    <span class="fc-sep fc-sep-2" aria-hidden="true">:</span>
    <div class="fc-group" data-u="s">${card}${card}</div>
  </div>
  <p class="fc-note">Updates from the system clock.</p>
</div>`,
        css: `${stage(true)}
.fc{width:min(100%,380px);text-align:center;perspective:700px}
.fc-label{margin:0 0 14px;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:rgba(241,239,230,.4)}
.fc-row{display:flex;align-items:center;justify-content:center;gap:6px}
.fc-group{display:flex;gap:5px}
.fc-card{position:relative;display:block;width:44px;height:60px;border-radius:6px;background:linear-gradient(180deg,#22222c 50%,#191921 50%);border:1px solid rgba(255,255,255,.09);box-shadow:0 10px 22px -16px #000;overflow:hidden}
.fc-card:after{content:'';position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(0,0,0,.6)}
.fc-in{display:grid;place-items:center;height:100%;font:600 30px 'JetBrains Mono',monospace;color:var(--a);backface-visibility:hidden;transform-origin:50% 50%}
.fc-card.is-flip .fc-in{animation:fc-flip .34s ease-in-out}
.fc-sep{font:600 26px 'JetBrains Mono',monospace;color:rgba(241,239,230,.3);transform:translateY(-2px)}
.fc-note{margin:16px 0 0;font-size:10.5px;color:rgba(241,239,230,.35)}
.fc-nosec [data-u="s"],.fc-nosec .fc-sep-2{display:none}
@keyframes fc-flip{0%{transform:rotateX(0)}45%{transform:rotateX(90deg)}55%{transform:rotateX(-90deg)}100%{transform:rotateX(0)}}`,
        js: `(function(){
  var root=document.querySelector('.fc');
  if(!root)return;
  var groups={
    h:root.querySelector('[data-u="h"]'),
    m:root.querySelector('[data-u="m"]'),
    s:root.querySelector('[data-u="s"]')
  };
  function pad(n){return n<10?'0'+n:String(n)}
  function setGroup(g,val){
    if(!g)return;
    var cards=[].slice.call(g.querySelectorAll('.fc-card'));
    var chars=val.split('');
    cards.forEach(function(card,i){
      var inner=card.querySelector('.fc-in');
      if(inner.textContent===chars[i])return;
      card.classList.remove('is-flip');
      void card.offsetWidth;
      card.classList.add('is-flip');
      setTimeout(function(){inner.textContent=chars[i]},160);
      setTimeout(function(){card.classList.remove('is-flip')},360);
    });
  }
  function tick(){
    var d=new Date();
    setGroup(groups.h,pad(d.getHours()));
    setGroup(groups.m,pad(d.getMinutes()));
    setGroup(groups.s,pad(d.getSeconds()));
  }
  tick();
  setInterval(tick,1000);
})();`,
      };
    },
  },
  {
    id: 'b2-ticket-stub',
    name: 'Ticket Stub',
    family: 'classic',
    blurb: 'A perforated ticket whose stub tears away at an angle and can be restored with a second press.',
    tags: ['ticket', 'stub', 'tear', 'perforation'],
    height: 300,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#7a4b2a' },
      { key: 'title', label: 'Event', type: 'text', value: 'Type & Motion Night' },
    ],
    build(p) {
      const a = color(p.accent);
      const title = esc(String(p.title) || 'Type & Motion Night');
      return {
        html: `<div class="tk" style="--a:${a}">
  <div class="tk-body" data-body>
    <div class="tk-main">
      <p class="tk-kicker">Admit one</p>
      <h3 class="tk-h">${title}</h3>
      <p class="tk-meta">Sat 14 Dec · 19:30 · Row F</p>
    </div>
    <div class="tk-stub">
      <span class="tk-no">№ 04821</span>
      <button class="tk-b" type="button">Tear</button>
    </div>
  </div>
  <p class="tk-msg" role="status" aria-live="polite"></p>
</div>`,
        css: `${stage()}
.tk{width:min(100%,400px)}
.tk-body{position:relative;display:flex;border-radius:14px;background:#fff;border:1px solid rgba(23,21,15,.14);box-shadow:0 22px 40px -34px rgba(23,21,15,.8)}
.tk-main{flex:1;min-width:0;padding:20px 18px}
.tk-kicker{margin:0 0 8px;font-size:9.5px;letter-spacing:.22em;text-transform:uppercase;color:var(--a)}
.tk-h{margin:0 0 10px;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:24px;line-height:1.1;letter-spacing:-.01em}
.tk-meta{margin:0;font-size:11.5px;color:rgba(23,21,15,.5)}
.tk-stub{position:relative;width:106px;flex:0 0 auto;padding:16px 12px;border-left:2px dashed rgba(23,21,15,.2);display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:14px;transition:transform .5s cubic-bezier(.22,1,.36,1),opacity .4s}
.tk-stub:before,.tk-stub:after{content:'';position:absolute;left:-8px;width:13px;height:13px;border-radius:50%;background:#f4f1ea}
.tk-stub:before{top:-7px}
.tk-stub:after{bottom:-7px}
.tk-body.is-torn .tk-stub{transform:rotate(9deg) translateX(62px);opacity:0}
.tk-no{font-family:'JetBrains Mono',monospace;font-size:10.5px;color:rgba(23,21,15,.45);transform:rotate(90deg);letter-spacing:.06em;white-space:nowrap;margin:10px 0}
.tk-b{padding:7px 11px;border-radius:7px;border:1px solid var(--a);background:var(--a);color:#fff;font:600 10.5px 'Instrument Sans',sans-serif;cursor:pointer}
.tk-msg{min-height:15px;margin:12px 0 0;font-size:11px;color:rgba(23,21,15,.45)}`,
        js: `(function(){
  var body=document.querySelector('[data-body]');
  var btn=document.querySelector('.tk-b');
  var msg=document.querySelector('.tk-msg');
  if(!body||!btn||!msg)return;
  btn.addEventListener('click',function(){
    var torn=body.classList.toggle('is-torn');
    btn.textContent=torn?'Restore':'Tear';
    msg.textContent=torn?'Stub torn off.':'Stub restored.';
  });
})();`,
      };
    },
  },
  {
    id: 'b2-wax-press',
    name: 'Wax Press Button',
    family: 'classic',
    blurb: 'A round wax button that sinks into its shadow while held and counts every press.',
    tags: ['button', 'wax', 'press', 'counter'],
    height: 260,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Wax colour', type: 'color', value: '#a33b3b' },
      { key: 'label', label: 'Button label', type: 'text', value: 'Seal it' },
    ],
    build(p) {
      const a = color(p.accent);
      const label = esc(String(p.label) || 'Seal it');
      return {
        html: `<div class="wp" style="--a:${a}">
  <button class="wp-btn" type="button" data-press>
    <span class="wp-ring" aria-hidden="true"></span>
    <span class="wp-txt">${label}</span>
  </button>
  <p class="wp-count">Pressed <b data-n>0</b> times</p>
</div>`,
        css: `${stage()}
.wp{width:min(100%,320px);text-align:center}
.wp-btn{position:relative;display:grid;place-items:center;width:142px;height:142px;margin:0 auto;border-radius:50%;border:0;cursor:pointer;color:#fff;background:radial-gradient(circle at 36% 28%,${a},${a} 46%,rgba(0,0,0,.45));box-shadow:0 12px 0 rgba(0,0,0,.22),0 24px 32px -20px rgba(23,21,15,.85),inset 0 2px 0 rgba(255,255,255,.35);transition:transform .12s,box-shadow .12s}
.wp-btn.is-press,.wp-btn:active{transform:translateY(10px);box-shadow:0 2px 0 rgba(0,0,0,.22),0 8px 16px -14px rgba(23,21,15,.85),inset 0 2px 0 rgba(255,255,255,.25)}
.wp-ring{position:absolute;inset:11px;border-radius:50%;border:1px dashed rgba(255,255,255,.38)}
.wp-txt{font:600 11px 'Instrument Sans',sans-serif;letter-spacing:.16em;text-transform:uppercase}
.wp-count{margin:22px 0 0;font-size:11.5px;color:rgba(23,21,15,.5)}
.wp-count b{color:rgba(23,21,15,.85);font-variant-numeric:tabular-nums}`,
        js: `(function(){
  var btn=document.querySelector('[data-press]');
  var n=document.querySelector('[data-n]');
  if(!btn||!n)return;
  var count=0;
  btn.addEventListener('pointerdown',function(){btn.classList.add('is-press')});
  ['pointerup','pointerleave','pointercancel'].forEach(function(t){
    btn.addEventListener(t,function(){btn.classList.remove('is-press')});
  });
  btn.addEventListener('click',function(){count++;n.textContent=String(count)});
})();`,
      };
    },
  },
  {
    id: 'b2-tri-switch',
    name: 'Tri-state Switch',
    family: 'tricheck',
    blurb: 'One switch cycles through off, mixed and on, with the knob resting at the middle for mixed.',
    tags: ['switch', 'tri-state', 'mixed', 'toggle'],
    height: 260,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#6b4fa0' },
      { key: 'label', label: 'Label', type: 'text', value: 'Sync across devices' },
    ],
    build(p) {
      const a = color(p.accent);
      const label = esc(String(p.label) || 'Sync across devices');
      return {
        html: `<div class="tsw" style="--a:${a}">
  <div class="tsw-row">
    <span class="tsw-end">Off</span>
    <button class="tsw-track" type="button" role="switch" aria-checked="mixed" aria-label="${label}" data-s="1">
      <span class="tsw-knob" aria-hidden="true"></span>
    </button>
    <span class="tsw-end">On</span>
  </div>
  <p class="tsw-state" role="status" aria-live="polite">Mixed</p>
  <p class="tsw-note">${label} · click to cycle</p>
</div>`,
        css: `${stage()}
.tsw{width:min(100%,340px);text-align:center}
.tsw-row{display:flex;align-items:center;justify-content:center;gap:12px}
.tsw-end{font-size:11px;color:rgba(23,21,15,.45)}
.tsw-track{position:relative;width:78px;height:36px;padding:0;border-radius:999px;border:1px solid rgba(23,21,15,.14);background:rgba(23,21,15,.12);cursor:pointer;transition:background .25s}
.tsw-track:focus-visible{outline:2px solid var(--a);outline-offset:3px}
.tsw-track[data-s="1"]{background:${a}66}
.tsw-track[data-s="2"]{background:var(--a)}
.tsw-knob{position:absolute;top:3px;left:3px;width:28px;height:28px;border-radius:50%;background:#fff;box-shadow:0 2px 5px rgba(0,0,0,.25);transition:left .25s cubic-bezier(.22,1,.36,1)}
.tsw-track[data-s="1"] .tsw-knob{left:24px}
.tsw-track[data-s="2"] .tsw-knob{left:45px}
.tsw-track[data-s="1"] .tsw-knob:after{content:'';position:absolute;left:9px;top:13px;width:10px;height:2px;border-radius:2px;background:var(--a)}
.tsw-state{margin:18px 0 0;font-size:14px;font-weight:600;letter-spacing:-.01em}
.tsw-note{margin:6px 0 0;font-size:11px;color:rgba(23,21,15,.45)}`,
        js: `(function(){
  var track=document.querySelector('.tsw-track');
  var state=document.querySelector('.tsw-state');
  if(!track||!state)return;
  var labels=['Off','Mixed','On'];
  var i=1;
  function paint(){
    track.dataset.s=String(i);
    track.setAttribute('aria-checked',i===1?'mixed':i===2?'true':'false');
    state.textContent=labels[i];
  }
  track.addEventListener('click',function(){i=(i+1)%3;paint()});
  paint();
})();`,
      };
    },
  },
  {
    id: 'b2-tri-confidence',
    name: 'Confidence Slider',
    family: 'tricheck',
    blurb: 'A three-stop range snaps to low, medium or high and fills the track up to the chosen stop.',
    tags: ['slider', 'confidence', 'range', 'three stops'],
    height: 280,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#6b4fa0' },
      { key: 'label', label: 'Label', type: 'text', value: 'How sure are you?' },
    ],
    build(p) {
      const a = color(p.accent);
      const label = esc(String(p.label) || 'How sure are you?');
      return {
        html: `<div class="tc" style="--a:${a}" data-v="1">
  <p class="tc-label">${label}</p>
  <input class="tc-range" type="range" min="0" max="2" step="1" value="1" aria-label="${label}" />
  <div class="tc-ticks" aria-hidden="true"><span>Low</span><span>Medium</span><span>High</span></div>
  <p class="tc-out" role="status" aria-live="polite">Medium confidence</p>
</div>`,
        css: `${stage()}
.tc{width:min(100%,360px)}
.tc-label{margin:0 0 18px;font-size:12.5px;font-weight:600}
.tc-range{width:100%;height:8px;border-radius:999px;appearance:none;-webkit-appearance:none;outline:none;cursor:pointer;background:linear-gradient(to right,var(--a) 0%,var(--a) var(--pct,50%),rgba(23,21,15,.12) var(--pct,50%),rgba(23,21,15,.12) 100%)}
.tc-range::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:22px;height:22px;border-radius:50%;background:#fff;border:2px solid var(--a);box-shadow:0 2px 6px rgba(23,21,15,.25)}
.tc-range::-moz-range-thumb{width:22px;height:22px;border-radius:50%;background:#fff;border:2px solid var(--a);box-shadow:0 2px 6px rgba(23,21,15,.25)}
.tc-range:focus-visible{outline:2px solid var(--a);outline-offset:6px}
.tc-ticks{display:flex;justify-content:space-between;margin-top:12px;font-size:10.5px;color:rgba(23,21,15,.42)}
.tc-out{margin:16px 0 0;font-size:12.5px;color:var(--a);font-weight:600}`,
        js: `(function(){
  var root=document.querySelector('.tc');
  var range=document.querySelector('.tc-range');
  var out=document.querySelector('.tc-out');
  if(!root||!range||!out)return;
  var words=['Low','Medium','High'];
  function paint(){
    var v=Number(range.value);
    root.dataset.v=String(v);
    root.style.setProperty('--pct',(v/2*100)+'%');
    out.textContent=words[v]+' confidence';
  }
  range.addEventListener('input',paint);
  paint();
})();`,
      };
    },
  },
  {
    id: 'b2-tri-rating',
    name: 'Tri-state Rating',
    family: 'tricheck',
    blurb: 'Three segmented choices with a single pressed state and a line that records the selection.',
    tags: ['rating', 'segmented', 'feedback', 'choice'],
    height: 260,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#6b4fa0' },
      { key: 'label', label: 'Question', type: 'text', value: 'Was this page useful?' },
    ],
    build(p) {
      const a = color(p.accent);
      const label = esc(String(p.label) || 'Was this page useful?');
      return {
        html: `<div class="tr" style="--a:${a}">
  <p class="tr-q">${label}</p>
  <div class="tr-row" role="group" aria-label="${label}">
    <button type="button" aria-pressed="false" data-v="0"><span aria-hidden="true">−</span>Dislike</button>
    <button type="button" class="is-on" aria-pressed="true" data-v="1"><span aria-hidden="true">=</span>Neutral</button>
    <button type="button" aria-pressed="false" data-v="2"><span aria-hidden="true">+</span>Like</button>
  </div>
  <p class="tr-out" role="status" aria-live="polite">Recorded: neutral</p>
</div>`,
        css: `${stage()}
.tr{width:min(100%,380px)}
.tr-q{margin:0 0 14px;font-size:13px;font-weight:600}
.tr-row{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.tr-row button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 6px;border-radius:11px;border:1px solid rgba(23,21,15,.14);background:#fff;color:rgba(23,21,15,.6);font:600 11px 'Instrument Sans',sans-serif;cursor:pointer;transition:background .2s,color .2s,border-color .2s,transform .2s}
.tr-row button:hover{transform:translateY(-2px);border-color:${a}66}
.tr-row button span{font-size:16px;line-height:1;color:var(--a)}
.tr-row button.is-on{background:var(--a);border-color:var(--a);color:#fff}
.tr-row button.is-on span{color:#fff}
.tr-out{margin:14px 0 0;font-size:11.5px;color:rgba(23,21,15,.45)}`,
        js: `(function(){
  var btns=[].slice.call(document.querySelectorAll('.tr-row button'));
  var out=document.querySelector('.tr-out');
  if(!btns.length||!out)return;
  var words=['dislike','neutral','like'];
  btns.forEach(function(b){
    b.addEventListener('click',function(){
      btns.forEach(function(x){
        var on=x===b;
        x.classList.toggle('is-on',on);
        x.setAttribute('aria-pressed',on?'true':'false');
      });
      out.textContent='Recorded: '+words[Number(b.dataset.v)];
    });
  });
})();`,
      };
    },
  },
  {
    id: 'b2-glass-toast',
    name: 'Glass Toast Stack',
    family: 'glassify',
    blurb: 'Frosted toasts stack over coloured light, each one dismissing itself after a short timer.',
    tags: ['glass', 'toast', 'stack', 'frosted'],
    height: 340,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#8fd8ff' },
      { key: 'label', label: 'Button label', type: 'text', value: 'Send toast' },
    ],
    build(p) {
      const a = color(p.accent);
      const label = esc(String(p.label) || 'Send toast');
      return {
        html: `<div class="gt" style="--a:${a}">
  <span class="gt-blob gt-b1" aria-hidden="true"></span>
  <span class="gt-blob gt-b2" aria-hidden="true"></span>
  <button class="gt-btn" type="button">${label}</button>
  <div class="gt-stack" role="region" aria-label="Toasts" aria-live="polite"></div>
</div>`,
        css: `${stage(true)}
.gt{position:relative;isolation:isolate;width:min(100%,360px);display:flex;flex-direction:column;align-items:stretch;gap:14px}
.gt-blob{position:absolute;border-radius:50%;filter:blur(44px);z-index:-1;pointer-events:none}
.gt-b1{width:200px;height:200px;left:-50px;top:-30px;background:${a};opacity:.4}
.gt-b2{width:180px;height:180px;right:-50px;bottom:-20px;background:#a78bfa;opacity:.34}
.gt-btn{align-self:flex-start;padding:10px 15px;border-radius:10px;border:1px solid ${a}66;background:${a}22;color:#f1efe6;font:600 12px 'Instrument Sans',sans-serif;cursor:pointer;backdrop-filter:blur(10px)}
.gt-btn:hover{background:${a}33}
.gt-stack{display:flex;flex-direction:column;gap:8px}
.gt-t{display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:13px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);box-shadow:0 18px 36px -26px #000;backdrop-filter:blur(16px) saturate(150%);-webkit-backdrop-filter:blur(16px) saturate(150%);animation:gt-in .3s cubic-bezier(.22,1,.36,1) both}
.gt-t.is-out{opacity:0;transform:translateX(12px);transition:opacity .24s,transform .24s}
.gt-ico{width:22px;height:22px;border-radius:7px;display:grid;place-items:center;background:${a}33;color:${a};font-size:11px;flex:0 0 auto}
.gt-t p{margin:0;flex:1;font-size:12px;color:rgba(241,239,230,.86)}
.gt-x{border:0;background:none;color:rgba(241,239,230,.4);font-size:11px;cursor:pointer;padding:3px}
.gt-x:hover{color:#f1efe6}
@keyframes gt-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`,
        js: `(function(){
  var btn=document.querySelector('.gt-btn');
  var stack=document.querySelector('.gt-stack');
  if(!btn||!stack)return;
  var texts=['Saved to library','Link copied','Invite sent','Export ready'];
  var n=0;
  function push(){
    var t=document.createElement('div');
    t.className='gt-t';
    var ico=document.createElement('span');
    ico.className='gt-ico';ico.setAttribute('aria-hidden','true');ico.textContent='✓';
    var p=document.createElement('p');
    p.textContent=texts[n%texts.length];n++;
    var x=document.createElement('button');
    x.type='button';x.className='gt-x';x.setAttribute('aria-label','Dismiss toast');x.textContent='✕';
    t.appendChild(ico);t.appendChild(p);t.appendChild(x);
    stack.appendChild(t);
    while(stack.children.length>3)stack.removeChild(stack.firstChild);
    function kill(){
      if(!t.parentNode)return;
      t.classList.add('is-out');
      setTimeout(function(){if(t.parentNode)t.parentNode.removeChild(t)},260);
    }
    x.addEventListener('click',kill);
    setTimeout(kill,3800);
  }
  btn.addEventListener('click',push);
  push();
})();`,
      };
    },
  },
  {
    id: 'b2-glass-cmdbar',
    name: 'Glass Command Bar',
    family: 'glassify',
    blurb: 'A frosted search bar that filters five actions, opens one on click and focuses on Command or Control K.',
    tags: ['glass', 'command', 'search', 'keyboard'],
    height: 320,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#8fd8ff' },
      { key: 'placeholder', label: 'Placeholder', type: 'text', value: 'Search actions' },
    ],
    build(p) {
      const a = color(p.accent);
      const ph = esc(String(p.placeholder) || 'Search actions');
      return {
        html: `<div class="gcb" style="--a:${a}">
  <span class="gcb-blob" aria-hidden="true"></span>
  <div class="gcb-bar">
    <span class="gcb-ico" aria-hidden="true">⌕</span>
    <input class="gcb-in" type="text" placeholder="${ph}" aria-label="Command bar" autocomplete="off" />
    <kbd class="gcb-kbd">⌘K</kbd>
  </div>
  <ul class="gcb-list" aria-label="Actions">
    <li><button type="button" data-n="New widget">New widget<em>N</em></button></li>
    <li><button type="button" data-n="Open settings">Open settings<em>S</em></button></li>
    <li><button type="button" data-n="Export HTML">Export HTML<em>E</em></button></li>
    <li><button type="button" data-n="Copy embed">Copy embed<em>C</em></button></li>
    <li><button type="button" data-n="Invite teammate">Invite teammate<em>I</em></button></li>
  </ul>
  <p class="gcb-out" role="status" aria-live="polite"></p>
</div>`,
        css: `${stage(true)}
.gcb{position:relative;isolation:isolate;width:min(100%,380px)}
.gcb-blob{position:absolute;z-index:-1;width:240px;height:160px;left:50%;top:-30px;margin-left:-120px;background:${a};opacity:.3;filter:blur(46px);border-radius:50%}
.gcb-bar{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:13px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);box-shadow:0 22px 44px -30px #000;backdrop-filter:blur(18px) saturate(150%);-webkit-backdrop-filter:blur(18px) saturate(150%)}
.gcb-ico{color:var(--a);font-size:17px;line-height:1}
.gcb-in{flex:1;min-width:0;border:0;background:none;color:#f1efe6;font:500 13px 'Instrument Sans',sans-serif;outline:none}
.gcb-in::placeholder{color:rgba(241,239,230,.4)}
.gcb-kbd{font:600 9.5px 'JetBrains Mono',monospace;padding:3px 6px;border-radius:5px;border:1px solid rgba(255,255,255,.2);color:rgba(241,239,230,.55)}
.gcb-list{list-style:none;margin:8px 0 0;padding:5px;border-radius:13px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
.gcb-list button{display:flex;align-items:center;justify-content:space-between;width:100%;padding:9px 10px;border:0;border-radius:8px;background:none;color:rgba(241,239,230,.76);font:500 12px 'Instrument Sans',sans-serif;cursor:pointer;text-align:left}
.gcb-list button:hover,.gcb-list button:focus-visible{background:${a}22;color:${a};outline:none}
.gcb-list em{font-style:normal;font-family:'JetBrains Mono',monospace;font-size:9.5px;color:rgba(241,239,230,.35)}
.gcb-list li[hidden]{display:none}
.gcb-out{min-height:15px;margin:10px 0 0;font-size:11px;color:var(--a)}`,
        js: `(function(){
  var root=document.querySelector('.gcb');
  if(!root)return;
  var input=root.querySelector('.gcb-in');
  var items=[].slice.call(root.querySelectorAll('.gcb-list li'));
  var out=root.querySelector('.gcb-out');
  input.addEventListener('input',function(){
    var q=input.value.toLowerCase();
    items.forEach(function(li){li.hidden=li.textContent.toLowerCase().indexOf(q)<0});
  });
  [].slice.call(root.querySelectorAll('.gcb-list button')).forEach(function(b){
    b.addEventListener('click',function(){
      out.textContent='Opened: '+b.dataset.n;
      input.value='';
      items.forEach(function(li){li.hidden=false});
    });
  });
  document.addEventListener('keydown',function(e){
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
      e.preventDefault();input.focus();
    }
  });
})();`,
      };
    },
  },
  {
    id: 'b2-glass-stat',
    name: 'Glass Stat Card',
    family: 'glassify',
    blurb: 'A frosted metric card with a drawn sparkline and a percentage set by the range control.',
    tags: ['glass', 'stat', 'sparkline', 'metric'],
    height: 300,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#8fd8ff' },
      { key: 'label', label: 'Metric', type: 'text', value: 'Cache hit rate' },
      { key: 'value', label: 'Value', type: 'range', value: 78, min: 0, max: 100, step: 1, unit: '%' },
    ],
    build(p) {
      const a = color(p.accent);
      const label = esc(String(p.label) || 'Cache hit rate');
      const v = Math.round(num(p.value, 78, 0, 100));
      const series = [22, 30, 26, 38, 34, 48, 44, 58, 54, 66];
      const w = 200;
      const h = 54;
      const min = Math.min(...series);
      const max = Math.max(...series);
      const pts = series.map((n, i) => [
        (i / (series.length - 1)) * w,
        h - ((n - min) / (max - min)) * h,
      ]);
      const line = pts
        .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`)
        .join(' ');
      const area = `${line} L${w} ${h} L0 ${h} Z`;
      return {
        html: `<div class="gs" style="--a:${a}">
  <span class="gs-blob" aria-hidden="true"></span>
  <div class="gs-card">
    <div class="gs-head"><p class="gs-label">${label}</p><span class="gs-pill">Live</span></div>
    <div class="gs-num"><b>${v}</b><span>%</span></div>
    <svg class="gs-spark" viewBox="0 0 200 54" preserveAspectRatio="none" aria-hidden="true">
      <path class="gs-area" d="${area}"/>
      <path class="gs-line" d="${line}"/>
    </svg>
    <p class="gs-note">Rolling 30-day average</p>
  </div>
</div>`,
        css: `${stage(true)}
.gs{position:relative;isolation:isolate;width:min(100%,360px)}
.gs-blob{position:absolute;z-index:-1;width:230px;height:170px;left:50%;top:-20px;margin-left:-115px;border-radius:50%;background:${a};opacity:.32;filter:blur(48px)}
.gs-card{padding:20px;border-radius:20px;background:linear-gradient(150deg,rgba(255,255,255,.14),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.2);box-shadow:0 32px 60px -34px #000,inset 0 1px 0 rgba(255,255,255,.3);backdrop-filter:blur(20px) saturate(150%);-webkit-backdrop-filter:blur(20px) saturate(150%)}
.gs-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
.gs-label{margin:0;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:rgba(241,239,230,.55)}
.gs-pill{font-size:9px;letter-spacing:.1em;text-transform:uppercase;padding:3px 7px;border-radius:999px;background:${a}33;color:${a};border:1px solid ${a}55}
.gs-num{display:flex;align-items:baseline;gap:3px;margin:10px 0 8px}
.gs-num b{font-size:46px;font-weight:600;letter-spacing:-.05em;line-height:1;color:#f1efe6;font-variant-numeric:tabular-nums}
.gs-num span{font-size:16px;color:${a}}
.gs-spark{display:block;width:100%;height:54px}
.gs-area{fill:${a}26;stroke:none}
.gs-line{fill:none;stroke:var(--a);stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}
.gs-note{margin:10px 0 0;font-size:10.5px;color:rgba(241,239,230,.4)}`,
        js: `(function(){
  var line=document.querySelector('.gs-line');
  if(!line||!line.getTotalLength)return;
  var len=line.getTotalLength();
  line.style.strokeDasharray=String(len);
  line.style.strokeDashoffset=String(len);
  requestAnimationFrame(function(){
    line.style.transition='stroke-dashoffset 1.1s ease-out';
    line.style.strokeDashoffset='0';
  });
})();`,
      };
    },
  },
  {
    id: 'b2-win98-dialog',
    name: 'Windows 98 Dialog',
    family: 'retro',
    blurb: 'A beveled dialog on a teal desktop; OK, Cancel and the close box all dismiss it and a button reopens it.',
    tags: ['windows 98', 'dialog', 'bevel', 'desktop'],
    height: 320,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Title bar', type: 'color', value: '#000080' },
      { key: 'title', label: 'Window title', type: 'text', value: 'Delete file' },
    ],
    build(p) {
      const a = color(p.accent);
      const title = esc(String(p.title) || 'Delete file');
      return {
        html: `<div class="w98" style="--a:${a}">
  <div class="w98-desk">
    <div class="w98-win" data-win role="dialog" aria-labelledby="w98-t">
      <div class="w98-bar">
        <span id="w98-t">${title}</span>
        <button class="w98-x" type="button" aria-label="Close dialog">✕</button>
      </div>
      <div class="w98-body">
        <span class="w98-icon" aria-hidden="true">!</span>
        <p>This will remove the selected file from the project. The action cannot be undone.</p>
      </div>
      <div class="w98-actions">
        <button class="w98-ok" type="button">OK</button>
        <button class="w98-cancel" type="button">Cancel</button>
      </div>
    </div>
    <button class="w98-reopen" type="button" hidden>Open dialog</button>
  </div>
</div>`,
        css: `${stage()}
.w98{width:min(100%,400px)}
.w98-desk{padding:26px 22px;border-radius:8px;background:linear-gradient(135deg,#3a7d78,#2f6662);box-shadow:inset 0 0 0 1px rgba(0,0,0,.2)}
.w98-win{background:#c0c0c0;border:2px solid;border-color:#fff #404040 #404040 #fff;box-shadow:inset -1px -1px 0 #808080,inset 1px 1px 0 #dfdfdf;padding:2px;font-family:Tahoma,Verdana,sans-serif;color:#000}
.w98-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:3px 4px;background:linear-gradient(90deg,var(--a),#1084d0);color:#fff;font-weight:700;font-size:12px}
.w98-x{width:18px;height:16px;border:1px solid;border-color:#fff #404040 #404040 #fff;background:#c0c0c0;color:#000;font:700 9px/1 Tahoma,sans-serif;cursor:pointer}
.w98-body{display:flex;gap:12px;align-items:flex-start;padding:18px 14px 12px}
.w98-icon{width:32px;height:32px;border-radius:50%;background:#ffd24a;border:1px solid #000;display:grid;place-items:center;font-weight:700;color:#000;flex:0 0 auto}
.w98-body p{margin:0;font-size:12px;line-height:1.45}
.w98-actions{display:flex;justify-content:flex-end;gap:6px;padding:0 12px 12px}
.w98-ok,.w98-cancel{min-width:74px;padding:4px 10px;background:#c0c0c0;border:1px solid;border-color:#fff #404040 #404040 #fff;box-shadow:inset -1px -1px 0 #808080,inset 1px 1px 0 #dfdfdf;font:12px Tahoma,sans-serif;cursor:pointer}
.w98-ok:active,.w98-cancel:active{border-color:#404040 #fff #fff #404040;box-shadow:inset 1px 1px 0 #808080}
.w98-reopen{padding:8px 14px;background:#c0c0c0;border:2px solid;border-color:#fff #404040 #404040 #fff;font:700 12px Tahoma,sans-serif;cursor:pointer}
[hidden]{display:none!important}`,
        js: `(function(){
  var win=document.querySelector('[data-win]');
  var reopen=document.querySelector('.w98-reopen');
  if(!win||!reopen)return;
  function close(){
    win.hidden=true;
    reopen.hidden=false;
    reopen.focus();
  }
  function open(){
    win.hidden=false;
    reopen.hidden=true;
  }
  [].slice.call(win.querySelectorAll('.w98-x,.w98-ok,.w98-cancel')).forEach(function(b){
    b.addEventListener('click',close);
  });
  reopen.addEventListener('click',open);
})();`,
      };
    },
  },
  {
    id: 'b2-pixel-progress',
    name: 'Pixel Progress',
    family: 'retro',
    blurb: 'A twenty-block progress bar with step buttons that light or clear one block at a time.',
    tags: ['pixel', 'progress', 'blocks', 'retro'],
    height: 260,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f7d4f' },
      { key: 'label', label: 'Label', type: 'text', value: 'Uploading assets' },
      { key: 'value', label: 'Percent', type: 'range', value: 40, min: 0, max: 100, step: 5, unit: '%' },
    ],
    build(p) {
      const a = color(p.accent);
      const label = esc(String(p.label) || 'Uploading assets');
      const v = Math.round(num(p.value, 40, 0, 100));
      const lit = Math.round(v / 5);
      const blocks = Array.from(
        { length: 20 },
        (_, i) => `<span class="pp-b${i < lit ? ' is-on' : ''}"></span>`,
      ).join('');
      return {
        html: `<div class="pp" style="--a:${a}">
  <p class="pp-label">${label}</p>
  <div class="pp-bar" aria-hidden="true">${blocks}</div>
  <p class="pp-read"><b data-read>${v}</b>%</p>
  <div class="pp-actions">
    <button type="button" data-d="-10">−10</button>
    <button type="button" data-d="10">+10</button>
  </div>
</div>`,
        css: `${stage()}
.pp{width:min(100%,360px)}
.pp-label{margin:0 0 12px;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:rgba(23,21,15,.45)}
.pp-bar{display:grid;grid-template-columns:repeat(20,1fr);gap:3px;padding:7px;border-radius:8px;background:#fff;border:1px solid rgba(23,21,15,.14)}
.pp-b{height:22px;border-radius:2px;background:rgba(23,21,15,.08)}
.pp-b.is-on{background:var(--a);box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}
.pp-read{margin:12px 0 0;font-size:11.5px;color:rgba(23,21,15,.45)}
.pp-read b{font-size:18px;color:var(--a);font-variant-numeric:tabular-nums}
.pp-actions{display:flex;gap:8px;margin-top:14px}
.pp-actions button{padding:8px 13px;border-radius:8px;border:1px solid rgba(23,21,15,.16);background:#fff;font:600 11.5px 'Instrument Sans',sans-serif;color:rgba(23,21,15,.7);cursor:pointer}
.pp-actions button:hover{border-color:var(--a);color:var(--a)}`,
        js: `(function(){
  var blocks=[].slice.call(document.querySelectorAll('.pp-b'));
  var read=document.querySelector('[data-read]');
  var btns=[].slice.call(document.querySelectorAll('.pp-actions button'));
  if(!blocks.length||!read)return;
  var v=Number(read.textContent)||0;
  function paint(){
    read.textContent=String(v);
    var lit=Math.round(v/5);
    blocks.forEach(function(b,i){b.classList.toggle('is-on',i<lit)});
  }
  btns.forEach(function(b){
    b.addEventListener('click',function(){
      v=Math.max(0,Math.min(100,v+Number(b.dataset.d)));
      paint();
    });
  });
  paint();
})();`,
      };
    },
  },
  {
    id: 'b2-floppy-loader',
    name: 'Floppy Loader',
    family: 'retro',
    blurb: 'A floppy disk with a blinking activity light and a progress bar that fills over about two seconds.',
    tags: ['floppy', 'loader', 'progress', 'disk'],
    height: 300,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d8a' },
      { key: 'label', label: 'Label', type: 'text', value: 'Copying files' },
    ],
    build(p) {
      const a = color(p.accent);
      const label = esc(String(p.label) || 'Copying files');
      return {
        html: `<div class="fl" style="--a:${a}">
  <div class="fl-disk" aria-hidden="true">
    <span class="fl-shutter"></span>
    <span class="fl-label"></span>
    <span class="fl-led"></span>
  </div>
  <p class="fl-name">${label}</p>
  <div class="fl-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span data-fill></span></div>
  <button class="fl-b" type="button">Start copy</button>
  <p class="fl-note" role="status" aria-live="polite">Idle</p>
</div>`,
        css: `${stage()}
.fl{width:min(100%,320px);text-align:center}
.fl-disk{position:relative;width:96px;height:96px;margin:0 auto 14px;border-radius:6px;background:#2c2c34;box-shadow:0 18px 28px -22px rgba(23,21,15,.9),inset 0 1px 0 rgba(255,255,255,.18)}
.fl-shutter{position:absolute;right:12px;top:8px;width:38px;height:30px;border-radius:2px;background:linear-gradient(180deg,#dcdcdc,#a8a8a8);border:1px solid rgba(0,0,0,.35)}
.fl-label{position:absolute;left:12px;right:12px;bottom:12px;height:34px;border-radius:2px;background:#f4f1ea;border:1px solid rgba(0,0,0,.25)}
.fl-led{position:absolute;left:10px;top:10px;width:6px;height:6px;border-radius:50%;background:var(--a);opacity:.35}
.fl.is-busy .fl-led{animation:fl-blink .5s steps(2,end) infinite;opacity:1}
.fl-name{margin:0 0 12px;font-size:12.5px;font-weight:600}
.fl-bar{height:8px;border-radius:999px;background:rgba(23,21,15,.1);overflow:hidden}
.fl-bar span{display:block;height:100%;width:0;border-radius:999px;background:var(--a)}
.fl-b{margin-top:14px;padding:9px 16px;border-radius:9px;border:1px solid var(--a);background:var(--a);color:#fff;font:600 11.5px 'Instrument Sans',sans-serif;cursor:pointer}
.fl-b:disabled{opacity:.5;cursor:default}
.fl-note{min-height:15px;margin:10px 0 0;font-size:11px;color:rgba(23,21,15,.45)}
@keyframes fl-blink{50%{opacity:.2}}`,
        js: `(function(){
  var root=document.querySelector('.fl');
  var bar=document.querySelector('.fl-bar');
  var fill=document.querySelector('[data-fill]');
  var btn=document.querySelector('.fl-b');
  var note=document.querySelector('.fl-note');
  if(!root||!bar||!fill||!btn||!note)return;
  var busy=false;
  btn.addEventListener('click',function(){
    if(busy)return;
    busy=true;
    root.classList.add('is-busy');
    btn.disabled=true;
    note.textContent='Copying…';
    var t0=0;
    function frame(ts){
      if(!t0)t0=ts;
      var k=Math.min(1,(ts-t0)/1800);
      var v=Math.round(k*100);
      fill.style.width=v+'%';
      bar.setAttribute('aria-valuenow',String(v));
      if(k<1){requestAnimationFrame(frame);return}
      root.classList.remove('is-busy');
      btn.disabled=false;
      btn.textContent='Copy again';
      note.textContent='Done. 1.44 MB copied.';
      busy=false;
    }
    requestAnimationFrame(frame);
  });
})();`,
      };
    },
  },
  {
    id: 'b2-ripple',
    name: 'Ripple Surface',
    family: 'effects',
    blurb: 'Every press on the dark panel sends an expanding ripple out from the pointer position.',
    tags: ['ripple', 'click', 'surface', 'effect'],
    height: 300,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#f472b6' },
      { key: 'label', label: 'Hint', type: 'text', value: 'Press anywhere on the panel' },
    ],
    build(p) {
      const a = color(p.accent);
      const label = esc(String(p.label) || 'Press anywhere on the panel');
      return {
        html: `<div class="rp" style="--a:${a}">
  <div class="rp-surface" data-surface>
    <p class="rp-hint">${label}</p>
  </div>
</div>`,
        css: `${stage(true)}
.rp{width:min(100%,400px)}
.rp-surface{position:relative;height:190px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:radial-gradient(120% 100% at 50% 0%,#181822,#0f0f14);overflow:hidden;cursor:pointer;user-select:none}
.rp-hint{position:absolute;left:0;right:0;bottom:16px;margin:0;text-align:center;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:rgba(241,239,230,.3);pointer-events:none}
.rp-wave{position:absolute;border-radius:50%;background:var(--a);opacity:.45;transform:scale(0);pointer-events:none;animation:rp-wave .7s ease-out forwards}
@keyframes rp-wave{to{transform:scale(1);opacity:0}}`,
        js: `(function(){
  var surface=document.querySelector('[data-surface]');
  if(!surface)return;
  surface.addEventListener('pointerdown',function(e){
    var r=surface.getBoundingClientRect();
    var size=Math.max(r.width,r.height)*1.7;
    var wave=document.createElement('span');
    wave.className='rp-wave';
    wave.style.width=size+'px';
    wave.style.height=size+'px';
    wave.style.left=(e.clientX-r.left-size/2)+'px';
    wave.style.top=(e.clientY-r.top-size/2)+'px';
    surface.appendChild(wave);
    wave.addEventListener('animationend',function(){
      if(wave.parentNode)wave.parentNode.removeChild(wave);
    });
  });
})();`,
      };
    },
  },
  {
    id: 'b2-confetti',
    name: 'Confetti Burst',
    family: 'effects',
    blurb: 'A button throws a burst of coloured pieces that fly out, rotate and fade, then remove themselves.',
    tags: ['confetti', 'burst', 'particles', 'celebrate'],
    height: 340,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#f472b6' },
      { key: 'label', label: 'Button label', type: 'text', value: 'Throw confetti' },
      { key: 'count', label: 'Pieces', type: 'range', value: 40, min: 12, max: 60, step: 4 },
    ],
    build(p) {
      const a = color(p.accent);
      const label = esc(String(p.label) || 'Throw confetti');
      const count = Math.round(num(p.count, 40, 12, 60));
      return {
        html: `<div class="cf2" style="--a:${a}">
  <div class="cf2-stage" data-stage aria-hidden="true"></div>
  <button class="cf2-btn" type="button">${label}</button>
  <p class="cf2-note" role="status" aria-live="polite">${count} pieces per throw</p>
</div>`,
        css: `${stage(true)}
.cf2{width:min(100%,380px);text-align:center}
.cf2-stage{position:relative;height:170px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:radial-gradient(120% 100% at 50% 0%,#181822,#0f0f14);overflow:hidden}
.cf2-p{position:absolute;width:8px;height:8px;border-radius:2px;pointer-events:none}
.cf2-btn{margin-top:16px;padding:11px 18px;border-radius:10px;border:1px solid var(--a);background:var(--a);color:#160c09;font:600 12.5px 'Instrument Sans',sans-serif;cursor:pointer}
.cf2-note{margin:10px 0 0;font-size:11px;color:rgba(241,239,230,.45)}`,
        js: `(function(){
  var stage=document.querySelector('[data-stage]');
  var btn=document.querySelector('.cf2-btn');
  var note=document.querySelector('.cf2-note');
  if(!stage||!btn||!note)return;
  var COUNT=${count};
  var COLORS=['${a}','#f2b880','#9db79f','#b9a2ff','#f472b6'];
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  btn.addEventListener('click',function(){
    if(reduce){note.textContent='Skipped: reduced motion is on.';return}
    var r=stage.getBoundingClientRect();
    var cx=r.width/2;
    var cy=r.height/2;
    for(let i=0;i<COUNT;i++){
      let p=document.createElement('i');
      p.className='cf2-p';
      p.style.background=COLORS[i%COLORS.length];
      p.style.left=cx+'px';
      p.style.top=cy+'px';
      stage.appendChild(p);
      let ang=Math.random()*Math.PI*2;
      let dist=40+Math.random()*130;
      let dx=Math.cos(ang)*dist;
      let dy=Math.sin(ang)*dist-40;
      let rot=Math.random()*720-360;
      let anim=p.animate([
        {transform:'translate(-50%,-50%) rotate(0deg)',opacity:1},
        {transform:'translate(calc(-50% + '+dx+'px), calc(-50% + '+dy+'px)) rotate('+rot+'deg)',opacity:0}
      ],{duration:800+Math.random()*600,easing:'cubic-bezier(.16,.8,.3,1)'});
      anim.onfinish=function(){if(p.parentNode)p.parentNode.removeChild(p)};
    }
    note.textContent='Thrown '+COUNT+' pieces.';
  });
})();`,
      };
    },
  },
  {
    id: 'b2-bs-alerts',
    name: 'Alert Stack',
    family: 'frameworks',
    blurb: 'A stack of dismissible alerts in the Bootstrap style, with a button that appends a new row.',
    tags: ['bootstrap', 'alert', 'stack', 'dismiss'],
    height: 340,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Info colour', type: 'color', value: '#2f5d8a' },
      { key: 'title', label: 'Heading', type: 'text', value: 'System messages' },
    ],
    build(p) {
      const a = color(p.accent);
      const title = esc(String(p.title) || 'System messages');
      return {
        html: `<div class="bsa" style="--a:${a}">
  <p class="bsa-title">${title}</p>
  <div class="bsa-stack" data-stack>
    <div class="bsa-a bsa-ok" role="status">
      <span class="bsa-ico" aria-hidden="true">✓</span>
      <div><strong>Upload finished</strong><p>Three files were added to the library.</p></div>
      <button class="bsa-x" type="button" aria-label="Dismiss alert">✕</button>
    </div>
    <div class="bsa-a bsa-warn" role="alert">
      <span class="bsa-ico" aria-hidden="true">!</span>
      <div><strong>Storage nearly full</strong><p>You have 180 MB left in this workspace.</p></div>
      <button class="bsa-x" type="button" aria-label="Dismiss alert">✕</button>
    </div>
    <div class="bsa-a bsa-info" role="status">
      <span class="bsa-ico" aria-hidden="true">i</span>
      <div><strong>Update available</strong><p>Version 2.5 is ready to install.</p></div>
      <button class="bsa-x" type="button" aria-label="Dismiss alert">✕</button>
    </div>
  </div>
  <button class="bsa-add" type="button">Add alert</button>
</div>`,
        css: `${stage()}
.bsa{width:min(100%,400px)}
.bsa-title{margin:0 0 12px;font-size:14px;font-weight:600}
.bsa-stack{display:grid;gap:8px}
.bsa-a{display:flex;align-items:flex-start;gap:10px;padding:11px 12px;border:1px solid;border-left-width:4px;border-radius:8px;max-height:120px;transition:opacity .22s,transform .22s,max-height .22s,padding .22s,margin .22s}
.bsa-a.is-out{opacity:0;transform:translateX(10px);max-height:0;padding-top:0;padding-bottom:0;margin-top:-8px;overflow:hidden}
.bsa-ico{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font:700 11px 'Instrument Sans',sans-serif;color:#fff;flex:0 0 auto}
.bsa-a strong{display:block;font-size:12px}
.bsa-a p{margin:2px 0 0;font-size:11px;line-height:1.45;opacity:.75}
.bsa-a div{flex:1;min-width:0}
.bsa-x{border:0;background:none;color:inherit;opacity:.45;font-size:11px;cursor:pointer;padding:2px}
.bsa-x:hover{opacity:1}
.bsa-ok{background:#e8f5ec;border-color:#b7e0c4;color:#1e5b34}
.bsa-ok .bsa-ico{background:#2f7d4f}
.bsa-warn{background:#fdf3e2;border-color:#efd6a6;color:#7a4b12}
.bsa-warn .bsa-ico{background:#b4762a}
.bsa-info{background:${a}12;border-color:${a}55;color:${a}}
.bsa-info .bsa-ico{background:${a}}
.bsa-add{margin-top:12px;padding:9px 14px;border-radius:8px;border:1px solid var(--a);background:var(--a);color:#fff;font:600 11.5px 'Instrument Sans',sans-serif;cursor:pointer}`,
        js: `(function(){
  var stack=document.querySelector('[data-stack]');
  var add=document.querySelector('.bsa-add');
  if(!stack||!add)return;
  function makeAlert(kind,title,body){
    var el=document.createElement('div');
    el.className='bsa-a bsa-'+kind;
    el.setAttribute('role','status');
    var ico=document.createElement('span');
    ico.className='bsa-ico';ico.setAttribute('aria-hidden','true');ico.textContent='i';
    var wrap=document.createElement('div');
    var strong=document.createElement('strong');strong.textContent=title;
    var p=document.createElement('p');p.textContent=body;
    wrap.appendChild(strong);wrap.appendChild(p);
    var x=document.createElement('button');
    x.type='button';x.className='bsa-x';x.setAttribute('aria-label','Dismiss alert');x.textContent='✕';
    el.appendChild(ico);el.appendChild(wrap);el.appendChild(x);
    return el;
  }
  stack.addEventListener('click',function(e){
    var x=e.target.closest('.bsa-x');
    if(!x)return;
    var a=x.closest('.bsa-a');
    if(!a)return;
    a.classList.add('is-out');
    setTimeout(function(){if(a.parentNode)a.parentNode.removeChild(a)},240);
  });
  add.addEventListener('click',function(){
    var a=makeAlert('info','Alert added','This row was created by the button.');
    stack.appendChild(a);
    if(stack.children.length>5)stack.removeChild(stack.firstChild);
  });
})();`,
      };
    },
  },
];
