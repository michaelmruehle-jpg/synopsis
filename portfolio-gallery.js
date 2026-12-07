/* Kuratierte Medienauswahl. Originale über 1 MB bewusst nicht eingebunden. */
const galleryGroups = [
  [
    "designGallery",
    "brand",
    "design",
    [
      [
        "Buch-liquid_coveraward.png",
        "liquid",
        "Bloody Cover 2023"
      ],
      [
        "HerbaGlow-NRG-Produkt-key-visual.jpg",
        "HerbaGlow",
        "Produktvisualisierung"
      ],
      [
        "Journal.jpg",
        "Alpha1-Journal",
        "Editorial"
      ],
      [
        "Rollup-Starsem-Innoderm.jpg",
        "Starstem & Innoderm",
        "Forschungsmarketing"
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
        "Zellen morbus fabry.jpg",
        "Morbus Fabry",
        "Zellvisualisierung"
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
      ]
    ]
  ],
  [
    "artGallery",
    "art",
    "illus",
    [
      [
        "Forelle.jpg",
        "Forelle",
        "Illustration"
      ],
      [
        "superbanana.jpg",
        "Superbanana",
        "Character Design"
      ],
      [
        "strangeness.jpg",
        "Strangeness",
        "Freie Arbeit"
      ],
      [
        "Kroko.jpg",
        "Kroko",
        "Figur"
      ],
      [
        "Maulwurf 001.jpg",
        "Maulwurf",
        "Zeichnung"
      ],
      [
        "terrorpingu.jpg",
        "Terrorpingu",
        "Freie Arbeit"
      ],
      [
        "wolfen.jpg",
        "Wolfen",
        "Illustration"
      ],
      [
        "tripraupe.jpg",
        "Tripraupe",
        "Freie Arbeit"
      ],
      [
        "Pilz.jpg",
        "Pilz",
        "Illustration"
      ],
      [
        "squareschwein.png",
        "Squareschwein",
        "Character Design"
      ]
    ]
  ]
];
(() => {
 const dialog=document.createElement("dialog");dialog.className="work-lightbox";
 const close=document.createElement("button");close.type="button";close.textContent="Schließen ×";close.className="work-close";
 const large=document.createElement("img"),label=document.createElement("p");dialog.append(close,large,label);document.body.append(dialog);
 close.addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
 dialog.addEventListener("close",()=>large.removeAttribute("src"));
 function mount([id,cat,dir,files]){
  const root=document.getElementById(id);if(!root)return;
  const grid=document.createElement("div");grid.className="work-constellation";
  const extra=document.createElement("div");extra.className="work-constellation work-extra";
  const toggle=document.createElement("button");toggle.type="button";toggle.className="work-more";toggle.textContent="Weitere Arbeiten ("+(files.length-4)+")";toggle.setAttribute("aria-expanded","false");extra.hidden=true;
  root.append(grid,toggle,extra);
  files.forEach(([file,title,description],i)=>{
    const path=encodeURI("assets/"+dir+"/"+file);
    const card=document.createElement("button");card.type="button";card.className="work-piece"+(file==="Buch-liquid_coveraward.png"?" award-piece":"");card.style.setProperty("--phase",(-i*2.7)+"s");
    const frame=document.createElement("span");frame.className="work-frame";const img=document.createElement("img");img.loading="lazy";img.decoding="async";img.alt=title;img.dataset.src=path;if(i<4)img.src=path;frame.append(img);
    const caption=document.createElement("span");caption.className="work-caption";const strong=document.createElement("strong");strong.textContent=title;const sub=document.createElement("small");sub.textContent=description;caption.append(strong,sub);card.append(frame,caption);
    (i<4?grid:extra).append(card);
    card.addEventListener("click",()=>{large.src=path;large.alt=title;label.textContent=title+" · "+description;dialog.showModal();});
    card.addEventListener("pointerenter",()=>window.portfolioReflect?.(cat));card.addEventListener("focus",()=>window.portfolioReflect?.(cat));
  });
  toggle.addEventListener("click",()=>{extra.hidden=!extra.hidden;toggle.setAttribute("aria-expanded",String(!extra.hidden));toggle.textContent=extra.hidden?"Weitere Arbeiten ("+(files.length-4)+")":"Weniger Arbeiten";if(!extra.hidden)extra.querySelectorAll("img[data-src]").forEach(img=>{if(!img.hasAttribute("src"))img.src=img.dataset.src;});});
 }
 galleryGroups.forEach(mount);
 function sync(){const key=document.querySelector("#variantDock button.active")?.dataset.variant||"default";const cats=window.PORTFOLIO_DATA.variants[key]?.categories||[];galleryGroups.forEach(([id,cat])=>{const section=document.getElementById(id)?.closest("section");if(section){section.hidden=key!=="default"&&!cats.includes(cat)&&!(cat==="brand"&&cats.includes("print"));const divider=section.previousElementSibling;if(divider?.classList.contains("copper-ribbon"))divider.hidden=section.hidden;}});}
 sync();document.getElementById("variantDock")?.addEventListener("click",sync);
})();