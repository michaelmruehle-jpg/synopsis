(()=>{const reduced=matchMedia("(prefers-reduced-motion: reduce)");const ns="http://www.w3.org/2000/svg";function orbit(host){if(!host)return;const svg=document.createElementNS(ns,"svg");svg.setAttribute("class","editorial-orbit");svg.setAttribute("viewBox","0 0 1000 600");svg.setAttribute("preserveAspectRatio","none");svg.setAttribute("aria-hidden","true");const a="M500 25 C790 25 975 100 975 300 C975 500 780 575 500 575 C220 575 25 500 25 300 C25 100 210 25 500 25 Z",b="M500 35 C800 35 970 130 970 300 C970 470 760 565 500 565 C230 565 30 480 30 300 C30 120 230 35 500 35 Z";for(const glint of [false,true]){const p=document.createElementNS(ns,"path");p.setAttribute("d",a);p.setAttribute("pathLength","100");if(glint)p.setAttribute("class","orbit-glint");if(!reduced.matches){const anim=document.createElementNS(ns,"animate");anim.setAttribute("attributeName","d");anim.setAttribute("values",a+";"+b+";"+a);anim.setAttribute("dur","16s");anim.setAttribute("repeatCount","indefinite");p.append(anim);}svg.append(p);}host.prepend(svg);}
function init(){function ensureOrbits(){for(const host of document.querySelectorAll("#skillLandscape,.haarfrei-composition"))if(!host.querySelector(":scope > .editorial-orbit"))orbit(host);}ensureOrbits();new MutationObserver(ensureOrbits).observe(document.querySelector("main")||document.body,{childList:true,subtree:true});orbit(document.querySelector(".book-award-feature"));if(!("IntersectionObserver" in window))return;
const selector=".skill-orb,.work-piece,.video-reference,.book-piece";
const eligibleSelector=".work-constellation > .work-piece:not(.cutout,.journal-feature,.medx-brochure,.award-piece,.fabry-feature,.heart-feature,.lipoid-feature)";
const eligible=el=>el.matches(eligibleSelector)&&!!el.querySelector(":scope > .work-frame");
const shapes=[
  ["42% 48% 39% 46% / 42% 35% 45% 40%","47% 42% 48% 38% / 39% 48% 40% 49%"],
  ["34% 39% 31% 43% / 37% 30% 43% 35%","42% 35% 39% 32% / 31% 42% 33% 44%"],
  ["39% 35% 45% 38% / 33% 42% 36% 43%","34% 44% 34% 46% / 45% 32% 46% 34%"],
  ["36% 46% 40% 32% / 43% 33% 40% 39%","44% 37% 33% 45% / 35% 45% 33% 43%"]
];
const seen=new WeakSet();
function configure(el,i){
  if(el.matches(".skill-orb")){
    // Keep the central E-Learning bubble's existing pop; the others approach from their own side.
    const x=(parseFloat(el.style.getPropertyValue("--x"))-49)||0;
    const y=(parseFloat(el.style.getPropertyValue("--y"))-47)||0;
    if(Math.hypot(x,y)>8){
      el.classList.add("skill-inflow");
      el.style.setProperty("--inflow-x",Math.max(-76,Math.min(76,x*2.7))+"px");
      el.style.setProperty("--inflow-y",Math.max(-70,Math.min(70,y*2.1))+"px");
      el.style.setProperty("--inflow-time",(.69+(i%4)*.085)+"s");
      el.style.setProperty("--inflow-delay",(.025+(i%3)*.035)+"s");
      el.style.setProperty("--inflow-scale",i%2?1.09:1.04);
    }
    return;
  }
  // The four corners of the first science grid (eight works); the middle four and Fabry stay unchanged.
  if(el.matches("#scienceGallery > .work-constellation > .work-piece")){
    const idx=[...el.parentElement.children].indexOf(el);
    const vector={0:[-58,-28],3:[58,-28],4:[-58,28],7:[58,28]}[idx];
    if(vector){
      el.classList.add("science-inflow");
      el.style.setProperty("--inflow-x",vector[0]+"px");
      el.style.setProperty("--inflow-y",vector[1]+"px");
      el.style.setProperty("--inflow-time",(.69+idx*.018)+"s");
      el.style.setProperty("--inflow-scale",idx%2?1.09:1.04);
    }
  }
  const times=[.46,.65,.53,.74,.43,.59],delays=[0,.075,.025,.11,.015,.055];
  const phase=i%times.length;
  el.style.setProperty("--gallery-reveal-time",times[phase]+"s");
  el.style.setProperty("--gallery-reveal-delay",delays[phase]+"s");
  el.style.setProperty("--gallery-caption-delay",Math.min(.15,delays[phase]+.045)+"s");
  if(i%3===1)el.style.setProperty("--gallery-reveal-ease","cubic-bezier(.16,.76,.32,1.48)");
  el.dataset.galleryDecodeTime=String(270+(i*73)%220);
  if(!eligible(el))return;
  const siblings=[...el.parentElement.children].filter(eligible),idx=siblings.indexOf(el);
  const shape=shapes[idx%shapes.length];
  el.classList.add("gallery-rounded");
  el.style.setProperty("--gallery-shape-a",shape[0]);el.style.setProperty("--gallery-shape-b",shape[1]);
  el.style.setProperty("--gallery-rest-scale",[.975,.95,1,.985][idx%4]);
  if(idx%3===1){
    el.classList.add("gallery-pulse");
    el.style.setProperty("--gallery-pulse-time",(12+idx%5*1.6)+"s");
    el.style.setProperty("--gallery-pulse-phase",(-idx*1.7%11)+"s");
  }
}
const io=new IntersectionObserver(entries=>{
  for(const e of entries){
    const show=e.isIntersecting;
    // Once an inflow has settled, do not move its observed hit area again offscreen.
    if(show&&e.target.matches(".skill-inflow,.science-inflow"))e.target.classList.add("inflow-seen");
    e.target.classList.toggle("editorial-pending",!show&&!reduced.matches&&!e.target.classList.contains("inflow-seen"));
    if(e.target.classList.contains("gallery-pulse"))e.target.classList.toggle("gallery-in-view",show);
  }
},{rootMargin:"0px",threshold:0});
function scan(){
  document.querySelectorAll(selector).forEach((el,i)=>{
    if(seen.has(el))return;seen.add(el);configure(el,i);
    const r=el.getBoundingClientRect();const visible=r.height>0&&r.top<innerHeight&&r.bottom>0;
    if(visible&&el.matches(".skill-inflow,.science-inflow"))el.classList.add("inflow-seen");
    el.classList.toggle("editorial-pending",!visible&&!reduced.matches);
    if(el.classList.contains("gallery-pulse"))el.classList.toggle("gallery-in-view",visible);
    io.observe(el);
  });
}
document.documentElement.classList.toggle("editorial-reveal",!reduced.matches);scan();
let scanQueued=false;new MutationObserver(records=>{
  if(scanQueued||!records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches?.(selector)||n.querySelector?.(selector)))))return;
  scanQueued=true;requestAnimationFrame(()=>{scanQueued=false;scan();});
}).observe(document.querySelector("main")||document.body,{childList:true,subtree:true});
reduced.addEventListener("change",()=>{
  document.documentElement.classList.toggle("editorial-reveal",!reduced.matches);
  document.querySelectorAll(selector).forEach(el=>{
    const r=el.getBoundingClientRect();el.classList.toggle("editorial-pending",!reduced.matches&&!el.classList.contains("inflow-seen")&&!(r.height>0&&r.top<innerHeight&&r.bottom>0));
  });
});
}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();})();
/* Local, bounded magnetic hover on the copper hero bubble.
   Desktop replaces scroll-parallax; mobile keeps its existing behavior. */
