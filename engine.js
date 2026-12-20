const DATA = window.PORTFOLIO_DATA;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function catmullRomClosedPath(pts) {
  const n = pts.length;
  if (n < 3) return "";
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d + " Z";
}

const blobInstances = [];
const miniBlobInstances = [];

function setupOrganicContainers() {
  document.querySelectorAll(".blob-svg").forEach(el => el.remove());
  blobInstances.length = 0;

  document.querySelectorAll(".organic-blob, .float-bubble").forEach((container, idx) => {
    const seed = parseFloat(container.dataset.blobSeed || (idx + 1)) * 1.73;
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "blob-svg");

    const defs = document.createElementNS(svgNS, "defs");
    const gradId = `glassGrad-${idx}`;
    const rimId = `rimGrad-${idx}`;

    defs.innerHTML = `
      <radialGradient id="${gradId}" cx="28%" cy="18%" r="85%">
        <stop offset="0%" stop-color="rgba(255, 224, 194, 0.12)" />
        <stop offset="48%" stop-color="rgba(82, 39, 21, 0.22)" />
        <stop offset="100%" stop-color="rgba(16, 9, 7, 0.34)" />
      </radialGradient>
      <linearGradient id="${rimId}" x1="0%" y1="0%" x2="90%" y2="100%">
        <stop offset="0%" stop-color="rgba(255, 228, 200, 0.42)" />
        <stop offset="45%" stop-color="rgba(200, 117, 71, 0.16)" />
        <stop offset="100%" stop-color="rgba(255, 210, 170, 0.05)" />
      </linearGradient>
    `;
    svg.appendChild(defs);

    const outerPath = document.createElementNS(svgNS, "path");
    outerPath.setAttribute("fill", `url(#${gradId})`);
    outerPath.setAttribute("stroke", `url(#${rimId})`);
    outerPath.setAttribute("stroke-width", "1.1");

    const innerPath = document.createElementNS(svgNS, "path");
    innerPath.setAttribute("fill", "rgba(7, 4, 3, 0.60)");
    innerPath.setAttribute("stroke", "rgba(255, 216, 184, 0.10)");
    innerPath.setAttribute("stroke-width", "0.8");

    svg.appendChild(outerPath);
    svg.appendChild(innerPath);
    container.prepend(svg);

    const outerAnchors = [
      { nx: 0.06, ny: 0.12, rx: 0.016, ry: 0.018, ph: seed + 0.2 },
      { nx: 0.38, ny: 0.03, rx: 0.015, ry: 0.017, ph: seed + 1.1 },
      { nx: 0.78, ny: 0.08, rx: 0.018, ry: 0.016, ph: seed + 2.0 },
      { nx: 0.97, ny: 0.38, rx: 0.017, ry: 0.020, ph: seed + 2.9 },
      { nx: 0.93, ny: 0.74, rx: 0.018, ry: 0.017, ph: seed + 3.8 },
      { nx: 0.62, ny: 0.96, rx: 0.016, ry: 0.017, ph: seed + 4.7 },
      { nx: 0.20, ny: 0.95, rx: 0.017, ry: 0.016, ph: seed + 5.5 },
      { nx: 0.02, ny: 0.54, rx: 0.015, ry: 0.020, ph: seed + 6.3 }
    ];

    const innerAnchors = [
      { nx: 0.08, ny: 0.14, rx: 0.012, ry: 0.014, ph: seed + 0.9 },
      { nx: 0.44, ny: 0.07, rx: 0.014, ry: 0.012, ph: seed + 1.8 },
      { nx: 0.84, ny: 0.15, rx: 0.015, ry: 0.014, ph: seed + 2.7 },
      { nx: 0.93, ny: 0.44, rx: 0.014, ry: 0.015, ph: seed + 3.4 },
      { nx: 0.86, ny: 0.82, rx: 0.015, ry: 0.014, ph: seed + 4.2 },
      { nx: 0.50, ny: 0.92, rx: 0.014, ry: 0.014, ph: seed + 5.1 },
      { nx: 0.14, ny: 0.90, rx: 0.014, ry: 0.014, ph: seed + 5.9 },
      { nx: 0.05, ny: 0.52, rx: 0.012, ry: 0.015, ph: seed + 6.7 }
    ];

    blobInstances.push({ svg, outerPath, innerPath, outerAnchors, innerAnchors });
  });
}

