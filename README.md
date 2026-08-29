# Fishinator Hamburg

Eine installierbare, offlinefähige Web-App zur Bestimmung von 30 in Hamburg etablierten Fischarten mit höchstens 20
Ja-/Nein-Fragen.

## Entwicklung

Voraussetzung ist Node.js 22.13 oder neuer.

```bash
npm install
npm run dev
```

## Qualitätssicherung

```bash
npm test
npm run data:report
npm run build
npm run test:e2e
```

`npm run build` validiert die Fachdaten einschließlich Artbeschreibungen und Bildnachweisen, führt deren Tests aus und
erzeugt anschließend die statische PWA in `dist/`.

Die lokal gespeicherten Wikimedia-Commons-Fotos können bei Bedarf samt Lizenzmetadaten neu bezogen werden:

```bash
npm run images:refresh
```

## Statische Veröffentlichung

Der Inhalt von `dist/` kann unter HTTPS auf einem statischen Webserver bereitgestellt werden. Die App verwendet relative
Asset-, Start- und Scope-Pfade und eignet sich daher sowohl für eine Domainwurzel als auch für einen Unterpfad.

Der Server sollte:

- unbekannte Navigationspfade auf `index.html` zurückführen,
- `.js`, `.css`, `.png`, `.jpg` und Web-Manifest-Dateien mit korrekten MIME-Typen ausliefern,
- `sw.js` nicht dauerhaft unveränderlich cachen,
- HTTPS verwenden; `localhost` ist für lokale PWA-Tests ebenfalls zulässig.

Nach einem vollständigen ersten Online-Aufruf werden App, Fachdaten und Fischbilder vom Service Worker vorgehalten.
Updates werden angeboten, aber nicht während einer laufenden Bestimmungsrunde automatisch aktiviert.

## Architektur

- `src/engine/`: UI-unabhängige Bestimmungslogik
- `src/data/`: Fisch-, Fragen-, Beschreibungs-, Bild- und Quellen-JSON mit Laufzeitvalidierung
- `src/models/`: öffentliche TypeScript-Verträge
- `src/App.tsx`: die drei Oberflächenzustände Start, Frage und Ergebnis
- `e2e/`: mobile End-to-End- und Offline-Prüfung

Die App speichert keine Runde, sendet keine Nutzungsdaten und benötigt zur Laufzeit kein Backend.
