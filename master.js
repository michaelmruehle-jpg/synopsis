/* Organische Kompetenzlandschaft, Reflexionsflächen und Timeline */
(() => {
  const d = window.PORTFOLIO_DATA;
  const landscape = document.getElementById("skillLandscape");
  const detail = document.getElementById("skillDetail");
  const buttons = [];
  const fallback = {
    brand:"assets/dark-splat-2024.jpg", science:"assets/A-Muelleri_alt.jpg",
    motion:"assets/Impressione_Videroschnitt_Arbeitsplatz.jpg",art:"assets/Illustration_tucan.png",
    web:"assets/dark-splat-2024.jpg",learning:"assets/darkanthurium.jpg",
    ai:"assets/splat_alternative.jpg", print:"assets/Illustration_tucan.png"
  };
  const photos = Object.fromEntries(Object.keys(fallback).map(k => [k, fallback[k]]));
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
  addSurface(base,"ambient-reference");
  ribbons.forEach(r=>addSurface(r,"copper-reference"));
  let current = null, selected = 0;
  function reflect(category, force=false) {
    if (!photos[category] || (current===category && !force)) return;
    current=category;
    surfaces.forEach(s=>{
      const next=1-s.active;
      s.layers[next].style.backgroundImage='url("'+photos[category]+'")';
      s.layers[next].classList.add("visible");
      s.layers[s.active].classList.remove("visible");
      s.active=next;
    });
  }
  // Prefer extracted portfolio images when installed, otherwise use existing media.
  Object.keys(fallback).forEach(k=>{
    const url="assets/portfolio/"+k+".jpg";
    const img=new Image();
    img.onload=()=>{photos[k]=url; if(current===k) reflect(k,true); refreshProjectMedia();};
    img.src=url;
  });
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
    reflect(s.category);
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
  select(0);
  const list = document.getElementById("credentialsList");
  d.credentials.forEach(c => {
    const a = document.createElement("article");
    const h = document.createElement("h3"); h.textContent = c.title;
    const small = document.createElement("small"); small.textContent = c.org;
    const p = document.createElement("p"); p.textContent = c.detail;
    a.append(small,h,p); list.append(a);
  });
  const projects=document.getElementById("projectsGrid");
  const timeline=document.getElementById("timelineCluster");
  const careerCategories=["learning","brand","science","science","science","art"];
  function refreshProjectMedia() {
    projects.querySelectorAll(".float-bubble").forEach(card=>{
      const p=d.projects.find(x=>x.title===card.querySelector("h3")?.textContent);
      if(!p||p.placeholder) return;
      let img=card.querySelector(".portfolio-thumb");
      if(photos[p.category]===fallback[p.category]) return;
      if(!img) {img=document.createElement("img");img.className="portfolio-thumb";img.loading="lazy";img.alt="Arbeitsproben: "+p.title;card.querySelector(".blob-content").prepend(img);}
      img.src=photos[p.category];
    });
  }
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
    card.addEventListener("pointerenter",()=>reflect(category));
    card.addEventListener("focus",()=>reflect(category));
    card.addEventListener("click",()=>reflect(category));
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
})();
