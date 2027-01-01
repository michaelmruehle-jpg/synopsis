/* Alles, was nur den Gimpel betrifft: Texte, eigene Abschnitte im Pult, Tasten und Abstimmung der Kamera.
   Die gemeinsame Bedienung steht in oberflaeche.js, Modell und Bewegung in vogel_buehne.js und vogel_kopfhoerer.js */
const NAME = { Weich: 'Blattgrund', Laub: 'Laub', Lichtpunkte: 'Lichtpunkte', Zweige: 'Zweige', Himmel: 'Himmel' };
const FARBNAMEN = {
  'f-koerper': { brust: 'Brust und Wangen', mantel: 'Rücken', kappe: 'Kappe', bauch: 'Bauch und Bürzel' }, 'f-fluegel': { schwung: 'Schwungfedern', deck: 'Deckfedern', binde: 'Helle Binde' }, 'f-gesicht': { iris: 'Augen', schnabel: 'Schnabel', fuesse: 'Füße' },
  'f-blatt': { herz: 'Herz', blatt: 'Fläche', spitze: 'Spitze', rand: 'Schimmer außen' }, 'f-kolben': { kolben0: 'Kolben am Ansatz', kolben1: 'Kolben in der Mitte', kolben2: 'Kolbenspitze', stiel0: 'Stiel links', stiel1: 'Stiel unter dem Vogel', stiel2: 'Stiel an der Blüte' },
};

