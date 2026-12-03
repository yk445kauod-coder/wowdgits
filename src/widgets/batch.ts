import { escapeHtml as esc } from '../lib/doc';
import type { Widget } from '../lib/types';

const BASE = `*{box-sizing:border-box}
body{margin:0;min-height:100%;display:grid;place-items:center;padding:28px 20px;background:#f4f1ea;color:#17150f;font-family:'Instrument Sans',system-ui,sans-serif}
.bx{width:min(100%,420px)}`;

const pill = (c: string) => `background:${c}1a;color:${c};border:1px solid ${c}33`;

export const batch: Widget[] = [
  {
    id: 'gen-badges',
    name: 'Status Badges',
    family: 'generic',
    blurb: 'Four status pills with a breathing dot, sized to sit in tables, headers or user rows.',
    tags: ['badge', 'status', 'pill', 'dot'],
    height: 270,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Live accent', type: 'color', value: '#2f7d4f' }],
    build(p) {
      const a = String(p.accent);
      return {
        html: `<div class="bx bdg">
  <p class="bdg-title">Deploy status</p>
  <div class="bdg-row">
    <span class="bdg-p bdg-live" style="--a:${a}"><i></i>Live</span>
    <span class="bdg-p"><i></i>Building</span>
    <span class="bdg-p bdg-warn"><i></i>Degraded</span>
    <span class="bdg-p bdg-off"><i></i>Paused</span>
  </div>
  <div class="bdg-row bdg-soft">
    <span class="bdg-tag">v2.4.1</span>
    <span class="bdg-tag">main</span>
    <span class="bdg-tag">42s build</span>
  </div>
</div>`,
        css: `${BASE}
.bdg-title{margin:0 0 14px;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:rgba(23,21,15,.45)}
.bdg-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.bdg-row+.bdg-row{margin-top:14px}
.bdg-p{display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:600;background:rgba(23,21,15,.06);border:1px solid rgba(23,21,15,.1);color:rgba(23,21,15,.62)}
.bdg-p i{width:7px;height:7px;border-radius:50%;background:currentColor;opacity:.55}
.bdg-live{${pill(a)}}
.bdg-live i{opacity:1;box-shadow:0 0 0 0 ${a}66;animation:bdg 2.4s infinite}
.bdg-warn{${pill('#b4762a')}}
.bdg-off i{opacity:.3}
.bdg-soft .bdg-tag{padding:4px 9px;border-radius:6px;font-family:ui-monospace,monospace;font-size:10.5px;color:rgba(23,21,15,.5);background:rgba(23,21,15,.04)}
@keyframes bdg{0%{box-shadow:0 0 0 0 ${a}55}70%{box-shadow:0 0 0 7px ${a}00}100%{box-shadow:0 0 0 0 ${a}00}}`,
      };
    },
  },
  {
    id: 'gen-alert',
    name: 'Dismissible Alert',
    family: 'generic',
    blurb: 'An inline alert with a tinted icon well and a close button that collapses the row instead of popping it out.',
    tags: ['alert', 'notice', 'dismiss', 'feedback'],
    height: 240,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d8a' },
      { key: 'title', label: 'Title', type: 'text', value: 'Backup finished' },
    ],
    build(p) {
      const a = String(p.accent);
      const title = esc(String(p.title) || 'Backup finished');
      return {
        html: `<div class="bx alt" style="--a:${a}">
  <div class="alt-icon">✓</div>
  <div class="alt-body">
    <strong>${title}</strong>
    <p>142 files synced to cold storage. Nothing was overwritten.</p>
  </div>
  <button class="alt-x" type="button" aria-label="Dismiss">✕</button>
</div>`,
        css: `${BASE}
.alt{display:flex;gap:12px;align-items:flex-start;padding:16px;border-radius:14px;background:#fff;border:1px solid rgba(23,21,15,.1);box-shadow:0 18px 40px -34px rgba(23,21,15,.6);transition:opacity .3s,transform .3s,max-height .3s;overflow:hidden;max-height:200px}
.alt.is-out{opacity:0;transform:translateY(-6px);max-height:0;padding-top:0;padding-bottom:0;margin:0}
.alt-icon{width:28px;height:28px;border-radius:9px;display:grid;place-items:center;background:var(--a);color:#fff;font-size:13px;flex:0 0 auto}
.alt-body{flex:1;min-width:0}
.alt-body strong{display:block;font-size:13.5px;letter-spacing:-.01em}
.alt-body p{margin:4px 0 0;font-size:12.5px;line-height:1.5;color:rgba(23,21,15,.55)}
.alt-x{border:0;background:none;color:rgba(23,21,15,.35);font-size:13px;cursor:pointer;padding:4px}
.alt-x:hover{color:rgba(23,21,15,.8)}`,
        js: `document.querySelectorAll('.alt-x').forEach(b=>b.addEventListener('click',()=>b.closest('.alt').classList.add('is-out')));`,
      };
    },
  },
  {
    id: 'gen-avatars',
    name: 'Avatar Stack',
    family: 'generic',
    blurb: 'Overlapping initials that step out of each other on hover, with a count chip for everyone who did not fit.',
    tags: ['avatar', 'team', 'stack', 'users'],
    height: 240,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Ring', type: 'color', value: '#f4f1ea' }],
    build(p) {
      const ring = String(p.accent);
      const people = ['Mara Okonkwo', 'Ilya Petrov', 'Yara Haddad', 'Tom Bevan'];
      const tones = ['#dce8d6', '#e8ddcd', '#d9e2ec', '#e7dde8'];
      return {
        html: `<div class="bx avt">
  <p class="avt-label">On this file</p>
  <div class="avt-row">
    ${people
      .map(
        (n, i) =>
          `<span class="avt-a" style="background:${tones[i]};z-index:${4 - i}" title="${esc(n)}">${esc(
            n
              .split(' ')
              .map((x) => x[0])
              .join(''),
          )}</span>`,
      )
      .join('\n    ')}
    <span class="avt-more">+9</span>
  </div>
  <p class="avt-note">Everyone with edit access · 13 people</p>
</div>`,
        css: `${BASE}
.avt-label{margin:0 0 12px;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:rgba(23,21,15,.45)}
.avt-row{display:flex;align-items:center}
.avt-a,.avt-more{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:600;border:3px solid ${ring};margin-left:-12px;transition:transform .25s cubic-bezier(.22,1,.36,1)}
.avt-a:first-child{margin-left:0}
.avt-a:hover{transform:translateY(-4px)}
.avt-more{background:#17150f;color:#f4f1ea;font-size:12px}
.avt-note{margin:14px 0 0;font-size:11.5px;color:rgba(23,21,15,.45)}`,
      };
    },
  },
  {
    id: 'gen-breadcrumb',
    name: 'Chevron Breadcrumb',
    family: 'generic',
    blurb: 'A four-level breadcrumb where the current page is the only thing in full ink; the rest fade back.',
    tags: ['breadcrumb', 'navigation', 'path'],
    height: 220,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#7a4b2a' }],
    build(p) {
      const a = String(p.accent);
      const parts = ['Home', 'Library', 'Glassify'];
      return {
        html: `<nav class="bx bcr" aria-label="Breadcrumb">
  ${parts.map((t) => `<a href="#">${esc(t)}</a><span aria-hidden="true">›</span>`).join('\n  ')}
  <span class="bcr-here" style="color:${a}">Frosted pricing card</span>
</nav>`,
        css: `${BASE}
.bcr{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:13px}
.bcr a{color:rgba(23,21,15,.5);text-decoration:none;padding:3px 2px;border-bottom:1px solid transparent;transition:color .2s,border-color .2s}
.bcr a:hover{color:#17150f;border-color:rgba(23,21,15,.25)}
.bcr span{color:rgba(23,21,15,.25);font-size:15px}
.bcr-here{font-weight:600}`,
      };
    },
  },
  {
    id: 'gen-pager',
    name: 'Numbered Pager',
    family: 'generic',
    blurb: 'Numbered pagination with an ellipsis gap; clicking a number moves the active pill and updates the range label.',
    tags: ['pagination', 'pages', 'table', 'list'],
    height: 240,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#17150f' }],
    build(p) {
      const a = String(p.accent);
      return {
        html: `<div class="bx pg">
  <div class="pg-row" role="navigation" aria-label="Pagination">
    <button class="pg-arrow" type="button" aria-label="Previous">‹</button>
    <button class="pg-n is-on" type="button">1</button>
    <button class="pg-n" type="button">2</button>
    <button class="pg-n" type="button">3</button>
    <span class="pg-gap">…</span>
    <button class="pg-n" type="button">8</button>
    <button class="pg-arrow" type="button" aria-label="Next">›</button>
  </div>
  <p class="pg-label">Showing <b>1–12</b> of 94 widgets</p>
</div>`,
        css: `${BASE}
.pg-row{display:flex;align-items:center;gap:6px}
.pg-n,.pg-arrow{min-width:38px;height:38px;border-radius:10px;border:1px solid rgba(23,21,15,.12);background:#fff;color:rgba(23,21,15,.6);font:600 12.5px 'Instrument Sans',sans-serif;cursor:pointer;transition:background .2s,color .2s,border-color .2s,transform .2s}
.pg-n:hover,.pg-arrow:hover{border-color:rgba(23,21,15,.3);color:#17150f}
.pg-n.is-on{background:${a};color:#f4f1ea;border-color:${a};transform:translateY(-1px)}
.pg-gap{color:rgba(23,21,15,.3);padding:0 4px}
.pg-label{margin:14px 0 0;font-size:11.5px;color:rgba(23,21,15,.45)}
.pg-label b{color:rgba(23,21,15,.8)}`,
        js: `const nums=[...document.querySelectorAll('.pg-n')];nums.forEach(n=>n.addEventListener('click',()=>{nums.forEach(x=>x.classList.remove('is-on'));n.classList.add('is-on')}));`,
      };
    },
  },
  {
    id: 'gen-rating',
    name: 'Star Rating',
    family: 'generic',
    blurb: 'A five-star input you can click or drive with the arrow keys, with a live label underneath.',
    tags: ['rating', 'stars', 'review', 'input'],
    height: 240,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Star', type: 'color', value: '#c9962b' }],
    build(p) {
      const a = String(p.accent);
      return {
        html: `<div class="bx rt" style="--a:${a}">
  <p class="rt-q">How was the checkout?</p>
  <div class="rt-row" role="radiogroup" aria-label="Rating" tabindex="0">
    ${[1, 2, 3, 4, 5]
      .map(
        (i) =>
          `<button class="rt-s${i <= 4 ? ' is-on' : ''}" type="button" role="radio" aria-checked="${
            i === 4
          }" aria-label="${i} star${i > 1 ? 's' : ''}" data-v="${i}">★</button>`,
      )
      .join('\n    ')}
  </div>
  <p class="rt-label"><b>4.0</b> · 1,204 ratings</p>
