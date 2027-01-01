/* Gesichtserkennung im Hintergrund, damit die Bühne nicht stockt. Bilder bleiben hier und werden nach der Auswertung verworfen.
   Alle Verbindungen nach außen sind gesperrt: MediaPipe würde sonst Nutzungsstatistik an Google schicken. */
const hole = self.fetch.bind(self), eigen = new URL('.', self.location.href).href; let gesperrt = 0;
// Das komprimierte WASM bleibt vollständig lokal; der Browser entpackt es beim ersten Start.
async function wasmLaden(o) {
  const r = await hole(eigen + 'vision_wasm_internal.wasm.gz', o);
  if (!r.ok) throw new Error('Gesichtserkennung: WASM konnte nicht geladen werden (' + r.status + ')');
  const bytes = new Uint8Array(await r.arrayBuffer());
  const body = bytes[0] === 31 && bytes[1] === 139
    ? new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
    : bytes;
  return new Response(body, { headers: { 'Content-Type': 'application/wasm' } });
}
self.fetch = (u, o) => {
  const z = new URL(u?.url || u, self.location.href).href;
  if (z === eigen + 'vision_wasm_internal.wasm') return wasmLaden(o);
  return z.startsWith(eigen) ? hole(u, o) : (gesperrt++, Promise.reject(new TypeError('gesperrt')));
};
if (self.navigator.sendBeacon) self.navigator.sendBeacon = () => false;
for (const n of ['XMLHttpRequest', 'WebSocket', 'EventSource']) self[n] = undefined;
let erk = null, uhr = 0;
self.onmessage = async ({ data }) => {
  if (data.art === 'start') try {
    const { FaceLandmarker } = await import(eigen + 'vision_bundle.mjs');
    erk = await FaceLandmarker.createFromOptions({ wasmLoaderPath: eigen + 'vision_wasm_internal.js', wasmBinaryPath: eigen + 'vision_wasm_internal.wasm' },
      { baseOptions: { modelAssetPath: eigen + 'face_landmarker.task', delegate: 'CPU' }, runningMode: 'VIDEO', numFaces: 1, outputFaceBlendshapes: true, outputFacialTransformationMatrixes: true });
    postMessage({ art: 'bereit' });
  } catch (e) { postMessage({ art: 'fehler', text: String(e?.message || e) }) }
  else if (data.art === 'bild') { let w = null, m = null, f; const a = performance.now();
    try { uhr = Math.max(uhr + 1, a); const r = erk.detectForVideo(data.bild, uhr); if (r.faceBlendshapes[0]) { w = Object.fromEntries(r.faceBlendshapes[0].categories.map(c => [c.categoryName, c.score])); m = Array.from(r.facialTransformationMatrixes[0].data) } } catch (e) { f = String(e?.message || e) }
    data.bild.close(); postMessage({ art: 'gesicht', w, m, ms: performance.now() - a, gesperrt, f }) }
};
