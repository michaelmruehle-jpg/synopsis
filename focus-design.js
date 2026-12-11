/* Fokusführung für Kompetenzen und Werdegang */
(() => {
 const data=window.PORTFOLIO_DATA;
 const landscape=document.getElementById("skillLandscape"), detail=document.getElementById("skillDetail");
 const timeline=document.getElementById("timelineCluster");
 const ns="http://www.w3.org/2000/svg";
 const visuals={
 brand:"assets/Scocial_mediaundJournal.png",
 science:"assets/Wissenschaftsanalyse.png",
 motion:"assets/Copper Creative Workstation Setup.png",
 art:"assets/BuchundKunst.png",
 web:"assets/UX_Wordpress.png",
 learning:"assets/E-Learning.png",
 ai:"assets/ComfyUI_KI.png",
 print:"assets/Scocial_mediaundJournal.png"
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
  const el=document.createElement("div");el.className="focus-visual"+(!path&&visuals[key]?.endsWith(".png")?" skill-cutout":"");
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
  const above=matchMedia("(max-width:750px)").matches&&detail.nextElementSibling===landscape;const x=a.left+a.width*.5-r.left,y=(above?a.top+6:a.bottom-6)-r.top,ex=b.left-r.left+Math.min(42,b.width*.12),ey=(above?b.bottom-12:b.top+12)-r.top;const dir=above?-1:1;
  line.setAttribute("viewBox","0 0 "+r.width+" "+r.height);
  line.querySelector("path").setAttribute("d","M"+x+" "+y+" C"+x+" "+(y+70*dir)+" "+ex+" "+(ey-65*dir)+" "+ex+" "+ey);
  for(const [cls,cx,cy] of [["start",x,y],["end",ex,ey]]){const dot=line.querySelector(".skill-link-"+cls);dot.setAttribute("cx",cx);dot.setAttribute("cy",cy);}
 }
 function placeDetail(i){const above=matchMedia("(max-width:750px)").matches&&i<Math.ceil(skills.length/2);if(above)landscape.before(detail);else landscape.after(detail);}
 // Animate only the desktop detail box's occupied height; never move mobile touch targets.
 const smoothDetails=matchMedia("(min-width:751px) and (hover:hover) and (prefers-reduced-motion:no-preference)");
 let sizeMotion=null,linkMotion=0;
 function clearDetailMotion(){if(sizeMotion){sizeMotion.cancel();sizeMotion=null;}cancelAnimationFrame(linkMotion);linkMotion=0;}
 function followLink(){drawLink();if(sizeMotion)linkMotion=requestAnimationFrame(followLink);}
 function morphDetail(from,to,closing=false){
  if(!smoothDetails.matches||typeof detail.animate!=="function"||Math.abs(from.height-to.height)<2&&!closing)return false;
  clearDetailMotion();
  const frames=[from,to].map(v=>({height:v.height+"px",minHeight:"0px",paddingTop:v.pt+"px",paddingBottom:v.pb+"px",marginTop:v.mt+"px",marginBottom:v.mb+"px",overflow:"hidden",opacity:v.opacity}));
  const motion=detail.animate(frames,{duration:closing?220:280,easing:"cubic-bezier(.22,.7,.25,1)"});
  sizeMotion=motion;
  motion.onfinish=()=>{if(sizeMotion!==motion)return;sizeMotion=null;if(closing&&active<0)detail.hidden=true;motion.cancel();drawLink();};
  if(!closing)followLink();return true;
 }
 function detailMetrics(){const c=getComputedStyle(detail);return {height:detail.hidden?0:detail.getBoundingClientRect().height,pt:parseFloat(c.paddingTop)||0,pb:parseFloat(c.paddingBottom)||0,mt:parseFloat(c.marginTop)||0,mb:parseFloat(c.marginBottom)||0,opacity:1};}
 const emptyMetrics={height:0,pt:0,pb:0,mt:0,mb:0,opacity:0};
 function show(i){
  clearTimeout(hideTimer);if(active===i&&!detail.hidden)return;const from=detail.hidden?emptyMetrics:detailMetrics();clearDetailMotion();active=i;placeDetail(i);
  const s=currentSkills()[i];
  skills.forEach((b,j)=>{b.setAttribute("aria-pressed",String(i===j));b.classList.toggle("focus-active",i===j);});
  section.classList.add("skill-engaged");detail.hidden=false;detail.replaceChildren();
  const copy=document.createElement("div"),h=document.createElement("h3"),p=document.createElement("p");
  h.append(icon(s.category),document.createTextNode(s.title));p.textContent=s.detail;copy.append(h,p);
  if(s.tools){const list=document.createElement("dl");list.className="software-detail-list";s.tools.forEach(([name,description])=>{const dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=name;dd.textContent=description;list.append(dt,dd);});copy.append(list);}
  const a=document.createElement("a");a.href=s.category==="science"?"#wissenschaft":s.category==="art"?"#illustration":s.category==="brand"?"#designarbeiten":"#projekte";a.textContent="Arbeitsproben ansehen";copy.append(a);
  detail.append(copy,visual(s.category));if(smoothDetails.matches)morphDetail(from,detailMetrics());requestAnimationFrame(drawLink);
 }
 function hide(immediate=false){if(pinned)return;if(active<0&&!immediate)return;const from=detailMetrics();clearDetailMotion();active=-1;section.classList.remove("skill-engaged");skills.forEach(b=>{b.classList.remove("focus-active");b.setAttribute("aria-pressed","false");});if(immediate||!morphDetail(from,emptyMetrics,true))detail.hidden=true;}
 function later(){clearTimeout(hideTimer);hideTimer=setTimeout(hide,180);}
 // Clone to remove the previous selection handlers.
 skills.forEach((old,i)=>{const b=old.cloneNode(true);old.replaceWith(b);skills[i]=b;b.style.setProperty("--orb-tone",tones[i]);b.prepend(icon(data.skills[i].category));b.setAttribute("aria-pressed","false");b.addEventListener("pointerenter",e=>{if(e.pointerType!=="touch"){pinned=false;show(i);}});b.addEventListener("pointerleave",later);b.addEventListener("focus",()=>show(i));b.addEventListener("blur",later);b.addEventListener("click",()=>{if(pinned&&active===i){pinned=false;hide();}else{pinned=true;show(i);}});});
 detail.addEventListener("pointerenter",()=>clearTimeout(hideTimer));detail.addEventListener("pointerleave",later);detail.addEventListener("focusin",()=>clearTimeout(hideTimer));detail.addEventListener("focusout",later);
 section.addEventListener("keydown",e=>{if(e.key==="Escape"){pinned=false;hide();}});
 document.addEventListener("pointerdown",e=>{if(!section.contains(e.target)){pinned=false;hide();}});
 addEventListener("resize",()=>{clearDetailMotion();if(active>=0){placeDetail(active);requestAnimationFrame(drawLink);}else detail.hidden=true;});addEventListener("scroll",()=>{if(active>=0)drawLink();},{passive:true});
 hide(true);
 // Switch the same seven organic fields between disciplines and practical tools.
 const switcher=document.createElement("div");switcher.className="skill-switcher";switcher.setAttribute("role","group");switcher.setAttribute("aria-label","Ansicht der Kompetenzen");
 const modes=[["skills","Kompetenzfelder"],["software","Software & Technologien"]];
 const controls=modes.map(([key,label])=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.setAttribute("aria-pressed",String(key===mode));b.addEventListener("click",()=>setMode(key));switcher.append(b);return b;});
 landscape.before(switcher);
 function setMode(key){
   if(mode===key)return;
   clearTimeout(hideTimer);pinned=false;hide(true);mode=key;
   controls.forEach((b,i)=>b.setAttribute("aria-pressed",String(modes[i][0]===key)));
   const items=currentSkills();
   skills.forEach((b,i)=>{const s=items[i];b.querySelector("strong").textContent=s.title;b.querySelector("span").textContent=s.short;b.querySelector(".skill-line-icon")?.replaceWith(icon(s.category));});
   landscape.dataset.mode=key;
 }
 // Career layout: one row per station, with a central year marker.
 const careerVisuals=[null,null,null,null,null,null];
 const stationLogos=e=>{
 const org=e.org||"";
 if(/VOREST/i.test(org))return [["VOREST AG_Logo.jpg","VOREST AG"]];
 if(/Seit 2004 bis heute|Carlsen.*SOLIBRO/i.test(org))return [["Carlsen_Comics_Logo.webp","Carlsen Comics"],["SOLIBRO_Logo.png","SOLIBRO"],["MESOLT_Logo.jpg","MESOLT"],["WEFRA LIFE_Logo.jpg","WEFRA LIFE"],["Logo_KIT.svg.png","KIT"]];
 if(/Gymnasium/i.test(org))return [["Gymnasium_Logo.png","Gymnasium Karlsbad"]];
 if(/SRH/i.test(org))return [["SRH_Klinikum.jpg","SRH Klinikum"]];
 if(/Scherer|MedX/i.test(org))return [["Scherer-Gruppe-Logo-final.png","Scherer Gruppe"],["MEDX-Brand-1080p.png","MedX"],["Haarfreiheit Logo dunkelbraun lila.webp","Haarfreiheit"]];
 if(/convergo/i.test(org))return [["convergo-Logo-für-orange-BG.png","convergo"]];
 if(/sgd|Studiengemeinschaft/i.test(org))return [["Logo_SGD.jpg","sgd"]];
 if(/KIT|Universität Karlsruhe/i.test(org))return [["Logo_KIT.svg.png","KIT"]];
 return [];
 };
 function logoVisual(file,name,grouped=false){
   const wrap=document.createElement("figure");wrap.className=grouped?"career-logo":"career-logo career-logo-soft";wrap.setAttribute("aria-label",name);
   const img=document.createElement("img");img.alt=name;img.decoding="async";if(/^(SOLIBRO_Logo\.png|MESOLT_Logo\.jpg|WEFRA LIFE_Logo\.jpg)$/i.test(file))img.classList.add("career-logo-rounded");
   img.addEventListener("load",()=>{try{const c=document.createElement("canvas");c.width=48;c.height=48;const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0,48,48);const p=ctx.getImageData(0,0,48,48).data;let edge=0,white=0,transparent=0;for(let y=0;y<48;y++)for(let x=0;x<48;x++){if(x!==0&&x!==47&&y!==0&&y!==47)continue;const i=(y*48+x)*4;edge++;if(p[i+3]<35)transparent++;else if(p[i]>235&&p[i+1]>235&&p[i+2]>235)white++;}if(transparent/edge<.15&&white/edge>.7){if(!grouped){wrap.classList.add("career-logo-white");wrap.classList.remove("career-logo-soft");}img.classList.add("career-logo-rounded");}else if(transparent/edge>.15&&!/^(SOLIBRO_Logo\.png|MESOLT_Logo\.jpg|WEFRA LIFE_Logo\.jpg)$/i.test(file)){img.classList.remove("career-logo-rounded");}}catch(e){}});
   img.src=encodeURI("assets/ref/"+file);wrap.append(img);return wrap;
 }
 const careerKeys=["learning","brand","science","print","science","art"];
 function buildCareer(){
  if(timeline.dataset.focusBuilt==="yes"&&timeline.querySelector(".career-row"))return;
  const cards=[...timeline.querySelectorAll(":scope > .float-bubble")];if(!cards.length)return;
  timeline.dataset.focusBuilt="yes";
  timeline.querySelectorAll(".career-thread").forEach(e=>e.remove());
  const svg=document.createElementNS(ns,"svg");svg.classList.add("career-flow");svg.setAttribute("aria-hidden","true");svg.innerHTML='<defs><linearGradient id="flowCopper" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#885132"/><stop offset=".25" stop-color="#ffdfb6"/><stop offset=".5" stop-color="#af704d"/><stop offset=".75" stop-color="#ffe4c5"/><stop offset="1" stop-color="#925632"/></linearGradient></defs><path fill="none" stroke="url(#flowCopper)" stroke-width="1.5"/>';timeline.prepend(svg);
  const makePath=(cls,stroke,width)=>{const p=document.createElementNS(ns,"path");p.setAttribute("class",cls);p.setAttribute("fill","none");p.setAttribute("stroke",stroke);p.setAttribute("stroke-width",width);svg.append(p);return p;};
  const fade=document.createElementNS(ns,"linearGradient");fade.id="freelanceFade";fade.setAttribute("gradientUnits","userSpaceOnUse");fade.innerHTML='<stop offset="0" stop-color="#d5a17b" stop-opacity=".65"/><stop offset=".72" stop-color="#d5a17b" stop-opacity=".4"/><stop offset="1" stop-color="#d5a17b" stop-opacity="0"/>';svg.querySelector("defs").append(fade);
  const endpoints=[0,1].map(()=>{const p=document.createElementNS(ns,"path");p.setAttribute("class","career-end-blob");p.setAttribute("d","M-8 -3 C-8 -8 -2 -10 3 -8 C9 -7 10 -1 7 4 C5 9 -2 9 -6 6 C-9 4 -10 0 -8 -3Z");svg.append(p);return p;});
  const endDots=[0,1].map(()=>{const c=document.createElementNS(ns,"circle");c.setAttribute("class","career-end-dot");c.setAttribute("r","3.4");svg.append(c);return c;});
  const parallel=makePath("freelance-flow","url(#freelanceFade)",".8");
  const educationFlow=makePath("education-flow","#cfa17c",".85");educationFlow.setAttribute("opacity",".62");
  const rows=[];let selected=null,locked=false,timer,ascending=true;
  const compact=matchMedia("(max-width:750px), (hover:none)");
  const dialog=document.createElement("dialog");dialog.className="career-detail-dialog";dialog.setAttribute("aria-label","Details zur beruflichen Station");document.body.append(dialog);
  let returnFocus=null;
  dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener("close",()=>{returnFocus?.focus({preventScroll:true});});
  function openStation(e,row){
    if(dialog.open)return;
    clearTimeout(timer);locked=false;clear();returnFocus=row.querySelector(".career-year");
    const content=document.createElement("div");content.className="career-detail-content";
    const close=document.createElement("button");close.type="button";close.className="career-detail-close";close.textContent="×";close.setAttribute("aria-label","Details schließen");close.addEventListener("click",()=>dialog.close());
    const period=document.createElement("div");period.className="eyebrow";period.textContent=e.period;
    const h=document.createElement("h2");h.textContent=e.role;
    const org=document.createElement("p");org.className="career-detail-org";org.textContent=e.org||"";
    content.append(close,period,h,org);
    for(const value of [e.short,e.extra])if(value){const p=document.createElement("p");p.textContent=value;content.append(p);}
    const logos=stationLogos(e);if(logos.length){const holder=document.createElement("div");holder.className="career-logo-holder"+(logos.length>1?" career-logo-multiple":"");for(const [file,name] of logos)holder.append(logoVisual(file,name,logos.length>1));content.append(holder);}
    dialog.replaceChildren(content);if(!dialog.open){dialog.showModal();dialog.scrollTop=0;close.focus({preventScroll:true});}
  }
  const entry=data.experience.find(e=>/seit 2004/i.test(e.period));
  const uni=data.education.find(e=>/Biologie/i.test(e.role));
  const sgd=data.education.find(e=>/Werbegrafik/i.test(e.role));
  function clear(){if(locked)return;selected=null;timeline.classList.remove("career-engaged");rows.forEach(row=>row.classList.remove("career-active"));}
  function activate(row){clearTimeout(timer);selected=row;timeline.classList.add("career-engaged");rows.forEach(r=>r.classList.toggle("career-active",r===row));const holder=row.querySelector(".career-keyvisual");if(holder&&!holder.firstChild){const logos=JSON.parse(row.dataset.logos||"[]");holder.classList.toggle("career-logo-multiple",logos.length>1);for(const [file,name] of logos)holder.append(logoVisual(file,name,logos.length>1));}}
  function schedule(){clearTimeout(timer);timer=setTimeout(clear,160);}
  function makeCard(e){const card=document.createElement("article");card.className="float-bubble";const body=document.createElement("div");body.className="blob-content";const meta=document.createElement("div");meta.className="project-meta";meta.textContent=e.org||"";const h=document.createElement("h3");h.textContent=e.role;body.append(meta,h);if(e.short){const p=document.createElement("p");p.textContent=e.short;body.append(p);}if(e.extra){const p=document.createElement("p");p.textContent=e.extra;body.append(p);}card.append(body);return card;}
  function add(e,card,category,kind="",imagePath=""){
   const row=document.createElement("div");row.className="career-row";row.dataset.kind=kind;row.dataset.category=category;row.dataset.visual=imagePath||"";row.dataset.logos=JSON.stringify(stationLogos(e));
   const marker=document.createElement("button");marker.type="button";marker.className="career-year";marker.textContent=e.period.replace("Seit 01/","Seit ").replace(" bis "," / ");marker.setAttribute("aria-label",e.period+" "+e.role);
   const meta=card.querySelector(".project-meta");if(meta){meta.replaceChildren();const dot=document.createElement("span");dot.className="career-station-dot";dot.setAttribute("aria-hidden","true");const label=document.createElement("span");label.textContent=e.org||"";meta.append(dot,label);}
   const kv=document.createElement("div");kv.className="career-keyvisual career-logo-holder";if(!stationLogos(e).length)kv.hidden=true;
   card.tabIndex=0;card.setAttribute("role","button");card.setAttribute("aria-label",e.role+" – Details");card.addEventListener("keydown",ev=>{if((ev.key==="Enter"||ev.key===" ")&&!card.dataset.reflectionBound){ev.preventDefault();card.click();}});row.append(card,marker,kv);rows.push(row);
   row.addEventListener("pointerenter",e=>{if(!compact.matches&&e.pointerType!=="touch"){locked=false;activate(row);}});row.addEventListener("pointerleave",schedule);
   row.addEventListener("focusin",()=>{if(!compact.matches)activate(row);});row.addEventListener("focusout",schedule);
   row.addEventListener("click",ev=>{if(compact.matches){ev.preventDefault();ev.stopPropagation();openStation(e,row);return;}if(locked&&selected===row){locked=false;clear();}else{locked=true;activate(row);}});
  }
  const [school,civil]=data.earlyCareer;
  add(school,makeCard(school),"learning","early");
  const free={...entry,period:"2004",role:"Parallel freiberuflich tätig",org:"Seit 2004 bis heute"};
  add(free,makeCard(free),"art","freelance",careerVisuals[5]);
  add(civil,makeCard(civil),"learning","early");
  if(uni){const e={...uni,short:uni.detail};add(e,makeCard(e),"science");}
  cards.forEach((card,i)=>{if(/seit 2004/i.test(data.experience[i].period))card.remove();});
  for(let i=cards.length-1;i>=0;i--){const e=data.experience[i];if(/seit 2004/i.test(e.period))continue;
   add(e,cards[i],careerKeys[i]||"brand",i===3?"convergo-start":i===2?"convergo-end":"",careerVisuals[i]);
   if(i===3&&sgd){const e={...sgd,short:sgd.detail};add(e,makeCard(e),"brand","sgd");}
  }
  const switcher=document.createElement("div");switcher.className="skill-switcher career-switcher";switcher.setAttribute("role","group");switcher.setAttribute("aria-label","Reihenfolge der Stationen");
  timeline.before(switcher);
  const controls=["Neueste unten ↓","Neueste oben ↑"].map((label,i)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.addEventListener("click",()=>{ascending=i===0;layout();});switcher.append(b);return b;});
  function layout(){locked=false;clear();const ordered=ascending?rows:[...rows].reverse();let n=0;ordered.forEach(row=>{const kind=row.dataset.kind;const side=kind==="freelance"?"right":kind==="sgd"?"left":n++%2?"right":"left";row.classList.toggle("left",side==="left");row.classList.toggle("right",side==="right");row.classList.toggle("career-branch",kind==="freelance"||kind==="sgd");timeline.append(row);});controls.forEach((b,i)=>b.setAttribute("aria-pressed",String((i===0)===ascending)));requestAnimationFrame(draw);}
  document.addEventListener("pointerdown",e=>{if(!timeline.contains(e.target)){locked=false;clear();}});
  timeline.addEventListener("keydown",e=>{if(e.key==="Escape"){locked=false;clear();}});
  function curve(pts){if(!pts.length)return "";let p="M"+pts[0].join(" ");for(let i=1;i<pts.length;i++){const a=pts[i-1],z=pts[i],m=(a[1]+z[1])/2;p+=" C "+a[0]+" "+m+" "+z[0]+" "+m+" "+z[0]+" "+z[1];}return p;}
  function draw(){
   const b=timeline.getBoundingClientRect();if(!b.width)return;
   const mobile=matchMedia("(max-width:750px)").matches;
   const point=row=>{const r=row.querySelector(".career-year").getBoundingClientRect();return [r.left+r.width/2-b.left,r.top+r.height/2-b.top];};
   const main=rows.filter(r=>!r.classList.contains("career-branch"));const pts=main.map(point).sort((a,b)=>a[1]-b[1]);if(!pts.length)return;
   const freeRow=rows.find(r=>r.dataset.kind==="freelance"),sgdRow=rows.find(r=>r.dataset.kind==="sgd");
   const spineX=mobile?pts[0][0]:b.width/2;
   const f=point(freeRow),junction=[spineX,f[1]];
   pts.push(junction);if(sgdRow)pts.push([spineX,point(sgdRow)[1]]);pts.sort((a,b)=>a[1]-b[1]);
   svg.setAttribute("viewBox","0 0 "+b.width+" "+b.height);
   svg.querySelector("path").setAttribute("d",curve([[pts[0][0],10],...pts,[pts.at(-1)[0],b.height-10]]));endpoints[0].setAttribute("transform","translate("+pts[0][0]+" 10)");endpoints[1].setAttribute("transform","translate("+pts.at(-1)[0]+" "+(b.height-10)+")");
   endDots.forEach((c,i)=>{c.setAttribute("cx",i?pts.at(-1)[0]:pts[0][0]);c.setAttribute("cy",i?b.height-10:10);});
   const newestY=ascending?b.height:0,sign=ascending?1:-1,offset=mobile?-13:22;
   const future=pts.filter(p=>(p[1]-f[1])*sign>0).sort((a,b)=>(a[1]-b[1])*sign);
   const branch=[f,...future.map(([x,y])=>[x+offset,y]),[spineX+offset,newestY]];
   parallel.setAttribute("d","M"+junction.join(" ")+" Q"+junction[0]+" "+(junction[1]-sign*24)+" "+f.join(" ")+curve(branch).replace(/^M[^C]*/,""));
   fade.setAttribute("x1","0");fade.setAttribute("x2","0");fade.setAttribute("y1",f[1]);fade.setAttribute("y2",newestY);
   if(sgdRow){const a=point(rows.find(r=>r.dataset.kind==="convergo-start")),z=point(rows.find(r=>r.dataset.kind==="convergo-end")),q=point(sgdRow);educationFlow.setAttribute("d",curve([a,q,z]));}
  }
  layout();new ResizeObserver(draw).observe(timeline);rows.forEach(row=>new ResizeObserver(draw).observe(row));requestAnimationFrame(draw);
 }
 buildCareer();
 new MutationObserver(()=>{if(timeline.querySelector(":scope > .float-bubble")){timeline.dataset.focusBuilt="no";buildCareer();}}).observe(timeline,{childList:true});
})();