</div>`,
        css: `${BASE}
.rt-q{margin:0 0 14px;font-size:13px;font-weight:600}
.rt-row{display:flex;gap:6px;outline:none}
.rt-s{border:0;background:none;padding:2px;font-size:30px;line-height:1;color:rgba(23,21,15,.16);cursor:pointer;transition:transform .18s cubic-bezier(.22,1,.36,1),color .18s}
.rt-s:hover{transform:scale(1.12)}
.rt-s.is-on{color:var(--a)}
.rt-row:focus-visible .rt-s{outline:2px solid rgba(23,21,15,.2);outline-offset:4px;border-radius:4px}
.rt-label{margin:12px 0 0;font-size:11.5px;color:rgba(23,21,15,.45)}
.rt-label b{color:rgba(23,21,15,.85)}`,
        js: `const row=document.querySelector('.rt-row');const stars=[...document.querySelectorAll('.rt-s')];const lab=document.querySelector('.rt-label');let v=4;
const paint=n=>{stars.forEach((s,i)=>s.classList.toggle('is-on',i<n));stars.forEach((s,i)=>s.setAttribute('aria-checked',String(i===n-1)));lab.innerHTML='<b>'+n.toFixed(1)+'</b> · 1,204 ratings'};
stars.forEach((s,i)=>s.addEventListener('click',()=>{v=i+1;paint(v)}));
row.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){v=Math.min(5,v+1);paint(v);e.preventDefault()}if(e.key==='ArrowLeft'){v=Math.max(1,v-1);paint(v);e.preventDefault()}});`,
      };
    },
  },
  {
    id: 'gen-stepper',
    name: 'Checkout Stepper',
    family: 'generic',
    blurb: 'A four-step progress rail with a filling connector and buttons that move you through the flow.',
    tags: ['stepper', 'progress', 'checkout', 'steps'],
    height: 300,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#2f5d3a' }],
    build(p) {
      const a = String(p.accent);
      return {
        html: `<div class="bx stp" style="--a:${a}">
  <ol class="stp-rail">
    <li class="stp-s is-on"><span>1</span><em>Cart</em></li>
    <li class="stp-s is-on"><span>2</span><em>Address</em></li>
    <li class="stp-s"><span>3</span><em>Payment</em></li>
    <li class="stp-s"><span>4</span><em>Done</em></li>
    <span class="stp-fill"></span>
  </ol>
  <div class="stp-actions">
    <button class="stp-b" type="button" data-d="-1">Back</button>
    <button class="stp-b stp-next" type="button" data-d="1">Continue</button>
  </div>
