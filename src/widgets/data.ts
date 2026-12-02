import { escapeHtml as esc } from '../lib/doc';
import { LIB } from '../lib/deps';
import type { Widget } from '../lib/types';

type SparkRange = '7d' | '30d' | '90d';

interface SparkKpi {
  value: string;
  delta: number;
  series: number[];
}

const SPARK: Record<SparkRange, { revenue: SparkKpi; users: SparkKpi; churn: SparkKpi }> = {
  '7d': {
    revenue: { value: '$48.2k', delta: 12.4, series: [6, 7, 6.4, 8, 7.6, 9.2, 10.4] },
    users: { value: '3,914', delta: 8.1, series: [3.1, 3.4, 3.3, 3.7, 3.6, 3.9, 4.2] },
    churn: { value: '2.3%', delta: -0.6, series: [3, 2.9, 3.1, 2.8, 2.7, 2.5, 2.3] },
  },
  '30d': {
    revenue: {
      value: '$51.9k',
      delta: 21.7,
      series: [4, 4.6, 4.3, 5, 5.4, 5.1, 6, 6.4, 6.1, 7, 7.6, 8.2],
    },
    users: {
      value: '4,102',
      delta: 14.2,
      series: [2.2, 2.4, 2.3, 2.6, 2.8, 2.7, 3, 3.2, 3.1, 3.4, 3.6, 3.8],
    },
    churn: {
      value: '2.4%',
      delta: -1.1,
      series: [3.4, 3.3, 3.5, 3.2, 3.1, 3.2, 2.9, 2.8, 2.7, 2.6, 2.5, 2.4],
    },
  },
  '90d': {
    revenue: {
      value: '$58.4k',
      delta: 38.5,
      series: [2.4, 3, 2.8, 3.6, 4.1, 3.9, 4.8, 5.4, 5.1, 6.2, 7, 7.8],
    },
    users: {
      value: '4,660',
      delta: 26.9,
      series: [1.4, 1.7, 1.6, 2, 2.3, 2.2, 2.8, 3.1, 3, 3.6, 4, 4.4],
    },
    churn: {
      value: '2.1%',
      delta: -1.8,
      series: [3.9, 3.8, 3.9, 3.6, 3.4, 3.5, 3.1, 2.9, 2.7, 2.5, 2.3, 2.1],
    },
  },
};

const fmtDelta = (d: number): string => `${d >= 0 ? '+' : '−'}${Math.abs(d).toFixed(1)}%`;

const sparkAria = (name: string, k: SparkKpi, range: SparkRange): string =>
  `${name} sparkline, ${k.delta >= 0 ? 'up' : 'down'} ${Math.abs(k.delta).toFixed(
    1,
  )} percent over the last ${range}`;

