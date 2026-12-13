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
      ["MACH-CI-Material.jpg","Sobi · MACH & ROOT","Branding · Rebranding · Logos und Icons"],
      [
        "Mesolt Kolben.jpg",
        "MESOLT · Visualisierung & Marketing",
        "Technische Visualisierung · Imagevideo"
      ],
      [
        "HerbaGlow-NRG-Produkt-key-visual.jpg",
        "Lipoid Kosmetik",
        "HerbaGlow NRG · PhytoSolve · Produkt-Key-Visuals"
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
        "Urokosmosmagazin.jpg",
        "Urokosmos",
        "Corporate Publishing · Editorial Design"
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
      ["Infographic-hair-structure.png","Haaranatomie & Haaraufbau","Wissenschaftsgrafik · Schulungsmaterial für Haarfreiheit"],
      [
        "600_Pigment-Breakup.png",
        "Pigmentabbau",
        "Visualisierung"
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
        "Escav1Lebenszyklusgrafik_PilzkrankheitReben.jpg",
        "Esca · Pilzkrankheiten bei Weinreben",
        "Wissenschaftliche Lebenszyklusgrafik · KIT"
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
        "furie5.jpg","Surrealistische Acrylbilder","Furie & MU · Freie Malerei"
      ],
      [
        "Illustration_tucan.png","Vektorillustrationen","Komplexe Schattierungen · Character Design"
      ],
      ["terrorpingu.jpg","Live-Illustrationen · YouNow","Speed Drawing · Analoge Medien"],
      ["Frosch-smut.png","Pixabay · Freie Illustrationen","Tierfiguren für die Community"],
      ["pirat.png","Piratenbande","Kinderbuch · Illustrationskonzept"],
      ["giggle-maskottchen.png","Yamaha Giggle","Maskottchen · Comic · Sonderlackierung"],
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
      ["Real_Karrikatur2.jpg","Personenkarikaturen","Illustration · Karikatur"],
      ["xppenfenix-no-pants.jpg","XP-Pen · Phoenix","Contest · Maskottchen-Illustration"],
      ["fassora.jpg","Furien-Illustrationen","Psychedelische Mustermonster"]
    ]
  ]
];
(() => {
 const dialog=document.createElement("dialog");dialog.className="work-lightbox gallery-image-dialog";
 const close=document.createElement("button");close.type="button";close.textContent="Schließen ×";close.className="work-close";
 let galleryTrigger=null;const large=document.createElement("img"),label=document.createElement("p");label.id="galleryImageLabel";dialog.setAttribute("aria-labelledby",label.id);const extra=document.createElement("div");extra.hidden=true;extra.style.cssText="max-width:70ch;margin:1rem auto 0;text-align:center;line-height:1.55;";dialog.append(close,large,label,extra);document.body.append(dialog);
 close.addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
 dialog.addEventListener("close",()=>{large.removeAttribute("src");extra.replaceChildren();extra.hidden=true;galleryTrigger?.focus({preventScroll:true});});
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
 function journalFan(){const fan=document.createElement("span");fan.className="journal-fan";for(const [i,file] of ["Journal2.jpg","Journal.jpg","Journal3.jpg"].entries()){const im=document.createElement("img");im.src="assets/design/"+file;im.alt="Alpha1-Journal – Cover "+(i+1);im.loading="lazy";fan.append(im);}return fan;}
 const jd=document.createElement("dialog");jd.className="work-lightbox journal-dialog";jd.setAttribute("aria-label","Alpha1-Mitgliederjournal");const jc=document.createElement("button");jc.className="work-close";jc.type="button";jc.textContent="Schließen ×";const stage=document.createElement("div");stage.className="journal-stage depth-stage";const journalBg=document.createElement("img");journalBg.className="depth-background";journalBg.alt="Alpha1 – Hintergrundmotiv";journalBg.src="assets/design/Banner-Alpha1journal.jpg";const fan=journalFan();fan.classList.add("depth-subject");fan.tabIndex=0;fan.setAttribute("aria-label","Alpha1-Journal – Cover im Vordergrund");stage.append(journalBg,fan);const jt=document.createElement("h3");jt.textContent="Alpha1 · Mitgliederjournal";const jp=document.createElement("p");jp.textContent="Im Rahmen meiner Arbeit in der Wissenschaftsagentur convergo betreute ich das Mitgliederjournal von Alpha1 Deutschland e.V. Redaktionelle Aufbereitung und grafische Gestaltung machen medizinische Fachinformationen für Betroffene und Angehörige zugänglich.";const jl=document.createElement("a");jl.href="https://alpha1-deutschland.org/";jl.target="_blank";jl.rel="noopener noreferrer";jl.textContent="Zur Homepage von Alpha1 Deutschland ↗";jl.className="journal-link";jd.append(jc,jt,stage,jp,jl);document.body.append(jd);jc.addEventListener("click",()=>jd.close());jd.addEventListener("click",e=>{if(e.target===jd)jd.close();});let journalTrigger;jd.addEventListener("close",()=>journalTrigger?.focus());
 const birdDialog=document.createElement("dialog");birdDialog.className="work-lightbox bird-dialog";birdDialog.setAttribute("aria-labelledby","birdTitle");
 const birdClose=document.createElement("button");birdClose.className="work-close";birdClose.type="button";birdClose.textContent="Schließen ×";
 const birdTitle=document.createElement("h3");birdTitle.id="birdTitle";birdTitle.textContent="Professor Feder · 3D-Character";
 const birdStage=document.createElement("div");birdStage.className="bird-stage depth-stage";
 const birdBg=document.createElement("img");birdBg.className="depth-background";birdBg.alt="Wabbelvogel – Charaktercollage";
 const bird=document.createElement("img");bird.className="depth-subject bird-subject";bird.alt="Professor Feder – freigestellter 3D-Charakter";bird.tabIndex=0;
 birdStage.append(birdBg,bird);birdDialog.append(birdClose,birdTitle,birdStage);document.body.append(birdDialog);
 let birdTrigger=null;birdClose.addEventListener("click",()=>birdDialog.close());birdDialog.addEventListener("click",e=>{if(e.target===birdDialog)birdDialog.close();});birdDialog.addEventListener("close",()=>birdTrigger?.focus());
 const lipoidAssets=[["assets/design/HerbaGlow-NRG-Produkt-key-visual.jpg","HerbaGlow® NRG"],["assets/design/key_visual_concept_Lipoid_PHytosolves.jpg","PhytoSolve® – Key-Visual-Konzept"]];
 const ld=document.createElement("dialog");ld.className="work-lightbox lipoid-dialog";ld.setAttribute("aria-labelledby","lipoidTitle");
 const lc=document.createElement("button");lc.type="button";lc.className="work-close";lc.textContent="Schließen ×";
 const lt=document.createElement("h3");lt.id="lipoidTitle";lt.textContent="Lipoid Kosmetik · Produkt-Key-Visuals";
 const lp=document.createElement("p");lp.textContent="Für Lipoid Kosmetik wurden Produkt-Key-Visuals für Branding, Print und Online-Kommunikation erstellt. HerbaGlow® NRG und das PhytoSolve®-Konzept sind Beispiele dieser gestalterischen Arbeit.";
 const lg=document.createElement("div");lg.className="lipoid-popup-grid";
 for(const [src,title] of lipoidAssets){const fig=document.createElement("figure");const im=document.createElement("img");im.alt=title;im.dataset.src=src;const cap=document.createElement("figcaption");cap.textContent=title;fig.append(im,cap);lg.append(fig);}
 const ll=document.createElement("a");ll.href="https://www.lipoid-kosmetik.com/de/";ll.target="_blank";ll.rel="noopener noreferrer";ll.className="medx-reference-link";ll.textContent="Zur Website von Lipoid Kosmetik ↗";
 ld.append(lc,lt,lg,lp,ll);document.body.append(ld);let lipoidTrigger=null;
 lc.addEventListener("click",()=>ld.close());ld.addEventListener("click",e=>{if(e.target===ld)ld.close();});ld.addEventListener("close",()=>lipoidTrigger?.focus());
 function openLipoid(card){lipoidTrigger=card;lg.querySelectorAll("img").forEach(im=>{if(!im.getAttribute("src"))im.src=im.dataset.src;});ld.showModal();lc.focus();}
 const sobiAssets=[["assets/design/MACH-CI-Material.jpg","MACH – Corporate Design und Icons"],["assets/design/root-Logo-und-key-visual.jpg","ROOT – Logo und CGI-Key-Visual"]];
 const sobiLD=document.createElement("dialog");sobiLD.className="work-lightbox lipoid-dialog";sobiLD.setAttribute("aria-labelledby","sobiTitle");
 const sobiLC=document.createElement("button");sobiLC.type="button";sobiLC.className="work-close";sobiLC.textContent="Schließen ×";
 const sobiLT=document.createElement("h3");sobiLT.id="sobiTitle";sobiLT.textContent="Sobi · MACH & ROOT";
 const sobiLP=document.createElement("p");sobiLP.textContent="Für Sobi (Swedish Orphan Biovitrum) entstanden die Branding-Konzepte MACH und ROOT, abgestimmt auf den bestehenden Markenauftritt des Unternehmens. Die Arbeiten umfassten die Konzeption und Umsetzung von Key Visuals und Icons, Rebranding sowie die Entwicklung projektspezifischer Logos.";
 const sobiLG=document.createElement("div");sobiLG.className="lipoid-popup-grid";
 for(const [src,title] of sobiAssets){const fig=document.createElement("figure");const im=document.createElement("img");im.alt=title;im.dataset.src=src;const cap=document.createElement("figcaption");cap.textContent=title;fig.append(im,cap);sobiLG.append(fig);}
 const sobiLL=document.createElement("a");sobiLL.href="https://www.sobi.com/germany/de";sobiLL.target="_blank";sobiLL.rel="noopener noreferrer";sobiLL.className="medx-reference-link";sobiLL.textContent="Zur Website von Sobi ↗";
 sobiLD.append(sobiLC,sobiLT,sobiLG,sobiLP,sobiLL);document.body.append(sobiLD);let sobiTrigger=null;
 sobiLC.addEventListener("click",()=>sobiLD.close());sobiLD.addEventListener("click",e=>{if(e.target===sobiLD)sobiLD.close();});sobiLD.addEventListener("close",()=>sobiTrigger?.focus());
 function openSobi(card){sobiTrigger=card;sobiLG.querySelectorAll("img").forEach(im=>{if(!im.getAttribute("src"))im.src=im.dataset.src;});sobiLD.showModal();sobiLC.focus();}
 const liveArt=["terrorpingu.jpg","Pilz.jpg","Kroko.jpg","Forelle.jpg","rentier.jpg","Spielbaer.jpg","krawallkoala.jpg","Allmanneichorn.jpg","DJundergrund.jpg","cooleslauchobst.jpg"];
 const artSets={"fassora.jpg":["fassora.jpg","abstrracto1_furie2.jpg","abstrracto1_furie.jpg"],"Real_Karrikatur2.jpg":["Real_Karrikatur2.jpg","Real_Karrikatur3.jpg","Real_Karrikatur1.jpg"],"furie5.jpg":["furie5.jpg","mu.jpg"],"Illustration_tucan.png":["Illustration_tucan.png","squareschwein.png"],"Frosch-smut.png":["Frosch-smut.png","Kaninchen-hochaufgelöst.png","Krokodil.png","Roter-Drache.png","Faultier.png"]};
 const artURL=f=>encodeURI("assets/illus/"+f);
 const artDialog=document.createElement("dialog");artDialog.className="work-lightbox art-series-dialog";artDialog.setAttribute("aria-label","Illustrationsprojekt");
 const artClose=document.createElement("button");artClose.type="button";artClose.className="work-close";artClose.textContent="Schließen ×";
 const artTitle=document.createElement("h3"),artTrack=document.createElement("div"),artText=document.createElement("p");artTrack.className="art-bubble-grid";
 const zoom=document.createElement("div");zoom.className="art-bubble-zoom";zoom.setAttribute("aria-hidden","true");const zoomImg=document.createElement("img");zoom.alt="";zoom.append(zoomImg);artDialog.append(artClose,artTitle,artTrack,artText,zoom);document.body.append(artDialog);
 let artTrigger=null,activeTile=null,pinned=false;const hover=matchMedia("(hover:hover) and (pointer:fine)");
 function hideZoom(){pinned=false;activeTile=null;zoom.classList.remove("is-visible","is-pinned");}
 function showZoom(tile,im,pin=false){activeTile=tile;pinned=pin;const r=tile.getBoundingClientRect(),d=artDialog.getBoundingClientRect();zoom.style.setProperty("--zoom-x",(r.left+r.width/2-d.left-d.width/2)+"px");zoom.style.setProperty("--zoom-y",(r.top+r.height/2-d.top-d.height/2)+"px");zoom.style.setProperty("--zoom-scale",Math.min(.55,r.width/Math.max(1,d.width*.8)));zoomImg.src=im.src;zoomImg.alt=im.alt;zoom.classList.toggle("is-pinned",pin);zoom.classList.add("is-visible");}
 zoom.addEventListener("click",hideZoom);artClose.onclick=()=>artDialog.close();artDialog.addEventListener("click",e=>{if(e.target===artDialog)artDialog.close();});artDialog.addEventListener("cancel",e=>{if(activeTile){e.preventDefault();hideZoom();}});artDialog.addEventListener("close",()=>{hideZoom();artTrack.replaceChildren();artTrigger?.focus();});
 function openArt(card,title,files,description){hideZoom();artDialog.classList.remove("giggle-dialog");artDialog.querySelector(".art-profile-link")?.remove();artTrigger=card;artTitle.textContent=title;artText.textContent=description;artTrack.replaceChildren();artTrack.style.setProperty("--art-cols",files.length>=8?5:files.length>=5?5:Math.min(files.length,3));artTrack.classList.toggle("art-many",files.length>=8);artTrack.classList.toggle("art-single",files.length===1);for(const f of files){const tile=document.createElement("button");tile.type="button";tile.className="art-bubble-tile";const im=document.createElement("img");im.src=artURL(f);im.alt=f.replace(/\.[^.]+$/,"");im.decoding="async";tile.setAttribute("aria-label",im.alt+" vergrößern");if(/\.png$/i.test(f))tile.classList.add("art-transparent");tile.append(im);artTrack.append(tile);tile.addEventListener("pointerenter",e=>{if(hover.matches&&e.pointerType!=="touch"&&!pinned)showZoom(tile,im);});tile.addEventListener("pointerleave",()=>{if(!pinned&&activeTile===tile)hideZoom();});tile.addEventListener("focus",()=>{if(!pinned&&tile.matches(":focus-visible"))showZoom(tile,im);});tile.addEventListener("blur",()=>{if(!pinned&&activeTile===tile)hideZoom();});tile.addEventListener("click",()=>{if(pinned&&activeTile===tile)hideZoom();else showZoom(tile,im,true);});}if(files[0]==="Frosch-smut.png"){const a=document.createElement("a");a.className="art-profile-link";a.href="https://pixabay.com/de/users/miosyn-2172020/";a.target="_blank";a.rel="noopener noreferrer";a.textContent="↗ Zum Pixabay-Profil";artDialog.append(a);}artDialog.showModal();artClose.focus();}
 function livePreview(frame,img,files=liveArt){const reduced=matchMedia("(prefers-reduced-motion: reduce)");const second=document.createElement("img");second.alt="";second.className="art-preview-layer";frame.append(second);let active=img,i=0,timer,visible=false;function stop(){clearTimeout(timer);}function tick(){stop();if(!visible||document.hidden||reduced.matches)return;const target=active===img?second:img;target.onload=()=>{if(!visible||document.hidden||reduced.matches)return;target.classList.add("art-preview-visible");active.classList.remove("art-preview-visible");active=target;timer=setTimeout(tick,3200);};target.onerror=()=>{timer=setTimeout(tick,3200);};target.src=artURL(files[++i%files.length]);}img.classList.add("art-preview-layer","art-preview-visible");if(!("IntersectionObserver" in window))return;new IntersectionObserver(es=>{visible=es[0].isIntersecting;stop();if(visible)timer=setTimeout(tick,3200);}).observe(frame);document.addEventListener("visibilitychange",()=>{stop();if(visible&&!document.hidden)timer=setTimeout(tick,3200);});}
 function mount([id,cat,dir,files]){
  const root=document.getElementById(id);if(!root)return;
  const grid=document.createElement("div");grid.className="work-constellation";
  root.append(grid);
  files.forEach(([file,title,description],i)=>{
    const path=encodeURI("assets/"+dir+"/"+file);
    const card=document.createElement("button");card.type="button";card.className="work-piece"+(file==="Buch-liquid_coveraward.png"?" award-piece":"");card.style.setProperty("--phase",(-i*2.7)+"s");
    if(file==="Botox-Info_medX.png")card.classList.add("cutout","medx-brochure");
    const isJournal=file==="Journal.jpg",isHeart=file==="Leerbuchgrafik_extrakorporalesSysteme.jpg";if(isJournal)card.classList.add("journal-feature");if(isHeart)card.classList.add("heart-feature");
    const isMesolt=file==="Mesolt Kolben.jpg";if(isMesolt){card.classList.add("cidp-feature");card.setAttribute("aria-label","MESOLT – Imagevideo abspielen");}
    const isFabry=file==="Morbus_keybild.png";if(isFabry){card.classList.add("fabry-feature");card.setAttribute("aria-label","Morbus Fabry – interaktive Anwendung öffnen");}
    const frame=document.createElement("span");frame.className="work-frame";const img=document.createElement("img");img.loading="lazy";img.decoding="async";img.alt=title;img.dataset.src=path;img.src=path;frame.append(img);if(file==="terrorpingu.jpg"){card.classList.add("art-live-preview");livePreview(frame,img);}if(file==="pirat.png"||file==="giggle-maskottchen.png")card.classList.add("cutout");if(artSets[file]){card.classList.add("art-live-preview","art-group-preview");if(["fassora.jpg","furie5.jpg","Real_Karrikatur2.jpg"].includes(file))card.classList.add("art-cover-preview");livePreview(frame,img,artSets[file]);}if(file==="giggle-maskottchen.png")card.classList.add("giggle-single");if(file==="HerbaGlow-NRG-Produkt-key-visual.jpg"){card.classList.add("lipoid-feature");img.alt=lipoidAssets[0][1];const second=document.createElement("img");second.className="lipoid-crossfade";second.alt=lipoidAssets[1][1];second.loading="lazy";second.decoding="async";second.addEventListener("load",()=>card.classList.add("lipoid-ready"),{once:true});second.src=lipoidAssets[1][0];frame.append(second);}if(file==="MACH-CI-Material.jpg"){card.classList.add("lipoid-feature");img.alt=sobiAssets[0][1];const second=document.createElement("img");second.className="lipoid-crossfade";second.alt=sobiAssets[1][1];second.loading="lazy";second.decoding="async";second.addEventListener("load",()=>card.classList.add("lipoid-ready"),{once:true});second.src=sobiAssets[1][0];frame.append(second);}if(isJournal){img.remove();frame.append(journalFan());}if(isHeart){const heart=document.createElement("img");heart.className="heart-overlay";heart.src="assets/wiss/Herzillustration.png";heart.alt="";heart.loading="lazy";frame.append(heart);}if(isMesolt){const play=document.createElement("span");play.className="cidp-play";play.setAttribute("aria-hidden","true");frame.append(play);}
    if(/\.png$/i.test(file))img.addEventListener("load",()=>{try{const cv=document.createElement("canvas");cv.width=64;cv.height=64;const ctx=cv.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0,64,64);const pixels=ctx.getImageData(0,0,64,64).data;let transparent=0,edge=0;for(let j=0;j<4096;j++){if(j%64===0||j%64===63||j<64||j>=4032){edge++;if(pixels[j*4+3]<20)transparent++;}}if(transparent/edge>.88)card.classList.add("cutout");}catch(e){}},{once:true});
    const caption=document.createElement("span");caption.className="work-caption";const strong=document.createElement("strong");strong.textContent=title;const sub=document.createElement("small");sub.textContent=description;caption.append(strong,sub);if(isFabry){const partners=document.createElement("small");partners.textContent="In Kooperation mit Shire & Sanofi";const action=document.createElement("span");action.className="fabry-action";action.textContent="Interaktive Anwendung öffnen ↗";caption.append(partners,action);}card.append(frame,caption);
    if(isFabry){const feature=document.createElement("div");feature.className="fabry-standalone";const ring=document.createElement("span");ring.className="fabry-ring";ring.setAttribute("aria-hidden","true");feature.append(ring,card);root.append(feature);}else grid.append(card);
    card.addEventListener("click",()=>{if(artSets[file]){openArt(card,title,artSets[file],file==="fassora.jpg"?"Furien-Illustrationen: psychedelische Mustermonster und freie abstrakte Bildwelten.":file==="Real_Karrikatur2.jpg"?"Illustrative Personenkarikaturen mit zugespitzten individuellen Gesichtszügen.":file==="furie5.jpg"?"Surrealistische Acrylmalerei: Furie und MU als freie künstlerische Arbeiten.":file==="Illustration_tucan.png"?"Vektorillustrationen mit komplexen Schattierungen und plastischer Formgebung.":"Freie Tierillustrationen, die ich der Pixabay-Community zur Verfügung stelle.");return;}if(file==="xppenfenix-no-pants.jpg"){openArt(card,title,[file],"Contest-Beitrag: Illustration eines Phoenix-Maskottchens für die Firma XP-Pen.");return;}if(file==="terrorpingu.jpg"){openArt(card,title,liveArt,"Live auf YouNow entstanden diese schnellen Handillustrationen als Zeichen-Challenges nach Vorgaben aus dem Chat, auf Spendenbasis. Mit klassischen Medien wie Copic-Markern und Buntstiften setzte ich spontane Bildideen direkt im Livestream um.");return;}if(file==="giggle-maskottchen.png"){openArt(card,title,["giggle-maskottchen.png","giggle-real.png","giggle_comic-collage.jpg"],"Für eine Sonderlackierung des Yamaha Giggle entwickelte ich ein Maskottchen und Comic-Panels. Die Motive wurden für ein Yamaha-Event auf den Scooter übertragen. So wurde aus einer Comicfigur schließlich ein Motiv für den Roller.");return;}if(file==="MACH-CI-Material.jpg"){openSobi(card);return;}if(file==="HerbaGlow-NRG-Produkt-key-visual.jpg"){openLipoid(card);return;}if(file==="0022.png"){birdTrigger=card;birdBg.src="assets/illus/wabbelvolgeBGkollage.jpg";bird.src="assets/illus/wabbelvogle.png";birdDialog.showModal();birdClose.focus();return;}if(isJournal){journalTrigger=card;jd.showModal();jc.focus();return;}if(isFabry){openFabry(card);return;}if(isMesolt){openMesolt(card);return;}galleryTrigger=card;dialog.classList.toggle("heart-dialog",isHeart);dialog.classList.toggle("science-image-dialog",cat==="science");large.src=path;large.alt=title;label.textContent=title+" · "+description;extra.replaceChildren();extra.hidden=true;if(file==="Infographic-hair-structure.png"){const p=document.createElement("p");p.textContent="Diese Infografik zur Haaranatomie und zum Haaraufbau entstand für Haarfreiheit. Gemeinsam mit weiteren wissenschaftlichen Infografiken wurde sie als Lehrmaterial für die Schulung der Mitarbeiterinnen und Mitarbeiter eingesetzt.";extra.append(p);extra.hidden=false;}else if(file==="Urokosmosmagazin.jpg"){const p=document.createElement("p");p.textContent="Für das Unternehmensmagazin Urokosmos von Ferring Pharmaceuticals übernahm ich maßgeblich die Layoutgestaltung und visuelle Aufbereitung der Inhalte. Dazu gehörten Grafiken auf Basis medizinischer Fachinformationen, die Visualisierung damaliger aktueller Forschungsergebnisse sowie die gestalterische Dokumentation interner Veranstaltungen und Messeauftritte. ";const a=document.createElement("a");a.href="https://www.ferring.de/";a.target="_blank";a.rel="noopener noreferrer";a.textContent="Ferring Pharmaceuticals – Unternehmenswebsite ↗";a.className="medx-reference-link";extra.append(p,a);extra.hidden=false;}else if(file==="Botox-Info_medX.png"){const a=document.createElement("a");a.href="https://www.talas-aesthetic.de/";a.target="_blank";a.rel="noopener noreferrer";a.textContent="NTMC · Talas Aesthetic – Website ↗";a.className="medx-reference-link";extra.append(a);extra.hidden=false;}else if(file==="Infografik_Lebenskreislauf_Babesiose.jpg"){const p=document.createElement("p");p.textContent="Für die Website Zecken-Radar habe ich sämtliche Infografiken und Strukturgrafiken visualisiert. Die hier gezeigte Infografik zum Lebenszyklus der Babesien ist ein Beispiel aus diesem umfangreicheren Projekt zur Wissenschaftskommunikation.";const a=document.createElement("a");a.href="https://www.zecken-radar.de/tick-radar/";a.target="_blank";a.rel="noopener noreferrer";a.textContent="Zecken-Radar – weitere Infografiken ansehen ↗";a.style.cssText="display:inline-block;margin-top:.85rem;padding:.45rem 1rem;border:1px solid currentColor;border-radius:999px;color:var(--copper-light);text-decoration:none;font-size:.86rem;";extra.append(p,a);extra.hidden=false;}else if(file==="Leerbuchgrafik_extrakorporalesSysteme.jpg"){const p=document.createElement("p");p.textContent="In Zusammenarbeit mit der Xenios AG entstand eine Lehrbuchgrafik, die unterschiedliche extrakorporale Systeme zur Unterstützung der Oxygenierung von Patientinnen und Patienten anschaulich erläutert. Das Projekt wurde zu einer Reihe medizinischer Lehrbuchgrafiken erweitert, sowohl für interne Schulungen als auch für die externe Bereitstellung von Lehrmaterialien mit Unterstützung der Xenios AG.";const a=document.createElement("a");a.href="https://www.xenios-ag.com/therapeutic-application/ecls/ecmo/";a.target="_blank";a.rel="noopener noreferrer";a.textContent="Xenios AG – ECMO / ECLS ↗";a.style.cssText="display:inline-block;margin-top:.85rem;padding:.45rem 1rem;border:1px solid currentColor;border-radius:999px;color:var(--copper-light);text-decoration:none;font-size:.86rem;";extra.append(p,a);const heart=document.createElement("img");heart.className="heart-popup";heart.src="assets/wiss/Herzillustration.png";heart.alt="Herzillustration mit Gefäßquerschnitt";extra.append(heart);extra.hidden=false;}else if(file==="Escav1Lebenszyklusgrafik_PilzkrankheitReben.jpg"){const p=document.createElement("p");p.textContent="Für das Botanische Institut I des Karlsruher Instituts für Technologie (KIT) entstand diese wissenschaftliche Infografik zum Lebenszyklus im Zusammenhang mit der Esca-Krankheit bei Weinreben. Sie veranschaulicht die biologischen Zusammenhänge und Entwicklungsstadien und wurde für die akademische Lehre sowie für wissenschaftliche Publikationen erstellt.";extra.append(p);extra.hidden=false;}dialog.showModal();close.focus({preventScroll:true});});
    card.addEventListener("pointerenter",()=>window.portfolioReflect?.(cat));card.addEventListener("focus",()=>window.portfolioReflect?.(cat));
  });

 }
 galleryGroups.forEach(mount);
 const designRoot=document.getElementById("designGallery");
 if(designRoot){
   const feature=document.createElement("button");feature.type="button";feature.className="haarfrei-feature";feature.setAttribute("aria-label","Haarfreiheit – Social Media und Homepages: Projekt öffnen");
   const composition=document.createElement("span");composition.className="haarfrei-composition";
   const assets=[
     ["assets/design/Haarfreiheit_Kollage_social_media.png","Haarfreiheit – Social-Media- und Website-Collage","haarfrei-main"],
     ["assets/Copper Instagram and TikTok Icons-1.png","","haarfrei-icon haarfrei-icon-a"],
     ["assets/Brushed Copper Instagram and TikTok Icons-2.png","","haarfrei-icon haarfrei-icon-b"],
     ["assets/Brushed Copper YouTube Play Button.png","","haarfrei-icon haarfrei-icon-c"],
     ["assets/Glossy Copper WordPress Emblem.png","","haarfrei-icon haarfrei-icon-d"]
   ];
   for(const [src,alt,cls] of assets){const im=document.createElement("img");im.className=cls;im.src=encodeURI(src);im.alt=alt;im.loading="lazy";im.decoding="async";composition.append(im);}
   const caption=document.createElement("span");caption.className="haarfrei-caption";caption.innerHTML="<strong>Haarfreiheit · Social Media und Homepages</strong><small>Digitales Marketing · Kampagnen · WordPress</small><span>Projekt entdecken ↗</span>";
   feature.append(composition,caption);designRoot.prepend(feature);
   const popup=document.createElement("dialog");popup.className="work-lightbox haarfrei-dialog";popup.setAttribute("aria-labelledby","haarfreiTitle");
   const close=document.createElement("button");close.type="button";close.className="work-close";close.textContent="Schließen ×";
   const layout=document.createElement("div");layout.className="haarfrei-popup-layout";
   const visual=document.createElement("img");visual.alt=assets[0][1];visual.decoding="async";
   const copy=document.createElement("div");copy.className="haarfrei-popup-copy";
   copy.innerHTML='<div class="eyebrow">Digitales Marketing · Scherer GmbH</div><h3 id="haarfreiTitle">Haarfreiheit · Social Media und Homepages</h3><p>Für Haarfreiheit war ich an der visuellen Inszenierung und Umsetzung der Social-Media-Kommunikation auf Instagram, TikTok und YouTube beteiligt. Dazu gehörten Werbekampagnen, Aktionsmotive und informative Postings.</p><p>Parallel arbeitete ich an der Erstellung und Weiterentwicklung der WordPress-Homepage und optimierte Inhalte und Gestaltung für aktuelle Aktionen sowie neue Technologien im Bereich der dauerhaften Haarentfernung.</p>';
   const links=document.createElement("div");links.className="haarfrei-links";
   for(const [label,url] of [["Instagram – Haarfreiheit","https://www.instagram.com/haarfreiheit/"],["YouTube – Haarfreiheit","https://www.youtube.com/channel/UC9OZVPg5LYMXJp_wVP43aug"],["TikTok – Haarfreiheit","https://www.tiktok.com/@haarfreiheit"],["haarfreiheit.net","https://www.haarfreiheit.net/"]]){const a=document.createElement("a");a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=label+" ↗";links.append(a);}
   const media=document.createElement("div");media.className="haarfrei-popup-media";media.append(visual);
   const arc=document.createElement("div");arc.className="haarfrei-popup-icons";arc.setAttribute("aria-hidden","true");
   for(const [src] of assets.slice(1)){const icon=document.createElement("img");icon.src=src;icon.alt="";icon.loading="lazy";icon.decoding="async";arc.append(icon);}
   media.append(arc);copy.append(links);layout.append(media,copy);popup.append(close,layout);document.body.append(popup);
   feature.addEventListener("click",()=>{visual.src=assets[0][0];popup.showModal();close.focus();});close.addEventListener("click",()=>popup.close());popup.addEventListener("click",e=>{if(e.target===popup)popup.close();});popup.addEventListener("close",()=>feature.focus());
 }

 const artRoot=document.getElementById("artGallery");
 if(artRoot){
   const carlsen=document.createElement("button");carlsen.type="button";carlsen.className="carlsen-feature";carlsen.setAttribute("aria-label","Carlsen Comics – Projektübersicht öffnen");
   carlsen.innerHTML='<span class="carlsen-montage carlsen-new-montage"><img src="assets/illus/hakuchi_logo_charatere.png" alt="Hakuchi – Charaktercollage" loading="lazy"><img src="assets/illus/Carlsen_Geekslogo.png" alt="Geeks" loading="lazy"><img src="assets/illus/Carlsen_actia.png" alt="Carlsen – Actia" loading="lazy"></span><span class="streetart-caption"><strong>Carlsen Comics</strong><small>BANZAI! · Manga Preview · Geeks</small><span class="streetart-hint">Comic-Projekte entdecken ↗</span></span>';artRoot.append(carlsen);
   const cd=document.createElement("dialog");cd.className="work-lightbox carlsen-dialog carlsen-new-dialog";cd.setAttribute("aria-labelledby","carlsenTitle");
   cd.innerHTML='<button type="button" class="work-close">Schließen ×</button><h3 id="carlsenTitle">Carlsen Verlag · Comic &amp; Manga</h3><p>Meine Zusammenarbeit mit dem Carlsen Verlag begann bereits während der Schulzeit mit Kurzcomics für das Manga-Magazin BANZAI!. Weitere Kurzcomics entstanden für die Manga Preview. Mit Geeks folgte ein eigenständiger Mini-Manga in der Chibi-Reihe von Carlsen.</p><section class="hakuchi-project"><h4>Hakuchi · Kurzcomics</h4><div class="hakuchi-grid"><figure><img data-src="assets/illus/hakuchi_logo_charatere.png" alt="Hakuchi – Charaktercollage und Logo"><figcaption>Charaktercollage und Logo</figcaption></figure><figure><img data-src="assets/illus/CARLSEN_hakuchi_Comicseiten.jpg" alt="Hakuchi – Comic-Doppelseite"><figcaption>Comic-Doppelseite</figcaption></figure></div><details class="carlsen-more"><summary>Weitere Comic-Arbeiten</summary><div class="carlsen-dialog-grid"><figure><img data-src="assets/illus/CARLSEN_techno-shjop.jpg" alt="Comic-Arbeitsprobe"></figure><figure><img data-src="assets/illus/Carlsen_actia.png" alt="Comic-Illustration"></figure></div></details></section><section class="geeks-stage" aria-label="Geeks – Mini-Manga"><div class="geeks-background" aria-hidden="true"></div><div class="geeks-overlay"><img class="geeks-logo" data-src="assets/illus/Carlsen_Geekslogo.png" alt="Geeks"><h4>Ein eigener Mini-Manga</h4><p>Geeks erschien als eigenständiger Mini-Comic in der Chibi-Reihe des Carlsen Verlags. Nach den Kurzcomics bot dieses Format Raum für eine eigene zusammenhängende Geschichte.</p></div><button type="button" class="geeks-pause" aria-pressed="false">Animation pausieren</button></section><div class="carlsen-links"><a href="https://www.lovelybooks.de/autor/Michael-R%C3%BChle/Chibi-Box-1-Geeks-939555660-w/" target="_blank" rel="noopener noreferrer">Geeks – Buchrecherche ↗</a><a href="https://de.wikipedia.org/wiki/Chibi-Manga" target="_blank" rel="noopener noreferrer">Chibi-Manga – Geschichte der Reihe ↗</a><a href="https://en.wikipedia.org/wiki/Banzai!_(magazine)" target="_blank" rel="noopener noreferrer">BANZAI! – Magazin ↗</a></div>';
   const bg=cd.querySelector(".geeks-background");for(const [idx,parts] of [[0,[1,2]],[1,[3,4]],[2,[5,1,3]]]){const lane=document.createElement("div");lane.className="geeks-lane geeks-lane-"+idx;const track=document.createElement("div");track.className="geeks-track";for(let repeat=0;repeat<2;repeat++){const group=document.createElement("div");group.className="geeks-strip-group";for(const n of parts){const img=document.createElement("img");img.dataset.src="assets/illus/geeks-part"+n+".jpg";img.alt="";group.append(img);}track.append(group);}lane.append(track);bg.append(lane);}
   const pause=cd.querySelector(".geeks-pause"),geeks=cd.querySelector(".geeks-stage"),cb=cd.querySelector(".work-close");pause.addEventListener("click",()=>{const paused=geeks.classList.toggle("geeks-paused");pause.setAttribute("aria-pressed",String(paused));pause.textContent=paused?"Animation starten":"Animation pausieren";});document.body.append(cd);
   carlsen.addEventListener("click",()=>{cd.querySelectorAll("img[data-src]").forEach(im=>{if(!im.hasAttribute("src"))im.src=im.dataset.src;});cd.showModal();cb.focus();});cb.addEventListener("click",()=>cd.close());cd.addEventListener("click",e=>{if(e.target===cd)cd.close();});cd.addEventListener("close",()=>carlsen.focus());
   const street=document.createElement("section");street.className="streetart-feature";street.setAttribute("aria-label","Street Art und Graffiti");
   const composition=document.createElement("button");composition.type="button";composition.className="streetart-composition";composition.setAttribute("aria-expanded","false");composition.setAttribute("aria-controls","streetartDetails");composition.setAttribute("aria-label","Street Art und Graffiti – Details anzeigen");
   const ring=document.createElement("span");ring.className="streetart-ring";ring.setAttribute("aria-hidden","true");composition.append(ring);
   for(const [file,cls,alt] of [["grumpy1.png","streetart-side streetart-left","Grumpy"],["graffiti_streetart_kollage.png","streetart-main","Collage eigener Street-Art- und Graffiti-Arbeiten"],["agony.png","streetart-side streetart-right","Agony"]]){
     const img=document.createElement("img");img.src=encodeURI("assets/illus/"+file);img.className=cls;img.alt=alt;img.loading="lazy";img.decoding="async";composition.append(img);
   }
   const caption=document.createElement("span");caption.className="streetart-caption";caption.innerHTML="<strong>Street Art &amp; Graffiti</strong><small>Freie Arbeiten · Mannheim &amp; Heidelberg</small><span class='streetart-hint'>Mehr erfahren +</span>";composition.append(caption);
   const info=document.createElement("div");info.id="streetartDetails";info.className="streetart-details";info.hidden=true;
   const p=document.createElement("p");p.textContent="In meiner Freizeit gestalte ich Graffiti im Raum Mannheim und Heidelberg, gelegentlich auch für private Auftraggeber. Außerdem nehme ich regelmäßig am Burning Love Hip Hop Jam in Mannheim teil.";
   const legal=document.createElement("p");legal.className="streetart-legal";legal.textContent="Alle Arbeiten entstehen legal auf freigegebenen Flächen oder mit Zustimmung der Eigentümer.";
   const link=document.createElement("a");link.href="https://jam.majo.de/hiphop-projekte/";link.target="_blank";link.rel="noopener noreferrer";link.textContent="Burning Love Hip Hop Jam · Jugendarbeit Mobil Mannheim";link.style.color="var(--copper-light)";info.append(p,legal,link);
   composition.addEventListener("click",()=>{const open=info.hidden;info.hidden=!open;composition.setAttribute("aria-expanded",String(open));caption.querySelector(".streetart-hint").textContent=open?"Weniger anzeigen −":"Mehr erfahren +";});
   street.append(composition,info);artRoot.append(street);
 }

 function sync(){const key=document.querySelector("#variantDock button.active")?.dataset.variant||"default";const cats=window.PORTFOLIO_DATA.variants[key]?.categories||[];galleryGroups.forEach(([id,cat])=>{const section=document.getElementById(id)?.closest("section");if(section){section.hidden=key!=="default"&&!cats.includes(cat)&&!(cat==="brand"&&cats.includes("print"));const divider=section.previousElementSibling;if(divider?.classList.contains("copper-ribbon"))divider.hidden=section.hidden;}});}
 sync();document.getElementById("variantDock")?.addEventListener("click",sync);
})();
/* Shared copper swoosh for the three overview features. */
(()=>{function init(){const reduced=matchMedia("(prefers-reduced-motion: reduce)");const entries=new Map();let pending=false;function paint(){pending=false;const vh=innerHeight;for(const [host,wave] of entries){const r=host.getBoundingClientRect();const visible=r.top<vh*.62&&r.bottom>vh*.38;wave.classList.toggle("is-visible",visible);if(visible){const y=reduced.matches?50:Math.max(0,Math.min(100,50+(vh/2-r.top-r.height/2)/Math.max(vh,r.height)*100));wave.style.setProperty("--street-copper-y",y+"%");}}}function schedule(){if(!pending){pending=true;requestAnimationFrame(paint);}}const ro="ResizeObserver" in window?new ResizeObserver(schedule):null;function scan(){for(const host of document.querySelectorAll(".streetart-feature,.fabry-standalone,.haarfrei-feature")){if(entries.has(host))continue;const wave=document.createElement("span");wave.className="streetart-copper-wave";wave.setAttribute("aria-hidden","true");host.prepend(wave);entries.set(host,wave);ro?.observe(host);}schedule();}scan();new MutationObserver(scan).observe(document.querySelector("main")||document.body,{childList:true,subtree:true});addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule,{passive:true});reduced.addEventListener("change",schedule);}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();})();