</div>`,
        css: `${BASE}
.stp-rail{position:relative;display:flex;justify-content:space-between;list-style:none;margin:0;padding:0 0 6px}
.stp-rail:before{content:'';position:absolute;left:14px;right:14px;top:14px;height:2px;background:rgba(23,21,15,.12)}
.stp-fill{position:absolute;left:14px;top:14px;height:2px;width:33%;background:var(--a);transition:width .45s cubic-bezier(.22,1,.36,1)}
.stp-s{position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;z-index:1;width:60px}
.stp-s span{width:29px;height:29px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:600;background:#f4f1ea;border:2px solid rgba(23,21,15,.16);color:rgba(23,21,15,.45);transition:.3s}
.stp-s.is-on span{background:var(--a);border-color:var(--a);color:#fff}
.stp-s em{font-style:normal;font-size:10.5px;letter-spacing:.04em;color:rgba(23,21,15,.45)}
.stp-s.is-on em{color:rgba(23,21,15,.85)}
.stp-actions{display:flex;gap:8px;margin-top:26px}
.stp-b{flex:1;padding:10px;border-radius:10px;border:1px solid rgba(23,21,15,.14);background:#fff;font:600 12.5px 'Instrument Sans',sans-serif;color:rgba(23,21,15,.7);cursor:pointer}
.stp-next{background:var(--a);border-color:var(--a);color:#fff}`,
        js: `let step=2;const dots=[...document.querySelectorAll('.stp-s')];const fill=document.querySelector('.stp-fill');
const paint=()=>{dots.forEach((d,i)=>d.classList.toggle('is-on',i<step));fill.style.width=(step-1)/3*100+'%'};
document.querySelectorAll('.stp-b').forEach(b=>b.addEventListener('click',()=>{step=Math.min(4,Math.max(1,step+Number(b.dataset.d)));paint()}));
paint();`,
      };
    },
  },
  {
    id: 'gen-ring',
    name: 'Progress Ring',
    family: 'data',
    blurb: 'An SVG ring that draws itself on load, with the percentage counting up beside it.',
    tags: ['progress', 'ring', 'svg', 'percentage'],
    height: 320,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f7d4f' },
      { key: 'value', label: 'Percent', type: 'range', value: 72, min: 5, max: 100, step: 1, unit: '%' },
    ],
    build(p) {
      const a = String(p.accent);
      const v = Number(p.value) || 72;
      return {
        html: `<div class="bx rng" style="--a:${a}">
  <svg viewBox="0 0 120 120" class="rng-svg" aria-hidden="true">
    <circle cx="60" cy="60" r="52" class="rng-track"/>
    <circle cx="60" cy="60" r="52" class="rng-bar" data-v="${v}"/>
  </svg>
  <div class="rng-mid"><b class="rng-num">0</b><span>of goal</span></div>
  <p class="rng-cap">Storage used · 36 of 50 GB</p>
</div>`,
        css: `${BASE}
.rng{position:relative;display:grid;place-items:center;width:220px;margin:0 auto}
.rng-svg{width:220px;height:220px;transform:rotate(-90deg)}
.rng-track{fill:none;stroke:rgba(23,21,15,.09);stroke-width:9}
.rng-bar{fill:none;stroke:var(--a);stroke-width:9;stroke-linecap:round;stroke-dasharray:327;stroke-dashoffset:327;transition:stroke-dashoffset 1.1s cubic-bezier(.22,1,.36,1)}
.rng-mid{position:absolute;display:flex;flex-direction:column;align-items:center;gap:2px}
.rng-num{font-size:34px;letter-spacing:-.04em;font-weight:700}
.rng-mid span{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:rgba(23,21,15,.4)}
.rng-cap{margin:6px 0 0;font-size:11.5px;color:rgba(23,21,15,.45)}`,
        js: `const bar=document.querySelector('.rng-bar');const num=document.querySelector('.rng-num');const target=Number(bar.dataset.v);
requestAnimationFrame(()=>{bar.style.strokeDashoffset=String(327-327*target/100)});
let n=0;const t=setInterval(()=>{n+=Math.max(1,Math.round(target/38));if(n>=target){n=target;clearInterval(t)}num.textContent=n+'%'},22);`,
      };
    },
  },
  {
    id: 'gen-spark',
    name: 'Sparkline KPI',
    family: 'data',
    blurb: 'A metric card with a delta chip and an SVG sparkline that draws left to right.',
    tags: ['kpi', 'sparkline', 'chart', 'metric'],
    height: 290,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f7d4f' },
      { key: 'label', label: 'Label', type: 'text', value: 'Weekly active' },
    ],
    build(p) {
      const a = String(p.accent);
      const label = esc(String(p.label) || 'Weekly active');
      return {
        html: `<div class="bx spk" style="--a:${a}">
  <div class="spk-top">
    <span class="spk-label">${label}</span>
    <span class="spk-delta">+12.4%</span>
  </div>
  <p class="spk-val">18,204</p>
  <svg class="spk-svg" viewBox="0 0 260 64" preserveAspectRatio="none" aria-hidden="true">
    <path class="spk-area" d="M0,52 L26,44 L52,47 L78,33 L104,38 L130,24 L156,28 L182,16 L208,21 L234,9 L260,13 L260,64 L0,64 Z"/>
    <path class="spk-line" d="M0,52 L26,44 L52,47 L78,33 L104,38 L130,24 L156,28 L182,16 L208,21 L234,9 L260,13"/>
  </svg>
  <p class="spk-foot">vs 16,192 last week</p>
</div>`,
        css: `${BASE}
.spk{background:#fff;border:1px solid rgba(23,21,15,.1);border-radius:16px;padding:18px;box-shadow:0 20px 40px -36px rgba(23,21,15,.6)}
.spk-top{display:flex;align-items:center;justify-content:space-between}
.spk-label{font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:rgba(23,21,15,.45)}
.spk-delta{font-size:11px;font-weight:600;padding:3px 8px;border-radius:999px;background:${a}1a;color:${a}}
.spk-val{margin:8px 0 14px;font-size:30px;font-weight:700;letter-spacing:-.04em}
.spk-svg{width:100%;height:64px;display:block;overflow:visible}
.spk-line{fill:none;stroke:var(--a);stroke-width:2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:600;stroke-dashoffset:600;animation:spk 1.4s cubic-bezier(.22,1,.36,1) forwards}
.spk-area{fill:${a}22;opacity:0;animation:spkf .6s .6s forwards}
.spk-foot{margin:10px 0 0;font-size:11px;color:rgba(23,21,15,.4)}
@keyframes spk{to{stroke-dashoffset:0}}
@keyframes spkf{to{opacity:1}}`,
      };
    },
  },
  {
    id: 'gen-kbd',
    name: 'Keycap Hints',
    family: 'classic',
    blurb: 'Physical-looking keycaps in a shortcut list, each row with the action it performs.',
    tags: ['keyboard', 'shortcut', 'keycap', 'hints'],
    height: 300,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#17150f' }],
    build(p) {
      const a = String(p.accent);
      const rows: [string, string[]][] = [
        ['Command palette', ['⌘', 'K']],
        ['Search everything', ['/']],
        ['New widget', ['N']],
        ['Toggle preview', ['⇧', 'P']],
      ];
      return {
        html: `<div class="bx kbd" style="--a:${a}">
  <p class="kbd-title">Keyboard</p>
  ${rows
    .map(
      ([label, keys]) =>
        `<div class="kbd-row"><span>${esc(label)}</span><span class="kbd-keys">${keys
          .map((k) => `<kbd>${esc(k)}</kbd>`)
          .join('')}</span></div>`,
    )
    .join('\n  ')}
</div>`,
        css: `${BASE}
.kbd-title{margin:0 0 14px;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:rgba(23,21,15,.45)}
.kbd-row{display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid rgba(23,21,15,.08);font-size:12.5px}
.kbd-row:last-child{border-bottom:0}
.kbd-keys{display:flex;gap:5px}
kbd{display:inline-grid;place-items:center;min-width:26px;height:26px;padding:0 7px;border-radius:6px;background:#fff;border:1px solid rgba(23,21,15,.16);border-bottom-width:2px;box-shadow:0 1px 0 rgba(23,21,15,.08);font-family:ui-monospace,monospace;font-size:11px;color:var(--a)}`,
      };
    },
  },
  {
    id: 'gen-segment',
    name: 'Segmented Control',
    family: 'tricheck',
    blurb: 'A three-way segmented switch whose pill slides to the chosen option, with aria-pressed wired up.',
    tags: ['segmented', 'toggle', 'switch', 'control'],
    height: 220,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#17150f' }],
    build(p) {
      const a = String(p.accent);
      return {
        html: `<div class="bx sg">
  <div class="sg-ctl" style="--a:${a}" role="group" aria-label="Billing period">
    <span class="sg-pill" aria-hidden="true"></span>
    <button type="button" class="is-on" aria-pressed="true">Monthly</button>
    <button type="button" aria-pressed="false">Yearly</button>
    <button type="button" aria-pressed="false">Lifetime</button>
  </div>
  <p class="sg-note">Billed per seat · cancel anytime</p>
</div>`,
        css: `${BASE}
.sg-ctl{position:relative;display:grid;grid-template-columns:repeat(3,1fr);padding:4px;border-radius:12px;background:rgba(23,21,15,.06);border:1px solid rgba(23,21,15,.08)}
.sg-pill{position:absolute;top:4px;left:4px;width:calc((100% - 8px)/3);height:calc(100% - 8px);border-radius:9px;background:var(--a);transition:transform .35s cubic-bezier(.22,1,.36,1)}
.sg-ctl button{position:relative;z-index:1;border:0;background:none;padding:9px 6px;font:600 12px 'Instrument Sans',sans-serif;color:rgba(23,21,15,.55);cursor:pointer;transition:color .25s}
.sg-ctl button.is-on{color:#f4f1ea}
.sg-note{margin:12px 0 0;text-align:center;font-size:11px;color:rgba(23,21,15,.4)}`,
        js: `const ctl=document.querySelector('.sg-ctl');const pill=ctl.querySelector('.sg-pill');const btns=[...ctl.querySelectorAll('button')];
btns.forEach((b,i)=>b.addEventListener('click',()=>{btns.forEach(x=>{x.classList.remove('is-on');x.setAttribute('aria-pressed','false')});b.classList.add('is-on');b.setAttribute('aria-pressed','true');pill.style.transform='translateX('+(i*100)+'%)'}));`,
      };
    },
  },
  {
    id: 'gen-skeleton',
    name: 'Skeleton Loader',
    family: 'motion',
    blurb: 'Shimmering placeholder rows that swap for real content when you press load.',
    tags: ['skeleton', 'loading', 'shimmer', 'placeholder'],
    height: 300,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#17150f' }],
    build(p) {
      const a = String(p.accent);
      return {
        html: `<div class="bx skl" style="--a:${a}">
  <div class="skl-card">
    <span class="skl-av"></span>
    <div class="skl-lines"><span class="skl-l w70"></span><span class="skl-l w40"></span></div>
  </div>
  <div class="skl-card">
    <span class="skl-av"></span>
    <div class="skl-lines"><span class="skl-l w55"></span><span class="skl-l w30"></span></div>
  </div>
  <button class="skl-b" type="button">Load content</button>
</div>`,
        css: `${BASE}
.skl-card{display:flex;gap:12px;align-items:center;padding:14px;border-radius:14px;background:#fff;border:1px solid rgba(23,21,15,.08);margin-bottom:10px}
.skl-av{width:38px;height:38px;border-radius:50%;flex:0 0 auto;background:linear-gradient(100deg,rgba(23,21,15,.07) 30%,rgba(23,21,15,.13) 50%,rgba(23,21,15,.07) 70%);background-size:220% 100%;animation:shim 1.5s infinite}
.skl-lines{flex:1;display:flex;flex-direction:column;gap:8px}
.skl-l{height:9px;border-radius:5px;background:linear-gradient(100deg,rgba(23,21,15,.07) 30%,rgba(23,21,15,.13) 50%,rgba(23,21,15,.07) 70%);background-size:220% 100%;animation:shim 1.5s infinite}
.skl-l.w70{width:70%}.skl-l.w40{width:40%}.skl-l.w55{width:55%}.skl-l.w30{width:30%}
.skl-b{margin-top:6px;width:100%;padding:10px;border-radius:10px;border:1px solid var(--a);background:var(--a);color:#f4f1ea;font:600 12.5px 'Instrument Sans',sans-serif;cursor:pointer}
.skl-card.is-done .skl-av,.skl-card.is-done .skl-l{animation:none;background:rgba(23,21,15,.06)}
@keyframes shim{to{background-position:-120% 0}}`,
        js: `document.querySelector('.skl-b').addEventListener('click',e=>{document.querySelectorAll('.skl-card').forEach((c,i)=>setTimeout(()=>c.classList.add('is-done'),i*220));e.target.textContent='Loaded';e.target.disabled=true});`,
      };
    },
  },
  {
    id: 'gen-countdown',
    name: 'Countdown',
    family: 'motion',
    blurb: 'Four rolling digit blocks counting down to a launch, updated once a second in plain JavaScript.',
    tags: ['countdown', 'timer', 'launch', 'clock'],
    height: 260,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#7a4b2a' }],
    build(p) {
      const a = String(p.accent);
      return {
        html: `<div class="bx cd" style="--a:${a}">
  <p class="cd-kicker">Launching in</p>
  <div class="cd-row">
    <div class="cd-u"><b data-u="d">03</b><span>days</span></div>
    <div class="cd-u"><b data-u="h">12</b><span>hours</span></div>
    <div class="cd-u"><b data-u="m">44</b><span>min</span></div>
    <div class="cd-u"><b data-u="s">08</b><span>sec</span></div>
  </div>
</div>`,
        css: `${BASE}
.cd-kicker{margin:0 0 14px;font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:rgba(23,21,15,.45)}
.cd-row{display:flex;gap:10px}
.cd-u{flex:1;padding:14px 6px;border-radius:12px;background:#fff;border:1px solid rgba(23,21,15,.1);text-align:center}
.cd-u b{display:block;font-size:26px;letter-spacing:-.03em;color:var(--a);font-variant-numeric:tabular-nums}
.cd-u span{font-size:9.5px;letter-spacing:.14em;text-transform:uppercase;color:rgba(23,21,15,.4)}`,
        js: `const end=Date.now()+1000*60*60*24*3+1000*60*47;
const p=n=>String(n).padStart(2,'0');
const tick=()=>{let d=Math.max(0,end-Date.now());const days=Math.floor(d/864e5);d-=days*864e5;const h=Math.floor(d/36e5);d-=h*36e5;const m=Math.floor(d/6e4);d-=m*6e4;const s=Math.floor(d/1e3);
document.querySelector('[data-u="d"]').textContent=p(days);document.querySelector('[data-u="h"]').textContent=p(h);document.querySelector('[data-u="m"]').textContent=p(m);document.querySelector('[data-u="s"]').textContent=p(s)};
tick();setInterval(tick,1000);`,
      };
    },
  },
  {
    id: 'gen-cookie',
    name: 'Cookie Bar',
    family: 'generic',
    blurb: 'A consent bar pinned to the bottom of the stage with accept and decline that both dismiss it.',
    tags: ['cookie', 'consent', 'gdpr', 'banner'],
    height: 260,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#2f5d3a' }],
    build(p) {
      const a = String(p.accent);
      return {
        html: `<div class="bx ck">
  <div class="ck-card">
    <div class="ck-txt"><strong>We use three cookies</strong><p>One for the theme, one for the session, none for ads.</p></div>
    <div class="ck-actions">
      <button class="ck-b" type="button" data-ok="0">Decline</button>
      <button class="ck-b ck-yes" type="button" data-ok="1">Accept</button>
    </div>
  </div>
</div>`,
        css: `${BASE}
.ck-card{display:flex;gap:14px;align-items:center;padding:16px;border-radius:16px;background:#17150f;color:#f4f1ea;box-shadow:0 26px 50px -34px rgba(23,21,15,.9);transition:opacity .3s,transform .3s}
.ck-card.is-out{opacity:0;transform:translateY(10px)}
.ck-txt strong{font-size:12.5px}
.ck-txt p{margin:4px 0 0;font-size:11.5px;line-height:1.5;color:rgba(244,241,234,.6)}
.ck-actions{display:flex;gap:6px;margin-left:auto;flex:0 0 auto}
.ck-b{padding:8px 12px;border-radius:9px;border:1px solid rgba(244,241,234,.25);background:none;color:#f4f1ea;font:600 11.5px 'Instrument Sans',sans-serif;cursor:pointer}
.ck-yes{background:${a};border-color:${a};color:#fff}`,
        js: `document.querySelectorAll('.ck-b').forEach(b=>b.addEventListener('click',()=>{const c=document.querySelector('.ck-card');c.classList.add('is-out');setTimeout(()=>{c.style.display='none'},320)}));`,
      };
    },
  },
  {
    id: 'gen-newsletter',
    name: 'Inline Newsletter',
    family: 'generic',
    blurb: 'A single-line subscribe form that validates the address and swaps itself for a confirmation.',
    tags: ['newsletter', 'email', 'form', 'subscribe'],
    height: 240,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d8a' },
      { key: 'label', label: 'Headline', type: 'text', value: 'One widget a week' },
    ],
    build(p) {
      const a = String(p.accent);
      const label = esc(String(p.label) || 'One widget a week');
      return {
        html: `<div class="bx nl" style="--a:${a}">
  <p class="nl-h">${label}</p>
  <p class="nl-s">No spam, no tracking pixels. Unsubscribe in one click.</p>
  <form class="nl-f">
    <input type="email" placeholder="you@studio.com" aria-label="Email" required />
    <button type="submit">Join</button>
  </form>
  <p class="nl-ok" role="status" aria-live="polite"></p>
</div>`,
        css: `${BASE}
.nl-h{margin:0;font-size:18px;font-weight:700;letter-spacing:-.02em}
.nl-s{margin:6px 0 14px;font-size:12px;color:rgba(23,21,15,.5)}
.nl-f{display:flex;gap:6px}
.nl-f input{flex:1;min-width:0;padding:10px 12px;border-radius:10px;border:1px solid rgba(23,21,15,.16);background:#fff;font:400 12.5px 'Instrument Sans',sans-serif;color:#17150f;outline:none}
.nl-f input:focus{border-color:var(--a);box-shadow:0 0 0 3px ${a}22}
.nl-f button{padding:10px 16px;border-radius:10px;border:0;background:var(--a);color:#fff;font:600 12.5px 'Instrument Sans',sans-serif;cursor:pointer}
.nl-ok{margin:10px 0 0;font-size:11.5px;color:var(--a);min-height:15px}`,
        js: `const f=document.querySelector('.nl-f');const ok=document.querySelector('.nl-ok');
f.addEventListener('submit',e=>{e.preventDefault();const i=f.querySelector('input');if(!i.value.includes('@')){ok.textContent='That address looks incomplete.';ok.style.color='#a33';return}f.style.display='none';ok.textContent='✓ You are on the list — first issue Friday.';ok.style.color=''})`,
      };
    },
  },
  {
    id: 'gen-share',
    name: 'Share Row',
    family: 'generic',
    blurb: 'A share strip with a real copy-link button that reports back what it copied.',
    tags: ['share', 'copy', 'social', 'link'],
    height: 220,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#17150f' }],
    build(p) {
      const a = String(p.accent);
      return {
        html: `<div class="bx sh" style="--a:${a}">
  <span class="sh-label">Share</span>
  <div class="sh-row">
    <button class="sh-b" type="button" data-n="Link">⧉ Link</button>
    <button class="sh-b" type="button" data-n="X">X</button>
    <button class="sh-b" type="button" data-n="LinkedIn">in</button>
    <button class="sh-b" type="button" data-n="Email">✉</button>
  </div>
  <p class="sh-ok" role="status" aria-live="polite"></p>
</div>`,
        css: `${BASE}
.sh{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.sh-label{font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:rgba(23,21,15,.45)}
.sh-row{display:flex;gap:6px}
.sh-b{padding:8px 13px;border-radius:999px;border:1px solid rgba(23,21,15,.16);background:#fff;color:var(--a);font:600 11.5px 'Instrument Sans',sans-serif;cursor:pointer;transition:background .2s,color .2s,transform .2s}
.sh-b:hover{background:var(--a);color:#f4f1ea;transform:translateY(-1px)}
.sh-ok{width:100%;margin:0;font-size:11px;color:rgba(23,21,15,.5);min-height:14px}`,
        js: `const ok=document.querySelector('.sh-ok');
document.querySelectorAll('.sh-b').forEach(b=>b.addEventListener('click',async()=>{const n=b.dataset.n;if(n==='Link'){try{await navigator.clipboard.writeText(location.href);ok.textContent='✓ Link copied'}catch(e){ok.textContent='Copy blocked — select the URL instead'}}else{ok.textContent='✓ Ready to share on '+n}}));`,
      };
    },
  },
  {
    id: 'gen-quote',
    name: 'Pull Quote',
    family: 'classic',
    blurb: 'An oversized quotation mark, a serif line, and a rule that ties the attribution to the text.',
    tags: ['quote', 'testimonial', 'serif', 'editorial'],
    height: 330,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#7a4b2a' },
      {
        key: 'text',
        label: 'Quote',
        type: 'textarea',
        value: 'Good interfaces are mostly the absence of things you did not need.',
      },
    ],
    build(p) {
      const a = String(p.accent);
      const text = esc(String(p.text) || 'Good interfaces are mostly the absence of things you did not need.');
      return {
        html: `<figure class="bx qt" style="--a:${a}">
  <span class="qt-mark" aria-hidden="true">“</span>
  <blockquote>${text}</blockquote>
  <figcaption><span class="qt-rule"></span>Mara Okonkwo, design lead</figcaption>
</figure>`,
        css: `${BASE}
.qt{position:relative;margin:0;padding:18px 0 0}
.qt-mark{position:absolute;top:-26px;left:-6px;font-family:Georgia,serif;font-size:96px;line-height:1;color:var(--a);opacity:.25}
.qt blockquote{margin:0;font-family:Georgia,'Times New Roman',serif;font-size:23px;line-height:1.42;letter-spacing:-.01em;color:#17150f}
.qt figcaption{display:flex;align-items:center;gap:10px;margin-top:18px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:rgba(23,21,15,.5)}
.qt-rule{width:26px;height:1px;background:var(--a)}`,
      };
    },
  },
  {
    id: 'gen-timeline',
    name: 'Vertical Timeline',
    family: 'data',
    blurb: 'A dated release timeline with a spine that fills as each entry comes into view.',
    tags: ['timeline', 'history', 'releases', 'dates'],
    height: 340,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#2f5d3a' }],
    build(p) {
      const a = String(p.accent);
      const items: [string, string, string][] = [
        ['Nov 28', 'v2.4 — Brand kits', 'Twelve token sets and a copyable CSS block.'],
        ['Nov 19', 'v2.3 — Search feed', 'Ranked results with sort and family filters.'],
        ['Nov 07', 'v2.2 — AI agent', 'Describe a widget, get HTML, CSS and JS.'],
      ];
      return {
        html: `<ol class="bx tl" style="--a:${a}">
  ${items
    .map(
      ([d, t, s]) =>
        `<li><span class="tl-dot"></span><time>${esc(d)}</time><strong>${esc(t)}</strong><p>${esc(s)}</p></li>`,
    )
    .join('\n  ')}
</ol>`,
        css: `${BASE}
.tl{position:relative;list-style:none;margin:0;padding:0 0 0 22px}
.tl:before{content:'';position:absolute;left:5px;top:6px;bottom:10px;width:1px;background:rgba(23,21,15,.14)}
.tl li{position:relative;padding:0 0 22px}
.tl li:last-child{padding-bottom:0}
.tl-dot{position:absolute;left:-22px;top:4px;width:11px;height:11px;border-radius:50%;background:#f4f1ea;border:2px solid var(--a)}
.tl time{display:block;font-size:9.5px;letter-spacing:.16em;text-transform:uppercase;color:rgba(23,21,15,.4)}
.tl strong{display:block;margin-top:4px;font-size:13.5px;letter-spacing:-.01em}
.tl p{margin:3px 0 0;font-size:12px;line-height:1.5;color:rgba(23,21,15,.5)}`,
      };
    },
  },
  {
    id: 'gen-empty',
    name: 'Empty State',
    family: 'generic',
    blurb: 'A drawn empty state with a dashed frame, a headline and one clear action.',
    tags: ['empty', 'state', 'zero', 'illustration'],
    height: 330,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#2f5d8a' },
      { key: 'title', label: 'Headline', type: 'text', value: 'No widgets yet' },
    ],
    build(p) {
      const a = String(p.accent);
      const title = esc(String(p.title) || 'No widgets yet');
      return {
        html: `<div class="bx emp" style="--a:${a}">
  <div class="emp-art" aria-hidden="true">
    <span class="emp-box"></span><span class="emp-box emp-b2"></span><span class="emp-box emp-b3"></span>
  </div>
  <strong>${title}</strong>
  <p>Saved widgets land here so you can find them again without hunting through the library.</p>
  <button type="button" class="emp-b">Browse the library</button>
</div>`,
        css: `${BASE}
.emp{text-align:center;padding:8px 4px}
.emp-art{position:relative;height:76px;margin-bottom:16px}
.emp-box{position:absolute;left:50%;top:0;width:64px;height:64px;margin-left:-46px;border-radius:10px;border:1.5px dashed rgba(23,21,15,.22);background:rgba(23,21,15,.02);transform:rotate(-9deg)}
.emp-b2{left:50%;margin-left:-18px;transform:rotate(3deg);border-color:${a}66;background:${a}0f}
.emp-b3{left:50%;margin-left:14px;transform:rotate(13deg)}
.emp strong{display:block;font-size:15px;letter-spacing:-.01em}
.emp p{margin:6px auto 16px;max-width:32ch;font-size:12px;line-height:1.55;color:rgba(23,21,15,.5)}
.emp-b{padding:9px 16px;border-radius:999px;border:1px solid var(--a);background:var(--a);color:#fff;font:600 12px 'Instrument Sans',sans-serif;cursor:pointer}`,
      };
    },
  },
];
