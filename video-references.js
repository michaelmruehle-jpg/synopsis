/* Referenzvideos: Player erst bei bewusster Interaktion laden. */
(() => {
 const root=document.getElementById("videoReferences");if(!root)return;
 const videos=[
 {title:"Wissenschaftsvermittlung · Film 1",description:"Audiovisuelle Wissensvermittlung",youtube:"LNXxmg8qV7U"},
 {title:"Wissenschaftsvermittlung · Film 2",description:"Audiovisuelle Wissensvermittlung",youtube:"UxNiZaPS-dk"},
 {title:"CIDP · Demyelinisierung",description:"3D-Animation · Takeda",file:"assets/wiss/Beispiel CGI Animation.mp4",poster:"assets/wiss/CIDP-Effektbild-Infografik.jpg",detail:"Kurze 3D-Modellierung und Animation zur Veranschaulichung der Demyelinisierung bei CIDP (chronisch inflammatorische demyelinisierende Polyneuropathie). Erstellt für eine Veranstaltung des Pharmaunternehmens Takeda zur Aufklärung über CIDP."}
 ];
 const grid=document.createElement("div");grid.className="work-constellation video-grid";root.append(grid);
 const dialog=document.createElement("dialog");dialog.className="work-lightbox video-reference-dialog";dialog.setAttribute("aria-labelledby","videoReferenceTitle");
 const close=document.createElement("button");close.type="button";close.className="work-close";close.textContent="Schließen ×";
 const title=document.createElement("h3");title.id="videoReferenceTitle";const player=document.createElement("div");player.className="video-reference-player";const fallback=document.createElement("a");fallback.target="_blank";fallback.rel="noopener noreferrer";const detail=document.createElement("p");detail.hidden=true;detail.style.cssText="max-width:72ch;margin:1rem auto 0;line-height:1.55;";dialog.append(close,title,player,detail,fallback);document.body.append(dialog);
 close.addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener("close",()=>{const v=player.querySelector("video");if(v){v.pause();v.removeAttribute("src");v.load();}player.replaceChildren();});
 videos.forEach((v,i)=>{
   const card=document.createElement("button");card.type="button";card.className="work-piece video-reference";card.style.setProperty("--phase",(-i*3)+"s");card.setAttribute("aria-label",v.title+" abspielen");
   const thumb=document.createElement("span");thumb.className="work-frame";const img=document.createElement("img");img.loading="lazy";img.decoding="async";img.alt="";img.src=v.youtube?"https://i.ytimg.com/vi/"+v.youtube+"/hqdefault.jpg":encodeURI(v.poster);img.addEventListener("error",()=>{img.remove();});thumb.append(img);
   const play=document.createElement("span");play.className="video-play-icon";play.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/><path d="M19 15l15 9-15 9z"/></svg>';thumb.append(play);
   const caption=document.createElement("span");caption.className="work-caption";const strong=document.createElement("strong"),small=document.createElement("small");strong.textContent=v.title;small.textContent=v.description;caption.append(strong,small);card.append(thumb,caption);grid.append(card);
   card.addEventListener("click",()=>{
     title.textContent=v.title;detail.textContent=v.detail||"";detail.hidden=!v.detail;player.replaceChildren();
     if(v.youtube){const f=document.createElement("iframe");f.title=v.title;f.src="https://www.youtube-nocookie.com/embed/"+v.youtube+"?autoplay=1";f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.allowFullscreen=true;player.append(f);fallback.href="https://www.youtube.com/watch?v="+v.youtube;fallback.textContent="Alternativ auf YouTube ansehen";}
     else{const vid=document.createElement("video");vid.controls=true;vid.playsInline=true;vid.preload="none";vid.src=encodeURI(v.file);player.append(vid);fallback.href=encodeURI(v.file);fallback.textContent="Video separat öffnen";}
     dialog.showModal();
     if(!v.youtube)player.querySelector("video").play().catch(()=>{});
   });
 });
})();