const miniVisibility=typeof IntersectionObserver==="function"?new IntersectionObserver(entries=>{for(const entry of entries)entry.target.dataset.motionFar=entry.isIntersecting?"no":"yes";},{rootMargin:"180px 0px"}):null;
function setupMiniBlobs() {
  miniVisibility?.disconnect();
  miniBlobInstances.length = 0;
  const svgNS = "http://www.w3.org/2000/svg";
  document.querySelectorAll(".morph-bullet").forEach((el, idx) => {
    el.innerHTML = "";
    const size = parseFloat(el.dataset.size || "11");
    const color = el.dataset.color || "rgba(252, 246, 238, 0.92)";

    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", size * 1.45);
    svg.setAttribute("height", size * 1.45);
    svg.setAttribute("viewBox", "0 0 24 24");

    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("fill", color);
    svg.appendChild(path);
    el.appendChild(svg);

    miniVisibility?.observe(el);
    miniBlobInstances.push({ path, phase: idx * 1.37, speed: 0.42 + (idx % 5) * 0.07 });
  });
}

const portraitClipPathEl = document.getElementById("portraitClipPath");
const frameOutline1 = document.getElementById("frameOutline1");
const frameOutline2 = document.getElementById("frameOutline2");
const orbitOrb1 = document.getElementById("orbitOrb1");
const orbitOrb2 = document.getElementById("orbitOrb2");

function buildOrbPath(cx, cy, rBase, t, phase) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const r = rBase + Math.sin(a * 2 + t + phase) * (rBase * 0.10) + Math.cos(a * 3 - t * 0.6) * (rBase * 0.06);
    pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
  return catmullRomClosedPath(pts);
}

