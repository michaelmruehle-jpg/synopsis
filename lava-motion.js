/* Stationary, event-driven 2D lava layer. One shared SVG shape, clipped behind each non-video scene. */
(() => {
  const main=document.querySelector("main");
  if(!main)return;
  const panels=[...main.querySelectorAll(":scope > .scene-panel")];
  const sections=[...main.querySelectorAll(".scene-panel > [data-scene]")];
  if(!panels.length||!sections.length)return;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)"),compact=matchMedia("(max-width:750px)");
  const ns="http://www.w3.org/2000/svg";
  const make=(tag,attrs={})=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el;};
  const source=make("svg",{class:"lava-geometry-source","aria-hidden":"true",focusable:"false",width:0,height:0});
  const defs=make("defs"),gradient=make("linearGradient",{id:"lava-overlay-gradient",gradientUnits:"userSpaceOnUse",x1:0,y1:800,x2:1200,y2:0});
  for(const [offset,cls] of [["0%","lava-stop-warm"],["48%","lava-stop-middle"],["100%","lava-stop-pale"]])gradient.append(make("stop",{offset,class:cls}));
  const geometry=make("g",{id:"lava-overlay-geometry",fill:"url(#lava-overlay-gradient)"});
  const lobes=[{x:1195,y:145,r:280,s:75},{x:0,y:655,r:265,s:61}].map(spec=>{
    const main=make("circle"),neck=make("path"),bubble=make("circle");
    geometry.append(main,neck,bubble);
    return {...spec,main,neck,bubble};
  });
  defs.append(gradient,geometry);source.append(defs);document.body.append(source);
  const surfaces=panels.filter(p=>!p.classList.contains("career-video-panel")&&!p.querySelector(".career-video-background")&&!p.querySelector(":scope > [data-scene=design], :scope > [data-scene=science], :scope > [data-scene=art]")).map(panel=>{
    panel.classList.add("lava-overlay-panel");
    const svg=make("svg",{class:"lava-overlay-surface",viewBox:"0 0 1200 800",preserveAspectRatio:"none","aria-hidden":"true",focusable:"false"});
    svg.setAttribute("hidden","");svg.append(make("use",{href:"#lava-overlay-geometry"}));panel.append(svg);
    return {panel,svg,visible:false};
  });
  // Each pair starts integrated, then swells, pinches off and drifts away.
  const poses=[
    [.14,.82,2.42,-.80], [.94,.18,2.94,-.44],
    [.38,.99,2.29,-1.15], [.99,.48,2.78,-.88],
    [.20,.90,3.04,-.35], [.82,.10,2.34,-1.16],
    [.96,.72,2.86,-.56], [.17,.98,2.48,-1.00]
  ];
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const channels=poses[0].map(value=>({value,velocity:0,target:value}));
  let active=-1,frame=0,lastTime=0,lastPaint=0,lastScroll=window.scrollY,activity=0,activityValue=0,activityVelocity=0,layoutDirty=true,visible=false;
  const fmt=n=>n.toFixed(2);
  // Polynomial smooth union of two circular distance fields. The silhouette is traced in
  // one dimension (each column has one vertical root), not rasterized or blurred.
  function lobeOutline(R,r,d,k){
    const dist=(x,y)=>{
      const a=Math.sqrt(x*x+y*y)-R,b=Math.sqrt((x-d)*(x-d)+y*y)-r;
      const h=Math.max(0,k-Math.abs(a-b))/k;
      return Math.min(a,b)-h*h*k*.25;
    };
    const bisect=(lo,hi,fn,inside)=>{
      for(let i=0;i<14;i++){const m=(lo+hi)*.5;if((fn(m)<=0)===inside)lo=m;else hi=m;}
      return (lo+hi)*.5;
    };
    const gap=d-R-r,mid=(R+d-r)*.5;
    const intervals=gap>k*.5?[
      [-R,bisect(R,mid,z=>dist(z,0),true)],
      [bisect(mid,d-r,z=>dist(z,0),false),d+r]
    ]:[[-R,d+r]];
    const paths=[];
    for(const [a,b] of intervals){
      // Cosine spacing keeps curved tips round. Extra samples resolve the narrow neck.
      const count=compact.matches?48:78,xs=Array.from({length:count+1},(_,i)=>a+(b-a)*(.5-.5*Math.cos(Math.PI*i/count)));
      for(const x of [mid-24,mid-12,mid-5,mid,mid+5,mid+12,mid+24,R,d-r])if(x>a+.01&&x<b-.01)xs.push(x);
      xs.sort((x,y)=>x-y);
      const points=xs.filter((x,i)=>i===0||x-xs[i-1]>.005).map((x,i,arr)=>{
        if(i===0||i===arr.length-1)return [x,0];
        const y=dist(x,0)<0?bisect(0,Math.max(R,r)+k,z=>dist(x,z),true):0;
        return [x,y];
      });
      const ring=points.map(([x,y])=>[x,-y]).concat(points.slice(1,-1).reverse());
      const halfway=(p,q)=>[fmt((p[0]+q[0])*.5),fmt((p[1]+q[1])*.5)].join(" ");
      let path="M"+halfway(ring[ring.length-1],ring[0]);
      for(let i=0;i<ring.length;i++){const p=ring[i],q=ring[(i+1)%ring.length];path+=" Q"+fmt(p[0])+" "+fmt(p[1])+" "+halfway(p,q);}
      paths.push(path+" Z");
    }
    return paths.join(" ");
  }
  function drawLobe(lobe,p,angle,energy){
    const R=lobe.r+energy*16,r=lobe.s*(.92+.14*p),gap=-r*.7+p*(r*.7+140),d=R+r+gap,k=108;
    const {x,y,main,neck,bubble}=lobe, ax=Math.cos(angle),ay=Math.sin(angle);
    main.setAttribute("cx",x);main.setAttribute("cy",y);main.setAttribute("r",fmt(R));
    bubble.setAttribute("cx",fmt(x+ax*d));bubble.setAttribute("cy",fmt(y+ay*d));bubble.setAttribute("r",fmt(r));
    const detached=gap>=k;
    main.setAttribute("display",detached?"inline":"none");
    bubble.setAttribute("display",detached?"inline":"none");
    neck.setAttribute("display",detached?"none":"inline");
    neck.setAttribute("transform","translate("+x+" "+y+") rotate("+fmt(angle*180/Math.PI)+")");
    neck.setAttribute("d",detached?"":lobeOutline(R,r,d,k));
  }
  function paint(){
    const e=activityValue;
    drawLobe(lobes[0],clamp(channels[0].value+e*.16,0,1.14),channels[2].value+e*.115,e);
    drawLobe(lobes[1],clamp(channels[1].value-e*.13,0,1.14),channels[3].value-e*.10,e);
  }
  // Exact critically damped integration: the velocity survives an interrupted transition.
  function spring(value,velocity,target,dt,omega){
    const offset=value-target,k=velocity+omega*offset,decay=Math.exp(-omega*dt);
    return [target+(offset+k*dt)*decay,(velocity-omega*k*dt)*decay];
  }
  function clipAndSelect(){
    layoutDirty=false;
    const vh=document.documentElement.clientHeight||innerHeight;
    visible=false;
    for(const surface of surfaces){
      const {panel,svg}=surface,r=panel.getBoundingClientRect(),profile=panel.careerEdgeProfile;
      const origin=r.top-(profile?.top||0);
      // Match the ribbon silhouette with zero overlap between neighboring SVGs.
      // Master expands its background clip by .75px on both sides to avoid gaps;
      // the translucent SVG must not double-paint that seam.
      const upper=profile?.upper?.map(y=>y+.75)||[0,0];
      const lower=profile?.lower?.map(y=>y-.75)||[r.height,r.height];
      const first=origin+Math.min(...upper),last=origin+Math.max(...lower);
      const show=r.height>0&&last>0&&first<vh&&!panel.classList.contains("career-video-panel")&&!panel.querySelector(".career-video-background");
      if(!show){
        // visibility:hidden can be overridden by visible SVG descendants of <use>.
        // Remove the entire surface from rendering, including its stale clip.
        if(surface.visible){svg.setAttribute("hidden","");surface.visible=false;}
        continue;
      }
      visible=true;
      const sample=arr=>arr.length<=9?arr:Array.from({length:9},(_,i)=>arr[Math.round(i*(arr.length-1)/8)]);
      const coords=arr=>sample(arr).map((y,i,a)=>(i/(a.length-1)*100).toFixed(2)+"% "+fmt(origin+y)+"px");
      svg.style.clipPath="polygon("+coords(upper).concat(coords(lower).reverse()).join(",")+")";
      if(!surface.visible){svg.removeAttribute("hidden");surface.visible=true;}
    }
    const focus=vh*.47;
    let nearest=-1,distance=Infinity;
    sections.forEach((section,i)=>{
      const r=section.getBoundingClientRect();if(!r.height)return;
      const d=focus<r.top?r.top-focus:focus>r.bottom?focus-r.bottom:0;
      if(d<distance){nearest=i;distance=d;}
    });
    if(nearest!==-1&&nearest!==active){
      active=nearest;
      if(!reduced.matches&&!sections[active].closest(".career-video-panel")){
        const pose=poses[active%poses.length];
        channels.forEach((c,i)=>{c.target=pose[i];});
      }
    }
  }
  function tick(now){
    frame=0;
    if(document.hidden||document.body.classList.contains("pdf-mode")){lastTime=0;return;}
    if(layoutDirty)clipAndSelect();
    if(reduced.matches){activity=activityValue=activityVelocity=0;paint();lastTime=0;return;}
    if(!visible){lastTime=0;activity=activityValue=activityVelocity=0;return;}
    const dt=lastTime?clamp((now-lastTime)/1000,0,.065):1/60;lastTime=now;
    let moving=false;
    for(const c of channels){
      [c.value,c.velocity]=spring(c.value,c.velocity,c.target,dt,1.35);
      if(Math.abs(c.value-c.target)+Math.abs(c.velocity)>.0015)moving=true;
      else {c.value=c.target;c.velocity=0;}
    }
    activity*=Math.exp(-dt/1.05);
    [activityValue,activityVelocity]=spring(activityValue,activityVelocity,activity,dt,1.7);
    if(activity+Math.abs(activityValue)+Math.abs(activityVelocity)>.005)moving=true;
    else activity=activityValue=activityVelocity=0;
    if(!moving||now-lastPaint>=32){paint();lastPaint=now;}
    if(moving)frame=requestAnimationFrame(tick);else lastTime=0;
  }
  function schedule(){if(!frame&&!document.hidden)frame=requestAnimationFrame(tick);}
  function geometryChanged(){layoutDirty=true;schedule();}
  window.addEventListener("scroll",()=>{
    const y=window.scrollY,delta=Math.abs(y-lastScroll);lastScroll=y;
    if(!reduced.matches&&delta>0)activity=clamp(activity+delta/420,0,1);
    geometryChanged();
  },{passive:true});
  window.addEventListener("resize",geometryChanged,{passive:true});
  window.visualViewport?.addEventListener("resize",geometryChanged,{passive:true});
  panels.forEach(p=>p.addEventListener("sceneedgeschange",geometryChanged));
  if("ResizeObserver" in window)new ResizeObserver(geometryChanged).observe(main);
  document.addEventListener("visibilitychange",()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;lastTime=0;}else geometryChanged();});
  new MutationObserver(geometryChanged).observe(document.body,{attributes:true,attributeFilter:["class"]});
  reduced.addEventListener("change",()=>{if(reduced.matches){channels.forEach((c,i)=>{c.value=c.target=poses[0][i];c.velocity=0;});}active=-1;geometryChanged();});
  paint();geometryChanged();
  // Portrait motion pauses beyond the viewport, and never needs a timer or another image request.
  const portrait=document.getElementById("mediaBlobWrap");
  if(portrait&&"IntersectionObserver" in window)new IntersectionObserver(entries=>{portrait.classList.toggle("portrait-away",!entries[0].isIntersecting);},{rootMargin:"80px"}).observe(portrait);
})();
