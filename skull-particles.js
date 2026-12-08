/* A small radial field of light, behind the original transparent skull artwork. */
(() => {
 const wrap=document.querySelector("#fokus .skull-visual"),layer=wrap?.querySelector(".skull-particles");
 if(!layer)return;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)"),mobile=matchMedia("(max-width:750px)");
 const rand=(a,b)=>a+Math.random()*(b-a);
 let visible=false;
 function sync(){layer.classList.toggle("particles-running",visible&&!document.hidden&&!reduced.matches);}
 function populate(){
   layer.replaceChildren();if(reduced.matches)return;
   const count=mobile.matches?20:34,frag=document.createDocumentFragment();
   for(let i=0;i<count;i++){
     const p=document.createElement("span");p.className="skull-particle"+(i%5<2?" particle-turquoise":" particle-white");
     const angle=2*Math.PI*(i+rand(-.35,.35))/count;
     const radius=rand(.72,1.08),dur=rand(11,21),size=rand(1.4,3.8);
     p.style.setProperty("--sx",(Math.cos(angle)*rand(5,16)).toFixed(2)+"px");
     p.style.setProperty("--sy",(Math.sin(angle)*rand(5,16)).toFixed(2)+"px");
     p.style.setProperty("--dx",(Math.cos(angle)*radius*100).toFixed(2)+"cqw");
     p.style.setProperty("--dy",(Math.sin(angle)*radius*92).toFixed(2)+"cqw");
     p.style.setProperty("--size",size.toFixed(2)+"px");
     p.style.setProperty("--life",dur.toFixed(2)+"s");
     p.style.setProperty("--delay",(-rand(0,dur)).toFixed(2)+"s");
     p.style.setProperty("--strength",rand(.38,.82).toFixed(2));
     p.style.setProperty("--soft",rand(0,.65).toFixed(2)+"px");
     frag.append(p);
   }
   layer.append(frag);sync();
 }
 if("IntersectionObserver" in window){new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();},{rootMargin:"50px"}).observe(wrap);}else visible=true;
 reduced.addEventListener("change",populate);mobile.addEventListener("change",populate);
 document.addEventListener("visibilitychange",sync);populate();
})();
