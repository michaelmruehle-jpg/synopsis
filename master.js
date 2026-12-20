/* Organische Kompetenzlandschaft, Reflexionsflächen und Timeline */
(() => {
  const d = window.PORTFOLIO_DATA;
  const landscape = document.getElementById("skillLandscape");
  const detail = document.getElementById("skillDetail");
  const buttons = [];
  window.portfolioReflect = () => {};
  const ribbons = [...document.querySelectorAll(".copper-ribbon")];
  const rootAssets=["Satin-Schwarz mit Kupfer und Glas-2.png","darkanthurium.jpg","BG-abstract-splat.jpg","dark-splat-2024.jpg","splat_alternative.jpg"];
  ribbons.forEach((r,i)=>{
    const layer=r.querySelector(".copper-reflection");
    if(layer)layer.style.backgroundImage='url("'+encodeURI("assets/"+rootAssets[i%rootAssets.length])+'")';
    if(r.classList.contains("ribbon-alt")){
      const line=document.createElementNS("http://www.w3.org/2000/svg","svg");
      line.setAttribute("class","ribbon-wave-line");line.setAttribute("viewBox","0 0 1000 200");line.setAttribute("preserveAspectRatio","none");line.setAttribute("aria-hidden","true");
      line.innerHTML='<path d="M-20 142 C 180 190 300 48 510 57 S 810 180 1020 140" fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke" stroke-linecap="round"/>';
      r.append(line);
    }
  });
  // Each interval between actual copper dividers owns its own full-bleed texture.
  const main=document.querySelector("main");
  const presets=["dark-splat-2024.jpg","BG-abstract-splat.jpg",null,"splat_alternative.jpg","BG-abstract-splat.jpg",null];
  const panels=[];let panel=null,presetIndex=0;
  const textureObserver=typeof IntersectionObserver==="function"?new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;const p=entry.target;textureObserver.unobserve(p);if(!p.classList.contains("career-video-panel"))p.style.setProperty("--panel-image",p.dataset.panelTexture);delete p.dataset.panelTexture;}},{rootMargin:"1000px 0px"}):null;
  [...main.children].forEach(child=>{
    if(child.classList.contains("copper-ribbon")){panel=null;return;}
    if(!panel){panel=document.createElement("div");panel.className="scene-panel";const special=child.id==="ki-medienproduktion"||child.id==="designarbeiten";const src=presets[(special?Math.max(0,presetIndex-1):presetIndex++)%presets.length];if(src){const image='url("'+encodeURI("assets/"+src)+'")';if(!textureObserver||!panels.length)panel.style.setProperty("--panel-image",image);else{panel.dataset.panelTexture=image;textureObserver.observe(panel);}}else panel.classList.add("scene-solid");main.insertBefore(panel,child);panels.push(panel);}
    panel.append(child);
  });
  if(matchMedia("(hover:hover) and (pointer:fine)").matches&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
    panels.forEach(p=>{if(p.querySelector(".contact-scene"))return;const hero=!!p.querySelector(".hero-layout");p.addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;const r=p.getBoundingClientRect();p.style.setProperty("--panel-x",((e.clientX-r.left)/r.width-.5)*(hero?-90:18)+"px");p.style.setProperty("--panel-y",((e.clientY-r.top)/r.height-.5)*(hero?-65:14)+"px");},{passive:true});p.addEventListener("pointerleave",()=>{p.style.setProperty("--panel-x","0px");p.style.setProperty("--panel-y","0px");});});
  }
  // Match section edges to the actual alpha silhouette of each copper asset.
  const bandProfiles=new Map();
  function profileFor(r){
    const src=r.classList.contains("ribbon-alt")?"assets/Kupferband_trennerwelle.png":"assets/Kupferband_gerade.png";
    if(bandProfiles.has(src))return bandProfiles.get(src);
    const fallback=Array.from({length:65},(_,i)=>{const x=i/64;return r.classList.contains("ribbon-alt")?.24+.49*Math.sin(Math.PI*x):.5;});
    bandProfiles.set(src,fallback);
    const img=new Image();
    img.onload=()=>{
      try{
        const c=document.createElement("canvas");c.width=257;c.height=128;
        const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0,c.width,c.height);
        const pixels=ctx.getImageData(0,0,c.width,c.height).data;
        const values=Array.from({length:65},(_,i)=>{
          const x=Math.min(c.width-1,Math.max(0,Math.round(i/64*(c.width-1))));
          let first=-1,last=-1;
          for(let y=0;y<c.height;y++){if(pixels[(y*c.width+x)*4+3]>100){if(first<0)first=y;last=y;}}
          return first<0?fallback[i]:(first+last)/2/(c.height-1);
        });
        if(values.some(v=>Math.abs(v-.5)>.02))bandProfiles.set(src,values);
        updatePanelEdges();
      }catch(e){/* use geometric fallback */}
    };img.src=src;return fallback;
  }
  function updatePanelEdges(){
    panels.forEach(p=>{
      const rect=p.getBoundingClientRect();if(!rect.height)return;
      const previous=p.previousElementSibling,next=p.nextElementSibling;
      const isBand=e=>e&&e.classList.contains("copper-ribbon")&&!e.hidden&&e.getBoundingClientRect().height>0;
      const before=isBand(previous)?previous.getBoundingClientRect():null;
      const after=isBand(next)?next.getBoundingClientRect():null;
      const top=before?Math.max(0,rect.top-before.top):Math.max(0,rect.top-main.getBoundingClientRect().top);
      const bottom=after?Math.max(0,after.bottom-rect.bottom):Math.max(0,main.getBoundingClientRect().bottom-rect.bottom);
      p.style.setProperty("--scene-top",top+"px");p.style.setProperty("--scene-bottom",bottom+"px");
      const total=rect.height+top+bottom;
      const upper=before?profileFor(previous).map(v=>(before.top-rect.top+top+v*before.height)-.75):[0,0];
      const lower=after?profileFor(next).map(v=>(after.top-rect.top+top+v*after.height)+.75):[total,total];
      const coords=(arr)=>arr.map((y,i)=>(i/(arr.length-1)*100).toFixed(4)+"% "+Math.max(0,Math.min(total,y)).toFixed(2)+"px");
      p.style.setProperty("--scene-clip","polygon("+coords(upper).concat(coords(lower).reverse()).join(",")+")");
      // Share the sampled ribbon silhouette with viewport-fixed media layers.
      p.careerEdgeProfile={top,upper,lower,total};
      p.dispatchEvent(new Event("sceneedgeschange"));
    });
  }
  let edgeQueued=false;
  function scheduleEdges(){if(!edgeQueued){edgeQueued=true;requestAnimationFrame(()=>{edgeQueued=false;updatePanelEdges();});}}
  const edgeObserver=new ResizeObserver(scheduleEdges);edgeObserver.observe(main);panels.forEach(p=>edgeObserver.observe(p));ribbons.forEach(r=>edgeObserver.observe(r));
  addEventListener("resize",scheduleEdges);scheduleEdges();
  let selected=0;
  const position=[[27,20],[72,21],[49,47],[25,70],[75,72],[47,86],[78,47]];
  const shades=["#a56845","#777c67","#9e754d","#a66f4d","#b08a75","#6d7f79","#a87557"];
  function select(index,announce=true) {
    selected=index;
    const s = d.skills[index];
    buttons.forEach((b,i) => b.setAttribute("aria-pressed", String(i === index)));
    detail.replaceChildren();
    const h = document.createElement("h3"); h.textContent = s.title;
    const p = document.createElement("p"); p.textContent = s.detail;
    const a = document.createElement("a"); a.href = "#projekte"; a.textContent = "Zu den Arbeitsproben";
    detail.append(h,p,a);

  }
  d.skills.forEach((s,i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "skill-orb";
    b.style.setProperty("--phase", (i * -2.3) + "s");
    b.style.setProperty("--x",position[i][0]+"%");
    b.style.setProperty("--y",position[i][1]+"%");
    b.style.setProperty("--orb-tone",shades[i]);
    b.setAttribute("aria-controls","skillDetail");
    const h = document.createElement("strong"); h.textContent = s.title;
    const p = document.createElement("span"); p.textContent = s.short;
    b.append(h,p);
    b.addEventListener("click",()=>select(i));
    b.addEventListener("focus",()=>select(i));
    b.addEventListener("pointerenter",()=>select(i));
    buttons.push(b); landscape.append(b);
  });
  detail.hidden=true;
  const list = document.getElementById("credentialsList");
  const documentImages={
    studienstiftung:"Studienstiftung.jpg",
    "kit-empfehlung":"Seyfriet-Empfehlung.jpg",
    convergo:"Zeugnis convergo.jpg",
    scherer:"Zwischenzeugnis-M-Ruehle-Scherer-GmbH.jpg",
    solibro:"solibro empf.jpg",
    diplom:"KIT Diplom Biologie.jpg",
    sgd:"SGD_Abschnluss_Grafikjpg.jpg",
    carlsen:"CARLSEN_empfehlung.jpg"
  };
  function renderReferences(items){
    list.replaceChildren();
    const nav=document.createElement("div");nav.className="reference-list";nav.setAttribute("role","group");nav.setAttribute("aria-label","Nachweis auswählen");
    const preview=document.createElement("div");preview.className="reference-preview";
    const caption=document.createElement("div");caption.className="reference-preview-caption";caption.setAttribute("aria-live","polite");
    const org=document.createElement("small"),title=document.createElement("h3");caption.append(org,title);
    const frame=document.createElement("div");frame.className="reference-paper";frame.tabIndex=0;frame.setAttribute("aria-label","Dokumentvorschau. Mit Pfeiltasten verschieben, Plus und Minus zum Zoomen.");
    const image=document.createElement("img");image.className="reference-page-image";image.draggable=false;image.alt="";
    const summary=document.createElement("div");summary.className="reference-summary";frame.append(image,summary);
    const controls=document.createElement("div");controls.className="reference-zoom-controls";
    const hint=document.createElement("span");hint.className="reference-zoom-hint";
    const minus=document.createElement("button"),plus=document.createElement("button"),reset=document.createElement("button");
    for(const [b,t,label] of [[minus,"−","Verkleinern"],[plus,"+","Vergrößern"],[reset,"1:1","Gesamtansicht"]]){b.type="button";b.textContent=t;b.setAttribute("aria-label",label);controls.append(b);}
    const status=document.createElement("p");status.className="reference-preview-note";
    preview.append(caption,frame,controls,hint,status);list.append(nav,preview);
    let active=-1,zoom=1,manual=1,x=50,y=50,hasImage=false,loaded=false;
    const clamp=v=>Math.max(0,Math.min(100,v));
    function paint(){image.style.transformOrigin=x+"% "+y+"%";image.style.transform="scale("+zoom+")";frame.classList.toggle("is-zoomed",zoom>1);minus.disabled=!loaded||zoom<=1;plus.disabled=!loaded||zoom>=4;reset.disabled=!loaded||zoom<=1;}
    function setZoom(z){manual=zoom=Math.max(1,Math.min(4,z));if(zoom===1)x=y=50;paint();}
    function position(e){const rect=frame.getBoundingClientRect();x=clamp((e.clientX-rect.left)/rect.width*100);y=clamp((e.clientY-rect.top)/rect.height*100);paint();}
    function fallback(c){image.hidden=true;controls.hidden=true;hint.hidden=true;loaded=false;hasImage=false;frame.classList.remove("has-document");summary.hidden=false;summary.replaceChildren();const stamp=document.createElement("small");stamp.textContent="NACHWEIS · ZUSAMMENFASSUNG";const h=document.createElement("h4");h.textContent=c.title;const p=document.createElement("p");p.textContent=c.summary||c.detail||"";summary.append(stamp,h,p);if(c.quote){const q=document.createElement("blockquote");q.textContent=c.quote;summary.append(q);}status.textContent="Originalunterlage auf Anfrage.";paint();}
    const entries=items.map((c,i)=>{
      const b=document.createElement("button");b.type="button";b.className="reference-list-item";b.setAttribute("aria-pressed","false");
      const date=document.createElement("small");date.textContent=c.org;
      const name=document.createElement("strong");name.textContent=c.title;
      const marker=document.createElement("span");marker.className="reference-list-arrow";marker.setAttribute("aria-hidden","true");marker.innerHTML="<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 19Q5 8 19 8M14 3l5 5-5 5\"/></svg>";
      b.append(date,name,marker);nav.append(b);
      b.addEventListener("click",()=>choose(i,true));return b;
    });
    function choose(i,scrollOnMobile=false){
      if(active===i)return;active=i;const c=items[i];entries.forEach((b,j)=>b.setAttribute("aria-pressed",String(j===i)));org.textContent=c.org;title.textContent=c.title;image.onload=null;image.onerror=null;image.removeAttribute("src");image.hidden=true;summary.hidden=true;zoom=manual=1;x=y=50;loaded=false;
      const file=documentImages[c.id];hasImage=!!file;
      if(!file){fallback(c);}
      else{frame.classList.add("has-document");summary.hidden=true;image.hidden=false;image.alt=c.title+" – "+c.org;controls.hidden=false;hint.hidden=false;hint.textContent="Maus bewegen zum Vergrößern · auf Touch mit + und − zoomen";status.textContent=c.summary||c.detail||"";image.onload=()=>{if(active===i){loaded=true;paint();}};image.onerror=()=>{if(active===i)fallback(c);};image.src=encodeURI("assets/ref/"+file);paint();}
      if(scrollOnMobile&&matchMedia("(max-width:760px)").matches)preview.scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
    }
    frame.addEventListener("pointerenter",e=>{if(loaded&&e.pointerType==="mouse"){zoom=Math.max(manual,2.4);position(e);}});
    frame.addEventListener("pointermove",e=>{if(loaded&&zoom>1&&(e.pointerType==="mouse"||frame.hasPointerCapture(e.pointerId)))position(e);});
    frame.addEventListener("pointerleave",()=>{zoom=manual;if(zoom===1)x=y=50;paint();});
    frame.addEventListener("pointerdown",e=>{if(loaded&&e.pointerType!=="mouse"&&zoom>1){frame.setPointerCapture(e.pointerId);position(e);}});
    frame.addEventListener("keydown",e=>{if(!loaded)return;const moves={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]};if(moves[e.key]){if(zoom===1)setZoom(2.4);x=clamp(x+moves[e.key][0]);y=clamp(y+moves[e.key][1]);paint();}else if(e.key==="+"||e.key==="=")setZoom(zoom+.5);else if(e.key==="-")setZoom(zoom-.5);else if(e.key==="Escape"||e.key==="0")setZoom(1);else return;e.preventDefault();});
    frame.addEventListener("contextmenu",e=>{if(hasImage)e.preventDefault();});
    frame.addEventListener("dragstart",e=>e.preventDefault());
    minus.addEventListener("click",()=>setZoom(zoom-.5));plus.addEventListener("click",()=>setZoom(zoom+.5));reset.addEventListener("click",()=>setZoom(1));
    if(items.length)choose(Math.max(0,items.findIndex(c=>documentImages[c.id])));
  }
  renderReferences(d.credentials.filter(c=>!c.title.includes("Bloody Cover")));
  fetch("assets/ref/index.json").then(r=>{if(!r.ok)throw Error("Nachweisregister");return r.json();}).then(items=>{renderReferences(items.filter(c=>!c.title.includes("Bloody Cover")));}).catch(()=>{});
  const projects=document.getElementById("projectsGrid");
  const timeline=document.getElementById("timelineCluster");
  const careerCategories=["learning","brand","science","science","science","art"];
  function refreshProjectMedia() { /* Originalarbeiten erscheinen ausschließlich in ihren kuratierten Abschnitten. */ }
  const ns="http://www.w3.org/2000/svg";
  function buildTimeline() {
    timeline.querySelector(".career-thread")?.remove();
    const svg=document.createElementNS(ns,"svg"); svg.setAttribute("class","career-thread");svg.setAttribute("viewBox","0 0 100 600");svg.setAttribute("preserveAspectRatio","none");svg.setAttribute("aria-hidden","true");
    svg.innerHTML='<defs><linearGradient id="careerCopper" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#6b3017"/><stop offset=".35" stop-color="#f8c7a2"/><stop offset=".52" stop-color="#fff1d5"/><stop offset=".72" stop-color="#b66a40"/><stop offset="1" stop-color="#6c331a"/></linearGradient></defs><path d="M50 0 C 90 45 90 55 50 100 S 10 155 50 200 S 90 255 50 300 S 10 355 50 400 S 90 455 50 500 S 10 555 50 600" fill="none" stroke="url(#careerCopper)" stroke-width="2" vector-effect="non-scaling-stroke"/>';
    timeline.prepend(svg);
  }
  function bindCards() {
    projects.querySelectorAll(".float-bubble").forEach(card=>{
      const p=d.projects.find(x=>x.title===card.querySelector("h3")?.textContent);
      if(p) bind(card,p.category);
    });
    timeline.querySelectorAll(".float-bubble").forEach((card,i)=>bind(card,careerCategories[i]||"brand"));
    buildTimeline();refreshProjectMedia();
  }
  function bind(card,category){
    if(card.dataset.reflectionBound) return;
    card.dataset.reflectionBound="1"; card.tabIndex=0;



    card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();card.click();}});
  }
  bindCards();
  new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&n.matches(".float-bubble"))))bindCards();}).observe(projects,{childList:true});
  new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&n.matches(".float-bubble"))))bindCards();}).observe(timeline,{childList:true});
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  let queued=false;
  function scroll(){
    queued=false;
    ribbons.forEach(r=>{
      const rect=r.getBoundingClientRect();
      const f=Math.max(-1,Math.min(1,(rect.top+rect.height/2-innerHeight/2)/(innerHeight*.65)));
      r.style.setProperty("--reflection-shift",reduced?"0px":(f*85)+"px");
      r.style.setProperty("--shine-shift",reduced?"0%":(f*34)+"%");
    });
  }
  addEventListener("scroll",()=>{if(!queued){queued=true;requestAnimationFrame(scroll)}},{passive:true});
  addEventListener("resize",scroll);scroll();
  const sceneMap={hero:"brand",profile:"science",design:"brand",science:"science",art:"art",career:"print"};
  let activeScene="";
  const sections=[...document.querySelectorAll("[data-scene]")];
  const updateScene=()=>{
    const target=innerHeight*.42;
    const visible=sections.filter(s=>!s.hidden&&s.getClientRects().length);
    const chosen=visible.find(s=>{const r=s.getBoundingClientRect();return r.top<=target&&r.bottom>=target;})||visible.reduce((a,b)=>Math.abs(a.getBoundingClientRect().top-target)<Math.abs(b.getBoundingClientRect().top-target)?a:b,visible[0]);
    if(chosen&&chosen.dataset.scene!==activeScene){activeScene=chosen.dataset.scene;document.body.dataset.scene=activeScene;}
  };
  let sceneQueued=false;addEventListener("scroll",()=>{if(!sceneQueued){sceneQueued=true;requestAnimationFrame(()=>{sceneQueued=false;updateScene();});}},{passive:true});
  addEventListener("resize",updateScene);updateScene();
})();