let blobPaintTime=-Infinity;
function quietReferenceScene(){return ["design","science","art"].includes(document.body.dataset.scene);}
function animateBlobs(nowMs) {
  if (!reduceMotion) requestAnimationFrame(animateBlobs);
  if(document.hidden||document.body.classList.contains("pdf-mode"))return;
  const interval=quietReferenceScene()?80:32;
  if(nowMs-blobPaintTime<interval)return;
  blobPaintTime=nowMs;
  const t = reduceMotion ? 0 : nowMs * 0.00038;

  for (const b of blobInstances) {
    if(b.svg.dataset.motionFar==="yes"&&b.svg.hasAttribute("viewBox"))continue;
    const w = b.svg.clientWidth || 600;
    const h = b.svg.clientHeight || 340;
    b.svg.setAttribute("viewBox", `0 0 ${w} ${h}`);

    const oPts = b.outerAnchors.map(a => ({
      x: (a.nx + Math.sin(t + a.ph) * a.rx) * w,
      y: (a.ny + Math.cos(t * 0.85 + a.ph * 1.3) * a.ry) * h
    }));
    const iPts = b.innerAnchors.map(a => ({
      x: (a.nx + Math.cos(t * 0.92 + a.ph) * a.rx) * w,
      y: (a.ny + Math.sin(t * 0.78 + a.ph * 1.1) * a.ry) * h
    }));

    b.outerPath.setAttribute("d", catmullRomClosedPath(oPts));
    b.innerPath.setAttribute("d", catmullRomClosedPath(iPts));
  }

  // The hero only needs its outlines updated while it is near the viewport.
  if(!portraitClipPathEl.hasAttribute("d")||!document.getElementById("mediaBlobWrap")?.classList.contains("portrait-away")){
  const frameBase = [
    { x: 0.16, y: 0.07, p: 0.1 }, { x: 0.52, y: 0.04, p: 1.2 }, { x: 0.85, y: 0.10, p: 2.3 },
    { x: 0.95, y: 0.45, p: 3.4 }, { x: 0.88, y: 0.86, p: 4.1 }, { x: 0.50, y: 0.96, p: 5.0 },
    { x: 0.13, y: 0.88, p: 5.8 }, { x: 0.05, y: 0.48, p: 6.4 }
  ];

  const clipPts = frameBase.map(a => ({
    x: a.x + Math.sin(t * 0.65 + a.p) * 0.011,
    y: a.y + Math.cos(t * 0.55 + a.p * 1.2) * 0.011
  }));
  portraitClipPathEl.setAttribute("d", catmullRomClosedPath(clipPts));

  const mapToFrame = (pts, padScale, ox, oy) => pts.map(pt => ({
    x: 200 + (pt.x - 0.5) * 314 * padScale + ox,
    y: 240 + (pt.y - 0.5) * 378 * padScale + oy
  }));

  const ring1 = frameBase.map(a => ({
    x: a.x + Math.sin(t * 0.65 + a.p) * 0.014,
    y: a.y + Math.cos(t * 0.58 + a.p) * 0.014
  }));
  const ring2 = frameBase.map(a => ({
    x: a.x + Math.cos(t * 0.55 + a.p + 1.4) * 0.015,
    y: a.y + Math.sin(t * 0.62 + a.p + 0.9) * 0.015
  }));

  frameOutline1.setAttribute("d", catmullRomClosedPath(mapToFrame(ring1, 1.05, -2, -1)));
  frameOutline2.setAttribute("d", catmullRomClosedPath(mapToFrame(ring2, 1.09, 3, 2)));

  // Sehr ruhiges, langsames gegenläufiges Kreisen (~80–100s pro Runde)
  const angle1 = reduceMotion ? 2.4 : nowMs * 0.000075;
  const angle2 = reduceMotion ? 5.6 : -nowMs * 0.000060 + 2.8;

  const orb1X = 200 + Math.cos(angle1) * 176;
  const orb1Y = 240 + Math.sin(angle1) * 206;
  const orb2X = 200 + Math.cos(angle2) * 183;
  const orb2Y = 240 + Math.sin(angle2) * 213;

  orbitOrb1.setAttribute("d", buildOrbPath(orb1X, orb1Y, 10, t * 1.4, 0.5));
  orbitOrb2.setAttribute("d", buildOrbPath(orb2X, orb2Y, 6, t * 1.6, 3.1));

  }
  // Mini-Blobs
  const mt = reduceMotion ? 0 : nowMs * 0.0010;
  for (const m of miniBlobInstances) {
    if(m.path.hasAttribute("d")&&m.path.closest(".morph-bullet")?.dataset.motionFar==="yes")continue;
    const pts = [];
    const triWeight = 0.5 + 0.5 * Math.sin(mt * 0.42 + m.phase);
    const ovalWeight = 0.5 + 0.5 * Math.cos(mt * 0.35 + m.phase * 0.7);
    const rot = mt * 0.22 + m.phase;

    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + rot;
      const r = 7.4
        + Math.cos(3 * (ang - rot)) * 1.85 * triWeight
        + Math.cos(2 * (ang + rot * 0.5)) * 1.65 * ovalWeight
        + Math.sin(ang * 2 + mt * m.speed + m.phase) * 0.72;
      pts.push({ x: 12 + Math.cos(ang) * r, y: 12 + Math.sin(ang) * r });
    }
    m.path.setAttribute("d", catmullRomClosedPath(pts));
  }

}


function bindClusterFocus(clusterEl) {
  const bubbles = clusterEl.querySelectorAll(".float-bubble");
  bubbles.forEach(b => {
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      const already = b.classList.contains("is-focused");
      bubbles.forEach(x => x.classList.remove("is-focused"));
      if (!already) {
        b.classList.add("is-focused");
        clusterEl.classList.add("has-active");
      } else {
        clusterEl.classList.remove("has-active");
      }
    });
  });
}

document.addEventListener("click", () => {
  document.querySelectorAll(".float-cluster").forEach(c => {
    c.classList.remove("has-active");
    c.querySelectorAll(".float-bubble").forEach(b => b.classList.remove("is-focused"));
  });
});

