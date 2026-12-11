/* Two independently crossfaded video channels, scoped to the career scene. */
(() => {
 for(const id of ["stationen","projekte"]) setup(id);
 function setup(id){
 const section=document.getElementById(id),panel=section?.closest(".scene-panel");
 if(!panel)return;
 const root=document.createElement("div");root.className="career-video-background";root.setAttribute("aria-hidden","true");panel.prepend(root);panel.classList.add("career-video-panel");
 const mobile=matchMedia("(max-width:750px)"),reduced=matchMedia("(prefers-reduced-motion: reduce)");
 const sources=["assets/WaberFloaty1.mp4","assets/WaberFloaty2.mp4"];
 let channels=[],visible=false,raf=0;
 function dispose(){cancelAnimationFrame(raf);raf=0;for(const c of channels)for(const v of c.videos){v.pause();v.removeAttribute("src");v.load();}channels=[];root.replaceChildren();}
 function createChannel(src,index){
   const el=document.createElement("div");el.className="career-video-side career-video-side-"+index;
   const videos=(mobile.matches?[0]:[0,1]).map(i=>{const v=document.createElement("video");v.muted=true;v.defaultMuted=true;v.playsInline=true;v.preload="metadata";v.disablePictureInPicture=true;v.tabIndex=-1;v.loop=mobile.matches;v.src=src;v.style.opacity=i?"0":"1";el.append(v);return v;});
   root.append(el);return {el,videos,active:0,transition:null,started:false,index};
 }
 const smooth=x=>x*x*(3-2*x);
 function play(v){return v.play().then(()=>true).catch(()=>false);}
 function start(c){
   if(c.started||!visible||reduced.matches)return;
   const v=c.videos[0];if(v.readyState<2||!Number.isFinite(v.duration)||v.duration<=0)return;
   c.started=true;
   // Offset the second channel so both loop transitions rarely coincide.
   if(c.index===1)v.currentTime=v.duration*.48;
   play(v).then(ok=>{if(!ok)c.started=false;});
 }
 function tick(now){
   raf=0;if(!visible||reduced.matches||document.hidden||root.style.visibility==="hidden"){pause();return;}
   channels.forEach(c=>{
     start(c);if(!c.started||c.videos.length===1)return;
     const a=c.videos[c.active],next=c.videos[1-c.active],d=a.duration;
     if(!Number.isFinite(d)||d<=0)return;
     const fade=Math.min(1.05,d*.26);
     if(!c.transition&&a.currentTime>=d-fade&&next.readyState>=2){
       next.currentTime=0;
       const t={start:null,pending:true};c.transition=t;
       play(next).then(ok=>{if(c.transition!==t)return;if(ok){t.start=performance.now();t.pending=false;}else c.transition=null;});
     }
     if(c.transition&&!c.transition.pending){
       const p=Math.min(1,(now-c.transition.start)/(fade*1000)),mix=smooth(Math.max(0,p));
       a.style.opacity=String(1-mix);next.style.opacity=String(mix);
       c.el.style.setProperty("--career-loop-blur",(Math.sin(Math.PI*p)*17).toFixed(2)+"px");
       if(p>=1){a.pause();a.currentTime=0;a.style.opacity="0";next.style.opacity="1";c.active=1-c.active;c.transition=null;c.el.style.setProperty("--career-loop-blur","0px");}
     }else if(!c.transition){
       const phase=a.currentTime/d;
       const depth=2+6*(.5+.5*Math.cos((phase+(c.index===1?.5:0))*Math.PI*2));
       c.el.style.setProperty("--career-depth-blur",depth.toFixed(2)+"px");
       if(a.ended){a.currentTime=0;play(a);}
     }
   });
   raf=requestAnimationFrame(tick);
 }
 function resume(){
   if(!visible||reduced.matches||document.hidden||root.style.visibility==="hidden")return;
   if(!channels.length){channels=[createChannel(sources[0],0)];if(!mobile.matches)channels.push(createChannel(sources[1],1));}
   channels.forEach(c=>{if(c.started){play(c.videos[c.active]);if(c.transition&&!c.transition.pending){c.transition.start=performance.now();play(c.videos[1-c.active]);}}});
   if(!raf)raf=requestAnimationFrame(tick);
 }
 function pause(){cancelAnimationFrame(raf);raf=0;channels.forEach(c=>c.videos.forEach(v=>v.pause()));}
 function rebuild(){dispose();resume();}
 // A fixed viewport-sized surface is clipped to the actual career section.
 let clipRaf=0;
 function clipToSection(){
   clipRaf=0;
   const r=panel.getBoundingClientRect(),vh=root.clientHeight||document.documentElement.clientHeight;
   const profile=panel.careerEdgeProfile;
   const topOffset=profile?.top||0;
   const origin=r.top-topOffset;
   const upper=profile?.upper||[0,0];
   const divider=id==="stationen"?section.querySelector(".credentials-divider"):null;
   const cut=divider?divider.getBoundingClientRect():null;
   const lower=cut&&cut.height?[cut.top+cut.height/2-origin,cut.top+cut.height/2-origin]:(profile?.lower||[r.height,r.height]);
   const coords=arr=>arr.map((y,i)=>(i/(arr.length-1)*100).toFixed(4)+"% "+(origin+y).toFixed(2)+"px");
   // The video stays fixed; only its clipping polygon follows the ribbon.
   root.style.setProperty("--career-fixed-clip","polygon("+coords(upper).concat(coords(lower).reverse()).join(",")+")");
   const first=origin+Math.min(...upper),last=origin+Math.max(...lower);
   root.style.visibility=last<=0||first>=vh?"hidden":"visible";
   if(last<=0||first>=vh){if(raf)pause();}else if(visible&&!document.hidden&&!raf)resume();
 }
 function scheduleClip(){if(!clipRaf)clipRaf=requestAnimationFrame(clipToSection);}
 window.addEventListener("scroll",scheduleClip,{passive:true});window.addEventListener("resize",scheduleClip);window.visualViewport?.addEventListener("resize",scheduleClip);const clipObserver=new ResizeObserver(scheduleClip);clipObserver.observe(panel);const timeline=section.querySelector("#timelineCluster");if(timeline)clipObserver.observe(timeline);panel.addEventListener("sceneedgeschange",scheduleClip);clipToSection();
 const io=new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);if(visible&&!document.hidden)resume();else pause();},{rootMargin:"400px 0px"});
 io.observe(panel);
 mobile.addEventListener("change",rebuild);reduced.addEventListener("change",rebuild);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();else resume();});
 }
})();