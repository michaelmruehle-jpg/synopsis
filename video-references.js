/* Referenzvideos: Player erst bei bewusster Interaktion laden. */
(() => {
 const root=document.getElementById("videoReferences");if(!root)return;
 const videos=[
 {title:"Alpha1 Deutschland e.V.",description:"Selbsthilfe · Medizinische Erklärvideos",youtube:"LNXxmg8qV7U",detail:"Für Alpha1 Deutschland e.V. entstand eine Reihe kurzer Informationsvideos zum Alpha-1-Antitrypsinmangel. Die Filme wurden für die Homepage und den YouTube-Kanal der Selbsthilfeorganisation erstellt, um Betroffenen und Angehörigen die Erkrankung verständlich zu vermitteln. Das gezeigte Video ist ein Beispiel aus dieser Reihe.",links:[["Zur Homepage von Alpha1 Deutschland","https://alpha1-deutschland.org/"],["Zum YouTube-Kanal","https://www.youtube.com/channel/UCkcwpGZWn3cQIXp931xMqbA"]]},
 {title:"Boehringer Ingelheim · Parasitenportal",description:"Rebranding · Erklärvideos für Tierhalter",youtube:"UxNiZaPS-dk",detail:"Im Zuge des Rebrandings des Parasitenportals von Boehringer Ingelheim entstand eine Reihe kurzer Erklärvideos zu typischen parasitären Erkrankungen von Haustieren. Hier ist einer der Filme aus dieser Reihe zu sehen."},
 {title:"CIDP · Demyelinisierung",description:"3D-Animation · Takeda",file:"assets/wiss/Beispiel CGI Animation.mp4",poster:"assets/wiss/CIDP-Effektbild-Infografik.jpg",detail:"Kurze 3D-Modellierung und Animation zur Veranschaulichung der Demyelinisierung bei CIDP (chronisch inflammatorische demyelinisierende Polyneuropathie). Erstellt für eine Veranstaltung des Pharmaunternehmens Takeda zur Aufklärung über CIDP."}
 ];
 const grid=document.createElement("div");grid.className="work-constellation video-grid";root.append(grid);
 const dialog=document.createElement("dialog");dialog.className="work-lightbox video-reference-dialog";dialog.setAttribute("aria-labelledby","videoReferenceTitle");
 const close=document.createElement("button");close.type="button";close.className="work-close";close.textContent="Schließen ×";
 const title=document.createElement("h3");title.id="videoReferenceTitle";const player=document.createElement("div");player.className="video-reference-player";const fallback=document.createElement("a");fallback.target="_blank";fallback.rel="noopener noreferrer";const detail=document.createElement("p");detail.hidden=true;detail.style.cssText="max-width:72ch;margin:1rem auto 0;line-height:1.55;";const links=document.createElement("div");links.style.cssText="display:flex;justify-content:center;flex-wrap:wrap;gap:.55rem;margin-top:.85rem;";links.hidden=true;dialog.append(close,title,player,detail,links,fallback);document.body.append(dialog);
 close.addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener("close",()=>{const v=player.querySelector("video");if(v){v.pause();v.removeAttribute("src");v.load();}player.replaceChildren();});
 videos.forEach((v,i)=>{
   const card=document.createElement("button");card.type="button";card.className="work-piece video-reference";card.style.setProperty("--phase",(-i*3)+"s");card.setAttribute("aria-label",v.title+" abspielen");
   const thumb=document.createElement("span");thumb.className="work-frame";const img=document.createElement("img");img.loading="lazy";img.decoding="async";img.alt="";img.src=encodeURI(v.youtube?(i===0?"assets/design/Banner-Alpha1journal.jpg":"assets/wiss/Parasiten-Poster-für-Laien.jpg"):v.poster);if(v.youtube){img.alt="Illustrative Vorschau – kein Original-Videostandbild";const hint=document.createElement("span");hint.className="video-poster-label";hint.textContent="Illustrative Vorschau";thumb.append(hint);}img.addEventListener("error",()=>{img.remove();});thumb.append(img);
   const play=document.createElement("span");play.className="cidp-play";play.setAttribute("aria-hidden","true");thumb.append(play);
   const caption=document.createElement("span");caption.className="work-caption";const strong=document.createElement("strong"),small=document.createElement("small");strong.textContent=v.title;small.textContent=v.description;caption.append(strong,small);card.append(thumb,caption);grid.append(card);
   card.addEventListener("click",()=>{
     title.textContent=v.title;detail.textContent=v.detail||"";detail.hidden=!v.detail;links.replaceChildren();links.hidden=!v.links?.length;for(const [label,url] of v.links||[]){const a=document.createElement("a");a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=label+" ↗";a.style.cssText="display:inline-block;padding:.45rem .85rem;border:1px solid currentColor;border-radius:999px;color:var(--copper-light);text-decoration:none;font-size:.86rem;";links.append(a);}player.replaceChildren();
     if(v.youtube){
       const gate=document.createElement("div");gate.className="external-media-gate";
       gate.innerHTML='<p>Dieses Video wird von YouTube (Google) geladen. Dabei können IP-Adresse und Browserdaten an Google, auch in die USA, übermittelt und Cookies oder vergleichbare Speichertechniken eingesetzt werden.</p><p><a href="rechtliches.html#datenschutz">Datenschutzhinweise</a></p>';
       const accept=document.createElement("button");accept.type="button";accept.textContent="Einwilligen und Video laden";
       accept.addEventListener("click",()=>{const f=document.createElement("iframe");f.title=v.title;f.src="https://www.youtube-nocookie.com/embed/"+v.youtube+"?autoplay=1";f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.allowFullscreen=true;player.replaceChildren(f);},{once:true});gate.append(accept);player.append(gate);
       fallback.href="https://www.youtube.com/watch?v="+v.youtube;fallback.textContent="Alternativ auf YouTube ansehen";
     }
     else{const vid=document.createElement("video");vid.controls=true;vid.playsInline=true;vid.preload="none";vid.src=encodeURI(v.file);player.append(vid);fallback.href=encodeURI(v.file);fallback.textContent="Video separat öffnen";}
     dialog.showModal();
     if(!v.youtube)player.querySelector("video").play().catch(()=>{});
   });
 });
})();