function renderVariant(variantKey) {
  if (!Object.prototype.hasOwnProperty.call(DATA.variants, variantKey)) variantKey = "default";
  const v = DATA.variants[variantKey];

  document.getElementById("heroEyebrow").textContent = v.eyebrow;
  document.getElementById("heroHeadline").textContent = v.headline;
  document.getElementById("heroLead").textContent = v.lead;
  document.getElementById("uspText").textContent = v.usp;
  document.getElementById("projectsIntro").textContent = "Die folgenden Galerien zeigen ausgewählte visuelle Arbeiten. Ergänzend dazu umfasst meine berufliche Praxis auch Projekte, die hier nicht als einzelne Arbeitsprobe abgebildet sind.";

  document.getElementById("heroTags").innerHTML = v.tags.map(t => `
    <li><a href="#kompetenzen" class="hero-skill-link"><span class="morph-bullet" data-size="10"></span><span>${t}</span></a></li>
  `).join("");

  const orderedProjects = DATA.projects.filter(p => variantKey === "default" || v.categories.includes(p.category)).sort((a, b) => {
    const ia = v.categories.indexOf(a.category);
    const ib = v.categories.indexOf(b.category);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  const projectsGrid = document.getElementById("projectsGrid");
  const aiProject = DATA.projects.find(p => p.category === "ai");
  projectsGrid.innerHTML = aiProject ? `
    <article class="float-bubble ai-project-feature" data-blob-seed="11">
      <div class="blob-content ai-project-layout">
        <div class="ai-project-copy ai-project-intro">
          <div class="project-meta"><span class="morph-bullet" data-size="9"></span><span>Generative KI · Medienproduktion</span></div>
          <h3>Generative Medienproduktion</h3>
          <p>Ich betreue ein lokal betriebenes System für generative Bild- und Videoproduktion. Im Mittelpunkt stehen kontrollierbare, wiederverwendbare Workflows und ihre Integration in die gestalterische Praxis.</p>
        </div>
        <div class="ai-icon-collage" role="img" aria-label="Kupferfarbene Logos von ChatGPT, Civitai, ComfyUI und Claude">
          <img class="ai-icon-backdrop" src="assets/Kollage_Copper%20AI%20Workstation%20Collage.png" alt="" loading="lazy" decoding="async">
          <svg class="ai-icon-orbit" viewBox="0 0 320 258" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path d="M160 12 C242 8 306 46 307 124 C308 200 245 245 160 246 C77 247 12 205 13 130 C14 52 79 16 160 12 Z" pathLength="100"/>
            <path class="ai-icon-glint" d="M160 12 C242 8 306 46 307 124 C308 200 245 245 160 246 C77 247 12 205 13 130 C14 52 79 16 160 12 Z" pathLength="100"/>
          </svg>
          <img class="ai-tool-icon ai-tool-chatgpt" src="assets/ChatGPT_Kupfer.png" alt="" loading="lazy" decoding="async">
          <img class="ai-tool-icon ai-tool-civitai" src="assets/Futuristic%20Copper%20CIVITAI%20Logo.png" alt="" loading="lazy" decoding="async">
          <img class="ai-tool-icon ai-tool-comfy" src="assets/Shiny%20Copper%20ComfyUI%20Icon.png" alt="" loading="lazy" decoding="async">
          <img class="ai-tool-icon ai-tool-claude" src="assets/Claude_Kupfer.png" alt="" loading="lazy" decoding="async">
        </div>
        <div class="ai-project-copy ai-project-continuation">
          <p>Mit ComfyUI, FLUX, Qwen Image und LTX entwickle ich Bild- und Videoworkflows, trainiere LoRAs und arbeite an konsistenten Charakteren und Avataren. Codex und Claude Code unterstützen mich bei der Entwicklung von Anwendungen und Automatisierungen.</p>
          <p class="ai-project-note">Ausgewählte Medien und eine interaktive Beispielübung finden sich im folgenden Produktionsnetzwerk.</p>
        </div>
      </div>
    </article>` : "";

  const timelineCluster = document.getElementById("timelineCluster");
  timelineCluster.innerHTML = DATA.experience.map((s, idx) => `
    <article class="float-bubble scroll-focus" data-blob-seed="${20 + idx}">
      <div class="blob-content">
        <div class="project-meta">
          <span class="morph-bullet" data-size="9"></span>
          <span>${s.period} · ${s.org}</span>
        </div>
        <h3>${s.role}</h3>
        <p>${s.short}</p>
        <div class="bubble-extra">
          <div class="bubble-extra-inner">
            <p class="bubble-extra-text">${s.extra}</p>
          </div>
        </div>
        <span class="hover-hint">Mehr erfahren</span>
      </div>
    </article>
  `).join("");

  bindClusterFocus(timelineCluster);

  const b = DATA.basics;
  document.getElementById("contactLead").textContent = b.availability;
  // Static, directly actionable contact links are already present in both HTML versions.
  // Refresh from profile data without replacing the accessible icon markup.
  const contactLinks=document.querySelectorAll("#contactPills .contact-action a");
  if(contactLinks.length===2){
    contactLinks[0].href="mailto:"+b.email+"?subject="+encodeURIComponent("Anfrage über das Portfolio – Michael Rühle");
    contactLinks[0].querySelector("small").textContent=b.email;
    contactLinks[1].href="tel:"+b.phone.replace(/\D/g,"").replace(/^0/,"+49");
    contactLinks[1].querySelector("small").textContent=b.phone;
  }

  document.querySelectorAll("#variantDock button[data-variant]").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.variant === variantKey);
  });

  renderATS(v, orderedProjects);
  setupOrganicContainers();
  setupMiniBlobs();
  updateScrollEffects();
}

