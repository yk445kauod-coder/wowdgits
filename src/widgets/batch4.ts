import { escapeHtml as esc } from '../lib/doc';
import type { Widget } from '../lib/types';

const stage = (dark = false): string => `*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:22px 18px;background:${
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

const card = `background:#fff;border:1px solid rgba(23,21,15,.1);border-radius:16px;padding:18px`;

export const batch4: Widget[] = [
  {
    id: 'b3-funnel',
    name: 'Conversion Funnel',
    family: 'data',
    blurb: 'A stepped funnel with drop-off percentages between stages and a hover readout.',
    tags: ['funnel', 'conversion', 'analytics', 'chart'],
    height: 340,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#2f5d8a' }],
    build(p) {
      const a = color(p.accent);
      return {
        html: `<div class="fn" style="--a:${a}">
  <header><h3>Signup funnel</h3><span>last 7 days</span></header>
  <ol class="fn-steps">
    <li data-v="12480"><b>Visited</b><i style="--w:100%"></i><em>12,480</em></li>
    <li data-v="5210"><b>Started</b><i style="--w:42%"></i><em>5,210</em></li>
    <li data-v="2380"><b>Verified</b><i style="--w:19%"></i><em>2,380</em></li>
    <li data-v="1640"><b>Activated</b><i style="--w:13%"></i><em>1,640</em></li>
  </ol>
  <p class="fn-drop" aria-live="polite">Hover a stage for the drop-off.</p>
</div>`,
        css: `${stage()}
.fn{width:min(100%,380px);${card}}
.fn header{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:14px}
.fn h3{margin:0;font-size:14px}
.fn header span{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:rgba(23,21,15,.4)}
.fn-steps{list-style:none;margin:0;padding:0;display:grid;gap:9px}
.fn-steps li{position:relative;display:grid;grid-template-columns:1fr auto;gap:4px 10px;font-size:12px}
.fn-steps b{font-weight:600}
.fn-steps em{font-style:normal;color:rgba(23,21,15,.55);font-variant-numeric:tabular-nums}
.fn-steps i{grid-column:1/-1;height:9px;border-radius:99px;background:rgba(23,21,15,.06);position:relative;overflow:hidden}
.fn-steps i::after{content:'';position:absolute;inset:0;width:var(--w);background:var(--a);border-radius:99px;opacity:.85;transition:opacity .18s}
.fn-steps li:hover i::after{opacity:1}
.fn-drop{margin:14px 0 0;font-size:11.5px;color:rgba(23,21,15,.5);min-height:15px}`,
        js: `(function(){
  var rows=[].slice.call(document.querySelectorAll('.fn-steps li')),out=document.querySelector('.fn-drop');
  rows.forEach(function(r,i){
    r.addEventListener('mouseenter',function(){
      if(i===0){out.textContent='Top of funnel: 12,480 visitors';return}
      var prev=Number(rows[i-1].dataset.v),cur=Number(r.dataset.v);
      out.textContent=rows[i].querySelector('b').textContent+': −'+Math.round((1-cur/prev)*100)+'% vs the stage above';
    });
  });
})();`,
      };
    },
  },
  {
    id: 'b3-bullet',
    name: 'Bullet Chart',
    family: 'data',
    blurb: 'Horizontal bars with target ticks and qualitative ranges, one row per metric.',
    tags: ['bullet', 'target', 'kpi', 'chart'],
    height: 300,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Actual', type: 'color', value: '#0f766e' }],
    build(p) {
      const a = color(p.accent, '#0f766e');
      return {
        html: `<div class="bl" style="--a:${a}">
  <header><h3>Quarter targets</h3></header>
  <ul>
    <li><span>Revenue</span><div class="bl-track"><i style="width:72%"></i><u style="left:85%"></u></div><em>72%</em></li>
    <li><span>New logos</span><div class="bl-track"><i style="width:91%"></i><u style="left:80%"></u></div><em>91%</em></li>
    <li><span>Retention</span><div class="bl-track"><i style="width:64%"></i><u style="left:90%"></u></div><em>64%</em></li>
    <li><span>NPS</span><div class="bl-track"><i style="width:48%"></i><u style="left:70%"></u></div><em>48%</em></li>
  </ul>
  <p class="bl-legend"><span><i></i> actual</span><span><u></u> target</span></p>
</div>`,
        css: `${stage()}
.bl{width:min(100%,390px);${card}}
.bl h3{margin:0 0 14px;font-size:14px}
.bl ul{list-style:none;margin:0;padding:0;display:grid;gap:12px}
.bl li{display:grid;grid-template-columns:78px 1fr 34px;align-items:center;gap:10px;font-size:11.5px}
.bl li span{color:rgba(23,21,15,.6)}
.bl li em{font-style:normal;text-align:right;font-variant-numeric:tabular-nums;color:rgba(23,21,15,.7)}
.bl-track{position:relative;height:14px;border-radius:4px;background:repeating-linear-gradient(90deg,rgba(23,21,15,.05) 0 25%,rgba(23,21,15,.09) 25% 26%)}
.bl-track i{position:absolute;left:0;top:3px;bottom:3px;background:var(--a);border-radius:3px;transition:width .5s cubic-bezier(.2,.8,.2,1)}
.bl-track u{position:absolute;top:-3px;bottom:-3px;width:2px;background:#17150f;border-radius:2px;text-decoration:none}
.bl-legend{display:flex;gap:16px;margin:14px 0 0;font-size:10.5px;color:rgba(23,21,15,.45)}
.bl-legend span{display:inline-flex;align-items:center;gap:5px}
.bl-legend i{width:12px;height:6px;border-radius:2px;background:var(--a);display:inline-block}
.bl-legend u{width:2px;height:10px;background:#17150f;display:inline-block;text-decoration:none}`,
        js: `(function(){
  var bars=[].slice.call(document.querySelectorAll('.bl-track i'));
  bars.forEach(function(b){
    var m=b.getAttribute('style').match(/width:([\\d.]+%)/);
    var w=b.dataset.w||(m?m[1]:'0%');
    b.style.width='0';
    setTimeout(function(){b.style.width=w},60);
  });
})();`,
      };
    },
  },
  {
    id: 'b3-radar',
    name: 'Radar Chart',
    family: 'data',
    blurb: 'A five-axis radar drawn in SVG with a toggleable second series.',
    tags: ['radar', 'spider', 'compare', 'chart'],
    height: 330,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Series A', type: 'color', value: '#8fd8ff' }],
    build(p) {
      const a = color(p.accent, '#8fd8ff');
      const axes = ['Speed', 'Depth', 'Docs', 'Motion', 'A11y'];
      const A = [82, 64, 74, 58, 88];
      const B = [58, 84, 52, 76, 62];
      const cx = 110;
      const cy = 110;
      const r = 78;
      const pt = (i: number, v: number) => {
        const ang = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
        return [cx + Math.cos(ang) * r * (v / 100), cy + Math.sin(ang) * r * (v / 100)];
      };
      const poly = (vals: number[]) => vals.map((v, i) => pt(i, v).join(',')).join(' ');
      const rings = [0.25, 0.5, 0.75, 1]
        .map((k) => `<circle cx="${cx}" cy="${cy}" r="${r * k}" fill="none" stroke="rgba(241,239,230,.12)" />`)
        .join('');
      const spokes = axes
        .map((_, i) => {
          const [x, y] = pt(i, 100);
          return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(241,239,230,.12)" />`;
        })
        .join('');
      const labels = axes
        .map((name, i) => {
          const [x, y] = pt(i, 118);
          return `<text x="${x}" y="${y}" fill="rgba(241,239,230,.55)" font-size="9" text-anchor="middle" dominant-baseline="middle">${name}</text>`;
        })
        .join('');
      return {
        html: `<div class="rd" style="--a:${a}">
  <svg viewBox="0 0 220 220" width="220" height="220" role="img" aria-label="Radar chart">
    ${rings}${spokes}
    <polygon points="${poly(B)}" fill="rgba(241,239,230,.08)" stroke="rgba(241,239,230,.4)" stroke-width="1.2" class="rd-b" />
    <polygon points="${poly(A)}" fill="var(--a)" fill-opacity=".18" stroke="var(--a)" stroke-width="1.8" />
    ${A.map((v, i) => `<circle cx="${pt(i, v)[0]}" cy="${pt(i, v)[1]}" r="2.6" fill="var(--a)" />`).join('')}
    ${labels}
  </svg>
  <div class="rd-legend">
    <button type="button" class="is-on" data-s="a"><i style="background:var(--a)"></i>This release</button>
    <button type="button" data-s="b"><i style="background:rgba(241,239,230,.4)"></i>Last release</button>
  </div>
</div>`,
        css: `${stage(true)}
.rd{display:flex;flex-direction:column;align-items:center;gap:10px}
.rd-legend{display:flex;gap:8px}
.rd-legend button{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;border:1px solid rgba(255,255,255,.12);background:none;color:rgba(241,239,230,.55);font:11px 'Instrument Sans',sans-serif;cursor:pointer}
.rd-legend button.is-on{color:#f1efe6;border-color:rgba(255,255,255,.28)}
.rd-legend i{width:8px;height:8px;border-radius:50%;display:inline-block}
.rd-b.is-off{opacity:.12}`,
        js: `(function(){
  var b=document.querySelector('.rd-b'),btn=document.querySelector('.rd-legend [data-s="b"]');
  btn.addEventListener('click',function(){
    var off=b.classList.toggle('is-off');btn.classList.toggle('is-on',!off);
  });
})();`,
      };
    },
  },
  {
    id: 'b3-cohort',
    name: 'Cohort Grid',
    family: 'data',
    blurb: 'A retention grid where each cell shades by value and reveals the exact figure on hover.',
    tags: ['cohort', 'retention', 'heatmap', 'grid'],
    height: 300,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#1d4ed8' }],
    build(p) {
      const a = color(p.accent, '#1d4ed8');
      const rows = [
        ['Jan', [100, 68, 51, 44, 39]],
        ['Feb', [100, 71, 55, 47, 0]],
        ['Mar', [100, 64, 49, 0, 0]],
        ['Apr', [100, 73, 0, 0, 0]],
      ];
      const cells = rows
        .map(
          ([label, vals]) =>
            `<tr><th>${label}</th>${(vals as number[])
              .map((v) =>
                v === 0
                  ? '<td class="is-empty">·</td>'
                  : `<td data-v="${v}" style="--o:${(v / 100).toFixed(2)}">${v}</td>`,
              )
              .join('')}</tr>`,
        )
        .join('');
      return {
        html: `<div class="ch" style="--a:${a}">
  <header><h3>Weekly retention</h3><em class="ch-read">hover a cell</em></header>
  <table>
    <thead><tr><th></th><th>W0</th><th>W1</th><th>W2</th><th>W3</th><th>W4</th></tr></thead>
    <tbody>${cells}</tbody>
  </table>
</div>`,
        css: `${stage()}
.ch{width:min(100%,400px);${card}}
.ch header{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px}
.ch h3{margin:0;font-size:14px}
.ch-read{font-style:normal;font-size:10.5px;color:rgba(23,21,15,.45);font-variant-numeric:tabular-nums}
.ch table{width:100%;border-collapse:separate;border-spacing:3px}
.ch th{font:500 10px ui-monospace,monospace;color:rgba(23,21,15,.45);text-align:center;padding:2px}
.ch tbody th{text-align:left;font-size:11px;color:rgba(23,21,15,.6)}
.ch td{text-align:center;font-size:11px;padding:8px 0;border-radius:7px;background:color-mix(in srgb,var(--a) calc(var(--o) * 100%),#fff);color:#fff;font-variant-numeric:tabular-nums;cursor:default;transition:transform .14s}
.ch td.is-empty{background:rgba(23,21,15,.04);color:rgba(23,21,15,.25)}
.ch td:hover{transform:scale(1.06)}`,
        js: `(function(){
  var read=document.querySelector('.ch-read');
  document.querySelectorAll('.ch td[data-v]').forEach(function(td){
    td.addEventListener('mouseenter',function(){read.textContent=td.dataset.v+'% retained'});
    td.addEventListener('mouseleave',function(){read.textContent='hover a cell'});
  });
})();`,
      };
    },
  },
  {
    id: 'b3-waterfall',
    name: 'Waterfall',
    family: 'data',
    blurb: 'A waterfall of running totals with connectors, drawn in pure CSS.',
    tags: ['waterfall', 'finance', 'chart', 'delta'],
    height: 320,
    bg: 'light',
    controls: [
      { key: 'accent', label: 'Increase', type: 'color', value: '#15803d' },
      { key: 'neg', label: 'Decrease', type: 'color', value: '#b91c1c' },
    ],
    build(p) {
      const pos = color(p.accent, '#15803d');
      const neg = color(p.neg, '#b91c1c');
      const bars = [
        ['Start', 62, 0, ''],
        ['New', 18, 0, pos],
        ['Upsell', 11, 0, pos],
        ['Churn', 0, 14, neg],
        ['End', 77, 0, ''],
      ] as [string, number, number, string][];
      const rows = bars
        .map(
          ([label, up, down, c]) =>
            `<li><span>${label}</span><div class="wf-track"><i style="bottom:${label === 'End' ? 0 : 22}px;height:${up}px;background:${c || '#17150f'};opacity:${c ? 1 : 0.85}"></i>${
              down ? `<u style="bottom:${62 + 18 + 11 - 14}px;height:${down}px;background:${neg}"></u>` : ''
            }</div></li>`,
        )
        .join('');
      return {
        html: `<div class="wf" style="--a:${pos}">
  <header><h3>MRR bridge</h3><span>$ thousands</span></header>
  <ul>${rows}</ul>
</div>`,
        css: `${stage()}
.wf{width:min(100%,400px);${card}}
.wf header{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px}
.wf h3{margin:0;font-size:14px}
.wf header span{font-size:10.5px;color:rgba(23,21,15,.45)}
.wf ul{list-style:none;margin:0;padding:0;display:flex;gap:10px;align-items:flex-end;height:150px}
.wf li{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%}
.wf li span{font-size:10px;color:rgba(23,21,15,.55);order:2;white-space:nowrap}
.wf-track{position:relative;width:100%;flex:1}
.wf-track i,.wf-track u{position:absolute;left:8%;right:8%;border-radius:4px 4px 2px 2px;text-decoration:none}
.wf li:nth-child(1) .wf-track i,.wf li:nth-child(5) .wf-track i{border-radius:4px}`,
        js: '',
      };
    },
  },
  {
    id: 'b3-scatter',
    name: 'Scatter Plot',
    family: 'data',
    blurb: 'Points plotted on two axes with a hover tooltip that follows the pointer.',
    tags: ['scatter', 'plot', 'correlation', 'chart'],
    height: 340,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Points', type: 'color', value: '#d8ff4a' }],
    build(p) {
      const a = color(p.accent, '#d8ff4a');
      const pts: [number, number, string][] = [
        [18, 74, 'Card A'], [32, 62, 'Card B'], [46, 81, 'Card C'], [58, 48, 'Card D'],
        [66, 69, 'Card E'], [74, 36, 'Card F'], [84, 58, 'Card G'], [91, 27, 'Card H'],
        [27, 41, 'Card I'], [52, 22, 'Card J'],
      ];
      const dots = pts
        .map(
          ([x, y, n]) =>
            `<button class="sc-dot" type="button" style="left:${x}%;bottom:${y}%" data-n="${n}" data-x="${x}" data-y="${y}" aria-label="${n}"></button>`,
        )
        .join('');
      return {
        html: `<div class="sc" style="--a:${a}">
  <div class="sc-plot">
    <span class="sc-axis-y"></span><span class="sc-axis-x"></span>
    ${dots}
    <output class="sc-tip" hidden></output>
  </div>
  <p class="sc-cap">size × conversion rate · 10 cards</p>
</div>`,
        css: `${stage(true)}
.sc{width:min(100%,400px)}
.sc-plot{position:relative;height:210px;border-left:1px solid rgba(241,239,230,.14);border-bottom:1px solid rgba(241,239,230,.14);background-image:linear-gradient(rgba(241,239,230,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(241,239,230,.05) 1px,transparent 1px);background-size:25% 25%}
.sc-dot{position:absolute;width:11px;height:11px;margin:0 0 -5px -5px;border-radius:50%;border:0;background:var(--a);opacity:.75;cursor:pointer;transition:.14s}
.sc-dot:hover,.sc-dot:focus-visible{opacity:1;transform:scale(1.35);outline:none}
.sc-tip{position:absolute;transform:translate(-50%,-140%);padding:4px 8px;border-radius:6px;background:#1b1b22;border:1px solid rgba(255,255,255,.14);font:11px 'Instrument Sans',sans-serif;color:#f1efe6;white-space:nowrap}
.sc-cap{margin:10px 0 0;font-size:10.5px;color:rgba(241,239,230,.4);text-align:center}`,
        js: `(function(){
  var tip=document.querySelector('.sc-tip');
  document.querySelectorAll('.sc-dot').forEach(function(d){
    function show(){
      tip.hidden=false;tip.textContent=d.dataset.n+' · '+d.dataset.x+' × '+d.dataset.y+'%';
      tip.style.left=d.style.left;tip.style.bottom=d.style.bottom;
    }
    d.addEventListener('mouseenter',show);d.addEventListener('focus',show);
    d.addEventListener('mouseleave',function(){tip.hidden=true});
    d.addEventListener('blur',function(){tip.hidden=true});
  });
})();`,
      };
    },
  },
  {
    id: 'b3-kpi-strip',
    name: 'KPI Strip',
    family: 'data',
    blurb: 'Four headline numbers with deltas, where clicking a tile flips it to the underlying series.',
    tags: ['kpi', 'stats', 'metrics', 'dashboard'],
    height: 260,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Positive', type: 'color', value: '#15803d' }],
    build(p) {
      const a = color(p.accent, '#15803d');
      const items = [
        ['Visitors', '48.2k', '+12.4%', 1],
        ['Signups', '3,140', '+8.1%', 1],
        ['Churn', '1.9%', '−0.4%', 1],
        ['MRR', '$62.8k', '−2.2%', 0],
      ] as [string, string, string, number][];
      return {
        html: `<div class="ks" style="--a:${a}">
  ${items
    .map(
      ([label, value, delta, up]) => `<button type="button" class="ks-tile">
    <span class="ks-label">${label}</span>
    <b>${value}</b>
    <em class="${up ? 'is-up' : 'is-down'}">${delta}</em>
  </button>`,
    )
    .join('\n  ')}
</div>`,
        css: `${stage()}
.ks{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:min(100%,400px)}
.ks-tile{display:flex;flex-direction:column;align-items:flex-start;gap:3px;padding:14px;border-radius:14px;border:1px solid rgba(23,21,15,.1);background:#fff;text-align:left;font:inherit;color:inherit;cursor:pointer;transition:.16s}
.ks-tile:hover{transform:translateY(-2px);box-shadow:0 18px 30px -24px rgba(23,21,15,.6)}
.ks-label{font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:rgba(23,21,15,.45)}
.ks-tile b{font-size:22px;font-weight:600;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.ks-tile em{font-style:normal;font-size:11px;font-weight:600;padding:1px 7px;border-radius:99px}
.ks-tile em.is-up{color:var(--a);background:color-mix(in srgb,var(--a) 12%,transparent)}
.ks-tile em.is-down{color:#b91c1c;background:rgba(185,28,28,.1)}
.ks-tile.is-flipped b{font-size:13px;font-weight:500;line-height:1.4;color:rgba(23,21,15,.6)}`,
        js: `(function(){
  document.querySelectorAll('.ks-tile').forEach(function(t){
    var original=t.querySelector('b').textContent;
    t.addEventListener('click',function(){
      var b=t.querySelector('b');
      if(t.classList.toggle('is-flipped'))b.textContent='Rolling 7-day average, updated hourly';
      else b.textContent=original;
    });
  });
})();`,
      };
    },
  },
  {
    id: 'b3-gantt',
    name: 'Mini Gantt',
    family: 'data',
    blurb: 'A compact timeline with dependency bars that highlight their row on hover.',
    tags: ['gantt', 'timeline', 'roadmap', 'planning'],
    height: 300,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#7c3aed' }],
    build(p) {
      const a = color(p.accent, '#7c3aed');
      const rows = [
        ['Spec', 2, 22],
        ['Design', 18, 34],
        ['Build', 40, 44],
        ['Review', 72, 14],
        ['Ship', 88, 10],
      ] as [string, number, number][];
      return {
        html: `<div class="gt" style="--a:${a}">
  <header><h3>Release 2.4</h3><span>6 weeks</span></header>
  <div class="gt-rows">
    ${rows
      .map(
        ([label, left, width]) =>
          `<div class="gt-row"><span>${label}</span><div class="gt-track"><i style="left:${left}%;width:${width}%"></i></div></div>`,
      )
      .join('\n    ')}
  </div>
  <div class="gt-axis"><span>W1</span><span>W2</span><span>W3</span><span>W4</span><span>W5</span><span>W6</span></div>
</div>`,
        css: `${stage()}
.gt{width:min(100%,420px);${card}}
.gt header{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px}
.gt h3{margin:0;font-size:14px}
.gt header span{font-size:10.5px;color:rgba(23,21,15,.45)}
.gt-rows{display:grid;gap:7px}
.gt-row{display:grid;grid-template-columns:54px 1fr;align-items:center;gap:10px;font-size:11.5px;color:rgba(23,21,15,.62)}
.gt-track{position:relative;height:12px;border-radius:6px;background:rgba(23,21,15,.05)}
.gt-track i{position:absolute;top:0;bottom:0;border-radius:6px;background:var(--a);opacity:.75;transition:.16s}
.gt-row:hover .gt-track i{opacity:1;transform:scaleY(1.25)}
.gt-axis{display:flex;justify-content:space-between;margin-top:10px;padding-left:64px;font:10px ui-monospace,monospace;color:rgba(23,21,15,.35)}`,
        js: '',
      };
    },
  },
  {
    id: 'b3-sparkline-row',
    name: 'Sparkline Table',
    family: 'data',
    blurb: 'A table of rows where each sparkline is generated from its own numbers and scales on hover.',
    tags: ['sparkline', 'table', 'trend', 'list'],
    height: 320,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#0f766e' }],
    build(p) {
      const a = color(p.accent, '#0f766e');
      const rows: [string, number[], string][] = [
        ['glass-pricing', [12, 18, 15, 24, 22, 31, 38], '+24%'],
        ['kinetic-hero', [30, 26, 28, 22, 25, 21, 19], '−11%'],
        ['retro-nav', [8, 12, 10, 16, 19, 17, 24], '+38%'],
        ['data-gauge', [22, 24, 21, 26, 25, 28, 27], '+6%'],
      ];
      const spark = (vals: number[]) => {
        const max = Math.max(...vals);
        const min = Math.min(...vals);
        const pts = vals
          .map((v, i) => `${(i / (vals.length - 1)) * 76},${28 - ((v - min) / (max - min || 1)) * 24}`)
          .join(' ');
        return `<svg viewBox="0 0 76 30" width="76" height="30" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="var(--a)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>`;
      };
      return {
        html: `<div class="sp" style="--a:${a}">
  <table>
    <thead><tr><th>Widget</th><th>14 days</th><th>Δ</th></tr></thead>
    <tbody>
      ${rows
        .map(
          ([name, vals, delta]) =>
            `<tr><td><code>${esc(name)}</code></td><td>${spark(vals)}</td><td class="${delta.startsWith('−') ? 'is-down' : 'is-up'}">${delta}</td></tr>`,
        )
        .join('\n      ')}
    </tbody>
  </table>
</div>`,
        css: `${stage()}
.sp{width:min(100%,400px);${card}}
.sp table{width:100%;border-collapse:collapse}
.sp th{font:500 9.5px ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;color:rgba(23,21,15,.4);text-align:left;padding-bottom:8px}
.sp th:nth-child(2),.sp th:nth-child(3){text-align:right}
.sp td{padding:7px 0;border-top:1px solid rgba(23,21,15,.06);font-size:11.5px}
.sp td:nth-child(2),.sp td:nth-child(3){text-align:right}
.sp code{font:11px ui-monospace,monospace;color:rgba(23,21,15,.72)}
.sp td.is-up{color:var(--a);font-weight:600}
.sp td.is-down{color:#b91c1c;font-weight:600}
.sp tr:hover td{background:rgba(23,21,15,.02)}
.sp svg{transition:transform .16s}
.sp tr:hover svg{transform:scaleY(1.2)}`,
        js: '',
      };
    },
  },
  {
    id: 'b3-donut-split',
    name: 'Donut Split',
    family: 'data',
    blurb: 'A conic-gradient donut with legend items that isolate a slice when clicked.',
    tags: ['donut', 'pie', 'share', 'chart'],
    height: 320,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#2f5d8a' }],
    build(p) {
      const a = color(p.accent);
      return {
        html: `<div class="dn" style="--a:${a}">
  <div class="dn-ring" role="img" aria-label="Traffic share">
    <div class="dn-hole"><b>100%</b><span>traffic</span></div>
  </div>
  <ul class="dn-legend">
    <li data-i="0"><i style="background:var(--a)"></i>Search<span>48%</span></li>
    <li data-i="1"><i style="background:#c2410c"></i>Direct<span>27%</span></li>
    <li data-i="2"><i style="background:#0f766e"></i>Social<span>16%</span></li>
    <li data-i="3"><i style="background:#6b7280"></i>Referral<span>9%</span></li>
  </ul>
</div>`,
        css: `${stage()}
.dn{display:flex;align-items:center;gap:22px;flex-wrap:wrap;justify-content:center;width:min(100%,400px)}
.dn-ring{width:132px;height:132px;border-radius:50%;background:conic-gradient(var(--a) 0 48%,#c2410c 48% 75%,#0f766e 75% 91%,#6b7280 91% 100%);display:grid;place-items:center;transition:filter .2s}
.dn-hole{width:82px;height:82px;border-radius:50%;background:#fff;display:grid;place-items:center;text-align:center}
.dn-hole b{font-size:17px;font-weight:600;letter-spacing:-.02em}
.dn-hole span{display:block;font-size:9px;letter-spacing:.1em;text-transform:uppercase;color:rgba(23,21,15,.42)}
.dn-legend{list-style:none;margin:0;padding:0;display:grid;gap:7px}
.dn-legend li{display:flex;align-items:center;gap:8px;font-size:11.5px;color:rgba(23,21,15,.68);cursor:pointer;padding:2px 4px;border-radius:6px;transition:.14s}
.dn-legend li span{margin-left:auto;font-variant-numeric:tabular-nums;color:rgba(23,21,15,.45)}
.dn-legend i{width:9px;height:9px;border-radius:3px;display:inline-block}
.dn-legend li.is-on{background:rgba(23,21,15,.05);color:#17150f}
.dn.is-focus .dn-ring{filter:saturate(.35) opacity(.5)}`,
        js: `(function(){
  var root=document.querySelector('.dn');
  root.querySelectorAll('.dn-legend li').forEach(function(li){
    li.addEventListener('click',function(){
      var on=li.classList.contains('is-on');
      root.querySelectorAll('.dn-legend li').forEach(function(o){o.classList.remove('is-on')});
      root.classList.remove('is-focus');
      if(!on){li.classList.add('is-on');root.classList.add('is-focus')}
    });
  });
})();`,
      };
    },
  },
  {
    id: 'b3-marquee',
    name: 'Logo Marquee',
    family: 'motion',
    blurb: 'An infinite logo strip that pauses on hover and reverses when you press the button.',
    tags: ['marquee', 'logos', 'infinite', 'animation'],
    height: 240,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#d8ff4a' },
      { key: 'speed', label: 'Seconds per loop', type: 'range', value: 26, min: 8, max: 60, unit: 's' },
    ],
    build(p) {
      const a = color(p.accent, '#d8ff4a');
      const speed = num(p.speed, 26, 8, 60);
      const names = ['Tailwind', 'shadcn', 'Primer', 'Polaris', 'Carbon', 'Fluent', 'Material', 'daisyUI'];
      const run = names.map((n) => `<span>${n}</span>`).join('');
      return {
        html: `<div class="mq" style="--a:${a};--t:${speed}s">
  <div class="mq-view"><div class="mq-track">${run}${run}</div></div>
  <button type="button" class="mq-btn">Reverse</button>
</div>`,
        css: `${stage(true)}
.mq{width:min(100%,420px);display:flex;flex-direction:column;align-items:center;gap:14px}
.mq-view{width:100%;overflow:hidden;mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}
.mq-track{display:flex;gap:26px;width:max-content;animation:mq-scroll var(--t) linear infinite}
.mq-track span{font:600 14px 'Instrument Sans',sans-serif;color:rgba(241,239,230,.55);white-space:nowrap;letter-spacing:-.01em}
.mq-view:hover .mq-track{animation-play-state:paused}
.mq.rev .mq-track{animation-direction:reverse}
.mq-btn{padding:6px 13px;border-radius:99px;border:1px solid rgba(255,255,255,.16);background:none;color:rgba(241,239,230,.65);font:11px 'Instrument Sans',sans-serif;cursor:pointer}
.mq-btn:hover{border-color:var(--a);color:var(--a)}
@keyframes mq-scroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}`,
        js: `(function(){
  var root=document.querySelector('.mq');
  root.querySelector('.mq-btn').addEventListener('click',function(){root.classList.toggle('rev')});
})();`,
      };
    },
  },
  {
    id: 'b3-count-up',
    name: 'Count Up Stats',
    family: 'motion',
    blurb: 'Numbers that count up once when they enter the viewport, with an easing curve.',
    tags: ['counter', 'stats', 'number', 'scroll'],
    height: 240,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#8fd8ff' }],
    build(p) {
      const a = color(p.accent, '#8fd8ff');
      return {
        html: `<div class="cu" style="--a:${a}">
  <div class="cu-row">
    <div><b data-to="206" data-suffix="">0</b><span>widgets</span></div>
    <div><b data-to="225" data-suffix="">0</b><span>kits</span></div>
    <div><b data-to="118" data-suffix="k">0</b><span>copies</span></div>
  </div>
  <button type="button" class="cu-again">Replay</button>
</div>`,
        css: `${stage(true)}
.cu{display:flex;flex-direction:column;align-items:center;gap:16px}
.cu-row{display:flex;gap:34px}
.cu-row div{text-align:center}
.cu-row b{display:block;font-size:30px;font-weight:600;letter-spacing:-.03em;color:var(--a);font-variant-numeric:tabular-nums}
.cu-row span{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:rgba(241,239,230,.45)}
.cu-again{padding:6px 14px;border-radius:99px;border:1px solid rgba(255,255,255,.16);background:none;color:rgba(241,239,230,.6);font:11px 'Instrument Sans',sans-serif;cursor:pointer}
.cu-again:hover{border-color:var(--a);color:var(--a)}`,
        js: `(function(){
  var nodes=[].slice.call(document.querySelectorAll('.cu-row b'));
  function run(){
    nodes.forEach(function(n){
      var to=Number(n.dataset.to),suffix=n.dataset.suffix||'',t0=null;
      function step(ts){
        if(!t0)t0=ts;
        var k=Math.min((ts-t0)/900,1),e=1-Math.pow(1-k,3);
        n.textContent=Math.round(to*e)+suffix;
        if(k<1)requestAnimationFrame(step);
      }
      n.textContent='0'+suffix;requestAnimationFrame(step);
    });
  }
  document.querySelector('.cu-again').addEventListener('click',run);
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){run();io.disconnect()}})},{threshold:.4});
    io.observe(document.querySelector('.cu-row'));
  }else run();
})();`,
      };
    },
  },
  {
    id: 'b3-reveal-stack',
    name: 'Reveal Stack',
    family: 'motion',
    blurb: 'Cards that rise into place one after another, restaged on demand.',
    tags: ['reveal', 'stagger', 'entrance', 'cards'],
    height: 320,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#7c3aed' }],
    build(p) {
      const a = color(p.accent, '#7c3aed');
      return {
        html: `<div class="rv" style="--a:${a}">
  <ul>
    <li style="--i:0"><b>Pick a kit</b><span>225 tokens sets, shape included</span></li>
    <li style="--i:1"><b>Compose</b><span>Blocks snap together</span></li>
    <li style="--i:2"><b>Copy</b><span>One paste, no build step</span></li>
  </ul>
  <button type="button" class="rv-btn">Replay</button>
</div>`,
        css: `${stage()}
.rv{width:min(100%,340px);display:flex;flex-direction:column;align-items:center;gap:14px}
.rv ul{list-style:none;margin:0;padding:0;display:grid;gap:8px;width:100%}
.rv li{display:flex;flex-direction:column;gap:2px;padding:13px 15px;border-radius:12px;background:#fff;border:1px solid rgba(23,21,15,.09);opacity:0;transform:translateY(14px);animation:rv-in .5s cubic-bezier(.2,.8,.2,1) forwards;animation-delay:calc(var(--i) * 110ms)}
.rv li b{font-size:12.5px}
.rv li span{font-size:11px;color:rgba(23,21,15,.5)}
.rv li::before{content:'';position:absolute}
.rv-btn{padding:6px 14px;border-radius:99px;border:1px solid rgba(23,21,15,.16);background:#fff;font:11px 'Instrument Sans',sans-serif;color:rgba(23,21,15,.6);cursor:pointer}
.rv-btn:hover{border-color:var(--a);color:var(--a)}
.rv.is-replay li{animation:none}
@keyframes rv-in{to{opacity:1;transform:none}}`,
        js: `(function(){
  var root=document.querySelector('.rv');
  root.querySelector('.rv-btn').addEventListener('click',function(){
    root.querySelectorAll('li').forEach(function(li){li.style.animation='none'});
    void root.offsetWidth;
    root.querySelectorAll('li').forEach(function(li){li.style.animation=''});
  });
})();`,
      };
    },
  },
  {
    id: 'b3-flip-counter',
    name: 'Flip Counter',
    family: 'motion',
    blurb: 'Split-flap digits that flip whenever the value changes, with a step control.',
    tags: ['counter', 'flip', 'digits', 'odometer'],
    height: 260,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#d8ff4a' }],
    build(p) {
      const a = color(p.accent, '#d8ff4a');
      return {
        html: `<div class="fc2" style="--a:${a}">
  <div class="fc2-digits" aria-live="polite">
    <span class="fc2-d">0</span><span class="fc2-d">0</span><span class="fc2-d">0</span><span class="fc2-d">0</span>
  </div>
  <div class="fc2-actions">
    <button type="button" data-step="-1">−1</button>
    <button type="button" data-step="1">+1</button>
    <button type="button" data-step="10">+10</button>
  </div>
</div>`,
        css: `${stage(true)}
.fc2{display:flex;flex-direction:column;align-items:center;gap:16px}
.fc2-digits{display:flex;gap:5px}
.fc2-d{width:34px;height:48px;border-radius:7px;background:#15151b;border:1px solid rgba(255,255,255,.1);display:grid;place-items:center;font:600 24px ui-monospace,monospace;color:var(--a);transition:transform .18s,color .18s}
.fc2-d.is-flip{transform:rotateX(90deg)}
.fc2-actions{display:flex;gap:6px}
.fc2-actions button{padding:6px 13px;border-radius:8px;border:1px solid rgba(255,255,255,.14);background:none;color:rgba(241,239,230,.7);font:600 11.5px 'Instrument Sans',sans-serif;cursor:pointer}
.fc2-actions button:hover{border-color:var(--a);color:var(--a)}`,
        js: `(function(){
  var digits=[].slice.call(document.querySelectorAll('.fc2-d')),value=0;
  function paint(){
    var s=String(value).padStart(4,'0').slice(-4);
    digits.forEach(function(d,i){if(d.textContent!==s[i]){d.classList.add('is-flip');setTimeout(function(){d.textContent=s[i];d.classList.remove('is-flip')},140)}});
  }
  document.querySelectorAll('.fc2-actions button').forEach(function(b){
    b.addEventListener('click',function(){value=Math.max(0,value+Number(b.dataset.step));paint()});
  });
  paint();
})();`,
      };
    },
  },
  {
    id: 'b3-cursor-spotlight',
    name: 'Cursor Spotlight',
    family: 'motion',
    blurb: 'A card whose highlight follows the pointer, using two CSS variables and no libraries.',
    tags: ['spotlight', 'cursor', 'hover', 'glow'],
    height: 280,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Glow', type: 'color', value: '#8fd8ff' }],
    build(p) {
      const a = color(p.accent, '#8fd8ff');
      return {
        html: `<div class="cs" style="--a:${a}">
  <article class="cs-card">
    <span class="cs-glow" aria-hidden="true"></span>
    <h3>Agent-ready</h3>
    <p>Point the pointer at this card. The highlight is one radial-gradient driven by two custom properties.</p>
    <span class="cs-tag">MCP · /mcp</span>
  </article>
</div>`,
        css: `${stage(true)}
.cs{width:min(100%,340px)}
.cs-card{position:relative;overflow:hidden;padding:22px;border-radius:16px;background:#15151b;border:1px solid rgba(255,255,255,.1)}
.cs-glow{position:absolute;inset:-1px;background:radial-gradient(220px circle at var(--mx,50%) var(--my,0%),color-mix(in srgb,var(--a) 30%,transparent),transparent 62%);opacity:0;transition:opacity .25s;pointer-events:none}
.cs-card:hover .cs-glow{opacity:1}
.cs-card h3{position:relative;margin:0 0 8px;font-size:15px}
.cs-card p{position:relative;margin:0 0 14px;font-size:12px;line-height:1.65;color:rgba(241,239,230,.55)}
.cs-tag{position:relative;font:10.5px ui-monospace,monospace;color:var(--a);border:1px solid color-mix(in srgb,var(--a) 40%,transparent);padding:3px 8px;border-radius:99px}`,
        js: `(function(){
  var card=document.querySelector('.cs-card');
  card.addEventListener('pointermove',function(e){
    var r=card.getBoundingClientRect();
    card.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');
    card.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%');
  });
})();`,
      };
    },
  },
  {
    id: 'b3-parallax-tilt',
    name: 'Parallax Tilt',
    family: 'motion',
    blurb: 'A card that tilts in 3D toward the pointer and settles back on leave.',
    tags: ['tilt', '3d', 'parallax', 'hover'],
    height: 300,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#c084fc' }],
    build(p) {
      const a = color(p.accent, '#c084fc');
      return {
        html: `<div class="pt" style="--a:${a}">
  <div class="pt-card">
    <div class="pt-face">
      <span class="pt-badge">Pro</span>
      <b>$24</b><em>/month</em>
      <ul><li>Unlimited widgets</li><li>Every kit</li><li>MCP access</li></ul>
    </div>
  </div>
</div>`,
        css: `${stage(true)}
.pt{perspective:800px}
.pt-card{width:230px;transform-style:preserve-3d;transition:transform .18s ease-out;border-radius:16px;padding:1px;background:linear-gradient(150deg,color-mix(in srgb,var(--a) 55%,transparent),rgba(255,255,255,.06))}
.pt-face{padding:20px;border-radius:15px;background:#111117;transform:translateZ(28px);text-align:center}
.pt-badge{display:inline-block;font:10px ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--a);border:1px solid color-mix(in srgb,var(--a) 40%,transparent);border-radius:99px;padding:2px 9px;margin-bottom:12px}
.pt-face b{font-size:30px;letter-spacing:-.03em}
.pt-face em{font-style:normal;font-size:11px;color:rgba(241,239,230,.4);margin-left:3px}
.pt-face ul{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:7px;text-align:left;font-size:11.5px;color:rgba(241,239,230,.6)}
.pt-face li::before{content:'✓';color:var(--a);margin-right:7px}`,
        js: `(function(){
  var card=document.querySelector('.pt-card');
  card.addEventListener('pointermove',function(e){
    var r=card.getBoundingClientRect();
    var x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    card.style.transform='rotateY('+(x*16)+'deg) rotateX('+(-y*16)+'deg)';
  });
  card.addEventListener('pointerleave',function(){card.style.transform=''});
})();`,
      };
    },
  },
  {
    id: 'b3-magnetic-button',
    name: 'Magnetic Button',
    family: 'motion',
    blurb: 'A button that leans toward the cursor and springs back when it leaves.',
    tags: ['magnetic', 'button', 'hover', 'spring'],
    height: 220,
    bg: 'dark',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#d8ff4a' }],
    build(p) {
      const a = color(p.accent, '#d8ff4a');
      return {
        html: `<div class="mb" style="--a:${a}">
  <button type="button" class="mb-btn"><span>Get the kit</span></button>
</div>`,
        css: `${stage(true)}
.mb{display:grid;place-items:center;width:260px;height:140px}
.mb-btn{position:relative;padding:13px 26px;border-radius:99px;border:1px solid var(--a);background:none;color:var(--a);font:600 13px 'Instrument Sans',sans-serif;cursor:pointer;transition:transform .28s cubic-bezier(.2,.9,.2,1.2),background .2s,color .2s}
.mb-btn span{pointer-events:none}
.mb-btn:hover{background:var(--a);color:#0b0b10}`,
        js: `(function(){
  var zone=document.querySelector('.mb'),btn=document.querySelector('.mb-btn');
  zone.addEventListener('pointermove',function(e){
    var r=btn.getBoundingClientRect();
    var dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
    btn.style.transform='translate('+(dx*.22)+'px,'+(dy*.28)+'px)';
  });
  zone.addEventListener('pointerleave',function(){btn.style.transform=''});
})();`,
      };
    },
  },
  {
    id: 'b3-scroll-progress',
    name: 'Scroll Progress',
    family: 'motion',
    blurb: 'A reading-progress bar pinned to the top of a scrollable article panel.',
    tags: ['progress', 'scroll', 'reading', 'sticky'],
    height: 300,
    bg: 'light',
    controls: [{ key: 'accent', label: 'Accent', type: 'color', value: '#b45309' }],
    build(p) {
      const a = color(p.accent, '#b45309');
      return {
        html: `<div class="sp2" style="--a:${a}">
  <div class="sp2-bar"><i></i></div>
  <div class="sp2-body">
    <h3>Reading progress</h3>
    <p>Scroll inside this panel. The bar above tracks how far you have read, and the label counts the remaining lines.</p>
    <p>It is a scroll listener on the container, not the page, so it works inside an iframe of any height.</p>
    <p>The fill uses a single transform so it never triggers layout while you scroll.</p>
    <p>Try dragging the scrollbar quickly — the bar follows without lag.</p>
    <p>End of the sample text.</p>
  </div>
</div>`,
        css: `${stage()}
.sp2{width:min(100%,340px);border-radius:14px;background:#fff;border:1px solid rgba(23,21,15,.1);overflow:hidden}
.sp2-bar{height:3px;background:rgba(23,21,15,.08)}
.sp2-bar i{display:block;height:100%;width:100%;background:var(--a);transform:scaleX(0);transform-origin:0 50%}
.sp2-body{height:180px;overflow:auto;padding:16px}
.sp2-body h3{margin:0 0 8px;font-size:14px}
.sp2-body p{margin:0 0 10px;font-size:12px;line-height:1.65;color:rgba(23,21,15,.6)}`,
        js: `(function(){
  var body=document.querySelector('.sp2-body'),fill=document.querySelector('.sp2-bar i');
  function sync(){
    var max=body.scrollHeight-body.clientHeight;
    fill.style.transform='scaleX('+(max>0?body.scrollTop/max:0)+')';
  }
  body.addEventListener('scroll',sync,{passive:true});sync();
})();`,
      };
    },
  },
];
