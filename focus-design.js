/* Fokusführung für Kompetenzen und Werdegang */
(() => {
 const data=window.PORTFOLIO_DATA;
 const landscape=document.getElementById("skillLandscape"), detail=document.getElementById("skillDetail");
 const timeline=document.getElementById("timelineCluster");
 const ns="http://www.w3.org/2000/svg";
 const visuals={
 brand:"assets/design/HerbaGlow-NRG-Produkt-key-visual.jpg",
 science:"assets/wiss/Zellen morbus fabry.jpg",
 motion:"assets/Impressione_Videroschnitt_Arbeitsplatz.jpg",
 art:"assets/illus/strangeness.jpg",
 web:null, learning:null, ai:null,
 print:"assets/design/Journal.jpg"
 };
 const icons={
 brand:'<rect x="4" y="5" width="16" height="14" rx="4"/><path d="M4 10h16M10 10v9"/>',
 science:'<ellipse cx="12" cy="12" rx="8" ry="5" transform="rotate(45 12 12)"/><ellipse cx="12" cy="12" rx="8" ry="5" transform="rotate(-45 12 12)"/><circle cx="12" cy="12" r="1"/>',
 learning:'<path d="M12 19c-3-3-6-4-9-3V5c4-1 7 0 9 3 2-3 5-4 9-3v11c-3-1-6 0-9 3zM12 8v11"/>',
 motion:'<rect x="3" y="5" width="18" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>',
 art:'<path d="M5 18c-2-5 1-12 7-14 5-2 10 2 9 7-1 4-6 3-7 6s-6 5-9 1z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7" r="1"/><circle cx="17" cy="9" r="1"/>',
 web:'<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M3 9h18m-14 4h4m-4 3h7"/>',
 ai:'<circle cx="12" cy="12" r="3"/><circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="m7 7 3 3m4 0 3-3M7 17l3-3m4 0 3 3"/>'
 };
 function icon(key){const el=document.createElementNS(ns,"svg");el.setAttribute("viewBox","0 0 24 24");el.setAttribute("class","skill-line-icon");el.setAttribute("aria-hidden","true");el.innerHTML=icons[key]||icons.brand;return el;}
 function visual(key,path){
  const el=document.createElement("div");el.className="focus-visual";
  if(path||visuals[key]){const img=document.createElement("img");img.src=encodeURI(path||visuals[key]);img.alt="";img.decoding="async";el.append(img);}
  else {el.classList.add("concept-visual");el.append(icon(key));const s=document.createElement("span");s.textContent=key==="learning"?"Lernwelten":key==="ai"?"Lokale KI":key==="web"?"Interface":"";el.append(s);}
  return el;
 }
 const skills=[...landscape.querySelectorAll(".skill-orb")];
 const section=landscape.closest("section");
 const line=document.createElementNS(ns,"svg");line.classList.add("skill-link");line.setAttribute("aria-hidden","true");
 line.innerHTML='<path class="skill-link-path" fill="none" stroke="#dcaa80" stroke-width="1"/><circle class="skill-link-start" r="5" fill="#fff5e6"/><circle class="skill-link-end" r="4" fill="#fff5e6"/>';
 section.append(line);
 let active=-1,pinned=false,hideTimer,mode="skills";
 const currentSkills=()=>mode==="software"?data.software:data.skills;
 const tones=["#966744","#857259","#a27b50","#855b44","#ad8a6e","#867562","#a56e48"];
 function drawLink(){
  if(active<0||detail.hidden)return;
  const r=section.getBoundingClientRect(),a=skills[active].getBoundingClientRect(),b=detail.getBoundingClientRect();
  const x=a.left+a.width*.5-r.left,y=a.bottom-r.top-6,ex=b.left-r.left+Math.min(42,b.width*.12),ey=b.top-r.top+12;
  line.setAttribute("viewBox","0 0 "+r.width+" "+r.height);
  line.querySelector("path").setAttribute("d","M"+x+" "+y+" C"+x+" "+(y+70)+" "+ex+" "+(ey-65)+" "+ex+" "+ey);
  for(const [cls,cx,cy] of [["start",x,y],["end",ex,ey]]){const dot=line.querySelector(".skill-link-"+cls);dot.setAttribute("cx",cx);dot.setAttribute("cy",cy);}
 }
 function show(i){
  clearTimeout(hideTimer);active=i;
  const s=currentSkills()[i];
  skills.forEach((b,j)=>{b.setAttribute("aria-pressed",String(i===j));b.classList.toggle("focus-active",i===j);});
  section.classList.add("skill-engaged");detail.hidden=false;detail.replaceChildren();
  const copy=document.createElement("div"),h=document.createElement("h3"),p=document.createElement("p");
  h.append(icon(s.category),document.createTextNode(s.title));p.textContent=s.detail;copy.append(h,p);
  if(s.tools){const list=document.createElement("dl");list.className="software-detail-list";s.tools.forEach(([name,description])=>{const dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=name;dd.textContent=description;list.append(dt,dd);});copy.append(list);}
  const a=document.createElement("a");a.href=s.category==="science"?"#wissenschaft":s.category==="art"?"#illustration":s.category==="brand"?"#designarbeiten":"#projekte";a.textContent="Arbeitsproben ansehen";copy.append(a);
  detail.append(copy,visual(s.category));requestAnimationFrame(drawLink);
 }
 function hide(){if(pinned)return;active=-1;section.classList.remove("skill-engaged");detail.hidden=true;skills.forEach(b=>{b.classList.remove("focus-active");b.setAttribute("aria-pressed","false");});}
 function later(){clearTimeout(hideTimer);hideTimer=setTimeout(hide,180);}
 // Clone to remove the previous selection handlers.
 skills.forEach((old,i)=>{const b=old.cloneNode(true);old.replaceWith(b);skills[i]=b;b.style.setProperty("--orb-tone",tones[i]);b.prepend(icon(data.skills[i].category));b.setAttribute("aria-pressed","false");b.addEventListener("pointerenter",e=>{if(e.pointerType!=="touch"){pinned=false;show(i);}});b.addEventListener("pointerleave",later);b.addEventListener("focus",()=>show(i));b.addEventListener("blur",later);b.addEventListener("click",()=>{if(pinned&&active===i){pinned=false;hide();}else{pinned=true;show(i);}});});
 detail.addEventListener("pointerenter",()=>clearTimeout(hideTimer));detail.addEventListener("pointerleave",later);detail.addEventListener("focusin",()=>clearTimeout(hideTimer));detail.addEventListener("focusout",later);
 section.addEventListener("keydown",e=>{if(e.key==="Escape"){pinned=false;hide();}});
 document.addEventListener("pointerdown",e=>{if(!section.contains(e.target)){pinned=false;hide();}});
 addEventListener("resize",drawLink);addEventListener("scroll",()=>{if(active>=0)drawLink();},{passive:true});
 hide();
 // Switch the same seven organic fields between disciplines and practical tools.
 const switcher=document.createElement("div");switcher.className="skill-switcher";switcher.setAttribute("role","group");switcher.setAttribute("aria-label","Ansicht der Kompetenzen");
 const modes=[["skills","Kompetenzfelder"],["software","Software & Technologien"]];
 const controls=modes.map(([key,label])=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.setAttribute("aria-pressed",String(key===mode));b.addEventListener("click",()=>setMode(key));switcher.append(b);return b;});
 landscape.before(switcher);
 function setMode(key){
   if(mode===key)return;
   clearTimeout(hideTimer);pinned=false;hide();mode=key;
   controls.forEach((b,i)=>b.setAttribute("aria-pressed",String(modes[i][0]===key)));
   const items=currentSkills();
   skills.forEach((b,i)=>{const s=items[i];b.querySelector("strong").textContent=s.title;b.querySelector("span").textContent=s.short;b.querySelector(".skill-line-icon")?.replaceWith(icon(s.category));});
   landscape.dataset.mode=key;
 }
 // Career layout: one row per station, with a central year marker.
 const careerVisuals=[null,"assets/design/Botox-Info_medX.png","assets/wiss/Zellen morbus fabry.jpg","assets/design/Journal.jpg","assets/wiss/Infografik_Lebenskreislauf_Babesiose.jpg","assets/illus/strangeness.jpg"];
 const careerKeys=["learning","brand","science","print","science","art"];
 function buildCareer(){
  if(timeline.dataset.focusBuilt==="yes"&&timeline.querySelector(".career-row"))return;
  const cards=[...timeline.querySelectorAll(":scope > .float-bubble")];if(!cards.length)return;
  timeline.dataset.focusBuilt="yes";
  timeline.querySelectorAll(".career-thread").forEach(e=>e.remove());
  const svg=document.createElementNS(ns,"svg");svg.classList.add("career-flow");svg.setAttribute("aria-hidden","true");svg.innerHTML='<defs><linearGradient id="flowCopper" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#885132"/><stop offset=".25" stop-color="#ffdfb6"/><stop offset=".5" stop-color="#af704d"/><stop offset=".75" stop-color="#ffe4c5"/><stop offset="1" stop-color="#925632"/></linearGradient></defs><path fill="none" stroke="url(#flowCopper)" stroke-width="1.5"/>';timeline.prepend(svg);
  const parallel=document.createElementNS(ns,"path");parallel.setAttribute("class","freelance-flow");parallel.setAttribute("fill","none");parallel.setAttribute("stroke","#e0a879");parallel.setAttribute("stroke-width","1.5");svg.append(parallel);
  const rows=[];let selected=null,locked=false,timer;
  function clear(){if(locked)return;selected=null;timeline.classList.remove("career-engaged");rows.forEach(row=>row.classList.remove("career-active"));}
  function activate(row){clearTimeout(timer);selected=row;timeline.classList.add("career-engaged");rows.forEach(r=>r.classList.toggle("career-active",r===row));const holder=row.querySelector(".career-keyvisual");if(!holder.firstChild)holder.append(visual(careerKeys[rows.indexOf(row)]||"brand",careerVisuals[rows.indexOf(row)]));}
  function schedule(){clearTimeout(timer);timer=setTimeout(clear,160);}
  cards.forEach((card,i)=>{
   if(/seit 2004/i.test(data.experience[i].period)){card.remove();return;}
   const e=data.experience[i];const row=document.createElement("div");row.className="career-row "+(i%2?"right":"left");
   const marker=document.createElement("button");marker.type="button";marker.className="career-year";marker.textContent=e.period.replace("Seit 01/","Seit ").replace(" bis "," / ");marker.setAttribute("aria-label",e.period+" "+e.org);
   const meta=card.querySelector(".project-meta span:last-child");if(meta)meta.textContent=e.org;
   const kv=document.createElement("div");kv.className="career-keyvisual";
   row.append(card,marker,kv);timeline.append(row);rows.push(row);
   row.addEventListener("pointerenter",e=>{if(e.pointerType!=="touch"){locked=false;activate(row);}});row.addEventListener("pointerleave",schedule);
   row.addEventListener("focusin",()=>activate(row));row.addEventListener("focusout",schedule);
   row.addEventListener("click",()=>{if(locked&&selected===row){locked=false;clear();}else{locked=true;activate(row);}});
  });
  const freelance=document.createElement("article");freelance.className="freelance-note";const entry=data.experience.find(e=>/seit 2004/i.test(e.period));freelance.innerHTML="<span class=\"freelance-dot\"></span><strong>2004 bis heute</strong><h3>Parallel freiberuflich tätig</h3>";const fp=document.createElement("p");fp.textContent=entry?entry.short+" "+entry.extra:"Freischaffende Illustration und Grafik neben den beruflichen Stationen.";freelance.append(fp);timeline.append(freelance);
  document.addEventListener("pointerdown",e=>{if(!timeline.contains(e.target)){locked=false;clear();}});
  timeline.addEventListener("keydown",e=>{if(e.key==="Escape"){locked=false;clear();}});
  function draw(){
   const b=timeline.getBoundingClientRect();const pts=rows.map(row=>{const r=row.querySelector(".career-year").getBoundingClientRect();return [r.left+r.width/2-b.left,r.top+r.height/2-b.top];});if(!pts.length)return;
   const start=[pts[0][0],0],end=[pts.at(-1)[0],b.height];const all=[start,...pts,end];let path="M"+start.join(" ");
   for(let i=1;i<all.length;i++){const a=all[i-1],z=all[i],m=(a[1]+z[1])/2;path+=" C "+a[0]+" "+m+" "+z[0]+" "+m+" "+z[0]+" "+z[1];}
   svg.setAttribute("viewBox","0 0 "+b.width+" "+b.height);svg.querySelector("path").setAttribute("d",path);
   const mobile=matchMedia("(max-width:750px)").matches;const offset=mobile?-12:15;const shifted=all.map(([x,y])=>[x+offset,y]);let second="M"+shifted[0].join(" ");for(let i=1;i<shifted.length;i++){const a=shifted[i-1],z=shifted[i],m=(a[1]+z[1])/2;second+=" C "+a[0]+" "+m+" "+z[0]+" "+m+" "+z[0]+" "+z[1];}parallel.setAttribute("d",second);
  }
  new ResizeObserver(draw).observe(timeline);rows.forEach(row=>new ResizeObserver(draw).observe(row));requestAnimationFrame(draw);
 }
 buildCareer();
 new MutationObserver(()=>{if(timeline.querySelector(":scope > .float-bubble")){timeline.dataset.focusBuilt="no";buildCareer();}}).observe(timeline,{childList:true});
})();