function renderATS(v, orderedProjects) {
  const b = DATA.basics;
  const isBerthold=location.pathname.includes("/berthold");
  const portfolioUrl="https://michaelmruehle-jpg.github.io/synopsis/"+(isBerthold?"berthold/":"");
  document.getElementById("atsContent").innerHTML = `
    <section class="ats-profile-block"><div class="ats-profile-copy"><header class="ats-document-header"><div class="ats-header-text"><h1>${b.name}</h1>
    <div class="ats-role">${v.label}</div>
    <div class="ats-contact">${b.location} | Mobil: ${b.phone} | E-Mail: ${b.email}</div></div></header>
    <h2>Profil</h2>
    <p class="ats-entry">${v.atsSummary}</p></div><div class="ats-signature-only ats-portrait-panel"><img class="ats-portrait" src="assets/Portrait_blicktoview.png" alt="" decoding="sync"><svg class="ats-autograph" viewBox="0 0 597.3 231.46" role="img" aria-label="Unterschrift Michael Rühle" xmlns="http://www.w3.org/2000/svg"><path d="M559,200.95c-173.49,95.32-364.81-72.07-540.65-15.11-8.4,4.2-16.53,11.14-17.73,19.49-.53,3.68.68,6.83,2.95,9.32,45.17,51.36,165.36-123.28,185.81-168.99-20.4,31.11-34.52,70.71-40.34,108.62-.79,4.75.04,5.68,3.85,2.04,29.11-26.7,53.35-59.29,70.2-94.9-12.54,24.75-32.33,55.24-30.63,82.66,2.23,7.31,11.33,4.4,16.03-.4,5.8-5.67,7.85-16.91,15.04-20.82.95-.15-1.05,2.54-1.38,3.06-3.36,4.97-5.16,11.05-5.01,17.06-.02,4.33,2.32,5.79,6.3,4.12,6.32-2.36,12.05-6.28,16.63-11.21.38-.37,2.36-2.68,2.16-1.11-1.11,4.47-3.02,9-4.36,13.4-1.44,4.34.75,3.74,3.97,1.91,40.61-22.29,72.44-60.3,87.05-104.26.97-3.04.19-3.32-2.09-1.1-43.54,42.75-68.71,100.61-92.26,157.11-.88,2.02-1.83,4.17-1.3.89,5.77-30,23.51-57.67,48.41-75.4,3.36-2.36,4.39-.37,4.41,2.9.16,7.5-.92,15.07-3.11,22.24-1.34,4.11-.56,4.68,3,2,12.25-9,23.49-19.53,33.2-31.22.89-1.1,1.42-1.87.05-.54-8.98,9.08-16.45,19.81-21.91,31.33-2.12,4.41-.25,3.75,2.63,1.4,8.16-6.46,15.15-14.5,20.39-23.44,4.12-7.35-3.54,1.07-4.68,3.12-11.25,14.87,7.46,28.58,17.8,11.51,1.05-1.87,6.21-11.35.91-9.87-12.82,6.26,3.31,25.35,18.01,11.25,17.83-16.23,29.34-40.07,38.54-62.34.27-.65.52-1.28.71-1.81.44-1.22.56-1.9.22-1.82-16.09,17.02-40,54.28-31.38,75.73,18.72,31.48,83.85-91.72,93.27-105.31,1.72-2.77,1.24-1.31,0,1.5-23.86,54.45-44.18,110.46-60.77,167.55-1.23,4.11-1.4,5.52.85.74,19.81-40.41,36-91.49,1.52-129.17-6.67-8.14-12.03-18.92-7.34-29.26,2.86-6.84,8.76-12.76,14.93-17.5,174.22-111.94,330.72,7.17,1.28,81.6-.28-.21.18-.73,1.14-1.44,19.3-13.22,53.66-19.71,60.96,5.42,2.22,6.78.26,12.89-3.33,18.99-4.58,8.75-12.88,18.1-11.68,28.28.76,4.55,4.04,9.25,8.36,10.25,19.02,2.22,50.11-22.49,66.24-38.01,17.5-17.76,34.24-37.04,29.74-53.13-28.32-65.69-259.81-19.29-319.95,2.91-4.99,2.03-6.13-3.26-2.52-6.31" fill="none" stroke="currentColor" stroke-width=".45" stroke-linecap="round" stroke-linejoin="round"/></svg></div></section>
    <h2>Kernkompetenzen</h2>
    <p class="ats-entry">${v.tags.join(" • ")}</p>
    <h2>Ausgewählte Arbeitsproben</h2>
    ${orderedProjects.map(p => `<div class="ats-entry"><strong>${p.title}</strong> (${p.meta})<br/>${p.desc} ${p.extra}</div>`).join("")}
    <h2 class="ats-career-start">Berufserfahrung</h2>
    ${DATA.experience.map(e => `<div class="ats-entry"><strong>${e.period} | ${e.role}</strong> | ${e.org}<br/>${e.short} ${e.extra}</div>`).join("")}
    <h2>Ausbildung &amp; Studium</h2>
    ${DATA.education.map(e => `<div class="ats-entry"><strong>${e.period} | ${e.role}</strong> | ${e.org}<br/>${e.detail}</div>`).join("")}
    ${[...(DATA.earlyCareer || [])].reverse().map(e => `<div class="ats-entry"><strong>${e.period} | ${e.role}</strong> | ${e.org}<br/>${e.short}</div>`).join("")}
    <h2>Sprachen und weitere Angaben</h2>
    <p class="ats-entry">${b.qualifications}</p>
    <h2>Berufliche Interessen</h2>
    <p class="ats-entry">${b.careerInterest}</p>
    <footer class="ats-portfolio-footer"><div class="ats-portfolio-copy"><strong>Digitales Portfolio</strong><br><a href="${portfolioUrl}">${portfolioUrl}</a></div><img class="ats-qr" src="${isBerthold?"berthold/portfolio-qr.svg":"assets/portfolio-qr.svg"}" alt="QR-Code zum digitalen Portfolio" width="96" height="96" loading="eager" decoding="sync"><div class="ats-signature-only ats-footer-mark"><svg class="aroid-line-icon" viewBox="-4 -4 476.67 320.87" fill="none" stroke="currentColor" stroke-width=".95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path vector-effect="non-scaling-stroke" d="M114.18,107.96c11.02,3.71,22.6,9,29.63,18.55,43.53,59.09,73.68,65.09,73.68,65.09,0,0,91.87-17.48,36.29-60.88-10.61-8.29-38.1-9.99-45.19-25.06C160.22,31.98,67.08,77.53.05,84.53c7.72-.81,20.36,9.81,25.4,14.78,10.68,10.53,19.02,23.12,30.45,33.24s24.92,19.58,38.9,26.99c4.5,2.39,9.27,4.75,12.26,8.88,2.66,3.68,3.55,8.29,4.63,12.7,4.19,17.13,12.15,33.33,23.14,47.11,7.89,9.89,17.82,18.83,30.03,22.15,12.78,3.47,27.22.04,37.06-8.82,10.15-9.14,14.09-22.42,12.76-35.72,15.2,12.58,27.11,28.74,35.35,46.77,8.9,18.86,14.49,39.43,16.22,60.22,4.07-48.38,18.8-97.97,43.8-138.54-6.33-4.38-10.05-12.57-10.59-21,3.46-50.42,40.27-37.38-5.93-92.31-13.01-30.13,22.97-49.23,46.49-45.73,7.72-6.42,16.81-11.17,26.64-13.36,17.14-3.81,35.02.46,49.85,9.46,7.67,4.65,14.93,10.59,20.71,17.47,5.67,6.75,15.33,7.14,21.77,13.9,5.26,5.52,8.51,12.92,9.03,20.53-1.66-2.88-4.62-4.96-7.89-5.55-.23,8.24-3.65,16.21-8.73,22.7-5.08,6.49-11.76,11.6-18.9,15.72-22.2,12.81-54.14,18.37-78.3,7.63-10.54-4.24-28.64-8.43-30.54-22.22,5.77-14.09,19.67,6.39,22.48,14.05,2.52-16.36,6.31-36.97,18.85-48.83,3.42-3.63,8.79-6.82,13.57-3.9,12.57,7.03-10.54,52.23-17.49,58.1-8.7,3.81-20.86-2.6-26.83,8.3-9.03,13.84-28.33,44.85-19.64,61.8,8.94,13.51,30.95,10.82,41.22,1.05,20.59-14.57,2.1-42.25,15.41-59.56"/></svg></div></footer>
  `;
}

