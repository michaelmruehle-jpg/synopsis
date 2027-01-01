/* Alles, was nur den Wal betrifft: Texte, eigene Abschnitte im Pult, Tasten und Abstimmung der Kamera.
   Die gemeinsame Bedienung steht in oberflaeche.js, Modell und Bewegung in wal_buehne.js */
const ANSICHT = { Schräg: [56, 6, 11.5], Gesicht: [62, 3, 5], Seite: [90, 4, 12], Vorne: [0, 4, 11], Hinten: [150, 14, 12], Oben: [60, 62, 13] };

export default {
  id: 'wal', api: 'wal', er: 'Der Wal', knopf: 'Wal', laedt: 'Der Wal taucht auf …', leinwand: '3D-Wal. Ziehen dreht die Kamera, Mausrad zoomt.',
  skripte: ['./wal_daten.js', './wal_buehne.js'],
  starte: (cv, d) => window.WalBuehne(cv, d, { glb: window.WAL_GLB, koll: window.WAL_KOLL, farbe: window.WAL_FARBE }),
  text: { gefuehl: 'Emotion', gefuehle: 'Emotionen', mund: 'das Maul', mundbewegung: 'Mundbewegung', mitgehen: 'Mitgehen von Kopf und Brauen', kurve: 'Kieferkurve als Datei', kurvenname: 'kiefer', mitgrund: 'Mit Wasser' },
  gefuehl: 'emotion', gefuehle: b => b.EMOTIONEN, bewegungstasten: ['', 'W', 'T', 'G', 'X'],
  umschalten: { t: ['Sprechen', 'Ruhe'], g: ['Maul auf/zu', 'Ruhe'] },
  /* Text sprechen: Standardstimme, Bewegungen, die sich mit dem Sprechen beißen, und der Beispieltext */
  sprech: { tempo: .95, hoehe: .7, stimmen: /conrad|killian|florian|stefan|bernd|christoph|klaus/i, ohne: ['Sprechen', 'Maul auf/zu'], probe: 'Hallo, ich bin der Wal. So klingt meine Stimme.',
    beispiel: '[Froh] Hallo! Schön, dass du da bist. [Nicken] Ich schwimme heute gemütlich durch den Ozean. [Überrascht] Oh! Hast du das auch gehört? [Pause] [Traurig] Bestimmt war das nur mein leerer Magen. [Zuzwinkern] Aber gleich gibt es Krill, [Froh] und zwar eine ganze Tonne!' },
  lichter: ['Haupt', 'Gegen', 'Füll'], lichtstaerke: 10,
  stimmungsteile: ['hintergrund', 'tanz', 'umgebung', 'belichtung', 'augen', 'partikel', 'lichter'],
  verlauf: s => `radial-gradient(90% 120% at 75% 0,${s.hintergrund.akzent}cc,transparent 60%),linear-gradient(${s.hintergrund.mitte},${s.hintergrund.tief})`,
  gruende: ['ozean', 'transparent'],
  ansichten: () => Object.keys(ANSICHT),
  ansicht(b, n) { const [winkel, hoehe, abstand] = ANSICHT[n], w = b.S.kamera.winkel; b.kamera({ winkel: w + ((winkel - w + 540) % 360 + 360) % 360 - 180, hoehe, abstand }) },
  /* Gehaltene Tasten */
  antrieb: ['Schwimmen', 'wadqe'], lenkrichtung: -1,
  /* Controller: RB gehalten + Taste, Grenzen der Kamera, Texte der Hilfe */
  gesten: { A: 'Zuzwinkern', B: 'Kopfschütteln', X: 'Blinzeln', Y: 'Staunen', '↑': 'Nicken', '↓': 'Schal anstupsen', '←': 'Mütze', '→': 'Schal' }, gestentasten: { Mütze: '9', Schal: '0' }, neigung: [-60, 80],
  pad: { mund: 'Maul', antrieb: 'Schwimmen', xy: 'Sprechen, Maul auf und zu' },
  gesicht: { namen: ['Froh', 'Überrascht', 'Wütend', 'Traurig'], ruhe: t => .2 + 1.2 * t, leicht: e => 1.6 - 1.2 * e },
  /* Überrasch mich: zu jeder Stimmung die Farbwelten, die gut hineinpassen */
  passend: { Lagune: ['Original', 'Nordmeer', 'Koralle', 'Beluga'], Tiefsee: ['Nordmeer', 'Beluga', 'Mitternacht', 'Original'], Abendrot: ['Koralle', 'Original', 'Pflaume', 'Mitternacht'], Mondnacht: ['Beluga', 'Nordmeer', 'Pflaume', 'Mitternacht'], Polarlicht: ['Moos', 'Beluga', 'Nordmeer', 'Pflaume'], Leuchtquallen: ['Pflaume', 'Koralle', 'Beluga', 'Mitternacht'], Studio: ['Original', 'Koralle', 'Nordmeer', 'Moos', 'Pflaume'] },
  wuerfel(b, zieh) { const n = zieh(Object.keys(this.passend), b.S.stimmung); b.stimmung(n); b.farbwelt(zieh(this.passend[n], Object.keys(b.FARBWELTEN).find(w => b.FARBWELTEN[w].wal === b.S.farben.wal))) },
  hilfe: [['W', 'Schwimmen, solange gedrückt'], ['A D', 'Kurve nach links und rechts'], ['Q E', 'Ab- und auftauchen'], ['← → ↑ ↓', 'Kopf und Blick bewegen'], ['Leertaste', 'Maul öffnen'], ['1 bis 7', 'Emotionen'], ['T G', 'Sprechen, Maul auf und zu'], ['N X', 'Nicken, Kopfschütteln'], ['B Z O', 'Blinzeln, Zuzwinkern, Staunen'], ['C', 'Schal anstupsen'], ['9 0', 'Mütze und Schal ab oder an']],

  licht: `
 <section><h2>Wasser</h2><div class="st"><select id="art" aria-label="Hintergrund"><option value="ozean">Ozean</option><option value="flaeche">Einfarbig</option><option value="transparent">Durchsichtig</option></select><div class="st" id="wasser"></div></div></section>
 <section><h2>Struktur im Hintergrund</h2><div class="g" id="ferne" role="group" aria-label="Struktur im Hintergrund"></div></section>
 <section><h2>Partikel</h2><div class="st" id="partikel"></div></section>`,
  farben: `
 <section><h2>Farbwelt</h2><div class="g" id="welten"></div></section>
 <section><h2>Wal</h2><div class="st" id="f-wal"></div></section>
 <section><h2>Mütze</h2><div class="st" id="f-muetze"></div></section>
 <section><h2>Schal</h2><div class="st"><div class="g g3" id="f-muster" role="group" aria-label="Schalmuster"></div><div class="st" id="f-schal"></div></div></section>`,
  tier: `
 <section><h2>Mütze und Schal</h2><div class="st" id="tracht"></div></section>
 <section><h2>Maul von Hand</h2><div class="st" id="maul"></div></section>
 <section><h2>Körpersprache</h2><div class="st" id="koerper"></div></section>
 <section><h2>Reaktionen</h2><div class="g" id="reaktionen"></div></section>
 <section><h2>Kamera</h2><div class="g" id="ansichten"></div></section>
 <section><h2>Blick</h2><label class="hk"><input type="checkbox" id="folgen">Blick folgt dem Mauszeiger</label></section>`,

  baue({ b, S, $, el, taste, regler, farbe, gruppe, welten, frisch, setz, alles, pz }) {
    regler('lregler', 'Abstand', 'lichter.*.abstand', 3.5, 14, .1, v => v.toFixed(1));
    regler('gesamt', 'Spiegelung der Augen', 'augen', 0, 3, .05, pz); regler('gesamt', 'Tanzendes Licht', 'tanz', 0, 1.5, .01, pz);
    farbe('wasser', 'Tiefe', 'hintergrund.tief'); farbe('wasser', 'Mitte', 'hintergrund.mitte'); farbe('wasser', 'Schimmer', 'hintergrund.akzent'); regler('wasser', 'Wabern', 'hintergrund.wabern', 0, 1.5, .01, pz); regler('wasser', 'Unschärfe', 'hintergrund.weich', 0, 1, .01, pz); regler('wasser', 'Kameratiefe', 'hintergrund.tiefe', 0, 2, .01, pz); gruppe('ferne', b.MOTIVE, () => S.hintergrund.motiv, n => setz('hintergrund.motiv', n)); frisch.push(() => $('ferne').parentElement.hidden = S.hintergrund.art !== 'ozean');
    const fl = farbe('wasser', 'Farbe der Fläche', 'hintergrund.flaeche'); $('art').onchange = e => { setz('hintergrund.art', e.target.value); alles() }; frisch.push(() => { $('art').value = S.hintergrund.art; fl.hidden = S.hintergrund.art !== 'flaeche' });
    regler('partikel', 'Menge', 'partikel.menge', 0, 1, .01, pz); regler('partikel', 'Größe', 'partikel.groesse', .3, 3, .05, pz); regler('partikel', 'Strömung', 'partikel.tempo', 0, 4, .05, pz); farbe('partikel', 'Farbe', 'partikel.farbe');
    regler('koerper', 'Flossen und Schwanz', 'flossen', 0, 1, .01, pz);

    for (const [k, n, t] of [['muetze', 'Mütze aufsetzen', '9'], ['schal', 'Schal umlegen', '0']]) { const i = el('input', { type: 'checkbox' }); this[k] = i.onchange = () => { setz('tracht.' + k, !S.tracht[k]); alles() }; $('tracht').append(el('label', { className: 'hk' }, i, n, taste(t))); frisch.push(() => i.checked = S.tracht[k]) }

    for (const [k, n] of Object.entries({ wal: 'Grundfarbe', flecken: 'Flecken', iris: 'Augen', brauen: 'Brauen', barten: 'Barten' })) farbe('f-wal', n, 'farben.' + k);
    regler('f-wal', 'Weiche Schatten bei hellen Farben', 'farben.schatten', 0, 1, .01, pz);
    for (const [k, n] of Object.entries({ muetze: 'Kappe', schirm: 'Schirm', logo: 'Schriftzug' })) farbe('f-muetze', n, 'farben.' + k);
    ['Heller Faden und Fransen', 'Dunkler Faden', 'Akzent', 'Zwischenton'].forEach((n, i) => farbe('f-schal', n, 'farben.schal.' + i));
    gruppe('f-muster', b.MUSTER, () => S.farben.muster, n => setz('farben.muster', n));
    welten('welten', b.FARBWELTEN, b.farbwelt, f => `linear-gradient(100deg,${f.wal} 0 46%,${f.muetze} 46% 62%,${f.schirm} 62% 74%,${f.schal[2]} 74% 88%,${f.schal[0]} 88%)`);
  },
  tasten: { 9() { this.muetze() }, 0() { this.schal() } },
  /* Name: [Taste, Wirkung] */
  reaktionen(b) {
    let uhr = 0; const nicken = () => { clearInterval(uhr); let i = 0; uhr = setInterval(() => { if (i > 3) { clearInterval(uhr); return b.blick(0, 0) } b.blick(0, i++ % 2 ? -.9 : .9) }, 230) };
    return { Nicken: ['N', nicken], Kopfschütteln: ['X', () => b.kurz({ bewegung: 'Schütteln', dauer: 2.6 })], Blinzeln: ['B', b.blinzeln], 'Schal anstupsen': ['C', b.stups], Zuzwinkern: ['Z', () => b.kurz({ emotion: 'Zwinkern', dauer: 1.1 })], Staunen: ['O', () => b.kurz({ emotion: 'Überrascht', dauer: 1.8 })] };
  },
  /* Einbau in andere Seiten: postMessage({ wal: { emotion: 'Froh' } }) */
  nachricht(b, m) { if (m.emotion) b.emotion(m.emotion); if (m.bewegung) b.bewegung(m.bewegung) },
};
