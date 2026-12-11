/* Buchcover: Originalmotive als freistehende Buchobjekte. */
(() => {
 const root=document.getElementById("bookShowcase");if(!root)return;
 const books=[
  [
    "Hashtag #DDR",
    "Holger Kreymeier",
    "assets/design/Hash_DDR_Holger.jpg",
    false,
    "Satirischer Politthriller · 2023",
    "Hashtag-DDR"
  ],
  [
    "Der gestohlene Mohairpullover",
    "Rita Karolyi",
    "assets/design/mohair.webp",
    false,
    "Psychologisch-humorvolle Romanerzählung",
    "der-gestohlene-mohairpullover"
  ],
  [
    "Seele auf Eis",
    "Reiner Laux",
    "assets/design/seele.webp",
    false,
    "Autobiografisches Spannungssachbuch",
    "seele-auf-eis"
  ],
  [
    "Fucking Famous",
    "Anne Hashagen",
    "assets/design/famous.webp",
    false,
    "Satirischer Roman",
    "Fucking-Famous"
  ],
  [
    "Retter in dunkler Zeit",
    "Frank Littek",
    "assets/design/retter.webp",
    false,
    "Historisches Sachbuch",
    "Retter-in-dunkler-Zeit"
  ],
  [
    "Zerstörung der Meinungsfreiheit",
    "Christian J. Zeller",
    "assets/design/zeller.webp",
    false,
    "Politisches Sachbuch",
    "Zerstoerung-der-Meinungsfreiheit"
  ],
  [
    "Achtung, Sie verlassen den demokratischen Sektor",
    "Gunnar Kunz",
    "assets/design/sektor.webp",
    false,
    "Politisches Sachbuch",
    "Achtung-Sie-verlassen-den-demokratischen-Sektor"
  ],
  [
    "Tödliche Besessenheit",
    "Elke Schwab",
    "assets/design/381_1_Elke-Schwab_Toedliche-Besessenheit.jpg",
    false,
    "Kriminalroman",
    "Toedliche-Besessenheit"
  ],
  [
    "Deutschland auf dem Weg in die Anstalt",
    "Burkhard Voß",
    "assets/design/406_1_Burkhard-Voss_Deutschland-auf-dem-Weg-in-die-Anstalt.jpg",
    false,
    "Psychologisches und gesellschaftskritisches Sachbuch",
    "Deutschland-auf-dem-Weg-in-die-Anstalt"
  ],
  [
    "Albtraum Grenzenlosigkeit",
    "Burkhard Voß",
    "assets/design/517_1_Burkhard-Voss_Albtraum-Grenzenlosigkeit_9783960790310.jpg",
    false,
    "Gesellschaftskritisches Sachbuch",
    "Albtraumgrenzenlosigkeit"
  ],
  [
    "Und der Schamane lacht",
    "Britta Wulf",
    "assets/design/555_1_Cover_Wulf_Schamane_9783960790471.jpg",
    false,
    "Reiseliteratur · Erfahrungsbericht",
    "Und-der-Schamane-lacht"
  ],
  [
    "Wasserschloss zu vererben",
    "Usch Hollmann & Markus Böwering",
    "assets/design/557_1_Cover_Hollmann_Wasserschloss_9783960790556.jpg",
    false,
    "Familienroman",
    "wasserschloss-zu-vererben"
  ]
];
 const stage=document.createElement("div");stage.className="book-stage";root.append(stage);
 const dialog=document.createElement("dialog");dialog.className="work-lightbox book-dialog";dialog.setAttribute("aria-label","Buchcover in Großansicht");
 const close=document.createElement("button");close.type="button";close.className="work-close";close.textContent="Schließen ×";
 const large=document.createElement("img"),caption=document.createElement("p");const genre=document.createElement("p");genre.style.cssText="font-size:.9rem;margin:.4rem auto;text-align:center;color:var(--text-muted);";const synopsis=document.createElement("p");synopsis.style.cssText="max-width:60ch;margin:.7rem auto;text-align:center;line-height:1.5;font-size:.9rem;";synopsis.hidden=true;const link=document.createElement("a");link.target="_blank";link.rel="noopener noreferrer";link.textContent="Zum Buch beim SOLIBRO Verlag ↗";link.style.cssText="display:block;width:fit-content;margin:1rem auto .3rem;padding:.45rem 1rem;border:1px solid currentColor;border-radius:999px;color:var(--copper-light);text-decoration:none;font-size:.86rem;";dialog.append(close,large,caption,genre,synopsis,link);document.body.append(dialog);
 close.addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener("close",()=>large.removeAttribute("src"));
 root.querySelector(".book-feature-open")?.addEventListener("click",()=>{synopsis.hidden=true;large.src="assets/design/Liquid-Thriller-Award-Still-Life.png";large.alt="Liquid";caption.textContent="Liquid · Herbert Genzmer · SOLIBRO Verlag";genre.textContent="Thriller · Ausgezeichnet mit dem Bloody Cover 2023";link.href="https://www.solibro.de/buecher/Liquid";dialog.showModal();});
 books.forEach(([title,author,url,award,category,slug],i)=>{
  const card=document.createElement("button");card.type="button";card.className="book-piece"+(award?" book-award":"");card.setAttribute("aria-label",title+" in Großansicht");
  card.style.setProperty("--tilt",["-3deg","5deg","-7deg","4deg","-4deg","5deg","-3deg"][i%7]);card.style.setProperty("--delay",(-i*2.7)+"s");
  const cover=document.createElement("span");cover.className="book-object";
  const img=document.createElement("img");img.alt=title;img.loading="lazy";img.decoding="async";img.addEventListener("error",()=>{card.remove();},{once:true});img.src=url;
  cover.append(img);const label=document.createElement("span");label.className="book-caption";const name=document.createElement("strong"),sub=document.createElement("small");name.textContent=title;sub.textContent=award?author+" · Bloody Cover 2023":author;label.append(name);if(author)label.append(sub);card.append(cover,label);stage.append(card);
  const show=()=>{synopsis.hidden=slug!=="Hashtag-DDR";synopsis.textContent=synopsis.hidden?"":"Der Medienjournalist und Grimme-Online-Award-Preisträger Holger Kreymeier entwirft ein alternatives Deutschland im Jahr 2023, in dem die DDR fortbesteht und digitaler Widerstand beide deutschen Staaten herausfordert.";large.src=url;large.alt=title;caption.textContent=[title,author,"SOLIBRO Verlag"].filter(Boolean).join(" · ");genre.textContent=category+(award?" · Ausgezeichnet mit dem Bloody Cover 2023":"");link.href="https://www.solibro.de/buecher/"+slug;dialog.showModal();};card.addEventListener("click",show);if(award){root.querySelector(".book-feature-open")?.addEventListener("click",show);card.classList.remove("book-award");}
 });
})();