(()=>{
 const el=document.querySelector(".hero-collaboration");if(!el)return;
 const desktop=matchMedia("(min-width:751px) and (hover:hover) and (pointer:fine)");
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 let visible=true,px=null,py=null,x=0,y=0,tx=0,ty=0,frame=0,last=0,dirty=true;
 function write(){
   el.style.setProperty("--hero-magnet-x",x.toFixed(3)+"px");
   el.style.setProperty("--hero-magnet-y",y.toFixed(3)+"px");
   el.style.setProperty("--hero-text-x",(x*.46).toFixed(3)+"px");
   el.style.setProperty("--hero-text-y",(y*.46).toFixed(3)+"px");
 }
 function reset(){
   cancelAnimationFrame(frame);frame=0;last=0;x=y=tx=ty=0;write();
 }
 function target(){
   tx=ty=0;
   if(px===null||py===null||!visible)return;
   const r=el.getBoundingClientRect();
   if(!r.width||r.bottom<=0||r.top>=innerHeight)return;
   // Subtract our own last translation so the magnetic centre stays stationary.
   const cx=r.left+r.width*.5-x,cy=r.top+r.height*.5-y;
   const rx=2*Math.max(el.offsetWidth*.78,Math.min(300,innerWidth/6));
   const ry=2*Math.max(el.offsetHeight*.9,Math.min(215,innerHeight/6));
   const nx=(px-cx)/rx,ny=(py-cy)/ry,d=Math.hypot(nx,ny);
   if(d>=1)return;
   // A compact, smooth envelope: zero at the centre and outer edge, no jumps.
   const strength=(1-d*d)**2;
   tx=nx*60*strength;ty=ny*60*strength;
 }
 function tick(now){
   frame=0;
   if(reduced.matches){el.style.setProperty("--copper-parallax","0px");reset();return;}
   if(!desktop.matches){
     const r=el.getBoundingClientRect();
     if(r.bottom>0&&r.top<innerHeight){
       const limit=innerWidth<=750?12:22;
       const offset=Math.max(-limit,Math.min(limit,(innerHeight*.5-r.top-r.height*.5)*.065));
       el.style.setProperty("--copper-parallax",offset.toFixed(2)+"px");
     }
     last=0;return;
   }
   if(!visible){reset();return;}
   if(dirty){dirty=false;target();}
   const dt=last?Math.min(50,now-last):16;last=now;
   const mix=1-Math.exp(-dt/105);
   x+=(tx-x)*mix;y+=(ty-y)*mix;
   if(Math.hypot(tx-x,ty-y)<.035){x=tx;y=ty;write();last=0;return;}
   write();frame=requestAnimationFrame(tick);
 }
 function schedule(){dirty=true;if(!frame)frame=requestAnimationFrame(tick);}
 function move(e){if(!desktop.matches||reduced.matches||!visible||e.pointerType!=="mouse")return;px=e.clientX;py=e.clientY;schedule();}
 function leave(){px=py=null;if(desktop.matches)schedule();}
 function mode(){reset();px=py=null;el.style.setProperty("--copper-parallax","0px");schedule();}
 window.addEventListener("pointermove",move,{passive:true});
 document.documentElement.addEventListener("pointerleave",leave,{passive:true});
 window.addEventListener("blur",leave);
 window.addEventListener("scroll",()=>{if(!desktop.matches||visible)schedule();},{passive:true});
 window.addEventListener("resize",schedule,{passive:true});
 desktop.addEventListener("change",mode);reduced.addEventListener("change",mode);
 document.addEventListener("visibilitychange",()=>{if(document.hidden){px=py=null;reset();}else schedule();});
 if("IntersectionObserver" in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(!visible&&desktop.matches){px=py=null;reset();}else schedule();}).observe(el);
 mode();
})();

