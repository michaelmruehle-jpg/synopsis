/* Detect edge alpha for standalone popup images, leaving transparent artwork untouched. */
(() => {
 const selector=".work-lightbox:not(.carlsen-dialog) img";
 const cache=new Map();
 function apply(img){
   if(!img.matches(selector)||img.classList.contains("depth-background")||!img.complete||!img.naturalWidth)return;
   const src=img.currentSrc||img.src;if(!src)return;
   if(cache.has(src)){img.classList.toggle("popup-opaque-edge",cache.get(src));return;}
   let opaque=/\.jpe?g(?:[?#]|$)/i.test(src);
   if(!opaque){try{const c=document.createElement("canvas");c.width=64;c.height=64;const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0,64,64);const pixels=ctx.getImageData(0,0,64,64).data;let edge=0,solid=0;for(let y=0;y<64;y++)for(let x=0;x<64;x++){if(x>1&&x<62&&y>1&&y<62)continue;edge++;if(pixels[(y*64+x)*4+3]>245)solid++;}opaque=solid/edge>.98;}catch(e){return;}}
   cache.set(src,opaque);img.classList.toggle("popup-opaque-edge",opaque);
 }
 document.addEventListener("load",e=>{if(e.target instanceof HTMLImageElement)apply(e.target);},true);
 document.querySelectorAll(selector).forEach(apply);
})();
