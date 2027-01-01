/* Gemeinsame Bedienung für alle Tiere: Pult, Tasten, Stimme, Webcam, Presets, Rückgängig und Export.
   Es ist immer nur ein Tier geladen. wechsle() räumt das alte ganz ab und baut Leinwand und Pult neu auf.
   Was ein Tier unterscheidet, steht in seiner Datei tier_*.js (dort „A“ genannt), die Bühne selbst heißt hier „b“. */
import { Gesicht } from './gesicht.js';
import { Controller, PADHILFE } from './controller.js';
import { Sprechtext, sprechseite } from './sprechtext.js';
import wal from './tier_wal.js';
import gimpel from './tier_gimpel.js';

const TIERE = { wal, gimpel };
const $ = i => document.getElementById(i), wurzel = document.documentElement, cl = document.body.classList;
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e }, taste = x => el('kbd', { textContent: x });
let it; const sag = x => { const i = $('info'); i.textContent = x; i.hidden = false; clearTimeout(it); it = setTimeout(() => i.hidden = true, 4200) };
const pz = v => Math.round(v * 100) + ' %', gr = v => Math.round(v) + '°', mm = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const zieh = (liste, ausser) => { const l = liste.filter(x => x !== ausser); return l[Math.floor(Math.random() * l.length)] };
/* schreib() meldet false, wenn der Browser nichts speichern darf oder der Platz voll ist */
const speicher = { lies(k) { try { return JSON.parse(localStorage.getItem("mio-tiere:" + k)) } catch { return null } }, schreib(k, v) { try { localStorage.setItem("mio-tiere:" + k, JSON.stringify(v)); return true } catch { return false } } };

/* Sichern: im Artefakt über den Speicherdialog, lokal als normaler Download */
const eingebettet = !!window.claude?.use; let dl = null; if (eingebettet) claude.use('downloads').then(d => dl = d).catch(() => { });
async function sichern(filename, data) {
  if (dl) { try { await dl.save({ filename, data }); sag('Gespeichert: ' + filename) } catch (e) { sag(e?.code === 'declined' ? 'Nicht gespeichert.' : 'Speichern ist hier nicht möglich. Die lokale Vorschau kann es.') } return }
  if (eingebettet) return sag('Speichern ist hier nicht verfügbar. Die lokale Vorschau kann es.');
  const a = el('a', { href: URL.createObjectURL(data instanceof Blob ? data : new Blob([data])), download: filename }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); sag('Gespeichert: ' + filename);
}

/* ---------- Presets: je Tier eine Liste { name, bild, einstellung }, neueste zuerst ---------- */
const ohneSpeicher = {}, presets = id => ohneSpeicher[id] || (Array.isArray(speicher.lies(id + '-presets')) ? speicher.lies(id + '-presets') : []);
const legPresets = (id, l) => { if (speicher.schreib(id + '-presets', l)) { delete ohneSpeicher[id]; return true } ohneSpeicher[id] = l; return false };
const VOLL = ' Der Browser kann es hier aber nicht dauerhaft speichern. Sichere deine Presets als Datei.';
const gueltig = p => p && typeof p.name === 'string' && p.name.trim() && p.einstellung && Array.isArray(p.einstellung.lichter) && p.einstellung.farben;
const tierVon = s => !s?.farben ? null : 'brust' in s.farben ? 'gimpel' : 'wal' in s.farben ? 'wal' : null;
/* Fügt Presets aus einer Datei hinzu. Gleiche Presets werden übersprungen, gleiche Namen durchgezählt */
function nimmPresets(id, neu) {
  const l = presets(id); let n = 0;
  for (const p of [...neu].reverse()) {
    if (!gueltig(p) || tierVon(p.einstellung) !== id) continue; const kern = JSON.stringify(p.einstellung); if (l.some(x => JSON.stringify(x.einstellung) === kern)) continue;
    const basis = p.name.trim().slice(0, 40); let name = basis, i = 2; while (l.some(x => x.name === name)) name = `${basis} (${i++})`;
    l.unshift({ name, bild: /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(p.bild) ? p.bild : '', einstellung: p.einstellung }); n++;
  }
  return n ? { n, ok: legPresets(id, l) } : { n, ok: true };
}

