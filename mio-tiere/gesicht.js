/* Webcam -> Tier: liest Kopf, Blick, Lider, Mund und Mimik und gibt sie als Signale an tier.gesicht() weiter.
   Was die Tiere unterscheidet, steht in art: ruhe(traegheit) = wie stark Zittern geschluckt wird, leicht(empfindlich) = Schwelle der Mimik, namen = Gefuehle [froh, ueberrascht, wuetend, traurig].
   Links und rechts sind Bildschirmseiten aus Sicht der Person (wie ein Spiegel). Winkel in Grad gegenüber der Neutralhaltung. */
export function Gesicht(tier, art, melde = () => { }) {
const klemm = (x, a, b) => Math.min(b, Math.max(a, x)), glatt = (a, b, x) => { x = klemm((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x) }, G = 180 / Math.PI;
const video = Object.assign(document.createElement('video'), { muted: true, playsInline: true });
const Z = { an: false, phase: 'aus', video, werte: null, ms: 0, fps: 0, gesperrt: 0 }; let arb = null, strom = null, frei = false, letzt = -1, null_ = null, probe = [], weg = 0, halt = {}, fz = 0, gen = 0;
const phase = p => { if (Z.phase !== p) { Z.phase = p; melde(p) } };

/* Rohwerte: Kopflage aus der Matrix, Mimik aus den 52 Reglern */
function roh(w, m) { const s = n => ((w[n + 'Left'] || 0) + (w[n + 'Right'] || 0)) / 2;
  return { gier: -Math.atan2(m[8], m[10]) * G, nick: Math.asin(klemm(m[9], -1, 1)) * G, roll: -Math.atan2(m[4], m[5]) * G, x: -m[12], y: m[13], z: m[14],
    bx: (w.eyeLookOutRight + w.eyeLookInLeft - w.eyeLookOutLeft - w.eyeLookInRight) / 2, by: s('eyeLookUp') - s('eyeLookDown'),
    lidL: w.eyeBlinkLeft, lidR: w.eyeBlinkRight, kiefer: w.jawOpen, press: s('mouthPress'), laecheln: s('mouthSmile'), brauHoch: (w.browInnerUp + s('browOuterUp')) / 2, weit: s('eyeWide'), brauTief: s('browDown'), nase: s('noseSneer'), winkelTief: s('mouthFrown'), kinn: w.mouthShrugLower } }
/* Kleines Zittern wird geschluckt, große Bewegungen gehen durch */
const still = (n, x, d) => { d *= art.ruhe(tier.S.gesicht.traegheit); const h = halt[n] ??= x, a = Math.min(1, Math.abs(x - h) / d); return halt[n] = h + (x - h) * a * a };
const median = a => a.sort((x, y) => x - y)[a.length >> 1];
function deute(r) { const n = null_, mi = k => klemm((r[k] - n[k]) / (1 - Math.min(n[k], .8)), 0, 1);
  const runter = klemm(n.by - r.by, 0, 1), lid = k => glatt(.18, .5, (r[k] - n[k]) - .3 * runter), em = art.leicht(tier.S.gesicht.empfindlich), stufe = (a, b, x) => glatt(a * em, b * em, x), froh = stufe(.12, .5, mi('laecheln')), rest = 1 - .85 * froh;
  const [F, U, W, T] = art.namen, w = { [F]: froh, [U]: stufe(.11, .44, mi('brauHoch') + mi('weit') * .5) * rest, [W]: stufe(.11, .4, mi('brauTief') + mi('nase') * .3) * rest, [T]: stufe(.055, .27, mi('winkelTief') + mi('kinn') * .25) * rest * (1 - .5 * mi('kiefer')) }, su = Object.values(w).reduce((a, b) => a + b, 0); if (su > 1) for (const k in w) w[k] /= su;
  return { gier: still('gier', r.gier - n.gier, 2.5), nick: still('nick', r.nick - n.nick, 2.5), roll: still('roll', r.roll - n.roll, 2.5), x: still('x', r.x - n.x, .8), y: still('y', r.y - n.y, .8), z: still('z', r.z - n.z, 1.5), bx: still('bx', r.bx - n.bx, .12), by: still('by', r.by - n.by, .12), lidL: lid('lidL'), lidR: lid('lidR'), mund: Math.pow(glatt(.03, .62, mi('kiefer')), .8), press: glatt(.15, .6, mi('press')), w } }

function empfang({ data: d }) { if (d.art === 'bereit') { frei = true; return phase('suche') } if (d.art === 'fehler') { const t = d.text; stopp(); Z.fehler = t; return melde('fehler') }
  frei = true; const t = performance.now(); Z.ms += (d.ms - Z.ms) * .1; if (fz) Z.fps += (1000 / Math.max(t - fz, 1) - Z.fps) * .1; fz = t; Z.gesperrt = d.gesperrt; if (d.f) Z.fehler = d.f;
  if (!d.w || !d.m) { weg ||= t; if (t - weg > 400) { tier.gesicht(null); Z.werte = null; if (!null_) probe = []; phase('suche') } return }
  weg = 0; const r = roh(d.w, d.m); Z.roh = r;
  if (!null_) { phase('messen'); probe.push(r); if (probe.length < 24) return; null_ = Object.fromEntries(Object.keys(r).map(k => [k, median(probe.map(p => p[k]))])); probe = []; halt = {} }
  phase('folgt'); tier.gesicht(Z.werte = deute(r)) }
/* Der Takt kommt von der Bühne und läuft damit auch im Schwebefenster weiter */
tier.auf('bild', () => { if (!Z.an || !frei || video.readyState < 2 || video.currentTime === letzt) return; letzt = video.currentTime; frei = false; const a = arb;
  createImageBitmap(video).then(bild => { if (a === arb && a) a.postMessage({ art: 'bild', bild }, [bild]); else bild.close() }, () => frei = true) });
async function start() { if (Z.an) return; const g = ++gen; Z.an = true; Z.fehler = ''; phase('laden');
  try { const s = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 }, facingMode: 'user' }, audio: false }); if (g !== gen) return s.getTracks().forEach(t => t.stop());
    strom = s; s.getVideoTracks()[0].addEventListener('ended', stopp); video.srcObject = s; await video.play(); if (g !== gen) return; null_ = null; probe = []; weg = fz = 0; arb = new Worker('./gesicht/arbeiter.js'); arb.onmessage = empfang; arb.onerror = e => { stopp(); Z.fehler = e.message || 'Arbeiter'; melde('fehler') }; arb.postMessage({ art: 'start' }) }
  catch (e) { if (g === gen) { stopp(); throw e } } }
function stopp() { gen++; strom?.getTracks().forEach(t => t.stop()); strom = null; video.srcObject = null; arb?.terminate(); arb = null; frei = false; Z.an = false; Z.werte = null; tier.gesicht(null); phase('aus') }
return Object.assign(Z, { start, stopp, neutral() { if (Z.an) { null_ = null; probe = [] } } });
}
