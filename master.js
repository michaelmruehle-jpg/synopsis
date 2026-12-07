/* Organische Kompetenzlandschaft, Reflexionsflächen und Timeline */
(() => {
  const d = window.PORTFOLIO_DATA;
  const landscape = document.getElementById("skillLandscape");
  const detail = document.getElementById("skillDetail");
  const buttons = [];
  const fallback = {
    brand:"assets/design/HerbaGlow-NRG-Produkt-key-visual.jpg", science:"assets/wiss/Zellen morbus fabry.jpg",
    motion:"assets/Impressione_Videroschnitt_Arbeitsplatz.jpg",art:"assets/illus/strangeness.jpg",
    web:"assets/dark-splat-2024.jpg",learning:"assets/darkanthurium.jpg",
    ai:"assets/splat_alternative.jpg", print:"assets/design/Journal.jpg"
  };
  const photos = {...fallback};
  const mediaGroups = {
    science:["assets/wiss/Zellen morbus fabry.jpg","assets/wiss/Mikrobiom-Darm.jpg","assets/wiss/Infografik_Lebenskreislauf_Babesiose.jpg"],
    art:["assets/illus/strangeness.jpg","assets/illus/Forelle.jpg","assets/illus/superbanana.jpg"],
    brand:["assets/design/HerbaGlow-NRG-Produkt-key-visual.jpg","assets/design/Event-Shooting.jpg","assets/design/Rollup-Starsem-Innoderm.jpg"],
    print:["assets/design/Journal.jpg","assets/design/Journal2.jpg","assets/design/Journal3.jpg"]
  };
  window.portfolioReflect = () => {};
  const surfaces = [];
  const base = document.querySelector(".ambient-stage");
  const ribbons = [...document.querySelectorAll(".copper-ribbon")];
  function addSurface(parent, cls) {
    const el = document.createElement("div"); el.className = cls; el.setAttribute("aria-hidden","true");
    const a = document.createElement("div"), b = document.createElement("div");
    a.className = b.className = "reflection-image";
    el.append(a,b); parent.append(el);
    const surface = {el,layers:[a,b],active:0}; surfaces.push(surface); return surface;
  }
  // Der Hintergrund bleibt unabhängig von der Hover-Interaktion.
  ribbons.forEach(r=>addSurface(r,"copper-reference"));
  let current = null, selected = 0;
  function reflect(category, force=false) {
    if (!photos[category] || (current===category && !force)) return;
    current=category;
    surfaces.forEach(s=>{
      const next=1-s.active;
      const layer=s.layers[next];
      const group=mediaGroups[category]||[photos[category]];
      layer.style.backgroundImage="none";
      layer.replaceChildren(...group.map(path=>{const el=document.createElement("span");el.style.backgroundImage='url("'+encodeURI(path)+'")';return el;}));
      s.layers[next].classList.add("visible");
      s.layers[s.active].classList.remove("visible");
      s.active=next;
    });
  }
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
    if(chosen&&chosen.dataset.scene!==activeScene){activeScene=chosen.dataset.scene;document.body.dataset.scene=activeScene;reflect(sceneMap[activeScene]);}
  };
  let sceneQueued=false;addEventListener("scroll",()=>{if(!sceneQueued){sceneQueued=true;requestAnimationFrame(()=>{sceneQueued=false;updateScene();});}},{passive:true});
  addEventListener("resize",updateScene);updateScene();
})();