/* ---------- Pult: gemeinsame Seiten, das Tier ergänzt seine eigenen Abschnitte ---------- */
const TABS = { licht: 'Licht', farben: 'Farben', tier: '', stimme: 'Stimme', gesicht: 'Gesicht', sichern: 'Presets' };
const seite = (n, inhalt) => `<div class="seite" id="s-${n}" role="tabpanel" aria-labelledby="t-${n}" hidden>${inhalt}\n</div>`;
const seiten = A => seite('licht', `
 <section><h2>Stimmung</h2><div class="g" id="stimmungen"></div></section>${A.filter || ''}
 <section><h2>Lichtquellen</h2><div class="st"><div class="g g3" id="lwahl"></div><div class="st" id="lregler"></div><label class="hk"><input type="checkbox" id="zeigen">Lichter in der Szene zeigen und verschieben</label></div></section>
 <section><h2>Gesamtlicht</h2><div class="st" id="gesamt"></div></section>${A.licht}
 <section><h2>Eigene Stimmung</h2><form class="zeile" id="sform"><input type="text" id="sname" maxlength="24" placeholder="Name der Stimmung" aria-label="Name der Stimmung"><button>Merken</button></form><p style="margin-top:8px">Merkt sich nur Licht und Hintergrund. Für alles zusammen nimm ein Preset.</p></section>`)
  + seite('farben', A.farben) + seite('tier', A.tier) + seite('stimme', `
 <section><h2>Mikrofon</h2><div class="st"><button id="mik" class="haupt" aria-pressed="false">Mikrofon einschalten <kbd>M</kbd></button><p>${A.er} bewegt ${A.text.mund} live zu deiner Stimme. Der Ton bleibt auf deinem Gerät.</p></div></section>
 <section><h2>Audiodatei</h2><div class="st"><label class="kn"><input type="file" id="datei" accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac"><span id="dname">Datei wählen oder hierher ziehen</span></label><div class="g"><button id="play" disabled>Abspielen <kbd>P</kbd></button><button id="stop" disabled>Zum Anfang</button></div><label class="r"><span>Position</span><output id="zeit">0:00</output><input type="range" id="pos" min="0" max="1" step="0.001" value="0" disabled></label></div></section>${sprechseite(A)}
 <section><h2>${A.text.mundbewegung}</h2><div class="st"><div id="pegel" aria-hidden="true"><i></i></div><div class="st" id="mund"></div></div></section>`)
  + seite('gesicht', `
 <section><h2>Webcam (Test)</h2><div class="st"><button id="cam" class="haupt" aria-pressed="false">Kamera einschalten <kbd>K</kbd></button><p id="camtext" role="status"></p><video id="spiegel" hidden muted playsinline aria-label="Dein Kamerabild"></video><button id="neutral" disabled>Neutralhaltung neu messen <kbd>J</kbd></button><label class="hk" id="zeigbild" hidden><input type="checkbox" id="bildan" checked>Kamerabild zeigen</label></div></section>
 <section><h2>Verhalten</h2><div class="st" id="g-regler"></div></section>
 <section id="g-werte" hidden><h2>Was erkannt wird</h2><div class="mw" id="messwerte" aria-hidden="true"></div><p id="g-tempo" style="margin-top:12px"></p></section>`)
  + seite('sichern', `
 <section><h2>Meine Presets</h2><div class="st"><form class="zeile" id="pform"><input type="text" id="pname" maxlength="40" placeholder="Name des Presets" aria-label="Name des Presets"><button class="haupt">Speichern</button></form><p id="pleer">Ein Preset merkt sich alle Regler, Farben, Lichter und die Ansicht. Stell dir alles ein, gib einen Namen und speichere.</p><div class="pr" id="pliste"></div><div class="g"><button id="psichern">Datei sichern</button><label class="kn"><input type="file" id="pdatei" accept=".json,application/json"><span>Datei laden</span></label></div></div></section>
 <section><h2>Bild</h2><div class="g"><button id="png">${A.text.mitgrund}</button><button id="pngt">Freigestellt</button></div></section>
 <section><h2>Video</h2><div class="st"><button id="rec">Aufnahme starten <kbd>R</kbd></button><button id="recton">Audiodatei als Video aufnehmen</button><p id="recinfo">Nimmt die Bühne samt Ton als WebM auf, ohne Bedienfelder.</p></div></section>
 <section><h2>Einstellungscode</h2><div class="st"><p>Enthält dasselbe wie ein Preset, als Text zum Verschicken. Schick ihn mir im Chat, dann baue ich daraus deine Animation.</p><button id="kopieren">Code kopieren</button><textarea id="code" aria-label="Einstellungscode" placeholder="Hier einen Code einfügen" spellcheck="false"></textarea><button id="laden">Code anwenden</button></div></section>
 <section><h2>Sprechbewegung</h2><button id="kurve" style="width:100%">${A.text.kurve}</button></section>
 <section><h2>Neu beginnen</h2><button id="zurueckset" style="width:100%">Alles auf Anfang</button></section>`);
let offen = 'licht'; function tab(n) { offen = n; for (const k in TABS) { $('s-' + k).hidden = k !== n; const t = $('t-' + k); t.setAttribute('aria-selected', k === n); t.tabIndex = k === n ? 0 : -1 } }

