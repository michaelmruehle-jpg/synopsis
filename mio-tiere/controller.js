/* Xbox-Controller für die ganze Anwendung. Zwei Betriebsarten:
   Bühne (auch in der Avatar-Ansicht): Tier spielen und Kamera führen. Pult: Menü und Regler bedienen, Menütaste schaltet um.
   Was die Tasten beim geladenen Tier tun, liefert oberflaeche.js über tier(). Tastatur und Maus bleiben davon unberührt. */
const A = 0, B = 1, X = 2, Y = 3, LB = 4, RB = 5, LT = 6, RT = 7, ANSICHT = 8, MENUE = 9, L3 = 10, R3 = 11, HOCH = 12, RUNTER = 13, LINKS = 14, RECHTS = 15;
/* Reihenfolge der acht Plätze in den Umschaltebenen */
export const PLATZ = ['A', 'B', 'X', 'Y', '↑', '→', '↓', '←', 'LT', 'RT'];
const TASTE = [A, B, X, Y, HOCH, RECHTS, RUNTER, LINKS, LT, RT];
const $ = i => document.getElementById(i), cl = document.body.classList, klemm = (x, a, b) => Math.min(b, Math.max(a, x));
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e };
/* Totzone und weicher Anlauf: kleine Ausschläge fein, voller Ausschlag schnell */
const stick = (x = 0, y = 0) => { const l = Math.hypot(x, y); if (l < .16) return [0, 0]; const f = Math.pow(Math.min(1, (l - .16) / .8), 1.6) / l; return [x * f, y * f] };

const hsl = hex => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; return [d ? 60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0, d ? 100 * d / (1 - Math.abs(2 * l - 1)) : 0, l * 100] };
const hex = (h, s, l) => { s /= 100; l /= 100; const a = s * Math.min(l, 1 - l); return '#' + [0, 8, 4].map(n => { const k = (n + h / 30) % 12; return Math.round(255 * klemm(l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)), 0, 1)).toString(16).padStart(2, '0') }).join('') };

