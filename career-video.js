/* One reusable video decoder across the two clipped career/project scenes.
   Mobile and reduced motion use small stills, never the MP4. */
(() => {
 const mobile=matchMedia("(max-width:750px)"),reduced=matchMedia("(prefers-reduced-motion: reduce)");
 const scenes=[];
 for(const id of ["projekte","stationen"]){
   const section=document.getElementById(id),panel=section?.closest(".scene-panel");
   if(!panel||scenes.some(s=>s.panel===panel))continue;
   const root=document.createElement("div");root.className="career-video-background career-single";root.setAttribute("aria-hidden","true");
   const side=document.createElement("div");side.className="career-video-side "+(id==="stationen"?"career-video-side-0":"career-video-side-1");
   const still=document.createElement("div");still.className="career-still";side.append(still);root.append(side);panel.prepend(root);panel.classList.add("career-video-panel");
   scenes.push({id,section,panel,root,side,still,near:false});
 }
 if(!scenes.length)return;
 let video=null,current=null,frame=0,playPending=false;
 const allowed=()=>!mobile.matches&&!reduced.matches&&!document.hidden&&!document.body.classList.contains("pdf-mode");
 function stop(){if(video&&!video.paused)video.pause();}
 function createVideo(){
   if(video)return video;
   video=document.createElement("video");video.muted=true;video.defaultMuted=true;video.playsInline=true;video.loop=true;video.preload="none";video.disablePictureInPicture=true;video.tabIndex=-1;
   video.src="assets/LavalampVid_short_opti.mp4";video.setAttribute("aria-hidden","true");
   video.addEventListener("playing",()=>{if(current&&allowed())current.side.classList.add("career-playing");else stop();});
   video.addEventListener("error",()=>{current?.side.classList.remove("career-playing");});
   return video;
 }
 function activate(s){
   if(current!==s){
     current?.side.classList.remove("career-playing");stop();
     current=s;
     if(s){s.side.append(createVideo());}
   }
   if(s&&video.paused&&!playPending){
     playPending=true;video.play().catch(()=>{}).finally(()=>{playPending=false;if(!allowed()||!current)stop();});
   }
 }
 function paint(){
   frame=0;const vh=document.documentElement.clientHeight||innerHeight;
   const inactive=document.hidden||document.body.classList.contains("pdf-mode");
   let best=null,score=0;
   for(const s of scenes){
     const {panel,root,section,id}=s,r=panel.getBoundingClientRect(),profile=panel.careerEdgeProfile;
     const origin=r.top-(profile?.top||0),upper=profile?.upper||[0,0];
     const cut=id==="stationen"?section.querySelector(".credentials-divider")?.getBoundingClientRect():null;
     const lower=cut&&cut.height?[cut.top+cut.height/2-origin,cut.top+cut.height/2-origin]:(profile?.lower||[r.height,r.height]);
     const first=origin+Math.min(...upper),last=origin+Math.max(...lower);
     const overlap=Math.max(0,Math.min(vh,last)-Math.max(0,first));
     const show=!inactive&&r.height>0&&overlap>0;
     root.style.visibility=show?"visible":"hidden";
     if(!inactive&&r.height>0&&last>-500&&first<vh+500&&!s.near){s.near=true;s.side.classList.add("career-still-ready");}
     if(!show)continue;
     // Keep the original copper ribbon clipping and the credentials cutoff.
     const coords=arr=>arr.map((y,i)=>(i/(arr.length-1)*100).toFixed(3)+"% "+(origin+y).toFixed(1)+"px");
     root.style.setProperty("--career-fixed-clip","polygon("+coords(upper).concat(coords(lower).reverse()).join(",")+")");
     if(overlap>score){score=overlap;best=s;}
   }
   if(allowed()&&best){activate(best);}
   else{stop();current?.side.classList.remove("career-playing");current=null;}
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(paint);}
 function mode(){
   stop();current?.side.classList.remove("career-playing");current=null;
   // On a resize to mobile, release the desktop media entirely.
   if((mobile.matches||reduced.matches)&&video){video.removeAttribute("src");video.load();video.remove();video=null;}
   schedule();
 }
 window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule,{passive:true});
 window.visualViewport?.addEventListener("resize",schedule);
 const ro=new ResizeObserver(schedule);for(const s of scenes){ro.observe(s.panel);s.panel.addEventListener("sceneedgeschange",schedule);const timeline=s.section.querySelector("#timelineCluster");if(timeline)ro.observe(timeline);}
 mobile.addEventListener("change",mode);reduced.addEventListener("change",mode);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();schedule();});
 new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:["class"]});schedule();
})();
