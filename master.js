/* Kompetenzlandschaft und Nachweise */
(() => {
  const d = window.PORTFOLIO_DATA;
  const landscape = document.getElementById("skillLandscape");
  const detail = document.getElementById("skillDetail");
  const buttons = [];
  function select(index) {
    const s = d.skills[index];
    buttons.forEach((b,i) => b.setAttribute("aria-pressed", String(i === index)));
    detail.replaceChildren();
    const h = document.createElement("h3"); h.textContent = s.title;
    const p = document.createElement("p"); p.textContent = s.detail;
    const a = document.createElement("a"); a.href = "#projekte"; a.textContent = "Zu den Arbeitsproben";
    detail.append(h,p,a);
  }
  d.skills.forEach((s,i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "skill-orb";
    b.style.setProperty("--phase", (i * -2.3) + "s");
    b.setAttribute("aria-controls","skillDetail");
    const h = document.createElement("strong"); h.textContent = s.title;
    const p = document.createElement("span"); p.textContent = s.short;
    b.append(h,p);
    b.addEventListener("click",()=>select(i));
    b.addEventListener("focus",()=>select(i));
    b.addEventListener("pointerenter",()=>select(i));
    buttons.push(b); landscape.append(b);
  });
  select(0);
  const list = document.getElementById("credentialsList");
  d.credentials.forEach(c => {
    const a = document.createElement("article");
    const h = document.createElement("h3"); h.textContent = c.title;
    const small = document.createElement("small"); small.textContent = c.org;
    const p = document.createElement("p"); p.textContent = c.detail;
    a.append(small,h,p); list.append(a);
  });
})();