export default {
  id: 'gimpel', api: 'vogel', er: 'Der Vogel', knopf: 'Gimpel', laedt: 'Der Vogel landet …', leinwand: '3D-Vogel auf einer Anthurie. Ziehen dreht die Kamera, Mausrad zoomt, Antippen stupst den Bauch.',
  skripte: ['./vogel_daten.js', './vogel_kopfhoerer.js', './vogel_buehne.js'],
  starte: (cv, d) => window.VogelBuehne(cv, d, { glb: window.VOGEL_GLB, meta: window.VOGEL_META }),
  text: { gefuehl: 'Gefühl', gefuehle: 'Gefühle', mund: 'den Schnabel', mundbewegung: 'Schnabelbewegung', mitgehen: 'Mitgehen des Kopfes', kurve: 'Schnabelkurve als Datei', kurvenname: 'schnabel', mitgrund: 'Mit Hintergrund' },
  gefuehl: 'gefuehl', gefuehle: b => b.GEFUEHLE, bewegungstasten: ['', '', 'T', '', 'G'],
  umschalten: { t: ['Singen', 'Lebendig'], g: ['Flattern', 'Lebendig'] },
  /* Text sprechen: Standardstimme, Bewegungen, die sich mit dem Sprechen beißen, und der Beispieltext */
  sprech: { tempo: 1.1, hoehe: 1.4, stimmen: /katja|amala|seraphina|hedda|google/i, ohne: ['Singen'], probe: 'Hallo, ich bin der Gimpel. So klingt meine Stimme.',
    beispiel: '[Freude] Guten Morgen! Ist das nicht ein schöner Tag? [Flügel auf] Ich habe mir die beste Blüte im ganzen Wald ausgesucht. [Überraschung] Moment! Wer sitzt denn da drüben? [Pause] [Ärger] Das ist mein Platz, [Aufplustern] und den gebe ich nicht her! [Zuzwinkern] Na gut, [Freude] für dich rücke ich ein Stück.' },
  lichter: ['Haupt', 'Füll', 'Gegen'], lichtstaerke: 6,
  stimmungsteile: ['hintergrund', 'filter', 'schatten', 'umgebung', 'belichtung', 'spiegelung', 'lichter'],
  verlauf: s => `radial-gradient(70% 90% at 78% 10%,${s.hintergrund.akzent},transparent 70%),linear-gradient(${s.hintergrund.mitte},${s.hintergrund.tief})`,
  gruende: ['natur', 'transparent'],
  ansichten: b => b.ANSICHTEN, ansicht: (b, n) => b.kamera(n),
  antrieb: ['Flattern', 'w'], lenkrichtung: 1,
  /* Controller: RB gehalten + Taste, Grenzen der Kamera, Texte der Hilfe */
  gesten: { A: 'Zuzwinkern', B: 'Kopfschütteln', X: 'Schütteln', Y: 'Staunen', '↑': 'Nicken', '→': 'Flügel auf', '↓': 'Aufplustern', '←': 'Zwitschern', LT: 'Windstoß', RT: 'Bauch stupsen' }, neigung: [-28, 72],
  pad: { mund: 'Schnabel', antrieb: 'Flattern', xy: 'Singen, dauernd flattern' },
  gesicht: { namen: ['Freude', 'Überraschung', 'Ärger', 'Trauer'], ruhe: t => .15 + .45 * t, leicht: e => 1.1 - .8 * e },
  wuerfel(b, zieh) { const F = b.S.farben, W = (T, k) => zieh(Object.keys(T), Object.keys(T).find(n => T[n][k] === F[k])); b.stimmung(zieh(Object.keys(b.STIMMUNG), b.S.stimmung)); b.farbwelt(W(b.FARBWELTEN, 'brust')); b.bluete(W(b.BLUETEN, 'blatt')) },
  hilfe: [['W', 'Flattern, solange gedrückt'], ['A D', 'Körper nach links und rechts drehen'], ['Q E', 'Ducken und strecken'], ['← → ↑ ↓', 'Kopf und Blick bewegen'], ['Leertaste', 'Schnabel öffnen'], ['1 bis 8', 'Gefühle'], ['T G', 'Singen, dauernd flattern'], ['S Y F', 'Schütteln, Zwitschern, Flattern'], ['U I', 'Flügel auf, Aufplustern'], ['N X', 'Nicken, Kopfschütteln'], ['B Z O', 'Blinzeln, Zuzwinkern, Staunen'], ['C', 'Bauch stupsen, auch durch Antippen'], ['9 0', 'Windstoß, Kopfhörer an oder aus']],

  filter: `
 <section><h2>Lichtfilter</h2><div class="st"><div class="g" id="f-filter" role="group" aria-label="Lichtfilter"></div><div class="st" id="filter"></div><div class="st" id="flecken"></div></div></section>`,
  licht: `
 <section><h2>Hintergrund</h2><div class="st"><div class="g" id="arten" role="group" aria-label="Hintergrund"></div><div class="st" id="grund"></div><label class="kn" id="fotok"><input type="file" id="foto" accept="image/*"><span>Eigenes Bild wählen</span></label><p id="fototext">Eigene Bilder bleiben auf deinem Gerät und stehen nicht im Preset oder Einstellungscode.</p></div></section>`,
  farben: `
 <section><h2>Gefieder</h2><div class="g" id="welten"></div></section>
 <section><h2>Blüte</h2><div class="g" id="blueten"></div></section>
 <section><h2>Körper</h2><div class="st" id="f-koerper"></div></section>
 <section><h2>Flügel und Schwanz</h2><div class="st" id="f-fluegel"></div></section>
 <section><h2>Gesicht und Füße</h2><div class="st" id="f-gesicht"></div></section>
 <section><h2>Hochblatt</h2><div class="st" id="f-blatt"></div></section>
 <section><h2>Kolben und Stiel</h2><div class="st" id="f-kolben"></div></section>`,
  tier: `
 <section><h2>Kleine Gesten</h2><div class="g" id="reaktionen"></div></section>
 <section><h2>Kopfhörer</h2><div class="st" id="kopfhoerer"></div></section>
 <section><h2>Schnabel von Hand</h2><div class="st" id="maul"></div></section>
 <section><h2>Körpersprache</h2><div class="st" id="koerper"></div></section>
 <section><h2>Kamera</h2><div class="g" id="ansichten"></div></section>
 <section><h2>Blick</h2><label class="hk"><input type="checkbox" id="folgen">Kopf folgt dem Mauszeiger</label></section>`,

  baue({ b, S, $, el, taste, regler, farbe, gruppe, welten, frisch, setz, alles, sag, pz, gr }) {
    regler('gesamt', 'Weiche Schatten', 'schatten', 0, 1, .01, pz); regler('gesamt', 'Spiegelung der Augen', 'spiegelung', 0, 4, .05, pz);
    gruppe('f-filter', b.FILTER, () => S.filter.art, n => setz('filter.art', n)); regler('filter', 'Stärke', 'filter.staerke', 0, 1, .01, pz); regler('filter', 'Größe', 'filter.groesse', .3, 3, .05, pz); regler('filter', 'Unschärfe', 'filter.weich', 0, 1, .01, pz); regler('filter', 'Wind', 'filter.wind', 0, 2, .01, pz); regler('filter', 'Drehung', 'filter.drehung', -180, 180, 1, gr); frisch.push(() => $('filter').hidden = S.filter.art === 'Ohne'); regler('flecken', 'Lichtflecken', 'filter.flecken', 0, 1, .01, pz);

    const ARTEN = { ...Object.fromEntries(b.MOTIVE.map(m => [NAME[m], ['natur', m]])), Einfarbig: ['flaeche'], Durchsichtig: ['transparent'], 'Eigenes Bild': ['bild'] };
    gruppe('arten', Object.keys(ARTEN), () => Object.keys(ARTEN).find(n => ARTEN[n][0] === S.hintergrund.art && (!ARTEN[n][1] || ARTEN[n][1] === S.hintergrund.motiv)), n => { const [a, m] = ARTEN[n]; if (a === 'bild' && !b.hatBild()) return navigator.userActivation?.isActive === false ? sag('Das Dateifenster öffnet der Browser nur per Maus oder Tastatur.') : $('foto').click(); if (m) S.hintergrund.motiv = m; setz('hintergrund.art', a) });
    const na = [farbe('grund', 'Unten', 'hintergrund.tief'), farbe('grund', 'Oben', 'hintergrund.mitte'), farbe('grund', 'Lichter', 'hintergrund.akzent')], fl = farbe('grund', 'Farbe der Fläche', 'hintergrund.flaeche'), tiefe = [regler('grund', 'Unschärfe', 'hintergrund.weich', 0, 1, .01, pz), regler('grund', 'Kameratiefe', 'hintergrund.tiefe', 0, 2, .01, pz)]; na.push(regler('grund', 'Bewegung', 'hintergrund.wind', 0, 2, .01, pz));
    frisch.push(() => { const a = S.hintergrund.art; na.forEach(x => x.hidden = a !== 'natur'); fl.hidden = a !== 'flaeche'; tiefe.forEach(x => x.hidden = !['natur', 'bild'].includes(a)); $('fotok').hidden = $('fototext').hidden = a !== 'bild' });
    $('foto').onchange = e => { if (e.target.files[0]) this.bilddatei(e.target.files[0], { b, alles, sag }); e.target.value = '' };

    for (const [k, n, von, bis] of [['ausdruck', 'Stärke der Gefühle', 0, 1.4], ['lebhaft', 'Lebhaftigkeit', 0, 2], ['wabbeln', 'Wabbeln', 0, 1.5], ['wind', 'Wind am Stängel', 0, 2], ['flaum', 'Flaum', .4, 1.5]]) regler('koerper', n, 'koerper.' + k, von, bis, .01, pz);
    const i = el('input', { type: 'checkbox' }), um = this.kopfhoerer = () => { setz('kopfhoerer.an', !S.kopfhoerer.an); alles() }; i.onchange = um; $('kopfhoerer').append(el('label', { className: 'hk' }, i, 'Um den Hals tragen', taste('0'))); const p = farbe('kopfhoerer', 'Farbe der Polster', 'kopfhoerer.polster'); frisch.push(() => { i.checked = S.kopfhoerer.an; p.hidden = !S.kopfhoerer.an });

    for (const ort in FARBNAMEN) for (const k in FARBNAMEN[ort]) farbe(ort, FARBNAMEN[ort][k], 'farben.' + k);
    welten('welten', b.FARBWELTEN, b.farbwelt, f => `linear-gradient(100deg,${f.kappe} 0 22%,${f.brust} 22% 58%,${f.mantel} 58% 80%,${f.bauch} 80%)`); welten('blueten', b.BLUETEN, b.bluete, f => `linear-gradient(100deg,${f.herz},${f.blatt} 52%,${f.spitze} 70%,${f.kolben1} 70% 84%,${f.kolben2} 84%)`);
  },
  tasten: { 0() { this.kopfhoerer() } },
  async bilddatei(f, { b, alles, sag }) { try { await b.hintergrundbild(f); alles(); sag('Dein Bild ist jetzt der Hintergrund.') } catch { sag('Dieses Bild lässt sich nicht lesen. JPG, PNG und WebP gehen.') } },
  reaktionen(b) {
    const R = {}; for (const [n, t, a] of [['Schütteln', 'S'], ['Zwitschern', 'Y'], ['Flattern', 'F'], ['Flügel auf', 'U', 'flügel'], ['Aufplustern', 'I', 'plustern'], ['Bauch stupsen', 'C', 'stupsen'], ['Nicken', 'N'], ['Kopfschütteln', 'X'], ['Blinzeln', 'B'], ['Zuzwinkern', 'Z', 'zwinkern'], ['Windstoß', '9']]) R[n] = [t, () => b.aktion(a || n.toLowerCase())];
    R.Staunen = ['O', () => b.kurz({ gefuehl: 'Überraschung', dauer: 1.8 })]; return R;
  },
  /* Einbau in andere Seiten: postMessage({ vogel: { gefuehl: 'Freude' } }) */
  nachricht(b, m) { if (m.bluete) b.bluete(m.bluete); if (m.gefuehl) b.gefuehl(m.gefuehl); if (m.bewegung) b.bewegung(m.bewegung); if (m.aktion) b.aktion(m.aktion) },
};