export const data: Widget[] = [
  {
    id: 'dat-line',
    name: 'Gradient Line Chart',
    family: 'data',
    blurb:
      'A smooth Chart.js line chart with a gradient fill and a segmented toggle that swaps the series with a fresh animation.',
    tags: ['line chart', 'gradient fill', 'tooltip', 'chart.js', 'toggle'],
    height: 380,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#7dd3fc' },
      { key: 'title', label: 'Title', type: 'text', value: 'Active sessions' },
    ],
    deps: [LIB.chartjs],
    build(p) {
      const accent = String(p.accent);
      const title = esc(String(p.title));
      const delta = 52.7;
      return {
        html: `<div class="dtl-root">
  <div class="dtl-head">
    <div>
      <h3 class="dtl-title">${title}</h3>
      <p class="dtl-sub">Monthly active sessions, last 8 months</p>
    </div>
    <span class="dtl-chip">↑ ${delta}% YoY</span>
  </div>
  <div class="dtl-plot"><canvas id="dtl-cv" width="100" height="100" role="img" aria-label="Line chart of monthly active sessions, rising from 12 to 38"></canvas></div>
  <div class="dtl-row">
    <div class="dtl-seg" role="group" aria-label="Series">
      <button type="button" class="dtl-btn" data-series="a" aria-pressed="true">This year</button>
      <button type="button" class="dtl-btn" data-series="b" aria-pressed="false">Last year</button>
    </div>
    <span class="dtl-note">8 months</span>
  </div>
  <p class="dtl-sum" data-sum>Total 197 · peak 38 in Aug</p>
</div>`,
        css: `.dtl-root{position:relative;isolation:isolate;width:min(100%,430px);padding:16px 16px 12px;border-radius:18px;color:#f5f7fb;font-family:'Instrument Sans',system-ui,sans-serif;background:linear-gradient(168deg,#17181f,#101116);border:1px solid rgba(255,255,255,.1);box-shadow:0 24px 60px -30px rgba(0,0,0,.9)}
.dtl-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.dtl-title{margin:0;font-size:14px;font-weight:600;letter-spacing:-.01em}
.dtl-sub{margin:3px 0 0;font-size:11px;color:rgba(245,247,251,.5)}
.dtl-chip{flex:none;font:600 10px 'JetBrains Mono',monospace;color:${accent};background:${accent}1f;border:1px solid ${accent}33;padding:4px 8px;border-radius:999px;white-space:nowrap}
.dtl-plot{position:relative;height:190px;margin:10px 0 2px;min-width:0}
.dtl-plot canvas{display:block;max-width:100%}
.dtl-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px}
.dtl-seg{display:flex;gap:4px;padding:3px;border-radius:999px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)}
.dtl-btn{border:0;background:none;color:rgba(245,247,251,.62);font:600 10.5px 'Instrument Sans',sans-serif;padding:5px 10px;border-radius:999px;cursor:pointer;transition:background .2s,color .2s}
.dtl-btn[aria-pressed="true"]{background:${accent};color:#0b0b0d}
.dtl-btn:focus-visible{outline:2px solid ${accent};outline-offset:2px}
.dtl-note{font-size:10px;color:rgba(245,247,251,.38)}
.dtl-sum{margin:8px 0 0;font-size:10.5px;color:rgba(245,247,251,.48);line-height:1.4}
@media (prefers-reduced-motion:reduce){.dtl-btn{transition:none}}`,
        js:
          `(function(){
  var root=document.querySelector(".dtl-root");if(!root)return;
  var accent="` +
          accent +
          `";
  var narrow=window.innerWidth<380;
  var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var L=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug"];
  var sets={a:{label:"This year",data:[12,19,15,26,24,33,30,38]},b:{label:"Last year",data:[8,11,14,12,18,17,21,24]}};
  var cv=document.getElementById("dtl-cv");
  var ctx=cv.getContext("2d");
  var g=ctx.createLinearGradient(0,0,0,190);
  g.addColorStop(0,accent+"88");
  g.addColorStop(1,accent+"00");
  var chart=new Chart(ctx,{
    type:"line",
    data:{labels:L,datasets:[{label:sets.a.label,data:sets.a.data,borderColor:accent,backgroundColor:g,fill:true,tension:.38,borderWidth:2,pointRadius:0,pointHoverRadius:4,pointHoverBackgroundColor:accent,pointHoverBorderColor:"#0f1014",pointHoverBorderWidth:2}]},
    options:{
      responsive:true,
      maintainAspectRatio:false,
      animation:reduce?false:{duration:750,easing:"easeOutQuart"},
      interaction:{mode:"index",intersect:false},
      layout:{padding:{top:6,right:6,left:0,bottom:0}},
      plugins:{
        legend:{display:true,position:"bottom",labels:{color:"rgba(245,247,251,.72)",usePointStyle:true,pointStyle:"circle",boxWidth:6,boxHeight:6,padding:narrow?9:13,font:{size:narrow?9:11,family:"Instrument Sans, system-ui, sans-serif"}}},
        tooltip:{backgroundColor:"#15161c",titleColor:"#f5f7fb",bodyColor:"rgba(245,247,251,.82)",borderColor:"rgba(255,255,255,.14)",borderWidth:1,padding:10,cornerRadius:10,displayColors:false,titleFont:{size:11,weight:"600"},bodyFont:{size:11},callbacks:{label:function(c){return c.parsed.y+" sessions";}}}
      },
      scales:{
        x:{grid:{display:false},border:{display:false},ticks:{color:"rgba(245,247,251,.45)",font:{size:narrow?9:10},maxRotation:0}},
        y:{beginAtZero:true,grid:{color:"rgba(255,255,255,.07)"},border:{display:false},ticks:{color:"rgba(245,247,251,.4)",font:{size:narrow?9:10},maxTicksLimit:4,padding:6}}
      }
    }
  });
  function apply(k){
    var s=sets[k];
    chart.data.datasets[0].data=s.data;
    chart.data.datasets[0].label=s.label;
    chart.update();
    var total=0,peak=0,pi=0;
    for(var i=0;i<s.data.length;i++){total+=s.data[i];if(s.data[i]>peak){peak=s.data[i];pi=i;}}
    root.querySelector("[data-sum]").textContent="Total "+total+" · peak "+peak+" in "+L[pi];
    root.querySelectorAll("[data-series]").forEach(function(b){b.setAttribute("aria-pressed",b.getAttribute("data-series")===k?"true":"false");});
  }
  root.querySelectorAll("[data-series]").forEach(function(b){
    b.addEventListener("click",function(){apply(b.getAttribute("data-series"));});
  });
  apply("a");
})();`,
      };
    },
  },

  {
    id: 'dat-bar',
    name: 'Rounded Bar Chart',
    family: 'data',
    blurb:
      'A rounded, animated Chart.js bar chart with an in-card select that swaps between revenue, users and churn.',
    tags: ['bar chart', 'rounded bars', 'dataset select', 'chart.js'],
    height: 370,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#a3e635' },
      { key: 'title', label: 'Title', type: 'text', value: 'Six-month performance' },
    ],
    deps: [LIB.chartjs],
    build(p) {
      const accent = String(p.accent);
      const title = esc(String(p.title));
      return {
        html: `<div class="dtb-root">
  <div class="dtb-head">
    <div>
      <h3 class="dtb-title">${title}</h3>
      <p class="dtb-sub">Choose a metric to compare the last six months</p>
    </div>
    <div class="dtb-selwrap">
      <select class="dtb-sel" data-set aria-label="Dataset">
        <option value="revenue">Revenue</option>
        <option value="users">Users</option>
        <option value="churn">Churn</option>
      </select>
      <span class="dtb-caret" aria-hidden="true">▾</span>
    </div>
  </div>
  <div class="dtb-plot"><canvas id="dtb-cv" width="100" height="100" role="img" aria-label="Animated bar chart of monthly values, peaking at 84 in June"></canvas></div>
  <p class="dtb-sum" data-sum>Revenue · total $362k · peak $84k in Jun</p>
</div>`,
        css: `.dtb-root{position:relative;isolation:isolate;width:min(100%,430px);padding:16px 16px 12px;border-radius:18px;color:#f5f7fb;font-family:'Instrument Sans',system-ui,sans-serif;background:linear-gradient(168deg,#17181f,#101116);border:1px solid rgba(255,255,255,.1);box-shadow:0 24px 60px -30px rgba(0,0,0,.9)}
.dtb-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.dtb-title{margin:0;font-size:14px;font-weight:600;letter-spacing:-.01em}
.dtb-sub{margin:3px 0 0;font-size:11px;color:rgba(245,247,251,.5);max-width:210px}
.dtb-selwrap{position:relative;flex:none}
.dtb-sel{appearance:none;-webkit-appearance:none;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.14);color:#f5f7fb;border-radius:9px;padding:6px 24px 6px 10px;font:600 10.5px 'Instrument Sans',sans-serif;cursor:pointer}
.dtb-sel option{background:#17181f;color:#f5f7fb}
.dtb-sel:focus-visible{outline:2px solid ${accent};outline-offset:2px}
.dtb-caret{position:absolute;right:8px;top:50%;transform:translateY(-50%);pointer-events:none;font-size:9px;color:rgba(245,247,251,.55)}
.dtb-plot{position:relative;height:190px;margin:10px 0 2px;min-width:0}
.dtb-plot canvas{display:block;max-width:100%}
.dtb-sum{margin:8px 0 0;font-size:10.5px;color:rgba(245,247,251,.48);line-height:1.4}
@media (prefers-reduced-motion:reduce){.dtb-sel{transition:none}}`,
        js:
          `(function(){
  var root=document.querySelector(".dtb-root");if(!root)return;
  var accent="` +
          accent +
          `";
  var narrow=window.innerWidth<380;
  var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var L=["Jan","Feb","Mar","Apr","May","Jun"];
  var sets={
    revenue:{label:"Revenue",data:[42,55,48,70,63,84]},
    users:{label:"Users",data:[820,940,1010,1180,1120,1340]},
    churn:{label:"Churn",data:[3.1,2.8,3.4,2.6,2.9,2.2]}
  };
  var key="revenue";
  function fmt(k,v){
    if(k==="revenue")return "$"+v+"k";
    if(k==="churn")return (Math.round(v*10)/10)+"%";
    return v>=1000?(Math.round(v/100)/10)+"k":String(v);
  }
  function summary(k){
    var s=sets[k],t=0,p=0,pi=0;
    for(var i=0;i<s.data.length;i++){t+=s.data[i];if(s.data[i]>p){p=s.data[i];pi=i;}}
    return s.label+" · total "+fmt(k,t)+" · peak "+fmt(k,p)+" in "+L[pi];
  }
  var cv=document.getElementById("dtb-cv");
  var ctx=cv.getContext("2d");
  var chart=new Chart(ctx,{
    type:"bar",
    data:{labels:L,datasets:[{label:sets[key].label,data:sets[key].data,backgroundColor:accent,borderColor:accent,borderWidth:0,borderRadius:9,borderSkipped:false,barPercentage:.62,categoryPercentage:.72,hoverBackgroundColor:accent+"d0"}]},
    options:{
      responsive:true,
      maintainAspectRatio:false,
      animation:reduce?false:{duration:800,easing:"easeOutQuart"},
      interaction:{mode:"index",intersect:false},
      layout:{padding:{top:6,right:4,left:0,bottom:0}},
      plugins:{
        legend:{display:false},
        tooltip:{backgroundColor:"#15161c",titleColor:"#f5f7fb",bodyColor:"rgba(245,247,251,.82)",borderColor:"rgba(255,255,255,.14)",borderWidth:1,padding:10,cornerRadius:10,displayColors:false,titleFont:{size:11,weight:"600"},bodyFont:{size:11},callbacks:{label:function(c){return fmt(key,c.parsed.y);}}}
      },
      scales:{
        x:{grid:{display:false},border:{display:false},ticks:{color:"rgba(245,247,251,.45)",font:{size:narrow?9:10},maxRotation:0}},
        y:{beginAtZero:true,grid:{color:"rgba(255,255,255,.07)"},border:{display:false},ticks:{color:"rgba(245,247,251,.4)",font:{size:narrow?9:10},maxTicksLimit:4,padding:6,callback:function(v){return fmt(key,v);}}}
      }
    }
  });
  var sel=root.querySelector("[data-set]");
  sel.addEventListener("change",function(){
    key=sel.value;
    var s=sets[key];
    chart.data.datasets[0].data=s.data;
    chart.data.datasets[0].label=s.label;
    chart.update();
    root.querySelector("[data-sum]").textContent=summary(key);
  });
  root.querySelector("[data-sum]").textContent=summary(key);
})();`,
      };
    },
  },

  {
    id: 'dat-doughnut',
    name: 'Doughnut With Centre Total',
    family: 'data',
    blurb:
      'A 72% cutout doughnut whose centre total is drawn by a small inline Chart.js plugin, with hover offset on every slice.',
    tags: ['doughnut chart', 'inline plugin', 'cutout', 'chart.js', 'legend'],
    height: 350,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#7dd3fc' },
      { key: 'title', label: 'Title', type: 'text', value: 'Sessions by channel' },
    ],
    deps: [LIB.chartjs],
    build(p) {
      const accent = String(p.accent);
      const title = esc(String(p.title));
      return {
        html: `<div class="dtd-root">
  <div class="dtd-head">
    <h3 class="dtd-title">${title}</h3>
    <p class="dtd-sub">Share of sessions by channel</p>
  </div>
  <div class="dtd-plot"><canvas id="dtd-cv" width="100" height="100" role="img" aria-label="Doughnut chart of sessions by channel, total 100 thousand"></canvas></div>
  <p class="dtd-sum">Total 100k sessions · Direct leads with 38% · Email smallest at 6%.</p>
</div>`,
        css: `.dtd-root{position:relative;isolation:isolate;width:min(100%,400px);padding:16px 16px 12px;border-radius:18px;color:#f5f7fb;font-family:'Instrument Sans',system-ui,sans-serif;background:linear-gradient(168deg,#17181f,#101116);border:1px solid rgba(255,255,255,.1);box-shadow:0 24px 60px -30px rgba(0,0,0,.9)}
.dtd-head{display:flex;flex-direction:column;gap:3px}
.dtd-title{margin:0;font-size:14px;font-weight:600;letter-spacing:-.01em}
.dtd-sub{margin:0;font-size:11px;color:rgba(245,247,251,.5)}
.dtd-plot{position:relative;height:190px;margin:10px 0 2px;min-width:0}
.dtd-plot canvas{display:block;max-width:100%}
.dtd-sum{margin:8px 0 0;font-size:10.5px;color:rgba(245,247,251,.48);line-height:1.4}`,
        js:
          `(function(){
  var root=document.querySelector(".dtd-root");if(!root)return;
  var accent="` +
          accent +
          `";
  var narrow=window.innerWidth<380;
  var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var center={
    id:"dtdCenter",
    afterDraw:function(c){
      var meta=c.getDatasetMeta(0);
      if(!meta||!meta.data||!meta.data.length)return;
      var arc=meta.data[0],x=arc.x,y=arc.y,ctx=c.ctx;
      var total=0,d=c.data.datasets[0].data;
      for(var i=0;i<d.length;i++){total+=d[i];}
      ctx.save();
      ctx.textAlign="center";
      ctx.textBaseline="middle";
      ctx.fillStyle="#f5f7fb";
      ctx.font="600 "+(narrow?22:26)+"px 'Instrument Sans', system-ui, sans-serif";
      ctx.fillText(String(total),x,y-7);
      ctx.fillStyle="rgba(245,247,251,.5)";
      ctx.font="600 "+(narrow?8:9)+"px 'Instrument Sans', system-ui, sans-serif";
      ctx.fillText("SESSIONS (K)",x,y+13);
      ctx.restore();
    }
  };
  var cv=document.getElementById("dtd-cv");
  var ctx=cv.getContext("2d");
  new Chart(ctx,{
    type:"doughnut",
    data:{labels:["Direct","Organic","Social","Email","Referral"],datasets:[{data:[38,26,18,12,6],backgroundColor:[accent,"#a78bfa","#f472b6","#34d399","#fbbf24"],borderColor:"#12131a",borderWidth:2,spacing:2,hoverOffset:narrow?6:10}]},
    options:{
      responsive:true,
      maintainAspectRatio:false,
      cutout:"72%",
      animation:reduce?false:{animateRotate:true,animateScale:true,duration:800,easing:"easeOutQuart"},
      layout:{padding:4},
      plugins:{
        legend:{position:"bottom",labels:{color:"rgba(245,247,251,.7)",usePointStyle:true,pointStyle:"circle",boxWidth:6,boxHeight:6,padding:narrow?8:12,font:{size:narrow?9:10,family:"Instrument Sans, system-ui, sans-serif"}}},
        tooltip:{backgroundColor:"#15161c",titleColor:"#f5f7fb",bodyColor:"rgba(245,247,251,.82)",borderColor:"rgba(255,255,255,.14)",borderWidth:1,padding:10,cornerRadius:10,displayColors:false,titleFont:{size:11,weight:"600"},bodyFont:{size:11},callbacks:{label:function(c){return c.label+": "+c.parsed+"%";}}}
      }
    },
    plugins:[center]
  });
})();`,
      };
    },
  },

  {
    id: 'dat-radar',
    name: 'Radar Comparison',
    family: 'data',
    blurb:
      'A radar chart comparing two datasets across six axes, with translucent fills and a legend that keeps both profiles readable.',
    tags: ['radar chart', 'comparison', 'translucent fill', 'chart.js', 'legend'],
    height: 380,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#c084fc' },
      { key: 'title', label: 'Title', type: 'text', value: 'Studio profile' },
    ],
    deps: [LIB.chartjs],
    build(p) {
      const accent = String(p.accent);
      const title = esc(String(p.title));
      return {
        html: `<div class="dtr-root">
  <div class="dtr-head">
    <h3 class="dtr-title">${title}</h3>
    <p class="dtr-sub">Scored out of 100 against the baseline</p>
  </div>
  <div class="dtr-plot"><canvas id="dtr-cv" width="100" height="100" role="img" aria-label="Radar chart comparing studio and baseline scores across six axes"></canvas></div>
  <p class="dtr-sum">Studio leads on speed (86) and accuracy (92); baseline leads on price (90) and range (84).</p>
</div>`,
        css: `.dtr-root{position:relative;isolation:isolate;width:min(100%,400px);padding:16px 16px 12px;border-radius:18px;color:#f5f7fb;font-family:'Instrument Sans',system-ui,sans-serif;background:linear-gradient(168deg,#17181f,#101116);border:1px solid rgba(255,255,255,.1);box-shadow:0 24px 60px -30px rgba(0,0,0,.9)}
.dtr-head{display:flex;flex-direction:column;gap:3px}
.dtr-title{margin:0;font-size:14px;font-weight:600;letter-spacing:-.01em}
.dtr-sub{margin:0;font-size:11px;color:rgba(245,247,251,.5)}
.dtr-plot{position:relative;height:210px;margin:8px 0 2px;min-width:0}
.dtr-plot canvas{display:block;max-width:100%}
.dtr-sum{margin:8px 0 0;font-size:10.5px;color:rgba(245,247,251,.48);line-height:1.4}`,
        js:
          `(function(){
  var root=document.querySelector(".dtr-root");if(!root)return;
  var accent="` +
          accent +
          `";
  var narrow=window.innerWidth<380;
  var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cv=document.getElementById("dtr-cv");
  var ctx=cv.getContext("2d");
  new Chart(ctx,{
    type:"radar",
    data:{
      labels:["Speed","Power","Accuracy","Range","Comfort","Price"],
      datasets:[
        {label:"Studio",data:[86,74,92,68,80,60],borderColor:accent,backgroundColor:accent+"3d",pointBackgroundColor:accent,pointBorderColor:"#0f1014",borderWidth:2,pointRadius:narrow?1.5:2.5,fill:true},
        {label:"Baseline",data:[70,88,64,84,58,90],borderColor:"#f472b6",backgroundColor:"#f472b63d",pointBackgroundColor:"#f472b6",pointBorderColor:"#0f1014",borderWidth:2,pointRadius:narrow?1.5:2.5,fill:true}
      ]
    },
    options:{
      responsive:true,
      maintainAspectRatio:false,
      animation:reduce?false:{duration:850,easing:"easeOutQuart"},
      layout:{padding:2},
      plugins:{
        legend:{position:"bottom",labels:{color:"rgba(245,247,251,.72)",usePointStyle:true,pointStyle:"circle",boxWidth:6,boxHeight:6,padding:narrow?9:13,font:{size:narrow?9:11,family:"Instrument Sans, system-ui, sans-serif"}}},
        tooltip:{backgroundColor:"#15161c",titleColor:"#f5f7fb",bodyColor:"rgba(245,247,251,.82)",borderColor:"rgba(255,255,255,.14)",borderWidth:1,padding:10,cornerRadius:10,displayColors:false,titleFont:{size:11,weight:"600"},bodyFont:{size:11}}
      },
      scales:{
        r:{beginAtZero:true,suggestedMin:0,suggestedMax:100,angleLines:{color:"rgba(255,255,255,.08)"},grid:{color:"rgba(255,255,255,.08)"},pointLabels:{color:"rgba(245,247,251,.62)",font:{size:narrow?9:11,family:"Instrument Sans, system-ui, sans-serif"}},ticks:{display:false,stepSize:25}}
      }
    }
  });
})();`,
      };
    },
  },

  {
    id: 'dat-sparklines',
    name: 'KPI Sparkline Tiles',
    family: 'data',
    blurb:
      'Three KPI tiles, each with its own axis-free Chart.js sparkline and delta chip, all driven by one accent colour.',
    tags: ['sparkline', 'kpi tiles', 'dashboard', 'chart.js', 'delta chip'],
    height: 360,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#38bdf8' },
      {
        key: 'range',
        label: 'Range',
        type: 'select',
        value: '7d',
        options: [
          { label: 'Last 7 days', value: '7d' },
          { label: 'Last 30 days', value: '30d' },
          { label: 'Last 90 days', value: '90d' },
        ],
      },
    ],
    deps: [LIB.chartjs],
    build(p) {
      const accent = String(p.accent);
      const range: SparkRange =
        String(p.range) === '30d' ? '30d' : String(p.range) === '90d' ? '90d' : '7d';
      const view = SPARK[range];
      const series = JSON.stringify([view.revenue.series, view.users.series, view.churn.series]);
      return {
        html: `<div class="dts-root">
  <div class="dts-head">
    <h3 class="dts-title">Product pulse</h3>
    <span class="dts-range">${range.toUpperCase()}</span>
  </div>
  <div class="dts-grid">
    <div class="dts-tile">
      <div class="dts-meta"><span class="dts-k">Revenue</span><span class="dts-v">${view.revenue.value}</span><span class="dts-d ${view.revenue.delta >= 0 ? 'up' : 'down'}">${fmtDelta(view.revenue.delta)}</span></div>
      <div class="dts-spark"><canvas id="dts-c1" width="100" height="100" role="img" aria-label="${sparkAria('Revenue', view.revenue, range)}"></canvas></div>
    </div>
    <div class="dts-tile">
      <div class="dts-meta"><span class="dts-k">Users</span><span class="dts-v">${view.users.value}</span><span class="dts-d ${view.users.delta >= 0 ? 'up' : 'down'}">${fmtDelta(view.users.delta)}</span></div>
      <div class="dts-spark"><canvas id="dts-c2" width="100" height="100" role="img" aria-label="${sparkAria('Users', view.users, range)}"></canvas></div>
    </div>
    <div class="dts-tile">
      <div class="dts-meta"><span class="dts-k">Churn</span><span class="dts-v">${view.churn.value}</span><span class="dts-d ${view.churn.delta >= 0 ? 'up' : 'down'}">${fmtDelta(view.churn.delta)}</span></div>
      <div class="dts-spark"><canvas id="dts-c3" width="100" height="100" role="img" aria-label="${sparkAria('Churn', view.churn, range)}"></canvas></div>
    </div>
  </div>
  <p class="dts-sum">Revenue ${view.revenue.value} ${fmtDelta(view.revenue.delta)} · Users ${view.users.value} ${fmtDelta(view.users.delta)} · Churn ${view.churn.value} ${fmtDelta(view.churn.delta)}</p>
</div>`,
        css: `.dts-root{position:relative;isolation:isolate;width:min(100%,430px);padding:14px;border-radius:18px;color:#f5f7fb;font-family:'Instrument Sans',system-ui,sans-serif;background:linear-gradient(168deg,#17181f,#101116);border:1px solid rgba(255,255,255,.1);box-shadow:0 24px 60px -30px rgba(0,0,0,.9)}
.dts-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
.dts-title{margin:0;font-size:14px;font-weight:600;letter-spacing:-.01em}
.dts-range{font:600 10px 'JetBrains Mono',monospace;color:${accent};background:${accent}1f;border:1px solid ${accent}33;padding:3px 8px;border-radius:999px}
.dts-grid{display:grid;gap:8px;margin-top:10px}
.dts-tile{display:flex;flex-direction:column;gap:3px;padding:7px 10px 6px;border:1px solid rgba(255,255,255,.08);border-radius:12px;background:rgba(255,255,255,.03)}
.dts-meta{display:flex;align-items:baseline;gap:8px}
.dts-k{font-size:9.5px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:rgba(245,247,251,.45)}
.dts-v{font:600 15px 'JetBrains Mono',monospace;letter-spacing:-.02em}
.dts-d{margin-left:auto;font:600 10px 'JetBrains Mono',monospace;padding:2px 6px;border-radius:999px}
.dts-d.up{color:#86efac;background:#86efac1a}
.dts-d.down{color:#fca5a5;background:#fca5a51a}
.dts-spark{position:relative;height:34px;min-width:0}
.dts-spark canvas{display:block;max-width:100%}
.dts-sum{margin:8px 0 0;font-size:10px;color:rgba(245,247,251,.48);line-height:1.4}`,
        js:
          `(function(){
  var root=document.querySelector(".dts-root");if(!root)return;
  var accent="` +
          accent +
          `";
  var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ids=["dts-c1","dts-c2","dts-c3"];
  var series=` +
          series +
          `;
  for(var i=0;i<ids.length;i++){
    var cv=document.getElementById(ids[i]);
    if(!cv)continue;
    var ctx=cv.getContext("2d");
    var g=ctx.createLinearGradient(0,0,0,34);
    g.addColorStop(0,accent+"55");
    g.addColorStop(1,accent+"00");
    new Chart(ctx,{
      type:"line",
      data:{labels:series[i].map(function(_,j){return String(j);}),datasets:[{data:series[i],borderColor:accent,backgroundColor:g,fill:true,tension:.4,borderWidth:2,pointRadius:0}]},
      options:{
        responsive:true,
        maintainAspectRatio:false,
        animation:reduce?false:{duration:900,easing:"easeOutQuart"},
        layout:{padding:{top:3,bottom:2,left:1,right:1}},
        plugins:{legend:{display:false},tooltip:{enabled:false}},
        scales:{x:{display:false},y:{display:false}}
      }
    });
  }
})();`,
      };
    },
  },

  {
    id: 'dat-live',
    name: 'Streaming Line Chart',
    family: 'data',
    blurb:
      'A live Chart.js line chart that pushes a new point every 1.2 seconds and keeps a rolling 24-point window with pause and resume.',
    tags: ['streaming', 'live data', 'line chart', 'interval', 'chart.js'],
    height: 350,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#34d399' },
      { key: 'fill', label: 'Gradient fill', type: 'toggle', value: true },
    ],
    deps: [LIB.chartjs],
    build(p) {
      const accent = String(p.accent);
      const fill = p.fill === true || p.fill === 'true';
      return {
        html: `<div class="dtv-root">
  <div class="dtv-head">
    <div>
      <h3 class="dtv-title">Live throughput</h3>
      <p class="dtv-sub">Requests per second · 24-point window</p>
    </div>
    <span class="dtv-live"><i></i>LIVE</span>
  </div>
  <div class="dtv-plot"><canvas id="dtv-cv" width="100" height="100" role="img" aria-label="Streaming line chart of requests per second, updating every 1.2 seconds"></canvas></div>
  <div class="dtv-row">
    <button type="button" class="dtv-btn" data-toggle aria-pressed="false">Pause</button>
    <span class="dtv-now" data-now>— req/s</span>
  </div>
  <p class="dtv-sum" data-sum>Streaming · 24-point window</p>
</div>`,
        css: `.dtv-root{position:relative;isolation:isolate;width:min(100%,430px);padding:16px 16px 12px;border-radius:18px;color:#f5f7fb;font-family:'Instrument Sans',system-ui,sans-serif;background:linear-gradient(168deg,#17181f,#101116);border:1px solid rgba(255,255,255,.1);box-shadow:0 24px 60px -30px rgba(0,0,0,.9)}
.dtv-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.dtv-title{margin:0;font-size:14px;font-weight:600;letter-spacing:-.01em}
.dtv-sub{margin:3px 0 0;font-size:11px;color:rgba(245,247,251,.5)}
.dtv-live{flex:none;display:inline-flex;align-items:center;gap:5px;font:600 9.5px 'JetBrains Mono',monospace;letter-spacing:.1em;color:${accent};background:${accent}1a;border:1px solid ${accent}33;padding:4px 8px;border-radius:999px}
.dtv-live i{width:5px;height:5px;border-radius:50%;background:${accent};animation:dtv-pulse 1.2s ease-in-out infinite}
@keyframes dtv-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(.7)}}
.dtv-plot{position:relative;height:172px;margin:10px 0 2px;min-width:0}
.dtv-plot canvas{display:block;max-width:100%}
.dtv-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px}
.dtv-btn{border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#f5f7fb;font:600 10.5px 'Instrument Sans',sans-serif;padding:6px 12px;border-radius:999px;cursor:pointer;transition:background .2s,border-color .2s}
.dtv-btn[aria-pressed="true"]{background:${accent};border-color:transparent;color:#0b0b0d}
.dtv-btn:focus-visible{outline:2px solid ${accent};outline-offset:2px}
.dtv-now{font:600 12px 'JetBrains Mono',monospace;color:${accent}}
.dtv-root.is-paused .dtv-live i{animation:none;background:#fbbf24}
.dtv-root.is-paused .dtv-live{color:#fbbf24;background:#fbbf241a;border-color:#fbbf2433}
.dtv-sum{margin:8px 0 0;font-size:10.5px;color:rgba(245,247,251,.48);line-height:1.4}
@media (prefers-reduced-motion:reduce){.dtv-live i{animation:none}.dtv-btn{transition:none}}`,
        js:
          `(function(){
  var root=document.querySelector(".dtv-root");if(!root)return;
  var accent="` +
          accent +
          `";
  var fill=` +
          (fill ? 'true' : 'false') +
          `;
  var narrow=window.innerWidth<380;
  var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var data=[];
  for(var i=0;i<24;i++){data.push(Math.round((42+Math.sin(i/3)*12+Math.random()*10)*10)/10);}
  var labels=[];
  for(var j=0;j<24;j++){labels.push("");}
  var cv=document.getElementById("dtv-cv");
  var ctx=cv.getContext("2d");
  var g=ctx.createLinearGradient(0,0,0,172);
  g.addColorStop(0,accent+"66");
  g.addColorStop(1,accent+"00");
  var chart=new Chart(ctx,{
    type:"line",
    data:{labels:labels,datasets:[{label:"req/s",data:data,borderColor:accent,backgroundColor:g,fill:fill,tension:.35,borderWidth:2,pointRadius:0}]},
    options:{
      responsive:true,
      maintainAspectRatio:false,
      animation:reduce?false:{duration:700,easing:"easeOutQuart"},
      layout:{padding:{top:6,right:6,left:0,bottom:0}},
      plugins:{legend:{display:false},tooltip:{enabled:false}},
      scales:{
        x:{display:false},
        y:{min:0,max:100,grid:{color:"rgba(255,255,255,.07)"},border:{display:false},ticks:{color:"rgba(245,247,251,.4)",font:{size:narrow?9:10},stepSize:25,padding:6}}
      }
    }
  });
  var timer=null;
  var running=true;
  var btn=root.querySelector("[data-toggle]");
  function next(){var last=data[data.length-1];var v=last+(Math.random()*16-8);return Math.round(Math.max(18,Math.min(94,v))*10)/10;}
  function paint(){
    var sum=0;
    for(var i=0;i<data.length;i++){sum+=data[i];}
    var avg=sum/data.length;
    var now=data[data.length-1];
    root.querySelector("[data-now]").textContent=now.toFixed(1)+" req/s";
    root.querySelector("[data-sum]").textContent=(running?"Streaming":"Paused")+" · avg "+avg.toFixed(1)+" req/s · 24-point window";
  }
  function tick(){
    data.shift();
    data.push(next());
    chart.update("none");
    paint();
  }
  function start(){
    if(timer)return;
    timer=setInterval(tick,1200);
    running=true;
    root.classList.remove("is-paused");
    btn.textContent="Pause";
    btn.setAttribute("aria-pressed","false");
    paint();
  }
  function stop(){
    if(timer){clearInterval(timer);timer=null;}
    running=false;
    root.classList.add("is-paused");
    btn.textContent="Resume";
    btn.setAttribute("aria-pressed","true");
    paint();
  }
  btn.addEventListener("click",function(){if(timer){stop();}else{start();}});
  window.addEventListener("pagehide",function(){if(timer){clearInterval(timer);timer=null;}chart.destroy();});
  start();
})();`,
      };
    },
  },
];
