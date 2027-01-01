/* Kopfhörer um den Hals: eigenes, völlig steifes Teil in der Szene (nicht im Leib, der sich dehnt). Wird von vogel_buehne.js aufgerufen; fehlt diese Datei, läuft der Vogel ohne ihn.
   Je Bild: 1. Lage suchen, in der die Auflagepunkte den verformten Körper nicht durchdringen, 2. darauf an drei Punkten hüpfen (nur nach oben, nie in den Körper hinein). */
window.VogelKopfhoerer = function ({ T, sc, leib, K, biege, GU, FU, F, GLANZ, STUDIO, ruhig }) {
  const R = Math.PI / 180, V = (x, y, z) => new T.Vector3(x, y, z);
  const g = new T.Group(); g.name = 'Kopfhoerer'; sc.add(g);

  /* ---------- Haut in Ruhelage abtasten ---------- */
  const probe = new T.Mesh(K.geometry, new T.MeshBasicMaterial({ side: 2 })), ray = new T.Raycaster(); probe.updateMatrixWorld();
  const pol = (az, y, r) => V(Math.sin(az * R) * r, y, Math.cos(az * R) * r);
  const haut = (az, y) => { const d = pol(az, 0, 1); ray.set(pol(az, y, 3), d.clone().negate()); const h = ray.intersectObject(probe, false)[0]; return h.point.clone() };
  const normale = p => { const az = Math.atan2(p.x, p.z) / R, a = haut(az + 4, p.y), b = haut(az - 4, p.y), c = haut(az, p.y + .06), d = haut(az, p.y - .06); return a.sub(b).cross(c.sub(d)).normalize() };

  /* ---------- Material ---------- */
  const an = m => { const alt = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { alt.call(m, s, r); Object.assign(s.uniforms, GU, { glanz: GLANZ }) }; m.customProgramCacheKey = () => 'kh' + m.id; return m };
  const M = {
    polster: an(new T.MeshStandardMaterial({ color: '#f28a1c', roughness: .95 })), metall: an(new T.MeshPhysicalMaterial({ color: '#c9ccd0', metalness: .75, roughness: .3, clearcoat: .3 })),
    dunkel: an(new T.MeshStandardMaterial({ color: '#2b2d31', roughness: .55 })), grau: an(new T.MeshStandardMaterial({ color: '#7d828a', roughness: .45, metalness: .3 })), knopf: an(new T.MeshPhysicalMaterial({ color: '#e8571c', roughness: .3, clearcoat: 1 })),
    glas: an(new T.MeshStandardMaterial({ color: '#dfe8ec', roughness: .3, transparent: true, depthWrite: false })) };
  /* Klares Plastik: gemaltes Studio statt echter Spiegelung. Helle Fenster und dunkle Streifen wandern mit Kamera und Kopfhörer, unabhängig von den Lichtern (nur Farbe und Helligkeit folgen der Stimmung) */
  const studio = (m, code) => { const alt = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { alt(s, r); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 glanz;' + STUDIO).replace('#include <opaque_fragment>', `#include <opaque_fragment>
    {vec3 n=normalize(vNormal),v=normalize(vViewPosition);float f=pow(1.-abs(dot(n,v)),3.);vec2 st=studio(inverseTransformDirection(reflect(-v,n),viewMatrix));${code}}`) } };
  studio(M.glas, `float li=clamp(st.x*(1.05+.5*f),0.,1.),du=st.y*(1.-li);vec3 c=mix(vec3(.50,.56,.60),vec3(1.5),li);c=mix(c,vec3(.03,.035,.045),du*.75);gl_FragColor=vec4(c*glanz+outgoingLight*.15,clamp(.13+.62*f+.86*li+.42*du,0.,.97));`);
  studio(M.metall, `gl_FragColor.rgb=gl_FragColor.rgb*(1.-.45*st.y)+glanz*st.x*.42;`); studio(M.knopf, `gl_FragColor.rgb+=glanz*st.x*(.22+.5*f);`);
  { const alt = M.polster.onBeforeCompile; M.polster.onBeforeCompile = (s, r) => { alt(s, r); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}').replace('#include <color_fragment>', '#include <color_fragment>\n{float n=hs(floor(vO*190.)),m=hs(floor(vO*95.)+7.);diffuseColor.rgb*=.90+.10*n+.08*m;}') } }
  const teil = (geo, mat, eltern, schatten = true) => { const m = new T.Mesh(geo, mat); m.castShadow = schatten && mat !== M.glas; m.receiveShadow = true; if (mat === M.glas) m.renderOrder = 12; eltern.add(m); return m };

  /* ---------- Muscheln: flach auf der oberen Brust, Polster zum Vogel, Technik nach außen ---------- */
  const auflage = [], dreher = (P, n = 64) => new T.LatheGeometry(P.map(p => new T.Vector2(p[0], p[1])), n);
  const rund = (ra, h, e, y0 = 0) => { const P = [[0, y0]]; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; P.push([ra - e + e * Math.sin(a), y0 + e - e * Math.cos(a)]) } for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; P.push([ra - e + e * Math.cos(a), y0 + h - e + e * Math.sin(a)]) } P.push([0, y0 + h]); return P };
  const RP = .285, HP = .165, muschel = {};
  for (const s of [1, -1]) { const c = haut(33 * s, 1.49), n = normale(c), hoch = V(0, 1, 0).addScaledVector(n, -n.y).normalize(), m = new T.Group(); m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(hoch.clone().cross(n).negate(), n, hoch.clone().cross(n).negate().cross(n))); m.position.copy(c).addScaledVector(n, .035); m.scale.setScalar(1.14); g.add(m); muschel[s] = { c: m.position.clone(), n, hoch };
    teil(dreher(rund(RP, HP, .075)), M.polster, m);
    const z = HP - .015; teil(dreher([[0, z], [.205, z], [.205, z + .045], [0, z + .045]]), M.dunkel, m);
    /* sichtbare Technik: Platine, Zahnkranz, Schraube, Lötpunkte */
    const kr = []; for (let i = 0; i < 96; i++) { const a = i / 96 * 2 * Math.PI, r = .128 + .010 * Math.tanh(4 * Math.sin(a * 12)); kr.push(V(Math.cos(a) * r, z + .052, Math.sin(a) * r)) } teil(new T.TubeGeometry(new T.CatmullRomCurve3(kr, true), 192, .0065, 6, true), M.grau, m, false);
    teil(dreher([[0, z + .045], [.034, z + .045], [.034, z + .085], [.022, z + .095], [0, z + .095]], 6), M.metall, m, false); teil(dreher([[.060, z + .046], [.074, z + .046], [.074, z + .054], [.060, z + .054], [.060, z + .046]]), M.grau, m, false);
    for (let i = 0; i < 9; i++) { const a = i * .33 + 1.1, d = teil(new T.SphereGeometry(.0085, 8, 6), M.metall, m, false); d.position.set(Math.cos(a) * .172, z + .048, Math.sin(a) * .172) } for (let i = 0; i < 3; i++) { const a = -.4 - i * .5, d = teil(new T.BoxGeometry(.038, .018, .024), M.grau, m, false); d.position.set(Math.cos(a) * .095, z + .052, Math.sin(a) * .095); d.rotation.y = -a }
    /* flacher Knopf auf dem Deckel, nur auf der rechten Muschel des Vogels (vom Betrachter aus links) */ if (s < 0) { teil(dreher([[.044, -.016], [.0435, .003], [.040, .010], [.033, .0135], [.016, .015], [0, .0155]], 32), M.knopf, m).position.set(-.118 * s, z + .125, .062);
    teil(new T.TorusGeometry(.047, .0055, 8, 40).rotateX(Math.PI / 2), M.metall, m, false).position.set(-.118 * s, z + .123, .062); }
    { const P = [[.226, z - .012], [.230, z + .02], [.230, z + .062]]; for (let i = 1; i <= 8; i++) { const a = i / 8 * Math.PI / 2; P.push([.196 + .034 * Math.cos(a), z + .062 + .034 * Math.sin(a)]) } P.push([.186, z + .094], [.180, z + .100]); for (let i = 1; i <= 14; i++) { const x = 1 - i / 14; P.push([.176 * x, z + .103 + .040 * (1 - x * x)]) } teil(dreher(P, 80), M.glas, m) }
    for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * Math.PI, r = i % 2 ? .20 : .26, p = c.clone().addScaledVector(n, .035).addScaledVector(hoch, Math.sin(a) * r).addScaledVector(hoch.clone().cross(n), Math.cos(a) * r); auflage.push({ q: p, w: .6 }) } auflage.push({ q: c.clone().addScaledVector(n, .035), w: 1.2 }) }

  /* ---------- Bügel ---------- */
  const AUS = .036, KANTE = [.31, .226];   // Schaft über dem Schaumstoff: Höhe an der Muschel, Abstand und Höhe am Polsterrand
  const start = s => { const m = muschel[s]; return m.c.clone().addScaledVector(m.n, .20 + AUS).addScaledVector(m.hoch, .15).addScaledVector(V(0, 1, 0).cross(m.n).normalize(), .055 * s) };
  const halb = [[54, 1.868, 1.115], [74, 1.942, .995], [96, 1.975, .920], [130, 1.995, .865]];
  const bogen = (...k) => new T.CatmullRomCurve3([start(1), ...(k[0] ? [k[0]] : []), ...halb.map(p => pol(...p)), pol(180, 2.01, .83), ...halb.slice().reverse().map(p => pol(-p[0], p[1], p[2])), ...(k[1] ? [k[1]] : []), start(-1)], false, 'centripetal');
  /* Punkt am Polsterrand: liegt auf dem glatten Bogen und wird nur senkrecht zur Muschel angehoben, damit der Schaft nicht in den Schaumstoff taucht */
  const roh = bogen(), kante = s => { const m = muschel[s]; for (let i = 0; i < 400; i++) { const p = roh.getPointAt(s > 0 ? i / 1000 : 1 - i / 1000), d = p.clone().sub(m.c), h = d.dot(m.n); if (Math.sqrt(d.lengthSq() - h * h) > KANTE[0]) return p.addScaledVector(m.n, Math.max(0, KANTE[1] - h)) } };
  const weg = bogen(kante(1), kante(-1));
  const zug = (u0, u1, br, di, mat, n = 90, ab = 0, ec = .45) => { const P = [], I = [], k = 24; for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n, p = weg.getPointAt(u), t = weg.getTangentAt(u), a = V(p.x, .25, p.z).normalize(), e_ = Math.min(1, Math.max(0, Math.min(u, 1 - u) / .20)); a.lerp(muschel[u < .5 ? 1 : -1].n, 1 - e_ * e_ * (3 - 2 * e_)); a.addScaledVector(t, -a.dot(t)).normalize(); const b = t.clone().cross(a); p.addScaledVector(a, ab); for (let j = 0; j < k; j++) { const w = j / k * 2 * Math.PI, e = x => Math.sign(x) * Math.abs(x) ** ec; const q = p.clone().addScaledVector(b, e(Math.cos(w)) * br / 2).addScaledVector(a, e(Math.sin(w)) * di / 2); P.push(q.x, q.y, q.z) } }
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + (j + 1) % k; I.push(a, b, a + k, b, b + k, a + k) } for (const [o, r] of [[0, 1], [n * k, 0]]) for (let j = 1; j < k - 1; j++) I.push(o, r ? o + j + 1 : o + j, r ? o + j : o + j + 1); const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(P, 3)); ge.setIndex(I); ge.computeVertexNormals(); return teil(ge, mat, g) };
  /* Der Metallbügel läuft durch die Hülse bis zwei Drittel in den klaren Schaft, das letzte Drittel ist schwarz */
  const A = .115; zug(A / 3, 1 - A / 3, .080, .018, M.metall, 160); for (const [a, b] of [[0, A], [1, 1 - A]]) { zug(a, b, .138, .072, M.glas, 40, 0, .72); zug(a, a + (b - a) * .35, .060, .026, M.dunkel, 20); zug(a + (b - a) * .92, a + (b - a) * 1.12, .144, .076, M.metall, 10) }
  for (let i = 1; i < 14; i++) { const p = weg.getPointAt(.07 + .86 * i / 14), a = V(p.x, 0, p.z).normalize(); auflage.push({ q: p.addScaledVector(a, -.02), w: 1 }) }

  /* ---------- Lage: kleinste Quadrate mit sechs Freiheitsgraden, Durchdringung zählt zehnfach ---------- */
  for (const a of auflage) { a.s = haut(Math.atan2(a.q.x, a.q.z) / R, a.q.y); a.n = normale(a.s); a.d = a.q.clone().sub(a.s).dot(a.n); a.t = V(0, 1, 0).cross(a.n).normalize(); a.b = a.n.clone().cross(a.t) }
  const mitte = V(0, 1.75, 0), q = new T.Quaternion(), pos = V(), dq = new T.Quaternion(), h = [0, 1, 2].map(() => V()), arm = V(), x = V(), kr = V();
  const H_ = { auf: 0, kipp: 6.5, hub: .02 };
  function loese(n) { leib.updateMatrixWorld(); for (const a of auflage) { biege(a.s, h[0]); biege(kr.copy(a.s).addScaledVector(a.t, .02), h[1]); biege(kr.copy(a.s).addScaledVector(a.b, .02), h[2]); for (const p of h) p.applyMatrix4(leib.matrixWorld); a.S = (a.S || V()).copy(h[0]); a.N = (a.N || V()).copy(h[1]).sub(h[0]).cross(kr.copy(h[2]).sub(h[0])).normalize(); a.G = a.d + .05 * Math.max(0, FU.lang.value - 1) }
    for (let it = 0; it < n; it++) { const H = Array.from({ length: 6 }, () => new Float64Array(7)), zeile = (d, e, w) => { kr.copy(arm).cross(d); const J = [kr.x, kr.y, kr.z, d.x, d.y, d.z]; for (let i = 0; i < 6; i++) { for (let j = 0; j < 6; j++) H[i][j] += w * J[i] * J[j]; H[i][6] -= w * J[i] * e } };
      for (const a of auflage) { arm.copy(a.q).sub(mitte).applyQuaternion(q); x.copy(arm).add(mitte).add(pos).sub(a.S); const e = x.dot(a.N) - a.G; zeile(a.N, e, a.w * (e < 0 ? 10 : 1)); const r = kr.copy(a.q).sub(a.s).clone(); for (const d of [h[1].set(1, 0, 0), h[2].set(0, 1, 0), h[0].set(0, 0, 1)]) zeile(d.clone(), x.dot(d) - r.dot(d), .10 * a.w) }
      for (let i = 0; i < 6; i++) H[i][i] += 1e-6; for (let i = 0; i < 6; i++) { for (let k = i + 1; k < 6; k++) { const f = H[k][i] / H[i][i]; for (let j = i; j < 7; j++) H[k][j] -= f * H[i][j] } } const o = new Float64Array(6); for (let i = 5; i >= 0; i--) { let s = H[i][6]; for (let j = i + 1; j < 6; j++) s -= H[i][j] * o[j]; o[i] = s / H[i][i] }
      const w = Math.hypot(o[0], o[1], o[2]); if (w > 1e-9) q.premultiply(dq.setFromAxisAngle(kr.set(o[0] / w, o[1] / w, o[2] / w), Math.min(w, .5))).normalize(); pos.x += o[3]; pos.y += o[4]; pos.z += o[5] }
    g.quaternion.copy(q); g.position.copy(mitte).applyQuaternion(q).negate().add(mitte).add(pos);
    /* offene Flügel: vorn liegen bleiben, hinten und seitlich anheben (Kippen um die Muscheln) */
    if (H_.auf > .001) { const p = kr.copy(muschel[1].c).add(muschel[-1].c).multiplyScalar(.5).applyMatrix4(g.matrix.compose(g.position, g.quaternion, g.scale)).clone(); dq.setFromAxisAngle(x.set(1, 0, 0).applyQuaternion(q), (H_.kipp + 6 * Math.min(1, Math.max(0, pos.y / .36))) * R * H_.auf); g.quaternion.premultiply(dq); g.position.sub(p).applyQuaternion(dq).add(p); g.position.y += (H_.hub + .035 * Math.min(1, Math.max(0, pos.y / .36))) * H_.auf }
  }
  /* Hüpfen: linke Muschel, rechte Muschel und Nacken sind drei Massen, die auf dem Körper liegen. Stoppt der Körper, fliegen sie weiter, fallen zurück und prallen ab.
     Aus den drei Höhen entsteht eine Ebene, der Kopfhörer bleibt also steif */
  const FALL = 11, TRAEGE = .34, PRALL = .44, HOCH = .085, L = [[.62, 1.5, .95], [-.62, 1.5, .95], [0, 2, -.83]].map(p => ({ p: V(...p), l: 0, v: 0, y: null, w: 0 })), zg = new T.Matrix4(), zd = new T.Matrix4(), eu = new T.Euler();
  let gierAlt = null, gw = 0, gv = 0;
  function huepfe(dt) { zg.compose(g.position, g.quaternion, g.scale); const gz = Math.atan2(zg.elements[8], zg.elements[10]);
    for (const m of L) { const y = kr.copy(m.p).applyMatrix4(zg).y; if (dt > 0 && m.y !== null) { const w = Math.max(-6, Math.min(6, (y - m.y) / dt)), n = Math.max(1, Math.ceil(dt / .004)), hh = dt / n, stoss = -(w - m.w) * TRAEGE; m.w = w; m.v += stoss; for (let i = 0; i < n; i++) { m.v -= FALL * hh; m.l += m.v * hh; if (m.l <= 0) { m.l = 0; m.v = m.v < -.22 ? -m.v * PRALL : 0 } else if (m.l > HOCH * 2) { m.l = HOCH * 2; m.v = Math.min(m.v, 0) } } } m.y = y }
    const mi = (L[0].v + L[1].v + L[2].v) / 3, z = 1 - Math.exp(-dt * 9); for (const m of L) if (m.l > 0) m.v += (mi - m.v) * z;
    /* Kopfrucke: dreht einen Hauch später mit */
    if (gierAlt !== null && dt > 0) { gw = Math.max(-.075, Math.min(.075, gw - (gz - gierAlt) * .30)); const n = Math.max(1, Math.ceil(dt / .004)), hh = dt / n; for (let i = 0; i < n; i++) { gv += (-gw * 420 - gv * 15) * hh; gw += gv * hh } gw = Math.max(-.075, Math.min(.075, gw)) } gierAlt = gz;
    const [a, b, c] = L.map(m => HOCH * Math.tanh(m.l / HOCH)), f = (a + b) / 2, nz = (f - c) / 1.78, nx = (a - b) / 1.24;
    zd.makeRotationFromEuler(eu.set(-nz, gw, nx)); zd.setPosition(0, 1.7 + f - nz * .95, 0).multiply(new T.Matrix4().makeTranslation(0, -1.7, 0)); zg.multiply(zd).decompose(g.position, g.quaternion, g.scale) }
  function bild(dt) { if (!g.visible) return; const z = Math.max(F.L.auf, F.R.auf); H_.auf += (z - H_.auf) * (1 - Math.exp(-dt * 16)); loese(3); if (!ruhig) huepfe(Math.min(dt, .05)); g.updateMatrixWorld(true) }
  function zeige(x) { if (x && !g.visible) { for (const m of L) { m.l = m.v = m.w = 0; m.y = null } gierAlt = null; gw = gv = 0; g.visible = true; loese(12) } g.visible = !!x }
  loese(12);
  return { g, M, H_, L, bild, loese, zeige, farbe: x => M.polster.color.set(x), test: { weg, muschel, pol, haut, pos, q, V } };
};