// Parallax & Scroll-Fokus
const copperReflections = document.querySelectorAll("[data-copper-parallax]");
const copperSheens = document.querySelectorAll("[data-copper-sheen]");
const bgParallax = document.querySelectorAll("[data-parallax]");

function updateScrollEffects() {
  const y = window.scrollY;
  const vh = window.innerHeight;

  copperReflections.forEach(el => {
    const speed = parseFloat(el.dataset.copperParallax) || 0.25;
    el.style.transform = `translate3d(0, ${y * speed * 0.35}px, 0)`;
  });

  copperSheens.forEach(el => {
    const speed = parseFloat(el.dataset.copperSheen) || 0.4;
    const shift = ((y * speed * 0.12) % 140) - 40;
    el.style.transform = `translate3d(${shift}%, ${y * 0.04}px, 0)`;
  });

  bgParallax.forEach(el => {
    const speed = parseFloat(el.dataset.parallax) || 0.08;
    el.style.transform = `translate3d(0, ${-y * speed}px, 0)`;
  });

  // Read geometry first, then write only for nearby cards; never blur distant media.
  const focusUpdates=[];
  document.querySelectorAll(".scroll-focus").forEach(card => {
    if (card.closest(".float-cluster:has(.float-bubble:hover), .float-cluster.has-active")) return;
    const rect = card.getBoundingClientRect();
    if(rect.bottom < -vh*.35 || rect.top > vh*1.35)return;
    const center = rect.top + rect.height / 2;
    const distRatio = Math.abs(center - vh / 2) / (vh * 0.74);
    const edge = Math.max(0, distRatio - 0.60);
    const blur = Math.min(3.5, edge * 6.5);
    const opacity = Math.max(0.55, 1 - edge * 0.55);
    focusUpdates.push([card,blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : "none",opacity.toFixed(2)]);
  });
  for(const [card,filter,opacity] of focusUpdates){
    if(card.style.filter!==filter)card.style.filter=filter;
    if(card.style.opacity!==opacity)card.style.opacity=opacity;
  }
}