/* ---------- Ein Tier aufbauen. Gibt { id, ende } zurück ---------- */
function baue(A, b, cv, ton) {
  const S = b.S, st = b.stimme, weg = new AbortController(), hoer = (n, f) => addEventListener(n, f, { signal: weg.signal });
  $('seiten').innerHTML = seiten(A); $('tabs').replaceChildren(...Object.keys(TABS).map(k => { const t = el('button', { id: 't-' + k, textContent: TABS[k] || A.knopf, onclick: () => tab(k) }); t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', 's-' + k); return t }));
  $('emo').replaceChildren(); $('bew').replaceChildren(); $('emo').setAttribute('aria-label', A.text.gefuehl);

  /* Regler, die direkt an der Einstellung hängen. Ein * im Pfad steht für das gewählte Licht */
  let licht = 0; const frisch = [], pf = p => p.replace('*', licht), hole = (o, p) => p.split('.').reduce((x, k) => x?.[k], o);
  const setz = (p, v) => { const a = p.split('.'), k = a.pop(); a.reduce((o, x) => o[x], S)[k] = v; b.neu(); merke() };
  const alles = () => { frisch.forEach(f => f()); stimmungen() };
  /* Standard eines Reglers: was die gewählte Stimmung vorgibt, sonst der Anfangswert */
  const norm = p => hole(b.STIMMUNG[S.stimmung] || eigene[S.stimmung], p) ?? hole(ANFANG, p);
  function schieber(ort, name, i, zurueck) { const o = el('output'), l = el('label', { className: 'r', title: 'Doppelklick setzt auf den Standard zurück' }, el('span', { textContent: name }), o, i); l.ondblclick = e => { e.preventDefault(); zurueck() }; i.onkeydown = e => { if (e.key === 'Delete') { e.preventDefault(); zurueck() } }; $(ort).append(l); return [l, o] }
  function regler(ort, name, p, min, max, schritt, zeige) { const i = el('input', { type: 'range', min, max, step: schritt }), [l, o] = schieber(ort, name, i, () => { const v = norm(pf(p)); if (Number.isFinite(v)) { setz(pf(p), v); f() } }), f = () => { const v = hole(S, pf(p)); i.value = v; o.textContent = zeige(+v) }; i.oninput = () => { setz(pf(p), +i.value); o.textContent = zeige(+i.value) }; frisch.push(f); f(); return l }
  function farbe(ort, name, p) { const i = el('input', { type: 'color' }), f = () => i.value = hole(S, pf(p)); i.oninput = () => setz(pf(p), i.value); const l = el('label', { className: 'f' }, name, i); $(ort).append(l); frisch.push(f); f(); return l }
  const gruppe = (ort, namen, ist, setze) => namen.forEach(n => { const k = el('button', { textContent: n, onclick: () => { setze(n); alles() } }); $(ort).append(k); frisch.push(() => k.setAttribute('aria-pressed', ist() === n)) });
  const welten = (ort, W, setze, bild) => Object.entries(W).forEach(([n, f]) => { const k = el('button', { className: 'stim', textContent: n, onclick: () => setze(n) }); k.style.background = bild(f); $(ort).append(k); frisch.push(() => k.setAttribute('aria-pressed', Object.keys(f).every(x => x === 'schatten' || String(f[x]) === String(S.farben[x])))) });
  const ANFANG = b.einstellung(); let eigene = speicher.lies(A.id + '-stimmungen') || {};

  A.lichter.forEach((n, i) => { const p = el('span', { className: 'punkt' }), k = el('button', { onclick() { licht = i; alles() } }, p, n); $('lwahl').append(k); frisch.push(() => { k.setAttribute('aria-pressed', licht === i); p.style.background = S.lichter[i].an ? S.lichter[i].farbe : 'transparent' }) });
  { const i = el('input', { type: 'checkbox' }); i.onchange = () => { setz(pf('lichter.*.an'), i.checked); alles() }; $('lregler').append(el('label', { className: 'hk' }, i, 'Licht ist an')); frisch.push(() => i.checked = S.lichter[licht].an) }
  farbe('lregler', 'Lichtfarbe', 'lichter.*.farbe'); regler('lregler', 'Stärke', 'lichter.*.staerke', 0, A.lichtstaerke, .05, v => v.toFixed(1)); regler('lregler', 'Richtung', 'lichter.*.winkel', -180, 180, 1, gr); regler('lregler', 'Höhe', 'lichter.*.hoehe', A.id === 'wal' ? -80 : -60, 88, 1, gr);
  regler('gesamt', 'Umgebungslicht', 'umgebung', 0, 2, .01, pz); regler('gesamt', 'Belichtung', 'belichtung', .3, 2.2, .01, pz);
  A.baue({ b, S, $, el, taste, regler, farbe, gruppe, welten, frisch, setz, alles, sag, pz, gr });
  regler('mund', 'Ausschlag', 'stimme.ausschlag', .2, 2, .05, pz); regler('mund', 'Weichheit', 'stimme.weich', 0, 1, .01, pz); regler('mund', 'Ruheschwelle', 'stimme.schwelle', 0, .5, .01, pz); regler('mund', A.text.mitgehen, 'stimme.kopf', 0, 1.5, .05, pz);
  for (const [k, n] of Object.entries({ staerke: 'Stärke der Kopfbewegung', traegheit: 'Trägheit', blick: 'Blickkontakt', empfindlich: A.text.gefuehle + ' leichter erkennen', mimik: `Stärke der ${A.text.gefuehle}` })) regler('g-regler', n, 'gesicht.' + k, 0, 1, .01, pz);
  /* Mund von Hand: gehört nicht zur Einstellung, sondern wirkt nur im Moment */
  const hand = el('input', { type: 'range', min: -100, max: 100, value: 0 }), handStell = v => { hand.value = v; b.mund(v / 100); ho.textContent = v > 3 ? 'Offen ' + v + ' %' : v < -3 ? 'Zu ' + -v + ' %' : 'Neutral' }, [, ho] = schieber('maul', 'Zu bis offen', hand, () => handStell(0)); hand.oninput = () => handStell(+hand.value); ho.textContent = 'Neutral';

  /* Stimmungen */
  function stimmungen() { $('stimmungen').replaceChildren(...[...Object.entries(b.STIMMUNG), ...Object.entries(eigene)].map(([n, s]) => { const k = el('button', { className: 'stim', textContent: n, onclick: () => b.stimmung(n, eigene[n]) }); k.style.background = A.verlauf(s); k.setAttribute('aria-pressed', S.stimmung === n); return k })) }
  $('sform').onsubmit = e => { e.preventDefault(); const n = $('sname').value.trim(); if (!n || n === '__proto__' || Object.hasOwn(b.STIMMUNG, n)) return sag(n ? 'Dieser Name ist schon vergeben.' : 'Gib der Stimmung zuerst einen Namen.'); const s = b.einstellung(); eigene[n] = Object.fromEntries(A.stimmungsteile.map(k => [k, s[k]])); const ok = speicher.schreib(A.id + '-stimmungen', eigene); S.stimmung = n; stimmungen(); merke(); sag(`„${n}“ steht jetzt bei den Stimmungen.` + (ok ? '' : VOLL)) };

  /* ---------- Stand merken und Rückgängig. Ansicht, Gefühl und Bewegung sind Spiel, keine Einstellung: sie zählen nicht als eigener Schritt.
     Nur wenn ein ganzes Preset geladen wurde (ganz), kommen sie beim Zurückgehen mit zurück ---------- */
  const SPIEL = ['kamera', A.gefuehl, 'bewegung'], kern = s => { const r = { ...s }; for (const k of [...SPIEL, 'stimmung']) delete r[k]; return JSON.stringify(r) };
  let mt = 0, vorher = null, stand, standKern, aktiv = {}; const zurueck = [], vor = [];
  const merke = () => { if (vorher !== null) return; clearTimeout(mt); mt = setTimeout(schnapp, 400) };
  function schnapp(ganz = false) { clearTimeout(mt); const s = b.einstellung(); if (vorher !== null) s.bewegung = vorher; const k = kern(s); if (stand && (k !== standKern || ganz === true && JSON.stringify(s) !== JSON.stringify(stand))) { zurueck.push({ s: stand, ganz: ganz === true }); if (zurueck.length > 80) zurueck.shift(); vor.length = 0 } stand = s; standKern = k; speicher.schreib(A.id + '-stand', s); zeigStand() }
  function zeigStand() { $('rueck').disabled = !zurueck.length; for (const k of $('pliste').querySelectorAll('.bild')) k.setAttribute('aria-pressed', k.dataset.name === aktiv.name && standKern === aktiv.kern) }
  function schritt(von, nach) { schnapp(); const x = von.pop(); if (!x) return sag('Hier gibt es keinen weiteren Schritt.'); nach.push({ s: stand, ganz: x.ganz }); const z = structuredClone(x.s); if (!x.ganz) for (const k of SPIEL) z[k] = structuredClone(stand[k]); b.anwenden(z); stand = null; schnapp() }
  /* Alles auf einmal ersetzen, mit einem einzigen Schritt zurück */
  function ersetze(s) { schnapp(); b.anwenden(structuredClone(s)); schnapp(true) }
  $('rueck').onclick = () => schritt(zurueck, vor); $('wuerfel').onclick = () => { schnapp(); A.wuerfel(b, zieh); schnapp() };
  $('zurueckset').onclick = () => { ersetze(ANFANG); handStell(0); sag('Alles steht wieder auf Anfang. Deine Presets und Stimmungen bleiben. Mit Rückgängig kommst du zurück.') };

  /* ---------- Presets ---------- */
  async function vorschau() { try { const p = await createImageBitmap(await b.bild(640)), c = el('canvas', { width: 256, height: 160 }), x = c.getContext('2d'), m = Math.max(256 / p.width, 160 / p.height), w = p.width * m, h = p.height * m; x.fillStyle = getComputedStyle(wurzel).getPropertyValue('--feld2'); x.fillRect(0, 0, 256, 160); x.imageSmoothingQuality = 'high'; x.drawImage(p, (256 - w) / 2, (160 - h) / 2, w, h); p.close(); return c.toDataURL('image/jpeg', .82) } catch { return '' } }
  /* Zweimal drücken statt Rückfrage-Fenster */
  const sicher = (text, frage, tu) => { let t = 0; const k = el('button', { textContent: text, onclick() { if (t) { clearTimeout(t); t = 0; k.textContent = text; k.classList.remove('warn'); return tu() } k.textContent = frage; k.classList.add('warn'); t = setTimeout(() => { t = 0; k.textContent = text; k.classList.remove('warn') }, 3000) } }); return k };
  function liste() {
    const l = presets(A.id); $('pleer').hidden = l.length > 0; $('psichern').disabled = !Object.keys(TIERE).some(id => presets(id).length);
    $('pliste').replaceChildren(...l.filter(gueltig).map(p => { const k = el('button', { className: 'bild', title: 'Preset laden', onclick: () => ladePreset(p) }, el('img', { alt: '', src: p.bild || 'data:image/gif;base64,R0lGODlhAQABAAAAACw=' }), el('span', { textContent: p.name })); k.dataset.name = p.name;
      return el('div', {}, k, el('div', { className: 'g' }, sicher('Ersetzen', 'Ersetzen?', () => sichere(p.name)), sicher('Löschen', 'Löschen?', () => { legPresets(A.id, presets(A.id).filter(x => x.name !== p.name)); liste(); sag(`„${p.name}“ ist gelöscht.`) }))) })); zeigStand();
  }
  function ladePreset(p) { try { ersetze(p.einstellung) } catch (e) { return sag(e.message) } aktiv = { name: p.name, kern: standKern }; zeigStand(); sag(`„${p.name}“ ist geladen.`) }
  async function sichere(name) { schnapp(); const einstellung = structuredClone(stand), bild = await vorschau(), l = presets(A.id), i = l.findIndex(x => x.name === name), p = { name, bild, einstellung }; if (weg.signal.aborted) return; i < 0 ? l.unshift(p) : l[i] = p; const ok = legPresets(A.id, l); aktiv = { name, kern: kern(einstellung) }; liste(); sag(`„${name}“ ist gespeichert.` + (ok ? '' : VOLL)) }
  $('pform').onsubmit = e => { e.preventDefault(); const n = $('pname').value.trim(); if (!n) { $('pname').focus(); return sag('Gib dem Preset zuerst einen Namen.') } if (presets(A.id).some(x => x.name === n)) return sag('Diesen Namen gibt es schon. Nimm einen anderen oder drück beim Preset auf Ersetzen.'); $('pname').value = ''; sichere(n) };
  $('psichern').onclick = () => sichern('tiere-presets.json', JSON.stringify({ art: 'tiere-presets', version: 1, ...Object.fromEntries(Object.keys(TIERE).map(id => [id, presets(id)])) }));
  /* Liest Presetdateien und einzelne Einstellungen, auch die aus den früheren Programmen */
  async function leseDatei(f) {
    let d; try { if (f.size > 3e7) throw 0; d = JSON.parse(await f.text()) } catch { return sag('Diese Datei lässt sich nicht lesen. Es muss eine gesicherte JSON-Datei sein.') }
    if (d?.art === 'tiere-presets') { let n = 0, ok = true; for (const id in TIERE) if (Array.isArray(d[id])) { const r = nimmPresets(id, d[id]); n += r.n; ok &&= r.ok } liste(); tab('sichern'); return sag(n ? (n === 1 ? 'Ein Preset ist' : n + ' Presets sind') + ' dazugekommen.' + (ok ? '' : VOLL) : 'In der Datei war nichts Neues.') }
    const id = tierVon(d); if (!id) return sag('In dieser Datei stehen keine Presets und keine Einstellung.');
    if (id !== A.id) return sag(`Diese Einstellung gehört zum anderen Tier. Wechsle zuerst zu „${TIERE[id].knopf}“.`); try { ersetze(d); sag('Einstellung übernommen. Zum Behalten als Preset speichern.') } catch (e) { sag(e.message) }
  }
  $('pdatei').onchange = e => { if (e.target.files[0]) leseDatei(e.target.files[0]); e.target.value = '' };

  /* Gefühle, Bewegungen, Ansichten, Reaktionen */
  const gefuehle = A.gefuehle(b), setzGefuehl = b[A.gefuehl], ansichten = A.ansichten(b); let an = 0;
  const wahl = (ort, namen, kz, f, ist) => namen.forEach((n, i) => { const k = el('button', { onclick: () => f(n) }, n); if (kz[i]) k.append(taste(kz[i])); $(ort).append(k); frisch.push(() => k.setAttribute('aria-pressed', ist() === n)) });
  wahl('emo', gefuehle, '123456789', setzGefuehl, () => S[A.gefuehl]); wahl('bew', b.BEWEGUNGEN, A.bewegungstasten, b.bewegung, () => S.bewegung);
  ansichten.forEach(n => $('ansichten').append(el('button', { textContent: n, onclick: () => A.ansicht(b, n) })));
  const reakt = A.reaktionen(b); for (const n in reakt) $('reaktionen').append(el('button', { onclick: () => reakt[n][1]() }, n, taste(reakt[n][0])));
  $('folgen').onchange = e => { if (!e.target.checked) b.blick(0, 0) }; hoer('pointermove', e => { if (!$('folgen').checked || e.buttons) return; const r = cv.getBoundingClientRect(), c = Math.cos(S.kamera.winkel * Math.PI / 180); b.blick(((e.clientX - r.left) / r.width * 2 - 1) * (c < 0 ? -1 : 1), 1 - (e.clientY - r.top) / r.height * 2) });

  /* Avatar und Schwebefenster */
  const ohneLichter = () => { $('zeigen').checked = false; b.lichterZeigen(false) }; $('zeigen').onchange = e => b.lichterZeigen(e.target.checked);
  function avatar(x = !cl.contains('avatar')) { cl.toggle('avatar', x); $('zurueck').hidden = !x; ohneLichter(); if (x) { cl.add('neu'); setTimeout(() => cl.remove('neu'), 3500) } cv.focus({ preventScroll: true }) }
  $('avatar').onclick = () => avatar(true); $('zurueck').onclick = () => avatar(false);
  let schwebt = null; $('schwebe').hidden = !(document.pictureInPictureEnabled && HTMLCanvasElement.prototype.captureStream);
  $('schwebe').onclick = async () => { try { if (document.pictureInPictureElement) return await document.exitPictureInPicture(); if (!schwebt) { schwebt = el('video', { muted: true, playsInline: true, srcObject: cv.captureStream(30) }); schwebt.addEventListener('leavepictureinpicture', () => b.hintergrundtakt(false)) } await schwebt.play(); await schwebt.requestPictureInPicture(); b.hintergrundtakt(true) } catch { sag('Das Schwebefenster geht hier nicht. Öffne die lokale Vorschau in Chrome oder Edge.') } };

  /* Webcam */
  const CT = { aus: `${A.er} folgt deinem Kopf, deinem Blick und deiner Mimik. Das Kamerabild bleibt auf deinem Gerät.`, laden: 'Kamera und Erkennung starten. Beim ersten Mal werden etwa 18 MB geladen.', suche: 'Kein Gesicht zu sehen. Setz dich gut beleuchtet vor die Kamera.', messen: 'Schau einen Moment entspannt in die Kamera.', folgt: `${A.er} folgt dir.`, fehler: 'Die Gesichtserkennung ließ sich nicht starten. Lade die Seite neu und versuche es noch einmal.' };
  const cam = Gesicht(b, A.gesicht, camPhase); $('camtext').textContent = CT.aus;
  function anzeige() { const a = [st.strom && 'Mikrofon', cam.an && 'Kamera'].filter(Boolean); $('live').hidden = !a.length; $('live').textContent = a.join(' und ') + (a.length > 1 ? ' sind an' : ' ist an') }
  function camPhase(p) { $('camtext').textContent = CT[p]; const a = cam.an; $('cam').setAttribute('aria-pressed', a); $('cam').firstChild.data = a ? 'Kamera ausschalten ' : 'Kamera einschalten '; $('neutral').disabled = !['folgt', 'suche'].includes(p); $('zeigbild').hidden = $('g-werte').hidden = !a; $('spiegel').hidden = !a || !$('bildan').checked; if (a && $('spiegel').srcObject !== cam.video.srcObject) { $('spiegel').srcObject = cam.video.srcObject; $('spiegel').play().catch(() => { }) } if (!a) $('spiegel').srcObject = null; anzeige(); if (p === 'messen' && $('s-gesicht').hidden) sag(CT.messen); if (p === 'fehler') { sag(CT.fehler); console.warn('Gesichtserkennung:', cam.fehler) } }
  async function kamera() { if (cam.an) return cam.stopp(); try { if (!navigator.mediaDevices) throw 0; await cam.start() } catch (e) { sag(e?.name === 'NotFoundError' ? 'Es ist keine Kamera angeschlossen.' : e?.name === 'NotReadableError' ? 'Die Kamera wird gerade von einem anderen Programm benutzt.' : eingebettet ? 'Die Kamera ist noch nicht freigegeben. Hast du gerade zugestimmt, lädt die Seite neu: Schalte die Kamera dann noch einmal ein. Sonst öffne die Seite in Chrome oder Edge.' : 'Die Kamera ist nicht freigegeben. Erlaube den Zugriff in Chrome oder Edge über das Symbol links neben der Adresse.') } }
  $('cam').onclick = kamera; $('neutral').onclick = () => cam.neutral(); $('bildan').onchange = () => $('spiegel').hidden = !$('bildan').checked;
  const MW = [['Kopf drehen', w => w.gier / 40, 1], ['Kopf nicken', w => w.nick / 30, 1], ['Kopf neigen', w => w.roll / 30, 1], ['Blick seitlich', w => w.bx, 1], ['Blick hoch, runter', w => w.by, 1], ['Lid links', w => w.lidL], ['Lid rechts', w => w.lidR], ['Mund', w => w.mund], ...A.gesicht.namen.map(n => [n, w => w.w[n]])].map(([n, f, m]) => { const k = el('b'); $('messwerte').append(el('span', { textContent: n }), el('i', { className: m ? 'mitte' : '' }, k)); return [k, f, m] });
  let mwz = 0; b.auf('bild', t => { if (!cam.an || $('s-gesicht').hidden || t - mwz < 60) return; mwz = t; for (const [k, f, m] of MW) { const x = cam.werte ? Math.max(-1, Math.min(1, f(cam.werte))) : 0; k.style.transform = `scaleX(${(m ? x / 2 : x).toFixed(3)})` } $('g-tempo').textContent = cam.fps ? `${Math.round(cam.fps)} Messungen pro Sekunde, je ${Math.round(cam.ms)} ms` : '' });

  /* Stimme */
  async function mikrofon() { if (st.strom) return b.mikAus(); try { if (!navigator.mediaDevices) throw 0; await b.mikAn() } catch (e) { sag(e?.name === 'NotFoundError' ? 'Es ist kein Mikrofon angeschlossen.' : 'Das Mikrofon ist hier nicht freigegeben. In der lokalen Vorschau in Chrome oder Edge funktioniert es.') } } $('mik').onclick = mikrofon;
  async function nimm(f, spiele = true) { if (!f) return; $('dname').textContent = 'Wird gelesen …'; try { await b.datei(f); ton = f; $('dname').textContent = f.name; if (spiele) { tab('stimme'); await b.abspielen() } } catch { if (weg.signal.aborted) return; $('dname').textContent = st.name || 'Datei wählen oder hierher ziehen'; if (spiele) sag('Diese Datei lässt sich nicht als Ton lesen. MP3, WAV, OGG und M4A gehen.') } }
  $('datei').onchange = e => { nimm(e.target.files[0]); e.target.value = '' }; hoer('dragover', e => e.preventDefault()); hoer('drop', e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (!f) return; if (/\.json$/i.test(f.name)) leseDatei(f); else if (A.bilddatei && f.type.startsWith('image/')) A.bilddatei(f, { b, alles, sag }); else nimm(f) });
  const spiel = () => { if (!st.el) return sag('Lade zuerst eine Audiodatei.'); st.el.paused ? b.abspielen() : st.el.pause() }; $('play').onclick = spiel; $('stop').onclick = () => { st.el.pause(); st.el.currentTime = 0 }; $('pos').oninput = e => st.el.currentTime = +e.target.value;
  b.auf('stimme', () => { const m = !!st.strom, e = st.el; $('mik').setAttribute('aria-pressed', m); $('mik').firstChild.data = m ? 'Mikrofon ausschalten ' : 'Mikrofon einschalten '; anzeige(); $('play').disabled = $('stop').disabled = $('pos').disabled = !e; if (e) { $('play').firstChild.data = e.paused ? 'Abspielen ' : 'Pause '; $('pos').max = st.dauer || 1; $('pos').value = e.currentTime; $('zeit').textContent = mm(e.currentTime) + ' / ' + mm(st.dauer || 0) } });
  const pg = $('pegel').firstChild; b.auf('bild', () => { if (!$('s-stimme').hidden) pg.style.transform = `scaleX(${Math.min(1, st.mund * S.stimme.ausschlag).toFixed(3)})` });

  /* Text sprechen, siehe sprechtext.js */
  const text = Sprechtext({ A, b, reakt, $, el, sag, speicher });

  /* Code, Bild, Video, Sprechkurve */
  $('kopieren').onclick = async () => { $('code').value = JSON.stringify(b.einstellung()); try { await navigator.clipboard.writeText($('code').value); sag('Der Einstellungscode liegt in der Zwischenablage.') } catch { $('code').select(); sag('Der Code ist markiert. Kopiere ihn mit Strg+C.') } };
  $('laden').onclick = () => { try { const s = JSON.parse($('code').value), id = tierVon(s); if (id && id !== A.id) return sag(`Dieser Code gehört zum anderen Tier. Wechsle zuerst zu „${TIERE[id].knopf}“.`); ersetze(s); sag('Einstellung übernommen.') } catch (e) { sag(e instanceof SyntaxError ? 'Der Code ist unvollständig. Kopiere ihn noch einmal ganz.' : e.message) } };
  $('png').onclick = async () => sichern(A.id + '.png', await b.bild(3840)); $('pngt').onclick = async () => sichern(A.id + '-freigestellt.png', await b.bild(3840, true));
  $('kurve').onclick = () => { const k = b.sprechkurve(24); k ? sichern(`${A.id}-${A.text.kurvenname}.json`, JSON.stringify({ datei: st.name, ...k })) : sag('Lade zuerst unter Stimme eine Audiodatei.') };
  let rec = null; function aufnahme(mitTon) {
    if (rec) return rec.stop(); const typ = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find(t => window.MediaRecorder?.isTypeSupported(t)); if (!typ) return sag('Dieser Browser kann keine Videos aufnehmen.');
    const s = cv.captureStream(60); if (st.el || st.strom) s.addTrack(b.tonspur()); const teile = [], ab = performance.now(); ohneLichter(); const r = rec = new MediaRecorder(s, { mimeType: typ, videoBitsPerSecond: 16e6 }); r.ondataavailable = e => e.data.size && teile.push(e.data);
    const uhr = setInterval(() => $('recinfo').textContent = 'Aufnahme läuft: ' + mm((performance.now() - ab) / 1000), 500), ende = () => setTimeout(() => r.state !== 'inactive' && r.stop(), 500);
    r.onstop = () => { clearInterval(uhr); s.getVideoTracks().forEach(t => t.stop()); st.el?.removeEventListener('ended', ende); rec = null; $('tiere').inert = false; $('rec').firstChild.data = 'Aufnahme starten '; $('rec').setAttribute('aria-pressed', false); $('recinfo').textContent = 'Nimmt die Bühne samt Ton als WebM auf, ohne Bedienfelder.'; sichern(A.id + '-video.' + (typ.includes('mp4') ? 'mp4' : 'webm'), new Blob(teile, { type: typ.split(';')[0] })) };
    r.start(500); $('tiere').inert = true; $('rec').firstChild.data = 'Aufnahme beenden '; $('rec').setAttribute('aria-pressed', true); if (mitTon) { st.el.currentTime = 0; st.el.addEventListener('ended', ende); b.abspielen() }
  }
  $('rec').onclick = () => aufnahme(false); $('recton').onclick = () => rec ? rec.stop() : st.el ? aufnahme(true) : sag('Lade zuerst unter Stimme eine Audiodatei.');

  /* Tasten. Gehaltene Tasten wirken, solange sie gedrückt sind */
  const HILFE = [...A.hilfe, ['M P', 'Mikrofon, Audiodatei abspielen'], ['Enter', 'Text sprechen, starten und stoppen'], ['K J', 'Kamera, Neutralhaltung neu messen'], ['V', 'Nächste Kameraansicht'], ['L', 'Lichter zeigen und verschieben'], ['H', 'Avatar-Ansicht ohne Bedienfelder'], ['R', 'Videoaufnahme'], ['Strg+Z', 'Rückgängig, mit Strg+Y wiederholen'], ['Doppelklick', 'Regler auf den Standard zurücksetzen'], ['Maus', 'Ziehen dreht, Mausrad zoomt']];
  $('hl').replaceChildren(...HILFE.flatMap(([k, t]) => [el('dt', {}, ...(/^[^ ]( [^ ])+$/.test(k) ? k.split(' ') : [k]).map(taste)), el('dd', { textContent: t })]));
  const hilfe = () => $('hilfe').open ? $('hilfe').close() : $('hilfe').showModal(); $('tasten').onclick = $('zu').onclick = hilfe;
  $('pl').replaceChildren(...PADHILFE(A.pad).flatMap(([k, t]) => [el('dt', {}, ...(k.length > 6 ? [k] : k.split(' ')).map(taste)), el('dd', { textContent: t })]));
  /* P: was der Controller gerade hält, wirkt zusammen mit den Tasten */
  const P = { x: 0, y: 0, kurve: 0, tauch: 0, mund: 0, antrieb: false }, unten = new Set(), HALT = ['w', 'a', 'd', 'q', 'e', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '];
  function halten() { const d = k => unten.has(k) ? 1 : 0; b.lenken((d('d') - d('a') + P.kurve) * A.lenkrichtung, d('e') - d('q') + P.tauch); b.blick(d('arrowright') - d('arrowleft') + P.x, d('arrowup') - d('arrowdown') + P.y); b.mund(d(' ') || P.mund || +hand.value / 100); const [n, t] = A.antrieb, s = P.antrieb || [...t].some(d); if (s && vorher === null) { schnapp(); vorher = S.bewegung; b.bewegung(n) } else if (!s && vorher !== null) { b.bewegung(vorher); vorher = null } }
  const DRUCK = { m: mikrofon, k: kamera, j: () => cam.neutral(), p: spiel, v: () => A.ansicht(b, ansichten[an = (an + 1) % ansichten.length]), l: () => $('zeigen').click(), h: () => avatar(), r: () => aufnahme(false), enter: () => text.spiel(), '?': hilfe };
  for (const k in A.umschalten) DRUCK[k] = () => { const [x, y] = A.umschalten[k]; b.bewegung(S.bewegung === x ? y : x) }; for (const k in A.tasten) DRUCK[k] = () => A.tasten[k].call(A); for (const n in reakt) DRUCK[reakt[n][0].toLowerCase()] = reakt[n][1];
  hoer('keydown', e => {
    const z = e.target, k = e.key.toLowerCase(); if ($('hilfe').open || z.matches?.('textarea,input[type=text],select,[contenteditable]')) return;
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (k === 'z' || k === 'y')) { e.preventDefault(); return k === 'y' || e.shiftKey ? schritt(vor, zurueck) : schritt(zurueck, vor) }
    if (e.ctrlKey || e.metaKey || e.altKey) return; if (z.matches?.('input') && (k.startsWith('arrow') || k === ' ')) return; if (z.matches?.('button') && k === ' ' || z.matches?.('button,input') && k === 'enter') return;
    if (HALT.includes(k)) { e.preventDefault(); if (!unten.has(k)) { unten.add(k); halten() } return } if (e.repeat) return;
    if (k >= '1' && k <= '9' && gefuehle[k - 1]) setzGefuehl(gefuehle[k - 1]); else if (DRUCK[k]) { e.preventDefault(); DRUCK[k]() } else if (k === 'escape' && cl.contains('avatar')) avatar(false);
  });
  hoer('keyup', e => { if (unten.delete(e.key.toLowerCase())) halten() }); hoer('blur', () => { if (unten.size) { unten.clear(); halten() } });

  /* Was der Controller am geladenen Tier bedient, siehe controller.js */
  const pad = {
    druck: DRUCK, gefuehle, gefuehl: setzGefuehl, reaktionen: { ...reakt, ...Object.fromEntries(Object.entries(A.gestentasten || {}).map(([n, t]) => [n, [t, DRUCK[t]]])) }, gesten: A.gesten, extra: A.id === 'wal' ? ['Lichter zeigen', DRUCK.l] : ['Kopfhörer', DRUCK['0']], avatar, wuerfel: () => $('wuerfel').click(), rueck: () => schritt(zurueck, vor), vor: () => schritt(vor, zurueck),
    halte(p) { if (Object.keys(p).every(k => p[k] === P[k])) return; Object.assign(P, p); halten() },
    drehe(x, y) { const k = S.kamera; b.kamera({ winkel: k.winkel - x, hoehe: Math.min(A.neigung[1], Math.max(A.neigung[0], k.hoehe + y)) }) }, zoom: b.zoom,
    ansicht(d) { an = d ? (an + d + ansichten.length) % ansichten.length : ansichten.indexOf('Schräg'); A.ansicht(b, ansichten[an]) },
    stimmung(d) { const l = [...$('stimmungen').children], i = l.findIndex(x => x.getAttribute('aria-pressed') === 'true'), k = l[(i + d + l.length) % l.length]; k.click(); sag('Stimmung: ' + k.textContent) },
    /* Ohne Tastatur braucht ein Preset trotzdem einen Namen */
    vorschlag(form) { const p = form === 'pform', da = p ? presets(A.id).map(x => x.name) : [...Object.keys(b.STIMMUNG), ...Object.keys(eigene)], basis = p ? S.stimmung : 'Eigene'; let i = 1; while (da.includes(`${basis} ${i}`)) i++; return `${basis} ${i}` },
  };

  /* Letzten Stand wiederherstellen, erst danach zählen Änderungen als Schritte */
  const alt = speicher.lies(A.id + '-stand'); if (alt) try { b.anwenden(alt) } catch { }
  for (const n of ['alles', A.gefuehl, 'bewegung', 'licht', 'fertig']) b.auf(n, x => { if (n === 'licht') licht = x; alles(); merke() }); b.auf('kamera', merke);
  frisch.push(() => cl.toggle('klar', S.hintergrund.art === 'transparent')); tab(offen); alles(); liste(); schnapp(); if (ton) nimm(ton, false);

  /* Einbau in andere Seiten: postMessage({ tier: 'gimpel' }) wechselt, { wal: {…} } und { vogel: {…} } steuern das geladene Tier */
  hoer('message', e => { const m = e.data?.[A.api]; if (!m || typeof m !== 'object') return; if (m.einstellung) try { b.anwenden(m.einstellung) } catch { } if (m.stimmung) b.stimmung(m.stimmung); if (m.farbwelt) b.farbwelt(m.farbwelt); if (m.farben) b.faerben(m.farben); A.nachricht(b, m); if (typeof m.mund === 'number') b.mund(m.mund); if (m.kurz) b.kurz(m.kurz); if (m.kamera === false) cam.stopp() });
  return { id: A.id, pad, avatar, grund(h) { if (/^[0-9a-f]{6}$/i.test(h)) { S.hintergrund.art = 'flaeche'; S.hintergrund.flaeche = '#' + h } else if (A.gruende.includes(h)) S.hintergrund.art = h; b.neu(); alles() }, ton: () => ton,
    ende() { text.ende(); unten.clear(); pad.halte({ x: 0, y: 0, kurve: 0, tauch: 0, mund: 0, antrieb: false }); halten(); schnapp(); clearTimeout(mt); weg.abort(); cam.stopp(); if (schwebt && document.pictureInPictureElement === schwebt) document.exitPictureInPicture().catch(() => { }); schwebt?.srcObject.getTracks().forEach(t => t.stop()); b.ende(); cv.remove(); window[A.api] = null; $('live').hidden = true } };
}

/* ---------- Tierwechsel ---------- */
let jetzt = null, laedt = false, drei = null;
const skript = src => new Promise((ja, nein) => { if (document.querySelector(`script[src="${src}"]`)) return ja(); const s = el('script', { src, onload: ja, onerror: () => { s.remove(); nein(Error(src)) } }); document.head.append(s) });
const hole3 = () => drei ??= Promise.all([import('three'), import('three/addons/loaders/GLTFLoader.js')]).then(([T, { GLTFLoader }]) => ({ T, GLTFLoader })).catch(e => { drei = null; throw e });
async function wechsle(id) {
  if (laedt || !Object.hasOwn(TIERE, id) || jetzt?.id === id) return; laedt = true; const A = TIERE[id], ton = jetzt?.ton(); jetzt?.ende(); jetzt = null;
  wurzel.dataset.tier = id; for (const k of $('tiere').children) { k.disabled = true; k.setAttribute('aria-pressed', k.dataset.tier === id) }
  $('oben').hidden = $('dock').hidden = $('flott').hidden = true; $('seiten').replaceChildren(); $('tabs').replaceChildren(); $('l').textContent = A.laedt; $('l').hidden = false;
  const cv = el('canvas', { id: 'c', tabIndex: 0 }); cv.setAttribute('aria-label', A.leinwand); $('b').prepend(cv); let b = null;
  try {
    const d = await hole3(); for (const s of A.skripte) await skript(s); b = await A.starte(cv, d); window[A.api] = b; jetzt = baue(A, b, cv, ton);
    $('l').hidden = true; $('oben').hidden = $('dock').hidden = $('flott').hidden = false; speicher.schreib('tier', id); history.replaceState(null, '', '#' + id);
  } catch (e) { console.error(e); b?.ende(); cv.remove(); $('l').textContent = `${A.er} konnte nicht geladen werden. Prüfe die Internetverbindung und lade die Seite neu.` }
  finally { laedt = false; for (const k of $('tiere').children) k.disabled = false }
}
for (const id in TIERE) { const k = el('button', { textContent: TIERE[id].knopf, onclick: () => wechsle(id) }); k.dataset.tier = id; $('tiere').append(k) }
$('tabs').onkeydown = e => { const k = Object.keys(TABS), i = k.findIndex(x => $('t-' + x) === e.target), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && i >= 0) { const n = k[(i + d + k.length) % k.length]; tab(n); $('t-' + n).focus(); e.preventDefault(); e.stopPropagation() } };
$('pult').onclick = () => { const w = cl.toggle('weit'); $('pult').setAttribute('aria-pressed', !w) };
addEventListener('message', e => { if (typeof e.data?.tier === 'string') wechsle(e.data.tier) }); addEventListener('hashchange', () => wechsle(location.hash.slice(1)));

/* Controller: gilt für die ganze Seite und überdauert den Tierwechsel */
Controller({ tier: () => jetzt?.pad, sag, hilfe: () => $('hilfe').open ? $('hilfe').close() : $('hilfe').showModal(), blaettern(d) { const k = Object.keys(TABS); tab(k[(k.indexOf(offen) + d + k.length) % k.length]) }, wechsle() { const k = Object.keys(TIERE); wechsle(k[(k.indexOf(jetzt.id) + 1) % k.length]) } });

/* Start: ?tier=gimpel oder #gimpel, sonst das zuletzt gezeigte Tier. ?avatar&hintergrund=transparent zeigt nur die Bühne */
const q = new URLSearchParams(location.search); await wechsle([q.get('tier'), location.hash.slice(1), speicher.lies('tier'), 'wal'].find(x => typeof x === 'string' && Object.hasOwn(TIERE, x)));
if (jetzt && q.has('hintergrund')) jetzt.grund(q.get('hintergrund')); if (jetzt && q.has('avatar')) jetzt.avatar(true);