(()=>{const reduced=matchMedia("(prefers-reduced-motion: reduce)");let queued=false;function paint(){queued=false;const el=document.querySelector(".carlsen-new-montage");if(!el)return;if(reduced.matches){el.style.setProperty("--carlsen-copper-y","50%");return;}const r=el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const progress=Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)));el.style.setProperty("--carlsen-copper-y",(12+progress*76).toFixed(2)+"%");}function schedule(){if(!queued){queued=true;requestAnimationFrame(paint);}}addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule,{passive:true});reduced.addEventListener("change",schedule);if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",schedule,{once:true});else schedule();})();

(()=>{function init(){const section=document.querySelector("#kompetenzen"),pic=section?.querySelector(".skills-intro-visual"),land=section?.querySelector("#skillLandscape");if(!pic||!land)return;const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");svg.classList.add("skills-connector");svg.setAttribute("aria-hidden","true");const base=document.createElementNS(ns,"path"),glint=document.createElementNS(ns,"path"),dot=document.createElementNS(ns,"circle");base.setAttribute("class","skills-connector-base");glint.setAttribute("class","skills-connector-glint");glint.setAttribute("pathLength","100");dot.setAttribute("class","skills-connector-dot");dot.setAttribute("r","5");svg.append(base,glint,dot);section.prepend(svg);let queued=false;function paint(){queued=false;const r=section.getBoundingClientRect(),p=pic.getBoundingClientRect(),l=land.getBoundingClientRect();if(!r.width||!l.height)return;svg.setAttribute("viewBox","0 0 "+r.width+" "+r.height);const x=p.left-r.left-12,y=p.top-r.top+p.height*.36,ex=l.left-r.left+l.width*.956,ey=l.top-r.top+l.height*.34;const bend=Math.min(r.width-8,Math.max(x,ex)+l.width*.10);const d="M"+x+" "+y+" C"+(x-45)+" "+(y+105)+" "+bend+" "+(y+95)+" "+bend+" "+(ey-65)+" Q"+bend+" "+(ey-12)+" "+ex+" "+ey;base.setAttribute("d",d);glint.setAttribute("d",d);dot.setAttribute("cx",x);dot.setAttribute("cy",y);}function schedule(){if(!queued){queued=true;requestAnimationFrame(paint);}}if("ResizeObserver" in window){const ro=new ResizeObserver(schedule);ro.observe(section);ro.observe(pic);ro.observe(land);}new MutationObserver(schedule).observe(land,{childList:true,subtree:false});addEventListener("resize",schedule,{passive:true});pic.addEventListener("load",schedule);schedule();}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();})();

/* Reversible drawing and a short travelling highlight on the existing copper wave path. */
(()=>{
 function init(){
  const ribbons=[...document.querySelectorAll("main .copper-ribbon")];
  if(!ribbons.length)return;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
  const items=ribbons.map(el=>{
    const line=el.querySelector(".ribbon-wave-line"),base=line?.querySelector("path");
    if(base){
      base.setAttribute("pathLength","100");base.classList.add("ribbon-draw-base");
      const glint=base.cloneNode(true);glint.setAttribute("class","ribbon-draw-glint");line.append(glint);
      line.classList.add("ribbon-draw-ready");
    }
    return {el,line};
  });
  // Independent foreground layer. Its geometry is a pure function of the actual
  // divider position: no timer, inertia, morphing or connection to the background SVG.
  const glass=document.createElement("div");glass.className="ribbon-glass-foreground";glass.hidden=true;glass.setAttribute("aria-hidden","true");
  const specs=[
    {x:13,phase:-.16,speed:5.5,alpha:.88},
    {x:33,phase:.24,speed:4.7,alpha:.74},
    {x:72,phase:-.25,speed:6.1,alpha:.80},
    {x:91,phase:.14,speed:5.0,alpha:.90}
  ];
  const glassShapes=specs.map((_,i)=>{const el=document.createElement("div");el.className="ribbon-glass-bubble ribbon-glass-bubble-"+i;glass.append(el);return el;});
  document.body.append(glass);
  let queued=false;
  function clearGlass(){glass.hidden=true;}
  function paintGlass(nearest,mobile,vh){
    if(!nearest||reduced.matches||document.hidden||document.body.classList.contains("pdf-mode")||document.querySelector("dialog[open]"))return clearGlass();
    const {index,y,half}=nearest;
    const offset=y-.5;
    // Fully transparent before the next content can occupy the center.
    const gate=smooth((half-Math.abs(offset))/(half*.60));
    if(gate<=0)return clearGlass();
    glass.hidden=false;
    const mirror=index%2===1;
    specs.forEach(({x,phase,speed,alpha},i)=>{
      const el=glassShapes[i];
      if(mobile&&(i===1||i===2))return;
      // A downward scroll reduces y, so the bubbles move UP, many times faster.
      // Scrolling back reverses exactly the same path; stopping freezes it.
      const center=.5+phase+offset*speed*(mobile?1.15:1);
      const opacity=gate*alpha*smooth((center+.13)/.24)*smooth((1.13-center)/.24);
      el.style.left=(mirror?100-x:x)+"%";
      el.style.transform="translate3d(-50%,"+(center*vh).toFixed(2)+"px,0) translateY(-50%)";
      el.style.opacity=opacity.toFixed(3);
    });
  }
  function paint(){
   queued=false;const vh=innerHeight;if(!vh)return clearGlass();
   const mobile=matchMedia("(max-width:750px)").matches;
   let nearest=null;
   for(const [index,item] of items.entries()){
    const {el,line}=item;
    const r=el.getBoundingClientRect();if(!r.height)continue;
    const y=(r.top+r.height*.5)/vh,distance=Math.abs(y-.5)*2;
    // Wavy or straight real copper separators only, in a narrow central window.
    const half=mobile?.14:(line?.classList.contains("ribbon-draw-ready")?.19:.15);
    if(Math.abs(y-.5)<half&&(!nearest||Math.abs(y-.5)<Math.abs(nearest.y-.5)))nearest={index,y,half};
    const t=reduced.matches?0:Math.max(0,Math.min(1,(distance-.35)/.65)),eased=t*t*(3-2*t);
    el.style.setProperty("--ribbon-depth-blur",(eased*(mobile?2:3.5)).toFixed(2)+"px");
    el.style.setProperty("--ribbon-depth-opacity",(1-eased*(mobile?.24:.36)).toFixed(3));
    if(!line)continue;
    const draw=reduced.matches?1:smooth((.94-y)/.44)*smooth((y-.06)/.32);
    const glow=reduced.matches?0:Math.sin(Math.PI*draw);
    line.classList.toggle("ribbon-line-active",y>0&&y<1&&!reduced.matches);
    line.style.setProperty("--ribbon-line-offset",((1-draw)*100).toFixed(2));
    line.style.setProperty("--ribbon-line-opacity",(.76*Math.min(1,draw*2.7)).toFixed(3));
    line.style.setProperty("--ribbon-glint-offset",(-Math.max(0,draw*100-2.6)).toFixed(2));
    line.style.setProperty("--ribbon-glint-opacity",(glow*.92).toFixed(3));
    line.style.setProperty("--ribbon-line-glow",(1.1+glow*3).toFixed(2)+"px");
   }
   paintGlass(nearest,mobile,vh);
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(paint);}}
  addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule,{passive:true});
  reduced.addEventListener("change",()=>{if(reduced.matches)clearGlass();schedule();});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)clearGlass();else schedule();});
  new MutationObserver(()=>{if(document.body.classList.contains("pdf-mode"))clearGlass();}).observe(document.body,{attributes:true,attributeFilter:["class"]});
  if("ResizeObserver" in window)new ResizeObserver(schedule).observe(document.querySelector("main"));schedule();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();

/* Local depth only while the pointer moves. No permanent animation loop. */
(()=>{
 const enabled=matchMedia("(min-width:751px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
 const main=document.querySelector("main");
 if(!main)return;
 const selector=".gallery-rounded:not(.art-live-preview,.video-reference,.giggle-feature) > .work-frame, .ai-icon-collage";
 let current=null,frame=0,x=0,y=0;
 function reset(){
   cancelAnimationFrame(frame);frame=0;
   if(!current)return;
   current.style.removeProperty("--drift-x");current.style.removeProperty("--drift-y");
   current=null;
 }
 function paint(){
   frame=0;
   const r=current.getBoundingClientRect();
   if(!r.width||!r.height)return reset();
   const icon=current.classList.contains("ai-icon-collage");
   const shift=(n,size)=>((Math.min(1,Math.max(0,n/size))-.5)*(icon?12:-size*.028)).toFixed(2)+"px";
   current.style.setProperty("--drift-x",shift(x-r.left,r.width));
   current.style.setProperty("--drift-y",shift(y-r.top,r.height));
 }
 function move(e){
   if(e.pointerType!=="mouse")return;
   const host=e.target.closest(selector);
   if(current!==host)reset();
   if(!host)return;
   current=host;x=e.clientX;y=e.clientY;
   if(!frame)frame=requestAnimationFrame(paint);
 }
 function bind(){
   reset();main.removeEventListener("pointermove",move);
   if(enabled.matches)main.addEventListener("pointermove",move,{passive:true});
 }
 const highlights=new WeakMap();
 main.addEventListener("pointerover",e=>{
   const icon=e.target;
   if(!enabled.matches||e.pointerType!=="mouse"||!icon.matches(".ai-tool-icon")||!icon.animate)return;
   const prior=highlights.get(icon);
   if(prior){prior.playbackRate=1;prior.play();return;}
   const style=getComputedStyle(icon);
   const highlight=icon.animate([{opacity:style.opacity,filter:style.filter},{opacity:1,filter:"blur(0px) drop-shadow(0 6px 10px #0003)"}],{duration:420,easing:"ease-in-out",fill:"forwards"});
   highlights.set(icon,highlight);
   highlight.onfinish=()=>{if(highlight.playbackRate<0){highlight.cancel();highlights.delete(icon);}};
 });
 main.addEventListener("pointerout",e=>{const highlight=highlights.get(e.target);if(highlight&&highlight.playbackRate>0)highlight.reverse();});
 enabled.addEventListener("change",bind);bind();
 main.addEventListener("pointerleave",reset);
 window.addEventListener("blur",reset);
})();
