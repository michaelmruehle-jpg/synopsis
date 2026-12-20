/* Variant-local navigation, gallery curation and ATS destination. */
(()=>{const path="/synopsis/bd/",url="https://michaelmruehle-jpg.github.io/synopsis/bd/";
 const remap=a=>{const h=a.getAttribute("href");if(h?.startsWith("#"))a.setAttribute("href",path+(h==="#illustration"?"#wissenschaft":h));};
 function fix(){document.querySelectorAll('a[href^="#"]').forEach(remap);const intro=document.getElementById("projectsIntro");if(intro)intro.textContent="Eine kuratierte Auswahl meiner beruflichen Arbeiten – mit Schwerpunkt auf medizinischer Fachkommunikation, Corporate Design, Print, digitalen Inhalten und Bewegtbild.";const footer=document.querySelector(".ats-portfolio-footer");if(footer){const a=footer.querySelector("a");if(a){a.href=url;a.textContent=url;}const img=footer.querySelector(".ats-qr");if(img)img.src="bd/portfolio-qr.svg";}}
 fix();document.addEventListener("click",e=>{const a=e.target.closest?.('a[href^="#"]');if(a)remap(a);},true);
 function curate(id,order){const grid=document.querySelector("#"+id+" .work-constellation");if(!grid)return;const cards=[...grid.querySelectorAll(":scope > .work-piece")];for(const card of cards){const title=card.querySelector(".work-caption strong")?.textContent;if(!order.includes(title))card.remove();}for(const title of order){const card=cards.find(c=>c.querySelector(".work-caption strong")?.textContent===title);if(card)grid.append(card);}}
 curate("scienceGallery",["Extrakorporale Oxygenierung (ECLS / ECMO)","MVZ","Mikrobiom","Parasitenposter","Babesiose","Haaranatomie & Haaraufbau"]);
 curate("designGallery",["Phenex Pharmaceuticals","Sobi · MACH & ROOT","MedX","Alpha1-Journal","Urokosmos","Starstem & Innoderm","MESOLT · Visualisierung & Marketing"]);
 const grid=document.querySelector("#videoReferences .video-grid");if(grid){const cards=[...grid.children];const cidp=cards.find(c=>c.getAttribute("aria-label")?.startsWith("CIDP"));if(cidp)grid.prepend(cidp);}
 const portrait=document.getElementById("mediaBlobWrap");if(portrait&&"IntersectionObserver" in window)new IntersectionObserver(es=>portrait.classList.toggle("portrait-away",!es[0].isIntersecting),{rootMargin:"80px"}).observe(portrait);
})();
/* Small bounded magnetic response; no permanent animation frame loop. */
(()=>{const section=document.getElementById("fokus"),bubble=section?.querySelector(".bd-brand-bubble"),shape=bubble?.querySelector(".bd-brand-shape");if(!shape)return;
 const desktop=matchMedia("(min-width:851px) and (hover:hover) and (pointer:fine)"),reduced=matchMedia("(prefers-reduced-motion: reduce)");
 let frame=0,px=0,py=0,near=false;
 function reset(){cancelAnimationFrame(frame);frame=0;near=false;shape.style.setProperty("--bd-magnet-x","0px");shape.style.setProperty("--bd-magnet-y","0px");}
 function paint(){frame=0;if(!desktop.matches||reduced.matches||!near)return reset();const r=bubble.getBoundingClientRect(),nx=(px-r.left-r.width/2)/(r.width*.95),ny=(py-r.top-r.height/2)/(r.height*1.5),d=Math.hypot(nx,ny),strength=d<1?(1-d*d)**2:0;shape.style.setProperty("--bd-magnet-x",(nx*42*strength).toFixed(2)+"px");shape.style.setProperty("--bd-magnet-y",(ny*42*strength).toFixed(2)+"px");}
 section.addEventListener("pointermove",e=>{if(!desktop.matches||reduced.matches||e.pointerType!=="mouse")return;px=e.clientX;py=e.clientY;near=true;if(!frame)frame=requestAnimationFrame(paint);},{passive:true});
 section.addEventListener("pointerleave",reset,{passive:true});window.addEventListener("blur",reset);desktop.addEventListener("change",reset);reduced.addEventListener("change",reset);
 if("IntersectionObserver" in window)new IntersectionObserver(es=>{bubble.classList.toggle("bd-brand-visible",es[0].isIntersecting);if(!es[0].isIntersecting)reset();}).observe(bubble);else bubble.classList.add("bd-brand-visible");
})();