export function Controller({ tier, sag, blaettern, wechsle, hilfe }) {
  let pult = false, davor = '', alt = [], kontext = [], letzt = 0, laeuft = false, ebene = '', ziel = null, spur = null, wdh = null, fein = null, gemeldet = false;

  /* ---------- Pult: Auswahl wandert räumlich von Feld zu Feld ---------- */
  const rahmen = e => e.closest('.kn,.hk,.r,.f') || e;
  const sichtbar = e => !e.disabled && !e.closest('[inert]') && rahmen(e).getClientRects().length > 0;
  const felder = ort => [...ort.querySelectorAll('button,input,select')].filter(sichtbar);
  const buehne = () => [...felder($('oben')), ...felder($('dock'))], STAPEL = ['tiere', 'flott', 'tabs', 'seiten'];
  const oberstes = () => $('hilfe').open ? $('hilfe') : $('fwahl').hidden ? null : $('fwahl');
  function setzZiel(e) { document.querySelectorAll('.pad').forEach(x => x.classList.remove('pad')); ziel = e; fein = null; if (!e) return; const r = rahmen(e); r.classList.add('pad'); r.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const s = e.closest('section') || e.parentElement; spur = { text: e.textContent, i: felder(s).indexOf(e), titel: s.querySelector?.('h2')?.textContent } }
  /* Listen werden nach einem Klick neu aufgebaut: dann dasselbe Feld wiederfinden */
  function halteZiel() {
    const o = oberstes(); if (o) { if (!ziel || !o.contains(ziel)) setzZiel(felder(o)[0]); return }
    if (ziel?.isConnected && sichtbar(ziel) && !ziel.closest('dialog,#fwahl')) return;
    if (!tier()) return;
    const s = spur?.titel && [...$('seiten').querySelectorAll('section')].find(x => x.querySelector('h2')?.textContent === spur.titel && x.getClientRects().length), f = s ? felder(s) : [];
    setzZiel(f.find(e => spur.text && e.textContent === spur.text) || f[Math.min(spur?.i ?? 0, f.length - 1)] || felder($('seiten'))[0] || felder($('tabs'))[0]);
  }
  function suche(liste, dx, dy) {
    const a = rahmen(ziel).getBoundingClientRect(); let best = null, wert = 1e9;
    for (const e of liste) {
      if (e === ziel) continue; const r = rahmen(e).getBoundingClientRect(), quer = dx ? Math.max(0, r.top - a.bottom, a.top - r.bottom) : Math.max(0, r.left - a.right, a.left - r.right);
      const vor = dx > 0 ? r.left - a.right : dx < 0 ? a.left - r.right : dy > 0 ? r.top - a.bottom : a.top - r.bottom; if (vor < -4 || dx && quer > 0) continue;
      const mitte = dx ? Math.abs(r.top + r.bottom - a.top - a.bottom) / 2 : Math.abs(r.left + r.right - a.left - a.right) / 2, w = vor + quer * 2 + mitte * .1; if (w < wert) { wert = w; best = e }
    }
    return best;
  }
  function gehe(dx, dy) {
    const o = oberstes(); if (o) { if (o === $('hilfe')) return o.scrollBy({ top: dy * 120, behavior: 'smooth' }); const n = suche(felder(o), dx, dy); return n && setzZiel(n) }
    const i = STAPEL.findIndex(n => $(n).contains(ziel)); if (i < 0) { const n = suche(buehne(), dx, dy); return n ? setzZiel(n) : dx > 0 && setzZiel(imBild(0)) }
    const n = suche(felder($(STAPEL[i])), dx, dy); if (n) return setzZiel(n);
    if (dx < 0) { const k = buehne(); return k.length && setzZiel(suche(k, dx, 0) || k.reduce((b, e) => ab(e) < ab(b) ? e : b)) } if (dx) return;
    for (let j = i + dy; j >= 0 && j < STAPEL.length; j += dy) { const f = felder($(STAPEL[j])); if (f.length) return setzZiel(STAPEL[j] === 'seiten' ? imBild(0) : STAPEL[j] === 'tabs' ? f.find(e => e.getAttribute('aria-selected') === 'true') : suche(f, 0, dy) || f[0]) }
  }
  const ab = e => { const r = e.getBoundingClientRect(), z = rahmen(ziel).getBoundingClientRect(); return Math.hypot(z.left - r.right, z.top - r.top) };
  const imBild = i => { const f = felder($('seiten')), oben = $('seiten').getBoundingClientRect().top; return f.filter(e => rahmen(e).getBoundingClientRect().top >= oben)[i] || f[0] };

  const melde = (e, art) => e.dispatchEvent(new Event(art, { bubbles: true }));
  function schiebe(e, um) { const min = +e.min, max = +e.max; if (fein?.e !== e || Math.abs(fein.v - e.value) > (max - min) / 20) fein = { e, v: +e.value }; fein.v = klemm(fein.v + um, min, max); const w = e.value; e.value = fein.v; if (e.value !== w) melde(e, 'input') }
  const schrittweite = e => Math.max(+e.step || 1, (+e.max - +e.min) / 200);
  function quer(d, schnell) {
    if (ziel?.type === 'range') { schiebe(ziel, d * schrittweite(ziel) * (schnell ? 3 : 1)); return true }
    if (ziel?.tagName === 'SELECT') { const n = ziel.options.length; ziel.selectedIndex = (ziel.selectedIndex + d + n) % n; melde(ziel, 'change'); return true }
  }
  /* Dateifenster und Schwebefenster öffnet der Browser nur nach Maus oder Tastatur */
  const freigabe = () => navigator.userActivation?.isActive !== false;
  function druecke() {
    const e = ziel; if (!e) return;
    if (e.type === 'range') return; if (e.tagName === 'SELECT') return quer(1); if (e.type === 'color') return farbwahl(e);
    if ((e.type === 'file' || e.id === 'schwebe') && !freigabe()) return sag('Dieses Fenster öffnet der Browser nur per Maus oder Tastatur. Klick hier bitte einmal selbst.');
    if (['play', 'recton'].includes(e.id) && !tonfrei()) return;
    const feld = e.form?.querySelector('input[type=text]'); if (feld && !feld.value.trim()) feld.value = tier().vorschlag(e.form.id);
    if (e.type === 'text') return sag(`Vorschlag: „${e.value}“. Rechts daneben speicherst du unter diesem Namen.`); e.click();
  }
  const tonfrei = () => navigator.userActivation?.hasBeenActive !== false || (sag('Klick einmal mit der Maus auf die Seite, dann darf der Browser Ton abspielen.'), false);

  /* Farbe wählen mit drei Reglern, weil das Farbfenster des Browsers keinen Controller kennt */
  let feld = null, war = ''; const fw = $('fwahl'), FR = [['Farbton', 360], ['Sättigung', 100], ['Helligkeit', 100]].map(([n, max]) => { const i = el('input', { type: 'range', min: 0, max, step: 1 }); i.oninput = faerbe; return [i, el('label', { className: 'r' }, el('span', { textContent: n }), el('output'), i)] });
  const fname = el('h2'), fertig = el('button', { className: 'haupt', textContent: 'Fertig', onclick: () => schliesse() }), verwerfen = el('button', { textContent: 'Verwerfen', onclick: () => { feld.value = war; melde(feld, 'input'); schliesse() } });
  fw.append(fname, ...FR.map(x => x[1]), el('div', { className: 'g' }, fertig, verwerfen));
  function faerbe() { const [h, s, l] = FR.map(([i]) => +i.value); feld.value = hex(h, s, l); melde(feld, 'input'); male() }
  function male() { const [h, s, l] = FR.map(([i]) => +i.value); FR[0][0].style.background = 'linear-gradient(90deg,' + [0, 60, 120, 180, 240, 300, 360].map(x => `hsl(${x} 90% 55%)`) + ')'; FR[1][0].style.background = `linear-gradient(90deg,hsl(${h} 0% ${l}%),hsl(${h} 100% ${l}%))`; FR[2][0].style.background = `linear-gradient(90deg,#000,hsl(${h} ${s}% 50%),#fff)`; FR.forEach(([i, z], n) => z.querySelector('output').textContent = i.value + (n ? ' %' : '°')) }
  function farbwahl(e) { feld = e; war = e.value; fname.textContent = e.closest('.f').textContent; hsl(war).forEach((v, n) => FR[n][0].value = Math.round(v)); male(); fw.hidden = false; setzZiel(FR[0][0]) }
  function schliesse() { fw.hidden = true; const e = feld; feld = null; if (e?.isConnected && pult) setzZiel(e) }

  function schaltPult(x) {
    if (x === pult) return; pult = x; cl.toggle('padpult', x); if (!fw.hidden) schliesse();
    if (x) { davor = cl.contains('avatar') ? 'avatar' : cl.contains('weit') ? 'weit' : ''; if (davor === 'avatar') tier().avatar(false); if (cl.contains('weit')) $('pult').click(); halteZiel(); if (ziel) setzZiel(ziel) }
    else { setzZiel(null); if (davor === 'avatar' && !cl.contains('avatar')) tier()?.avatar(true); else if (davor === 'weit' && !cl.contains('weit')) $('pult').click() }
  }

  /* ---------- Bühne: Umschaltebenen mit LB, RB und beiden zusammen ---------- */
  function ebenen(t) {
    const app = { A: ['Mikrofon', t.druck.m], B: ['Webcam', t.druck.k], X: ['Audiodatei', () => tonfrei() && t.druck.p()], Y: ['Überrasch mich', t.wuerfel], '↑': ['Neutral messen', t.druck.j], '→': ['Tier wechseln', () => $('tiere').inert ? sag('Während der Aufnahme bleibt das Tier.') : wechsle()], '↓': ['Aufnahme', t.druck.r], '←': t.extra };
    return { LB: ['Gefühle', Object.fromEntries(t.gefuehle.slice(0, 8).map((n, i) => [PLATZ[i], [n, () => t.gefuehl(n)]]))], RB: ['Gesten', Object.fromEntries(Object.entries(t.gesten).map(([k, n]) => [k, [n, t.reaktionen[n][1]]]))], beide: ['Anwendung', app] };
  }
  function zeigEbene(e, t) {
    ebene = e; const k = $('belegung'); k.hidden = !e; if (!e) return; const [titel, P] = ebenen(t)[e];
    const kreuz = (namen, art) => el('div', { className: 'kreuz ' + art }, ...namen.map((n, i) => el('span', { className: 'p' + i + (P[n] ? '' : ' leer') }, el('kbd', { textContent: n, className: 'k' + n }), P[n]?.[0] || '')));
    k.replaceChildren(el('strong', { textContent: titel }), el('div', { className: 'paar' }, kreuz(['↑', '←', '→', '↓'], 'pfeile'), kreuz(['Y', 'X', 'B', 'A'], 'knoepfe')), ...['LT', 'RT'].filter(n => P[n]).map(n => el('span', { className: 'extra' }, el('kbd', { textContent: n }), P[n][0])));
  }

  /* ---------- Takt ---------- */
  function lies() { try { const l = [...navigator.getGamepads()].filter(p => p?.connected && p.mapping === 'standard'); return l.sort((a, b) => b.timestamp - a.timestamp)[0] || null } catch { return null } }
  const wiederhole = (k, dt, tu) => { if (!k) { wdh = null; return } if (wdh?.k !== k) { wdh = { k, t: .38, seit: 0 }; return tu(false) } wdh.seit += dt; if ((wdh.t -= dt) <= 0) { wdh.t = wdh.seit > 1.2 ? .05 : .11; tu(wdh.seit > 1.2) } };
  function loslassen() { tier()?.halte({ x: 0, y: 0, kurve: 0, tauch: 0, mund: 0, antrieb: false }); if (ebene) zeigEbene('') }

  function takt(p, dt) {
    const t = tier(); if (!t) { alt = p.buttons.map(b => b.value > .3); if (ebene) zeigEbene(''); return }
    if (pult && (cl.contains('avatar') || cl.contains('weit'))) { davor = ''; schaltPult(false) }
    const an = p.buttons.map(b => b.pressed || b.value > .3), vorher = alt, neu = i => an[i] && !vorher[i], art = pult || $('hilfe').open ? 'pult' : an[LB] && an[RB] ? 'beide' : an[LB] ? 'LB' : an[RB] ? 'RB' : 'frei';
    /* Eine Taste gehört bis zum Loslassen dorthin, wo sie gedrückt wurde. So zoomt B nicht weiter, wenn es gerade das Pult geschlossen hat */
    an.forEach((x, i) => { if (!x) kontext[i] = ''; else if (!alt[i]) kontext[i] = art }); alt = an;
    const haelt = i => an[i] && kontext[i] === art, druck = i => haelt(i) || !an[i] ? p.buttons[i]?.value || 0 : 0, [lx, ly] = stick(p.axes[0], p.axes[1]), [rx, ry] = stick(p.axes[2], p.axes[3]);
    if (rx || ry) t.drehe(rx * 150 * dt, ry * 95 * dt);
    if (neu(MENUE)) { if ($('hilfe').open) hilfe(); else { schaltPult(!pult); if (pult) loslassen() } return }
    if (neu(R3)) t.ansicht(0);
    if (art === 'pult') return imPult(p, t, dt, neu, haelt, druck);

    const e = art === 'frei' || cl.contains('avatar') ? '' : art; if (e !== ebene) zeigEbene(e, t);
    if (art !== 'frei') { const P = ebenen(t)[art][1]; TASTE.forEach((i, n) => { if (neu(i)) P[PLATZ[n]]?.[1]() }) }
    else {
      if (haelt(A) !== haelt(B)) t.zoom(Math.exp((haelt(A) ? -1 : 1) * .95 * dt));
      if (neu(X)) t.druck.t(); if (neu(Y)) t.druck.g(); if (neu(LINKS)) t.ansicht(-1); if (neu(RECHTS)) t.ansicht(1); if (neu(HOCH)) t.stimmung(-1); if (neu(RUNTER)) t.stimmung(1);
    }
    if (neu(L3)) t.reaktionen.Blinzeln[1](); if (neu(ANSICHT)) t.druck.h();
    const zug = druck(LT) > .15 && kontext[LT] !== 'RB' && kontext[LT] !== 'beide', m = kontext[RT] === 'RB' || kontext[RT] === 'beide' ? 0 : Math.max(0, (p.buttons[RT].value - .05) / .95);
    t.halte({ x: zug ? 0 : lx, y: zug ? 0 : -ly, kurve: zug ? lx : 0, tauch: zug ? -ly : 0, mund: m, antrieb: zug });
  }
  function imPult(p, t, dt, neu, haelt, druck) {
    if (ebene) zeigEbene(''); if (pult) halteZiel(); const z = druck(LT) - druck(RT); if (Math.abs(z) > .05) t.zoom(Math.exp(z * .95 * dt));
    if ($('hilfe').open) { if (neu(A) || neu(B)) return hilfe() } else if (neu(B)) return fw.hidden ? schaltPult(false) : schliesse(); else if (neu(A)) return druecke();
    if (neu(X) && ziel) ziel.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true })); if (neu(Y)) t.rueck(); if (neu(ANSICHT)) t.vor();
    if (!oberstes() && (neu(LB) || neu(RB))) { blaettern(neu(RB) ? 1 : -1); $('seiten').querySelectorAll('.seite').forEach(s => s.scrollTop = 0); return setzZiel(imBild(0)) }
    const [x, y] = [p.axes[0] || 0, p.axes[1] || 0], waag = Math.abs(x) > Math.abs(y);
    if (ziel?.type === 'range' && waag && !$('hilfe').open) { const [s] = stick(x, 0); if (s) { schiebe(ziel, s * (ziel.max - ziel.min) * .7 * dt); wdh = null; return } }
    const r = haelt(LINKS) || waag && x < -.55 ? 'l' : haelt(RECHTS) || waag && x > .55 ? 'r' : haelt(HOCH) || !waag && y < -.55 ? 'h' : haelt(RUNTER) || !waag && y > .55 ? 'u' : '';
    wiederhole(r, dt, schnell => { const d = r === 'r' || r === 'u' ? 1 : -1; if ('lr'.includes(r)) quer(d, schnell) || gehe(d, 0); else gehe(0, d) });
  }
  function lauf(z) {
    const p = lies(); if (!p) { laeuft = false; loslassen(); schaltPult(false); return } requestAnimationFrame(lauf); const dt = Math.min(.05, (z - letzt) / 1000 || 0); letzt = z; takt(p, dt);
  }
  function start() { if (laeuft || !lies()) return; laeuft = true; alt = Array(17).fill(true); letzt = performance.now(); requestAnimationFrame(lauf) }
  addEventListener('gamepadconnected', e => { cl.add('mitpad'); if (e.gamepad && e.gamepad.mapping !== 'standard') return sag('Diesen Controller kennt der Browser nicht. Xbox-Controller funktionieren sicher.'); start(); if (!gemeldet) { gemeldet = true; sag('Controller verbunden. Menütaste öffnet das Pult, LB oder RB halten zeigt die Belegung.') } });
  addEventListener('gamepaddisconnected', () => { if (!lies()) { gemeldet = false; sag('Controller getrennt.') } }); document.addEventListener('visibilitychange', () => { if (document.hidden) loslassen() }); start();
}

/* Für die Hilfe */
export const PADHILFE = t => [['RS', 'Ansicht drehen, auch als Avatar. Eindrücken stellt sie zurück'], ['A B', 'Näher heran, weiter weg'], ['LS', 'Kopf und Blick bewegen, eindrücken blinzelt'], ['RT', t.mund + ' stufenlos öffnen'], ['LT', t.antrieb + ', dabei lenkt der linke Stick'], ['X Y', t.xy], ['← →', 'Nächste Kameraansicht'], ['↑ ↓', 'Nächste Stimmung'], ['LB', 'Halten: Gefühle'], ['RB', 'Halten: Gesten'], ['LB RB', 'Beide halten: Mikrofon, Webcam, Aufnahme, Tierwechsel'], ['Ansichtstaste ⧉', 'Avatar-Ansicht ein und aus'], ['Menütaste ☰', 'Pult bedienen: Stick wählt aus und verstellt, A drückt, B zurück, X Standard, Y Rückgängig, ⧉ Wiederholen, LB RB Reiter, LT RT Zoom']];
