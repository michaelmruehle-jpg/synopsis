/* Text sprechen: ein kleines Storyboard. Der Browser liest den Text vor, Marken im Text lösen Gefühle, Gesten, Bewegungen und Ansichten aus.
   Der Browser gibt den Ton seiner Stimmen nicht her. Die Mundbewegung entsteht deshalb aus den Buchstaben, ihr Takt passt sich an die Stimme an.
   Zur Bühne gibt es nur eine Verbindung: stimme.art = 'text' und stimme.text() als Pegel von 0 bis 1. */
const synth = window.speechSynthesis, OHNE = 'ohne', PAUSE = { Pause: .7, 'Lange Pause': 1.8 };
const SATZ = /[.!?…]["“”»«)]*\s$|\n$/;
const GRUPPEN = [['gefuehl', ''], ['geste', 'Gesten'], ['bewegung', 'Bewegung'], ['kamera', 'Kamera']];

export const sprechseite = A => `
 <section id="sprechtext"><h2>Text sprechen</h2><div class="st"><p>Schreib einen Text, setz den Cursor an eine Stelle und tipp eine Marke an. Marken werden nicht vorgelesen, sondern gespielt. Ein Klick auf eine Marke im Text entfernt sie.</p>
  <div class="g" id="mgruppen" role="group" aria-label="Art der Marke"></div><div class="marken" id="mwahl"></div>
  <div id="stext" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Text zum Sprechen" spellcheck="false" data-leer="Hier schreiben …"></div>
  <div class="g"><button id="sprich" class="haupt">Vorspielen <kbd>↵</kbd></button><button id="sleer">Leeren</button></div>
  <label class="wahl"><span>Stimme</span><select id="sstimme"></select></label><div class="g"><button id="sprobe">Stimme anhören</button><button id="sbeispiel">Beispieltext</button></div>
  <div class="st" id="sregler"></div><p id="shinweis"></p></div></section>`;

/* Wie weit der Mund bei einem Buchstaben aufgeht und wie lange er ungefähr dauert */
const AUF = { a: .95, ä: .8, e: .6, i: .42, o: .74, ö: .56, u: .38, ü: .36, y: .4 }, ZU = 'mbp', ENG = 'fvw';
function laute(text) {
  const auf = [], bis = []; let u = 0, alt = '';
  for (const roh of text.toLowerCase()) { let d = .75, a = .24;
    if (roh in AUF) { d = alt in AUF ? .7 : 1.6; a = AUF[roh] } else if (roh === alt) d = .3; else if (ZU.includes(roh)) a = 0; else if (ENG.includes(roh)) a = .14; else if (/\d/.test(roh)) { d = 5; a = .6 } else if (/\s/.test(roh)) { d = .3; a = .16 } else if (/[.!?:;…]/.test(roh)) { d = 5; a = 0 } else if (/[,–]/.test(roh)) { d = 3; a = 0 } else if (!/\p{L}/u.test(roh)) { d = .2; a = .1 }
    for (let i = 0; i < roh.length; i++) { auf.push(a); u += d / roh.length; bis.push(u) } alt = roh }
  return { auf, bis, summe: u };
}

export function Sprechtext({ A, b, reakt, $, el, sag, speicher }) {
  const S = b.S, st = b.stimme, feld = $('stext'), ruhe = A.umschalten.t[1], ohne = A.sprech.ohne, weg = new AbortController();
  /* ---------- Marken: [Name] im gespeicherten Text, farbiger Knopf im Feld ---------- */
  const M = {}, neu = (art, n, tu) => { let k = art === 'kamera' ? 'Kamera ' + n : n; if (M[k]) k = 'Dauernd ' + n; M[k] = { art, tu, n } };
  for (const n of A.gefuehle(b)) neu('gefuehl', n, () => { b[A.gefuehl](n); zuletzt.gefuehl = n });
  for (const n in reakt) neu('geste', n, () => reakt[n][1]());
  for (const n of b.BEWEGUNGEN) if (!ohne.includes(n)) neu('bewegung', n, () => { b.bewegung(n); zuletzt.bewegung = n });
  for (const n of A.ansichten(b)) neu('kamera', n, () => A.ansicht(b, n)); for (const n in PAUSE) neu('pause', n, () => { });
  let zuletzt = {}, gruppe = 'gefuehl', stelle = null;
  const rein = s => s.replace(/[&<>"]/g, z => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[z]);
  const knopf = k => `<span class="marke m-${M[k].art}" contenteditable="false" data-m="${rein(k)}" title="Klick entfernt die Marke">${rein(k)}</span>`;
  const alsHtml = t => t.split(/(\[[^\][\n]+\])/).map(x => { const k = x.slice(1, -1); return x[0] === '[' && Object.hasOwn(M, k) ? knopf(k) : rein(x).replace(/\r?\n/g, '<br>') }).join('');
  /* Liest das Feld als Folge aus Text und Marken. Von Hand getippte [Marken] zählen auch */
  function teile() {
    const o = [], text = s => { for (const x of s.split(/(\[[^\][\n]+\])/)) { const k = x.slice(1, -1); if (x[0] === '[' && Object.hasOwn(M, k)) o.push({ k }); else if (x) { const l = o.at(-1); l && 'text' in l ? l.text += x : o.push({ text: x }) } } };
    (function geh(e) { for (const n of e.childNodes) if (n.nodeType === 3) text(n.data.replace(/\u00a0/g, ' ')); else if (n.dataset?.m) o.push({ k: n.dataset.m, e: n }); else if (n.nodeName === 'BR') text('\n'); else { if (/^(DIV|P)$/.test(n.nodeName) && o.length) text('\n'); geh(n) } })(feld); return o;
  }
  const alsText = () => teile().map(x => x.k ? `[${x.k}]` : x.text).join('').trimEnd();

  /* ---------- Gemerkt wird je Tier, unabhängig von Presets und Rückgängig ---------- */
  const W = { text: A.sprech.beispiel, stimme: '', tempo: A.sprech.tempo, hoehe: A.sprech.hoehe, takt: {}, ...speicher.lies(A.id + '-sprechtext') };
  let mt = 0; const jetztMerken = () => { clearTimeout(mt); W.text = alsText(); speicher.schreib(A.id + '-sprechtext', W) }, merke = () => { clearTimeout(mt); mt = setTimeout(jetztMerken, 400) };
  feld.innerHTML = alsHtml(String(W.text));

  /* ---------- Eingabefeld ---------- */
  document.addEventListener('selectionchange', () => { const s = getSelection(); if (s.rangeCount && feld.contains(s.anchorNode)) stelle = s.getRangeAt(0).cloneRange() }, { signal: weg.signal });
  const tu = (befehl, wert) => document.execCommand(befehl, false, wert);
  function hin() { feld.focus({ preventScroll: true }); const s = getSelection(); s.removeAllRanges(); if (stelle && feld.contains(stelle.startContainer)) s.addRange(stelle); else { s.selectAllChildren(feld); s.collapseToEnd() } }
  function setzMarke(k) { if (lauf) stopp(); hin(); getSelection().collapseToEnd(); tu('insertHTML', knopf(k) + '&nbsp;'); merke() }
  feld.addEventListener('click', e => { const m = e.target.closest('.marke'); if (!m) return; if (lauf) stopp(); const r = document.createRange(), s = getSelection(); feld.focus({ preventScroll: true }); r.selectNode(m); s.removeAllRanges(); s.addRange(r); tu('delete'); if (m.isConnected) m.remove(); merke() });
  feld.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.ctrlKey ? spiel() : tu('insertLineBreak') } if (e.ctrlKey && 'biu'.includes(e.key.toLowerCase())) e.preventDefault() });
  feld.addEventListener('paste', e => { e.preventDefault(); tu('insertHTML', alsHtml(e.clipboardData.getData('text/plain'))) });
  for (const n of ['copy', 'cut']) feld.addEventListener(n, e => { const s = getSelection(); if (s.isCollapsed) return; const x = el('div'); x.append(s.getRangeAt(0).cloneContents()); x.querySelectorAll('.marke').forEach(m => m.replaceWith(`[${m.dataset.m}]`)); x.querySelectorAll('br').forEach(z => z.replaceWith('\n')); e.clipboardData.setData('text/plain', x.textContent.replace(/\u00a0/g, ' ')); e.preventDefault(); if (n === 'cut') tu('delete') });
  feld.addEventListener('input', () => { if (!feld.textContent && !feld.querySelector('.marke')) feld.replaceChildren(); merke() });

  function zeigWahl() {
    [...$('mgruppen').children].forEach((k, i) => k.setAttribute('aria-pressed', GRUPPEN[i][0] === gruppe));
    $('mwahl').replaceChildren(...Object.keys(M).filter(k => M[k].art === gruppe || M[k].art === 'pause').map(k => { const x = el('button', { className: 'marke m-' + M[k].art, textContent: k, onclick: () => setzMarke(k) }); x.onpointerdown = e => e.preventDefault(); return x }));
  }
  $('mgruppen').replaceChildren(...GRUPPEN.map(([g, n]) => el('button', { textContent: n || A.text.gefuehle, onclick: () => { gruppe = g; zeigWahl() } }))); zeigWahl();
  const ersetze = t => { stopp(); feld.focus({ preventScroll: true }); getSelection().selectAllChildren(feld); if (feld.childNodes.length) tu('delete'); if (t) tu('insertHTML', alsHtml(t)); if (!t) feld.replaceChildren(); merke() };
  $('sleer').onclick = () => { ersetze(''); sag('Der Text ist leer. Mit Strg+Z im Textfeld kommt er zurück.') }; $('sbeispiel').onclick = () => ersetze(A.sprech.beispiel);

  /* ---------- Stimmen: was Browser und Betriebssystem gerade anbieten ---------- */
  let stimmen = []; const deutsch = v => /^de\b/i.test(v.lang.replace('_', '-'));
  const rang = v => (deutsch(v) ? 100 : 0) + (A.sprech.stimmen.test(v.name) ? 8 : 0) + (/natural|neural/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 2 : 0);
  const gewaehlt = () => W.stimme === OHNE ? null : stimmen.find(v => v.voiceURI === W.stimme) || [...stimmen].sort((x, y) => rang(y) - rang(x)).find(deutsch) || stimmen[0] || null;
  function zeigStimmen() {
    stimmen = synth?.getVoices() || []; const s = $('sstimme'), o = v => el('option', { value: v.voiceURI, textContent: v.name.replace(/^Microsoft /, '').replace(/ Online \(Natural\)/, ' (natürlich)').replace(/ - .*$/, '') + (deutsch(v) ? '' : ` · ${v.lang}`) });
    const gr = (n, l) => l.length ? [el('optgroup', { label: n }, ...l.map(o))] : []; s.replaceChildren(...gr('Deutsch', stimmen.filter(deutsch)), ...gr('Andere Sprachen', stimmen.filter(v => !deutsch(v)).sort((x, y) => x.lang.localeCompare(y.lang))), el('option', { value: OHNE, textContent: 'Nur Animation, ohne Ton' }));
    const v = gewaehlt(); s.value = v ? v.voiceURI : OHNE; hinweis();
  }
  function hinweis() { const v = gewaehlt(); $('shinweis').textContent = (!v ? (stimmen.length ? '' : 'Dieser Browser bietet hier keine Stimmen an. ') + 'Die Animation läuft ohne Ton.' : (v.localService ? '' : 'Diese Stimme kommt aus dem Internet, der Text geht dafür an ihren Anbieter. ') + 'Chrome und Edge bringen unterschiedliche Stimmen mit. In Videoaufnahmen ist die Stimme nicht zu hören.') }
  $('sstimme').onchange = e => { stopp(); W.stimme = e.target.value; hinweis(); merke() }; synth?.addEventListener?.('voiceschanged', zeigStimmen, { signal: weg.signal }); zeigStimmen();
  for (const [k, n, min, max] of [['tempo', 'Tempo', .5, 1.8], ['hoehe', 'Tonhöhe', 0, 2]]) { const i = el('input', { type: 'range', min, max, step: .05 }), o = el('output'), f = () => { i.value = W[k]; o.textContent = Math.round(W[k] * 100) + ' %' }; i.oninput = () => { W[k] = +i.value; f(); merke() }; const l = el('label', { className: 'r', title: 'Doppelklick setzt auf den Standard zurück' }, el('span', { textContent: n }), o, i); l.ondblclick = e => { e.preventDefault(); W[k] = A.sprech[k]; f(); merke() }; f(); $('sregler').append(l) }

  /* ---------- Ablauf ---------- */
  /* Ein Satz ist ein Stück. Marken im Satz hängen an einer Stelle darin, so entsteht keine Lücke. Lange Sätze werden am Komma geteilt, weil manche Stimmen sonst abbrechen */
  function stuecke(l) {
    const o = []; let s = { text: '', marken: [] }; const fertig = () => { if (/[\p{L}\p{N}]/u.test(s.text)) o.push(s); else if (s.marken.length) o.push({ text: '', marken: s.marken }); s = { text: '', marken: [] } };
    for (const x of l) if (x.k) { if (M[x.k].art === 'pause') { fertig(); o.push({ text: '', marken: [{ ...x, bei: 0 }], pause: PAUSE[x.k] }) } else { if (SATZ.test(s.text)) fertig(); s.marken.push({ ...x, bei: s.text.length }) } }
      else for (const y of x.text.split(/(?<=[.!?…]["“”»«)]*\s)|(?<=\n)/)) { let r = y; while (r.length + s.text.length > 200) { const p = Math.max(r.lastIndexOf(', ', 190 - s.text.length), 0) || Math.max(r.lastIndexOf(' ', 190 - s.text.length), 0); if (!p) { if (s.text) { fertig(); continue } break } s.text += r.slice(0, p + 1); fertig(); r = r.slice(p + 1) } s.text += r; if (s.text.length > 40 && SATZ.test(s.text)) fertig() }
    fertig(); return o;
  }
  let lauf = null, uhr = 0, nr = 0;
  const jetzt = () => performance.now() / 1000;
  /* Stelle im Satz in Lauteinheiten, dazu die Stelle als Buchstabe */
  const wo = z => z.ab === null ? 0 : Math.min(z.von + (jetzt() - z.ab) / z.takt, z.L.summe);
  const zeichen = (z, u) => { let i = 0; while (i < z.L.bis.length && z.L.bis[i] <= u) i++; return i };
  function pegel() { const z = lauf?.z; if (!z || z.ab === null) return 0; const u = wo(z); if (u >= z.L.summe) return 0; const i = zeichen(z, u); return z.L.auf[i] * (.88 + .12 * Math.sin(u * 1.7)) }
  function feuer(m) { if (m.e) { feld.querySelectorAll('.jetzt').forEach(x => x.classList.remove('jetzt')); m.e.classList.add('jetzt') } try { M[m.k].tu() } catch (e) { console.warn(e) } }
  const marken = (z, bis) => { while (z.marken.length && z.marken[0].bei <= bis) feuer(z.marken.shift()) };
  const warte = (id, s, f) => setTimeout(() => { if (lauf?.id === id) f() }, s * 1000);

  function start(l, probe = false) {
    stopp(); const folge = stuecke(l); if (!folge.length) return sag('Schreib zuerst einen Text in das Feld.');
    b.stopp(); const v = gewaehlt(), id = ++nr; zuletzt = {}; lauf = { id, folge, v, z: null, vorher: { gefuehl: S[A.gefuehl], bewegung: S.bewegung, kamera: { ...S.kamera } }, kamera: folge.some(x => x.marken.some(m => M[m.k].art === 'kamera')), lief: synth?.speaking };
    if (ohne.includes(S.bewegung)) { b.bewegung(ruhe); zuletzt.bewegung = ruhe }
    st.text = pegel; st.art = 'text'; knoepfe(); uhr = setInterval(takt, 40); warte(id, lauf.lief ? .12 : .02, weiter);
  }
  function takt() { const z = lauf?.z; if (!z || z.ab === null) return; const u = wo(z); marken(z, zeichen(z, u) - (u >= z.L.summe ? -1 : 0)) }
  function weiter() {
    const id = lauf.id, x = lauf.folge.shift(); if (!x) { const n = Object.keys(zuletzt).length || lauf.kamera; lauf.z = null; return warte(id, n ? 1.1 : .2, () => stopp()) }
    if (!x.text) { lauf.z = null; x.marken.forEach(feuer); return warte(id, x.pause ?? .5, weiter) }
    const v = lauf.v, vorn = x.text.length - x.text.trimStart().length, L = laute(x.text), name = v?.voiceURI || OHNE, z = lauf.z = { L, marken: [...x.marken], ab: null, von: 0, takt: (W.takt[name] || .066) / W.tempo };
    let zu = false; const los = () => { if (z.ab === null && lauf?.z === z) { z.ab = z.start = jetzt(); marken(z, vorn) } };
    const ende = gelernt => { if (zu || lauf?.z !== z) return; zu = true; marken(z, Infinity); if (gelernt && z.start && L.summe > 25) { const t = (jetzt() - z.start) / L.summe * W.tempo; if (t > .02 && t < .2) W.takt[name] = +((W.takt[name] || t) * .4 + t * .6).toFixed(4) } z.ab = null; warte(id, .06, weiter) };
    const allein = () => { los(); warte(id, L.summe * z.takt + .15, () => ende(false)) }; if (!v) return allein();
    /* Bleibt die Stimme stumm, läuft die Animation ohne Ton weiter */
    const stumm = () => { if (zu || lauf?.z !== z || z.ab !== null) return; lauf.v = null; synth.cancel(); sag('Diese Stimme gibt hier keinen Ton von sich. Die Animation läuft ohne Ton weiter.'); allein() };
    const a = lauf.a = new SpeechSynthesisUtterance(x.text); a.voice = v; a.lang = v.lang; a.rate = W.tempo; a.pitch = W.hoehe; a.onstart = los; a.onend = () => z.ab === null ? stumm() : ende(true);
    a.onboundary = e => { if (lauf?.z !== z || z.ab === null || e.name === 'sentence') return; const u = e.charIndex ? L.bis[e.charIndex - 1] ?? 0 : 0, t = jetzt() - z.start; z.von = u; z.ab = jetzt(); if (u > 12 && t > .4) z.takt = Math.min(.2, Math.max(.02, t / u)); marken(z, e.charIndex) };
    a.onerror = e => { if (lauf?.z !== z || zu || !lauf.v) return; e.error === 'interrupted' || e.error === 'canceled' ? stopp() : z.ab === null ? stumm() : ende(false) };
    synth.resume(); synth.speak(a);
    warte(id, 7, stumm);
    warte(id, 10 + L.summe * z.takt * 2.5, () => ende(false));
  }
  /* Danach stehen Gefühl, Bewegung und Kamera wieder wie vorher, außer sie wurden inzwischen von Hand geändert */
  function stopp() {
    if (!lauf) return; const { vorher: v, kamera } = lauf; lauf = null; clearInterval(uhr); synth?.cancel(); st.text = null; if (st.art === 'text') st.art = null; feld.querySelectorAll('.jetzt').forEach(x => x.classList.remove('jetzt'));
    if (zuletzt.gefuehl && S[A.gefuehl] === zuletzt.gefuehl) b[A.gefuehl](v.gefuehl); if (zuletzt.bewegung && S.bewegung === zuletzt.bewegung) b.bewegung(v.bewegung); if (kamera) b.kamera({ ...v.kamera, winkel: S.kamera.winkel + ((v.kamera.winkel - S.kamera.winkel + 540) % 360 + 360) % 360 - 180 }); jetztMerken(); knoepfe();
  }
  function knoepfe() { $('sprich').firstChild.data = lauf ? 'Stopp ' : 'Vorspielen '; $('sprich').setAttribute('aria-pressed', !!lauf) }
  const spiel = () => lauf ? stopp() : start(teile()); $('sprich').onclick = spiel; $('sprobe').onclick = () => start([{ text: A.sprech.probe }]);
  /* Schaltet jemand Mikrofon oder Audiodatei ein, hört der Text auf */
  b.auf('stimme', () => { if (lauf && st.art !== 'text') stopp() });
  return { spiel, stopp, get an() { return !!lauf }, ende() { stopp(); jetztMerken(); weg.abort() } };
}
