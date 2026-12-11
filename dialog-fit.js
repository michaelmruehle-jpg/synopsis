/* Fit simple media dialogs to the visible viewport; never hide overflowing text. */
(() => {
 const selector=".gallery-image-dialog,.book-dialog,.video-reference-dialog,.cidp-dialog";
 let raf=0;
 function fit(dialog){
   if(!dialog.open)return;
   const media=dialog.querySelector(":scope > img,:scope > video,:scope > .video-reference-player");if(!media)return;
   dialog.style.removeProperty("--fit-media-height");dialog.classList.remove("fit-side");
   if(dialog.classList.contains("gallery-image-dialog")){
     const extra=dialog.querySelector(":scope > div:not([hidden])");
     if(extra&&matchMedia("(min-width:751px)").matches&&(dialog.classList.contains("heart-dialog")||media.naturalHeight>media.naturalWidth*.85||dialog.scrollHeight>dialog.clientHeight+30))dialog.classList.add("fit-side");
     return; // preserve readable image size; allow vertical scrolling if needed
   }
   const overflow=()=>Math.max(0,dialog.scrollHeight-dialog.clientHeight);
   let excess=overflow();
   if(excess>90&&dialog.classList.contains("gallery-image-dialog")&&matchMedia("(min-width:751px)").matches&&dialog.querySelector(":scope > div:not([hidden])")){dialog.classList.add("fit-side");excess=overflow();}
   if(excess<=2)return;
   const original=media.getBoundingClientRect().height;
   const floor=Math.min(original,Math.max(130,Math.min(240,window.innerHeight*.34)));
   let limit=Math.max(floor,original-excess-6);
   dialog.style.setProperty("--fit-media-height",limit+"px");
   for(let i=0;i<3&&overflow()>2&&limit>floor;i++){limit=Math.max(floor,limit-overflow()-4);dialog.style.setProperty("--fit-media-height",limit+"px");}
 }
 function schedule(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>document.querySelectorAll(selector).forEach(fit));}
 const observer=new MutationObserver(records=>{if(records.some(r=>r.target.matches?.(selector)))schedule();});
 document.querySelectorAll(selector).forEach(d=>observer.observe(d,{attributes:true,attributeFilter:["open"]}));
 document.addEventListener("load",e=>{if(e.target.closest?.(selector))schedule();},true);
 document.addEventListener("loadedmetadata",e=>{if(e.target.closest?.(selector))schedule();},true);
 window.addEventListener("resize",schedule);window.visualViewport?.addEventListener("resize",schedule);
 document.fonts?.ready.then(schedule);
})();
