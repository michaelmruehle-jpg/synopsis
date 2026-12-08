/* Kuratierte Medienauswahl. Originale über 1 MB bewusst nicht eingebunden. */
const galleryGroups = [
  [
    "designGallery",
    "brand",
    "design",
    [
      [
        "CI-Phenex-Overview.jpg",
        "Phenex Pharmaceuticals",
        "Corporate Design · Web und Präsentation"
      ],
      [
        "MACH-CI-Material.jpg",
        "MACH / Sobi",
        "Corporate Design · Print und Icons"
      ],
      [
        "root-Logo-und-key-visual.jpg",
        "root",
        "Logo und CGI-Key-Visual"
      ],
      [
        "Mesolt Kolben.jpg",
        "MESOLT · Visualisierung & Marketing",
        "Technische Visualisierung · Imagevideo"
      ],
      [
        "HerbaGlow-NRG-Produkt-key-visual.jpg",
        "HerbaGlow",
        "Produktvisualisierung"
      ],
      [
        "Journal.jpg",
        "Alpha1-Journal",
        "Editorial · Mitgliederjournal"
      ],
      [
        "Rollup-Starsem-Innoderm.jpg",
        "Starstem & Innoderm",
        "EU-Forschungsprojekte · Roll-ups"
      ],
      [
        "Botox-Info_medX.png",
        "MedX",
        "Informationsbroschüre"
      ],
      [
        "Infokarte_MESOLT_flyer.png",
        "MESOLT",
        "Print"
      ],
      [
        "Urokosmosmagazin.jpg",
        "Urokosmos",
        "Magazingestaltung"
      ],
      [
        "Event-Shooting.jpg",
        "Event",
        "Fotografie"
      ]
    ]
  ],
  [
    "scienceGallery",
    "science",
    "wiss",
    [
      [
        "Parasiten-Poster-für-Laien.jpg",
        "Parasitenposter",
        "Wissenschaftsvermittlung für Laien"
      ],
      [
        "Infografik_Lebenskreislauf_Babesiose.jpg",
        "Babesiose",
        "Infografik"
      ],
      [
        "Mikrobiom-Darm.jpg",
        "Mikrobiom",
        "Wissenschaftsgrafik"
      ],
      [
        "600_Pigment-Breakup.png",
        "Pigmentabbau",
        "Visualisierung"
      ],
      [
        "Wurm2.jpg",
        "Wurm",
        "Biologische Darstellung"
      ],
      [
        "MVZ-1.jpg",
        "MVZ",
        "Medizinische Grafik"
      ],
      [
        "Leerbuchgrafik_extrakorporalesSysteme.jpg",
        "Extrakorporale Oxygenierung (ECLS / ECMO)",
        "Lehrbuchgrafik · Xenios AG"
      ],
      [
        "Morbus_keybild.png",
        "Morbus Fabry",
        "Interaktives Homepage-Tool · Selbsthilfegruppe Morbus Fabry"
      ]
    ]
  ],
  [
    "artGallery",
    "art",
    "illus",
    [
      [
        "fassora.jpg",
        "Fassora",
        "Freie Illustration"
      ],
      [
        "furie5.jpg",
        "Furie",
        "Freie Zeichnung"
      ],
      [
        "mu.jpg",
        "MU",
        "Freie Kunst"
      ],
      [
        "Forelle.jpg",
        "Forelle",
        "Illustration"
      ],
      [
        "Illustration_tucan.png",
        "Tukan",
        "Illustration"
      ],
      [
        "squareschwein.png",
        "Squareschwein",
        "Character Design"
      ],
      [
        "terrorpingu.jpg",
        "Terrorpingu",
        "Freie Arbeit"
      ],
      [
        "Pilz.jpg",
        "Pilz",
        "Illustration"
      ],
      [
        "Kroko.jpg",
        "Kroko",
        "Figur"
      ],
      [
        "0022.png",
        "Professor Feder",
        "3D-Character"
      ],
      [
        "71075767_p0.png",
        "Küchenchaos",
        "Comic-Illustration"
      ],
      [
        "72368478_p0.png",
        "Der Musterling",
        "Character Design"
      ]
    ]
  ]
];
(() => {
 const dialog=document.createElement("dialog");dialog.className="work-lightbox";
 const close=document.createElement("button");close.type="button";close.textContent="Schließen ×";close.className="work-close";
 const large=document.createElement("img"),label=document.createElement("p");const extra=document.createElement("div");extra.hidden=true;extra.style.cssText="max-width:70ch;margin:1rem auto 0;text-align:center;line-height:1.55;";dialog.append(close,large,label,extra);document.body.append(dialog);
 close.addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
 dialog.addEventListener("close",()=>{large.removeAttribute("src");extra.replaceChildren();extra.hidden=true;});
 const fabryDialog=document.createElement("dialog");fabryDialog.className="work-lightbox fabry-dialog";fabryDialog.setAttribute("aria-labelledby","fabryTitle");
 const fabryHeader=document.createElement("div");fabryHeader.className="fabry-header";
 const fabryTitle=document.createElement("h3");fabryTitle.id="fabryTitle";fabryTitle.textContent="Morbus Fabry · Interaktive Zellvisualisierung";
 const fabryClose=document.createElement("button");fabryClose.type="button";fabryClose.className="work-close";fabryClose.textContent="Schließen ×";fabryHeader.append(fabryTitle,fabryClose);
 const intro=document.createElement("p");intro.className="fabry-intro";intro.textContent="Interaktives Homepage-Tool für die Selbsthilfegruppe Morbus Fabry in Kooperation mit Shire und Sanofi.";
 const explanation=document.createElement("p");explanation.className="fabry-intro";explanation.textContent="Morbus Fabry ist eine lysosomale Speicherkrankheit. Durch einen Mangel an Alpha-Galaktosidase A lagern sich Stoffwechselprodukte in den Zellen ab. Die Animation vergleicht gesunde und betroffene Zellprozesse.";
 const hint=document.createElement("p");hint.className="fabry-intro";hint.textContent="Mit der Maus über die nummerierten Bereiche fahren, um die Animationen zu entdecken.";
 const viewport=document.createElement("div");viewport.className="fabry-viewport";viewport.tabIndex=0;viewport.setAttribute("aria-label","Interaktive Originalanwendung");
 const iframe=document.createElement("iframe");iframe.title="Morbus Fabry – interaktive Originalanwendung";iframe.allow="autoplay";iframe.setAttribute("loading","eager");viewport.append(iframe);iframe.setAttribute("scrolling","no");
 const direct=document.createElement("a");direct.href="assets/morbus/index.html";direct.target="_blank";direct.rel="noopener noreferrer";direct.textContent="Originalanwendung in neuem Tab öffnen";
 const sidebar=document.createElement("aside");sidebar.className="fabry-sidebar";
 fabryHeader.removeChild(fabryClose);
 direct.className="fabry-direct";direct.textContent="Im neuen Tab öffnen ↗";
 sidebar.append(fabryHeader,intro,explanation,hint,direct);
 fabryDialog.append(fabryClose,sidebar,viewport);document.body.append(fabryDialog);
 let fabryTrigger=null;
 const fabrySize={width:1200,height:1440};
 function fitFabry(){
   if(!fabryDialog.open)return;
   const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;
   const scale=Math.min(w/fabrySize.width,h/fabrySize.height);
   Object.assign(iframe.style,{width:fabrySize.width+"px",height:fabrySize.height+"px",left:(w-fabrySize.width*scale)/2+"px",top:(h-fabrySize.height*scale)/2+"px",transform:"scale("+scale+")"});
 }
 new ResizeObserver(fitFabry).observe(viewport);
 window.addEventListener("resize",fitFabry);

 function openFabry(trigger){fabryTrigger=trigger;iframe.src="assets/morbus/index.html?embed=1";fabryDialog.showModal();fitFabry();fabryClose.focus();}
 fabryClose.addEventListener("click",()=>fabryDialog.close());
 fabryDialog.addEventListener("click",e=>{if(e.target===fabryDialog)fabryDialog.close();});
 fabryDialog.addEventListener("close",()=>{iframe.removeAttribute("src");fabryTrigger?.focus();});
 iframe.addEventListener("load",()=>{try{const doc=iframe.contentDocument;if(!doc||!doc.getElementById("page"))return;doc.documentElement.style.overflow="hidden";doc.body.style.overflow="hidden";doc.documentElement.style.backgroundColor="#000";doc.body.style.backgroundColor="#000";fitFabry();doc.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();fabryDialog.close();}});const video=doc.querySelector("video");if(video){video.muted=true;video.playsInline=true;video.play().catch(()=>{});}}catch(e){}});
 const mesoltDialog=document.createElement("dialog");mesoltDialog.className="work-lightbox cidp-dialog";mesoltDialog.setAttribute("aria-labelledby","mesoltTitle");
 const mesoltClose=document.createElement("button");mesoltClose.type="button";mesoltClose.className="work-close";mesoltClose.textContent="Schließen ×";
 const mesoltTitle=document.createElement("h3");mesoltTitle.id="mesoltTitle";mesoltTitle.textContent="MESOLT · Visualisierung & Marketing";
 const mesoltVideo=document.createElement("video");mesoltVideo.controls=true;mesoltVideo.playsInline=true;mesoltVideo.preload="none";mesoltVideo.setAttribute("aria-label","Imagevideo einer Schüttgutzuführanlage");
 const mesoltText=document.createElement("p");mesoltText.textContent="Seit vielen Jahren unterstütze ich die MESOLT Engineering GmbH bei der technischen Visualisierung sowie der Erstellung von Informationsvideos und Werbematerialien. Das gezeigte Imagevideo einer Schüttgutzuführanlage ist ein Beispiel dieser Zusammenarbeit.";
 const mesoltLink=document.createElement("a");mesoltLink.href="https://www.mesolt.com/";mesoltLink.target="_blank";mesoltLink.rel="noopener noreferrer";mesoltLink.textContent="Zur Website von MESOLT Engineering ↗";mesoltLink.style.cssText="display:block;width:fit-content;margin:1rem auto 0;padding:.45rem 1rem;border:1px solid #a87d5c;border-radius:999px;color:#e5bc9b;text-decoration:none;font-size:.86rem;";mesoltDialog.append(mesoltClose,mesoltTitle,mesoltVideo,mesoltText,mesoltLink);document.body.append(mesoltDialog);
 let mesoltTrigger=null;
 function openMesolt(trigger){mesoltTrigger=trigger;mesoltVideo.src=encodeURI("assets/wiss/Imagevideo Schuettgutzufuehranlage_SChunk_fin_B_2302898_2.mp4");mesoltDialog.showModal();mesoltVideo.play().catch(()=>{});mesoltClose.focus();}
 mesoltClose.addEventListener("click",()=>mesoltDialog.close());
 mesoltDialog.addEventListener("click",e=>{if(e.target===mesoltDialog)mesoltDialog.close();});
 mesoltDialog.addEventListener("close",()=>{mesoltVideo.pause();mesoltVideo.removeAttribute("src");mesoltVideo.load();mesoltTrigger?.focus();});
 function mount([id,cat,dir,files]){
  const root=document.getElementById(id);if(!root)return;
  const grid=document.createElement("div");grid.className="work-constellation";
  root.append(grid);
  files.forEach(([file,title,description],i)=>{
    const path=encodeURI("assets/"+dir+"/"+file);
    const card=document.createElement("button");card.type="button";card.className="work-piece"+(file==="Buch-liquid_coveraward.png"?" award-piece":"");card.style.setProperty("--phase",(-i*2.7)+"s");
    const isMesolt=file==="Mesolt Kolben.jpg";if(isMesolt){card.classList.add("cidp-feature");card.setAttribute("aria-label","MESOLT – Imagevideo abspielen");}
    const isFabry=file==="Morbus_keybild.png";if(isFabry){card.classList.add("fabry-feature");card.setAttribute("aria-label","Morbus Fabry – interaktive Anwendung öffnen");}
    const frame=document.createElement("span");frame.className="work-frame";const img=document.createElement("img");img.loading="lazy";img.decoding="async";img.alt=title;img.dataset.src=path;img.src=path;frame.append(img);if(isMesolt){const play=document.createElement("span");play.className="cidp-play";play.setAttribute("aria-hidden","true");frame.append(play);}
    if(/\.png$/i.test(file))img.addEventListener("load",()=>{try{const cv=document.createElement("canvas");cv.width=64;cv.height=64;const ctx=cv.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0,64,64);const pixels=ctx.getImageData(0,0,64,64).data;let transparent=0,edge=0;for(let j=0;j<4096;j++){if(j%64===0||j%64===63||j<64||j>=4032){edge++;if(pixels[j*4+3]<20)transparent++;}}if(transparent/edge>.88)card.classList.add("cutout");}catch(e){}},{once:true});
    const caption=document.createElement("span");caption.className="work-caption";const strong=document.createElement("strong");strong.textContent=title;const sub=document.createElement("small");sub.textContent=description;caption.append(strong,sub);if(isFabry){const partners=document.createElement("small");partners.textContent="In Kooperation mit Shire & Sanofi";const action=document.createElement("span");action.className="fabry-action";action.textContent="Interaktive Anwendung öffnen ↗";caption.append(partners,action);}card.append(frame,caption);
    if(isFabry){const feature=document.createElement("div");feature.className="fabry-standalone";const ring=document.createElement("span");ring.className="fabry-ring";ring.setAttribute("aria-hidden","true");feature.append(ring,card);root.append(feature);}else grid.append(card);
    card.addEventListener("click",()=>{if(isFabry){openFabry(card);return;}if(isMesolt){openMesolt(card);return;}large.src=path;large.alt=title;label.textContent=title+" · "+description;extra.replaceChildren();extra.hidden=true;if(file==="Infografik_Lebenskreislauf_Babesiose.jpg"){const p=document.createElement("p");p.textContent="Für die Website Zecken-Radar habe ich sämtliche Infografiken und Strukturgrafiken visualisiert. Die hier gezeigte Infografik zum Lebenszyklus der Babesien ist ein Beispiel aus diesem umfangreicheren Projekt zur Wissenschaftskommunikation.";const a=document.createElement("a");a.href="https://www.zecken-radar.de/tick-radar/";a.target="_blank";a.rel="noopener noreferrer";a.textContent="Zecken-Radar – weitere Infografiken ansehen ↗";a.style.cssText="display:inline-block;margin-top:.85rem;padding:.45rem 1rem;border:1px solid currentColor;border-radius:999px;color:var(--copper-light);text-decoration:none;font-size:.86rem;";extra.append(p,a);extra.hidden=false;}else if(file==="Leerbuchgrafik_extrakorporalesSysteme.jpg"){const p=document.createElement("p");p.textContent="In Zusammenarbeit mit der Xenios AG entstand eine Lehrbuchgrafik, die unterschiedliche extrakorporale Systeme zur Unterstützung der Oxygenierung von Patientinnen und Patienten anschaulich erläutert. Das Projekt wurde zu einer Reihe medizinischer Lehrbuchgrafiken erweitert, sowohl für interne Schulungen als auch für die externe Bereitstellung von Lehrmaterialien mit Unterstützung der Xenios AG.";const a=document.createElement("a");a.href="https://www.xenios-ag.com/therapeutic-application/ecls/ecmo/";a.target="_blank";a.rel="noopener noreferrer";a.textContent="Xenios AG – ECMO / ECLS ↗";a.style.cssText="display:inline-block;margin-top:.85rem;padding:.45rem 1rem;border:1px solid currentColor;border-radius:999px;color:var(--copper-light);text-decoration:none;font-size:.86rem;";extra.append(p,a);extra.hidden=false;}dialog.showModal();});
    card.addEventListener("pointerenter",()=>window.portfolioReflect?.(cat));card.addEventListener("focus",()=>window.portfolioReflect?.(cat));
  });

 }
 galleryGroups.forEach(mount);
 const artRoot=document.getElementById("artGallery");
 if(artRoot){
   const carlsenItems=[
     ["CARLSEN_hakuchi-LOGO.png","Hakuchi – Logo"],
     ["CARLSEN_techno-shjop.jpg","Comic-Arbeitsprobe"],
     ["Carlsen_actia.png","Comic-Illustration"],
     ["Carlsen_Geekslogo.png","Geeks – Logo"]
   ];
   const carlsen=document.createElement("button");carlsen.type="button";carlsen.className="carlsen-feature";carlsen.setAttribute("aria-label","Carlsen Comics – Projektübersicht öffnen");
   const montage=document.createElement("span");montage.className="carlsen-montage";
   for(const [file,alt] of carlsenItems){const img=document.createElement("img");img.src=encodeURI("assets/illus/"+file);img.alt=alt;img.loading="lazy";img.decoding="async";montage.append(img);}
   const cc=document.createElement("span");cc.className="streetart-caption";cc.innerHTML="<strong>Carlsen Comics</strong><small>BANZAI! · Manga Preview · Geeks</small><span class='streetart-hint'>Comic-Projekte entdecken ↗</span>";carlsen.append(montage,cc);artRoot.append(carlsen);
   const cd=document.createElement("dialog");cd.className="work-lightbox carlsen-dialog";cd.setAttribute("aria-labelledby","carlsenTitle");
   const cb=document.createElement("button");cb.type="button";cb.className="work-close";cb.textContent="Schließen ×";
   const ch=document.createElement("h3");ch.id="carlsenTitle";ch.textContent="Carlsen Verlag · Comic & Manga";
   const cp=document.createElement("p");cp.textContent="Meine Zusammenarbeit mit dem Carlsen Verlag begann bereits während der Schulzeit mit Kurzcomics für das Manga-Magazin BANZAI!. Weitere Kurzcomics entstanden für die Manga Preview. Mit Geeks folgte ein eigenständiger Mini-Manga in der Chibi-Reihe von Carlsen.";
   const cg=document.createElement("div");cg.className="carlsen-dialog-grid";
   for(const [file,alt] of carlsenItems){const fig=document.createElement("figure");const im=document.createElement("img");im.alt=alt;im.dataset.src=encodeURI("assets/illus/"+file);const cap=document.createElement("figcaption");cap.textContent=alt;fig.append(im,cap);cg.append(fig);}
   const links=document.createElement("div");links.className="carlsen-links";
   for(const [label,url] of [["Geeks – Buchrecherche","https://www.lovelybooks.de/autor/Michael-R%C3%BChle/Chibi-Box-1-Geeks-939555660-w/"],["Chibi-Manga – Geschichte der Reihe","https://de.wikipedia.org/wiki/Chibi-Manga"]]){const a=document.createElement("a");a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=label+" ↗";links.append(a);}
   cd.append(cb,ch,cp,cg,links);document.body.append(cd);
   carlsen.addEventListener("click",()=>{cg.querySelectorAll("img").forEach(im=>im.src=im.dataset.src);cd.showModal();cb.focus();});cb.addEventListener("click",()=>cd.close());cd.addEventListener("click",e=>{if(e.target===cd)cd.close();});cd.addEventListener("close",()=>carlsen.focus());
   const street=document.createElement("section");street.className="streetart-feature";street.setAttribute("aria-label","Street Art und Graffiti");
   const composition=document.createElement("button");composition.type="button";composition.className="streetart-composition";composition.setAttribute("aria-expanded","false");composition.setAttribute("aria-controls","streetartDetails");composition.setAttribute("aria-label","Street Art und Graffiti – Details anzeigen");
   const ring=document.createElement("span");ring.className="streetart-ring";ring.setAttribute("aria-hidden","true");composition.append(ring);
   for(const [file,cls,alt] of [["grumpy1.png","streetart-side streetart-left","Grumpy"],["graffiti_streetart_kollage.png","streetart-main","Collage eigener Street-Art- und Graffiti-Arbeiten"],["agony.png","streetart-side streetart-right","Agony"]]){
     const img=document.createElement("img");img.src=encodeURI("assets/illus/"+file);img.className=cls;img.alt=alt;img.loading="lazy";img.decoding="async";composition.append(img);
   }
   const caption=document.createElement("span");caption.className="streetart-caption";caption.innerHTML="<strong>Street Art &amp; Graffiti</strong><small>Freie Arbeiten · Mannheim &amp; Heidelberg</small><span class='streetart-hint'>Mehr erfahren +</span>";composition.append(caption);
   const info=document.createElement("div");info.id="streetartDetails";info.className="streetart-details";info.hidden=true;
   const p=document.createElement("p");p.textContent="Graffiti und Street Art im Raum Mannheim und Heidelberg – als freie künstlerische Praxis, bei kleineren privaten Aufträgen und durch die regelmäßige Teilnahme am Burning Love Hip Hop Jam in Mannheim.";
   const legal=document.createElement("p");legal.className="streetart-legal";legal.textContent="Alle Arbeiten entstehen legal auf freigegebenen Flächen oder mit Zustimmung der Eigentümer.";
   const link=document.createElement("a");link.href="https://jam.majo.de/hiphop-projekte/";link.target="_blank";link.rel="noopener noreferrer";link.textContent="Burning Love Hip Hop Jam · Jugendarbeit Mobil Mannheim";link.style.color="var(--copper-light)";info.append(p,legal,link);
   composition.addEventListener("click",()=>{const open=info.hidden;info.hidden=!open;composition.setAttribute("aria-expanded",String(open));caption.querySelector(".streetart-hint").textContent=open?"Weniger anzeigen −":"Mehr erfahren +";});
   street.append(composition,info);artRoot.append(street);
 }

 function sync(){const key=document.querySelector("#variantDock button.active")?.dataset.variant||"default";const cats=window.PORTFOLIO_DATA.variants[key]?.categories||[];galleryGroups.forEach(([id,cat])=>{const section=document.getElementById(id)?.closest("section");if(section){section.hidden=key!=="default"&&!cats.includes(cat)&&!(cat==="brand"&&cats.includes("print"));const divider=section.previousElementSibling;if(divider?.classList.contains("copper-ribbon"))divider.hidden=section.hidden;}});}
 sync();document.getElementById("variantDock")?.addEventListener("click",sync);
})();