let ticking = false;
window.addEventListener("scroll", () => {
  if (!ticking) {
    requestAnimationFrame(() => { updateScrollEffects(); ticking = false; });
    ticking = true;
  }
}, { passive: true });

// Öl-Projektor & seltene Schwebepartikel
const canvas = document.getElementById("oilCanvas");
const ctx = canvas.getContext("2d");
let w = 0, h = 0;

function resizeCanvas() {
  w = canvas.width = Math.max(1,Math.round(window.innerWidth*.65));
  h = canvas.height = Math.max(1,Math.round(window.innerHeight*.65));
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const oilBlobs = [
  { x: 0.76, y: 0.25, r: 0.34, vx: 0.00016, vy: 0.00012, c1: "rgba(186, 86, 36, 0.20)", c2: "rgba(186, 86, 36, 0)" },
  { x: 0.22, y: 0.65, r: 0.38, vx: -0.00013, vy: 0.00010, c1: "rgba(145, 42, 16, 0.17)", c2: "rgba(145, 42, 16, 0)" },
  { x: 0.68, y: 0.78, r: 0.30, vx: 0.00011, vy: -0.00014, c1: "rgba(218, 138, 62, 0.15)", c2: "rgba(218, 138, 62, 0)" }
];

const particles = Array.from({ length: 16 }, () => ({
  x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 1.3,
  vy: -(0.00010 + Math.random() * 0.00018), vx: (Math.random() - 0.5) * 0.00008, a: 0.05 + Math.random() * 0.14
}));

let ambientLast=0;
function drawAmbient(now=performance.now()) {
  if (!reduceMotion) requestAnimationFrame(drawAmbient);
  if(document.hidden||document.body.classList.contains("pdf-mode")){ambientLast=0;return;}
  const interval=quietReferenceScene()?125:32;
  if(ambientLast&&now-ambientLast<interval)return;
  const step=ambientLast?Math.min(8,(now-ambientLast)/16.67):1;ambientLast=now;
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = "screen";
  oilBlobs.forEach(b => {
    if (!reduceMotion) {
      b.x += b.vx*step; b.y += b.vy*step;
      if (b.x < 0.1 || b.x > 0.9) b.vx *= -1;
      if (b.y < 0.1 || b.y > 0.9) b.vy *= -1;
    }
    const px = b.x * w, py = b.y * h, pr = b.r * Math.max(w, h);
    const grad = ctx.createRadialGradient(px, py, 0, px, py, pr);
    grad.addColorStop(0, b.c1); grad.addColorStop(1, b.c2);
    ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
  });
  particles.forEach(p => {
    if (!reduceMotion) {
      p.y += p.vy*step; p.x += p.vx*step;
      if (p.y < -0.05) p.y = 1.05;
      if (p.x < -0.05) p.x = 1.05;
      if (p.x > 1.05) p.x = -0.05;
    }
    ctx.fillStyle = `rgba(255, 214, 175, ${p.a})`;
    ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.r*.65, 0, Math.PI * 2); ctx.fill();
  });
}
drawAmbient();

