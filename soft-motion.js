/* Progressive polish: no layout hiding, no dependency on network or scroll timing. */
(() => {
 if(!("IntersectionObserver" in window))return;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 const seen=new WeakSet(),watched=new WeakSet(),blobWatched=new WeakSet();
 const revealSelector="#projekte .section-heading > h2,#projekte .section-heading > .lead,#projekte .projects-editorial > p,#designarbeiten > h2,#designarbeiten > .lead,#wissenschaft .category-intro-copy > h2,#wissenschaft .category-intro-copy > .lead,#illustration .category-intro-copy > h2,#illustration .category-intro-copy > .lead,.workflow-heading > h3,.workflow-heading > p:not(.workflow-instruction),#stationen .section-heading > h2";
 const mediaSelector=".work-frame,.book-object,.category-collage,.ai-icon-collage,.haarfrei-icon,.streetart-side,.workflow-map,.geeks-stage";
 const reveal=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;const el=entry.target;reveal.unobserve(el);if(seen.has(el))continue;seen.add(el);if(reduced.matches||document.body.classList.contains("pdf-mode"))continue;if(typeof el.animate==="function")el.animate([{opacity:.55,translate:"0 5px"},{opacity:1,translate:"0 0"}],{duration:480,delay:Math.min(100,Number(el.dataset.softDelay||0)),easing:"cubic-bezier(.2,.7,.3,1)"});}}, {rootMargin:"0px 0px -3% 0px",threshold:0});
 const media=new IntersectionObserver(entries=>{for(const entry of entries)entry.target.classList.toggle("media-outside",!entry.isIntersecting);},{rootMargin:"220px 0px"});
 const blobs=new IntersectionObserver(entries=>{for(const entry of entries){const svg=entry.target.querySelector(":scope > .blob-svg");if(svg)svg.dataset.motionFar=entry.isIntersecting?"no":"yes";}},{rootMargin:"260px 0px"});
 function register(){
  document.querySelectorAll(revealSelector).forEach((el,i)=>{if(watched.has(el))return;watched.add(el);el.dataset.softDelay=String(i%3*35);const r=el.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0){seen.add(el);return;}reveal.observe(el);});
  document.querySelectorAll(mediaSelector).forEach(el=>{if(watched.has(el))return;watched.add(el);media.observe(el);});
  document.querySelectorAll(".organic-blob,.float-bubble").forEach(el=>{if(blobWatched.has(el))return;blobWatched.add(el);blobs.observe(el);});
 }
 register();
 // Reveal newly decoded images only inside fixed-size preview frames. Never touch crossfades.
 document.addEventListener("load",e=>{const el=e.target;if(!(el instanceof HTMLImageElement)||reduced.matches||!el.matches(".work-piece:not(.lipoid-feature):not(.heart-feature):not(.journal-feature) .work-frame > img,.book-object > img")||!el.animate)return;const r=el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const card=el.closest(".work-piece,.book-piece");el.animate([{opacity:.25},{opacity:1}],{duration:Number(card?.dataset.galleryDecodeTime||350),easing:"ease-out"});},true);
 // Re-register if the existing variant renderer creates new content.
 let queued=false;const main=document.querySelector("main");new MutationObserver(records=>{if(!records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches?.(".float-bubble,.work-piece,.book-piece,.work-frame,.category-collage")||n.querySelector?.(".float-bubble,.work-piece,.book-piece")))))return;if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;register();});}}).observe(main,{childList:true,subtree:true});
})();
