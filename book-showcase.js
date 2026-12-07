/* Buchcover: Originalmotive als freistehende Buchobjekte. */
(() => {
 const root=document.getElementById("bookShowcase");if(!root)return;
 const books=[
 ["liquid","Bloody Cover 2023","assets/design/Buch-liquid_coveraward.png",true],
 ["Der gestohlene Mohairpullover","Rita Karolyi","assets/design/covers/mohair.webp"],
 ["Seele auf Eis","Reiner Laux","assets/design/covers/seele.webp"],
 ["Fucking Famous","Anne Hashagen","assets/design/covers/famous.webp"],
 ["Retter in dunkler Zeit","Frank Littek","assets/design/covers/retter.webp"],
 ["Zerstörung der Meinungsfreiheit","Christian J. Zeller","assets/design/covers/zeller.webp"],
 ["Achtung, Sie verlassen den demokratischen Sektor","Gunnar Kunz","assets/design/covers/sektor.webp"]
 ];
 const stage=document.createElement("div");stage.className="book-stage";root.append(stage);
 const dialog=document.createElement("dialog");dialog.className="work-lightbox book-dialog";dialog.setAttribute("aria-label","Buchcover in Großansicht");
 const close=document.createElement("button");close.type="button";close.className="work-close";close.textContent="Schließen ×";
 const large=document.createElement("img"),caption=document.createElement("p");dialog.append(close,large,caption);document.body.append(dialog);
 close.addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener("close",()=>large.removeAttribute("src"));
 books.forEach(([title,author,url,award],i)=>{
  const card=document.createElement("button");card.type="button";card.className="book-piece"+(award?" book-award":"");card.setAttribute("aria-label",title+" in Großansicht");
  card.style.setProperty("--tilt",["-3deg","5deg","-7deg","4deg","-4deg","5deg","-3deg"][i]);card.style.setProperty("--delay",(-i*2.7)+"s");
  const cover=document.createElement("span");cover.className="book-object";
  const img=document.createElement("img");img.alt=title;img.loading="lazy";img.decoding="async";img.addEventListener("error",()=>{card.remove();},{once:true});img.src=url;
  cover.append(img);const label=document.createElement("span");label.className="book-caption";const name=document.createElement("strong"),sub=document.createElement("small");name.textContent=title;sub.textContent=author;label.append(name,sub);card.append(cover,label);stage.append(card);
  card.addEventListener("click",()=>{large.src=url;large.alt=title;caption.textContent=title+" · "+author+" · SOLIBRO Verlag";dialog.showModal();});
 });
})();