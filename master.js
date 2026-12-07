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
  const panels=[];let panel=null;
  [...main.children].forEach(child=>{
    if(child.classList.contains("copper-ribbon")){panel=null;return;}
    if(!panel){panel=document.createElement("div");panel.className="scene-panel";const src=presets[panels.length%presets.length];if(src)panel.style.setProperty("--panel-image",'url("'+encodeURI("assets/"+src)+'")');else panel.classList.add("scene-solid");main.insertBefore(panel,child);panels.push(panel);}
    panel.append(child);
  });
  if(matchMedia("(hover:hover) and (pointer:fine)").matches&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
    panels.forEach(p=>{p.addEventListener("pointermove",e=>{const r=p.getBoundingClientRect();p.style.setProperty("--panel-x",((e.clientX-r.left)/r.width-.5)*18+"px");p.style.setProperty("--panel-y",((e.clientY-r.top)/r.height-.5)*14+"px");},{passive:true});p.addEventListener("pointerleave",()=>{p.style.setProperty("--panel-x","0px");p.style.setProperty("--panel-y","0px");});});
  }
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
  const dialog=document.createElement("dialog");dialog.className="work-lightbox reference-dialog";
  const close=document.createElement("button");close.type="button";close.className="work-close";close.textContent="Schließen ×";
  const content=document.createElement("div");dialog.append(close,content);document.body.append(dialog);
  close.addEventListener("click",()=>dialog.close());
  dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
  function renderReferences(items){
    list.replaceChildren();
    items.forEach((c,i)=>{
      const a=document.createElement("button");a.type="button";a.className="reference-orb";a.style.setProperty("--phase",(-i*2.7)+"s");
      const small=document.createElement("small");small.textContent=c.org;
      const h=document.createElement("strong");h.textContent=c.title;
      const hint=document.createElement("span");hint.textContent="Nachweis ansehen";
      a.append(small,h,hint);list.append(a);
      a.addEventListener("click",()=>{
        content.replaceChildren();
        const org=document.createElement("small");org.textContent=c.org;
        const heading=document.createElement("h2");heading.textContent=c.title;
        const p=document.createElement("p");p.textContent=c.summary||c.detail||"";
        content.append(org,heading);
        if(c.quote){const q=document.createElement("blockquote");q.textContent=c.quote;content.append(q);}
        content.append(p);
        if(c.document){const link=document.createElement("a");link.href=c.document;link.target="_blank";link.rel="noopener";link.textContent="Dokument öffnen";content.append(link);}
        else {const note=document.createElement("p");note.className="reference-note";note.textContent="Zusammenfassung des Nachweises. Das Original stelle ich bei Bedarf persönlich zur Verfügung.";content.append(note);}
        dialog.showModal();
      });
    });
  }
  renderReferences(d.credentials);
  fetch("assets/ref/index.json").then(r=>{if(!r.ok)throw Error("Nachweisregister");return r.json();}).then(items=>{const award=d.credentials.find(c=>c.title.includes("Bloody Cover"));if(award)items.push(award);renderReferences(items);}).catch(()=>{});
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
