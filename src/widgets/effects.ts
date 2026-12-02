import { escapeHtml as esc } from '../lib/doc';
import { LIB } from '../lib/deps';
import type { Widget } from '../lib/types';

export const effects: Widget[] = [
  {
    id: 'fx-particles-hero',
    name: 'Constellation Hero',
    family: 'effects',
    blurb:
      'A tsParticles constellation links its dots to your cursor behind a serif headline and a single call to action.',
    tags: ['particles', 'constellation', 'hero', 'hover'],
    height: 400,
    bg: 'dark',
    controls: [
      { key: 'headline', label: 'Headline', type: 'text', value: 'Make it move.' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#f472b6' },
      { key: 'density', label: 'Particle density', type: 'range', value: 55, min: 20, max: 90, step: 1 },
    ],
    deps: [LIB.tsparticles],
    build(p) {
      const headline = esc(String(p.headline));
      const accent = String(p.accent);
      const density = Math.round(Number(p.density));
      return {
        html: `<div class="fxh">
  <canvas id="fxh-particles" class="fxh-canvas" aria-label="Animated particle constellation" role="img"></canvas>
  <div class="fxh-content">
    <p class="fxh-eyebrow"><span class="fxh-dot" aria-hidden="true"></span>Particle field</p>
    <h1 class="fxh-title">${headline}</h1>
    <p class="fxh-sub">Move your cursor — every dot links to your pointer and drifts back into place.</p>
    <button type="button" class="fxh-cta">Explore the effect<span aria-hidden="true">→</span></button>
  </div>
</div>`,
        css: `.fxh{position:relative;isolation:isolate;width:min(100%,720px);height:360px;border-radius:26px;overflow:hidden;background:radial-gradient(120% 130% at 72% 6%,${accent}30,rgba(13,13,17,.62) 58%,#08080b 100%);border:1px solid rgba(255,255,255,.09);font-family:'Instrument Sans',system-ui,sans-serif;color:#f6f7fb}
.fxh-canvas{position:absolute;inset:0;z-index:0;display:block;width:100%!important;height:100%!important}
.fxh-content{position:relative;z-index:1;height:100%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:12px;padding:26px 24px;pointer-events:none;background:linear-gradient(90deg,rgba(7,7,10,.92) 0%,rgba(7,7,10,.7) 46%,rgba(7,7,10,0) 86%)}
.fxh-eyebrow{display:inline-flex;align-items:center;gap:8px;margin:0;font-size:10.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:rgba(246,247,251,.55)}
.fxh-dot{width:7px;height:7px;border-radius:50%;background:${accent};box-shadow:0 0 0 4px ${accent}22,0 0 14px ${accent}}
.fxh-title{margin:0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(28px,7.4vw,50px);line-height:1.02;letter-spacing:-.02em;max-width:14ch;overflow-wrap:anywhere}
.fxh-sub{margin:0;max-width:38ch;font-size:13px;line-height:1.5;color:rgba(246,247,251,.6)}
.fxh-cta{pointer-events:auto;display:inline-flex;align-items:center;gap:9px;margin-top:4px;border:0;border-radius:999px;padding:12px 20px;font:600 13px 'Instrument Sans',sans-serif;color:#0a0a0c;background:linear-gradient(180deg,#fff,${accent});box-shadow:0 16px 34px -14px ${accent};cursor:pointer;transition:transform .25s cubic-bezier(.22,1,.36,1),box-shadow .25s}
.fxh-cta:hover{transform:translateY(-2px);box-shadow:0 22px 42px -14px ${accent}}
.fxh-cta:focus-visible{outline:2px solid #fff;outline-offset:3px}
@media (max-width:420px){
.fxh{height:340px;border-radius:20px}
.fxh-content{padding:20px 18px;gap:10px}
.fxh-sub{font-size:12px}
}
@media (prefers-reduced-motion:reduce){.fxh-cta{transition:none}}`,
        js:
          '(function(){\n' +
          '  var root=document.querySelector(".fxh");if(!root)return;\n' +
          '  var host=root.querySelector("#fxh-particles");\n' +
          '  if(!window.tsParticles||!host)return;\n' +
          '  var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;\n' +
          '  var accent=' + JSON.stringify(accent) + ';\n' +
          '  var density=' + String(density) + ';\n' +
          '  var container=null;\n' +
          '  var options={\n' +
          '    fullScreen:{enable:false},\n' +
          '    fpsLimit:60,\n' +
          '    detectRetina:true,\n' +
          '    particles:{\n' +
          '      color:{value:accent},\n' +
          '      links:{enable:true,distance:130,color:accent,opacity:0.26,width:1},\n' +
          '      move:{enable:!reduced,speed:0.55,direction:"none",outModes:{default:"bounce"}},\n' +
          '      number:{value:density},\n' +
          '      opacity:{value:{min:0.18,max:0.62},animation:{enable:!reduced,speed:0.6,sync:false}},\n' +
          '      size:{value:{min:1,max:2.4}},\n' +
          '      shadow:{enable:true,color:accent,blur:8}\n' +
          '    },\n' +
          '    interactivity:{\n' +
          '      detectsOn:"canvas",\n' +
          '      events:{onHover:{enable:true,mode:"grab"}},\n' +
          '      modes:{grab:{distance:150,links:{opacity:0.6}}}\n' +
          '    }\n' +
          '  };\n' +
          '  tsParticles.load("fxh-particles",options).then(function(c){\n' +
          '    container=c;\n' +
          '    try{\n' +
          '      var cv=c&&c.canvas&&c.canvas.element;\n' +
          '      if(cv){cv.removeAttribute("aria-hidden");cv.setAttribute("aria-label","Animated particle constellation that links to the cursor");cv.setAttribute("role","img");}\n' +
          '    }catch(e){}\n' +
          '    if(reduced&&c&&c.pause)c.pause();\n' +
          '  });\n' +
          '  window.addEventListener("pagehide",function(){\n' +
          '    if(container&&container.destroy)container.destroy();\n' +
          '  });\n' +
          '})();',
      };
    },
  },

  {
    id: 'fx-confetti',
    name: 'Confetti Button',
    family: 'effects',
    blurb:
      'A real tsParticles burst fires from the button centre in squares, circles and stars, then clears itself after three seconds.',
    tags: ['confetti', 'button', 'celebration', 'click'],
    height: 340,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#fbbf24' },
      { key: 'count', label: 'Particles per burst', type: 'range', value: 42, min: 10, max: 80, step: 1 },
    ],
    deps: [LIB.tsparticles],
    build(p) {
      const accent = String(p.accent);
      const count = Math.round(Number(p.count));
      return {
        html: `<div class="fxc">
  <canvas id="fxc-confetti" class="fxc-canvas" aria-label="Confetti burst canvas" role="img"></canvas>
  <div class="fxc-card">
    <p class="fxc-eyebrow">Party trick</p>
    <h3 class="fxc-title">Ship it.</h3>
    <p class="fxc-sub">Tap the button and confetti flies from it.</p>
    <button type="button" class="fxc-btn" data-fire>Celebrate <span aria-hidden="true">✦</span></button>
  </div>
</div>`,
        css: `.fxc{position:relative;isolation:isolate;width:min(100%,420px);height:280px;border-radius:24px;overflow:hidden;background:radial-gradient(120% 130% at 50% 0%,${accent}24,rgba(14,14,18,.62) 55%,#0a0a0d 100%);border:1px solid rgba(255,255,255,.09);font-family:'Instrument Sans',system-ui,sans-serif;color:#f6f7fb;display:grid;place-items:center}
.fxc-canvas{position:absolute;inset:0;z-index:0;display:block;width:100%!important;height:100%!important}
.fxc-card{position:relative;z-index:1;text-align:center;padding:24px 22px;max-width:320px}
.fxc-eyebrow{margin:0 0 4px;font-size:10.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:${accent}}
.fxc-title{margin:0 0 6px;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:34px;line-height:1;letter-spacing:-.01em}
.fxc-sub{margin:0 0 16px;font-size:12.5px;line-height:1.5;color:rgba(246,247,251,.6)}
.fxc-btn{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:999px;padding:12px 22px;font:600 13px 'Instrument Sans',sans-serif;color:#141008;background:linear-gradient(180deg,#fff,${accent});box-shadow:0 16px 34px -14px ${accent};cursor:pointer;transition:transform .22s cubic-bezier(.22,1,.36,1),box-shadow .22s}
.fxc-btn:hover{transform:translateY(-2px);box-shadow:0 22px 42px -14px ${accent}}
.fxc-btn:active{transform:translateY(0) scale(.98)}
.fxc-btn:focus-visible{outline:2px solid #fff;outline-offset:3px}
@media (max-width:420px){
.fxc{height:270px;border-radius:20px}
.fxc-card{padding:20px 18px}
.fxc-title{font-size:30px}
}
@media (prefers-reduced-motion:reduce){.fxc-btn{transition:none}}`,
        js:
          '(function(){\n' +
          '  var root=document.querySelector(".fxc");if(!root)return;\n' +
          '  var host=root.querySelector("#fxc-confetti");\n' +
          '  var btn=root.querySelector("[data-fire]");\n' +
          '  if(!window.tsParticles||!host||!btn)return;\n' +
          '  var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;\n' +
          '  var accent=' + JSON.stringify(accent) + ';\n' +
          '  var count=' + String(count) + ';\n' +
          '  var palette=[accent,"#ffffff","#fde68a","#a5b4fc"];\n' +
          '  var container=null;\n' +
          '  var timer=0;\n' +
          '  var options={\n' +
          '    fullScreen:{enable:false},\n' +
          '    fpsLimit:60,\n' +
          '    detectRetina:true,\n' +
          '    particles:{\n' +
          '      color:{value:palette},\n' +
          '      shape:{type:["square","circle","star"]},\n' +
          '      number:{value:0,density:{enable:false}},\n' +
          '      opacity:{value:1,animation:{enable:true,speed:1.1,startValue:"max",destroy:"min",sync:false}},\n' +
          '      size:{value:{min:3,max:7}},\n' +
          '      rotate:{value:{min:0,max:360},animation:{enable:true,speed:24,sync:false}},\n' +
          '      move:{enable:true,speed:5,direction:"none",gravity:{enable:true,acceleration:9},outModes:{default:"destroy"}},\n' +
          '      life:{count:1,duration:{sync:false,value:{min:1.2,max:2.2}}}\n' +
          '    },\n' +
          '    interactivity:{events:{onHover:{enable:false},onClick:{enable:false}}}\n' +
          '  };\n' +
          '  tsParticles.load("fxc-confetti",options).then(function(c){\n' +
          '    container=c;\n' +
          '    try{\n' +
          '      var cv=c&&c.canvas&&c.canvas.element;\n' +
          '      if(cv){cv.removeAttribute("aria-hidden");cv.setAttribute("aria-label","Confetti burst canvas");cv.setAttribute("role","img");}\n' +
          '    }catch(e){}\n' +
          '    if(reduced&&c&&c.pause)c.pause();\n' +
          '  });\n' +
          '  function burst(){\n' +
          '    if(reduced||!container||!container.particles)return;\n' +
          '    var cr=host.getBoundingClientRect();\n' +
          '    var br=btn.getBoundingClientRect();\n' +
          '    var pr=(container.retina&&container.retina.pixelRatio)||1;\n' +
          '    var x=(br.left-cr.left+br.width/2)*pr;\n' +
          '    var y=(br.top-cr.top+br.height/2)*pr;\n' +
          '    for(var i=0;i<count;i++){\n' +
          '      container.particles.push(1,{position:{x:x,y:y}},{\n' +
          '        color:{value:palette[i%palette.length]},\n' +
          '        move:{enable:true,direction:Math.random()*360,speed:{min:3,max:9},straight:true,gravity:{enable:true,acceleration:7},outModes:{default:"destroy"}},\n' +
          '        rotate:{value:Math.random()*360,animation:{enable:true,speed:(Math.random()-0.5)*90,sync:false}},\n' +
          '        size:{value:{min:3,max:8}},\n' +
          '        life:{count:1,duration:{sync:false,value:1.5+Math.random()*0.8}},\n' +
          '        opacity:{value:1,animation:{enable:false}}\n' +
          '      });\n' +
          '    }\n' +
          '    if(timer)clearTimeout(timer);\n' +
          '    timer=setTimeout(function(){if(container&&container.particles)container.particles.clear();},3000);\n' +
          '  }\n' +
          '  btn.addEventListener("click",burst);\n' +
          '  window.addEventListener("pagehide",function(){\n' +
          '    if(timer)clearTimeout(timer);\n' +
          '    if(container&&container.destroy)container.destroy();\n' +
          '  });\n' +
          '})();',
      };
    },
  },

  {
    id: 'fx-repulse-cta',
    name: 'Repulse CTA',
    family: 'effects',
    blurb:
      'Thirty-four particles sit in a ring around the button and scatter outward whenever your pointer comes near it.',
    tags: ['cta', 'repulse', 'particles', 'hover'],
    height: 380,
    bg: 'dark',
    controls: [
      { key: 'label', label: 'Button label', type: 'text', value: 'Get started' },
      { key: 'accent', label: 'Accent', type: 'color', value: '#67e8f9' },
    ],
    deps: [LIB.tsparticles],
    build(p) {
      const label = esc(String(p.label));
      const accent = String(p.accent);
      return {
        html: `<div class="fxr">
  <canvas id="fxr-repulse" class="fxr-canvas" aria-label="Particle cluster that scatters away from the cursor" role="img"></canvas>
  <div class="fxr-card">
    <p class="fxr-eyebrow">Magnetic</p>
    <h3 class="fxr-title">Pull them in.</h3>
    <p class="fxr-sub">Hover the button — the cluster scatters, then settles back.</p>
    <button type="button" class="fxr-btn" data-cta>${label}<span aria-hidden="true">→</span></button>
  </div>
</div>`,
        css: `.fxr{position:relative;isolation:isolate;width:min(100%,460px);height:330px;border-radius:24px;overflow:hidden;background:radial-gradient(120% 130% at 50% 100%,${accent}26,rgba(12,14,18,.68) 58%,#08090c 100%);border:1px solid rgba(255,255,255,.09);font-family:'Instrument Sans',system-ui,sans-serif;color:#f6f7fb;display:grid;place-items:center}
.fxr-canvas{position:absolute;inset:0;z-index:0;display:block;width:100%!important;height:100%!important}
.fxr-card{position:relative;z-index:1;text-align:center;padding:26px 24px;border-radius:20px;background:linear-gradient(160deg,rgba(9,11,16,.46),rgba(9,11,16,.16));border:1px solid rgba(255,255,255,.12);box-shadow:0 24px 60px -30px #000;max-width:300px}
.fxr-eyebrow{margin:0 0 6px;font-size:10.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:${accent}}
.fxr-title{margin:0 0 6px;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:30px;line-height:1.02;letter-spacing:-.01em}
.fxr-sub{margin:0 0 18px;font-size:12.5px;line-height:1.5;color:rgba(246,247,251,.6)}
.fxr-btn{display:inline-flex;align-items:center;gap:9px;border:0;border-radius:999px;padding:12px 22px;font:600 13px 'Instrument Sans',sans-serif;color:#05141a;background:linear-gradient(180deg,#fff,${accent});box-shadow:0 16px 34px -14px ${accent};cursor:pointer;transition:transform .22s cubic-bezier(.22,1,.36,1),box-shadow .22s}
.fxr-btn:hover{transform:translateY(-2px);box-shadow:0 22px 44px -14px ${accent}}
.fxr-btn:active{transform:translateY(0) scale(.98)}
.fxr-btn:focus-visible{outline:2px solid #fff;outline-offset:3px}
@media (max-width:420px){
.fxr{height:310px;border-radius:20px}
.fxr-card{padding:22px 18px;max-width:270px}
.fxr-title{font-size:26px}
}
@media (prefers-reduced-motion:reduce){.fxr-btn{transition:none}}`,
        js:
          '(function(){\n' +
          '  var root=document.querySelector(".fxr");if(!root)return;\n' +
          '  var host=root.querySelector("#fxr-repulse");\n' +
          '  var btn=root.querySelector("[data-cta]");\n' +
          '  if(!window.tsParticles||!host||!btn)return;\n' +
          '  var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;\n' +
          '  var accent=' + JSON.stringify(accent) + ';\n' +
          '  var cr=host.getBoundingClientRect();\n' +
          '  var br=btn.getBoundingClientRect();\n' +
          '  var w=Math.max(cr.width,1),h=Math.max(cr.height,1);\n' +
          '  var cx=(br.left-cr.left+br.width/2)/w*100;\n' +
          '  var cy=(br.top-cr.top+br.height/2)/h*100;\n' +
          '  var manual=[];\n' +
          '  for(var i=0;i<34;i++){\n' +
          '    var a=(Math.PI*2*i)/34;\n' +
          '    var r=24+((i*29)%36);\n' +
          '    manual.push({position:{x:cx+Math.cos(a)*r/w*100,y:cy+Math.sin(a)*r/h*100}});\n' +
          '  }\n' +
          '  var container=null;\n' +
          '  var options={\n' +
          '    fullScreen:{enable:false},\n' +
          '    fpsLimit:60,\n' +
          '    detectRetina:true,\n' +
          '    manualParticles:manual,\n' +
          '    particles:{\n' +
          '      color:{value:accent},\n' +
          '      links:{enable:true,distance:62,color:accent,opacity:0.22,width:1},\n' +
          '      move:{enable:!reduced,speed:0.25,direction:"none",outModes:{default:"bounce"}},\n' +
          '      number:{value:0,density:{enable:false}},\n' +
          '      opacity:{value:{min:0.35,max:0.9}},\n' +
          '      size:{value:{min:1.4,max:3.2}}\n' +
          '    },\n' +
          '    interactivity:{\n' +
          '      detectsOn:"window",\n' +
          '      events:{onHover:{enable:!reduced,mode:"repulse"}},\n' +
          '      modes:{repulse:{distance:120,duration:0.5,speed:0.9,factor:90,maxSpeed:6}}\n' +
          '    }\n' +
          '  };\n' +
          '  tsParticles.load("fxr-repulse",options).then(function(c){\n' +
          '    container=c;\n' +
          '    try{\n' +
          '      var cv=c&&c.canvas&&c.canvas.element;\n' +
          '      if(cv){cv.removeAttribute("aria-hidden");cv.setAttribute("aria-label","Particle cluster that scatters away from the cursor");cv.setAttribute("role","img");}\n' +
          '    }catch(e){}\n' +
          '    if(reduced&&c&&c.pause)c.pause();\n' +
          '  });\n' +
          '  window.addEventListener("pagehide",function(){\n' +
          '    if(container&&container.destroy)container.destroy();\n' +
          '  });\n' +
          '})();',
      };
    },
  },

  {
    id: 'fx-three-orb',
    name: 'Wireframe Orb',
    family: 'effects',
    blurb:
      'A three.js icosahedron renders as accent-coloured wireframe edges, turning slowly with a soft parallax toward your pointer.',
    tags: ['three.js', 'webgl', 'icosahedron', 'parallax'],
    height: 360,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#f472b6' },
      { key: 'speed', label: 'Rotation speed', type: 'range', value: 0.8, min: 0.2, max: 2, step: 0.1 },
    ],
    deps: [LIB.three],
    build(p) {
      const accent = String(p.accent);
      const speed = Number(p.speed);
      return {
        html: `<div class="fxo">
  <canvas class="fxo-canvas" aria-label="Wireframe icosahedron rendered with three.js" role="img"></canvas>
  <p class="fxo-fallback" hidden>WebGL is unavailable in this browser.</p>
  <div class="fxo-content"><span class="fxo-tag">three.js · WebGL</span></div>
</div>`,
        css: `.fxo{position:relative;isolation:isolate;width:min(100%,520px);height:310px;border-radius:26px;overflow:hidden;background:radial-gradient(120% 130% at 50% 18%,${accent}22,rgba(12,12,16,.55) 55%,#07070a 100%);border:1px solid rgba(255,255,255,.08);font-family:'Instrument Sans',system-ui,sans-serif;color:#f6f7fb}
.fxo-canvas{position:absolute;inset:0;z-index:0;display:block;width:100%;height:100%}
.fxo-fallback{position:absolute;inset:0;z-index:2;display:grid;place-items:center;margin:0;padding:24px;text-align:center;font-size:12px;line-height:1.5;color:rgba(246,247,251,.62)}
.fxo-fallback[hidden]{display:none}
.fxo-content{position:relative;z-index:1;height:100%;display:flex;align-items:flex-end;padding:16px;pointer-events:none}
.fxo-tag{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.04em;color:rgba(246,247,251,.62);background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.1)}
@media (max-width:420px){.fxo{height:290px;border-radius:20px}}
@media (prefers-reduced-motion:reduce){.fxo-tag{transition:none}}`,
        js:
          '(function(){\n' +
          '  var root=document.querySelector(".fxo");if(!root)return;\n' +
          '  var canvas=root.querySelector("canvas");\n' +
          '  var fb=root.querySelector(".fxo-fallback");\n' +
          '  var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;\n' +
          '  function fail(msg){\n' +
          '    if(fb){fb.textContent=msg;fb.hidden=false;}\n' +
          '    if(canvas)canvas.style.display="none";\n' +
          '  }\n' +
          '  if(!window.THREE){fail("WebGL is unavailable in this browser.");return;}\n' +
          '  var accent=' + JSON.stringify(accent) + ';\n' +
          '  var speed=' + String(speed) + ';\n' +
          '  var renderer;\n' +
          '  try{\n' +
          '    renderer=new THREE.WebGLRenderer({canvas:canvas,alpha:true,antialias:true});\n' +
          '  }catch(err){\n' +
          '    fail("WebGL is unavailable in this browser.");\n' +
          '    return;\n' +
          '  }\n' +
          '  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));\n' +
          '  var scene=new THREE.Scene();\n' +
          '  var camera=new THREE.PerspectiveCamera(45,1,0.1,100);\n' +
          '  camera.position.set(0,0,4.2);\n' +
          '  var geo=new THREE.IcosahedronGeometry(1.35,1);\n' +
          '  var mat=new THREE.MeshBasicMaterial({color:accent,wireframe:true,transparent:true,opacity:0.9});\n' +
          '  var mesh=new THREE.Mesh(geo,mat);\n' +
          '  scene.add(mesh);\n' +
          '  var coreGeo=new THREE.IcosahedronGeometry(1.28,0);\n' +
          '  var coreMat=new THREE.MeshBasicMaterial({color:accent,wireframe:true,transparent:true,opacity:0.22});\n' +
          '  var core=new THREE.Mesh(coreGeo,coreMat);\n' +
          '  scene.add(core);\n' +
          '  var raf=0,dead=false,start=0,tx=0,ty=0,rx=0,ry=0;\n' +
          '  function size(){\n' +
          '    var w=root.clientWidth||1,h=root.clientHeight||1;\n' +
          '    renderer.setSize(w,h,false);\n' +
          '    camera.aspect=w/h;\n' +
          '    camera.updateProjectionMatrix();\n' +
          '    if(reduced)renderer.render(scene,camera);\n' +
          '  }\n' +
          '  function move(e){\n' +
          '    var r=root.getBoundingClientRect();\n' +
          '    tx=((e.clientX-r.left)/Math.max(r.width,1)-0.5)*0.7;\n' +
          '    ty=((e.clientY-r.top)/Math.max(r.height,1)-0.5)*0.5;\n' +
          '  }\n' +
          '  function frame(now){\n' +
          '    if(dead)return;\n' +
          '    if(!start)start=now;\n' +
          '    var t=(now-start)/1000;\n' +
          '    rx+=(ty-rx)*0.06;\n' +
          '    ry+=(tx-ry)*0.06;\n' +
          '    mesh.rotation.y=t*speed*0.45+ry;\n' +
          '    mesh.rotation.x=0.22+Math.sin(t*0.4)*0.08+rx;\n' +
          '    core.rotation.y=-mesh.rotation.y*0.6;\n' +
          '    core.rotation.x=mesh.rotation.x*0.5;\n' +
          '    renderer.render(scene,camera);\n' +
          '    raf=requestAnimationFrame(frame);\n' +
          '  }\n' +
          '  function onResize(){size();}\n' +
          '  size();\n' +
          '  if(reduced){\n' +
          '    renderer.render(scene,camera);\n' +
          '  }else{\n' +
          '    root.addEventListener("pointermove",move);\n' +
          '    start=performance.now();\n' +
          '    raf=requestAnimationFrame(frame);\n' +
          '  }\n' +
          '  window.addEventListener("resize",onResize);\n' +
          '  window.addEventListener("pagehide",function(){\n' +
          '    dead=true;\n' +
          '    if(raf)cancelAnimationFrame(raf);\n' +
          '    window.removeEventListener("resize",onResize);\n' +
          '    root.removeEventListener("pointermove",move);\n' +
          '    renderer.dispose();\n' +
          '    geo.dispose();mat.dispose();coreGeo.dispose();coreMat.dispose();\n' +
          '  });\n' +
          '})();',
      };
    },
  },

  {
    id: 'fx-three-stars',
    name: 'Drifting Starfield',
    family: 'effects',
    blurb:
      'Fifteen hundred three.js points stream toward the camera with a gentle parallax and freeze in place while you hover.',
    tags: ['three.js', 'webgl', 'starfield', 'parallax'],
    height: 340,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#a5f3fc' },
      { key: 'speed', label: 'Drift speed', type: 'range', value: 1, min: 0.2, max: 2.5, step: 0.1 },
    ],
    deps: [LIB.three],
    build(p) {
      const accent = String(p.accent);
      const speed = Number(p.speed);
      return {
        html: `<div class="fxs">
  <canvas class="fxs-canvas" aria-label="Three.js starfield drifting toward the camera" role="img"></canvas>
  <p class="fxs-fallback" hidden>WebGL is unavailable in this browser.</p>
  <div class="fxs-content"><span class="fxs-tag">1,500 stars · hover to pause</span></div>
</div>`,
        css: `.fxs{position:relative;isolation:isolate;width:min(100%,640px);height:300px;border-radius:26px;overflow:hidden;background:radial-gradient(130% 130% at 50% 50%,${accent}18,rgba(9,10,14,.7) 55%,#05060a 100%);border:1px solid rgba(255,255,255,.08);font-family:'Instrument Sans',system-ui,sans-serif;color:#f6f7fb}
.fxs-canvas{position:absolute;inset:0;z-index:0;display:block;width:100%;height:100%}
.fxs-fallback{position:absolute;inset:0;z-index:2;display:grid;place-items:center;margin:0;padding:24px;text-align:center;font-size:12px;line-height:1.5;color:rgba(246,247,251,.62)}
.fxs-fallback[hidden]{display:none}
.fxs-content{position:relative;z-index:1;height:100%;display:flex;align-items:flex-end;padding:16px;pointer-events:none}
.fxs-tag{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.04em;color:rgba(246,247,251,.62);background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.1)}
@media (max-width:420px){.fxs{height:280px;border-radius:20px}}
@media (prefers-reduced-motion:reduce){.fxs-tag{transition:none}}`,
        js:
          '(function(){\n' +
          '  var root=document.querySelector(".fxs");if(!root)return;\n' +
          '  var canvas=root.querySelector("canvas");\n' +
          '  var fb=root.querySelector(".fxs-fallback");\n' +
          '  var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;\n' +
          '  function fail(msg){\n' +
          '    if(fb){fb.textContent=msg;fb.hidden=false;}\n' +
          '    if(canvas)canvas.style.display="none";\n' +
          '  }\n' +
          '  if(!window.THREE){fail("WebGL is unavailable in this browser.");return;}\n' +
          '  var accent=' + JSON.stringify(accent) + ';\n' +
          '  var speed=' + String(speed) + ';\n' +
          '  var renderer;\n' +
          '  try{\n' +
          '    renderer=new THREE.WebGLRenderer({canvas:canvas,alpha:true,antialias:true});\n' +
          '  }catch(err){\n' +
          '    fail("WebGL is unavailable in this browser.");\n' +
          '    return;\n' +
          '  }\n' +
          '  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));\n' +
          '  var scene=new THREE.Scene();\n' +
          '  var camera=new THREE.PerspectiveCamera(60,1,0.1,200);\n' +
          '  camera.position.z=8;\n' +
          '  var count=1500;\n' +
          '  var positions=new Float32Array(count*3);\n' +
          '  for(var i=0;i<count;i++){\n' +
          '    var depth=Math.random()*70;\n' +
          '    var spread=3.6+depth*0.5;\n' +
          '    positions[i*3]=(Math.random()-0.5)*spread*2;\n' +
          '    positions[i*3+1]=(Math.random()-0.5)*spread*1.4;\n' +
          '    positions[i*3+2]=-depth;\n' +
          '  }\n' +
          '  var geo=new THREE.BufferGeometry();\n' +
          '  geo.setAttribute("position",new THREE.BufferAttribute(positions,3));\n' +
          '  var mat=new THREE.PointsMaterial({color:accent,size:0.085,sizeAttenuation:true,transparent:true,opacity:0.9,depthWrite:false});\n' +
          '  var points=new THREE.Points(geo,mat);\n' +
          '  scene.add(points);\n' +
          '  var raf=0,dead=false,paused=false,tx=0,ty=0,last=0;\n' +
          '  function size(){\n' +
          '    var w=root.clientWidth||1,h=root.clientHeight||1;\n' +
          '    renderer.setSize(w,h,false);\n' +
          '    camera.aspect=w/h;\n' +
          '    camera.updateProjectionMatrix();\n' +
          '    if(reduced)renderer.render(scene,camera);\n' +
          '  }\n' +
          '  function move(e){\n' +
          '    var r=root.getBoundingClientRect();\n' +
          '    tx=((e.clientX-r.left)/Math.max(r.width,1)-0.5)*1.4;\n' +
          '    ty=((e.clientY-r.top)/Math.max(r.height,1)-0.5)*1.0;\n' +
          '  }\n' +
          '  function frame(now){\n' +
          '    if(dead)return;\n' +
          '    var dt=last?Math.min((now-last)/1000,0.05):0.016;\n' +
          '    last=now;\n' +
          '    if(!paused){\n' +
          '      var arr=geo.attributes.position.array;\n' +
          '      for(var i=2;i<arr.length;i+=3){\n' +
          '        arr[i]+=speed*dt*7;\n' +
          '        if(arr[i]>6)arr[i]=-70;\n' +
          '      }\n' +
          '      geo.attributes.position.needsUpdate=true;\n' +
          '      camera.position.x+=(tx-camera.position.x)*0.05;\n' +
          '      camera.position.y+=(-ty-camera.position.y)*0.05;\n' +
          '      camera.lookAt(0,0,0);\n' +
          '    }\n' +
          '    renderer.render(scene,camera);\n' +
          '    raf=requestAnimationFrame(frame);\n' +
          '  }\n' +
          '  function pause(){paused=true;}\n' +
          '  function resume(){paused=false;last=0;}\n' +
          '  size();\n' +
          '  if(reduced){\n' +
          '    renderer.render(scene,camera);\n' +
          '  }else{\n' +
          '    root.addEventListener("pointermove",move);\n' +
          '    root.addEventListener("pointerenter",pause);\n' +
          '    root.addEventListener("pointerleave",resume);\n' +
          '    raf=requestAnimationFrame(frame);\n' +
          '  }\n' +
          '  window.addEventListener("resize",size);\n' +
          '  window.addEventListener("pagehide",function(){\n' +
          '    dead=true;\n' +
          '    if(raf)cancelAnimationFrame(raf);\n' +
          '    window.removeEventListener("resize",size);\n' +
          '    root.removeEventListener("pointermove",move);\n' +
          '    root.removeEventListener("pointerenter",pause);\n' +
          '    root.removeEventListener("pointerleave",resume);\n' +
          '    renderer.dispose();\n' +
          '    geo.dispose();mat.dispose();\n' +
          '  });\n' +
          '})();',
      };
    },
  },

  {
    id: 'fx-three-wave',
    name: 'Sine Wave Mesh',
    family: 'effects',
    blurb:
      'A three.js plane moves its own vertices through two summed sine waves and draws the result as an accent wireframe from a low camera angle.',
    tags: ['three.js', 'webgl', 'wave', 'wireframe'],
    height: 360,
    bg: 'dark',
    controls: [
      { key: 'accent', label: 'Accent', type: 'color', value: '#86efac' },
      { key: 'amplitude', label: 'Wave amplitude', type: 'range', value: 0.3, min: 0.05, max: 0.7, step: 0.01 },
    ],
    deps: [LIB.three],
    build(p) {
      const accent = String(p.accent);
      const amplitude = Number(p.amplitude);
      return {
        html: `<div class="fxw">
  <canvas class="fxw-canvas" aria-label="Three.js wireframe plane animated with sine waves" role="img"></canvas>
  <p class="fxw-fallback" hidden>WebGL is unavailable in this browser.</p>
  <div class="fxw-content"><span class="fxw-tag">sine mesh · wireframe</span></div>
</div>`,
        css: `.fxw{position:relative;isolation:isolate;width:min(100%,560px);height:310px;border-radius:26px;overflow:hidden;background:radial-gradient(130% 120% at 50% 0%,${accent}20,rgba(10,12,12,.66) 55%,#060808 100%);border:1px solid rgba(255,255,255,.08);font-family:'Instrument Sans',system-ui,sans-serif;color:#f6f7fb}
.fxw-canvas{position:absolute;inset:0;z-index:0;display:block;width:100%;height:100%}
.fxw-fallback{position:absolute;inset:0;z-index:2;display:grid;place-items:center;margin:0;padding:24px;text-align:center;font-size:12px;line-height:1.5;color:rgba(246,247,251,.62)}
.fxw-fallback[hidden]{display:none}
.fxw-content{position:relative;z-index:1;height:100%;display:flex;align-items:flex-end;padding:16px;pointer-events:none}
.fxw-tag{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.04em;color:rgba(246,247,251,.72);background:rgba(2,6,4,.62);border:1px solid rgba(255,255,255,.12)}
@media (max-width:420px){.fxw{height:290px;border-radius:20px}}
@media (prefers-reduced-motion:reduce){.fxw-tag{transition:none}}`,
        js:
          '(function(){\n' +
          '  var root=document.querySelector(".fxw");if(!root)return;\n' +
          '  var canvas=root.querySelector("canvas");\n' +
          '  var fb=root.querySelector(".fxw-fallback");\n' +
          '  var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;\n' +
          '  function fail(msg){\n' +
          '    if(fb){fb.textContent=msg;fb.hidden=false;}\n' +
          '    if(canvas)canvas.style.display="none";\n' +
          '  }\n' +
          '  if(!window.THREE){fail("WebGL is unavailable in this browser.");return;}\n' +
          '  var accent=' + JSON.stringify(accent) + ';\n' +
          '  var amplitude=' + String(amplitude) + ';\n' +
          '  var renderer;\n' +
          '  try{\n' +
          '    renderer=new THREE.WebGLRenderer({canvas:canvas,alpha:true,antialias:true});\n' +
          '  }catch(err){\n' +
          '    fail("WebGL is unavailable in this browser.");\n' +
          '    return;\n' +
          '  }\n' +
          '  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));\n' +
          '  var scene=new THREE.Scene();\n' +
          '  var camera=new THREE.PerspectiveCamera(48,1,0.1,100);\n' +
          '  camera.position.set(0,3.2,6.2);\n' +
          '  camera.lookAt(0,-0.25,0);\n' +
          '  var geo=new THREE.PlaneGeometry(4,4,36,36);\n' +
          '  var mat=new THREE.MeshBasicMaterial({color:accent,wireframe:true,transparent:true,opacity:0.75});\n' +
          '  var mesh=new THREE.Mesh(geo,mat);\n' +
          '  mesh.rotation.x=-1.34;\n' +
          '  mesh.position.y=-0.55;\n' +
          '  scene.add(mesh);\n' +
          '  var base=geo.attributes.position.array.slice(0);\n' +
          '  var raf=0,dead=false,start=0;\n' +
          '  function size(){\n' +
          '    var w=root.clientWidth||1,h=root.clientHeight||1;\n' +
          '    renderer.setSize(w,h,false);\n' +
          '    camera.aspect=w/h;\n' +
          '    camera.updateProjectionMatrix();\n' +
          '    if(reduced)renderer.render(scene,camera);\n' +
          '  }\n' +
          '  function wave(t){\n' +
          '    var arr=geo.attributes.position.array;\n' +
          '    for(var i=0;i<arr.length;i+=3){\n' +
          '      var x=base[i],y=base[i+1];\n' +
          '      var d=Math.sqrt(x*x+y*y);\n' +
          '      arr[i+2]=Math.sin(d*1.9-t*1.6)*amplitude*1.5+Math.sin(x*1.5+t*0.9)*amplitude*0.55;\n' +
          '    }\n' +
          '    geo.attributes.position.needsUpdate=true;\n' +
          '  }\n' +
          '  function frame(now){\n' +
          '    if(dead)return;\n' +
          '    if(!start)start=now;\n' +
          '    wave((now-start)/1000);\n' +
          '    renderer.render(scene,camera);\n' +
          '    raf=requestAnimationFrame(frame);\n' +
          '  }\n' +
          '  wave(0);\n' +
          '  size();\n' +
          '  if(reduced){\n' +
          '    renderer.render(scene,camera);\n' +
          '  }else{\n' +
          '    raf=requestAnimationFrame(frame);\n' +
          '  }\n' +
          '  window.addEventListener("resize",size);\n' +
          '  window.addEventListener("pagehide",function(){\n' +
          '    dead=true;\n' +
          '    if(raf)cancelAnimationFrame(raf);\n' +
          '    window.removeEventListener("resize",size);\n' +
          '    renderer.dispose();\n' +
          '    geo.dispose();mat.dispose();\n' +
          '  });\n' +
          '})();',
      };
    },
  },
];
