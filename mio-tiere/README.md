# Wal und Gimpel – 3D-Bühne

Eigenständige Browseranwendung. Öffnen unter:
https://michaelmruehle-jpg.github.io/synopsis/mio-tiere/

Die aktuellen Dateien stammen aus dem Ordner `vorschau/` des gelieferten Projekts. Das Portfolio bleibt unverändert. Presets und Einstellungen werden lokal im Browser über den Namensraum `mio-tiere:` gespeichert. Presets lassen sich als Datei exportieren und importieren.

- Direktwahl: `?tier=wal`, `?tier=gimpel`
- Avatar: `?tier=gimpel&avatar&hintergrund=transparent`
- Tastatur-, Maus- und Xbox-Controller-Bedienung sowie Webcam/Mikrofon (Berechtigung erforderlich).
- Browserstimmen für Text-to-Speech; Online-Stimmen können Text an ihren Anbieter senden.
- Three.js und die Schrift werden aus den im Original vorgesehenen externen Quellen geladen.
- Gesichtserkennung bleibt lokal im Worker; das verlustfrei gzip-komprimierte WASM wird im Browser entpackt. Externe Requests des Workers bleiben gesperrt.
- Der noindex-Hinweis soll Suchmaschinen von der Aufnahme abhalten, ist aber keine Zugriffskontrolle.
- Die MediaPipe-Lizenz befindet sich in `gesicht/LICENSE.txt`.
