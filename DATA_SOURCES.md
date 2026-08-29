# Fachliche Datengrundlage

## Artenumfang und Namen

Die App enthält die vollständigen **119 Arten** des grafischen GfI-Bestimmungsschlüssels. Maßgeblich sind Tabelle 1 auf
Druckseite 3 und die 29 nummerierten Familienabschnitte auf den Seiten 11–32. Grundlage des Schlüssels ist die **Rote
Liste und Gesamtartenliste der sich im Süßwasser reproduzierenden Fische und Neunaugen Deutschlands** von Freyhof et al.
(2023).

Der ursprüngliche Hamburger MVP-Filter ist damit aufgehoben. Enthalten sind nun auch regional endemische Arten,
etablierte gebietsfremde Arten sowie regelmäßig in untere Flusssysteme einwandernde Arten, sofern sie der GfI-Schlüssel
aufführt.

## Bestimmungsmerkmale

Die 113 Fragen und Merkmalsprofile bilden den **Grafischen Bestimmungsschlüssel für die Süßwasserfische Deutschlands**
von Stahl, Brunken, Geiger und Herder (2025), Abschnitte 3.1 und 3.2 auf den Seiten 5–32, als datengetriebenen binären
Baum ab.

Der Schlüssel arbeitet überwiegend mit äußerlich sichtbaren Merkmalen adulter Tiere. Einzelne Schritte benötigen
zusätzlich Schuppen- oder Flossenstrahlzählungen, Kiemenreusenmerkmale, Körpermaße, Lebensraum oder Verbreitungsgebiet.
Die Oberfläche kennzeichnet das Ergebnis deshalb ausdrücklich als Bestimmungshilfe.

Zwei Gruppen bleiben bewusst gleichwertige Mehrfachtreffer: **Goldfisch, Giebel und Ginbuna** lassen sich laut GfI nur
molekular zuverlässig trennen; für die vier deutschen **Phoxinus**-Arten fehlen durchgängig eindeutige äußere Merkmale.
Der Datenprüfbericht weist beide identischen Profilgruppen aus.

Die maschinenlesbaren Quellen und Seitenverweise stehen in `src/data/sources.json`, `questions.json` und bei jeder Art
in `fish.json`. `npm run data:report` weist Umfang und identische Merkmalsprofile automatisch aus.

Die Ergebnisbeschreibungen in `src/data/fish-details.json` fassen die jeweils entscheidenden GfI-Merkmale in
nutzerfreundlicher Sprache zusammen. Die dort im Schlüssel hinter den Artnamen gedruckten Angaben zu Häufigkeit,
Aussterben und nichtheimischen Arten werden ebenfalls übernommen. Abkürzungen und die einzelne englische Angabe
„very rare“ sind dabei einheitlich auf Deutsch ausgeschrieben. Die Daten werden vollständig gegen alle 119 Arten
validiert.

## Bilder und Lizenzen

Verfügbare Artfotos stammen aus Wikimedia Commons und werden lokal gespeichert. Die zugehörigen Urheber-, Lizenz- und
Quelldaten stehen in `src/data/images.json` und werden unmittelbar unter dem jeweiligen Bild angezeigt. Wo kein frei
lizenziertes Wikipedia-Titelbild verfügbar ist, zeigt die App ausdrücklich einen Platzhalter statt eines möglicherweise
falsch zugeordneten Fotos. `npm run images:refresh` ergänzt verfügbare Bilder und Metadaten reproduzierbar. Lokale Fotos
und Platzhalter sind nach dem ersten App-Aufruf offline verfügbar.
