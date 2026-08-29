# Fishinator Deutschland

Eine installierbare, offlinefähige Web-App zur Bestimmung aller 119 Arten des grafischen GfI-Bestimmungsschlüssels für
Deutschlands Süßwasserfische. Die App folgt dessen binären Bestimmungsschritten und benötigt höchstens 30 Fragen.
Unsicher prüfbare Merkmale können mit „Keine Ahnung“ übersprungen werden, ohne eine Art auszuschließen; im Zweifelsfall
zeigt das Ergebnis mehrere gleichwertige Kandidaten.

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

`npm run build` validiert Fische, Schlüsselmerkmale, Artbeschreibungen und Bildnachweise, führt deren Tests aus und
erzeugt anschließend die statische PWA in `dist/`.

Der vollständige Datenbestand kann reproduzierbar aus dem im Projekt hinterlegten GfI-Schlüsselbaum erzeugt werden:

```bash
npm run data:generate
```

Die lokal gespeicherten Wikimedia-Commons-Fotos können samt Lizenzmetadaten neu bezogen werden. Gibt es kein frei
lizenziertes Titelbild oder begrenzt Wikimedia den Abruf, bleibt ein klar gekennzeichneter Platzhalter erhalten; ein
späterer Lauf ergänzt weitere verfügbare Fotos automatisch.

```bash
npm run images:refresh
```

## GitHub Pages

Das Repository enthält mit `.github/workflows/deploy-pages.yml` einen vollständigen GitHub-Actions-Workflow. Bei jedem
Push auf `main` installiert er die festgeschriebenen npm-Abhängigkeiten, führt Unit- und UI-Tests aus, erstellt den
Production-Build und veröffentlicht ausschließlich `dist/` als GitHub Page. Der Workflow kann zusätzlich im
Actions-Bereich manuell gestartet werden.

Für die erste Veröffentlichung:

1. Auf GitHub ein leeres Repository anlegen. Wird GitHub Free verwendet, muss es für Pages öffentlich sein.
2. Dieses lokale Repository mit dem GitHub-Repository verbinden und `main` pushen.
3. Auf GitHub unter **Settings → Pages → Build and deployment → Source** die Option **GitHub Actions** auswählen.
4. Unter **Actions** den Lauf „Test, build and deploy GitHub Pages“ abwarten. Die veröffentlichte Adresse steht
   anschließend im Deployment und unter **Settings → Pages**.

Bei einem Projekt-Repository lautet die Standardadresse `https://BENUTZERNAME.github.io/REPOSITORY/`. Die relative Vite-
und PWA-Konfiguration funktioniert sowohl in diesem Unterpfad als auch in einem Repository namens
`BENUTZERNAME.github.io` direkt unter der Domainwurzel.

Der Workflow benötigt keine Secrets und keinen separaten `gh-pages`-Branch. Die notwendigen `pages: write`- und
`id-token: write`-Berechtigungen sind auf den Deployment-Workflow beschränkt.

## Andere statische Hosts

Der Inhalt von `dist/` kann unter HTTPS auf einem statischen Webserver bereitgestellt werden. Die App verwendet relative
Asset-, Start- und Scope-Pfade und eignet sich daher sowohl für eine Domainwurzel als auch für einen Unterpfad.

Der Server sollte:

- unbekannte Navigationspfade auf `index.html` zurückführen,
- `.js`, `.css`, `.png`, `.jpg`, `.webp` und Web-Manifest-Dateien mit korrekten MIME-Typen ausliefern,
- `sw.js` nicht dauerhaft unveränderlich cachen,
- HTTPS verwenden; `localhost` ist für lokale PWA-Tests ebenfalls zulässig.

Nach einem vollständigen ersten Online-Aufruf werden App, Fachdaten und Fischbilder vom Service Worker vorgehalten.
Updates werden angeboten, aber nicht während einer laufenden Bestimmungsrunde automatisch aktiviert.

## Architektur

- `src/engine/`: UI-unabhängige Bestimmungslogik
- `src/data/`: 119 Fischprofile, 113 Schlüsselmerkmale, Beschreibungen, Bilder und Quellen mit Laufzeitvalidierung
- `src/models/`: öffentliche TypeScript-Verträge
- `src/App.tsx`: die drei Oberflächenzustände Start, Frage und Ergebnis
- `scripts/build-gfi-data.mjs`: reproduzierbarer GfI-Arten- und Entscheidungsbaum
- `e2e/`: mobile End-to-End- und Offline-Prüfung

Die App speichert keine Runde, sendet keine Nutzungsdaten und benötigt zur Laufzeit kein Backend.

## Lizenz

Der selbst entwickelte Programmcode steht unter der [MIT-Lizenz](LICENSE). Fischbilder und wissenschaftliche Quellen können abweichenden Bedingungen unterliegen; Einzelheiten und Bildnachweise stehen in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), `src/data/images.json` und [DATA_SOURCES.md](DATA_SOURCES.md).