// Navigation, Varianten & PDF
document.querySelectorAll("#variantDock button[data-variant]").forEach(btn => {
  btn.addEventListener("click", () => {
    const v = btn.dataset.variant;
    renderVariant(v);
    const url = new URL(window.location);
    url.searchParams.set("v", v);
    history.replaceState({}, "", url);
  });
});

function togglePdf(force) {
  const next = typeof force === "boolean" ? force : !document.body.classList.contains("pdf-mode");
  document.body.classList.toggle("pdf-mode", next);
  window.scrollTo({ top: 0, behavior: "instant" });
}

function setATSStyle(style){const view=document.getElementById("atsView");view.dataset.atsStyle=style==="classic"?"classic":"signature";document.querySelectorAll("[data-ats-choice]").forEach(btn=>{if(btn.closest("#atsView"))btn.setAttribute("aria-pressed",String(btn.dataset.atsChoice===view.dataset.atsStyle));});}
document.querySelectorAll("[data-ats-choice]").forEach(btn=>btn.addEventListener("click",()=>{setATSStyle(btn.dataset.atsChoice);if(!document.body.classList.contains("pdf-mode"))togglePdf(true);}));
setATSStyle(new URLSearchParams(location.search).get("ats")==="classic"?"classic":"signature");
document.getElementById("dockPdfBtn").addEventListener("click", () => togglePdf());
document.getElementById("exitPdfBtn").addEventListener("click", () => togglePdf(false));

const params = new URLSearchParams(window.location.search);
renderVariant(params.get("v") || "default");
if (params.get("pdf") === "1") togglePdf(true);
requestAnimationFrame(animateBlobs);